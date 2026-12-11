/* =====================================================================
 * WHYNT GAMES (www.games.whynt.co) — MASTER APPLICATION COORDINATOR
 * Zero-Login 1P–4P Profiles, Animated HUD, Mini-Brackets, Party Cup & Confetti
 * ===================================================================== */
(function () {
  'use strict';

  const Store = window.WhyntStore;
  const Audio = window.WhyntAudio;

  /* =====================================================================
   * 1. CURATED 12-GAME ROSTER (1P–4P)
   * ===================================================================== */
  const GAMES = [
    {
      id: 'pong',
      name: 'GLASS PONG',
      tag: 'Slide & curve with spin • Quad-Wall in 3P/4P',
      cat: 'kinetic',
      engine: 'canvas',
      mpMode: 'simul', // true 2P, 3P, 4P simultaneous!
      mpLabel: '1–4P SIMUL',
      controls2P: 'P1: A/D or Drag Top • P2: ←/→ or Drag Bottom',
      controls4P: 'Top: A/D • Bot: ←/→ • Left: I/K • Right: 8/5 • Or Touch Walls',
      guide: 'Deflect the luminous orb past rivals. Thrust forward to trigger a fiery Power Smash! In 3P/4P, the arena transforms into a 4-wall survival court—last striker scores when someone misses.',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="6" y1="4" x2="18" y2="4"/><line x1="6" y1="20" x2="18" y2="20"/><circle cx="12" cy="12" r="2.7"/></svg>'
    },
    {
      id: 'quickdraw',
      name: 'QUICK DRAW',
      tag: 'Wait for STRIKE! • Millisecond reflex standoff',
      cat: 'reflex',
      engine: 'canvas',
      mpMode: 'simul',
      mpLabel: '1–4P SIMUL',
      controls2P: 'P1: Tap Top / Q • P2: Tap Bottom / P',
      controls4P: 'Tap Your Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Hold your nerve while the crystal charges—ignore red fakeouts! The instant it flashes green STRIKE!, tap your zone or press your key first. Tapping early locks you out for the round!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
    },
    {
      id: 'tug',
      name: 'CORE TUG',
      tag: 'Rapid energy pull • 4-way corner chaos in 3P/4P',
      cat: 'reflex',
      engine: 'canvas',
      mpMode: 'simul',
      mpLabel: '1–4P SIMUL',
      controls2P: 'P1: Mash Top / Q • P2: Mash Bottom / P',
      controls4P: 'Mash Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Mash your zone or key to yank the plasma core into your anchor goal! Watch for the flashing Golden Ring—hitting it unleashes a 3× Golden Surge!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><line x1="4" y1="4" x2="9.5" y2="9.5"/><line x1="20" y1="4" x2="14.5" y2="9.5"/><line x1="4" y1="20" x2="9.5" y2="14.5"/><line x1="20" y1="20" x2="14.5" y2="14.5"/></svg>'
    },
    {
      id: 'orbit',
      name: 'ORBIT CHASE',
      tag: 'Jump rings & boost to shatter rival pearls',
      cat: 'kinetic',
      engine: 'canvas',
      mpMode: 'simul',
      mpLabel: '1–4P SIMUL',
      controls2P: 'P1: Tap Top / Q • P2: Tap Bottom / P (Hold to Boost)',
      controls4P: 'Tap Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Tap to switch between inner (fast) and outer (wide) orbital rings. Hold to engage thruster boost! Clip your opponents’ trailing energy pearls to eliminate them.',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="4" r="2" fill="currentColor"/></svg>'
    },
    {
      id: 'bocce',
      name: 'LIQUID BOCCE',
      tag: 'Slingshot glass curling toward the golden jack',
      cat: 'precision',
      engine: 'canvas',
      mpMode: 'simul',
      mpLabel: '1–4P SIMUL',
      controls2P: 'Drag & Flick in Your Zone (or Q / P quick-throw)',
      controls4P: 'Flick from Your Corner (or Keys Q / P / Z / M)',
      guide: 'Drag and release to glide glass curling stones toward the drifting golden Jack ring. Knock rivals out of the ring—closest stone when the golden timer closes scores!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><circle cx="17" cy="7" r="2"/></svg>'
    },
    {
      id: 'connect4',
      name: 'NEON CONNECT 4',
      tag: 'Gravity disc strategy • 9×7 Party Grid in 3P/4P',
      cat: 'strategy',
      engine: 'board',
      mpMode: 'turn',
      mpLabel: '1–4P TURN',
      controls2P: 'Click/Tap Column or Press Keys 1–7',
      controls4P: 'Pass & Play 9×7 Grid • Tap Column or Keys 1–9',
      guide: 'Drop glowing discs to connect 4 horizontally, vertically, or diagonally. In 3P & 4P, the board expands to 9×7 for wild multi-player blocks and traps!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="16" cy="15" r="1.5" fill="currentColor"/></svg>'
    },
    {
      id: 'ttt',
      name: 'INFINITY XO',
      tag: 'Max 3 pieces each • Zero draws! 4×4 in 3P/4P',
      cat: 'strategy',
      engine: 'board',
      mpMode: 'turn',
      mpLabel: '1–4P TURN',
      controls2P: 'Tap Any Open Cell • Oldest Piece Vanishes on Move 4',
      controls4P: '4×4 Grid • Connect 3 in a Row (Max 3 Pieces Each)',
      guide: 'Tic-Tac-Toe reinvented with zero draws! You can only keep 3 marks on the board—when you place a 4th, your oldest pulsing mark vanishes. Outthink your rivals!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>'
    },
    {
      id: 'memory',
      name: 'MEMORY PULSE',
      tag: 'Harmonic pattern challenge • Hot-seat elimination',
      cat: 'strategy',
      engine: 'board',
      mpMode: 'turn',
      mpLabel: '1–4P ELIM',
      controls2P: 'Watch the Musical Lights • Tap Pads or Keys 1–9',
      controls4P: 'Pass & Play Elimination • Last Mind Standing Wins!',
      guide: 'Watch and listen to the harmonic glass pads light up, then repeat the growing sequence. In 2P–4P, players take turns—one wrong tap eliminates you!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="5" height="5" rx="1.2"/><rect x="9.5" y="3" width="5" height="5" rx="1.2" fill="currentColor"/><rect x="16" y="3" width="5" height="5" rx="1.2"/><rect x="3" y="9.5" width="5" height="5" rx="1.2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.2"/><rect x="16" y="9.5" width="5" height="5" rx="1.2" fill="currentColor"/><rect x="3" y="16" width="5" height="5" rx="1.2"/><rect x="9.5" y="16" width="5" height="5" rx="1.2"/><rect x="16" y="16" width="5" height="5" rx="1.2"/></svg>'
    },
    {
      id: 'hockey',
      name: 'AIR HOCKEY',
      tag: 'Direct mallet strikes • Mini-Bracket in 3P/4P',
      cat: 'kinetic',
      engine: 'canvas',
      mpMode: 'bracket',
      mpLabel: '1–4P BRACKET',
      controls2P: 'P1: WASD or Drag Top • P2: Arrows or Drag Bottom',
      controls4P: 'Auto Mini-Bracket Rotation (WASD vs Arrows / Touch)',
      guide: 'Slide your crystal mallet freely inside your half to smash the puck into the rival goal! With 3P or 4P selected, WHYNT automatically runs a fast tournament bracket.',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="4" y="2" width="16" height="20" rx="4"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="12" cy="12" r="2.7"/></svg>'
    },
    {
      id: 'prism',
      name: 'PRISM BREAKER',
      tag: 'Shatter shared crystal wall & destroy 3 cores',
      cat: 'kinetic',
      engine: 'canvas',
      mpMode: 'bracket',
      mpLabel: '1–4P BRACKET',
      controls2P: 'P1: A/D or Drag Top • P2: ←/→ or Drag Bottom',
      controls4P: 'Auto Mini-Bracket Rotation (A/D vs ←/→ / Touch)',
      guide: 'Smash through the central crystal wall to break all 3 of your opponent’s baseline cores. Catch falling droplets for Multi-Orb and Wide-Paddle boosts!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><rect x="4" y="10" width="5" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="15" y="10" width="5" height="4" rx="1"/><line x1="7" y1="4" x2="17" y2="4"/><line x1="7" y1="20" x2="17" y2="20"/></svg>'
    },
    {
      id: 'laser',
      name: 'LASER MIRROR',
      tag: 'Tilt prism mirror to bounce live laser beam',
      cat: 'precision',
      engine: 'canvas',
      mpMode: 'bracket',
      mpLabel: '1–4P BRACKET',
      controls2P: 'P1: A/D or Drag Top • P2: ←/→ or Drag Bottom',
      controls4P: 'Auto Mini-Bracket Rotation (A/D vs ←/→ / Touch)',
      guide: 'Slide and angle your prism mirror to deflect the continuous central laser around orbiting glass pillars and melt your rival’s 3 crystal nodes.',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><polyline points="4 6 14 12 6 19"/><line x1="12" y1="8" x2="17" y2="15"/></svg>'
    },
    {
      id: 'portal',
      name: 'PORTAL RICOCHET',
      tag: 'Draw glass deflector walls around warp portals',
      cat: 'precision',
      engine: 'canvas',
      mpMode: 'bracket',
      mpLabel: '1–4P BRACKET',
      controls2P: 'Drag Inside Your Half to Draw Deflector Glass Walls',
      controls4P: 'Auto Mini-Bracket Rotation • Draw Deflector Walls',
      guide: 'Sketch glowing temporary glass barriers in your half to bounce the orb through linked warp portals and catch your rival off guard!',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><ellipse cx="6.5" cy="12" rx="2.5" ry="5.5"/><ellipse cx="17.5" cy="12" rx="2.5" ry="5.5"/><line x1="9" y1="15" x2="15" y2="9"/></svg>'
    }
  ];

  /* =====================================================================
   * 2. DOM REFERENCES & APP STATE
   * ===================================================================== */
  const el = {
    canvas: document.getElementById('gameCanvas'),
    boardArena: document.getElementById('boardArena'),
    arenaHud: document.getElementById('arenaHud'),
    hudPlayersStrip: document.getElementById('hudPlayersStrip'),
    hudGameTitle: document.getElementById('hudGameTitle'),
    hudStageBadge: document.getElementById('hudStageBadge'),
    hudCupBadge: document.getElementById('hudCupBadge'),
    hudBracketBadge: document.getElementById('hudBracketBadge'),
    bezelRail: document.getElementById('bezelRail'),
    btnBezelHome: document.getElementById('btnBezelHome'),
    btnBezelRestart: document.getElementById('btnBezelRestart'),
    btnBezelMusic: document.getElementById('btnBezelMusic'),
    btnBezelHelp: document.getElementById('btnBezelHelp'),

    introOverlay: document.getElementById('matchIntroOverlay'),
    introKicker: document.getElementById('introKicker'),
    introRoster: document.getElementById('introRoster'),
    introGameName: document.getElementById('introGameName'),
    introTip: document.getElementById('introTip'),
    introCountdown: document.getElementById('introCountdown'),
    btnSkipIntro: document.getElementById('btnSkipIntro'),

    homeHub: document.getElementById('homeHub'),
    hubGrid: document.getElementById('hubGrid'),
    activeSquadChips: document.getElementById('activeSquadChips'),
    btnPlayerChip: document.getElementById('btnPlayerChip'),
    btnOpenLeaderboard: document.getElementById('btnOpenLeaderboard'),
    btnHubMusic: document.getElementById('btnHubMusic'),
    btnHubSfx: document.getElementById('btnHubSfx'),
    rivalrySummary: document.getElementById('rivalrySummary'),
    btnOpenCup: document.getElementById('btnOpenCup'),
    btnSurpriseGame: document.getElementById('btnSurpriseGame'),
    selectedMetaTitle: document.getElementById('selectedMetaTitle'),
    selectedModePill: document.getElementById('selectedModePill'),
    selectedMetaControls: document.getElementById('selectedMetaControls'),
    lblLaunchMatch: document.getElementById('lblLaunchMatch'),
    btnLaunchMatch: document.getElementById('btnLaunchMatch'),

    welcomeModal: document.getElementById('welcomeModal'),
    btnCloseWelcome: document.getElementById('btnCloseWelcome'),
    modalCountPills: document.getElementById('modalCountPills'),
    playerSetupGrid: document.getElementById('playerSetupGrid'),
    savedRosterWrap: document.getElementById('savedRosterWrap'),
    savedRosterList: document.getElementById('savedRosterList'),
    btnSavePlayers: document.getElementById('btnSavePlayers'),

    leaderboardModal: document.getElementById('leaderboardModal'),
    btnCloseLeaderboard: document.getElementById('btnCloseLeaderboard'),
    btnLbDone: document.getElementById('btnLbDone'),
    btnResetStats: document.getElementById('btnResetStats'),
    lbContent: document.getElementById('lbContent'),

    cupModal: document.getElementById('cupModal'),
    btnCloseCup: document.getElementById('btnCloseCup'),
    cupLineupList: document.getElementById('cupLineupList'),
    btnShuffleCup: document.getElementById('btnShuffleCup'),
    btnLaunchCup: document.getElementById('btnLaunchCup'),

    helpModal: document.getElementById('helpModal'),
    helpGameSub: document.getElementById('helpGameSub'),
    helpBody: document.getElementById('helpBody'),
    btnCloseHelp: document.getElementById('btnCloseHelp'),
    btnHelpResume: document.getElementById('btnHelpResume'),

    victoryBackdrop: document.getElementById('victoryBackdrop'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    victoryRankPill: document.getElementById('victoryRankPill'),
    victoryOrb: document.getElementById('victoryOrb'),
    victoryHeading: document.getElementById('victoryHeading'),
    victorySub: document.getElementById('victorySub'),
    victoryScoreStrip: document.getElementById('victoryScoreStrip'),
    victoryStats: document.getElementById('victoryStats'),
    victoryH2H: document.getElementById('victoryH2H'),
    victoryCupStrip: document.getElementById('victoryCupStrip'),
    cupStripTitle: document.getElementById('cupStripTitle'),
    cupStripScores: document.getElementById('cupStripScores'),
    btnRematch: document.getElementById('btnRematch'),
    btnNextRandom: document.getElementById('btnNextRandom'),
    btnAllGames: document.getElementById('btnAllGames'),

    toastRack: document.getElementById('toastRack')
  };

  const app = {
    hubOpen: true,
    selectedGameId: 'pong',
    category: 'all',
    diffMode: 'adaptive',
    playerCount: Store.getPlayerCount(), // 1, 2, 3, or 4
    activeRoster: [], // players in current live match
    activeScores: [],
    lbTab: 'players',
    introTimer: null,
    introFinishFn: null,

    // Modal draft state for 1P–4P player setup
    draftCount: Store.getPlayerCount(),
    draftSlots: Store.getSlotConfig(),
    focusedSlotIdx: 0,

    // Mini-Bracket state (when playing a 1v1-only kinetic duel with 3P or 4P!)
    bracket: null, // { gameId, fullRoster, pairs: [[i,j],...], matchIdx, wins: [0,0,0,0] }

    // Party Cup Tournament state (1P–4P)
    cupDraftLen: 3,
    cupDraftCount: Store.getPlayerCount(),
    cupDraftLineup: [],
    cup: null // { lineup, idx, fullRoster, points: [0,0,0,0], playerCount }
  };

  /* =====================================================================
   * 3. TOAST & CONFETTI CELEBRATION ENGINE
   * ===================================================================== */
  function showToast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    el.toastRack.appendChild(item);
    setTimeout(() => item.remove(), 2600);
  }

  let confettiAnim = null;
  function launchConfetti(primaryColor = '#FF6A2B') {
    const c = el.confettiCanvas;
    const cctx = c.getContext('2d');
    const w = window.innerWidth, h = window.innerHeight;
    c.width = w; c.height = h;
    const palette = [primaryColor, '#FFFFFF', '#FBBF24', '#38BDF8', '#34D399'];
    const pieces = Array.from({ length: 95 }, () => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * 0.45,
      vx: (Math.random() - 0.5) * 520,
      vy: -220 - Math.random() * 440,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12,
      color: palette[Math.floor(Math.random() * palette.length)],
      life: 1.0
    }));
    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 680 * dt;
        p.vx *= 0.99;
        p.rot += p.vrot * dt;
        p.life -= dt * 0.42;
        if (p.life > 0 && p.y < h + 30) {
          alive++;
          cctx.save();
          cctx.globalAlpha = Math.min(1, p.life * 1.4);
          cctx.translate(p.x, p.y);
          cctx.rotate(p.rot);
          cctx.fillStyle = p.color;
          cctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
          cctx.restore();
        }
      }
      if (alive > 0 && !el.victoryBackdrop.classList.contains('hidden')) {
        confettiAnim = requestAnimationFrame(tick);
      } else {
        cctx.clearRect(0, 0, w, h);
      }
    }
    confettiAnim = requestAnimationFrame(tick);
  }

  /* =====================================================================
   * 4. ENGINES SETUP (CANVAS + BOARD)
   * ===================================================================== */
  const canvasEngine = window.createWhyntCanvasEngine(el.canvas, {
    onScoreUpdate: handleScoreUpdate,
    onMatchEnd: handleMatchEnd
  });

  const boardEngine = window.createWhyntBoardEngine(el.boardArena, {
    onScoreUpdate: handleScoreUpdate,
    onTurnChange: handleBoardTurnChange,
    onMatchEnd: handleMatchEnd
  });

  Audio.bindIntensity(() => ({
    hubOpen: app.hubOpen,
    level: canvasEngine.state.active ? canvasEngine.getProgression().level : 0.25
  }));

  /* =====================================================================
   * 5. LIVE ADAPTIVE HUD (2P / 3P / 4P) WITH ODOMETER ANIMATION
   * ===================================================================== */
  function buildArenaHud(game, roster) {
    el.hudGameTitle.textContent = game.name;
    el.hudStageBadge.textContent = app.diffMode.toUpperCase();

    if (app.cup) {
      el.hudCupBadge.textContent = `CUP ${app.cup.idx + 1}/${app.cup.lineup.length}`;
      el.hudCupBadge.classList.remove('hidden');
    } else {
      el.hudCupBadge.classList.add('hidden');
    }

    if (app.bracket) {
      el.hudBracketBadge.textContent = `DUEL ${app.bracket.matchIdx + 1}/${app.bracket.pairs.length}`;
      el.hudBracketBadge.classList.remove('hidden');
    } else {
      el.hudBracketBadge.classList.add('hidden');
    }

    const keys = ['Q / W', 'P / ↑', 'Z / I', 'M / 8'];
    const slotNames = ['ORANGE', 'SKY', 'MINT', 'GOLD'];
    el.hudPlayersStrip.innerHTML = roster.map((p, idx) => {
      const subText = p.isAi
        ? 'SMART AI'
        : (game.engine === 'board'
          ? (game.id === 'ttt' ? `MARK ${p.mark}` : slotNames[idx])
          : keys[idx]);
      return `
      <div class="hud-player" id="hudSlot_${idx}" style="--slot-color:${p.color}">
        <span class="hud-avatar">${p.avatar}</span>
        <div class="hud-meta">
          <div class="hud-name">${p.name}</div>
          <div class="hud-sub">${subText}</div>
        </div>
        <div class="odometer-box">
          <span class="odometer-digit" id="hudScore_${idx}">0</span>
        </div>
      </div>
    `;
    }).join('');
  }

  function handleScoreUpdate({ scores, scoredSlot, stageName }) {
    app.activeScores = [...scores];
    if (stageName) el.hudStageBadge.textContent = stageName;
    scores.forEach((val, idx) => {
      const digit = document.getElementById(`hudScore_${idx}`);
      const card = document.getElementById(`hudSlot_${idx}`);
      if (digit && digit.textContent !== String(val)) {
        digit.textContent = String(val);
        digit.classList.remove('roll-in');
        void digit.offsetWidth;
        digit.classList.add('roll-in');
      }
      if (card && idx === scoredSlot) {
        card.classList.remove('score-pop');
        void card.offsetWidth;
        card.classList.add('score-pop');
        setTimeout(() => card.classList.remove('score-pop'), 380);
      }
    });
  }

  function handleBoardTurnChange(turnIdx, eliminatedSet = null) {
    app.activeRoster.forEach((_, idx) => {
      const card = document.getElementById(`hudSlot_${idx}`);
      if (!card) return;
      card.classList.toggle('turn-active', idx === turnIdx);
      if (eliminatedSet) card.classList.toggle('eliminated', eliminatedSet.has(idx));
    });
  }

  /* =====================================================================
   * 6. MATCH LAUNCHER, KINETIC COUNTDOWN & MINI-BRACKETS
   * ===================================================================== */
  function getGame(id) {
    return GAMES.find((g) => g.id === id) || GAMES[0];
  }

  function startSelectedGame(gameId, { fromCup = false, keepBracket = false } = {}) {
    Audio.wake();
    const game = getGame(gameId);
    app.selectedGameId = game.id;
    if (!fromCup) app.cup = null;
    if (!keepBracket) app.bracket = null;

    const fullRoster = app.cup
      ? app.cup.fullRoster
      : Store.getMatchRoster(app.playerCount);

    // If 3P or 4P is active and the game is a 1v1-only bracket duel, initialize a fast round-robin mini-bracket!
    if (!keepBracket && fullRoster.length >= 3 && game.mpMode === 'bracket') {
      const pairs = [];
      for (let i = 0; i < fullRoster.length; i++) {
        for (let j = i + 1; j < fullRoster.length; j++) {
          pairs.push([i, j]);
        }
      }
      // Keep 4P snappy (4 matches max: 0v1, 2v3, 0v2, 1v3) or full 3-match round-robin for 3P
      const selectedPairs = fullRoster.length === 4 ? [[0, 1], [2, 3], [0, 2], [1, 3]] : pairs;
      app.bracket = {
        gameId: game.id,
        fullRoster,
        pairs: selectedPairs,
        matchIdx: 0,
        wins: fullRoster.map(() => 0)
      };
    }

    let matchRoster = fullRoster;
    let aiEnabled = (app.cup ? app.cup.playerCount : app.playerCount) === 1;

    if (app.bracket) {
      const [idxA, idxB] = app.bracket.pairs[app.bracket.matchIdx];
      matchRoster = [
        { ...app.bracket.fullRoster[idxA], origIdx: idxA, color: Store.PLAYER_SLOTS[0].color },
        { ...app.bracket.fullRoster[idxB], origIdx: idxB, color: Store.PLAYER_SLOTS[1].color }
      ];
      aiEnabled = false;
    }

    app.activeRoster = matchRoster;
    app.activeScores = matchRoster.map(() => 0);

    // Transition to arena
    app.hubOpen = false;
    el.homeHub.classList.add('hub-hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.arenaHud.classList.remove('hidden');
    el.bezelRail.classList.remove('hidden');

    canvasEngine.stop();
    boardEngine.stop();
    buildArenaHud(game, matchRoster);

    const launchActual = () => {
      if (game.engine === 'canvas') {
        el.boardArena.classList.add('hidden');
        canvasEngine.initMatch({
          gameId: game.id,
          roster: matchRoster,
          aiEnabled,
          diffMode: app.diffMode,
          targetScore: app.bracket ? 2 : 3
        });
      } else {
        canvasEngine.render(); // keep ambient obsidian glass background
        boardEngine.start({
          gameId: game.id,
          roster: matchRoster,
          aiEnabled,
          diffMode: app.diffMode
        });
      }
    };

    runKineticIntro(game, matchRoster, launchActual);
  }

  function runKineticIntro(game, roster, onDone) {
    if (app.introTimer) clearTimeout(app.introTimer);
    app.introFinishFn = () => {
      if (app.introTimer) clearTimeout(app.introTimer);
      app.introTimer = null;
      app.introFinishFn = null;
      el.introOverlay.classList.add('hidden');
      onDone();
    };

    const modeLabel = app.bracket
      ? `MINI-BRACKET • DUEL ${app.bracket.matchIdx + 1} OF ${app.bracket.pairs.length}`
      : (app.cup
        ? `PARTY CUP • GAME ${app.cup.idx + 1} OF ${app.cup.lineup.length}`
        : `${roster.length === 2 && roster[1].isAi ? '1P VS SMART AI' : `${roster.length}P OFFLINE`}`);

    const keys = ['Q', 'P', 'Z', 'M'];
    el.introKicker.textContent = modeLabel;
    el.introRoster.innerHTML = roster.map((p, idx) => `
      <span class="intro-player-pill" style="--slot-color:${p.color}">
        <span>${p.avatar} ${p.name}</span>
        ${!p.isAi && game.engine === 'canvas' ? `<span class="intro-key-tag">${keys[idx]}</span>` : ''}
      </span>
    `).join('');
    el.introGameName.textContent = game.name;
    el.introTip.textContent = roster.length >= 3 ? game.controls4P : game.controls2P;
    el.introOverlay.classList.remove('hidden');

    const seq = ['3', '2', '1', 'GO!'];
    let step = 0;
    function nextTick() {
      if (!app.introFinishFn) return;
      const val = seq[step];
      el.introCountdown.textContent = val;
      el.introCountdown.style.animation = 'none';
      void el.introCountdown.offsetWidth;
      el.introCountdown.style.animation = '';
      Audio.countdownTick(val === 'GO!');
      step++;
      if (step < seq.length) {
        app.introTimer = setTimeout(nextTick, 460);
      } else {
        app.introTimer = setTimeout(() => {
          if (app.introFinishFn) app.introFinishFn();
        }, 320);
      }
    }
    nextTick();
  }

  /* =====================================================================
   * 7. MATCH END, MINI-BRACKET ADVANCEMENT & PARTY CUP PODIUM
   * ===================================================================== */
  function animateNumber(elNode, target) {
    const start = performance.now();
    const dur = 420;
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      elNode.textContent = String(Math.round(target * t));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function handleMatchEnd({ winnerIndex, scores, stageName, statText, recordCandidate }) {
    const game = getGame(app.selectedGameId);
    const roster = app.activeRoster;
    const winner = roster[winnerIndex] || roster[0];

    // Record to local Hall of Fame
    const saved = Store.recordMatch({
      gameId: game.id,
      gameName: game.name,
      roster,
      winnerIndex,
      scores,
      statText,
      recordCandidate
    });

    // Update Mini-Bracket if active
    let bracketNext = false;
    let bracketChamp = null;
    if (app.bracket) {
      const realWinIdx = winner.origIdx;
      app.bracket.wins[realWinIdx]++;
      app.bracket.matchIdx++;
      if (app.bracket.matchIdx < app.bracket.pairs.length) {
        bracketNext = true;
      } else {
        // Bracket complete! Find overall winner
        const maxW = Math.max(...app.bracket.wins);
        const champIdx = app.bracket.wins.indexOf(maxW);
        bracketChamp = { idx: champIdx, player: app.bracket.fullRoster[champIdx] };
      }
    }

    // Update Party Cup if active (only after single game OR completed bracket)
    let cupNext = false;
    let cupDone = false;
    if (app.cup && !bracketNext) {
      const cupWinnerIdx = bracketChamp ? bracketChamp.idx : winnerIndex;
      app.cup.points[cupWinnerIdx] = (app.cup.points[cupWinnerIdx] || 0) + 1;
      app.cup.idx++;
      if (app.cup.idx < app.cup.lineup.length) cupNext = true;
      else cupDone = true;
    }

    // Render Victory Overlay
    const displayWinner = cupDone
      ? app.cup.fullRoster[app.cup.points.indexOf(Math.max(...app.cup.points))]
      : (bracketChamp ? bracketChamp.player : winner);

    el.victoryOrb.textContent = displayWinner.avatar;
    el.victoryOrb.style.background = `radial-gradient(circle at 32% 32%, #FFFFFF, ${displayWinner.color} 55%, #0D1322)`;
    el.victoryOrb.style.boxShadow = `0 0 32px ${displayWinner.color}`;

    if (cupDone) {
      el.victoryRankPill.textContent = '🏆 PARTY CUP CHAMPION';
      el.victoryHeading.textContent = `${displayWinner.name} WINS THE CUP!`;
      el.victorySub.textContent = `${app.cup.lineup.length}-GAME TOURNAMENT COMPLETE`;
    } else if (bracketChamp) {
      el.victoryRankPill.textContent = '🥇 MINI-BRACKET CHAMPION';
      el.victoryHeading.textContent = `${displayWinner.name} WINS BRACKET!`;
      el.victorySub.textContent = `${game.name} • ${app.bracket.fullRoster.length}P SERIES`;
    } else if (saved.isNewRecord) {
      el.victoryRankPill.textContent = '⭐ NEW DEVICE RECORD!';
      el.victoryHeading.textContent = `${winner.name} WINS!`;
      el.victorySub.textContent = `${game.name} • ${stageName}`;
    } else {
      el.victoryRankPill.textContent = `${saved.winnerRank} • +XP`;
      el.victoryHeading.textContent = `${winner.name} WINS!`;
      el.victorySub.textContent = `${game.name} • ${stageName}`;
    }

    // Populate animated score strip
    el.victoryScoreStrip.innerHTML = roster.map((p, idx) => `
      <div class="vs-col">
        <span class="vs-name">${p.avatar} ${p.name}</span>
        <span class="vs-num" id="vicNum_${idx}" style="--slot-color:${p.color}">0</span>
      </div>
    `).join('');
    roster.forEach((_, idx) => {
      const node = document.getElementById(`vicNum_${idx}`);
      if (node) animateNumber(node, scores[idx] || 0);
    });

    el.victoryStats.textContent = statText;
    if (saved.rivalry && roster.length === 2) {
      el.victoryH2H.textContent = `ALL-TIME RIVALRY • ${roster[0].name} ${saved.rivalry.p1Wins} – ${saved.rivalry.p2Wins} ${roster[1].name}`;
      el.victoryH2H.classList.remove('hidden');
    } else {
      el.victoryH2H.classList.add('hidden');
    }

    // Show Bracket or Party Cup standings strip
    if (app.bracket && (bracketNext || bracketChamp)) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = bracketNext
        ? `MINI-BRACKET • NEXT DUEL (${app.bracket.matchIdx + 1}/${app.bracket.pairs.length})`
        : 'FINAL MINI-BRACKET STANDINGS';
      el.cupStripScores.innerHTML = app.bracket.fullRoster.map((p, i) =>
        `<span style="color:${p.color}">${p.avatar} ${p.name}: ${app.bracket.wins[i]}W</span>`
      ).join('');
    } else if (app.cup) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = cupDone ? 'FINAL PARTY CUP STANDINGS' : `PARTY CUP STANDINGS (${app.cup.idx}/${app.cup.lineup.length})`;
      el.cupStripScores.innerHTML = app.cup.fullRoster.map((p, i) =>
        `<span style="color:${p.color}">${p.avatar} ${p.name}: ${app.cup.points[i]}🏆</span>`
      ).join('');
    } else {
      el.victoryCupStrip.classList.add('hidden');
    }

    // Configure primary & secondary CTAs
    if (bracketNext) {
      const [na, nb] = app.bracket.pairs[app.bracket.matchIdx];
      el.btnRematch.textContent = `NEXT: ${app.bracket.fullRoster[na].name} VS ${app.bracket.fullRoster[nb].name}`;
      el.btnNextRandom.classList.add('hidden');
    } else if (cupNext) {
      const nextG = getGame(app.cup.lineup[app.cup.idx]);
      el.btnRematch.textContent = `NEXT CUP: ${nextG.name}`;
      el.btnNextRandom.classList.add('hidden');
    } else {
      el.btnRematch.textContent = cupDone ? 'NEW PARTY CUP' : 'REMATCH';
      el.btnNextRandom.textContent = 'NEXT RANDOM';
      el.btnNextRandom.classList.remove('hidden');
    }

    el.victoryBackdrop.classList.remove('hidden');
    launchConfetti(displayWinner.color);
    syncHubUI();
  }

  /* =====================================================================
   * 8. HUB RENDERING & SYNCHRONIZATION
   * ===================================================================== */
  function openHomeHub() {
    if (app.introTimer) { clearTimeout(app.introTimer); app.introTimer = null; app.introFinishFn = null; }
    app.hubOpen = true;
    app.cup = null;
    app.bracket = null;
    canvasEngine.stop();
    boardEngine.stop();
    canvasEngine.render();

    el.introOverlay.classList.add('hidden');
    el.arenaHud.classList.add('hidden');
    el.bezelRail.classList.add('hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.helpModal.classList.add('hidden');
    el.homeHub.classList.remove('hub-hidden');
    syncHubUI();
  }

  function renderSquadChips() {
    const roster = Store.getMatchRoster(app.playerCount);
    el.activeSquadChips.innerHTML = roster.map((p) => `
      <button class="squad-chip" type="button" style="--slot-color:${p.color}" title="Edit player names">
        <span class="squad-dot"></span>
        <span>${p.avatar} ${p.name}</span>
      </button>
    `).join('');
    el.activeSquadChips.querySelectorAll('.squad-chip').forEach((btn) => {
      btn.addEventListener('click', () => openWelcomeModal(true));
    });

    if (roster.length === 2) {
      const riv = Store.getRivalry(roster[0].name, roster[1].name);
      if (riv.p1Wins + riv.p2Wins > 0) {
        el.rivalrySummary.textContent = `Active Rivalry: ${roster[0].name} ${riv.p1Wins} – ${riv.p2Wins} ${roster[1].name}. Settle it in a multi-game Cup!`;
      } else {
        el.rivalrySummary.textContent = `Play a 3, 5, or 7-game ${roster[0].name} vs ${roster[1].name} gauntlet with live standings.`;
      }
    } else {
      el.rivalrySummary.textContent = `${roster.length}P Party Mode ready! Run a 3, 5, or 7-game tournament across your ${roster.length}-player squad.`;
    }
  }

  function buildHubGrid() {
    el.hubGrid.innerHTML = '';
    const filtered = GAMES.filter((g) => {
      if (app.category === 'all') return true;
      if (app.category === 'simul4') return g.mpMode === 'simul';
      return g.cat === app.category;
    });

    filtered.forEach((g) => {
      const rec = Store.getRecord(g.id);
      const card = document.createElement('div');
      card.className = 'glass-game-card' + (g.id === app.selectedGameId ? ' selected' : '');
      card.dataset.id = g.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const badgeText = app.playerCount >= 3
        ? (g.mpMode === 'simul' ? `${app.playerCount}P SIMUL` : (g.mpMode === 'turn' ? `${app.playerCount}P PARTY` : `${app.playerCount}P BRACKET`))
        : g.mpLabel;

      card.innerHTML = `
        <div class="card-top-row">
          <div class="card-icon-lens">${g.icon}</div>
          <div class="card-badges">
            <span class="card-mp-badge ${g.mpMode}">${badgeText}</span>
          </div>
        </div>
        <div class="card-copy">
          <div class="card-title">${g.name}</div>
          <div class="card-tag">${g.tag}</div>
        </div>
        <div class="card-foot">
          <span class="card-record ${rec ? 'has-rec' : ''}">${rec ? `★ ${rec.label} (${rec.holder})` : g.cat.toUpperCase()}</span>
          <button class="card-quick-play" type="button">PLAY</button>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-quick-play')) {
          Audio.glassClink(1.35);
          startSelectedGame(g.id);
          return;
        }
        if (app.selectedGameId === g.id) {
          Audio.glassClink(1.35);
          startSelectedGame(g.id);
        } else {
          Audio.glassClink(1.15);
          app.selectedGameId = g.id;
          syncHubUI();
        }
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startSelectedGame(g.id);
        }
      });

      el.hubGrid.appendChild(card);
    });
  }

  function syncHubUI() {
    const activeGame = getGame(app.selectedGameId);
    const isParty = app.playerCount >= 3;

    el.selectedMetaTitle.textContent = activeGame.name;
    el.selectedModePill.textContent = isParty
      ? (activeGame.mpMode === 'simul' ? `${app.playerCount}P SIMULTANEOUS ARENA` : (activeGame.mpMode === 'turn' ? `${app.playerCount}P PARTY BOARD` : `${app.playerCount}P MINI-BRACKET`))
      : (app.playerCount === 1 ? '1P VS SMART AI' : '2P LOCAL OFFLINE');
    el.selectedMetaControls.textContent = isParty ? activeGame.controls4P : activeGame.controls2P;
    el.lblLaunchMatch.textContent = `PLAY ${activeGame.name}`;

    document.querySelectorAll('#hubCountBar .count-seg').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === app.playerCount);
    });
    document.querySelectorAll('#pacePills .pace-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === app.diffMode);
    });
    document.querySelectorAll('#categoryFilters .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === app.category);
    });

    el.btnHubMusic.classList.toggle('active', Audio.musicEnabled);
    el.btnBezelMusic.classList.toggle('music-active', Audio.musicEnabled);
    el.btnHubSfx.classList.toggle('active', Audio.sfxEnabled);

    renderSquadChips();
    buildHubGrid();
  }

  /* =====================================================================
   * 9. ZERO-LOGIN 1P–4P PLAYER SETUP MODAL
   * ===================================================================== */
  function openWelcomeModal(allowClose = true) {
    app.draftCount = app.playerCount;
    app.draftSlots = Store.getSlotConfig();
    app.focusedSlotIdx = 0;
    el.btnCloseWelcome.classList.toggle('hidden', !allowClose);
    renderWelcomeModal();
    el.welcomeModal.classList.remove('hidden');
  }

  function renderWelcomeModal() {
    document.querySelectorAll('#modalCountPills .mcount-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === app.draftCount);
    });

    const visibleCount = app.draftCount === 1 ? 1 : app.draftCount;
    el.playerSetupGrid.classList.toggle('single-col', visibleCount === 1);
    el.playerSetupGrid.innerHTML = '';

    for (let i = 0; i < visibleCount; i++) {
      const slotMeta = Store.PLAYER_SLOTS[i];
      const draft = app.draftSlots[i];
      const card = document.createElement('div');
      card.className = 'setup-player-card';
      card.style.setProperty('--slot-color', slotMeta.color);
      card.innerHTML = `
        <div class="setup-role-row">
          <span class="role-tag">PLAYER ${i + 1} • ${slotMeta.colorName}</span>
          <button class="btn-tiny-ghost btn-rand-slot" data-slot="${i}" type="button">RANDOM</button>
        </div>
        <input class="glass-input slot-name-input" data-slot="${i}" type="text" maxlength="14" value="${draft.name}" placeholder="Enter name..." autocomplete="off" />
        <div class="avatar-picker" data-slot="${i}">
          ${Store.AVATARS.slice(0, 8).map((av) => `
            <button type="button" class="avatar-opt ${draft.avatar === av ? 'selected' : ''}" data-slot="${i}" data-av="${av}">${av}</button>
          `).join('')}
        </div>
      `;
      el.playerSetupGrid.appendChild(card);
    }

    el.playerSetupGrid.querySelectorAll('.slot-name-input').forEach((inp) => {
      inp.addEventListener('focus', () => { app.focusedSlotIdx = Number(inp.dataset.slot); });
      inp.addEventListener('input', () => {
        app.draftSlots[Number(inp.dataset.slot)].name = inp.value;
      });
    });

    el.playerSetupGrid.querySelectorAll('.btn-rand-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = Number(btn.dataset.slot);
        const used = app.draftSlots.map((d) => d.name.toUpperCase());
        app.draftSlots[s].name = Store.getRandomName(used);
        Audio.glassClink(1.25);
        renderWelcomeModal();
      });
    });

    el.playerSetupGrid.querySelectorAll('.avatar-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = Number(btn.dataset.slot);
        app.draftSlots[s].avatar = btn.dataset.av;
        Audio.glassClink(1.2);
        renderWelcomeModal();
      });
    });

    // Saved local roster pills
    const allPlayers = Store.getAllPlayers();
    if (allPlayers.length > 0) {
      el.savedRosterWrap.classList.remove('hidden');
      el.savedRosterList.innerHTML = allPlayers.slice(0, 10).map((p) => `
        <button type="button" class="roster-pill" data-name="${p.name}" data-av="${p.avatar}">
          <span>${p.avatar} ${p.name}</span>
          <span style="color:var(--tangerine-bright);font-size:9px;">${p.wins}W</span>
        </button>
      `).join('');
      el.savedRosterList.querySelectorAll('.roster-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetIdx = Math.min(app.focusedSlotIdx, visibleCount - 1);
          app.draftSlots[targetIdx].name = btn.dataset.name;
          app.draftSlots[targetIdx].avatar = btn.dataset.av;
          app.focusedSlotIdx = (targetIdx + 1) % visibleCount;
          Audio.glassClink(1.25);
          renderWelcomeModal();
        });
      });
    } else {
      el.savedRosterWrap.classList.add('hidden');
    }
  }

  /* =====================================================================
   * 10. HALL OF FAME & PARTY CUP MODALS
   * ===================================================================== */
  function renderLeaderboard() {
    document.querySelectorAll('.lb-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === app.lbTab);
    });

    if (app.lbTab === 'players') {
      const players = Store.getAllPlayers();
      if (!players.length) {
        el.lbContent.innerHTML = '<div class="lb-empty">Play your first match to climb the WHYNT Hall of Fame!</div>';
        return;
      }
      el.lbContent.innerHTML = players.map((p, idx) => `
        <div class="lb-row">
          <div class="lb-row-left">
            <span class="lb-rank ${idx < 3 ? `top-${idx + 1}` : ''}">${idx + 1}</span>
            <div>
              <div class="lb-name">${p.avatar} ${p.name}</div>
              <div class="lb-meta">${Store.getRank(p.xp)} • ${p.gamesPlayed} Games • Best Streak ${p.bestStreak}🔥</div>
            </div>
          </div>
          <span class="lb-stat-pill">${p.wins} WINS</span>
        </div>
      `).join('');
    } else if (app.lbTab === 'records') {
      const recs = Store.getAllRecords();
      if (!recs.length) {
        el.lbContent.innerHTML = '<div class="lb-empty">No device records yet. Try Quick Draw (ms), Memory Pulse, or high rallies in Pong!</div>';
        return;
      }
      el.lbContent.innerHTML = recs.map((r) => `
        <div class="lb-row">
          <div class="lb-row-left">
            <span class="lb-rank top-1">★</span>
            <div>
              <div class="lb-name">${r.gameName}</div>
              <div class="lb-meta">Record Holder: ${r.holder}</div>
            </div>
          </div>
          <span class="lb-stat-pill">${r.label}</span>
        </div>
      `).join('');
    } else {
      const hist = Store.getHistory();
      if (!hist.length) {
        el.lbContent.innerHTML = '<div class="lb-empty">Recent matches played on this browser will appear here.</div>';
        return;
      }
      el.lbContent.innerHTML = hist.slice(0, 12).map((h) => {
        const line = (h.players || []).map((p) => `${p.name} ${p.score}`).join(' • ');
        return `
          <div class="lb-row">
            <div class="lb-row-left">
              <div>
                <div class="lb-name">${h.gameName} — ${h.winnerName} Won</div>
                <div class="lb-meta">${line}</div>
              </div>
            </div>
            <span class="lb-stat-pill">DONE</span>
          </div>
        `;
      }).join('');
    }
  }

  function shuffleCupLineup() {
    // Prefer simultaneous & turn games when 3P/4P is selected for non-stop squad action
    const pool = [...GAMES];
    if (app.cupDraftCount >= 3) {
      pool.sort((a, b) => (a.mpMode === 'bracket' ? 1 : 0) - (b.mpMode === 'bracket' ? 1 : 0) + (Math.random() - 0.5) * 0.8);
    } else {
      pool.sort(() => Math.random() - 0.5);
    }
    app.cupDraftLineup = pool.slice(0, app.cupDraftLen).map((g) => g.id);
    renderCupModal();
  }

  function renderCupModal() {
    document.querySelectorAll('.cup-len-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.len) === app.cupDraftLen);
    });
    document.querySelectorAll('#cupCountPills .cup-mode-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.count) === app.cupDraftCount);
    });
    el.cupLineupList.innerHTML = app.cupDraftLineup.map((id, i) => {
      const g = getGame(id);
      return `
        <div class="cup-lineup-item">
          <div class="cup-item-left">
            <span class="cup-num">${i + 1}</span>
            <span>${g.name}</span>
          </div>
          <span class="card-mp-badge ${g.mpMode}">${g.mpLabel}</span>
        </div>
      `;
    }).join('');
  }

  function openHelpModal() {
    const g = getGame(app.selectedGameId);
    canvasEngine.setPaused(true);
    el.helpGameSub.textContent = g.name;
    el.helpBody.innerHTML = `
      <div>${g.guide}</div>
      <div class="help-key-box"><strong>Controls:</strong><br/>${app.activeRoster.length >= 3 ? g.controls4P : g.controls2P}</div>
      <div class="help-key-box"><strong>Shortcuts:</strong> <code>Esc</code> Hub • <code>R</code> Restart • <code>M</code> Music</div>
    `;
    el.helpModal.classList.remove('hidden');
  }

  /* =====================================================================
   * 11. EVENT WIRING & BOOTSTRAP
   * ===================================================================== */
  // Hub Player Count Segmented Bar (1P, 2P, 3P, 4P)
  document.querySelectorAll('#hubCountBar .count-seg').forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = Number(btn.dataset.count);
      app.playerCount = Store.setPlayerCount(count);
      Audio.glassClink(1.25);
      syncHubUI();
      showToast(count === 1 ? '1P vs Smart AI Mode' : `${count}-Player Offline Mode Ready`);
    });
  });

  // Intensity pills
  document.querySelectorAll('#pacePills .pace-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.diffMode = btn.dataset.diff;
      Audio.glassClink(1.2);
      syncHubUI();
    });
  });

  // Category filters
  document.querySelectorAll('#categoryFilters .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.category = btn.dataset.cat;
      Audio.glassClink(1.15);
      syncHubUI();
    });
  });

  // Launch & Surprise buttons
  el.btnLaunchMatch.addEventListener('click', () => startSelectedGame(app.selectedGameId));
  el.btnSurpriseGame.addEventListener('click', () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
    Audio.stageEscalate();
    startSelectedGame(pick.id);
  });

  // Audio toggles
  function toggleMusic() {
    Audio.toggleMusic();
    if (Audio.musicEnabled) Audio.glassClink(1.25);
    syncHubUI();
  }
  el.btnHubMusic.addEventListener('click', toggleMusic);
  el.btnBezelMusic.addEventListener('click', toggleMusic);
  el.btnHubSfx.addEventListener('click', () => { Audio.toggleSfx(); syncHubUI(); });

  // Bezel controls
  el.btnBezelHome.addEventListener('click', () => { Audio.glassClink(1.1); openHomeHub(); });
  el.btnBezelRestart.addEventListener('click', () => {
    Audio.glassClink(1.25);
    startSelectedGame(app.selectedGameId, { fromCup: !!app.cup, keepBracket: !!app.bracket });
  });
  el.btnBezelHelp.addEventListener('click', () => { Audio.glassClink(1.15); openHelpModal(); });
  el.btnCloseHelp.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });
  el.btnHelpResume.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });

  // Skip intro countdown
  el.btnSkipIntro.addEventListener('click', () => { if (app.introFinishFn) app.introFinishFn(); });
  el.introOverlay.addEventListener('click', (e) => {
    if (e.target === el.introOverlay && app.introFinishFn) app.introFinishFn();
  });

  // Welcome / Player Names Modal
  el.btnPlayerChip.addEventListener('click', () => { Audio.glassClink(1.2); openWelcomeModal(true); });
  el.btnCloseWelcome.addEventListener('click', () => el.welcomeModal.classList.add('hidden'));
  document.querySelectorAll('#modalCountPills .mcount-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.draftCount = Number(btn.dataset.count);
      Audio.glassClink(1.2);
      renderWelcomeModal();
    });
  });
  el.btnSavePlayers.addEventListener('click', () => {
    Audio.wake();
    Audio.stageEscalate();
    Store.saveSetup(app.draftCount, app.draftSlots);
    app.playerCount = Store.getPlayerCount();
    el.welcomeModal.classList.add('hidden');
    syncHubUI();
    const roster = Store.getMatchRoster(app.playerCount);
    showToast(`Welcome, ${roster.map((p) => p.name).join(' • ')}!`);
  });

  // Hall of Fame Modal
  el.btnOpenLeaderboard.addEventListener('click', () => {
    Audio.glassClink(1.2);
    renderLeaderboard();
    el.leaderboardModal.classList.remove('hidden');
  });
  el.btnCloseLeaderboard.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  el.btnLbDone.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  document.querySelectorAll('.lb-tab').forEach((t) => {
    t.addEventListener('click', () => { app.lbTab = t.dataset.tab; Audio.glassClink(1.15); renderLeaderboard(); });
  });
  el.btnResetStats.addEventListener('click', () => {
    Store.clearAllStats();
    renderLeaderboard();
    syncHubUI();
    showToast('Local stats & records cleared.');
  });

  // Party Cup Modal
  el.btnOpenCup.addEventListener('click', () => {
    Audio.glassClink(1.2);
    app.cupDraftCount = app.playerCount;
    shuffleCupLineup();
    el.cupModal.classList.remove('hidden');
  });
  el.btnCloseCup.addEventListener('click', () => el.cupModal.classList.add('hidden'));
  document.querySelectorAll('.cup-len-btn').forEach((b) => {
    b.addEventListener('click', () => { app.cupDraftLen = Number(b.dataset.len); Audio.glassClink(1.15); shuffleCupLineup(); });
  });
  document.querySelectorAll('#cupCountPills .cup-mode-btn').forEach((b) => {
    b.addEventListener('click', () => { app.cupDraftCount = Number(b.dataset.count); Audio.glassClink(1.15); shuffleCupLineup(); });
  });
  el.btnShuffleCup.addEventListener('click', () => { Audio.glassClink(1.25); shuffleCupLineup(); });
  el.btnLaunchCup.addEventListener('click', () => {
    Audio.stageEscalate();
    app.playerCount = Store.setPlayerCount(app.cupDraftCount);
    const fullRoster = Store.getMatchRoster(app.cupDraftCount);
    app.cup = {
      lineup: [...app.cupDraftLineup],
      idx: 0,
      fullRoster,
      points: fullRoster.map(() => 0),
      playerCount: app.cupDraftCount
    };
    el.cupModal.classList.add('hidden');
    startSelectedGame(app.cup.lineup[0], { fromCup: true });
  });

  // Victory Podium CTAs
  el.btnRematch.addEventListener('click', () => {
    Audio.glassClink(1.3);
    if (app.bracket && app.bracket.matchIdx < app.bracket.pairs.length) {
      startSelectedGame(app.bracket.gameId, { fromCup: !!app.cup, keepBracket: true });
    } else if (app.cup && app.cup.idx < app.cup.lineup.length) {
      startSelectedGame(app.cup.lineup[app.cup.idx], { fromCup: true });
    } else if (app.cup && app.cup.idx >= app.cup.lineup.length) {
      el.victoryBackdrop.classList.add('hidden');
      shuffleCupLineup();
      el.cupModal.classList.remove('hidden');
    } else {
      startSelectedGame(app.selectedGameId);
    }
  });

  el.btnNextRandom.addEventListener('click', () => {
    Audio.glassClink(1.3);
    const others = GAMES.filter((g) => g.id !== app.selectedGameId);
    const pick = others[Math.floor(Math.random() * others.length)];
    startSelectedGame(pick.id);
  });

  el.btnAllGames.addEventListener('click', () => {
    Audio.glassClink(1.15);
    openHomeHub();
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === ' ' && app.introFinishFn) {
      e.preventDefault();
      app.introFinishFn();
      return;
    }
    if (e.key === 'Escape') {
      if (!el.helpModal.classList.contains('hidden')) {
        el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false);
      } else if (!el.leaderboardModal.classList.contains('hidden')) {
        el.leaderboardModal.classList.add('hidden');
      } else if (!el.cupModal.classList.contains('hidden')) {
        el.cupModal.classList.add('hidden');
      } else if (!app.hubOpen) {
        openHomeHub();
      }
    } else if (!app.hubOpen && e.key.toLowerCase() === 'r' && el.victoryBackdrop.classList.contains('hidden')) {
      startSelectedGame(app.selectedGameId, { fromCup: !!app.cup, keepBracket: !!app.bracket });
    } else if (e.key.toLowerCase() === 'm') {
      toggleMusic();
    }
  });

  // Bootstrap frame loop
  function bootstrap() {
    canvasEngine.resize(false);
    syncHubUI();
    openHomeHub();

    if (!Store.isOnboarded()) {
      openWelcomeModal(false);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => canvasEngine.resize(true));
      ro.observe(document.documentElement);
    }
    window.addEventListener('resize', () => canvasEngine.resize(true));
    window.addEventListener('orientationchange', () => setTimeout(() => canvasEngine.resize(true), 60));

    let prev = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      canvasEngine.step(dt);
      canvasEngine.render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
