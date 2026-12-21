#!/usr/bin/env node
// APIv30 — Rowdy runner command line entry point.
// Owner: Jayden Imel <palmyflask@outlook.com>
// Usage:
//   node src/index.js [info|health|gateway|version|cards|all]
//   node src/index.js chat "deal me a card"   (runs the Rowdy AI module)
//   node src/index.js serve [--port 3001]     (job server: POST /jobs/chat, POST /chat)
import { runJob, JOBS } from "./runner.js";
import { createRunnerServer } from "./server.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("APIv30 runner jobs: " + JOBS.join(", "));
  console.log("Usage: node src/index.js <job> [message for chat]");
  console.log("       node src/index.js serve [--port 3001]");
  process.exit(0);
}
if (args[0] === "serve") {
  const portFlag = args.indexOf("--port");
  const port = Number((portFlag >= 0 && args[portFlag + 1]) || process.env.PORT || 3001);
  createRunnerServer().listen(port, () => {
    console.log("APIv30 runner server on http://localhost:" + port);
    console.log("POST /jobs/chat {\"message\":\"hello\"} runs the Rowdy AI module");
  });
} else {
  const jobName = args[0] || "info";
  const message = args.slice(1).join(" ").trim() || undefined;
  const result = await runJob(jobName, { message });
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
}
