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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: YOUTUBE_ANALYSIS_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: buildYoutubeAnalysisPrompt(videos),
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
