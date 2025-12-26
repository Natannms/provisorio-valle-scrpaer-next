
funlção que recebe uma lista de videos que vem do banco no campo results

export function buildYoutubeAnalysisPrompt(videos: unknown[]) {
  return `
Você recebeu o seguinte conjunto de dados de vídeos de um canal do YouTube,
extraídos via scraper. Analise cuidadosamente todos os itens.

### DADOS DOS VÍDEOS (JSON)
${JSON.stringify(videos, null, 2)}

### O relatório deve conter obrigatoriamente:
1. Resumo executivo do canal
2. Diagnóstico do estágio do canal
3. Análise por tipo de conteúdo (shorts, vídeos, lives)
4. Análise de duração vs desempenho
5. Análise de títulos e posicionamento
6. Pontos fortes identificados
7. Gargalos críticos
8. Recomendações práticas priorizadas
9. Alertas estratégicos (o que evitar)

O relatório deve ser direto, profissional e analítico.
`;
}
## Sugestao de integralção openai
import OpenAI from "openai";
import { YOUTUBE_ANALYSIS_SYSTEM_PROMPT } from "./prompts";
import { buildYoutubeAnalysisPrompt } from "./buildPrompt";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function generateYoutubeAnalysisReport(
  videos: unknown[]
): Promise<string> {
  if (!videos || !Array.isArray(videos) || videos.length === 0) {
    throw new Error("Lista de vídeos vazia ou inválida");
  }

  const response = await openai.chat.completions.create({
    model: "gpt-5.2", // ou o nome oficial que você definir
    temperature: 0.4, // baixo para análise consistente
    messages: [
      {
        role: "system",
        content: YOUTUBE_ANALYSIS_SYSTEM_PROMPT
      },
      {
        role: "user",
        content: buildYoutubeAnalysisPrompt(videos)
      }
    ]
  });

  const result = response.choices?.[0]?.message?.content;

  if (!result) {
    throw new Error("A OpenAI não retornou conteúdo");
  }

  return result;
}
