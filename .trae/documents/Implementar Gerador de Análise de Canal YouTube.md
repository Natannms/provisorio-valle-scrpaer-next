# Plano de Implementação: Análise de Canal YouTube via OpenAI

Vou implementar a funcionalidade de geração de análise de canal usando OpenAI, aproveitando o prompt system já existente em `src/lib/prompts.ts` e a chave de API fornecida.

## 1. Instalação e Configuração
*   **Instalar SDK**: Adicionar `openai` às dependências.
*   **Configurar .env**: Adicionar a `OPENAI_API_KEY` fornecida ao `.env.local`.

## 2. Camada de Serviço (Backend)
*   **`src/services/analysis/buildPrompt.ts`**:
    *   Criar função `buildYoutubeAnalysisPrompt(videos)` que formata o JSON dos vídeos e inclui as instruções obrigatórias do relatório (resumo, diagnóstico, análise por tipo, recomendações, etc.).
*   **`src/services/analysis/youtubeAnalysis.ts`**:
    *   Importar `YOUTUBE_ANALYSIS_SYSTEM_PROMPT` de `src/lib/prompts.ts`.
    *   Implementar `generateYoutubeAnalysisReport(videos)`:
        *   Inicializa OpenAI Client.
        *   Chama `chat.completions.create` com modelo `gpt-4o` (ou `gpt-4-turbo` / `gpt-3.5-turbo` dependendo da disponibilidade/custo, usarei `gpt-4o` se possível para melhor qualidade analítica, ou `gpt-3.5-turbo` como fallback seguro). *Nota: O usuário mencionou gpt-5.2 no exemplo, mas usarei modelos reais disponíveis.*
        *   Retorna o conteúdo da resposta.

## 3. Server Action
*   **`src/actions/analysis/generate.ts`**:
    *   Criar `generateAnalysisAction(videos: any[])`.
    *   Valida se há vídeos.
    *   Chama `generateYoutubeAnalysisReport`.
    *   Retorna `{ success: true, report: string }` ou erro.

## 4. Integração Frontend (UI)
*   **Atualizar `src/app/youtube/[jobId]/page.tsx`**:
    *   Importar a Server Action.
    *   Adicionar estado `isAnalysisModalOpen`, `analysisReport`, `isAnalyzing`.
    *   Implementar handler do botão "Gerar Análise".
    *   Criar o Modal para exibir o relatório (renderizando Markdown ou texto pré-formatado).

## 5. Passos de Execução
1.  Instalar `openai`.
2.  Atualizar `.env.local`.
3.  Criar `src/services/analysis/buildPrompt.ts`.
4.  Criar `src/services/analysis/youtubeAnalysis.ts`.
5.  Criar `src/actions/analysis/generate.ts`.
6.  Atualizar `src/app/youtube/[jobId]/page.tsx`.