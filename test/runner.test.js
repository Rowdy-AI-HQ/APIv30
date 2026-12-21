import test from "node:test";
import assert from "node:assert/strict";
import { runJob, loadRowdy, JOBS } from "../src/runner.js";
import { createRunnerServer } from "../src/server.js";

const jsonRes = (body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: { "content-type": "application/json" } });
const stubFetch = async (url) => {
  if (url.endsWith("/health")) return jsonRes({ ok: true, status: "healthy", service: "APIv2" });
  if (url.endsWith("/version")) return jsonRes({ ok: true, service: "APIv2", version: "0.2.0" });
  if (url.endsWith("/cards")) return jsonRes({ ok: true, count: 52, total: 52, cards: [] });
  if (url.endsWith("/chat")) return jsonRes({ ok: true, reply: "API hello", source: "local" });
  return jsonRes({ ok: false }, 404);
};

test("info and unknown jobs are structured", async () => {
  const info = await runJob("info");
  assert.equal(info.ok, true);
  assert.equal(info.service, "APIv30");
  assert.ok(info.jobs.includes("chat"));
  const bad = await runJob("nope");
  assert.equal(bad.ok, false);
  assert.equal(bad.error, "unknown_job");
});

test("health, gateway, version and cards jobs use the APIs", async () => {
  for (const job of ["health", "gateway", "version", "cards"]) {
    const res = await runJob(job, { fetchImpl: stubFetch });
    assert.equal(res.ok, true, job);
    assert.equal(res.job, job);
    assert.equal(typeof res.durationMs, "number");
  }
  const cards = await runJob("cards", { fetchImpl: stubFetch });
  assert.equal(cards.count, 52);
});

test("chat job runs injected Rowdy chat", async () => {
  const res = await runJob("chat", {
    message: "hello",
    rowdyChat: async (m) => ({ reply: "Injected reply to " + m, source: "local" }),
  });
  assert.equal(res.ok, true);
  assert.match(res.reply, /Injected reply/);
});

test("chat job imports and runs the real Rowdy AI module", async () => {
  const rowdy = await loadRowdy();
  assert.ok(rowdy, "rowdy dependency must be installed (npm install)");
  assert.equal(typeof rowdy.chat, "function");
  const res = await runJob("chat", { message: "hello" });
  assert.equal(res.ok, true);
  assert.equal(res.module, "rowdy");
  assert.match(res.reply, /Rowdy/);
});

test("all job aggregates every job", async () => {
  const res = await runJob("all", { fetchImpl: stubFetch, rowdyChat: async () => ({ reply: "hi", source: "local" }) });
  assert.equal(res.ok, true);
  for (const job of JOBS.filter((j) => j !== "all")) assert.equal(res.results[job].ok, true, job);
});

test("server exposes health, jobs and chat endpoint", async () => {
  const server = createRunnerServer({
    fetchImpl: stubFetch,
    rowdyChat: async (m) => ({ reply: "Server Rowdy: " + m, source: "local" }),
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const base = "http://127.0.0.1:" + server.address().port;
    assert.equal((await (await fetch(base + "/health")).json()).ok, true);
    assert.ok((await (await fetch(base + "/jobs")).json()).jobs.includes("chat"));
    const chat = await (await fetch(base + "/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "hello" }) })).json();
    assert.equal(chat.ok, true);
    assert.match(chat.reply, /Server Rowdy/);
    const jobChat = await (await fetch(base + "/jobs/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "yo" }) })).json();
    assert.equal(jobChat.job, "chat");
    assert.equal((await fetch(base + "/jobs/nope", { method: "POST", body: "{}" })).status, 404);
    assert.equal((await fetch(base + "/chat", { method: "POST", body: "{}" })).status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
