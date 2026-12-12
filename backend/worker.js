/* =====================================================================
 * WHYNT GAMES ATELIER — PRODUCTION CLOUDFLARE WORKER BACKEND
 * Security Features:
 *  - 4-Digit PIN auth with PBKDF2-SHA256 (100,000 iterations + 16B random salt)
 *  - Constant-time hash verification (prevents timing side-channels)
 *  - Per-account brute-force lockout (5 wrong tries -> 5 min cooldown)
 *  - Stateless HMAC-SHA256 signed JWT tokens (30-day expiry)
 *  - Strict Origin CORS allowlist (games.whynt.co) + Security Headers
 *  - Strict avatar MIME/size validation (<= 65 KB data:image/)
 * ===================================================================== */

const ALLOWED_ORIGINS = new Set([
  'https://games.whynt.co',
  'https://www.games.whynt.co',
  'http://127.0.0.1:4182',
  'http://localhost:4182'
]);

const enc = new TextEncoder();

function hexFromBytes(buf) {
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesFromHex(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function derivePinHash(pin, saltHex) {
  const keyMat = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: bytesFromHex(saltHex), iterations: 100000, hash: 'SHA-256' },
    keyMat,
    256
  );
  return hexFromBytes(bits);
}

function b64urlEncode(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  return atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
}

