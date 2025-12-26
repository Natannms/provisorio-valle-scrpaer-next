A variável `APIFY_TOKEN` não está sendo encontrada porque o código atual (`src/services/apify.ts`) tenta ler de `process.env.APIFY_TOKEN` (variáveis de ambiente do sistema/Node.js), mas o token está salvo dentro de um arquivo JSON (`credentials.json`) na propriedade `APIFY_API_TOKEN`.

O Node.js não carrega automaticamente conteúdos de arquivos JSON para `process.env`. É necessário ler o arquivo explicitamente ou mover a variável para um arquivo `.env` padrão.

### Plano de Correção:

1.  **Alterar `src/services/apify.ts`**:
    *   Modificar o construtor para tentar ler o token também do arquivo `credentials.json` caso não o encontre nas variáveis de ambiente.
    *   Adicionar lógica para importar o arquivo JSON e acessar a chave `APIFY_API_TOKEN`.

### Detalhes da Implementação:

Vou alterar o `constructor` da classe `ApifyService` para:
1.  Tentar ler `token` (argumento).
2.  Tentar ler `process.env.APIFY_TOKEN`.
3.  Se falhar, ler o arquivo `credentials.json` e pegar o valor de `APIFY_API_TOKEN`.

Isso resolverá o problema sem precisar criar um arquivo `.env` separado, mantendo a centralização no `credentials.json` como você parece preferir.
