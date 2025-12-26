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
    if (normalizedComments.length === 0) {
       // Save empty result to avoid re-processing
       const emptyResult = { status: "NO_COMMENTS", dataQuality: { notes: "No comments provided." } };
       await this.analysesRepo.save({
         jobId,
         videoUrl,
         analysis: emptyResult,
         status: "NO_COMMENTS",
         createdAt: Date.now(),
         model: "gpt-4o"
       });
       return emptyResult;
    }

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
      text: c.text,
      author: c.authorName,
      likes: c.likesCount || c.likes,
      publishedAt: c.publishedAt || c.date,
      replies: c.replyCount
    })).slice(0, 200); // Limit to avoid token overflow if huge
  }
}
