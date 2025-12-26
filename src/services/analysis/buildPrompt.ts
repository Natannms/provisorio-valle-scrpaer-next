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
