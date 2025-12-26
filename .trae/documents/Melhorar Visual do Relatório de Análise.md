# Plano de Melhoria Visual: Relatório de Análise

Vou substituir a exibição de texto cru/Markdown simples por um componente renderizado com `react-markdown` e classes do Tailwind CSS, criando uma apresentação profissional e bonita.

## 1. Instalação de Dependências
*   `react-markdown`: Para transformar o Markdown retornado pela OpenAI em elementos HTML.
*   `remark-gfm`: Para suporte a tabelas e recursos avançados de Markdown (se necessário, mas recomendado).

## 2. Criar Componente `AnalysisReport`
*   Local: `src/components/AnalysisReport.tsx`
*   Estilização:
    *   **Tipografia**: Usar fontes limpas (sans-serif), títulos grandes e coloridos (roxo/azul da marca).
    *   **Estrutura**: Cards para seções, divisores sutis, ícones (via Phosphor Icons se mapeável, ou apenas bons headers).
    *   **Markdown Customizado**: Mapear tags (`h1`, `h2`, `p`, `ul`, `li`, `strong`) para componentes Tailwind estilizados.
        *   `h1/h2/h3`: Texto escuro, margem inferior, talvez uma borda lateral colorida.
        *   `ul/li`: Listas com bullets customizados ou checkmarks.
        *   `strong`: Destaque em cor diferente ou fundo sutil.

## 3. Atualizar `src/app/youtube/[jobId]/page.tsx`
*   Substituir a div `prose` simples pelo novo componente `AnalysisReport`.
*   Ajustar o modal para ser mais largo e ter um backdrop melhor (blur).

## 4. Ajustes no Prompt (Opcional)
*   Garantir que o prompt peça Markdown estruturado (já faz isso, mas reforçar o uso de títulos hierárquicos ajuda na renderização).

## Execução
1.  Instalar `react-markdown`.
2.  Criar `src/components/AnalysisReport.tsx`.
3.  Atualizar a página de detalhes.