import { test, expect } from "@playwright/test";

test.describe("Leaderboard API", () => {
  test("rejects an impossible score", async ({ request }) => {
    const res = await request.post("/api/leaderboard", { data: { game: "bughunt", name: "Cheater", score: 999999 } });
    test.skip(res.status() === 503, "Leaderboard storage is not configured in this environment");
    expect(res.status()).toBe(400);
  });

  test("rejects an unknown game", async ({ request }) => {
    const res = await request.get("/api/leaderboard?game=minesweeper");
    test.skip(res.status() === 503, "Leaderboard storage is not configured in this environment");
    expect(res.status()).toBe(400);
  });
});
