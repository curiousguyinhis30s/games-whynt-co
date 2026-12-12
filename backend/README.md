# Whynt Games — Cloud Backend & Security (Cloudflare Workers + D1)

Because `games.whynt.co` runs on GitHub Pages (static frontend), this folder provides the zero-maintenance serverless backend for cross-device **4-Digit PIN Accounts**, **Cloud Photo Avatars**, **Global Hall of Fame**, and **Community Game Requests**.

## Security Architecture
- **4-Digit Visual PINs** (easy for a 5-year-old or 50-year-old) hashed with **PBKDF2-SHA256 (100,000 iterations + random 16-byte salt)** via Web Crypto — plaintext PINs are never stored.
- **Brute-Force Lockout**: 5 incorrect PIN tries automatically lock the account for 5 minutes (and 30s locally on-device).
- **Signed Stateless Sessions**: 30-day **HMAC-SHA256 JWT** signed with your private `JWT_SECRET` Cloudflare secret.
- **Strict CORS & Security Headers**: Restricted to `https://games.whynt.co`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
- **Avatar Hardening**: Strict MIME regex (`jpeg/png/webp`) + 68 KB cap.

## Deploy in 4 Commands (Free Cloudflare Tier)
```bash
cd backend
npx wrangler login
npx wrangler d1 create whynt-games-db   # paste database_id into wrangler.toml
npx wrangler d1 execute whynt-games-db --remote --file=./schema.sql
npx wrangler secret put JWT_SECRET      # paste any random 32+ char secret
npx wrangler deploy
```

Then point custom domain `api.games.whynt.co` to the worker in Cloudflare Dashboard and set `window.WHYNT_API_URL = 'https://api.games.whynt.co'` in `index.html`. Until connected, `games.whynt.co` automatically uses local PBKDF2-SHA256 storage with full offline parity.
