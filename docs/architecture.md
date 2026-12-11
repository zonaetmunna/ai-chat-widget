# Architecture

Two packages in one pnpm workspace:

- **widget** (`packages/widget`): a React app wrapped in a custom element. Vite builds it as a library, so one script tag registers `<ai-chat-widget>` on any page.
- **worker** (`apps/worker`): a Hono app on Cloudflare Workers. It checks CORS and the per-IP rate limit, then streams a reply from Workers AI (or from the echo provider in local dev and tests).

## Folder map

```
packages/widget/
  index.html                         demo page that uses the element like a real site would
  vite.config.ts                     library build (iife + es), alias @ -> src
  src/
    element.tsx                      custom element: shadow root, injects CSS, mounts React
    index.css                        Tailwind + theme variables, scoped to :host
    hooks/useChat.ts                 message state, sends history, appends streamed tokens
    hooks/useUserMedia.ts            microphone/camera stream for the call views, stopped on unmount
    lib/streamChat.ts                fetch POST {api-url}/chat and hand each token to a callback
    lib/sse.ts                       turn the SSE body into tokens (split chunks, CRLF, bad lines)
    lib/*.test.ts                    vitest tests for the two above
    lib/types.ts                     ChatMessage, ChatRole, WidgetConfig
    components/features/
      chatWidget.tsx                 picks launcher or open panel, owns the chat hook
      chatLauncher.tsx               floating button and chat/voice/video menu
      chatWidgetHeader.tsx           title, full screen and close buttons
      chatInterface.tsx              message list + input
      messageList.tsx                messages, typing indicator, read-aloud button
      chatInput.tsx                  text field, voice input, send button
      voiceInterface.tsx             microphone call view (UI only)
      videoInterface.tsx             camera call view (UI only)
    components/ui/                   shadcn/ui primitives

apps/worker/
  wrangler.jsonc                     AI binding, rate limit binding, vars, `echo` env
  .env.example                       optional local overrides for the vars
  src/
    index.ts                         app setup: CORS, /health, mounts /chat, error handler
    chat.ts                          POST /chat: validate body, stream the reply back
    ai.ts                            picks the provider: Workers AI or echo
    echo.ts                          echo provider: SSE stream of the last user message
    rate-limit.ts                    middleware using the RATE_LIMITER binding
    types.ts                         ChatTurn
    env.d.ts                         Env type for the bindings
  test/                              vitest tests that call the Hono app with a fake Env
```

## Request flow

```mermaid
sequenceDiagram
    participant Site as Host page
    participant Widget as ai-chat-widget (shadow DOM)
    participant Worker as Hono worker
    participant AI as Workers AI (Llama)

    Site->>Widget: <script src="widget.js"> + <ai-chat-widget api-url=...>
    Widget->>Worker: POST /chat { messages }
    Worker->>Worker: CORS check (ALLOWED_ORIGINS)
    Worker->>Worker: rate limit by cf-connecting-ip
    Worker->>AI: run(model, { messages, stream: true })
    AI-->>Worker: SSE stream
    Worker-->>Widget: text/event-stream (passed through)
    Widget->>Widget: append each token to the last message
```

1. The user types a message. `useChat` adds the user message and an empty assistant message, then calls `streamChat` with the last 20 turns.
2. `streamChat` posts to `{api-url}/chat` and reads the body as a stream. Every `data:` line carries a `response` token.
3. Each token is appended to the empty assistant message, so the reply grows on screen as it arrives.
4. On the worker, `index.ts` runs CORS, `rate-limit.ts` checks the IP, `chat.ts` validates the body with zod, and `ai.ts` adds the system prompt and returns the Workers AI stream as is. With `AI_PROVIDER=echo` it returns `echo.ts`'s stream instead, in the same format.

## Design decisions

- **Custom element + Shadow DOM.** Sites embed the widget without a build step or React on their side, and their global CSS cannot restyle it. The compiled Tailwind CSS is imported with `?inline` and written into a `<style>` tag inside the shadow root.
- **CSS variables on `:host`.** Theme variables and `--widget-accent` live on `:host` instead of `:root`, because `:root` does not reach into a shadow tree. The `accent` attribute just sets `--widget-accent` on the element.
- **IIFE and ES builds.** `widget.js` works with a plain `<script>` tag; `widget.mjs` is for sites that load modules. React is bundled in, since host pages should not need it.
- **Pass-through SSE.** Workers AI already returns server-sent events, so the worker does not re-encode tokens. Less code, and tokens reach the browser as soon as the model emits them.
- **Workers AI instead of a paid API.** No API key to store, and the free tier covers a demo. The model is a constant in `chat.ts`.
- **Rate Limiting binding instead of KV.** It is built for this job, has no write limits, and needs no cleanup. Limits are per Cloudflare location, which is fine for abuse protection.
- **Echo provider.** Workers AI only runs on Cloudflare, so `wrangler dev` with the AI binding needs a login. The `echo` wrangler env drops the binding and replies with the user's last message in the same SSE format, so the whole widget-to-worker path can be run and tested offline.
- **History is sent by the client.** The worker is stateless; it caps history at 20 messages and 4000 characters each.
