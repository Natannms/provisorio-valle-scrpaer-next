# Plano de Implementação: Scraper YouTube com Apify Direto

Vamos migrar a lógica de scraping do YouTube para ser executada diretamente pelo Next.js (Server Actions) integrando com o Apify e salvando no Firestore, removendo a dependência da API Go para esta tarefa.

## 1. Configuração e Dependências
- **Instalar `apify-client`**: Biblioteca oficial para comunicar com a plataforma Apify.
- **Criar `src/lib/firebase.server.ts`**: Configuração do Firestore específica para uso no servidor (sem a diretiva `"use client"`), permitindo escritas diretas nas coleções `valle_scrapers_jobs` e `valle_scrapers_apify_results` a partir das Server Actions.

## 2. Camada de Serviço (Apify)
- **Criar `src/services/apify.ts`**:
  - Implementar uma classe/função genérica `runActor(actorId, input)` baseada no exemplo `docs/api_example.js`.
  - Configurar o cliente com o token hardcoded (conforme exemplo) ou via variável de ambiente.
  - O serviço será reutilizável para outros scrapers (Instagram, etc.), aceitando o `actorId` como parâmetro.

## 3. Server Action (`src/actions/scrapers/youtube.ts`)
Refatorar a ação existente para orchestrar o fluxo completo:

1.  **Preparação**: Receber os dados do formulário e montar o payload.
2.  **Registro do Job (Passo 3)**:
    - Criar documento na coleção `valle_scrapers_jobs` com status `QUEUED`, `scraper: "INSTAGRAM"` (conforme solicitado, embora seja YouTube, manterei a string se for requisito estrito, ou corrigirei para `YOUTUBE` se for erro de digitação no prompt - *assumirei `YOUTUBE` dado o contexto, mas alertarei*), e demais campos.
3.  **Execução no Apify (Passo 4)**:
    - Chamar `ApifyService.runActor` com o ID `h7sDV53CddomktSi5` e o payload.
    - Aguardar a conclusão (o método `.call()` do SDK aguarda o término).
4.  **Registro do Resultado (Passo 5)**:
    - Salvar o retorno na coleção `valle_scrapers_apify_results` com os campos `actorId`, `datasetId`, `runId`, `items` (dados extraídos), etc.
5.  **Atualização do Job**:
    - Atualizar o status do job original para `SUCCEEDED` (ou `FAILED` em caso de erro).

## 4. Validação
- Testar o fluxo enviando um formulário da interface.
- Verificar se os documentos são criados corretamente no Firestore.
- Verificar se o Apify foi acionado.