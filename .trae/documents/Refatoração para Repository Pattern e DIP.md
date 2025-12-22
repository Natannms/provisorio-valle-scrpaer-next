# Plano de Refatoração: Repository Pattern e DIP

## Objetivo
Mover a lógica de acesso ao Firestore para Repositories, encapsular a lógica de negócio em Services e injetar dependências na Server Action.

## Estrutura Proposta

### 1. Interfaces e Repositories (`src/repositories/`)
Criar interfaces e implementações para acesso ao banco de dados.

*   `IJobsRepository`: Métodos para criar e atualizar Jobs.
    *   `create(job: Job): Promise<void>`
    *   `updateStatus(id: string, status: string, error?: string): Promise<void>`
*   `IScraperResultsRepository`: Método para salvar resultados.
    *   `save(result: ScraperResult): Promise<void>`
*   Implementações: `FirestoreJobsRepository` e `FirestoreScraperResultsRepository`.

### 2. Interfaces e Services (`src/services/scrapers/`)
Atualizar a Service para orquestrar o fluxo.

*   `IYouTubeChannelScraperService`: Interface da lógica de negócio.
*   `YouTubeChannelScraperService`: Implementação.
    *   Construtor recebe: `IJobsRepository`, `IScraperResultsRepository`, `IApifyService`.
    *   Método `execute(request)`:
        1.  Chama `jobsRepo.create`.
        2.  Chama `apifyService.run`.
        3.  Chama `resultsRepo.save`.
        4.  Chama `jobsRepo.updateStatus`.

### 3. Server Action (`src/actions/scrapers/youtube.ts`)
Responsável apenas por instanciar as dependências e chamar a Service.

*   Instanciar `FirestoreJobsRepository`.
*   Instanciar `FirestoreScraperResultsRepository`.
*   Instanciar `ApifyService` (wrapper do client).
*   Instanciar `YouTubeChannelScraperService` injetando as dependências.
*   Chamar `service.execute()`.

## Passos de Implementação

1.  **Criar Repositories**:
    *   `src/repositories/jobs.ts`: Interface e Implementação Firestore.
    *   `src/repositories/scraperResults.ts`: Interface e Implementação Firestore.

2.  **Atualizar Service Apify**:
    *   Criar interface `IApifyService` em `src/services/apify.ts` e exportar classe implementando-a (para permitir injeção).

3.  **Criar Service de Domínio**:
    *   `src/services/scrapers/youtubeChannel.ts`: Lógica de orquestração.

4.  **Refatorar Server Action**:
    *   `src/actions/scrapers/youtube.ts`: Fazer a injeção de dependência e chamada.

5.  **Limpeza**:
    *   Remover imports do Firebase da Server Action.