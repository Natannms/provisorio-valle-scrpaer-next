# Planejamento de Migração para Arquitetura de Microserviços

Este documento descreve o plano estratégico para desacoplar a lógica de negócio do Next.js (Frontend) e implementar uma arquitetura baseada em APIs e Microserviços.

## Objetivos
1.  **Desacoplamento**: Remover a dependência de lógica de backend (acesso a banco, chamadas Apify, filas) do Next.js.
2.  **Escalabilidade**: Permitir que os scrapers e o núcleo do sistema escalem independentemente do frontend.
3.  **Segurança**: Centralizar regras de negócio e acesso a dados em uma API controlada.

## Arquitetura Proposta 

### 1. Frontend (Next.js - `scraper-saas-web`)
*   **Responsabilidade**: Apenas renderização (UI/UX) e gerenciamento de estado do cliente.
*   **Mudança Principal**: Server Actions (`src/actions/*`) deixarão de importar `Services` e `Repositories` diretamente. Elas passarão a atuar como proxy para a API Principal ou serão substituídas por chamadas diretas do cliente (Client Components) usando `src/lib/api.ts`.
*   **Autenticação**: Gerenciamento de tokens (JWT) e sessão.

### 2. API Principal (`backend-core`)
*   **Tecnologia Sugerida**: Node.js (NestJS ou Express) ou Python (FastAPI).
*   **Responsabilidades**:
    *   **Auth**: Validação de tokens, Login, Registro.
    *   **Gerenciamento de Jobs**: CRUD de jobs, status, histórico.
    *   **Billing**: Webhooks do Asaas, controle de assinaturas e saldo.
    *   **Orquestração**: Receber solicitação de scrape e delegar para o serviço/fila correta.
    *   **Análise IA**: Centralizar chamadas à OpenAI (para proteger chaves e controlar custos).

### 3. Microserviços de Scraper (`scraper-workers`)
*   **Responsabilidade**: Executar a lógica pesada de scraping e processamento de dados.
*   **Funcionamento**:
    *   Podem ser funções Serverless (Cloud Functions/Lambda) ou Containers.
    *   Escutam uma fila (ex: Google Pub/Sub, RabbitMQ, Redis Bull) ou são chamados via HTTP pela API Principal.
    *   Executam Apify, processam JSONs, salvam no Firestore/Storage.

## Roteiro de Migração

### Fase 1: Fundação do Backend (API Principal)
1.  [ ] **Inicializar Projeto Backend**: Criar repositório `scraper-saas-api`.
2.  [ ] **Configurar Banco de Dados**: Migrar a conexão do Firebase Admin para este novo projeto.
3.  [ ] **Migrar Repositórios**: Mover lógica de `src/repositories/*` para o backend.
4.  [ ] **Implementar Rotas Básicas**:
    *   `POST /auth/login`, `POST /auth/register`
    *   `GET /jobs`, `POST /jobs` (Criação de jobs genérica)
    *   `POST /billing/webhook`

### Fase 2: Migração de Scrapers (Logic Shift)
1.  [ ] **Mover Lógica de Serviços**: Transferir `src/services/scrapers/*` e `src/services/apify.ts` para o backend.
2.  [ ] **Endpoints de Scraper**: Criar endpoints específicos na API:
    *   `POST /scrapers/youtube-channel`
    *   `POST /scrapers/instagram-profile`
    *   etc.
3.  [ ] **Refatorar Server Actions**: Atualizar o Next.js para que `createYouTubeChannelJob` (e outras actions) façam apenas um `fetch` para a nova API.

### Fase 3: Otimização e Filas (Microserviços)
1.  [ ] **Implementar Fila de Jobs**: A API Principal coloca o job em uma fila (ex: `jobs_queue`).
2.  [ ] **Worker de Processamento**: Criar serviço separado que consome a fila e chama o Apify.
3.  [ ] **Webhooks de Retorno**: Configurar Apify para chamar um webhook na API Principal quando terminar, em vez de o sistema ficar fazendo polling (opcional, mas recomendado).

### Fase 4: Análise e IA
1.  [ ] **Mover Lógica de IA**: Transferir `src/services/analysis/*` para o backend.
2.  [ ] **Endpoint de Análise**: `POST /analysis/generate` que aceita `jobId` e tipo.

## Ações Imediatas (Next Steps)
1.  Validar tecnologia do Backend (Node/NestJS é recomendado pela compatibilidade com o código atual em TS).
2.  Criar a estrutura do projeto Backend.
3.  Começar a migração pela autenticação e listagem de jobs.
