# Plano de Implementação: Scraper de Comentários e Análise NPS

Implementar o fluxo completo de extração e análise de comentários do YouTube, incluindo criação de jobs, execução no Apify, persistência de resultados e análise de sentimento via OpenAI.

## 1. Estrutura de Dados e Repositórios
*   **Collections**:
    *   `valle_scrapers_jobs`: Reutilizar estrutura existente, adicionando type `YOUTUBE_COMMENTS`.
    *   `valle_scrapers_apify_results`: Reutilizar, type `YOUTUBE_COMMENTS_RESULT`.
    *   `valle_scrapers_youtuube_comments_analyses`: Nova collection para análises de comentários.
*   **Repositories**:
    *   `src/repositories/commentsAnalyses.ts`: Repositório para a nova coleção de análise de comentários.
    *   Atualizar `JobsRepository` e `ScraperResultsRepository` se necessário (provavelmente reutilizáveis).

## 2. Camada de Serviço (Backend)
*   **`src/services/scrapers/youtubeComments.ts`**:
    *   Orquestração do fluxo: Criar Job -> Rodar Apify (`p7UMdpQnjKmmpR21D`) -> Salvar Result -> Chamar Análise -> Salvar Análise -> Atualizar Job.
    *   Método `execute(videoUrl, maxComments, ...)`
*   **`src/services/analysis/commentsAnalysis.ts`**:
    *   Lógica de integração com OpenAI para comentários.
    *   Prompt System específico para NPS-like (JSON only).
    *   Normalização dos dados antes de enviar para a IA.

## 3. Server Actions
*   **`src/actions/scrapers/comments.ts`**:
    *   `analyzeVideoComments(videoUrl: string)`: Action chamada pelo botão na UI.
    *   Instancia services e repositórios.
    *   Retorna o `jobId` e o status inicial.

## 4. Frontend (Integração)
*   **Botão "Comments" na Tabela (`src/app/youtube/[jobId]/page.tsx`)**:
    *   Vincular o clique à Server Action `analyzeVideoComments`.
    *   Exibir estado de loading/processamento.
    *   Ao finalizar, abrir um Modal (ou nova página) com o resultado da análise (JSON renderizado em cards).
*   **Store/Hook**:
    *   Talvez criar `useCommentsAnalysis(jobId)` para acompanhar o status se for assíncrono longo, ou esperar a Promise da action se for rápido o suficiente (Apify pode demorar, ideal polling ou subscription).
    *   *Decisão*: Manter simples por enquanto, await na action se possível, ou retornar jobId e fazer polling do job status. Como o Apify pode demorar minutos, o ideal é criar o Job e a UI ficar ouvindo o status desse Job específico de comentários.

## Passo a Passo Detalhado

1.  **Criar Repositório**: `src/repositories/commentsAnalyses.ts`.
2.  **Atualizar Prompts**: Adicionar `YOUTUBE_COMMENTS_ANALYSIS_SYSTEM_PROMPT` em `src/lib/prompts.ts`.
3.  **Criar Service de Domínio**: `src/services/scrapers/youtubeComments.ts`.
    *   Implementar a lógica de scraping (Apify Actor `p7UMdpQnjKmmpR21D`).
    *   Implementar a lógica de análise (OpenAI).
    *   Implementar a normalização de dados.
4.  **Criar Server Action**: `src/actions/scrapers/comments.ts`.
5.  **Atualizar UI**:
    *   Implementar chamada no botão "Comments".
    *   Criar componente de visualização da Análise de Comentários (`CommentsAnalysisReport`).

## Detalhes do Payload Apify
```json
{
  "startUrls": [{ "url": "..." }],
  "maxComments": 20,
  "sortingOrder": "Top comments"
}
```

## Detalhes da Análise (IA)
*   Input: Lista simplificada de comentários.
*   Output: JSON estrito com `npsLike`, `sentiment`, `themes`, etc.