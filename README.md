# WHYNT GAMES (`www.games.whynt.co`)

An instant, zero-login **1P, 2P, 3P, and 4P offline local arcade** built in Dark Liquid Glass aesthetics with procedural Web Audio, animated scores, local Hall of Fame, and Party Cup tournaments.

## Features
- **Zero Login / Instant Play**: Enter 1–4 player names and pick avatars on first open—stored locally in `localStorage`.
- **1P–4P Offline Multiplayer**:
  - **5 Simultaneous 1P–4P Arenas**: Glass Pong (Quad-Wall in 3P/4P), Quick Draw (ms reflex standoff), Core Tug (4-way corner pull), Orbit Chase, and Liquid Bocce.
  - **3 Turn-Based 1P–4P Strategy & Brain Games**: Neon Connect 4 (9×7 Party Grid in 3P/4P), Infinity XO (max 3 pieces, zero draws, 4×4 in 3P/4P), and Memory Pulse (hot-seat elimination).
  - **4 Kinetic Duels with Auto 3P/4P Mini-Brackets**: Air Hockey, Prism Breaker, Laser Mirror, and Portal Ricochet.
- **WHYNT Party Cup**: 3-, 5-, or 7-game tournament gauntlet for 1P–4P with cumulative trophy standings and victory confetti podium.
- **Hall of Fame**: Persistent local wins, XP ranks, streaks, rivalries, and device records.

## Deploy to `www.games.whynt.co`
This is a pure static site with zero runtime build dependencies:
- **Cloudflare Pages / Netlify / Vercel / GitHub Pages**: Deploy the repository root directly (output directory `.`, no build command needed).
- **Custom Domain**: `CNAME` is pre-configured for `www.games.whynt.co`.

## Standalone Bundle
To regenerate the single-file standalone HTML bundle (`dist/whynt-games-standalone.html`):
```bash
node build-standalone.mjs
```
