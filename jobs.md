# Guia de Frontend: Listagem de Jobs

## Visão Geral
- Rotas para obter jobs do usuário autenticado.
- Exigem autenticação via Bearer token e assinatura ativa.
- Paginação com filtros por `status` e `type`.

## Endpoints
- GET `/jobs`
- GET `/jobs/all`

## Headers
- `Authorization: Bearer <access_token>`

## Query Params
- `/jobs`
  - `status` (opcional): filtra por status do job
  - `type` (opcional): filtra por tipo (`YOUTUBE`, `INSTAGRAM`, `GOOGLE_MAPS`); se ausente, retorna todos
  - `page` (opcional): número da página (default `1` quando vazio)
  - `pageSize` (opcional): tamanho da página (default `20` quando vazio)
- `/jobs/all`
  - `status` (opcional)
  - `type` (opcional)

## Respostas
- `/jobs` 200 OK
  - Body:
    - `{ "items": [Job], "total": <count_da_pagina>, "page": <n>, "pageSize": <n>, "count": <count_da_pagina>, "hasNext": <bool> }`
  - Observações:
    - `total` e `count` representam a quantidade de itens retornados nesta página
    - `hasNext` indica se há próxima página (cálculo por verificação da página seguinte)
- `/jobs/all` 200 OK
  - Body:
    - `{ "items": [Job], "total": <count_total_agregado> }`

## Modelo `Job`
- Campos:
  - `id`, `tenantId`, `userId`, `type`, `payload`, `status`, `createdAt`, `updatedAt`, `errorMessage`

## Exemplos (curl)
- Página 1 com 20 itens:
  - `curl -H "Authorization: Bearer <AT>" "https://scraper-control-tower-536925599617.us-central1.run.app/jobs?page=1&pageSize=20"`
- Filtrar por tipo:
  - `curl -H "Authorization: Bearer <AT>" "https://scraper-control-tower-536925599617.us-central1.run.app/jobs?type=YOUTUBE&page=1&pageSize=20"`
- Todos os jobs agregados:
  - `curl -H "Authorization: Bearer <AT>" "https://scraper-control-tower-536925599617.us-central1.run.app/jobs/all"`

## Exemplos (JS fetch)
```js
const at = '<AT>';
// Página com filtros
const page = await fetch('https://scraper-control-tower-536925599617.us-central1.run.app/jobs?type=YOUTUBE&page=1&pageSize=20', {
  headers: { Authorization: `Bearer ${at}` }
}).then(r => r.json());

// Todos os jobs agregados
const all = await fetch('https://scraper-control-tower-536925599617.us-central1.run.app/jobs/all', {
  headers: { Authorization: `Bearer ${at}` }
}).then(r => r.json());
```

## Erros e CORS
- `401 Unauthorized`: token ausente/inválido
- `403 { "error": "subscription_required" }`: assinatura inexistente/inativa
- Preflight `OPTIONS` é tratado com `204` e não requer `Authorization`

## Dicas de UI/UX
- Mostrar paginação com `page`, `pageSize`, `hasNext`
- Permitir filtros por `status` e `type`
- Exibir quando `subscription_required` e orientar o usuário a ativar a assinatura

## Referências de Código
- Listagem paginada: `internal/infra/http/server.go:249`
- Listagem agregada: `internal/infra/http/server.go:265`
- Repositório jobs e filtros: `internal/infra/firestore/job_repo.go:45`
- Middleware assinatura: `internal/infra/http/server.go:122`
