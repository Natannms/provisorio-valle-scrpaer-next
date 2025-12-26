# Plano de Visualização da Análise de Comentários

Para permitir a visualização das análises de comentários e bloquear reprocessamento, precisamos vincular os resultados das análises (armazenados em `valle_scrapers_youtuube_comments_analyses`) aos vídeos listados na página.

Como os vídeos não têm um ID único persistente no banco SQL (são itens dentro de um array de Result), usaremos a URL do vídeo ou o ID do vídeo extraído como chave. No entanto, o backend gera um novo `jobId` para cada análise de comentários.

**Desafio**: Como saber, ao listar os vídeos do job principal, quais deles já possuem uma análise de comentários feita em OUTRO job?

**Estratégia**:
1.  Criar uma Store/Hook (`useCommentsAnalysesMap`) que busca **todas** as análises de comentários do tipo `YOUTUBE_COMMENTS` e cria um mapa `{ [videoUrl]: analysisData }`.
    *   *Melhoria*: Adicionar um campo `videoUrl` na collection `valle_scrapers_youtuube_comments_analyses` para facilitar essa busca.
2.  Atualizar a UI da tabela:
    *   Para cada linha (vídeo), verificar se existe entrada no mapa.
    *   Se existir:
        *   Botão muda para "Ver Análise" (ícone de olho ou gráfico).
        *   Ao clicar, abre um novo Modal de Detalhes da Análise de Comentários.
    *   Se não existir:
        *   Botão "Comments" (Ação: Analisar) permanece ativo.

## 1. Backend (Ajustes)
*   **Atualizar `YouTubeCommentsScraperService`**:
    *   Garantir que o objeto salvo em `valle_scrapers_youtuube_comments_analyses` contenha o campo `videoUrl` e `videoId`.
    *   Isso é crucial para relacionar de volta com a lista principal.

## 2. Frontend (Store)
*   **`src/stores/commentsAnalyses.ts`**:
    *   Criar store que faz subscribe na collection `valle_scrapers_youtuube_comments_analyses`.
    *   Expor um seletor ou mapa que permite verificar `getByVideoUrl(url)`.

## 3. Frontend (Componente de Relatório)
*   **`src/components/CommentsAnalysisReport.tsx`**:
    *   Criar componente visual rico para exibir o JSON do NPS (Score, Gráfico de Pizza simples para sentimentos, Lista de Insights).
    *   Usar Tailwind para cards de métricas (Promoters, Passives, Detractors).

## 4. Frontend (Página de Detalhes)
*   **Atualizar `JobDetailsPage`**:
    *   Usar a store de comentários.
    *   Adicionar lógica no botão da tabela:
        *   `hasAnalysis ? OpenModal : RunAnalysis`.
    *   Adicionar o novo Modal para exibir `CommentsAnalysisReport`.

## Passo a Passo
1.  Ajustar Backend (Service) para salvar `videoUrl` na análise.
2.  Criar Store de Análises de Comentários.
3.  Criar Componente de Relatório de Comentários (Visual).
4.  Integrar na Tabela da Página de Detalhes.