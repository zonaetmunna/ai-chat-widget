# How to run

## Requirements

- Node.js 20 or later
- pnpm (the version is pinned in `package.json`; `corepack enable` picks it up)
- For real AI replies only: a Cloudflare account (free plan is fine). Echo mode needs no account.

## Setup

```sh
pnpm install --frozen-lockfile
```

## Local development

Run both in separate terminals:

```sh
pnpm --filter worker dev    # worker on http://localhost:8787, echo replies, no login needed
pnpm --filter widget dev    # demo page on http://localhost:5173
```

Or both at once with `pnpm dev`. Open http://localhost:5173, click the chat button, pick Chat, and send a message. In echo mode the reply is `Echo: <your message>`, streamed word by word.

For real Workers AI replies in local dev:

```sh
cd apps/worker
pnpm wrangler login
pnpm dev:ai                 # wrangler dev with the AI binding (runs on Cloudflare, uses your account)
```

## Checks

```sh
pnpm format:check   # prettier
pnpm lint           # eslint for the widget and the worker
pnpm typecheck
pnpm test           # vitest: widget stream parsing, worker request handling
pnpm build          # packages/widget/dist/widget.js and widget.mjs
```

The worker tests call the Hono app directly with a fake `Env` (echo provider, mocked rate limiter, mocked `AI.run`), so they need no Cloudflare account.

## Configuration

Worker vars live in `apps/worker/wrangler.jsonc`. The `echo` environment repeats them with `AI_PROVIDER=echo` and no AI binding.

| Var               | Example                                     | Purpose                                                        |
| ----------------- | ------------------------------------------- | -------------------------------------------------------------- |
| `AI_PROVIDER`     | `workers-ai` or `echo`                      | Where replies come from. `echo` repeats the last user message. |
| `ALLOWED_ORIGINS` | `http://localhost:5173,https://example.com` | Comma-separated origins allowed to call `/chat`                |
| `SYSTEM_PROMPT`   | `You are a friendly support assistant...`   | Prepended to every conversation                                |

To override a var locally, copy `apps/worker/.env.example` to `apps/worker/.env`, or pass `--var NAME:value` to `wrangler dev`. The rate limit (`limit` and `period`) is in the `ratelimits` block. No secrets are needed: the AI binding uses your Cloudflare account.

## Check the built bundle on a plain page

```sh
pnpm build
cd apps/worker && pnpm wrangler dev --env echo --port 15470 --var ALLOWED_ORIGINS:http://localhost:15471
# in another terminal: a folder with dist/widget.js and a page that has
#   <ai-chat-widget api-url="http://127.0.0.1:15470"></ai-chat-widget><script src="widget.js" defer></script>
python3 -m http.server 15471
```

Open http://localhost:15471, open the chat and send a message. This is how the bundle was checked headlessly: the echo reply streamed in, the `accent` color applied, and a host page `button { background: hotpink !important }` rule did not reach the widget.

## Build and deploy

```sh
pnpm deploy   # builds the widget, copies it into apps/worker/public, runs wrangler deploy
```

The Worker serves the landing page and `widget.js` from `apps/worker/public` as static assets, next
to the API. To embed on another site, add its origin to `ALLOWED_ORIGINS` and deploy again. The full
production notes are in [deployment.md](deployment.md).

To try the landing page locally with echo replies: `pnpm build:site`, then
`pnpm --filter worker dev` and open http://localhost:8787.

## If something doesn't work

- **`wrangler dev` exits with "Failed to start the remote proxy session ... set a CLOUDFLARE_API_TOKEN".** The Workers AI binding always runs on Cloudflare, so the default environment needs a login. Use `pnpm --filter worker dev` (the `echo` env), or run `pnpm wrangler login` first.
- **Wrangler warns that `"ai"` exists at the top level but not on `"env.echo"`.** Expected: the echo environment leaves the AI binding out on purpose.
- **`pnpm install` fails with `ERR_PNPM_IGNORED_BUILDS`.** A new dependency wants to run an install script. Add it to `allowBuilds` in `pnpm-workspace.yaml` (true to allow, false to skip).
- **Widget shows "Failed to fetch" and the console shows a CORS error.** The page origin is not in `ALLOWED_ORIGINS`. Add it (exact scheme, host and port, no trailing slash) and restart `wrangler dev` or redeploy.
- **Nothing renders and the console says `missing api-url attribute`.** Add `api-url` to the element.
- **Worker returns 500 `internal error`.** Check the `wrangler dev` output. "Workers AI binding is missing" means `AI_PROVIDER` is `workers-ai` without the AI binding.
- **"Too many messages" in the widget.** The rate limit (20 per minute per IP) was hit. Wait a minute or raise `simple.limit` in `wrangler.jsonc`.
- **Port 8787 or 5173 already in use.** Stop the other process, or run `pnpm --filter worker dev --port 8788` and update `api-url` in `packages/widget/index.html` to match.
- **Vitest fails with `The "path" argument must be of type string. Received function assetsInclude`.** Vitest 4+ needs Vite 7+. The widget stays on Vite 6 with Vitest 3.
