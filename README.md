# ai-chat-widget

A drop-in chat widget for any website, shipped as one `<script>` and a custom element, with a streaming AI backend on Cloudflare Workers.

**Live demo:** https://ai-chat-widget-worker.zonaetmonna.workers.dev (Cloudflare Workers + Workers AI, see [docs/deployment.md](docs/deployment.md))

## Purpose

Small sites want an AI help chat without building one or paying for a SaaS widget. This project gives
one `<script>` tag and one custom element that work on any site, plus a tiny backend that streams
answers from a free Workers AI model.

As a portfolio piece it shows a framework-free embed (Web Component + Shadow DOM, so styles never
clash), a Vite library build, and a streaming Hono API on Cloudflare Workers with CORS and rate
limiting.

## Status

v2 (tag `v2.0.0`). Chat with streaming replies works (echo mode locally, Workers AI after
`wrangler login`). Voice and video views are UI only. Planned: stop button, saved history, Markdown,
RAG, per-site config. Deployed on Cloudflare: one Worker serves the landing page, `widget.js` and
the chat API. Details:
[docs/features.md](docs/features.md).

**Stack:** React 19, Tailwind CSS 4, shadcn/ui, Vite (library build), Web Components with Shadow DOM, Hono on Cloudflare Workers, Workers AI (Llama), pnpm workspaces.

## Embed

```html
<script src="https://ai-chat-widget-worker.zonaetmonna.workers.dev/widget.js" defer></script>
<ai-chat-widget
  api-url="https://ai-chat-widget-worker.zonaetmonna.workers.dev"
  title="Support"
  accent="#295BFF"></ai-chat-widget>
```

| Attribute | Required | What it does                                                  |
| --------- | -------- | ------------------------------------------------------------- |
| `api-url` | yes      | Base URL of the worker. The widget posts to `{api-url}/chat`. |
| `title`   | no       | Name shown in the chat header. Defaults to "AI assistant".    |
| `accent`  | no       | Any CSS color for the launcher, header and buttons.           |

The hosted Worker only answers origins listed in `ALLOWED_ORIGINS`, so to use it on your own site,
deploy your own copy and add your domain there.

The widget renders inside a Shadow DOM, so the host page's CSS does not leak in and the widget's Tailwind styles do not leak out.

## Layout

```
packages/widget   React widget, custom element, Vite library build
apps/worker       Hono app on Cloudflare Workers (POST /chat); public/ is the landing page
docs/             architecture, features, how to run
```

## Prerequisites

- Node.js 20+
- pnpm 12 (`packageManager` is `pnpm@12.26.0`; run `corepack enable`)
- Only for real AI replies and deploy: a Cloudflare account (free plan) and `pnpm wrangler login`

## Run

```sh
git clone https://github.com/zonaetmunna/ai-chat-widget.git
cd ai-chat-widget
pnpm install
pnpm --filter worker dev    # http://localhost:8787, echo replies, no Cloudflare login
pnpm --filter widget dev    # demo page on http://localhost:5173
```

Build and deploy:

```sh
pnpm build:site   # builds widget.js (iife) and widget.mjs (es), copies them into apps/worker/public
pnpm deploy       # build:site, then wrangler deploy (needs `pnpm wrangler login` once)
```

Where it runs, rollback, logs and free limits: [docs/deployment.md](docs/deployment.md).

Worker settings (`AI_PROVIDER`, `ALLOWED_ORIGINS`, `SYSTEM_PROMPT`, rate limit) live in `apps/worker/wrangler.jsonc`. Checks: `pnpm lint`, `pnpm typecheck`, `pnpm test`.

## Environment variables

No secrets. The worker vars have defaults in `apps/worker/wrangler.jsonc`. To override them in
`wrangler dev`, copy `apps/worker/.env.example` to `apps/worker/.env`.

| Name              | Required | What it is                                                  | Example                                 |
| ----------------- | -------- | ----------------------------------------------------------- | --------------------------------------- |
| `AI_PROVIDER`     | no       | `workers-ai` (real model, needs the `AI` binding) or `echo` | `workers-ai`                            |
| `ALLOWED_ORIGINS` | no       | Sites allowed to call the worker (CORS), comma separated    | `http://localhost:5173`                 |
| `SYSTEM_PROMPT`   | no       | Instructions sent to the model before the chat              | `You are a friendly support assistant.` |

Bindings (set in `wrangler.jsonc`, not env vars): `AI` (Workers AI) and `RATE_LIMITER` (20 requests
per IP per minute).

## Docs

- [Architecture](docs/architecture.md)
- [Features](docs/features.md)
- [How to run](docs/how-to-run.md)
- [Deployment](docs/deployment.md)

## Versions

| Version | Stack                                                                    | Where                |
| ------- | ------------------------------------------------------------------------ | -------------------- |
| v1      | React + Vite widget with mock replies                                    | tag `v1.0.0`         |
| v2      | Web Component (Shadow DOM) + Cloudflare Workers (Hono) streaming backend | `main`, tag `v2.0.0` |
