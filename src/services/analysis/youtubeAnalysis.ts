import OpenAI from "openai";
import { YOUTUBE_ANALYSIS_SYSTEM_PROMPT } from "@/lib/prompts";
import { buildYoutubeAnalysisPrompt } from "./buildPrompt";
import { FirestoreAnalysesRepository, IAnalysesRepository } from "@/repositories/analyses";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class YouTubeAnalysisService {
  constructor(private analysesRepo: IAnalysesRepository) {}

  async generateOrGetReport(jobId: string, videos: unknown[]): Promise<string> {
    if (!videos || !Array.isArray(videos) || videos.length === 0) {
      throw new Error("Lista de vídeos vazia ou inválida");
    }

    // 1. Tentar buscar análise existente
    const existingAnalysis = await this.analysesRepo.getByJobId(jobId);
    if (existingAnalysis) {
      console.log(`[YouTubeAnalysisService] Report found in cache for job ${jobId}`);
      return existingAnalysis.report;
    }

    // 2. Se não existir, gerar com OpenAI
    console.log(`[YouTubeAnalysisService] Generating new report for job ${jobId}...`);
    const prompt = buildYoutubeAnalysisPrompt(videos);
    
    // Append JSON instruction to the user prompt
    const jsonPrompt = `${prompt}

Please return the response in strict JSON format matching this schema:
{
  "summary": {
    "total_videos": number,
    "total_views": number,
    "avg_views": number,
    "engagement_rate": "string",
    "top_performing_video": "string"
  },
  "channel_diagnosis": "string",
  "content_performance": {
    "shorts": { "count": number, "views": number, "engagement": "High/Medium/Low", "analysis": "string" },
    "videos": { "count": number, "views": number, "engagement": "High/Medium/Low", "analysis": "string" },
    "lives": { "count": number, "views": number, "engagement": "High/Medium/Low", "analysis": "string" }
  },
  "best_topics": ["string"],
  "improvement_opportunities": [
    { "title": "string", "impact": "High/Medium/Low", "description": "string" }
  ],
  "strategic_recommendations": ["string"]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: YOUTUBE_ANALYSIS_SYSTEM_PROMPT + " You are a JSON-only API. Always return valid JSON.",
        },
        {
          role: "user",
          content: jsonPrompt,
        },
      ],
    });

    const result = response.choices?.[0]?.message?.content;

    if (!result) {
      throw new Error("A OpenAI não retornou conteúdo");
    }

    // 3. Salvar no repositório
    await this.analysesRepo.save({
      jobId,
      report: result,
      createdAt: Date.now(),
      type: "YOUTUBE_CHANNEL_REPORT",
    });

    return result;
  }
}
