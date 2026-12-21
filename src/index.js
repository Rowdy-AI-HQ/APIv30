#!/usr/bin/env node
// APIv30 — Rowdy runner command line entry point.
// Usage: node src/index.js [health|version|info]
// Owner: Jayden Imel <palmyflask@outlook.com>
import { runJob } from "./runner.js";

const jobName = process.argv[2] || "info";
const result = await runJob(jobName);
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.ok ? 0 : 1;
