# How to run

## Requirements

- Node.js 20 or later
- pnpm 9 or later
- A Cloudflare account (free plan is fine) for Workers AI, even in local dev

## Setup

```sh
pnpm install
cd apps/worker && pnpm wrangler login
```

## Local development

Run both in separate terminals:

```sh
pnpm --filter worker dev    # worker on http://localhost:8787
pnpm --filter widget dev    # demo page on http://localhost:5173
```

Open http://localhost:5173, click the chat button, pick Chat, and send a message.

## Configuration

Worker vars live in `apps/worker/wrangler.jsonc`:

| Var               | Example                                     | Purpose                                         |
| ----------------- | ------------------------------------------- | ----------------------------------------------- |
| `ALLOWED_ORIGINS` | `http://localhost:5173,https://example.com` | Comma-separated origins allowed to call `/chat` |
| `SYSTEM_PROMPT`   | `You are a friendly support assistant...`   | Prepended to every conversation                 |

The rate limit (`limit` and `period`) is in the `ratelimits` block of the same file. No secrets are needed: the AI binding uses your Cloudflare account.

## Build and deploy

```sh
pnpm --filter widget build      # writes packages/widget/dist/widget.js and widget.mjs
cd apps/worker && pnpm wrangler deploy
```

Upload `widget.js` to any static host, add your site's origin to `ALLOWED_ORIGINS`, and redeploy the worker.

## If something doesn't work

- **Widget shows "Failed to fetch" and the console shows a CORS error.** The page origin is not in `ALLOWED_ORIGINS`. Add it (exact scheme, host and port, no trailing slash) and restart `wrangler dev` or redeploy.
- **Nothing renders and the console says `missing api-url attribute`.** Add `api-url` to the element.
- **Worker returns 500 in local dev.** Workers AI always runs on Cloudflare, so `wrangler dev` needs you to be logged in. Run `pnpm wrangler login` in `apps/worker`.
- **"Too many messages" in the widget.** The rate limit (20 per minute per IP) was hit. Wait a minute or raise `simple.limit` in `wrangler.jsonc`.
- **Port 8787 or 5173 already in use.** Stop the other process, or run `pnpm --filter worker dev --port 8788` and update `api-url` in `packages/widget/index.html` to match.
- **`pnpm --filter worker` matches nothing.** Run it from the repo root after `pnpm install`.
