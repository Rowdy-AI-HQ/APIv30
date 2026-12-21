# APIv30

**APIv30** is the Rowdy runner — it runs named Rowdy jobs (health, version, info) and reports structured JSON results. Owned by Jayden Imel.

## Layout

- `src/runner.js` — job definitions and the job runner
- `src/index.js` — command line entry point
- `docs/runner.md` — runner documentation
- `package.json` — project manifest and scripts

## Run it

```sh
node src/index.js health
```

This checks APIv2 at https://apiv2.areturns13.workers.dev/health and prints the result.

## Rowdy ecosystem

- Website: [Rowdy-Website](https://github.com/palmyflask/Rowdy-Website) · [Live site](https://palmyflask.github.io/Rowdy-Website/)
- App: [Card-a-Rowt](https://github.com/palmyflask/Card-a-Rowt)
- Cloudflare service: [APIv2](https://github.com/palmyflask/APIv2)
- Gateway: [APIv3](https://github.com/palmyflask/APIv3)
- Runner: [APIv30](https://github.com/palmyflask/APIv30)
- AI module: [Rowdy](https://github.com/palmyflask/Rowdy)

## Owner

Jayden Imel · [github.com/palmyflask](https://github.com/palmyflask) · palmyflask@outlook.com
