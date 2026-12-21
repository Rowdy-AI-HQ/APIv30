// APIv30 — the Rowdy runner, by Jayden Imel.
// Real jobs against the live ecosystem, including a chat job that
// imports and runs the Rowdy AI module (github:palmyflask/Rowdy,
// installed as the "rowdy" dependency). If that dependency is not
// installed yet, the chat job falls back to APIv2 POST /chat and says
// so in its result — run npm install for the real module.
export const APIV2_BASE_URL = "https://apiv2.areturns13.workers.dev";
export const APIV3_BASE_URL = "https://apiv3.areturns13.workers.dev";
export const JOBS = ["info", "health", "gateway", "version", "cards", "chat", "all"];

async function fetchJson(fetchImpl, url, init, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 10000);
  try {
    const res = await fetchImpl(url, { ...(init || {}), signal: controller.signal, headers: { accept: "application/json", ...((init && init.headers) || {}) } });
    const body = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, body };
  } finally { clearTimeout(timer); }
}

let cachedRowdy = null;
export async function loadRowdy() {
  if (cachedRowdy) return cachedRowdy;
  try {
    const mod = await import("rowdy");
    const createRowdy = mod.createRowdy || mod.default;
    if (typeof createRowdy !== "function") throw new Error("rowdy module has no createRowdy export");
    cachedRowdy = createRowdy();
    return cachedRowdy;
  } catch {
    return null;
  }
}

async function chatJob(opts) {
  const message = opts.message || "hello";
  if (typeof opts.rowdyChat === "function") {
    const res = await opts.rowdyChat(message);
    return { ok: true, module: "injected", message, reply: res.reply, source: res.source || "injected" };
  }
  const rowdy = await loadRowdy();
  if (rowdy) {
    const res = await rowdy.chat(message);
    return { ok: res.ok, module: "rowdy", message, reply: res.reply, source: res.source, model: res.model || null };
  }
  const apiBase = (opts.apiBaseUrl || process.env.APIV2_BASE_URL || APIV2_BASE_URL).replace(/\/$/, "");
  const { ok, status, body } = await fetchJson(opts.fetchImpl || fetch, apiBase + "/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message }),
  }, opts.timeoutMs);
  return { ok, module: "api-fallback (run npm install for the Rowdy module)", message, reply: body.reply || null, source: body.source || null, status };
}

export async function runJob(name, options) {
  const opts = options || {};
  const fetchImpl = opts.fetchImpl || fetch;
  const apiBase = (opts.apiBaseUrl || process.env.APIV2_BASE_URL || APIV2_BASE_URL).replace(/\/$/, "");
  const gatewayBase = (opts.gatewayBaseUrl || process.env.APIV3_BASE_URL || APIV3_BASE_URL).replace(/\/$/, "");
  const started = Date.now();
  const job = String(name || "info").toLowerCase();
  let result;
  try {
    if (job === "info") {
      result = { ok: true, service: "APIv30", version: "0.2.0", description: "Rowdy runner: real jobs for APIv2, APIv3 and the Rowdy AI module", jobs: JOBS, api: apiBase, gateway: gatewayBase };
    } else if (job === "health" || job === "version") {
      const r = await fetchJson(fetchImpl, apiBase + "/" + job, null, opts.timeoutMs);
      result = { ok: r.ok && r.body.ok !== false, url: apiBase + "/" + job, status: r.status, body: r.body };
    } else if (job === "gateway") {
      const r = await fetchJson(fetchImpl, gatewayBase + "/health", null, opts.timeoutMs);
      result = { ok: r.ok && r.body.ok !== false, url: gatewayBase + "/health", status: r.status, body: r.body };
    } else if (job === "cards") {
      const r = await fetchJson(fetchImpl, apiBase + "/cards", null, opts.timeoutMs);
      result = { ok: r.ok && r.body.count === 52, url: apiBase + "/cards", status: r.status, count: r.body.count, total: r.body.total };
    } else if (job === "chat") {
      result = await chatJob({ ...opts, fetchImpl });
    } else if (job === "all") {
      const names = ["info", "health", "gateway", "version", "cards", "chat"];
      const results = {};
      for (const n of names) results[n] = await runJob(n, opts);
      result = { ok: names.every((n) => results[n].ok), results };
    } else {
      result = { ok: false, error: "unknown_job", job, jobs: JOBS };
    }
  } catch (err) {
    result = { ok: false, error: "job_failed", detail: String((err && err.message) || err) };
  }
  return { job, service: "APIv30", startedAt: new Date(started).toISOString(), durationMs: Date.now() - started, ...result };
}

export default runJob;
