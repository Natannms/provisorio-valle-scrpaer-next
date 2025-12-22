# Plano de Documentação: Integração Direta Apify

Criar um arquivo `DOCS_APIFY_INTEGRATION.md` detalhando o padrão de implementação para novos scrapers, seguindo a arquitetura Clean Architecture / DDD simplificado que estabelecemos (Server Action -> Domain Service -> Repository -> Infra Service).

## Estrutura do Documento

1.  **Visão Geral**:
    *   Explicação de que a integração é direta entre Next.js Server Actions e Apify, sem passar por API intermediária.
    *   Fluxo: UI -> Server Action -> Firestore (Job QUEUED) -> Apify -> Firestore (Result) -> Firestore (Job SUCCEEDED).

2.  **Pré-requisitos**:
    *   `apify-client` instalado.
    *   Credenciais Firebase Admin configuradas (`credentials.json`).
    *   Token Apify no `.env.local`.

3.  **Coleções e Modelos de Dados**:
    *   `valle_scrapers_jobs`: Estrutura do documento de Job (campos obrigatórios como `status`, `payload`, `scraper`, `type`).
    *   `valle_scrapers_apify_results`: Estrutura do resultado (campos como `actorId`, `datasetId`, `result`).

4.  **Guia de Implementação (Passo a Passo)**:
    *   **Passo 1: Repositórios**: Reutilizar `FirestoreJobsRepository` e `FirestoreScraperResultsRepository`.
    *   **Passo 2: Service de Domínio**:
        *   Criar nova service em `src/services/scrapers/`.
        *   Definir o `ACTOR_ID` específico.
        *   Implementar método `execute` seguindo o padrão (Criar Job -> Rodar Apify -> Salvar Resultado -> Atualizar Job).
    *   **Passo 3: Server Action**:
        *   Criar nova action em `src/actions/scrapers/`.
        *   Instanciar dependências (Repos e ApifyService) e injetar na Service de Domínio.
    *   **Passo 4: Frontend**:
        *   Chamar a Server Action.

5.  **Exemplo de Código**:
    *   Snippets curtos mostrando a estrutura de uma Service de Domínio e da Server Action.

6.  **Lista de Actors**:
    *   Espaço para listar Actors já integrados (ex: YouTube Channel) e seus IDs.