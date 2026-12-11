# Features

| Feature                                                             | Status                        | Where                                              |
| ------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------- |
| `<ai-chat-widget>` custom element with `api-url`, `title`, `accent` | done                          | `packages/widget/src/element.tsx`                  |
| Shadow DOM with injected Tailwind CSS                               | done                          | `packages/widget/src/element.tsx`, `src/index.css` |
| Library build: `widget.js` (iife) and `widget.mjs` (es)             | done                          | `packages/widget/vite.config.ts`                   |
| Demo page                                                           | done                          | `packages/widget/index.html`                       |
| Streamed replies rendered token by token                            | done                          | `src/lib/streamChat.ts`, `src/hooks/useChat.ts`    |
| Typing indicator until the first token                              | done                          | `src/components/features/messageList.tsx`          |
| Voice input (speech to text)                                        | done                          | `src/components/features/chatInput.tsx`            |
| Read reply aloud (text to speech)                                   | done                          | `src/components/features/messageList.tsx`          |
| Full screen toggle                                                  | done                          | `src/components/features/chatWidgetHeader.tsx`     |
| Voice call and video call views                                     | partial (UI only, no backend) | `voiceInterface.tsx`, `videoInterface.tsx`         |
| `POST /chat` streaming from Workers AI                              | done                          | `apps/worker/src/chat.ts`                          |
| CORS limited to `ALLOWED_ORIGINS`                                   | done                          | `apps/worker/src/index.ts`                         |
| Per-IP rate limit (20 per minute)                                   | done                          | `apps/worker/src/rate-limit.ts`, `wrangler.jsonc`  |
| Request validation (roles, length, history size)                    | done                          | `apps/worker/src/chat.ts`                          |
| Stop button to cancel a reply                                       | planned                       | `useChat` already holds an `AbortController`       |
| Keep the conversation across page reloads (localStorage)            | planned                       | `src/hooks/useChat.ts`                             |
| Markdown rendering in replies                                       | planned                       | `messageList.tsx`                                  |
| Site-specific knowledge (RAG with Vectorize)                        | planned                       | new `apps/worker/src/knowledge.ts`                 |
| Per-site config (prompt, model) stored in KV                        | planned                       | worker                                             |
| Publish the widget build to a CDN (R2 or npm + jsDelivr)            | planned                       | CI                                                 |
