# Objetivo
Adicionar um snapshot global de notificações usando a coleção `valle_scrapers_notifications`, filtrando por `userId` do usuário logado. Exibir um badge vermelho com o número de pendências no ícone de sino (topo) e abrir um modal com a lista; ao clicar em uma notificação, marcá-la como lida.

# Estrutura dos Dados (coleção)
- Campos esperados (exemplo):
  - `category`: string (ex.: "JOB")
  - `createdAt`: Timestamp/ISO
  - `expiresAt`: Timestamp/ISO (opcional)
  - `jobId`: string (opcional)
  - `message`: string (mensagem ao usuário)
  - `status`: string (ex.: "QUEUED", "SUCCEEDED", "FAILED")
  - `tenantId`: string
  - `title`: string (ex.: "YOUTUBE")
  - `type`: string (ex.: "YOUTUBE")
  - `userId`: string (usuário destinatário)
  - `pending`: boolean (pendente de leitura/ação)
  - `read`: boolean (lida)
  - `readAt`: Timestamp (data de leitura)

# Store (Zustand)
- Arquivo: `src/stores/notifications.ts`
- Estado:
  - `items: Notification[]`
  - `unreadCount: number` (derivado de `pending === true` ou `read === false`)
  - `loading, error`
- Ações:
  - `subscribe(userId)`: cria `onSnapshot(query(collection(db, 'valle_scrapers_notifications'), where('userId','==', userId)))`; normaliza `Timestamp` → ISO; ordena por `createdAt` desc; calcula `unreadCount`.
  - `markAsRead(id)`: `updateDoc(docRef, { read: true, pending: false, readAt: serverTimestamp() })`.
  - `clear()`
- Persistência: opcional; podemos manter apenas em memória (sem persist) para evitar dados desatualizados.

# Componente Sino (Badge + Modal)
- Arquivo: `src/components/NotificationsBell.tsx`
- Funcionalidades:
  - Lê `user_id` do `useAuth` e chama `useNotifications.subscribe(user_id)` no `useEffect`.
  - Mostra ícone de sino com badge vermelho (`unreadCount`) posicionado sobre o ícone.
  - Ao clicar, abre um modal leve (ou popover) com a lista das notificações pendentes primeiro, seguido das demais.
  - Cada item mostra: `title`, `message`, `status`, `createdAt` formatado, e botão “Marcar como lida”.
  - `onClick` de “Marcar como lida” chama `markAsRead(id)` e atualiza o badge automaticamente.

# Integração nas Páginas
- Substituir o botão atual do sino nos headers por `<NotificationsBell />`:
  - `src/app/dashboard/page.tsx`
  - `src/app/youtube/page.tsx`
- O componente é client-only e não altera o restante do layout.

# Responsividade e UX
- Badge: pequeno círculo vermelho com contagem (máx. exibir "99+").
- Modal: `max-w-md` em mobile, `max-w-lg` desktop; rolagem interna se exceder altura.
- Estados:
  - `loading`: skeleton ou texto “Carregando…”
  - `empty`: “Sem notificações”
  - `error`: banner vermelho com mensagem

# Validação
- Testar inserindo docs na coleção com `userId` do usuário atual; verificar badge incrementa.
- Marcar como lida e confirmar que o badge decrementa e o item muda de estado.
- Garantir `unsub()` do snapshot no `useEffect` cleanup.

# Extensões Futuras
- Filtros por `status`/`category` no modal.
- Botão “Ver todas” para uma página dedicada.
- Ações contextuais por `category` (ex.: abrir o job `jobId`).