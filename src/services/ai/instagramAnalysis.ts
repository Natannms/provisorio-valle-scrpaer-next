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
    const scraperResults = await this.resultsRepo.getByJobId(jobId);
    if (!scraperResults || scraperResults.length === 0) {
      throw new Error("No scraper results found for this job.");
    }
    const scraperResult = scraperResults[0];

    if (!scraperResult.result || scraperResult.result.length === 0) {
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
Realize uma análise profunda e retorne EXCLUSIVAMENTE um objeto JSON com a seguinte estrutura:

{
  "swot": {
    "strengths": ["string"],
    "weaknesses": ["string"],
    "opportunities": ["string"],
    "threats": ["string"]
  },
  "growth_opportunities": [
    { "title": "string", "description": "string", "impact": "High/Medium" }
  ],
  "content_strategy": [
    { "week": 1, "focus": "string", "ideas": ["string"] }
  ],
  "key_insights": ["string"]
}

Constraints:
- Seja específico e acionável.
- Use português do Brasil.
- Content Strategy deve cobrir 4 semanas.`;

    const completion = await this.openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-4o",
      response_format: { type: "json_object" },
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
      analysisType: "PROFILE_SWOT",
    });

    return analysisId;
  }

  async analyzeCommentsJob(jobId: string): Promise<string> {
    // 1. Check if analysis already exists
    const existing = await this.aiRepo.getByJobId(jobId);
    if (existing) {
      return existing.id;
    }

    // 2. Fetch scraper results
    const scraperResults = await this.resultsRepo.getByJobId(jobId);
    if (!scraperResults || scraperResults.length === 0) {
      throw new Error("No scraper results found for this job.");
    }
    const scraperResult = scraperResults[0];

    if (!scraperResult.result || scraperResult.result.length === 0) {
      throw new Error("No scraper results found for this job.");
    }

    // 3. Prepare data for AI (Comments)
    // Map to simplified structure to save tokens
    const comments = scraperResult.result.slice(0, 100).map((c: any) => ({
      text: c.text,
      likesCount: c.likesCount,
      ownerUsername: c.ownerUsername,
      timestamp: c.timestamp,
    }));
    
    const jsonString = JSON.stringify(comments, null, 2);

    // 4. Call OpenAI
    const prompt = `Role (Papel):
Você é um Analista de Dados Sênior especializado em Social Media e Processamento de Linguagem Natural (NLP). Sua tarefa é realizar análises de sentimento detalhadas e categóricas a partir de listas de comentários extraídas via scraper do Instagram.

Input (Entrada):
Você receberá uma lista de objetos JSON contendo: text (o comentário), likesCount (relevância), ownerUsername (autor) e timestamp.

Dados:
${jsonString}

Tasks (Tarefas):
Classificação de Sentimento: Classifique o sentimento geral da amostra (Positivo, Neutro, Negativo).
Distribuição Percentual: Calcule a porcentagem aproximada de cada sentimento.
Identificação de Clusters (Temas): Agrupe os comentários por temas recorrentes (ex: Humor, Crítica Social, Empatia, Spam).
Análise de Nuance: Identifique sarcasmo, gírias regionais brasileiras e referências culturais (ex: escala 6x1, memes atuais).
Engajamento Qualitativo: Identifique quais perfis ou tipos de comentários geraram mais impacto ou representam a "voz da audiência".

Output Format (Formato de Saída):
Retorne exclusivamente um objeto JSON estruturado da seguinte forma:
{
  "overview": {
    "dominant_sentiment": "string",
    "sentiment_score": "float (0 a 1)",
    "total_comments": "integer"
  },
  "statistics": {
    "positive_pct": "float",
    "neutral_pct": "float",
    "negative_pct": "float"
  },
  "clusters": [
    {
      "theme": "string",
      "relevance": "high/medium/low",
      "description": "string"
    }
  ],
  "cultural_insights": ["string"],
  "top_influential_comments": [
    {
      "username": "string",
      "text": "string",
      "impact": "string"
    }
  ]
}

Constraints (Restrições):
Não invente dados.
Se houver sarcasmo, não o classifique como "Negativo" se o intuito for humorístico/positivo.
Ignore comentários que sejam apenas marcações de amigos (@username), a menos que acompanhados de texto.`;

    const completion = await this.openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-4o",
      response_format: { type: "json_object" },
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
      analysisType: "COMMENTS_SENTIMENT",
    });

    return analysisId;
  }
}
