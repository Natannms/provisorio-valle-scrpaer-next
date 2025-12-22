# Guia de Frontend: Onboarding e Assinatura (SaaS)

## Visão Geral
- Fluxo do usuário: registrar → login → garantir cliente Asaas (CPF/CNPJ) → criar assinatura → usar recursos.
- Recursos protegidos exigem assinatura ativa; sem isso, a API retorna `403` com `{"error":"subscription_required"}`.
- Autenticação via JWT Bearer; use `Authorization: Bearer <access_token>` em todas as rotas autenticadas.

## Fluxo Recomendado
- Registrar conta: `POST /auth/register` → cria usuário.
- Login: `POST /auth/login` → recebe `access_token` e `refresh_token`.
- Garantir cliente Asaas: `POST /billing/customer` com `cpfCnpj` → cria/atualiza cliente.
- Criar assinatura: `POST /billing/subscription` → ativa assinatura e define vencimento (~30 dias).
- Consumir recursos: ex.: `GET /jobs`, `POST /scrapers/youtube/channel`.
- Renovar tokens: `POST /auth/refresh` quando `401` por token expirado.

## Autenticação
- Header em rotas autenticadas: `Authorization: Bearer <access_token>`.
- Renovação:
  - Request: `POST /auth/refresh` com `{"refresh_token":"..."}`.
  - Response: `{"access_token":"...","refresh_token":"..."}`.

### Endpoints de Auth
- POST `/auth/register`
  - Body: `{ "tenantId": "t1", "email": "user@example.com", "password": "123" }`
  - Sucesso 201: `{ "id": "<userId>" }`
  - Erro 400: `{ "error": "message" }`
- POST `/auth/login`
  - Body: `{ "tenantId": "t1", "email": "user@example.com", "password": "123" }`
  - Sucesso 200: `{ "access_token":"...","refresh_token":"...","user_id":"...","tenant_id":"..." }`
  - 400/401: `{ "error": "message" }`
- POST `/auth/refresh`
  - Body: `{ "refresh_token": "..." }`
  - Sucesso 200: `{ "access_token":"...","refresh_token":"..." }`

## Assinatura (Billing)
- Pré-requisito: cliente Asaas com CPF/CNPJ.
- Ciclo padrão: `MONTHLY`. Cobrança configurada para o dia atual.

### Garantir Cliente
- POST `/billing/customer`
  - Headers: `Authorization: Bearer <access_token>`
  - Body: `{ "name":"Nome do Cliente", "email":"email@dominio", "cpfCnpj":"12345678909" }`
  - Sucesso 200: `{ "asaasCustomerId":"cus_..." }`
  - Falha (exemplo Asaas): `{ "error": "{\"errors\":[{\"code\":\"invalid_object\",\"description\":\"Para criar esta cobrança é necessário preencher o CPF ou CNPJ do cliente.\"}]}" }`

### Criar Assinatura
- POST `/billing/subscription`
  - Headers: `Authorization: Bearer <access_token>`
  - Body: `{ "value": 49.9, "cycle": "MONTHLY" }`
  - Sucesso 200: `{ "status":"ACTIVE","asaasSubscriptionId":"sub_..." }`
  - Falha 400: `{ "error": "message" }`

### Webhook (backoffice)
- Endpoint: `POST /billing/webhook` (sem auth)
- Payload esperado:
  - `{ "event":"PAYMENT_CONFIRMED", "payment": { "customer":"<userId>", "subscription":"<asaasSubscriptionId>" } }`
- Eventos suportados: `PAYMENT_CONFIRMED`, `PAYMENT_OVERDUE`, `SUBSCRIPTION_ACTIVATED`, `SUBSCRIPTION_INACTIVE`.
- A API atualiza status conforme evento e loga `payload` recebido.

## Acesso a Recursos Protegidos
- Middleware exige assinatura ativa.
- Sem assinatura ativa ou expirada: `403 { "error": "subscription_required" }`.

### Rotas Protegidas
- GET `/jobs` (lista jobs do usuário)
- POST `/scraper/youtube`
- POST `/scraper/instagram`
- POST `/scraper/google-maps`
- POST `/scrapers/youtube/channel`
- POST `/scrapers/youtube/commentsAn`
- POST `/scrapers/youtube/shorts`
- POST `/scrapers/youtube/video`

## Exemplos (curl)
- Login:
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/auth/login -H "Content-Type: application/json" -d '{"tenantId":"t1","email":"test@example.com","password":"123"}'`
- Garantir cliente:
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/billing/customer -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"name":"Cliente","email":"test@example.com","cpfCnpj":"12345678909"}'`
- Criar assinatura:
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/billing/subscription -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"value":49.9,"cycle":"MONTHLY"}'`
- Publicar YouTube channel:
  - `curl -X POST https://scraper-control-tower-536925599617.us-central1.run.app/scrapers/youtube/channel -H "Authorization: Bearer <AT>" -H "Content-Type: application/json" -d '{"payload":{"startUrls":[{"url":"https://www.youtube.com/@renatocariani"}]}}'`

## Exemplos (JS fetch)
```js
// Login
const login = await fetch('/auth/login', {
  method: 'POST', headers: {'Content-Type':'application/json'},
  body: JSON.stringify({tenantId:'t1', email:'test@example.com', password:'123'})
}).then(r => r.json());
const at = login.access_token;

// Garantir cliente
await fetch('/billing/customer', {
  method: 'POST', headers: {'Content-Type':'application/json', Authorization: `Bearer ${at}`},
  body: JSON.stringify({name:'Cliente Teste', email:'test@example.com', cpfCnpj:'12345678909'})
});

// Criar assinatura
await fetch('/billing/subscription', {
  method: 'POST', headers: {'Content-Type':'application/json', Authorization: `Bearer ${at}`},
  body: JSON.stringify({value:49.9, cycle:'MONTHLY'})
});

// Usar recursos protegidos
await fetch('/scrapers/youtube/channel', {
  method: 'POST', headers: {'Content-Type':'application/json', Authorization: `Bearer ${at}`},
  body: JSON.stringify({payload: {startUrls: [{url:'https://www.youtube.com/@renatocariani'}]}})
});
```

## Tratamento de Erros
- `401 Unauthorized`: token inválido/ausente ou expirado
  - Ação: renovar via `/auth/refresh` e repetir request.
- `403 subscription_required`: assinatura inativa/expirada
  - Ação: orientar usuário a quitar pendências ou criar nova assinatura.
- `400 {"error":"..."}`: validação/erro de negócio
  - Ação: exibir mensagem ao usuário; ajustar payload.
- Falhas específicas Asaas (via `error` encapsulado)
  - Ex.: falta CPF/CNPJ ao criar cobrança.

## Requisitos de UI/UX
- Passos claros com feedback: cadastro → login → assinatura.
- Exigir `cpfCnpj` na etapa de billing; validar formato localmente.
- Exibir status da assinatura; bloquear botões de recursos quando não ativa.
- Tratar atualização de token transparente; repetir chamadas após `refresh`.

## Referências de Código
- Handlers auth: `internal/infra/http/server.go:60`
- Billing customer: `internal/infra/http/server.go:251`
- Billing subscription: `internal/infra/http/server.go:270`
- Webhook: `internal/infra/http/server.go:286`
- Middleware assinatura: `internal/infra/http/server.go:102`
- Publicação YouTube payload: `internal/infra/http/server.go:308` e `internal/services/pubsub.go:41`
- Caso de uso assinatura: `internal/usecases/subscription/subscription.go:12`
