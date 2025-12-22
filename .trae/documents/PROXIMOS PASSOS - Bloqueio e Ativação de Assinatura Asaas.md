# Objetivo

Incluir `jobTitle` no payload enviado ao endpoint de criação do scraper YouTube (CHANNEL) e retirar o input de "Duração" do formulário (não usar mais esse campo).

# Atualizações de Service e Action

* Tipos: adicionar `jobTitle` ao tipo de request do canal.

* Service `YouTube`: ajustar método para enviar `{ jobId, jobTitle, tenantId, userId, type: "CHANNEL", payload }`.

* Server Action: receber `jobTitle` junto com o restante e delegar à Service.

# Ajustes na UI (Modal)

* Envio: ao clicar "Analyze Channel", montar o request incluindo:

  * `jobId` (gerado), `jobTitle` (campo obrigatório já presente), `tenantId`, `userId`, `type: "CHANNEL"`, e `payload`.

* Remover completamente o input de "Duração do vídeo"; não enviar `videoDuration` no payload.

* `videoType`: manter opções "Video" e "Film" com valores `video` e `movie`.

* Validação: bloquear envio sem `jobTitle` e sem `startUrls[0].url`.

# Verificação

* Testar envio com URL `https://www.youtube.com/@agnusnat` e título definido.

* Conferir request final inclui `jobTitle` conforme exemplo e que o form não exibe o campo de duração.

* Confirmar resposta `202` e feedback na UI.

# Observações

* O layout e responsividade da página permanecem; o sino de notificações continua ativo.

* Se for desejado, posso registrar uma notificação na coleção ao criar o job, usando o `jobId` e o `jobTitle`.

