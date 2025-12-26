# Plano de Atualização do Modal Google Shopping

Vamos reformular o modal de criação de Job na página do Google Shopping (`src/app/google-shopping/page.tsx`) para atender aos requisitos de UX e localização.

## 1. Definição de Constantes
*   **Códigos de País**: Criar uma lista constante com todos os códigos fornecidos (`af`, `al`, ..., `zw`).
*   **Opções de Resultados**: Lista `["10", "20", "30", "40", "50", "100"]`.

## 2. Alterações no Modal (`showForm`)
*   **Inputs -> Selects**:
    *   **Número de Resultados**: Substituir input numérico livre por `<select>` com as opções fixas.
    *   **País (Country)**: Substituir input de texto por `<select>`.
        *   *Lógica de Display*: Usar `Intl.DisplayNames(['pt-BR'], {type: 'region'})` para mostrar o nome completo do país em Português baseado no código (ex: `br` -> "Brasil").
        *   *Value*: Enviar o código abreviado (ex: `br`).
        *   *Nota*: O usuário referiu-se a "linguagem" para essa lista, mas tecnicamente são códigos de região/país. Vou aplicar ao campo `country` do payload, pois é o comportamento correto para "Google Shopping Country". O campo `language` será mantido separado (ou removido se não for necessário, mas por enquanto traduzirei o label).

*   **Tradução de Labels (Português)**:
    *   `Query` -> "Termo de Busca (Produto)"
    *   `Country` -> "País"
    *   `Language` -> "Idioma" (Manter input ou sugestão padrão `pt-br`)
    *   `Num Results` -> "Resultados por Página"
    *   `Max Pages` -> "Máximo de Páginas"
    *   `Include Sponsored Results` -> "Incluir Resultados Patrocinados"

## 3. Implementação Técnica
*   Manter a lógica de estado `payload` e `submitting`.
*   Usar Tailwind para estilizar os novos selects.

## Passo a Passo
1.  Atualizar `src/app/google-shopping/page.tsx` com a nova estrutura de formulário e labels traduzidos.