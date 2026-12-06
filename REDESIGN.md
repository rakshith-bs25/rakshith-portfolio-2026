# Portfolio redesign (December 2026)

The homepage now runs the redesigned site: clean profile, light/dark mode,
project case studies, "Ask my AI" (Rakshith AI, scripted for now), ⌘K search,
4 colour themes, live Berlin time, select-any-text-to-ask, a real tested-like-a-product
section, personal company links (/for/sap), Vercel Web Analytics, and the Arcade (8 games).

## Run it

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Where things are

| Path | What it is |
|---|---|
| `src/app/layout.tsx` | Layout: self-hosted fonts, theme before first paint, Vercel Analytics |
| `src/app/for/[company]/page.tsx` | Personal links: `/for/sap` greets that company (not indexed by Google) |
| `src/app/themes.css`, `public/js/theme.js` | Colour themes (Cobalt, Forest, Plum, Ink) and the picker |
| `src/app/extras.css`, `public/js/extras.js` | Live Berlin time, select-to-ask, console hello, footer, Quality section styles |
| `src/app/api/quality/route.ts` | Latest real test report (GET) and upload from GitHub Actions (POST) |
| `tests/e2e/` | Playwright tests (+ axe accessibility) |
| `scripts/quality-report.mjs` | Runs Lighthouse, merges test results, writes/publishes the report |
| `.github/workflows/quality.yml` | Tests on every PR, tests + Lighthouse after every production deploy |
| `public/quality.json` | Last report, used until the first CI report is published |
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
- Next.js 15.5 + React 19 (14.x no longer gets security fixes).
- Impressum and Datenschutz are drafts: fill in the highlighted parts before going live.
- Chat answers are scripted keyword matches. Real version: Vercel AI SDK + an LLM grounded in a profile file.

## Next steps

1. Convert sections in `markup.ts` into React components (Hero, About, Experience, Projects, Skills, Quality, Arcade, Footer).
2. Move project and experience data into `src/data/*.ts`.
3. Replace the scripted chat with a real `/api/chat` route.
4. Shared leaderboard (Supabase free tier).
5. More Playwright tests for each game.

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


## Tests and the Quality section

```bash
npm run build && npm run start          # in one terminal
npx playwright install chromium         # once
npm run test:e2e                        # 35 tests, report in playwright-report/
npm run quality                         # Lighthouse + writes public/quality.json
```

After every successful **production** deploy, GitHub Actions runs the tests and Lighthouse
against the live site and posts the report to `/api/quality` (stored in the same Upstash Redis).
The Quality section shows that report, or `public/quality.json` until the first one exists.

Setup (once):
1. Make up a long random password, for example from `openssl rand -hex 32`.
2. Vercel → project → Settings → Environment Variables: `QUALITY_TOKEN` = that password (Production).
3. GitHub → repo → Settings → Secrets and variables → Actions:
   - Secret `QUALITY_TOKEN` = the same password
   - Variable `SITE_URL` = your production URL, for example `https://rakshith.de`
4. Redeploy. The next production deploy triggers the workflow.

## Analytics

Vercel → project → **Analytics** → Enable (free on Hobby, cookieless).
Shows visitors, pages, referrers, countries, devices. City is not available.
Company links like `/for/sap` appear as their own pages, so you can see which company opened theirs.
