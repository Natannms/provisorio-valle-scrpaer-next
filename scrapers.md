# Guia de Frontend: Endpoints de Scrapers

## Visão Geral
- Todos os endpoints de scrapers exigem autenticação (`Authorization: Bearer <access_token>`) e assinatura ativa.
- Há dois grupos de endpoints:
  - Baseados em Job: criam um registro e enviam ao Pub/Sub (`/scraper/*`).
  - Publicação direta para YouTube com ação específica (`/scrapers/youtube/*`).

## Endpoints
- POST `/scraper/youtube`
- POST `/scraper/instagram`
- POST `/scraper/google-maps`
- POST `/scrapers/youtube/channel`
- POST `/scrapers/youtube/commentsAn`
- POST `/scrapers/youtube/shorts`
- POST `/scrapers/youtube/video`

## Headers
- `Content-Type: application/json`
- `Authorization: Bearer <access_token>`

## Payloads
- Estrutura comum: `{ "payload": { ... } }`
- Exemplos:
  - YouTube (job):
    - `{ "payload": { "startUrls": [{ "url": "https://www.youtube.com/@canal" }], "options": { "maxDepth": 2 } } }`
  - Instagram (job):
    - `{ "payload": { "username": "perfil", "fetch": ["posts","comments"] } }`
  - Google Maps (job):
    - `{ "payload": { "query": "pizza em São Paulo", "location": { "lat": -23.55, "lng": -46.63 }, "radius": 5000 } }`
  - YouTube direto (ação):
    - Channel: `{ "payload": { "startUrls": [{ "url": "https://www.youtube.com/@canal" }] } }`
    - Comments (commentsAn): `{ "payload": { "videoId": "abc123" } }`
    - Shorts: `{ "payload": { "startUrls": [{ "url": "https://www.youtube.com/shorts/XYZ" }] } }`
    - Video: `{ "payload": { "id": "abc123" } }` ou `{ "payload": { "url": "https://www.youtube.com/watch?v=abc123" } }`

## Retornos
- Sucesso (Jobs):
  - Status: `202 Accepted`
  - Body: `{ "id": "<jobId>", "status": "QUEUED" }`
- Sucesso (YouTube direto):
  - Status: `202 Accepted`
  - Body: `{ "status": "QUEUED", "action": "channel|comments|shorts|video" }`
- Falha de despacho:
  - Jobs: `202 { "id": "<jobId>", "status": "DISPATCH_ERROR", "error": "dispatch_error" }`
  - YouTube direto: `202 { "status": "DISPATCH_ERROR", "error": "<mensagem>" }`
- Sem assinatura ativa:
  - `403 { "error": "subscription_required" }`
- Não autenticado / token inválido:
  - `401 Unauthorized`
- Erro de payload inválido:
  - `400 { "error": "<mensagem>" }`

## Atributos de Mensagem (Pub/Sub)
- Jobs (`/scraper/*`):
  - Topic: definido por tipo (YouTube, Instagram, Google Maps)
  - Payload enviado: `{ jobId, tenantId, userId, payload, type }`
  - Attributes: `{ type: "YOUTUBE|INSTAGRAM|GOOGLE_MAPS", jobId: "<jobId>" }`
- YouTube direto (`/scrapers/youtube/*`):
  - Topic: `PUBSUB_TOPIC_YOUTUBE`
  - Payload enviado: `{ tenantId, userId, payload, type: "YOUTUBE", action }`
  - Attributes: `{ type: "YOUTUBE", action: "channel|comments|shorts|video" }`

## Exemplos (curl)
- YouTube (job):
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/scraper/youtube -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"payload":{"startUrls":[{"url":"https://www.youtube.com/@canal"}]}}'`
- YouTube channel (direto):
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/scrapers/youtube/channel -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"payload":{"startUrls":[{"url":"https://www.youtube.com/@canal"}]}}'`
- Instagram (job):
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/scraper/instagram -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"payload":{"username":"perfil"}}'`
- Google Maps (job):
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/scraper/google-maps -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"payload":{"query":"pizza em São Paulo"}}'`

## Exemplos (JS fetch)
```js
// Job: YouTube
await fetch('https://scraper-control-tower-536925599617.us-central1.run.app/scraper/youtube', {
  method: 'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${at}` },
  body: JSON.stringify({ payload: { startUrls: [{ url: 'https://www.youtube.com/@canal' }] } })
}).then(r => r.json())

// Direto: YouTube Channel
await fetch('https://scraper-control-tower-536925599617.us-central1.run.app/scrapers/youtube/channel', {
  method: 'POST', headers: { 'Content-Type':'application/json', Authorization: `Bearer ${at}` },
  body: JSON.stringify({ payload: { startUrls: [{ url: 'https://www.youtube.com/@canal' }] } })
}).then(r => r.json())
```

## Regras e Observações
- Assinatura ativa é checada a cada request; sem ela, o acesso é negado.
- Payload é livre (`map[string]any`) e encaminhado integralmente ao Pub/Sub.
- Em Jobs, um `jobId` é criado e enviado junto na mensagem; em YouTube direto, não há `jobId`.
- Em produção, garanta que os topicos Pub/Sub existem e que os consumidores processam `action` e `type` corretamente.

## Referências de Código
- Handlers Jobs: `internal/infra/http/server.go:168` (YouTube), `internal/infra/http/server.go:172` (Instagram), `internal/infra/http/server.go:176` (Google Maps)
- Handlers YouTube diretos: `internal/infra/http/server.go:302`–`internal/infra/http/server.go:306`
- Publicação Jobs: `internal/services/pubsub.go:24`–`internal/services/pubsub.go:39`
- Publicação YouTube direta: `internal/services/pubsub.go:41`–`internal/services/pubsub.go:46`
- Middleware assinatura: `internal/infra/http/server.go:102`
