#!/usr/bin/env node
/**
 * Builds the real quality report shown on the site.
 *  1. reads the Playwright results (test-results/results.json)
 *  2. runs Lighthouse on BASE_URL (mobile + desktop)
 *  3. writes public/quality.json        (--write)
 *     and/or POSTs it to the live site  (--publish, needs QUALITY_ENDPOINT + QUALITY_TOKEN)
 *
 *   BASE_URL=http://localhost:3000 node scripts/quality-report.mjs --write
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const args = new Set(process.argv.slice(2));
const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const RESULTS = "test-results/results.json";

/* ---------- Playwright ---------- */
function readTests() {
  if (!existsSync(RESULTS)) throw new Error(`${RESULTS} not found. Run "npm run test:e2e" first.`);
  const report = JSON.parse(readFileSync(RESULTS, "utf8"));
  const list = [];
  const walk = (suite, path) => {
    const here = suite.title && !suite.title.endsWith(".ts") ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        const last = t.results?.[t.results.length - 1];
        const status =
          t.status === "skipped" ? "skipped" : t.status === "flaky" ? "flaky" : t.status === "expected" ? "passed" : "failed";
        list.push({
          group: here[here.length - 1] ?? "",
          title: spec.title,
          status,
          ms: Math.round((t.results ?? []).reduce((a, r) => a + (r.duration ?? 0), 0)),
          error: status === "failed" ? String(last?.error?.message ?? "").split("\n")[0].replace(/\u001b\[\d+m/g, "").slice(0, 160) : undefined,
        });
      }
    }
    for (const s of suite.suites ?? []) walk(s, here);
  };
  for (const s of report.suites ?? []) walk(s, []);
  const count = (st) => list.filter((t) => t.status === st).length;
  return {
    total: list.length,
    passed: count("passed"),
    failed: count("failed"),
    flaky: count("flaky"),
    skipped: count("skipped"),
    durationMs: Math.round(report.stats?.duration ?? 0),
    list,
  };
}

/* ---------- Lighthouse ---------- */
async function runLighthouse() {
  const chrome = await chromeLauncher.launch({
    chromePath: process.env.CHROME_PATH || undefined,
    chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"],
  });
  const categories = ["performance", "accessibility", "best-practices", "seo"];
  const out = {};
  try {
    for (const formFactor of ["mobile", "desktop"]) {
      const config = formFactor === "desktop" ? (await import("lighthouse/core/config/desktop-config.js")).default : undefined;
      const { lhr } = await lighthouse(`${BASE_URL}/`, { port: chrome.port, onlyCategories: categories, logLevel: "error" }, config);
      const a = lhr.audits;
      out[formFactor] = {
        scores: Object.fromEntries(categories.map((c) => [c, Math.round((lhr.categories[c].score ?? 0) * 100)])),
        metrics: {
          lcp: a["largest-contentful-paint"].displayValue,
          cls: a["cumulative-layout-shift"].displayValue,
          tbt: a["total-blocking-time"].displayValue,
          fcp: a["first-contentful-paint"].displayValue,
        },
      };
      console.log(`lighthouse ${formFactor}:`, out[formFactor].scores);
    }
  } finally {
    await chrome.kill();
  }
  return out;
}

/* ---------- run info ---------- */
function gitCommit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "local";
  }
}

const tests = readTests();
const lh = await runLighthouse();
const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
const report = {
  generatedAt: new Date().toISOString(),
  source: process.env.CI ? "ci" : "local",
  url: BASE_URL,
  commit: gitCommit(),
  repo: GITHUB_REPOSITORY ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}` : undefined,
  runUrl: GITHUB_RUN_ID ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}` : undefined,
  tests,
  lighthouse: lh,
};

console.log(`tests: ${tests.passed}/${tests.total} passed, ${tests.failed} failed, ${tests.skipped} skipped`);

if (args.has("--write")) {
  writeFileSync("public/quality.json", JSON.stringify(report, null, 2) + "\n");
  console.log("wrote public/quality.json");
}
if (args.has("--publish")) {
  const { QUALITY_ENDPOINT, QUALITY_TOKEN } = process.env;
  if (!QUALITY_ENDPOINT || !QUALITY_TOKEN) throw new Error("QUALITY_ENDPOINT and QUALITY_TOKEN are required for --publish");
  const res = await fetch(QUALITY_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${QUALITY_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(report),
  });
  if (!res.ok) throw new Error(`Publishing failed: ${res.status} ${await res.text()}`);
  console.log("published to", QUALITY_ENDPOINT);
}
