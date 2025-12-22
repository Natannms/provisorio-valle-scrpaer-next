# Objetivo
Criar uma nova tela para “YouTube Channel” que exibe métricas e uma tabela de vídeos analisados, obtidos da coleção Firestore `valle_scrapers_apify_results`, filtrando por `type == 'YOUTUBE_CHANNEL'` e `userId == usuário logado`. Ao clicar em “Youtube” no Sidebar, o usuário deve ser redirecionado para esta tela.

# Navegação
- Atualizar o botão “Youtube” no Sidebar para navegar para uma rota dedicada (ex.: `/youtube` ou `/dashboard/youtube`).
- Manter o estado visual ativo no menu quando a rota estiver aberta.

# Fonte de Dados (Firestore)
- Usar a inicialização já existente em `src/lib/firebase.ts`.
- Criar uma consulta com snapshot em tempo real:
  - `collection(db, 'valle_scrapers_apify_results')`
  - `where('type','==','YOUTUBE_CHANNEL')`
  - `where('userId','==', <user_id atual>)`
  - Se houver erro de índice ao usar `orderBy('createdAt')`, ordenar pelo cliente.
- Extrair `items` (lista de vídeos) e `pricingInfo` por documento:
  - Flatten dos arrays `items` de todos os docs para montar a tabela.

# Store (Zustand)
- Criar `src/stores/youtube.ts` com persistência:
  - Estado: `items` (vídeos), `pricingInfo` (custos), `loading`, `error`.
  - Ação `subscribeForUser(userId)` para montar o snapshot e normalizar os dados (datas, números).
  - Ação `clear()` para limpar estado ao sair.

# Métricas (Cards superiores)
- Total Videos: soma do comprimento do array `items`.
- Total Views: soma de `item.viewCount` (com formatação K/M).
- Total Likes: soma de `item.likes`.
- Average Views: `totalViews / totalVideos`.
- Request Cost (R$): ler de `pricingInfo` (quando disponível). Se não houver valor monetário direto, exibir “N/A”.

# UI da Página
- Criar página cliente `src/app/youtube/page.tsx` (ou `src/app/dashboard/youtube/page.tsx`):
  - Header “Analysis Result”.
  - Cards com as métricas: Total Videos, Total Views, Total Likes, Average Views e Request Cost.
  - Seção “Serviços solicitados” com tabela contendo colunas:
    - Title (link para `item.url` em nova aba).
    - Views, Likes, Date (DD/MM/YYYY), Duration.
    - Botões “Analyze” e “Shorts Analysis” como ações futuras (não precisam executar nada agora).
  - Estados: carregando, vazio e erro.
  - Paginação cliente (por exemplo, 10–20 itens por página).

# Resolução do Usuário Atual
- Obter `user_id` de `useAuth` (Zustand + localStorage já implementado).
- Caso o hook não esteja disponível, fallback via `localStorage.getItem('auth')` parseado.

# Validação
- Logar como usuário.
- Verificar que há docs com `type: 'YOUTUBE_CHANNEL'` e `userId` igual ao do usuário.
- Confirmar atualização em tempo real quando novos resultados forem inseridos.

# Performance e Índices
- Se for necessário ordenar por `createdAt` com filtros, criar índice composto no Firestore.
- Começar com paginação cliente; evoluir para paginação Firestore com `limit`/cursores se o volume crescer.

# Próximos Passos (opcionais)
- Adicionar filtros por Type/Status/Data na própria página (como feito na tela de Jobs).
- Implementar ações de análise (“Analyze”) integrando com server actions.
- Detalhe de custos por requisição em modal usando `pricingInfo`.