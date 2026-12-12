/* =====================================================================
 * WHYNT GAMES — ZERO-LOGIN 1P–4P LOCAL PROFILES, STATS & HALL OF FAME
 * Uses bespoke geometric emblem IDs (bolt, fox, crown, prism, nova, wing, hex, visor)
 * ===================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'whynt_games_v3';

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

  function defaultData() {
    return {
      onboarded: false,
      hubMode: 'solo', // 'solo' | 'multi'
      playerCount: 2,
      diffMode: 'chill',
      totalGamesPlayed: 0,
      gamePlays: {},
      recentRooms: [],
      activeSlots: ['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4'],
      players: {
        'PLAYER 1': { name: 'PLAYER 1', avatar: 'bolt',  wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 2': { name: 'PLAYER 2', avatar: 'fox',   wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 3': { name: 'PLAYER 3', avatar: 'prism', wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 },
        'PLAYER 4': { name: 'PLAYER 4', avatar: 'crown', wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0 }
      },
      records: {},
      rivalries: {},
      history: []
    };
  }

  function sanitizeName(name, fallback) {
    const clean = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 14).toUpperCase();
    return clean || fallback;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('whynt_games_v2');
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultData(), parsed);
      if (!Array.isArray(merged.activeSlots) || merged.activeSlots.length < 4) {
        merged.activeSlots = ['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4'];
      }
      if (!Array.isArray(merged.recentRooms)) merged.recentRooms = [];
      if (merged.hubMode !== 'solo' && merged.hubMode !== 'multi') {
        merged.hubMode = merged.playerCount === 1 ? 'solo' : 'multi';
      }
      if (!merged.gamePlays || typeof merged.gamePlays !== 'object') merged.gamePlays = {};
      if (typeof merged.totalGamesPlayed !== 'number') {
        merged.totalGamesPlayed = Array.isArray(merged.history) ? merged.history.length : 0;
        (merged.history || []).forEach((h) => {
          if (h && h.gameId) merged.gamePlays[h.gameId] = (merged.gamePlays[h.gameId] || 0) + 1;
        });
      }
      // Migrate any legacy emoji avatars to custom vector emblems
      let i = 0;
      Object.values(merged.players || {}).forEach((p) => {
        p.avatar = normalizeEmblem(p.avatar, i++);
      });
      return merged;
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  let db = load();

  function ensurePlayer(name, avatar, slotIndex = 0) {
    const key = sanitizeName(name, `PLAYER ${slotIndex + 1}`);
    if (!db.players[key]) {
      db.players[key] = {
        name: key,
        avatar: normalizeEmblem(avatar, slotIndex),
        wins: 0, losses: 0, gamesPlayed: 0, streak: 0, bestStreak: 0, xp: 0
      };
    } else if (avatar) {
      db.players[key].avatar = normalizeEmblem(avatar, slotIndex);
    } else {
      db.players[key].avatar = normalizeEmblem(db.players[key].avatar, slotIndex);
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

  const WhyntStore = {
    PLAYER_SLOTS,
    AVATARS: VALID_EMBLEMS,
    RANDOM_NAMES,

    isOnboarded() { return !!db.onboarded; },

    getHubMode() { return db.hubMode === 'multi' ? 'multi' : 'solo'; },

    setHubMode(mode) {
      db.hubMode = mode === 'multi' ? 'multi' : 'solo';
      if (db.hubMode === 'solo') db.playerCount = 1;
      else if (db.playerCount < 2) db.playerCount = 2;
      save(db);
      return db.hubMode;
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

    saveIdentity(name, avatar) {
      const clean = sanitizeName(name, 'PLAYER 1');
      ensurePlayer(clean, avatar || PLAYER_SLOTS[0].defaultAvatar, 0);
      db.activeSlots[0] = clean;
      db.onboarded = true;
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
          { name: 'WHYNT AI', avatar: 'ai', slot: 1, color: PLAYER_SLOTS[1].color, mark: PLAYER_SLOTS[1].mark, isAi: true, wins: 0, streak: 0, xp: 0 }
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
        return { slot: i, name: p.name, avatar: p.avatar, color: PLAYER_SLOTS[i].color };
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
        ensurePlayer(clean, entry.avatar || PLAYER_SLOTS[i].defaultAvatar, i);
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
        const rec = ensurePlayer(p.name, p.avatar, idx);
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
      if (db.history.length > 35) db.history.length = 35;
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
      const avatars = keepSlots.map((n, i) => normalizeEmblem(db.players[n]?.avatar, i));
      db = defaultData();
      db.onboarded = true;
      db.playerCount = keepCount;
      db.diffMode = keepDiff;
      db.activeSlots = keepSlots;
      db.players = {};
      keepSlots.forEach((n, i) => ensurePlayer(n, avatars[i], i));
      save(db);
    }
  };

  global.WhyntStore = WhyntStore;
})(window);
