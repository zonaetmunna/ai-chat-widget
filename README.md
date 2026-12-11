# ai-chat-widget

A drop-in chat widget for any website, shipped as one `<script>` and a custom element, with a streaming AI backend on Cloudflare Workers.

**Stack:** React 19, Tailwind CSS 4, shadcn/ui, Vite (library build), Web Components with Shadow DOM, Hono on Cloudflare Workers, Workers AI (Llama), pnpm workspaces.

## Embed

```html
<script src="https://your-cdn.example.com/widget.js" defer></script>
<ai-chat-widget
  api-url="https://ai-chat-widget-worker.<your-subdomain>.workers.dev"
  title="Support"
  accent="#295BFF"></ai-chat-widget>
```

| Attribute | Required | What it does                                                  |
| --------- | -------- | ------------------------------------------------------------- |
| `api-url` | yes      | Base URL of the worker. The widget posts to `{api-url}/chat`. |
| `title`   | no       | Name shown in the chat header. Defaults to "AI assistant".    |
| `accent`  | no       | Any CSS color for the launcher, header and buttons.           |

The widget renders inside a Shadow DOM, so the host page's CSS does not leak in and the widget's Tailwind styles do not leak out.

## Layout

```
packages/widget   React widget, custom element, Vite library build
apps/worker       Hono app on Cloudflare Workers (POST /chat)
docs/             architecture, features, how to run
```

## Run

```sh
pnpm install
pnpm --filter worker dev    # http://localhost:8787, echo replies, no Cloudflare login
pnpm --filter widget dev    # demo page on http://localhost:5173
```

Build and deploy:

```sh
pnpm --filter widget build  # packages/widget/dist/widget.js (iife) and widget.mjs (es)
cd apps/worker && pnpm wrangler deploy
```

Worker settings (`AI_PROVIDER`, `ALLOWED_ORIGINS`, `SYSTEM_PROMPT`, rate limit) live in `apps/worker/wrangler.jsonc`. Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`.

## Docs

- [Architecture](docs/architecture.md)
- [Features](docs/features.md)
- [How to run](docs/how-to-run.md)

## Versions

| Version | Stack                                                                    | Where                                      |
| ------- | ------------------------------------------------------------------------ | ------------------------------------------ |
| v1      | React + Vite widget with mock replies                                    | tag `v1.0.0`                               |
| v2      | Web Component (Shadow DOM) + Cloudflare Workers (Hono) streaming backend | branch `v2` (becomes `main`, tag `v2.0.0`) |
