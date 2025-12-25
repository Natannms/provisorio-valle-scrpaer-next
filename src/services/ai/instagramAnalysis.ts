import OpenAI from "openai";
import { IAiAnalysisRepository } from "@/repositories/aiAnalysis";
import { IScraperResultsRepository } from "@/repositories/scraperResults";

export class InstagramAiService {
  private openai: OpenAI;

  constructor(
    private aiRepo: IAiAnalysisRepository,
    private resultsRepo: IScraperResultsRepository
  ) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_TOKEN,
    });
  }

  async analyzeJob(jobId: string): Promise<string> {
    // 1. Check if analysis already exists
    const existing = await this.aiRepo.getByJobId(jobId);
    if (existing) {
      return existing.id;
    }

    // 2. Fetch scraper results
    const scraperResult = await this.resultsRepo.getByJobId(jobId);
    if (!scraperResult || !scraperResult.result || scraperResult.result.length === 0) {
      throw new Error("No scraper results found for this job.");
    }

    // 3. Prepare data for AI
    // We assume the result is an array of items. We'll take the first one or a subset to avoid token limits.
    // For now, let's take up to 5 items if it's a list of profiles, or the first item.
    const dataToAnalyze = scraperResult.result.slice(0, 5); 
    const jsonString = JSON.stringify(dataToAnalyze, null, 2);

    // 4. Call OpenAI
    const prompt = `Analise este perfil do Instagram com base nos dados fornecidos: 
${jsonString}

Aja como um estrategista de marketing digital sênior.
1. Crie uma análise SWOT detalhada.
2. Identifique 3 oportunidades de crescimento rápido.
3. Sugira uma linha editorial de conteúdo para os próximos 30 dias com base no que já engaja.
Retorne em Markdown formatado.`;

    const completion = await this.openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-4o", // Using GPT-4o as requested (closest to GPT-5 capabilities available)
    });

    const content = completion.choices[0].message.content || "";

    // 5. Save Analysis
    const analysisId = `${jobId}_analysis_${Date.now()}`;
    await this.aiRepo.save({
      id: analysisId,
      jobId,
      createdAt: Date.now(),
      content,
      model: "gpt-4o",
      prompt,
    });

    return analysisId;
  }
}
