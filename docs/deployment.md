# Deployment

Live: **https://ai-chat-widget-worker.zonaetmonna.workers.dev**

Everything runs as one Cloudflare Worker on the free plan. The same address serves the landing
page, the widget script and the chat API.

## Where each part runs and why

| Part                                    | Runs on                                               | Why                                                                                                                                          |
| --------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat API (`POST /chat`, `GET /health`)  | Cloudflare Worker `ai-chat-widget-worker`             | Hono already targets Workers. Starts in milliseconds near the visitor, and the free plan covers 100,000 requests a day.                      |
| AI model                                | Workers AI, `@cf/meta/llama-4-scout-17b-16e-instruct` | Called through the `AI` binding, so there is no API key to store or leak. The free allowance is 10,000 neurons a day.                        |
| Rate limit                              | Workers Rate Limiting binding `RATE_LIMITER`          | 20 chat requests per IP per minute, counted at the edge. No Redis needed.                                                                    |
| Landing page, `widget.js`, `widget.mjs` | Workers Static Assets (`apps/worker/public`)          | Same origin as the API, so the demo needs one CORS entry and one deploy. Static asset requests are free and do not count as Worker requests. |
| Source                                  | GitHub `zonaetmunna/ai-chat-widget`                   | Deploys run from a checkout with `pnpm deploy`.                                                                                              |

There is no database. Conversations stay in the visitor's browser tab and the Worker logs no
message text.

```mermaid
flowchart LR
  V[Visitor's browser] -->|GET / , /widget.js| A[Static assets]
  V -->|POST /chat, SSE back| W[Worker: Hono]
  subgraph Cloudflare: ai-chat-widget-worker
    A
    W --> R[RATE_LIMITER binding]
    W -->|AI binding| M[Workers AI: Llama 4 Scout]
  end
  S[Any other site in ALLOWED_ORIGINS] -->|POST /chat| W
```

A request that matches a file in `public/` is answered from assets. Everything else (`/chat`,
`/health`) reaches the Worker code.

## Deploy flow

Deploys are manual from a machine logged in to Cloudflare. There is no Git integration, so a push to
GitHub does not deploy.

```sh
pnpm install
pnpm wrangler login          # once per machine (run inside apps/worker)
pnpm lint && pnpm typecheck && pnpm test
pnpm deploy                  # builds the widget, copies widget.js/.mjs into apps/worker/public, runs wrangler deploy
```

`pnpm deploy` is `pnpm build:site && pnpm --filter worker deploy`. Wrangler prints the new version
id. Each deploy uploads only the assets that changed.

## Configuration and who sets it

There are no secrets. Every value is a plain var in `apps/worker/wrangler.jsonc`, committed to the
repo, and changed by editing that file and redeploying.

| Name              | Set by           | Production value                                                                                  |
| ----------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `AI_PROVIDER`     | `wrangler.jsonc` | `workers-ai`                                                                                      |
| `ALLOWED_ORIGINS` | `wrangler.jsonc` | the workers.dev address, plus `http://localhost:5173` and `http://localhost:8787` for local demos |
| `SYSTEM_PROMPT`   | `wrangler.jsonc` | the demo assistant prompt, which explains the widget and declines business-specific questions     |
| `AI` binding      | `wrangler.jsonc` | Workers AI on the logged-in account                                                               |
| `RATE_LIMITER`    | `wrangler.jsonc` | namespace `1001`, 20 requests per 60 seconds                                                      |

The Cloudflare account is the one `wrangler login` uses. Its account id is not secret, but the repo
does not need it: wrangler reads it from the login. Nothing is stored in `~/env-notes` for this
project because there is nothing secret to store.

**Embedding on another site:** add that site's exact origin (scheme, host, port, no trailing slash)
to `ALLOWED_ORIGINS` and run `pnpm deploy`. Without it, the browser blocks the reply with a CORS
error. Point the embed at the hosted script:

```html
<script src="https://ai-chat-widget-worker.zonaetmonna.workers.dev/widget.js" defer></script>
<ai-chat-widget api-url="https://ai-chat-widget-worker.zonaetmonna.workers.dev" title="Support"></ai-chat-widget>
```

## Seed data

None. The Worker keeps no state.

## Check it after a deploy

```sh
U=https://ai-chat-widget-worker.zonaetmonna.workers.dev
curl -s $U/health                                   # ok
curl -s -o /dev/null -w "%{http_code}\n" $U/widget.js  # 200
curl -s -N -X POST $U/chat -H "Origin: $U" -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"How do I change the color?"}]}' | head -c 400
```

Then open the page, press "Open the chat on this page" and send a message. The reply should stream
in. Checked on 31 Dec 2026 on desktop and at 390 px wide.

## Rollback

Every deploy is a version. To go back:

```sh
cd apps/worker
pnpm wrangler deployments list     # recent deploys and their version ids
pnpm wrangler rollback             # back to the previous version (asks to confirm)
pnpm wrangler rollback <version-id>
```

A rollback restores code, vars and assets together. Then revert the commit in Git so the next
`pnpm deploy` does not bring the bad version back.

## Logs

- Live tail: `cd apps/worker && pnpm wrangler tail` (each request, status and `console.error` output).
- Workers Observability is on (`"observability": { "enabled": true }`), so recent logs are also in
  the Cloudflare dashboard under Workers & Pages, `ai-chat-widget-worker`, Logs.
- Failed chats log `chat failed` with the error. Message text is never logged.

## Free plan limits

| Limit             | Free plan                  | What happens past it                                                                                 |
| ----------------- | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| Worker requests   | 100,000 a day              | Requests fail with Cloudflare error 1027 until the daily reset.                                      |
| Workers AI        | 10,000 neurons a day       | `/chat` returns 500 until the reset. A short reply costs about 1 to 5 neurons of prompt plus output. |
| CPU time          | 10 ms per request          | Fine here: the Worker waits on the model, which does not count as CPU.                               |
| Static assets     | 20,000 files, 25 MiB each  | Far above the 3 files used.                                                                          |
| Rate limit (ours) | 20 chats per IP per minute | The widget shows "Too many messages. Wait a minute and try again."                                   |

To raise the AI limit, move to Workers Paid ($5 a month), which bills neurons past the free
allowance.
