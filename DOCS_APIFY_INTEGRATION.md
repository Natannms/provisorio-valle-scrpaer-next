# Guia de Implementação: Novos Scrapers (Integração Direta Apify)

Este documento descreve o padrão arquitetural para adicionar novos scrapers ao projeto, utilizando a integração direta entre o Next.js (Server Actions) e a plataforma Apify, com persistência no Firestore.

## Visão Geral

A arquitetura remove a dependência de APIs intermediárias, centralizando a lógica de orquestração no Backend do Frontend (Next.js Server Actions).

**Fluxo de Execução:**
1.  **UI**: Usuário submete formulário.
2.  **Server Action**: Recebe requisição, instancia dependências e chama o Serviço de Domínio.
3.  **Domínio**:
    *   Cria Job no Firestore (`QUEUED`).
    *   Chama Apify (via `apify-client`).
    *   Salva Resultados no Firestore.
    *   Atualiza Job no Firestore (`SUCCEEDED` ou `FAILED`).

## Configurações Necessárias

1.  **Variáveis de Ambiente (.env.local)**:
    *   `APIFY_TOKEN`: Token de API do Apify.
2.  **Credenciais Firebase**:
    *   Arquivo `credentials.json` na raiz do projeto (para uso do `firebase-admin`).

## Coleções do Firestore

### 1. Jobs (`valle_scrapers_jobs`)
Registra a solicitação e o estado do processamento.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | string | ID único do job (gerado no front ou back). |
| `status` | string | `QUEUED`, `SUCCEEDED`, `FAILED`. |
| `scraper` | string | Nome do scraper (ex: `YOUTUBE`, `INSTAGRAM`). |
| `type` | string | Subtipo ou ação (ex: `CHANNEL`, `PROFILE`). |
| `payload` | map | Dados de entrada para o Apify. |
| `title` | string | Título descritivo dado pelo usuário. |
| `createdAt` | number | Timestamp. |
| `updatedAt` | number | Timestamp. |
| `userId` | string | ID do usuário solicitante. |
| `tenantId` | string | ID do tenant. |

### 2. Resultados (`valle_scrapers_apify_results`)
Armazena o retorno bruto ou processado do Apify.

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `jobId` | string | ID do job correspondente. |
| `runId` | string | ID da execução no Apify. |
| `datasetId`| string | ID do dataset gerado no Apify. |
| `actorId` | string | ID do Actor utilizado. |
| `result` | array | Lista de itens retornados pelo scraper. |
| `status` | string | Status final (`SUCCEEDED`). |

---

## Passo a Passo para Novo Scraper

### 1. Identifique o Actor do Apify
Escolha o Actor no Apify Store e obtenha seu **Actor ID** (ex: `h7sDV53CddomktSi5` para YouTube Scraper).

### 2. Crie o Serviço de Domínio
Crie um arquivo em `src/services/scrapers/` (ex: `instagramProfile.ts`).
Este serviço deve implementar a lógica de orquestração.

```typescript
import { IJobsRepository } from "@/repositories/jobs";
import { IScraperResultsRepository } from "@/repositories/scraperResults";
import { IApifyService } from "@/services/apify";

export class InstagramProfileScraperService {
  // Defina o ID do Actor aqui
  private readonly ACTOR_ID = "ID_DO_ACTOR_INSTAGRAM";

  constructor(
    private jobsRepo: IJobsRepository,
    private resultsRepo: IScraperResultsRepository,
    private apifyService: IApifyService
  ) {}

  async execute(request: RequestType): Promise<ResponseType> {
    const { jobId, payload, userId, ... } = request;

    try {
      // 1. Criar Job (QUEUED)
      await this.jobsRepo.create({
        id: jobId,
        scraper: "INSTAGRAM",
        type: "PROFILE",
        status: "QUEUED",
        payload,
        ...
      });

      // 2. Rodar Apify
      const result = await this.apifyService.runActor(this.ACTOR_ID, payload);

      // 3. Salvar Resultado
      await this.resultsRepo.save({
        jobId,
        actorId: this.ACTOR_ID,
        runId: result.runId,
        datasetId: result.datasetId,
        result: result.items,
        status: "SUCCEEDED",
        ...
      });

      // 4. Atualizar Job (SUCCEEDED)
      await this.jobsRepo.updateStatus(jobId, "SUCCEEDED");

      return { id: jobId, status: "SUCCEEDED" };

    } catch (error) {
      // Tratar erro e falhar job
      await this.jobsRepo.updateStatus(jobId, "FAILED", String(error));
      return { id: jobId, status: "FAILED" };
    }
  }
}
```

### 3. Crie a Server Action
Crie um arquivo em `src/actions/scrapers/` (ex: `instagram.ts`).
Esta ação será chamada pelo Frontend.

```typescript
"use server";
import { FirestoreJobsRepository } from "@/repositories/jobs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { ApifyService } from "@/services/apify";
import { InstagramProfileScraperService } from "@/services/scrapers/instagramProfile";

export async function createInstagramJob(request: any) {
  // Injeção de Dependências
  const jobsRepo = new FirestoreJobsRepository();
  const resultsRepo = new FirestoreScraperResultsRepository();
  const apifyService = new ApifyService();

  const service = new InstagramProfileScraperService(jobsRepo, resultsRepo, apifyService);

  return service.execute(request);
}
```

### 4. Chame no Frontend
Importe a Server Action no seu componente Client e execute-a.

```typescript
import { createInstagramJob } from "@/actions/scrapers/instagram";

// ... dentro do componente
const handleSubmit = async () => {
  const result = await createInstagramJob({ ...payload });
  console.log("Job criado:", result);
};
```

## Benefícios
*   **Desacoplamento**: Lógica de banco e API externa isolada em Repositórios e Serviços de Infra.
*   **Testabilidade**: Fácil de mockar Apify e Firestore nos testes unitários dos serviços de domínio.
*   **Manutenibilidade**: Padrão único para todos os scrapers.
