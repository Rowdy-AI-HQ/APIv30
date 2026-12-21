// APIv30 job server — run jobs over HTTP, including the Rowdy AI
// module chat job. Start with: node src/index.js serve --port 3001
import { createServer } from "node:http";
import { runJob, JOBS } from "./runner.js";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept",
};

export function createRunnerServer(options) {
  const opts = options || {};
  function sendJson(res, status, body) {
    res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...CORS });
    res.end(JSON.stringify(body, null, 2));
  }
  async function readJson(req) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString("utf8").trim();
    if (!raw) return {};
    return JSON.parse(raw);
  }
  return createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    const path = url.pathname.replace(/\/$/, "") || "/";
    if (req.method === "OPTIONS") { res.writeHead(204, CORS); return res.end(); }
    try {
      if (req.method === "GET" && path === "/")
        return sendJson(res, 200, { ok: true, service: "APIv30", description: "Rowdy runner server", jobs: JOBS, endpoints: ["GET /health", "GET /jobs", "POST /jobs/:name", "POST /chat"] });
      if (req.method === "GET" && path === "/health")
        return sendJson(res, 200, { ok: true, status: "healthy", service: "APIv30", jobs: JOBS, time: new Date().toISOString() });
      if (req.method === "GET" && path === "/jobs")
        return sendJson(res, 200, { ok: true, service: "APIv30", jobs: JOBS });
      if (req.method === "POST" && (path === "/chat" || path.startsWith("/jobs/"))) {
        const jobName = path === "/chat" ? "chat" : decodeURIComponent(path.slice("/jobs/".length));
        let body;
        try { body = await readJson(req); }
        catch { return sendJson(res, 400, { ok: false, error: "invalid_json", hint: "POST JSON like {\"message\":\"hello\"}" }); }
        if (jobName === "chat" && !(body.message || body.prompt))
          return sendJson(res, 400, { ok: false, error: "missing_message", hint: "POST {\"message\":\"hello\"}" });
        const result = await runJob(jobName, { ...opts, message: body.message || body.prompt });
        return sendJson(res, result.ok ? 200 : result.error === "unknown_job" ? 404 : 502, result);
      }
      return sendJson(res, 404, { ok: false, error: "not_found", path: url.pathname, service: "APIv30", jobs: JOBS });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: "server_error", detail: String((err && err.message) || err) });
    }
  });
}

export default createRunnerServer;
