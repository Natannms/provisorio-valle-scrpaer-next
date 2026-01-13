I will implement the rotating text feature in the `LoadingOverlay` component as requested.

### 1. Update LoadingOverlay Component
I will modify `src/components/ui/LoadingOverlay.tsx` to:
*   Add a state `currentMessageIndex` to track which message to show.
*   Define the list of messages: `["Realizando busca", "Isso pode demorar alguns minutos", "Busca com alto volume aguarde"]`.
*   Use `useEffect` with `setInterval` to cycle through the messages every 3 seconds (or a reasonable interval).
*   Display the current message centered below the rotating globe video.
*   Ensure the text styling matches the modern dark theme (white text, subtle opacity).

This will enhance the user experience by reducing perceived wait time.