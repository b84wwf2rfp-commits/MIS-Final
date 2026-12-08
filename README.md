# Fly Fishing Quest

A game-style fly fishing web app for Washington, built for an MIS final project with Claude Code.

Explore seven Washington waters (Sol Duc, Puget Sound, Yakima, Spokane, Grande Ronde, and the Washington side of the Columbia and Snake rivers) to clear the fog on the map, log catches with a photo, species, length, conditions and fly, earn XP and badges, and unlock each river's shared catch feed.

## Game rules

| Event | XP |
|---|---|
| Explore a new water (GPS within 15 miles, or manual check-in) | +50 |
| Catch 20 inches or under | +25 |
| Catch over 20 and under 30 inches (stacking "20+ inches" badge) | +200 |
| Catch 30 inches or more (stacking "30+ inches" badge) | +300 |
| First catch of a species (species badge) | +100 |

Bonuses stack. A new level every 500 XP. A river's feed stays hidden until you explore it and post a catch there yourself.

Species: steelhead, coho salmon, chinook salmon, cutthroat trout, rainbow trout, brown trout, brook trout.

## How it's built

- One file, `index.html`: plain HTML, CSS and JavaScript with no build step.
- Screens: Login, Map, River feed, Log a catch (with a **Save catch** button), History and Profile.
- With Supabase set up, players sign in with email and password. Saved catches go to the `posts` table, and each player's XP, badges and explored rivers go to `profiles`, so progress follows the account to any device.
- Without Supabase, the app runs in device-only mode: no login, and everything is saved in the browser (`localStorage`).
- Hosted on GitHub Pages; it also runs by opening `index.html` directly.

## Setting up Supabase (login, history and shared feeds)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste the contents of `supabase.sql`, and click **Run**. This creates the `profiles` and `posts` tables with row level security.
3. Open **Authentication > Sign In / Providers > Email**, turn off **Confirm email**, and save. Players can then sign in right after creating an account.
4. Open **Project Settings > API** and copy the **Project URL** and the **anon** (publishable) key. Never use the service_role (secret) key in the app.
5. Paste both into the `CONFIG` block near the top of the script in `index.html` and push.

## Known limits (class project scope)

- Anyone can create an account and post; there is no moderation.
- A catch is "certified" by the angler choosing a species.
- Progress is tied to one browser; clearing site data resets it.
