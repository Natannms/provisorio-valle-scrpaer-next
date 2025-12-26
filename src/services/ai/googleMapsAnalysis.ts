import OpenAI from "openai";

export class GoogleMapsAiService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_TOKEN,
    });
  }

  async enrichResultsWithNps(items: any[]): Promise<any[]> {
    if (!items || items.length === 0) return items;

    // Process ALL items as requested
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        if (!item.reviews || !Array.isArray(item.reviews) || item.reviews.length === 0) {
          return item;
        }

        try {
          const analysis = await this.analyzeReviews(item.reviews);
          return { ...item, npsData: analysis };
        } catch (error) {
          console.error(`Error analyzing reviews for item ${item.title}:`, error);
          return item;
        }
      })
    );

    return enrichedItems;
  }

  private async analyzeReviews(reviews: any[]): Promise<any> {
    // Simplify reviews to save tokens (text and stars)
    const simplifiedReviews = reviews.map((r: any) => ({
      text: r.text,
      stars: r.stars,
      publishAt: r.publishAt
    })).slice(0, 50); // Limit to 50 reviews per place

    const jsonString = JSON.stringify(simplifiedReviews);

    const prompt = `Analise os seguintes dados de reviews do Google Maps: ${jsonString}. 
Calcule o NPS (Net Promoter Score) baseado nas avaliações (1-5 estrelas). 
Classifique em Promotores (5), Neutros (4) e Detratores (1-3). 
Gere 3 insights principais sobre a experiência do cliente. 
Retorne um JSON com { nps_score, promoters_count, passives_count, detractors_count, insights: [] }.`;

    const completion = await this.openai.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "gpt-4o",
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0].message.content;
    if (!content) return null;

    return JSON.parse(content);
  }
}
