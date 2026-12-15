# Fly Fishing Quest

A game-style fly fishing web app for Washington, built for an MIS final project with Claude Code.

Explore seven Washington waters (Sol Duc, Puget Sound, Yakima, Spokane, Grande Ronde, and the Washington side of the Columbia and Snake rivers) to clear the fog on the map, log catches with a photo, species, length, conditions and fly, earn XP and badges, and unlock each river's shared catch feed.

## Game rules

| Event | XP |
|---|---|
| Explore a new water (check in at the river) | +50 |
| Catch 20 inches or under | +25 |
| Catch over 20 and under 30 inches (stacking "20+ inches" badge) | +200 |
| Catch 30 inches or more (stacking "30+ inches" badge) | +300 |
| First catch of a species (species badge) | +100 |

Bonuses stack. A new level every 500 XP. A river's feed stays hidden until you explore it and post a catch there yourself.

Species: steelhead, coho salmon, chinook salmon, cutthroat trout, rainbow trout, brown trout, brook trout.

## How it's built

- **Next.js 16** (App Router, React 19, TypeScript), deployed on Vercel.
- Pages: `/login`, `/` (map), `/river/[id]` (river feed), `/log` (log a catch with a **Save catch** button), `/history` and `/profile`.
- `lib/game.ts` holds the rivers, species, XP rules and scoring. `app/game-provider.tsx` holds the signed-in player and their progress.
- Supabase handles email/password login and the database: saved catches go to the `posts` table, and each player's XP, badges and explored rivers go to `profiles`, so progress follows the account to any device.
- The old single-file HTML version is kept in `legacy/index.html` for reference.

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Deploying on Vercel

In the Vercel project, open **Settings > Build and Deployment** and set **Framework Preset** to **Next.js**, with the build command, output directory and install command left on their defaults (no overrides) and the root directory empty. Every push to `main` then redeploys.

Optional: add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` under **Settings > Environment Variables**. Without them the app uses the project values built into `lib/supabase.ts`.

## Setting up Supabase (login, history and shared feeds)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste the contents of `supabase.sql`, and click **Run**. This creates the `profiles` and `posts` tables with row level security.
3. Open **Authentication > Sign In / Providers > Email**, turn off **Confirm email**, and save. Players can then sign in right after creating an account.
4. Use only the **Project URL** and the publishable (anon) key in the app. Never use the service_role (secret) key.

## Known limits (class project scope)

- Anyone can create an account and post; there is no moderation.
- A catch is "certified" by the angler choosing a species.

---

Made for MIS 325
