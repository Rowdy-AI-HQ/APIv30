# APIv30

**APIv30** is the Rowdy runner, owned by Jayden Imel. It runs real jobs
against the live Rowdy ecosystem — including a **chat job that imports
and runs the Rowdy AI module** (`github:Rowdy-AI-HQ/Rowdy`, installed as
the `rowdy` dependency).

## Jobs

- `info` — runner info and job list
- `health` — APIv2 `GET /health`
- `gateway` — APIv3 gateway `GET /health` (includes APIv2 upstream)
- `version` — APIv2 `GET /version`
- `cards` — APIv2 `GET /cards`, verifies the full 52-card deck
- `chat` — runs the Rowdy AI module: `import { createRowdy } from "rowdy"`
  (local logic, or provider when `ROWDY_AI_API_KEY` is set). If the
  dependency is not installed, it falls back to APIv2 `POST /chat` and
  labels the result `api-fallback` — run `npm install` for the module.
- `all` — every job above, `ok` only if all pass

Every job returns structured JSON: `{ job, service, ok, startedAt, durationMs, ... }`
and the CLI exits non-zero when a job fails.

## Run it

```sh
npm install
node src/index.js all
node src/index.js chat "deal me a card"
npm test
```

## Server

```sh
node src/index.js serve --port 3001
curl http://localhost:3001/health
curl http://localhost:3001/jobs
curl -X POST http://localhost:3001/jobs/chat -H 'content-type: application/json' -d '{"message":"hello"}'
curl -X POST http://localhost:3001/chat -H 'content-type: application/json' -d '{"message":"hello"}'
```

Endpoints: `GET /`, `GET /health`, `GET /jobs`, `POST /jobs/:name`,
`POST /chat` (shortcut for the chat job). CORS is enabled.

## Layout

- `src/runner.js` — job implementations, including the Rowdy chat job
- `src/server.js` — job server endpoints
- `src/index.js` — CLI (`<job> [message]`, `serve`)
- `test/runner.test.js` — job, Rowdy-module and server tests
- `docs/runner.md` — runner documentation
- `package.json` — project manifest and scripts (depends on `rowdy`)

Upstreams are configurable: `APIV2_BASE_URL`, `APIV3_BASE_URL`.

## Rowdy ecosystem

- Website: [Rowdy-Website](https://github.com/Rowdy-AI-HQ/Rowdy-Website) · [Live site](https://rowdy-ai-hq.github.io/Rowdy-Website/)
- App: [Card-a-Rowt](https://github.com/Rowdy-AI-HQ/Card-a-Rowt)
- Cloudflare service: [APIv2](https://github.com/Rowdy-AI-HQ/APIv2)
- Gateway: [APIv3](https://github.com/Rowdy-AI-HQ/APIv3)


## Connected ecosystem (all 7 repos)

Shared config: [`config/ecosystem.json`](config/ecosystem.json) — the same ecosystem map lives in every repo.

**API flow:** Website/Card -> APIv3 -> APIv2 -> Rowdy. Rowdy-Website and Card-a-Rowt call the APIv3 gateway (`POST /chat`, `GET /health`) and fall back to APIv2 directly; APIv2 mirrors the Rowdy local logic (provider optional); APIv30 is the runner and also imports the Rowdy module directly; Rowdy-Cloudflare holds the Cloudflare deploy code/config.

- [Rowdy](https://github.com/Rowdy-AI-HQ/Rowdy) — AI module · [README](https://github.com/Rowdy-AI-HQ/Rowdy#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy/blob/main/config/ecosystem.json)
- [Rowdy-Website](https://github.com/Rowdy-AI-HQ/Rowdy-Website) — Website · [README](https://github.com/Rowdy-AI-HQ/Rowdy-Website#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy-Website/blob/main/config/ecosystem.json)
- [APIv30](https://github.com/Rowdy-AI-HQ/APIv30) — Runner · [README](https://github.com/Rowdy-AI-HQ/APIv30#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv30/blob/main/config/ecosystem.json)
- [APIv3](https://github.com/Rowdy-AI-HQ/APIv3) — Gateway · [README](https://github.com/Rowdy-AI-HQ/APIv3#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv3/blob/main/config/ecosystem.json)
- [Rowdy-Cloudflare](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare) — Cloudflare deploy · [README](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare#readme) · [config](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare/blob/main/config/ecosystem.json)
- [APIv2](https://github.com/Rowdy-AI-HQ/APIv2) — API service · [README](https://github.com/Rowdy-AI-HQ/APIv2#readme) · [config](https://github.com/Rowdy-AI-HQ/APIv2/blob/main/config/ecosystem.json)
- [Card-a-Rowt](https://github.com/Rowdy-AI-HQ/Card-a-Rowt) — App · [README](https://github.com/Rowdy-AI-HQ/Card-a-Rowt#readme) · [config](https://github.com/Rowdy-AI-HQ/Card-a-Rowt/blob/main/config/ecosystem.json)

**Live / health dashboard:** [Ecosystem health](https://rowdy-ai-hq.github.io/Rowdy-Website/ecosystem.html) · [Website](https://rowdy-ai-hq.github.io/Rowdy-Website/) · [Usage dashboard](https://rowdy-usage.areturns13.workers.dev/) · [APIv3 health](https://apiv3.areturns13.workers.dev/health) · [APIv2 health](https://apiv2.areturns13.workers.dev/health) · [Website through gateway](https://apiv3.areturns13.workers.dev/site/) · [Card-a-Rowt live](https://rowdy-ai-hq.github.io/Card-a-Rowt/)

**Runner (APIv30):** `npm install && node src/index.js all` (also `gateway`, `health`, `chat "hello"`, `serve --port 3001`). **Cloudflare deploy:** from [Rowdy-Cloudflare](https://github.com/Rowdy-AI-HQ/Rowdy-Cloudflare) (`docs/DEPLOY.md`) or `npx wrangler deploy` in APIv2/APIv3, then verify `/health`.
