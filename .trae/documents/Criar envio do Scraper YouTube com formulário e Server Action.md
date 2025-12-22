# Objetivo
Aprimorar o modal de “Novo scraper” na página YouTube para:
1) Exibir labels em português (inclusive para maxResults/maxResultStreams/maxResultsShorts)
2) Adicionar campo obrigatório “Título da busca” com mensagem de validação
3) Montar o payload conforme especificação e enviar via Server Action que chama uma Service dedicada para POST `/scraper/youtube`
4) Exibir feedback com `id` e `status` retornados (202, { id, status })

# Ajustes de UI (YouTube)
- Em `src/app/youtube/page.tsx`:
  - Adicionar campo “Título da busca” acima de “YouTube Channel URL” (estado `jobTitle`) com mensagem abaixo do input: “Dê um nome para sua busca” quando vazio.
  - Renomear labels:
    - maxResults → “Máximo de vídeos”
    - maxResultStreams → “Máximo de transmissões”
    - maxResultsShorts → “Máximo de shorts”
  - Manter campos do payload já presentes: URL, termos de busca, orderBy, publishedAfter, videoType, videoDuration, booleans.
  - No botão “Analyze Channel”: validar `jobTitle` e `startUrls[0].url`; desabilitar enquanto `jobTitle` ou URL estiverem vazios; indicar loading.
  - Ao sucesso: mostrar um banner “Job criado” com `id` e `status`, fechar modal opcionalmente.

# Tipos
- Criar tipo `YouTubePayload` (com todos os campos usados no modal).
- Tipo `CreateJobResponse = { id: string; status: string }`.

# Service
- Novo arquivo `src/services/scrapers/youtube.ts`:
  - Interface `IYouTubeScraperService` com método `createJob(at: string, jobTitle: string, payload: YouTubePayload): Promise<CreateJobResponse>`.
  - Implementação `HttpYouTubeScraperService` usando `fetch` ou `FetchHttpClient` existente:
    - POST `https://scraper-control-tower-536925599617.us-central1.run.app/scraper/youtube`
    - Headers: `Content-Type: application/json`, `Authorization: Bearer ${at}`
    - Body: `{ jobTitle, payload }`
    - Tratar 202 e converter o body em `{ id, status }`.

# Server Action
- Novo arquivo `src/actions/scrapers/youtube.ts` com `"use server"`:
  - Função `createYouTubeScraperJob(at: string, jobTitle: string, payload: YouTubePayload): Promise<CreateJobResponse>`
  - Instanciar a Service e delegar a chamada.

# Integração na Página
- No `Analyze Channel` do modal:
  - Obter `access_token` de `useAuth` (Zustand)
  - Chamar `createYouTubeScraperJob(access_token, jobTitle, payload)`
  - Tratar erro (401/403/4xx) exibindo mensagem; em sucesso, mostrar `id` e `status`.

# Validação e UX
- Validação mínima: `jobTitle` e `startUrls[0].url` obrigatórios.
- Desabilitar botões durante a requisição.
- Mensagem de sucesso/erro persistente por alguns segundos.

# Teste (opcional)
- Adicionar teste unitário da Service com mock de fetch para garantir tratamento do status 202 e do body.

# Observações
- Mantemos a responsividade e o layout idêntico ao da dashboard.
- O job criado será processado pela API e refletirá na coleção/Jobs; a tela de YouTube não precisa forçar reload, mas podemos deixar o modal fechar após sucesso. 