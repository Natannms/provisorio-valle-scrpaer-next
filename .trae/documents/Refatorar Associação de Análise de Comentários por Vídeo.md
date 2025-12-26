# Plano de Refatoração: Associação Análise de Comentários vs Vídeo

Vamos refatorar o fluxo para que a análise de comentários **não crie um novo Job**, mas sim se associe ao Job principal (Canal) e a um Vídeo específico, usando um ID interno único.

## 1. Backend: Identificação Única dos Vídeos
*   **`src/services/scrapers/youtubeChannel.ts`**:
    *   Ao processar o resultado do Apify (lista de vídeos), injetar um `internalVideoId` (UUID) em cada item do array `result`.
    *   Isso garante que cada vídeo tenha um ID estável e único dentro do nosso sistema.

## 2. Backend: Repositório de Análises de Comentários
*   **`src/repositories/commentsAnalyses.ts`**:
    *   Alterar a estratégia de salvamento/busca.
    *   **ID do Documento**: Usar chave composta `${jobId}_${videoId}`.
    *   **Campos**: Adicionar `videoId` explicitamente no modelo.
    *   **Busca**:
        *   `getByJobAndVideoId(jobId, videoId)`: Para buscar análise de um vídeo específico.
        *   `getAllByJobId(jobId)`: Para buscar todas as análises de um job (para o frontend carregar tudo de uma vez).

## 3. Backend: Serviço de Scraper de Comentários
*   **`src/services/scrapers/youtubeComments.ts`**:
    *   Remover dependência de `JobsRepository` (não cria mais job).
    *   Método `execute(jobId, videoId, videoUrl, ...)`:
        *   Roda Apify.
        *   Salva o resultado bruto em `valle_scrapers_apify_results` (mantendo referência ao `jobId` pai e `videoId` no campo `type` ou adicionando metadados se possível - como o modelo é rígido, podemos usar `type: "YOUTUBE_VIDEO_COMMENTS"` e talvez incluir o `videoId` dentro do objeto `result` ou concatenar no `jobTitle` para debug). *Melhor abordagem*: Salvar o `result` contendo o `videoId` dentro dos dados.
        *   Chama `commentsAnalysisService` passando `jobId` e `videoId`.

## 4. Backend: Serviço de Análise
*   **`src/services/analysis/commentsAnalysis.ts`**:
    *   Atualizar para receber e salvar `videoId`.

## 5. Server Action
*   **`src/actions/scrapers/comments.ts`**:
    *   Atualizar assinatura: `analyzeVideoCommentsAction(jobId, videoId, videoUrl)`.

## 6. Frontend
*   **`src/stores/commentsAnalyses.ts`**:
    *   Atualizar `subscribeToCommentsAnalyses(jobId)`: Escutar a coleção filtrando por `jobId`.
    *   Mapear o resultado por `videoId` (agora temos um ID confiável).
*   **`src/app/youtube/[jobId]/page.tsx`**:
    *   Passar `jobId` e `video.internalVideoId` para a action.
    *   Usar `internalVideoId` como chave para verificar se existe análise.

## Passo a Passo
1.  Atualizar `YouTubeChannelScraperService` para gerar IDs.
2.  Atualizar Repositório `commentsAnalyses` (novos métodos e chave).
3.  Atualizar Services (`youtubeComments`, `commentsAnalysis`) para remover criação de Job e usar `videoId`.
4.  Atualizar Action e Frontend.