async function signJwt(payload, secret) {
  const header = b64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64urlEncode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 }));
  const data = `${header}.${body}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return `${data}.${b64urlEncode(String.fromCharCode(...new Uint8Array(sig)))}`;
}

async function verifyJwt(token, secret) {
  try {
    const [header, body, sig] = String(token || '').split('.');
    if (!header || !body || !sig) return null;
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const expectedSig = await crypto.subtle.sign('HMAC', key, enc.encode(`${header}.${body}`));
    const expectedB64 = b64urlEncode(String.fromCharCode(...new Uint8Array(expectedSig)));
    if (!timingSafeEqualStr(sig, expectedB64)) return null;
    const parsed = JSON.parse(b64urlDecode(body));
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function sanitizeUsername(raw) {
  return String(raw || '').trim().replace(/[^a-zA-Z0-9 _-]/g, '').replace(/\s+/g, ' ').slice(0, 14).toUpperCase();
}

function sanitizePin(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length === 4 ? digits : '';
}

function sanitizePhoto(raw) {
  if (typeof raw !== 'string') return null;
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(raw)) return null;
  if (raw.length > 68000) return null;
  return raw;
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allow = ALLOWED_ORIGINS.has(origin) ? origin : 'https://games.whynt.co';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function jsonRes(request, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders(request) });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const secret = env.JWT_SECRET || 'CHANGE_ME_VIA_WRANGLER_SECRET';

    if (path === '/api/health') {
      return jsonRes(request, { ok: true, service: 'whynt-games-api', ts: Date.now() });
    }

    // 1. Register New Player Account with 4-Digit PIN
    if (path === '/api/auth/register' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = sanitizeUsername(body.username);
      const pin = sanitizePin(body.pin);
      if (username.length < 2) return jsonRes(request, { error: 'Name must be at least 2 characters.' }, 400);
      if (!pin) return jsonRes(request, { error: 'Please pick a 4-digit PIN (e.g. 1234).' }, 400);

      const exists = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
      if (exists) return jsonRes(request, { error: `"${username}" is already taken — sign in with your PIN!` }, 409);

      const saltBytes = crypto.getRandomValues(new Uint8Array(16));
      const saltHex = hexFromBytes(saltBytes);
      const pinHash = await derivePinHash(pin, saltHex);
      const avatar = String(body.avatar || 'bolt').slice(0, 16);
      const photo = sanitizePhoto(body.photo);
      const fav = body.favoriteMode === 'multi' ? 'multi' : 'solo';
      const now = Date.now();

      const ins = await env.DB.prepare(
        'INSERT INTO users (username, pin_hash, pin_salt, avatar, photo_b64, favorite_mode, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(username, pinHash, saltHex, avatar, photo, fav, now, now).run();

      const uid = ins.meta.last_row_id;
      const token = await signJwt({ uid, username }, secret);
      return jsonRes(request, {
        ok: true,
        token,
        account: { username, avatar, photo, favoriteMode: fav, wins: 0, gamesPlayed: 0, xp: 0 }
      }, 201);
    }

    // 2. Login with Username + 4-Digit PIN (with Brute-Force Cooldown)
    if (path === '/api/auth/login' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = sanitizeUsername(body.username);
      const pin = sanitizePin(body.pin);
      if (!username || !pin) return jsonRes(request, { error: 'Enter your name and 4-digit PIN.' }, 400);

      const user = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
      if (!user) return jsonRes(request, { error: 'Account not found.' }, 404);

      const now = Date.now();
      if (user.locked_until && user.locked_until > now) {
        const secs = Math.ceil((user.locked_until - now) / 1000);
        return jsonRes(request, { error: `Too many wrong PINs. Try again in ${secs}s.` }, 429);
      }

      const candidate = await derivePinHash(pin, user.pin_salt);
      if (!timingSafeEqualStr(candidate, user.pin_hash)) {
        const nextFails = (user.failed_attempts || 0) + 1;
        const lockUntil = nextFails >= 5 ? now + 5 * 60 * 1000 : 0;
        await env.DB.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?')
          .bind(nextFails >= 5 ? 0 : nextFails, lockUntil, user.id).run();
        return jsonRes(request, {
          error: lockUntil ? 'Locked for 5 minutes after 5 wrong PINs.' : `Wrong PIN (${5 - nextFails} tries left).`
        }, 401);
      }

      await env.DB.prepare('UPDATE users SET failed_attempts = 0, locked_until = 0, last_login_at = ? WHERE id = ?')
        .bind(now, user.id).run();

      const token = await signJwt({ uid: user.id, username: user.username }, secret);
      return jsonRes(request, {
        ok: true,
        token,
        account: {
          username: user.username,
          avatar: user.avatar,
          photo: user.photo_b64 || null,
          favoriteMode: user.favorite_mode,
          wins: user.wins,
          gamesPlayed: user.games_played,
          xp: user.xp
        }
      });
    }

    // 3. Update Profile Avatar / Photo / Favorite Mode (Authenticated)
    if (path === '/api/profile' && request.method === 'PUT') {
      const authHeader = request.headers.get('Authorization') || '';
      const claims = await verifyJwt(authHeader.replace(/^Bearer\s+/i, ''), secret);
      if (!claims) return jsonRes(request, { error: 'Unauthorized' }, 401);

      const body = await request.json().catch(() => ({}));
      const avatar = String(body.avatar || 'bolt').slice(0, 16);
      const photo = body.photo !== undefined ? sanitizePhoto(body.photo) : undefined;
      const fav = body.favoriteMode === 'multi' ? 'multi' : 'solo';

      if (photo !== undefined) {
        await env.DB.prepare('UPDATE users SET avatar = ?, photo_b64 = ?, favorite_mode = ? WHERE id = ?')
          .bind(avatar, photo, fav, claims.uid).run();
      } else {
        await env.DB.prepare('UPDATE users SET avatar = ?, favorite_mode = ? WHERE id = ?')
          .bind(avatar, fav, claims.uid).run();
      }
      return jsonRes(request, { ok: true });
    }

    // 4. Submit Match Score (Authenticated)
    if (path === '/api/scores' && request.method === 'POST') {
      const authHeader = request.headers.get('Authorization') || '';
      const claims = await verifyJwt(authHeader.replace(/^Bearer\s+/i, ''), secret);
      if (!claims) return jsonRes(request, { error: 'Unauthorized' }, 401);

      const body = await request.json().catch(() => ({}));
      const gameId = String(body.gameId || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 24);
      const score = Math.max(0, Math.min(999999, Math.floor(Number(body.score) || 0)));
      const won = body.won ? 1 : 0;
      const statText = String(body.statText || '').slice(0, 140);
      if (!gameId) return jsonRes(request, { error: 'Invalid gameId' }, 400);

      await env.DB.prepare('INSERT INTO scores (user_id, game_id, score, won, stat_text, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(claims.uid, gameId, score, won, statText, Date.now()).run();
      await env.DB.prepare('UPDATE users SET games_played = games_played + 1, wins = wins + ?, xp = xp + ? WHERE id = ?')
        .bind(won, won ? 60 : 20, claims.uid).run();
      return jsonRes(request, { ok: true });
    }

    // 5. Global Hall of Fame Leaderboard
    if (path === '/api/leaderboard' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        'SELECT username, avatar, photo_b64, wins, games_played, xp FROM users ORDER BY xp DESC, wins DESC LIMIT 25'
      ).all();
      return jsonRes(request, { ok: true, players: rows.results || [] });
    }

    // 6. Community Game & Feature Requests Board
    if (path === '/api/requests' && request.method === 'GET') {
      const rows = await env.DB.prepare(
        'SELECT id, author, category, title, details, votes, created_at FROM feature_requests ORDER BY votes DESC, created_at DESC LIMIT 40'
      ).all();
      return jsonRes(request, { ok: true, requests: rows.results || [] });
    }

    if (path === '/api/requests' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const author = sanitizeUsername(body.author) || 'GUEST';
      const category = String(body.category || 'New Game').trim().slice(0, 32);
      const title = String(body.title || '').trim().slice(0, 80);
      const details = String(body.details || '').trim().slice(0, 420);
      if (title.length < 3) return jsonRes(request, { error: 'Please write a short title for your idea.' }, 400);

      const ins = await env.DB.prepare(
        'INSERT INTO feature_requests (author, category, title, details, votes, created_at) VALUES (?, ?, ?, ?, 1, ?)'
      ).bind(author, category, title, details, Date.now()).run();
      return jsonRes(request, { ok: true, id: ins.meta.last_row_id }, 201);
    }

    const upvoteMatch = path.match(/^\/api\/requests\/(\d+)\/upvote$/);
    if (upvoteMatch && request.method === 'POST') {
      const reqId = Number(upvoteMatch[1]);
      await env.DB.prepare('UPDATE feature_requests SET votes = votes + 1 WHERE id = ?').bind(reqId).run();
      return jsonRes(request, { ok: true });
    }

    return jsonRes(request, { error: 'Not found' }, 404);
  }
};
