# Plano Ajustado: Navegação para Análise Detalhada

Conforme sua orientação, não duplicaremos a lógica complexa de IA dentro do modal. Em vez disso, usaremos o modal como um ponto de acesso rápido que direciona o usuário para a página de detalhes (`/youtube/[jobId]`) onde as ferramentas de análise já estão implementadas e funcionando.

## Alterações no `YoutubeResultsModal`

### 1. Coluna de Ações (Tabela)
*   **Adicionar Botão "Análise/Detalhes"**:
    *   Ao lado do botão "Assistir".
    *   **Ícone**: `ChartBar` (Gráfico) ou `ArrowSquareOut`.
    *   **Ação**: Redireciona para `/youtube/[jobId]`.
    *   **Label**: "Ver Análise".

### 2. Cabeçalho do Modal
*   **Adicionar Botão "Painel de Análise Completo"**:
    *   Destaque no topo.
    *   **Ação**: Redireciona para `/youtube/[jobId]`.
    *   **Objetivo**: Permitir que o usuário vá rapidamente para a tela onde pode gerar a análise geral do canal e ver todos os gráficos.

## Passo a Passo
1.  Atualizar `src/components/YoutubeResultsModal.tsx`:
    *   Importar `useRouter` do `next/navigation`.
    *   Implementar função de navegação `navigateToDetails`.
    *   Inserir os botões na UI (Header e Tabela).
2.  Garantir que o modal feche suavemente ao navegar.