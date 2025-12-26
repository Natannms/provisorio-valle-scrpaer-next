# Plano de Ação: Otimização e Persistência da Análise com IA

Para evitar custos excessivos com a API da OpenAI e melhorar a experiência do usuário, vamos implementar um mecanismo de cache persistente para os relatórios de análise gerados.

## 1. Nova Coleção no Firestore
Criar (logicamente) uma coleção chamada `valle_analyses` para armazenar os relatórios.
*   **ID do documento**: Mesmo ID do Job (`jobId`) para facilitar a busca 1:1.
*   **Campos**:
    *   `jobId` (string)
    *   `report` (string - texto completo da análise)
    *   `createdAt` (timestamp)
    *   `type` (string - ex: "YOUTUBE_CHANNEL_REPORT")

## 2. Atualizar Server Action (`src/actions/analysis/generate.ts`)
Modificar a lógica da action `generateAnalysisAction`:
1.  **Verificar existência**: Antes de chamar a OpenAI, consultar a coleção `valle_analyses` buscando pelo `jobId`.
    *   Se existir, retornar o relatório salvo imediatamente.
2.  **Gerar e Salvar**: Se não existir:
    *   Chamar OpenAI (como já faz).
    *   Salvar o resultado em `valle_analyses`.
    *   Retornar o relatório.

*Nota: A Server Action precisará receber o `jobId` como parâmetro adicional.*

## 3. Atualizar Frontend (`src/app/youtube/[jobId]/page.tsx`)
1.  **Passar JobId**: Atualizar a chamada da action para enviar também o `jobId`.
2.  **Verificação Inicial (Opcional/Melhoria de UX)**:
    *   Ao carregar a página, verificar se já existe análise (pode ser via uma nova subscription ou apenas check na action).
    *   Se existir, mudar o texto do botão de "Gerar Análise" para "Visualizar Análise" (ou "Ver Relatório").
    *   *Estratégia Simplificada*: Manter o botão como está. Ao clicar, a action será rápida se já existir, e o usuário verá o relatório. Podemos mudar o texto do botão *após* o primeiro sucesso na sessão ou se fizermos um fetch inicial.
    *   *Decisão*: Vou implementar um hook/store para verificar se a análise existe e alterar o estado do botão para "Visualizar Análise" se já houver um relatório salvo.

## Passo a Passo
1.  Criar Repository para Análises (`src/repositories/analyses.ts`).
2.  Atualizar Service de Análise para incluir persistência.
3.  Atualizar Server Action para usar o Repository e lógica de cache.
4.  Criar Store de Análises (`src/stores/analyses.ts`) para verificar existência no front.
5.  Atualizar UI para reagir à existência da análise.