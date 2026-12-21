# APIv30

**APIv30** is the Rowdy runner, owned by Jayden Imel. It runs real jobs
against the live Rowdy ecosystem — including a **chat job that imports
and runs the Rowdy AI module** (`github:palmyflask/Rowdy`, installed as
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

- Website: [Rowdy-Website](https://github.com/palmyflask/Rowdy-Website) · [Live site](https://palmyflask.github.io/Rowdy-Website/)
- App: [Card-a-Rowt](https://github.com/palmyflask/Card-a-Rowt)
- Cloudflare service: [APIv2](https://github.com/palmyflask/APIv2)
- Gateway: [APIv3](https://github.com/palmyflask/APIv3)
- Runner: [APIv30](https://github.com/palmyflask/APIv30)
- AI module: [Rowdy](https://github.com/palmyflask/Rowdy)

## Owner

Jayden Imel · [github.com/palmyflask](https://github.com/palmyflask) · palmyflask@outlook.com
