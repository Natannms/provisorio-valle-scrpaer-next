Especificação da Feature: “Gerar Análise” (YouTube Scraper → OpenAI → Relatório)
Objetivo

Implementar uma funcionalidade no sistema onde, ao clicar no botão “Gerar Análise”, o backend:

Busca do banco de dados a lista de vídeos de um “Job” (resultado do scraper do Apify).

Envia esse array de vídeos para a OpenAI junto de um prompt de agente analista.

Recebe como resposta um relatório textual completo, bem estruturado e em PT-BR.

Retorna esse texto para o frontend para exibir em um modal ou em uma página.

Contexto do dado (input)

Nós já temos no banco os dados retornados pelo scraper do Apify (YouTube Scraper).
O dado principal que usaremos é um array de vídeos, onde cada item possui campos como:

title

type (video | shorts | stream)

viewCount

likes

commentsCount

duration

date

campos do canal (ex: channelName, numberOfSubscribers, channelTotalViews, etc.)

O agente deve analisar somente o que existe no JSON, sem inventar métricas externas (CTR, retenção, etc.).

Resultado esperado (output)

O retorno final deve ser um texto (string) com um relatório profissional, em Português PT-BR, contendo pelo menos:

Resumo executivo do canal

Diagnóstico do estágio do canal (ex: inicial, crescendo, maduro)

Análise por tipo de conteúdo (shorts vs vídeos vs lives)

Análise duração x desempenho

Análise de títulos e posicionamento (qualidade de títulos, clareza, promessa)

Pontos fortes

Gargalos críticos

Recomendações práticas priorizadas (o que fazer primeiro)

Alertas estratégicos (o que evitar agora)

Esse texto vai para o front-end e será exibido ao usuário.

Requisitos técnicos
Stack

Next.js (App Router)

TypeScript

OpenAI SDK (Node)

Uso via:

Server Action (preferencial) ou

API Route (/api/generate-analysis)

Variáveis de ambiente

Adicionar no .env:

OPENAI_API_KEY=...

Fluxo da Feature (end-to-end)
Frontend

Existe uma tela “Job Details” (onde lista vídeos).

No topo, botão: “Gerar Análise”

Ao clicar:

mostrar loading

chamar backend (server action ou API route)

receber { report: string }

abrir modal e renderizar o relatório

Backend

Receber como parâmetro:

jobId (ou algum identificador do conjunto de vídeos) OU

diretamente o array videos (se já estiver na tela)

Buscar/validar o array de vídeos

Montar o prompt do agente:

system prompt fixo (define papel do analista)

user prompt contendo o JSON dos vídeos (stringify)

Enviar para OpenAI

Retornar o texto final

Prompt do agente (fixo + dinâmico)
System Prompt (fixo)

O agente deve ser um analista sênior de crescimento e conteúdo do YouTube e obedecer:

Usar somente os dados do JSON

Não inventar métricas ausentes

Contextualizar performance de acordo com tamanho do canal

Evitar conselhos genéricos

Produzir relatório bem estruturado em PT-BR

User Prompt (dinâmico)

Deve incluir:

o JSON completo do array de vídeos (stringify com indent)

lista obrigatória das seções do relatório (itens 1 a 9 acima)

Implementação sugerida (arquivos)
1) services/youtubeAnalysis.ts

Função principal:

generateYoutubeAnalysisReport(videos: unknown[]): Promise<string>

Essa função:

valida array

chama OpenAI SDK

retorna texto

2) services/prompts.ts

Exporta SYSTEM_PROMPT (string)

3) services/buildPrompt.ts

Função buildYoutubeAnalysisPrompt(videos) que faz o user prompt com JSON.stringify.

4) app/actions/generateAnalysis.ts (Server Action)

generateAnalysisAction(jobId) ou generateAnalysisAction(videos)

chama generateYoutubeAnalysisReport

retorna { success: true, report }

5) Frontend (na tela Job Details)

Implementar handler do botão

Loading state

Modal com conteúdo do relatório

Observações importantes (qualidade e confiabilidade)

Não criar métricas inexistentes: sem CTR, sem watch time, sem retenção.

Se campos vierem null, o agente deve comentar como “informação indisponível”.

Se o canal for pequeno (poucos inscritos), o agente deve normalizar a expectativa.

Temperatura baixa (~0.3 a 0.5) para respostas consistentes.

Evitar texto “coach”, deve ser relatório analítico.

Retorno para o front (formato)

O backend retorna algo simples:

{
  "success": true,
  "report": "texto do relatório..."
}

Critério de aceite (definition of done)

 Clique no botão “Gerar Análise” dispara request

 Backend monta prompt com JSON real dos vídeos

 OpenAI retorna relatório completo em PT-BR

 Relatório aparece no modal (ou página)

 Tratamento de erros (sem dados, falha API, etc.)

 Código em TS, organizado em service/prompt