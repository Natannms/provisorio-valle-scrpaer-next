# Plano de Ação: Detalhes do Job YouTube

Implementar a visualização detalhada dos resultados do Job do YouTube, permitindo ao usuário navegar da lista de jobs para uma página de detalhes com os vídeos encontrados.

## 1. Ajustes na Listagem (`src/app/youtube/page.tsx`)
*   **Alterar cor do status**: Se `SUCCEEDED`, usar badge verde (atualmente é azul).
*   **Adicionar botão "View"**: Na tabela, para jobs com status `SUCCEEDED`, adicionar um botão (ícone de olho ou texto "View") que redireciona para `/youtube/[jobId]`.

## 2. Nova Página de Detalhes (`src/app/youtube/[jobId]/page.tsx`)
*   **Rota Dinâmica**: Criar pasta `[jobId]` dentro de `src/app/youtube/`.
*   **Data Fetching**:
    *   Criar Store ou Hook para buscar o resultado na coleção `valle_scrapers_apify_results` filtrando por `jobId`.
    *   (Opcional) Buscar também os detalhes do Job em `valle_scrapers_jobs` para exibir título e metadados no cabeçalho.
*   **Layout**:
    *   Manter Sidebar.
    *   Cabeçalho com Título do Job, Status e Data.
    *   Botões de Ação: "Gerar Análise" e "Análise de Comentários" (placeholders por enquanto).
*   **Tabela de Resultados**:
    *   Listar os vídeos retornados no array `result` do documento do Firestore.
    *   Colunas sugeridas baseadas no JSON de exemplo:
        *   Thumbnail (imagem pequena)
        *   Title (com link para o vídeo)
        *   Views (`viewCount`)
        *   Likes (`likes`)
        *   Date (`date`)
        *   Duration (`duration`)
        *   Type (`type` - video/shorts/stream)

## 3. Store de Resultados (`src/stores/scraperResults.ts`)
*   Criar uma store Zustand para gerenciar o fetch/subscription dos resultados de um job específico, similar ao que foi feito para jobs e notificações.

## Passo a Passo
1.  Criar `src/stores/scraperResults.ts`.
2.  Criar `src/app/youtube/[jobId]/page.tsx`.
3.  Atualizar `src/app/youtube/page.tsx` (botão e cor do status).