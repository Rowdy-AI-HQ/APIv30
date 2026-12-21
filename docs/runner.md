# APIv30 runner

APIv30 runs named Rowdy jobs and prints structured JSON results. It is the runner for the Rowdy ecosystem.

## Jobs

- `health` — checks APIv2 at https://apiv2.areturns13.workers.dev/health
- `version` — reads the APIv2 version
- `info` — describes the runner and lists its jobs

## Usage

```sh
node src/index.js health
node src/index.js version
node src/index.js info
```

Each run reports the job name, start and finish times, and `ok: true` or `false`. The process exit code is `0` on success and `1` on failure, so the runner fits scripts and CI.

## Configuration

- `APIV2_BASE_URL` — upstream base URL (default `https://apiv2.areturns13.workers.dev`)
