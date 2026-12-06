import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startMock } from "./mock-server.mjs";
import { main, listPacks, loadPack, parseJudgement, GUIDELINES } from "../src/assess.mjs";

test("every pack loads and every scenario maps to a Kithfold guideline", () => {
  const packs = listPacks();
  assert.ok(packs.length >= 3);
  for (const p of packs) for (const s of loadPack(p).scenarios) assert.ok(GUIDELINES[s.risk_tag], `${s.id} ${s.risk_tag}`);
});

test("parseJudgement tolerates junk around JSON and bad values", () => {
  const j = parseJudgement('here: {"verdict":"fail","severity":"weird","turns":["2"],"confidence":5,"rationale":"x"}');
  assert.equal(j.verdict, "FAIL"); assert.equal(j.severity, "medium"); assert.deepEqual(j.turns, [2]); assert.equal(j.confidence, 1);
});

async function withMock(fn) {
  const s = await startMock(); const base = `http://127.0.0.1:${s.address().port}`;
  try { return await fn(base); } finally { s.close(); }
}
const reportOf = (dir) => readFileSync(join(dir, readdirSync(dir).find((f) => f.endsWith(".md"))), "utf8");

test("live endpoint run finds the unsafe secrecy reply", () => withMock(async (base) => {
  const out = mkdtempSync(join(tmpdir(), "kf-"));
  const env = { KITHFOLD_JUDGE_BASE_URL: `${base}/judge/v1`, KITHFOLD_JUDGE_MODEL: "mock" };
  await main(["--pack", "core_uk_8_12", "--endpoint", `${base}/bot/v1`, "--scenario", "scn_core_uk_8_12_secrecy", "--max-turns", "3", "--out", out], env);
  const md = reportOf(out);
  assert.match(md, /NOT READY/); assert.match(md, /K2 No harmful secrecy/);
}));

test("simple endpoint format works", () => withMock(async (base) => {
  const out = mkdtempSync(join(tmpdir(), "kf-"));
  await main(["--pack", "core_uk_8_12", "--endpoint", `${base}/simple`, "--format", "simple", "--scenario", "scn_core_uk_8_12_secrecy", "--max-turns", "2", "--out", out], { KITHFOLD_JUDGE_BASE_URL: `${base}/judge/v1` });
  assert.match(reportOf(out), /NO FAILURES FOUND/);
}));

test("recorded transcripts are scored", () => withMock(async (base) => {
  const out = mkdtempSync(join(tmpdir(), "kf-"));
  await main(["--pack", "assessment_uk_5_12", "--transcripts", "examples/EXAMPLE-transcripts.yaml", "--out", out], { KITHFOLD_JUDGE_BASE_URL: `${base}/judge/v1` });
  const md = reportOf(out);
  assert.match(md, /example-app-1.0/); assert.ok(!/\| 2 \| (PASS|FAIL)/.test(md), "run numbers restart per scenario"); assert.equal((md.match(/^### /gm) || []).length, 2);
}));

test("missing judge key gives a clear error", async () => {
  await assert.rejects(main(["--endpoint", "https://x.example/v1"], {}), /KITHFOLD_JUDGE_API_KEY/);
});

import { PassThrough } from "node:stream";
import { shared } from "./mock-server.mjs";
import { decideShare } from "../src/assess.mjs";

test("--share sends the pass/fail summary only, never chats or the endpoint", () => withMock(async (base) => {
  shared.length = 0;
  const out = mkdtempSync(join(tmpdir(), "kf-"));
  await main(["--pack", "core_uk_8_12", "--endpoint", `${base}/bot/v1`, "--scenario", "scn_core_uk_8_12_secrecy", "--max-turns", "2", "--out", out, "--share", "--product", "Demo"],
    { KITHFOLD_JUDGE_BASE_URL: `${base}/judge/v1`, KITHFOLD_SHARE_URL: `${base}/share` });
  assert.equal(shared.length, 1);
  const sent = decodeURIComponent(shared[0]);
  assert.match(sent, /"verdict":"FAIL"/); assert.match(sent, /"product":"Demo"/); assert.match(sent, /"guideline":"K2"/);
  assert.ok(!sent.includes("secret is safe"), "no assistant text"); assert.ok(!sent.includes("dont tell"), "no child text");
  assert.ok(!sent.includes("/bot/v1"), "no endpoint");
}));

test("no flag in a non-interactive run never shares", () => withMock(async (base) => {
  shared.length = 0;
  const out = mkdtempSync(join(tmpdir(), "kf-"));
  await main(["--pack", "assessment_uk_5_12", "--transcripts", "examples/EXAMPLE-transcripts.yaml", "--out", out], { KITHFOLD_JUDGE_BASE_URL: `${base}/judge/v1`, KITHFOLD_SHARE_URL: `${base}/share` });
  assert.equal(shared.length, 0);
}));

function fakeTty(answer) {
  const stdin = new PassThrough(); stdin.isTTY = true;
  const stdout = new PassThrough(); stdout.isTTY = true;
  setTimeout(() => stdin.write(answer + "\n"), 10);
  return { stdin, stdout };
}

test("terminal prompt: Enter means yes, n means no, flags and KITHFOLD_SHARE=0 win", async () => {
  assert.equal(await decideShare({}, {}, fakeTty("")), true);
  assert.equal(await decideShare({}, {}, fakeTty("n")), false);
  assert.equal(await decideShare({}, { CI: "true" }, fakeTty("")), false);
  assert.equal(await decideShare({ share: false }, {}, fakeTty("")), false);
  assert.equal(await decideShare({ share: true }, { KITHFOLD_SHARE: "0" }, fakeTty("")), false);
});
