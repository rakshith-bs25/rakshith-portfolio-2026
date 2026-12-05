import { NextRequest, NextResponse } from "next/server";

/**
 * Shared top-3 leaderboard for the Arcade games.
 * Storage: Upstash Redis (free tier) over its REST API, so no extra npm package is needed.
 * Env vars (either naming works, Vercel's Upstash integration sets the KV_* ones):
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *   KV_REST_API_URL / KV_REST_API_TOKEN
 * Without them the API answers 503 and the games fall back to browser storage.
 */
export const dynamic = "force-dynamic";

const TOP = 3;
const POSTS_PER_MINUTE = 5;

// high: true = higher score is better. min/max reject impossible scores.
const GAMES: Record<string, { high: boolean; min: number; max: number }> = {
  bughunt: { high: true, min: 1, max: 2500 },
  spotbug: { high: true, min: 1, max: 200 },
  runner: { high: true, min: 1, max: 2000 },
  sqlgolf: { high: false, min: 20, max: 1000 },
  merge: { high: true, min: 1, max: 400 },
  apitetris: { high: true, min: 1, max: 6000 },
  regex: { high: true, min: 1, max: 600 },
  memleak: { high: true, min: 1, max: 2000 },
};

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

type Entry = { n: string; s: number };

// Keeps letters (any language), digits, spaces and . _ -
const NAME_FILTER = new RegExp("[^\\p{L}\\p{N} ._-]", "gu");

async function redis(commands: (string | number)[][]) {
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis responded ${res.status}`);
  return (await res.json()) as { result?: unknown; error?: string }[];
}

const key = (game: string) => `lb:${game}`;

function readCommand(game: string): (string | number)[] {
  return GAMES[game].high
    ? ["ZREVRANGE", key(game), 0, TOP - 1, "WITHSCORES"]
    : ["ZRANGE", key(game), 0, TOP - 1, "WITHSCORES"];
}

function parseTop(result: unknown): Entry[] {
  const flat = Array.isArray(result) ? (result as string[]) : [];
  const out: Entry[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    try {
      const m = JSON.parse(flat[i]) as { n?: string };
      out.push({ n: String(m.n ?? "Anonymous"), s: Number(flat[i + 1]) });
    } catch {
      out.push({ n: "Anonymous", s: Number(flat[i + 1]) });
    }
  }
  return out;
}

const notConfigured = () =>
  NextResponse.json({ error: "Leaderboard storage is not configured" }, { status: 503 });

export async function GET(req: NextRequest) {
  if (!URL_ || !TOKEN) return notConfigured();
  const game = req.nextUrl.searchParams.get("game") ?? "";
  if (!GAMES[game]) return NextResponse.json({ error: "Unknown game" }, { status: 400 });
  try {
    const [r] = await redis([readCommand(game)]);
    return NextResponse.json({ top: parseTop(r.result) });
  } catch {
    return NextResponse.json({ error: "Leaderboard unavailable" }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  if (!URL_ || !TOKEN) return notConfigured();
  let body: { game?: string; name?: string; score?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const game = String(body.game ?? "");
  const cfg = GAMES[game];
  if (!cfg) return NextResponse.json({ error: "Unknown game" }, { status: 400 });

  const score = Number(body.score);
  if (!Number.isInteger(score) || score < cfg.min || score > cfg.max)
    return NextResponse.json({ error: "That score doesn't look right" }, { status: 400 });

  const name = String(body.name ?? "")
    .replace(NAME_FILTER, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);
  if (!name) return NextResponse.json({ error: "Please enter a name" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const rl = `rl:${ip}`;

  try {
    const [, count] = await redis([
      ["SET", rl, 0, "EX", 60, "NX"],
      ["INCR", rl],
    ]);
    if (Number(count.result) > POSTS_PER_MINUTE)
      return NextResponse.json({ error: "Too many scores. Try again in a minute." }, { status: 429 });

    const member = JSON.stringify({ n: name, t: Date.now() });
    // Keep only the best TOP entries: drop the rest after adding.
    const trim: (string | number)[] = cfg.high
      ? ["ZREMRANGEBYRANK", key(game), 0, -(TOP + 1)]
      : ["ZREMRANGEBYRANK", key(game), TOP, -1];
    const res = await redis([["ZADD", key(game), score, member], trim, readCommand(game)]);
    return NextResponse.json({ top: parseTop(res[2].result) });
  } catch {
    return NextResponse.json({ error: "Leaderboard unavailable" }, { status: 502 });
  }
}
