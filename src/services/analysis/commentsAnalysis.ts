import OpenAI from "openai";
import { YOUTUBE_COMMENTS_ANALYSIS_SYSTEM_PROMPT } from "@/lib/prompts";
import { FirestoreCommentsAnalysesRepository, ICommentsAnalysesRepository } from "@/repositories/commentsAnalyses";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class CommentsAnalysisService {
  constructor(private analysesRepo: ICommentsAnalysesRepository) {}

  async generateOrGetAnalysis(jobId: string, comments: any[], videoUrl?: string): Promise<any> {
    // 1. Check cache by JobID
    const existing = await this.analysesRepo.getByJobId(jobId);
    if (existing) {
      console.log(`[CommentsAnalysis] Found cached analysis for job ${jobId}`);
      return existing.analysis;
    }

    // 1.1 Check cache by VideoURL (if provided) to avoid re-processing same video
    if (videoUrl) {
      const existingByUrl = await this.analysesRepo.getByVideoUrl(videoUrl);
      if (existingByUrl) {
        console.log(`[CommentsAnalysis] Found cached analysis for video ${videoUrl}`);
        return existingByUrl.analysis;
      }
    }

    // 2. Normalize comments for IA
    const normalizedComments = this.normalizeComments(comments);
    
    // Check if there are no comments to analyze BEFORE calling AI
    if (normalizedComments.length === 0) {
       console.log(`[CommentsAnalysis] No comments found for ${videoUrl || jobId}. Saving empty result.`);
       // Save empty result to avoid re-processing and cost
       const emptyResult = { 
           status: "NO_COMMENTS", 
           npsLike: { score: 0, confidence: "none" },
           sentiment: { positive: 0, neutral: 0, negative: 0 },
           themes: [],
           topInsights: [],
           recommendations: [],
           dataQuality: { notes: "No comments provided." } 
       };
       
       await this.analysesRepo.save({
         jobId,
         videoUrl,
         analysis: emptyResult,
         status: "NO_COMMENTS",
         createdAt: Date.now(),
         model: "system-check"
       });
       return emptyResult;
    }

    /* REMOVED INSUFFICIENT_DATA CHECK AS REQUESTED
    if (normalizedComments.length < 10) { ... }
    */

    // 3. Call OpenAI
    console.log(`[CommentsAnalysis] Analyzing ${normalizedComments.length} comments...`);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.2, // Low temperature for consistent JSON
      response_format: { type: "json_object" }, // Enforce JSON
      messages: [
        {
          role: "system",
          content: YOUTUBE_COMMENTS_ANALYSIS_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: JSON.stringify({ comments: normalizedComments })
        }
      ]
    });

    const content = response.choices[0].message.content;
    if (!content) throw new Error("OpenAI returned empty content");

    let analysisResult;
    try {
      analysisResult = JSON.parse(content);
    } catch (e) {
      console.error("Failed to parse JSON from OpenAI", content);
      throw new Error("Invalid JSON response from OpenAI");
    }

    // 4. Save result
    await this.analysesRepo.save({
      jobId,
      videoUrl,
      analysis: analysisResult,
      status: "OK",
      createdAt: Date.now(),
      model: "gpt-4o"
    });

    return analysisResult;
  }

  private normalizeComments(rawComments: any[]): any[] {
    return rawComments.map(c => ({
      text: c.text || c.comment, // Support both 'text' and 'comment' fields from scraper
      author: c.authorName || c.author,
      likes: c.likesCount || c.likes || 0,
      publishedAt: c.publishedAt || c.publishedTimeText, // Use publishedTimeText as fallback
      replies: c.replyCount || 0
    })).filter(c => c.text && typeof c.text === 'string' && c.text.trim().length > 0) // Filter empty comments
       .slice(0, 200); 
  }
}
