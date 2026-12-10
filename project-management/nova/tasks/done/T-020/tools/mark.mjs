#!/usr/bin/env node
// mark.mjs <start|end|person-start|person-end> <n> <run>: one timestamped line in marks.jsonl. Silent.
import { appendFileSync } from "node:fs";

const [ev, n, run, ...rest] = process.argv.slice(2);
if (!["start", "end", "person-start", "person-end"].includes(ev) || !/^\d+$/.test(n ?? "") || !/^[A-Za-z0-9_-]+$/.test(run ?? "") || rest.length) {
  console.error("usage: node mark.mjs <start|end|person-start|person-end> <n> <run>");
  process.exit(1);
}
appendFileSync(new URL("marks.jsonl", import.meta.url), JSON.stringify({ run, ev, n: Number(n), t: Date.now() }) + "\n");
