import { NextRequest, NextResponse } from "next/server";

/**
 * Latest real test results for the "Tested like a product" section.
 * GET  → the latest report, written by the GitHub Actions run after each production deploy.
 * POST → used only by that workflow; needs `Authorization: Bearer <QUALITY_TOKEN>`.
 * Storage: the same Upstash Redis as the leaderboard. Without it (or before the first run),
 * GET answers 204 and the page falls back to /quality.json (the report committed with the code).
 */
export const dynamic = "force-dynamic";

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const QUALITY_TOKEN = process.env.QUALITY_TOKEN;
const KEY = "quality:latest";
const MAX_BYTES = 64_000;

async function redis(command: (string | number)[]) {
  const res = await fetch(URL_ as string, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis responded ${res.status}`);
  return (await res.json()) as { result?: unknown };
}

type Report = {
  generatedAt: string;
  commit: string;
  tests: { total: number; passed: number; failed: number; list: unknown[] };
  lighthouse: Record<string, unknown>;
};

function isReport(x: unknown): x is Report {
  const r = x as Report;
  return Boolean(
    r && typeof r.generatedAt === "string" && typeof r.commit === "string" &&
    r.tests && Number.isInteger(r.tests.total) && Array.isArray(r.tests.list) &&
    r.lighthouse && typeof r.lighthouse === "object",
  );
}

export async function GET() {
  if (!URL_ || !TOKEN) return new NextResponse(null, { status: 204 });
  try {
    const { result } = await redis(["GET", KEY]);
    if (typeof result !== "string") return new NextResponse(null, { status: 204 });
    return new NextResponse(result, {
      headers: { "Content-Type": "application/json", "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" },
    });
  } catch {
    return NextResponse.json({ error: "Unavailable" }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  if (!URL_ || !TOKEN || !QUALITY_TOKEN) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  if (req.headers.get("authorization") !== `Bearer ${QUALITY_TOKEN}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const text = await req.text();
  if (text.length > MAX_BYTES) return NextResponse.json({ error: "Report too large" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!isReport(body)) return NextResponse.json({ error: "Not a quality report" }, { status: 400 });
  try {
    await redis(["SET", KEY, JSON.stringify(body)]);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not store the report" }, { status: 502 });
  }
}
