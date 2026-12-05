# Portfolio redesign (December 2026)

The homepage now runs the redesigned site: clean profile, light/dark mode,
project case studies, "Chat with my AI" (scripted for now), ⌘K search,
"tested like a product" section, and the Arcade (8 games).

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Where things are

| Path | What it is |
|---|---|
| `src/app/layout.tsx` | New minimal layout (fonts, metadata) |
| `src/app/page.tsx` | Renders `SiteApp` |
| `src/app/site.css` | All styles for the redesign |
| `src/components/site/SiteApp.tsx` | Client component: renders markup, loads the scripts |
| `src/components/site/markup.ts` | The page HTML (all sections, chat, CV view, search) |
| `public/js/site.js` | Homepage logic: theme, projects, chat, search, routing (`#chat`, `#cv`, `#project-…`, `#arcade-…`) |
| `public/js/arcade.js` | Arcade: Bug Hunt 2.0, Spot the Bug, Deploy Runner, SQL Golf, Merge Conflict, API Tetris, Regex Hunter, Memory Leak |
| `src/app/api/leaderboard/route.ts` | Shared top-3 leaderboard API (Upstash Redis over REST) |
| `public/images/` | Optimised photos: circle, portrait, chat avatar |

The old components in `src/components/*.tsx` and `src/app/globals.css` are no longer used.
They are left in place so nothing is lost; delete them once you're happy.

## Notes

- `public/profile.png` is 8.7 MB. Compress it (for example to WebP, ~200 KB) before deploying.
- SQL Golf loads sql.js from cdnjs at runtime.
- Leaderboards: shared top 3 per game via Upstash Redis. Without keys they fall back to each visitor's browser.
- Chat answers are scripted keyword matches. Real version: Vercel AI SDK + an LLM grounded in a profile file.

## Next steps

1. Convert sections in `markup.ts` into React components (Hero, About, Experience, Projects, Skills, Quality, Arcade, Footer).
2. Move project and experience data into `src/data/*.ts`.
3. Replace the scripted chat with a real `/api/chat` route.
4. Shared leaderboard (Supabase free tier).
5. Playwright tests for the homepage, chat and each game.

## Arcade leaderboard setup (Upstash Redis, free)

1. Vercel dashboard → your project → **Storage** → **Create** → **Upstash Redis** (free plan).
   Or create a database at console.upstash.com.
2. Copy the REST URL and token into `.env.local`:
   ```
   UPSTASH_REDIS_REST_URL=...
   UPSTASH_REDIS_REST_TOKEN=...
   ```
   The Vercel integration may name them `KV_REST_API_URL` / `KV_REST_API_TOKEN`; both work.
3. Restart `npm run dev`. The result screen will say "Top 3 · all players".

The API keeps only the top 3 per game, rejects impossible scores, cleans names (max 16 characters)
and allows 5 score posts per minute per visitor. `.env.local` is git-ignored, so the keys stay private.
