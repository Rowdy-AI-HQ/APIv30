// APIv30 — the Rowdy runner.
// Runs named Rowdy jobs and reports structured results.
// Owner: Jayden Imel <palmyflask@outlook.com>

export const APIV2_BASE_URL =
  process.env.APIV2_BASE_URL || "https://apiv2.areturns13.workers.dev";

export const JOBS = {
  async health() {
    const response = await fetch(APIV2_BASE_URL + "/health", {
      headers: { accept: "application/json" },
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  },

  async version() {
    const response = await fetch(APIV2_BASE_URL + "/version", {
      headers: { accept: "application/json" },
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  },

  async info() {
    return {
      ok: true,
      runner: "APIv30",
      description: "Rowdy runner",
      jobs: Object.keys(JOBS),
      upstream: APIV2_BASE_URL,
      website: "https://palmyflask.github.io/Rowdy-Website/",
    };
  },
};

export async function runJob(name) {
  const job = JOBS[name];
  if (!job) {
    return { ok: false, error: "unknown_job", job: name, jobs: Object.keys(JOBS) };
  }
  const startedAt = new Date().toISOString();
  try {
    const result = await job();
    return { job: name, startedAt, finishedAt: new Date().toISOString(), ...result };
  } catch (error) {
    return { ok: false, job: name, startedAt, error: error.message };
  }
}
