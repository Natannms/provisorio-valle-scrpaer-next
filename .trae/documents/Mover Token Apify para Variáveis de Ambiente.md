# Plano de Ação

1.  **Atualizar variáveis de ambiente**:
    *   Adicionar `APIFY_TOKEN` ao arquivo `.env.local` com o valor fornecido.

2.  **Atualizar Service do Apify**:
    *   Modificar `src/services/apify.ts` para ler o token de `process.env.APIFY_TOKEN` em vez de usar o valor hardcoded.
    *   Garantir que haja um fallback ou erro claro caso a variável não esteja definida.

3.  **Reinicialização**:
    *   Como envolve variáveis de ambiente, lembrar o usuário da necessidade de reiniciar o servidor dev (embora eu não possa reiniciar automaticamente, deixarei o aviso).

## Etapas

1.  Ler `.env.local` (se existir) para preservar conteúdo atual.
2.  Adicionar/Atualizar `APIFY_TOKEN`.
3.  Atualizar `src/services/apify.ts`.