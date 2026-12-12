/* =====================================================================
 * WHYNT ATELIER — ACCOUNT LOGIN, CUSTOM PHOTO AVATARS, STATS & HALL OF FAME
 * Supports instant local Sign Up / Sign In (auto-remembered session),
 * custom cropped Photo Avatars, Guest play, 1P–4P rosters, and portable codes.
 * ===================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'whynt_games_v4';
  const VALID_EMBLEMS = ['bolt', 'fox', 'prism', 'orbit', 'crown', 'nova', 'shield', 'bot'];

  const PLAYER_SLOTS = [
    { id: 0, label: 'Player 1', color: '#EA5833', colorName: 'Vermilion', mark: 'X', keyHint: 'A/D · Arrows · Tap', defaultAvatar: 'bolt' },
    { id: 1, label: 'Player 2', color: '#5294D8', colorName: 'Cerulean',  mark: 'O', keyHint: '←/→ · P · Tap',     defaultAvatar: 'fox' },
    { id: 2, label: 'Player 3', color: '#44A87D', colorName: 'Celadon',   mark: '▲', keyHint: 'Z / I / J-L',       defaultAvatar: 'prism' },
    { id: 3, label: 'Player 4', color: '#DEA23A', colorName: 'Brass',     mark: '◆', keyHint: 'M / 8 / 4-6',       defaultAvatar: 'crown' }
  ];

  const RANDOM_NAMES = [
    'NOVA', 'BLAZE', 'KAI', 'MIRA', 'ZED', 'LYRA', 'APEX', 'ECHO',
    'REX', 'SORA', 'VOLT', 'NYX', 'FINN', 'JADE', 'ORION', 'PIXEL',
    'ZARA', 'MILO', 'FLUX', 'KIRA'
  ];

  const RANKS = [
    { minXp: 0, title: 'Rookie' },
    { minXp: 150, title: 'Challenger' },
    { minXp: 400, title: 'Striker' },
    { minXp: 800, title: 'Prism Ace' },
    { minXp: 1400, title: 'Master' },
    { minXp: 2400, title: 'Whynt Legend' }
  ];

  function normalizeEmblem(val, slotIdx = 0) {
    if (val === 'ai' || val === 'bot') return 'bot';
    if (VALID_EMBLEMS.includes(val)) return val;
    return PLAYER_SLOTS[slotIdx % 4].defaultAvatar;
  }

  function sanitizePhoto(photo) {
    if (typeof photo !== 'string') return null;
    if (!photo.startsWith('data:image/')) return null;
    if (photo.length > 75000) return null;
    return photo;
  }

  function sanitizeName(name, fallback) {
    const clean = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 14).toUpperCase();
    return clean || fallback;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hexFromBytes(buf) {
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function bytesFromHex(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return out;
  }

  function randomSaltHex() {
    if (global.crypto && global.crypto.getRandomValues) {
      return hexFromBytes(global.crypto.getRandomValues(new Uint8Array(16)));
    }
    let out = '';
    for (let i = 0; i < 32; i++) out += Math.floor(Math.random() * 16).toString(16);
    return out;
  }

  function hashPasscodeLegacy(username, passcode) {
    const cleanPass = String(passcode || '').trim();
    if (!cleanPass) return '';
    const str = `whynt_atelier_v4::${sanitizeName(username, 'USER')}::${cleanPass}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x243f6a88;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + i * 31);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  async function derivePinPbkdf2(pin, saltHex) {
    const clean = String(pin || '').trim();
    if (!clean) return '';
    try {
      if (global.crypto && global.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const enc = new TextEncoder();
        const keyMat = await global.crypto.subtle.importKey('raw', enc.encode(clean), 'PBKDF2', false, ['deriveBits']);
        const bits = await global.crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: bytesFromHex(saltHex), iterations: 100000, hash: 'SHA-256' },
          keyMat,
          256
        );
        return 'pbkdf2$' + hexFromBytes(bits);
      }
    } catch (e) {}
    return 'legacy$' + hashPasscodeLegacy(saltHex, clean);
  }

  const DEFAULT_REQUESTS = [
    {
      id: 'seed_tv',
      author: 'WHYNT FOUNDER',
      category: 'TV & Living Room',
      title: 'Smart TV Living-Room Party Mode',
      details: 'Put the game on the big TV and let everyone join from their phones with a 4-digit PIN — zero controllers needed.',
      votes: 24,
      ts: 1765000000000
    },
    {
      id: 'seed_irl',
      author: 'WHYNT FOUNDER',
      category: 'Real-Life Games',
      title: 'Outdoor & Family Real-World Challenges',
      details: 'Turn digital streaks into real-world movement, trivia hunts, and physical family party missions off-screen.',
      votes: 19,
      ts: 1765000010000
    },
    {
      id: 'seed_chess',
      author: 'WHYNT COMMUNITY',
      category: 'Brain Studio',
      title: 'Mini Chess & Daily Logic Puzzles',
      details: 'Bite-sized chess tactics and daily Sudoku streaks to keep young minds sharp instead of mindless scrolling.',
      votes: 14,
      ts: 1765000020000
    }
  ];

  function defaultData() {
    return {
      onboarded: false,
      currentAccount: null,
      accounts: {},
      hubMode: 'solo',
      soloCategory: 'all',
      playerCount: 2,
      diffMode: 'chill',
      totalGamesPlayed: 0,
      gamePlays: {},
      recentRooms: [],
      featureRequests: DEFAULT_REQUESTS.map((r) => ({ ...r })),
      upvotedIds: [],
      activeSlots: ['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4'],
      players: {
        'PLAYER 1': { name: 'PLAYER 1', avatar: 'bolt',  photo: null, wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 2': { name: 'PLAYER 2', avatar: 'fox',   photo: null, wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 3': { name: 'PLAYER 3', avatar: 'prism', photo: null, wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 4': { name: 'PLAYER 4', avatar: 'crown', photo: null, wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 }
      },
      records: {},
      rivalries: {},
      history: []
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
        || localStorage.getItem('whynt_games_v3')
        || localStorage.getItem('whynt_games_v2');
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultData(), parsed);
      if (!Array.isArray(merged.activeSlots) || merged.activeSlots.length < 4) {
        merged.activeSlots = ['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4'];
      }
      if (!Array.isArray(merged.recentRooms)) merged.recentRooms = [];
      if (!Array.isArray(merged.featureRequests) || !merged.featureRequests.length) {
        merged.featureRequests = DEFAULT_REQUESTS.map((r) => ({ ...r }));
      }
      if (!Array.isArray(merged.upvotedIds)) merged.upvotedIds = [];
      if (!merged.accounts || typeof merged.accounts !== 'object') merged.accounts = {};
      if (merged.hubMode !== 'solo' && merged.hubMode !== 'multi') {
        merged.hubMode = merged.playerCount === 1 ? 'solo' : 'multi';
      }
      if (!merged.soloCategory) merged.soloCategory = 'all';
      if (!merged.gamePlays || typeof merged.gamePlays !== 'object') merged.gamePlays = {};
      if (typeof merged.totalGamesPlayed !== 'number') {
        merged.totalGamesPlayed = Array.isArray(merged.history) ? merged.history.length : 0;
        (merged.history || []).forEach((h) => {
          if (h && h.gameId) merged.gamePlays[h.gameId] = (merged.gamePlays[h.gameId] || 0) + 1;
        });
      }
      let i = 0;
      Object.values(merged.players || {}).forEach((p) => {
        p.avatar = normalizeEmblem(p.avatar, i++);
        p.photo = sanitizePhoto(p.photo);
      });
      if (merged.currentAccount && !merged.accounts[merged.currentAccount]) {
        merged.currentAccount = null;
      }
      return merged;
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Fallback: if photo exceeded localStorage quota, trim oldest non-active photos
      try {
        Object.values(data.players || {}).forEach((p) => {
          if (p.name !== data.activeSlots[0]) p.photo = null;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (err) {}
    }
  }

  let db = load();

  function ensurePlayer(name, avatar, slotIndex = 0, photo = undefined) {
    const key = sanitizeName(name, `PLAYER ${slotIndex + 1}`);
    if (!db.players[key]) {
      db.players[key] = {
        name: key,
        avatar: normalizeEmblem(avatar, slotIndex),
        photo: photo !== undefined ? sanitizePhoto(photo) : null,
        wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0
      };
    } else {
      if (avatar) db.players[key].avatar = normalizeEmblem(avatar, slotIndex);
      else db.players[key].avatar = normalizeEmblem(db.players[key].avatar, slotIndex);
      if (photo !== undefined) db.players[key].photo = sanitizePhoto(photo);
    }
    return db.players[key];
  }

  function getRank(xp) {
    let current = RANKS[0].title;
    for (const r of RANKS) if (xp >= r.minXp) current = r.title;
    return current;
  }

  function rivalryKey(n1, n2) {
    return n1 < n2 ? `${n1}__${n2}` : `${n2}__${n1}`;
  }

  /* -------------------------------------------------------------------
   * IMAGE PROCESSING HELPER (Automatic 160×160 Center-Crop Avatar)
   * ------------------------------------------------------------------- */
  function processAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file (PNG, JPG, WebP).'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format.'));
        img.onload = () => {
          try {
            const size = 160;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const c = canvas.getContext('2d');
            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;
            c.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
            let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            if (dataUrl.length > 55000) dataUrl = canvas.toDataURL('image/jpeg', 0.62);
            resolve(dataUrl);
          } catch (err) {
            reject(new Error('Could not crop image.'));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const WhyntStore = {
    PLAYER_SLOTS,
    AVATARS: VALID_EMBLEMS,
    RANDOM_NAMES,
    processAvatarFile,
    escapeHtml,

    isOnboarded() { return !!db.onboarded || !!db.currentAccount; },

    /* -----------------------------------------------------------------
     * SECURE 4-DIGIT PIN ACCOUNTS (PBKDF2-SHA256 + LOCKOUT + CLOUD BRIDGE)
     * ----------------------------------------------------------------- */
    getCurrentAccount() {
      if (!db.currentAccount || !db.accounts[db.currentAccount]) return null;
      const acc = db.accounts[db.currentAccount];
      const p = ensurePlayer(acc.username, acc.avatar, 0);
      return {
        username: acc.username,
        avatar: p.avatar,
        photo: p.photo || acc.photo || null,
        favoriteMode: acc.favoriteMode || db.hubMode || 'solo',
        hasPasscode: !!acc.passcodeHash,
        createdAt: acc.createdAt,
        wins: p.wins,
        gamesPlayed: p.gamesPlayed,
        xp: p.xp,
        rank: getRank(p.xp)
      };
    },

    getSavedAccounts() {
      return Object.values(db.accounts || {})
        .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
        .map((acc) => {
          const p = db.players[acc.username] || {};
          return {
            username: acc.username,
            avatar: normalizeEmblem(p.avatar || acc.avatar, 0),
            photo: sanitizePhoto(p.photo || acc.photo),
            favoriteMode: acc.favoriteMode || 'solo',
            hasPasscode: !!acc.passcodeHash,
            wins: p.wins || 0,
            gamesPlayed: p.gamesPlayed || 0,
            rank: getRank(p.xp || 0)
          };
        });
    },

    async registerAccount({ username, passcode = '', avatar = 'bolt', photo = null, favoriteMode = 'solo' }) {
      const clean = sanitizeName(username, '');
      if (clean.length < 2) {
        return { ok: false, error: 'Please type a name with at least 2 letters.' };
      }
      const cleanPin = String(passcode || '').replace(/\D/g, '').slice(0, 4);
      if (passcode && cleanPin.length > 0 && cleanPin.length < 4) {
        return { ok: false, error: 'PIN must be 4 numbers (or leave empty for no PIN).' };
      }

      const existing = db.accounts[clean];
      if (existing && existing.passcodeHash) {
        // Verify if same PIN; otherwise ask them to sign in
        const salt = existing.pinSalt || '';
        const candidate = salt ? await derivePinPbkdf2(cleanPin, salt) : hashPasscodeLegacy(clean, cleanPin);
        if (candidate !== existing.passcodeHash) {
          return { ok: false, error: `"${clean}" already has a profile — tap their picture to sign in!` };
        }
      }

      // Optional Cloud Sync when Cloudflare Worker backend is configured
      if (global.WhyntAPI && global.WhyntAPI.isConfigured() && cleanPin.length === 4) {
        const cloudRes = await global.WhyntAPI.register({ username: clean, pin: cleanPin, avatar, photo, favoriteMode });
        if (!cloudRes.offline && !cloudRes.ok && cloudRes.status === 409) {
          return { ok: false, error: cloudRes.error || `"${clean}" already exists — sign in with your PIN!` };
        }
      }

      const salt = cleanPin ? randomSaltHex() : '';
      const passHash = cleanPin ? await derivePinPbkdf2(cleanPin, salt) : '';
      const cleanAvatar = normalizeEmblem(avatar, 0);
      const cleanPhoto = sanitizePhoto(photo);
      const fav = favoriteMode === 'multi' ? 'multi' : 'solo';

      db.accounts[clean] = {
        username: clean,
        passcodeHash: passHash,
        pinSalt: salt,
        failedAttempts: 0,
        lockedUntil: 0,
        avatar: cleanAvatar,
        photo: cleanPhoto,
        favoriteMode: fav,
        createdAt: existing ? existing.createdAt : Date.now(),
        lastLoginAt: Date.now()
      };
      ensurePlayer(clean, cleanAvatar, 0, cleanPhoto);
      db.currentAccount = clean;
      db.activeSlots[0] = clean;
      db.hubMode = fav;
      db.playerCount = fav === 'solo' ? 1 : Math.max(2, db.playerCount || 2);
      db.onboarded = true;
      save(db);
      return { ok: true, account: this.getCurrentAccount() };
    },

    async loginAccount({ username, passcode = '' }) {
      const clean = sanitizeName(username, '');
      if (!clean) return { ok: false, error: 'Pick or type your name first.' };
      const cleanPin = String(passcode || '').replace(/\D/g, '').slice(0, 4);

      // Optional Cloud Login when backend is connected
      if (global.WhyntAPI && global.WhyntAPI.isConfigured() && cleanPin.length === 4) {
        const cloudRes = await global.WhyntAPI.login({ username: clean, pin: cleanPin });
        if (cloudRes.ok && cloudRes.account) {
          const ca = cloudRes.account;
          const salt = randomSaltHex();
          const passHash = await derivePinPbkdf2(cleanPin, salt);
          db.accounts[clean] = {
            username: clean, passcodeHash: passHash, pinSalt: salt,
            failedAttempts: 0, lockedUntil: 0,
            avatar: normalizeEmblem(ca.avatar, 0), photo: sanitizePhoto(ca.photo),
            favoriteMode: ca.favoriteMode === 'multi' ? 'multi' : 'solo',
            createdAt: Date.now(), lastLoginAt: Date.now()
          };
          const rec = ensurePlayer(clean, ca.avatar, 0, ca.photo);
          rec.wins = Math.max(rec.wins, ca.wins || 0);
          rec.gamesPlayed = Math.max(rec.gamesPlayed, ca.gamesPlayed || 0);
          rec.xp = Math.max(rec.xp, ca.xp || 0);
          db.currentAccount = clean;
          db.activeSlots[0] = clean;
          db.hubMode = db.accounts[clean].favoriteMode;
          db.onboarded = true;
          save(db);
          return { ok: true, account: this.getCurrentAccount() };
        }
        if (!cloudRes.offline && !cloudRes.ok && cloudRes.status !== 404) {
          return { ok: false, error: cloudRes.error || 'Incorrect PIN.' };
        }
      }

      const acc = db.accounts[clean];
      if (!acc) return { ok: false, error: `No player named "${clean}" yet — tap "+ New Player" to create one!` };

      const now = Date.now();
      if (acc.lockedUntil && acc.lockedUntil > now) {
        const secs = Math.ceil((acc.lockedUntil - now) / 1000);
        return { ok: false, error: `Too many wrong PINs — wait ${secs}s and try again.` };
      }

      if (acc.passcodeHash) {
        const candidate = acc.pinSalt
          ? await derivePinPbkdf2(cleanPin, acc.pinSalt)
          : hashPasscodeLegacy(clean, cleanPin);
        if (candidate !== acc.passcodeHash) {
          acc.failedAttempts = (acc.failedAttempts || 0) + 1;
          if (acc.failedAttempts >= 5) {
            acc.lockedUntil = now + 30000;
            acc.failedAttempts = 0;
            save(db);
            return { ok: false, error: 'Too many wrong PINs — locked for 30 seconds for safety.' };
          }
          save(db);
          return { ok: false, error: `Wrong PIN — ${5 - acc.failedAttempts} ${5 - acc.failedAttempts === 1 ? 'try' : 'tries'} left.` };
        }
        // Auto-upgrade legacy accounts to PBKDF2-SHA256 on login!
        if (!acc.pinSalt && cleanPin) {
          acc.pinSalt = randomSaltHex();
          acc.passcodeHash = await derivePinPbkdf2(cleanPin, acc.pinSalt);
        }
      }

      acc.failedAttempts = 0;
      acc.lockedUntil = 0;
      acc.lastLoginAt = now;
      ensurePlayer(clean, acc.avatar, 0, acc.photo);
      db.currentAccount = clean;
      db.activeSlots[0] = clean;
      db.hubMode = acc.favoriteMode === 'multi' ? 'multi' : 'solo';
      db.playerCount = db.hubMode === 'solo' ? 1 : Math.max(2, db.playerCount || 2);
      db.onboarded = true;
      save(db);
      return { ok: true, account: this.getCurrentAccount() };
    },

    updateCurrentProfile({ avatar, photo, favoriteMode } = {}) {
      const name = db.currentAccount || db.activeSlots[0] || 'PLAYER 1';
      const p = ensurePlayer(name, avatar || undefined, 0, photo !== undefined ? photo : undefined);
      if (db.currentAccount && db.accounts[db.currentAccount]) {
        const acc = db.accounts[db.currentAccount];
        if (avatar) acc.avatar = p.avatar;
        if (photo !== undefined) acc.photo = p.photo;
        if (favoriteMode === 'solo' || favoriteMode === 'multi') acc.favoriteMode = favoriteMode;
        acc.lastLoginAt = Date.now();
      }
      save(db);
      if (global.WhyntAPI && global.WhyntAPI.isConfigured()) {
        global.WhyntAPI.updateProfile({ avatar: p.avatar, photo: p.photo, favoriteMode: db.hubMode }).catch(() => {});
      }
      return p;
    },

    logoutAccount() {
      db.currentAccount = null;
      if (global.WhyntAPI) global.WhyntAPI.clearToken();
      save(db);
    },

    /* -----------------------------------------------------------------
     * COMMUNITY FEATURE & GAME REQUESTS BOARD
     * ----------------------------------------------------------------- */
    getFeatureRequests() {
      const voted = new Set(db.upvotedIds || []);
      return (db.featureRequests || [])
        .map((r) => ({ ...r, voted: voted.has(String(r.id)) }))
        .sort((a, b) => (b.votes - a.votes) || (b.ts - a.ts));
    },

    async submitFeatureRequest({ author, category, title, details }) {
      const cleanTitle = String(title || '').trim().slice(0, 80);
      const cleanDetails = String(details || '').trim().slice(0, 420);
      const cleanAuthor = sanitizeName(author, db.activeSlots[0] || 'PLAYER');
      const cleanCat = String(category || 'New Game').trim().slice(0, 32);
      if (cleanTitle.length < 3) return { ok: false, error: 'Write a short title for your game idea (3+ letters).' };

      const item = {
        id: `req_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        author: cleanAuthor,
        category: cleanCat,
        title: cleanTitle,
        details: cleanDetails || 'Requested by a Whynt player!',
        votes: 1,
        ts: Date.now()
      };
      db.featureRequests = [item, ...(db.featureRequests || [])].slice(0, 50);
      db.upvotedIds = Array.from(new Set([...(db.upvotedIds || []), item.id]));
      save(db);

      if (global.WhyntAPI && global.WhyntAPI.isConfigured()) {
        global.WhyntAPI.submitRequest({ author: cleanAuthor, category: cleanCat, title: cleanTitle, details: cleanDetails }).catch(() => {});
      }
      return { ok: true, item };
    },

    upvoteFeatureRequest(id) {
      const sid = String(id);
      const voted = new Set(db.upvotedIds || []);
      const target = (db.featureRequests || []).find((r) => String(r.id) === sid);
      if (!target) return false;
      if (voted.has(sid)) {
        voted.delete(sid);
        target.votes = Math.max(0, (target.votes || 1) - 1);
      } else {
        voted.add(sid);
        target.votes = (target.votes || 0) + 1;
        if (global.WhyntAPI && global.WhyntAPI.isConfigured() && /^\d+$/.test(sid)) {
          global.WhyntAPI.upvoteRequest(sid).catch(() => {});
        }
      }
      db.upvotedIds = Array.from(voted);
      save(db);
      return true;
    },

    exportAccountCode() {
      const activeName = db.currentAccount || db.activeSlots[0];
      const p = ensurePlayer(activeName, null, 0);
      const acc = db.accounts[activeName] || null;
      const payload = {
        v: 4,
        name: p.name,
        avatar: p.avatar,
        photo: p.photo || null,
        passcodeHash: acc ? acc.passcodeHash : '',
        favoriteMode: acc ? acc.favoriteMode : db.hubMode,
        stats: { wins: p.wins, losses: p.losses, gamesPlayed: p.gamesPlayed, streak: p.streak, bestStreak: p.bestStreak, xp: p.xp }
      };
      try {
        return 'WHYNT-' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      } catch (e) {
        return '';
      }
    },

    importAccountCode(codeStr) {
      try {
        const clean = String(codeStr || '').trim().replace(/^WHYNT-/i, '');
        const parsed = JSON.parse(decodeURIComponent(escape(atob(clean))));
        if (!parsed || !parsed.name) return { ok: false, error: 'Invalid Whynt Passkey.' };
        const name = sanitizeName(parsed.name, 'PLAYER 1');
        const avatar = normalizeEmblem(parsed.avatar, 0);
        const photo = sanitizePhoto(parsed.photo);
        const fav = parsed.favoriteMode === 'multi' ? 'multi' : 'solo';
        db.accounts[name] = {
          username: name,
          passcodeHash: parsed.passcodeHash || '',
          avatar,
          photo,
          favoriteMode: fav,
          createdAt: Date.now(),
          lastLoginAt: Date.now()
        };
        const rec = ensurePlayer(name, avatar, 0, photo);
        if (parsed.stats) {
          rec.wins = Math.max(rec.wins, Number(parsed.stats.wins) || 0);
          rec.losses = Math.max(rec.losses, Number(parsed.stats.losses) || 0);
          rec.gamesPlayed = Math.max(rec.gamesPlayed, Number(parsed.stats.gamesPlayed) || 0);
          rec.bestStreak = Math.max(rec.bestStreak, Number(parsed.stats.bestStreak) || 0);
          rec.xp = Math.max(rec.xp, Number(parsed.stats.xp) || 0);
        }
        db.currentAccount = name;
        db.activeSlots[0] = name;
        db.hubMode = fav;
        db.onboarded = true;
        save(db);
        return { ok: true, account: this.getCurrentAccount() };
      } catch (e) {
        return { ok: false, error: 'Could not read that Whynt Passkey.' };
      }
    },

    /* -----------------------------------------------------------------
     * HUB MODE, CATEGORY FILTER & SESSION CONFIG
     * ----------------------------------------------------------------- */
    getHubMode() { return db.hubMode === 'multi' ? 'multi' : 'solo'; },

    setHubMode(mode) {
      db.hubMode = mode === 'multi' ? 'multi' : 'solo';
      if (db.hubMode === 'solo') db.playerCount = 1;
      else if (db.playerCount < 2) db.playerCount = 2;
      if (db.currentAccount && db.accounts[db.currentAccount]) {
        db.accounts[db.currentAccount].favoriteMode = db.hubMode;
      }
      save(db);
      return db.hubMode;
    },

    getSoloCategory() {
      const valid = ['all', 'brain', 'arcade', 'underwater', 'strategy'];
      return valid.includes(db.soloCategory) ? db.soloCategory : 'all';
    },

    setSoloCategory(cat) {
      const valid = ['all', 'brain', 'arcade', 'underwater', 'strategy'];
      db.soloCategory = valid.includes(cat) ? cat : 'all';
      save(db);
      return db.soloCategory;
    },

    getPlayerCount() { return Math.max(1, Math.min(4, Number(db.playerCount) || 2)); },

    setPlayerCount(count) {
      db.playerCount = Math.max(1, Math.min(4, Number(count) || 2));
      db.hubMode = db.playerCount === 1 ? 'solo' : 'multi';
      save(db);
      return db.playerCount;
    },

    getDiffMode() {
      const m = db.diffMode;
      if (m === 'chill' || m === 'balanced' || m === 'sharp') return m;
      if (m === 'adaptive') return 'balanced';
      if (m === 'rival' || m === 'pro') return 'sharp';
      return 'chill';
    },

    setDiffMode(mode) {
      const clean = (mode === 'balanced' || mode === 'sharp') ? mode : 'chill';
      db.diffMode = clean;
      save(db);
      return clean;
    },

    getRecentRooms() {
      return Array.isArray(db.recentRooms) ? db.recentRooms.slice(0, 6) : [];
    },

    addRecentRoom(code, role = 'host') {
      const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
      if (clean.length < 3) return;
      const list = (db.recentRooms || []).filter((r) => r.code !== clean);
      list.unshift({ code: clean, role, ts: Date.now() });
      db.recentRooms = list.slice(0, 6);
      save(db);
    },

    saveIdentity(name, avatar, photo = undefined) {
      const clean = sanitizeName(name, 'PLAYER 1');
      ensurePlayer(clean, avatar || PLAYER_SLOTS[0].defaultAvatar, 0, photo);
      db.activeSlots[0] = clean;
      db.onboarded = true;
      if (db.currentAccount === clean && db.accounts[clean]) {
        if (avatar) db.accounts[clean].avatar = normalizeEmblem(avatar, 0);
        if (photo !== undefined) db.accounts[clean].photo = sanitizePhoto(photo);
      }
      save(db);
      return ensurePlayer(clean, null, 0);
    },

    getRandomName(excludes = []) {
      const exSet = new Set(excludes);
      const pool = RANDOM_NAMES.filter((n) => !exSet.has(n));
      return pool[Math.floor(Math.random() * pool.length)] || 'NOVA';
    },

    getMatchRoster(playerCountOverride = null) {
      const count = playerCountOverride !== null ? playerCountOverride : this.getPlayerCount();
      if (count === 1) {
        const p1 = ensurePlayer(db.activeSlots[0], null, 0);
        return [
          { ...p1, slot: 0, color: PLAYER_SLOTS[0].color, mark: PLAYER_SLOTS[0].mark, isAi: false },
          { name: 'WHYNT AI', avatar: 'ai', photo: null, slot: 1, color: PLAYER_SLOTS[1].color, mark: PLAYER_SLOTS[1].mark, isAi: true, wins: 0, streak: 0, xp: 0 }
        ];
      }
      const roster = [];
      for (let i = 0; i < count; i++) {
        const p = ensurePlayer(db.activeSlots[i], null, i);
        roster.push({
          ...p,
          slot: i,
          color: PLAYER_SLOTS[i].color,
          mark: PLAYER_SLOTS[i].mark,
          isAi: false
        });
      }
      return roster;
    },

    getSlotConfig() {
      return [0, 1, 2, 3].map((i) => {
        const p = ensurePlayer(db.activeSlots[i], null, i);
        return { slot: i, name: p.name, avatar: p.avatar, photo: p.photo || null, color: PLAYER_SLOTS[i].color };
      });
    },

    saveSetup(playerCount, slotEntries) {
      db.playerCount = Math.max(1, Math.min(4, Number(playerCount) || 2));
      const used = new Set();
      for (let i = 0; i < 4; i++) {
        const entry = slotEntries[i];
        if (!entry) continue;
        let clean = sanitizeName(entry.name, `PLAYER ${i + 1}`);
        if (used.has(clean)) clean = (clean.slice(0, 11) + ' ' + (i + 1)).trim();
        used.add(clean);
        ensurePlayer(clean, entry.avatar || PLAYER_SLOTS[i].defaultAvatar, i, entry.photo !== undefined ? entry.photo : undefined);
        db.activeSlots[i] = clean;
      }
      db.onboarded = true;
      save(db);
      return this.getMatchRoster();
    },

    getAllPlayers() {
      const activeSet = new Set(db.activeSlots.slice(0, Math.max(2, db.playerCount)));
      return Object.values(db.players)
        .filter((p) => p.gamesPlayed > 0 || activeSet.has(p.name))
        .sort((a, b) => (b.wins - a.wins) || (b.xp - a.xp));
    },

    getRivalry(nameA, nameB) {
      const key = rivalryKey(nameA, nameB);
      const rec = db.rivalries[key] || { a: 0, b: 0 };
      return nameA < nameB ? { p1Wins: rec.a, p2Wins: rec.b } : { p1Wins: rec.b, p2Wins: rec.a };
    },

    recordMatch({ gameId, gameName, roster, winnerIndex, scores, statText, recordCandidate }) {
      const winner = roster[winnerIndex] || roster[0];
      roster.forEach((p, idx) => {
        if (p.isAi) return;
        const rec = ensurePlayer(p.name, p.avatar, idx, p.photo !== undefined ? p.photo : undefined);
        rec.gamesPlayed++;
        if (idx === winnerIndex) {
          rec.wins++; rec.streak++;
          rec.bestStreak = Math.max(rec.bestStreak, rec.streak);
          rec.xp += 60 + Math.min(40, rec.streak * 10);
        } else {
          rec.losses++; rec.streak = 0; rec.xp += 20;
        }
      });

      let rivalry = null;
      if (roster.length === 2) {
        const rk = rivalryKey(roster[0].name, roster[1].name);
        if (!db.rivalries[rk]) db.rivalries[rk] = { a: 0, b: 0 };
        const firstIsP1 = roster[0].name < roster[1].name;
        if (winnerIndex === 0) { if (firstIsP1) db.rivalries[rk].a++; else db.rivalries[rk].b++; }
        else { if (firstIsP1) db.rivalries[rk].b++; else db.rivalries[rk].a++; }
        rivalry = this.getRivalry(roster[0].name, roster[1].name);
      }

      let isNewRecord = false;
      if (recordCandidate && typeof recordCandidate.raw === 'number') {
        const prev = db.records[gameId];
        const better = !prev || (recordCandidate.lowerIsBetter ? recordCandidate.raw < prev.raw : recordCandidate.raw > prev.raw);
        if (better) {
          db.records[gameId] = {
            gameId, gameName,
            label: recordCandidate.label,
            holder: recordCandidate.holder || winner.name,
            raw: recordCandidate.raw,
            lowerIsBetter: !!recordCandidate.lowerIsBetter
          };
          isNewRecord = true;
        }
      }

      db.totalGamesPlayed = (db.totalGamesPlayed || 0) + 1;
      if (!db.gamePlays || typeof db.gamePlays !== 'object') db.gamePlays = {};
      if (gameId) db.gamePlays[gameId] = (db.gamePlays[gameId] || 0) + 1;

      db.history.unshift({
        ts: Date.now(), gameId, gameName,
        players: roster.map((p, i) => ({ name: p.name, score: scores[i] || 0 })),
        winnerName: winner.name, statText
      });
      if (db.history.length > 40) db.history.length = 40;
      save(db);

      const winnerRec = winner.isAi ? { xp: 0 } : ensurePlayer(winner.name, winner.avatar, winnerIndex);
      return {
        winnerName: winner.name,
        winnerRank: winner.isAi ? 'Whynt AI' : getRank(winnerRec.xp),
        rivalry, isNewRecord
      };
    },

    getGamePlays(gameId) {
      return (db.gamePlays && db.gamePlays[gameId]) || 0;
    },

    getSummaryStats() {
      const p1 = ensurePlayer(db.activeSlots[0], null, 0);
      const totalPlayed = db.totalGamesPlayed || 0;
      const pPlayed = p1.gamesPlayed || 0;
      const pWins = p1.wins || 0;
      const winRate = pPlayed > 0 ? Math.round((pWins / pPlayed) * 100) : 0;
      let mostPlayedGameId = null;
      let mostPlayedCount = 0;
      Object.entries(db.gamePlays || {}).forEach(([id, count]) => {
        if (count > mostPlayedCount) { mostPlayedCount = count; mostPlayedGameId = id; }
      });
      return {
        totalPlayed,
        playerName: p1.name,
        playerAvatar: p1.avatar,
        playerPhoto: p1.photo || null,
        playerPlayed: pPlayed,
        playerWins: pWins,
        winRate,
        streak: p1.streak || 0,
        bestStreak: p1.bestStreak || 0,
        rank: getRank(p1.xp || 0),
        xp: p1.xp || 0,
        mostPlayedGameId,
        mostPlayedCount,
        gamePlays: { ...(db.gamePlays || {}) }
      };
    },

    getRecord(gameId) { return db.records[gameId] || null; },
    getAllRecords() { return Object.values(db.records); },
    getHistory() { return db.history; },
    getRank,

    clearAllStats() {
      const keepSlots = [...db.activeSlots];
      const keepCount = db.playerCount;
      const keepDiff = db.diffMode || 'chill';
      const keepAccount = db.currentAccount;
      const keepAccounts = { ...(db.accounts || {}) };
      const avatars = keepSlots.map((n, i) => normalizeEmblem(db.players[n]?.avatar, i));
      const photos = keepSlots.map((n) => sanitizePhoto(db.players[n]?.photo));
      db = defaultData();
      db.onboarded = true;
      db.currentAccount = keepAccount;
      db.accounts = keepAccounts;
      db.playerCount = keepCount;
      db.diffMode = keepDiff;
      db.activeSlots = keepSlots;
      db.players = {};
      keepSlots.forEach((n, i) => ensurePlayer(n, avatars[i], i, photos[i]));
      save(db);
    }
  };

  global.WhyntStore = WhyntStore;
})(window);
