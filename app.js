/* =====================================================================
 * WHYNT ATELIER (games.whynt.co) — SINGLE PLAYER & MULTI-ROOM COORDINATOR
 * Separate Single Player (Glass 2048 + 5 AI Games) & Multiplayer (Multi-Room
 * Password Lobbies + Live Chat + 2P–4P Local Couch Play).
 * ===================================================================== */
(function () {
  'use strict';

  const Store = window.WhyntStore;
  const Audio = window.WhyntAudio;
  const Art = window.WhyntArt;

  const DIFF_ORDER = ['chill', 'balanced', 'sharp'];
  const DIFF_LABELS = { chill: 'Chill', balanced: 'Balanced', sharp: 'Sharp' };
  const VIBE_LABELS = { relax: 'Chill', balanced: 'Balanced', pro: 'Sharp' };
  const VIBE_TO_DIFF = { relax: 'chill', balanced: 'balanced', pro: 'sharp' };

  function crestHtml(avatarId, color, size = 16, extraClass = '') {
    return `<span class="crest-svg ${extraClass}" style="--slot-color:${color};width:${size}px;height:${size}px;">${Art.getEmblemSvg(avatarId)}</span>`;
  }

  /* =====================================================================
   * 1. SEPARATED SINGLE PLAYER & MULTIPLAYER ROSTER
   * ===================================================================== */
  const GAMES = [
    {
      id: 'tile2048',
      edition: 'S1',
      modes: ['solo'],
      soloOnly: true,
      name: 'Glass 2048',
      sub: 'No timer · Merge tiles',
      tag: 'Tactile 4×4 enamel tile puzzle with elastic merge cascades, unlimited undo, and swipe or arrow controls.',
      engine: 'board',
      mpLabel: 'SOLO',
      controls1P: 'Swipe anywhere or use Arrow / WASD keys · Z to Undo · No timer',
      controls2P: 'Swipe anywhere or use Arrow / WASD keys · No timer',
      controls4P: 'Solo Puzzle Edition',
      guide: 'Slide the 4×4 grid in any direction to merge matching enamel tiles (2 → 4 → 8 → ... → 2048). Reach 2048 or chase your highest score with unlimited Undo and zero timer.'
    },
    {
      id: 'connect4',
      edition: '01',
      modes: ['solo', 'multi'],
      name: 'Connect 4',
      sub: 'No timer · Board upgrades',
      tag: 'Relaxed no-timer strategy with falling enamel physics, hover preview, 1P undo, and mid-game upgrades.',
      engine: 'board',
      mpLabel: '2–4P',
      controls1P: 'Hover to preview landing slot · Tap column or press 1–7 · No timer · Undo ready',
      controls2P: 'Hover to preview landing slot · Tap column or press 1–7 · No timer',
      controls4P: '9×7 Party Grid · Take turns dropping discs · No timer',
      guide: 'Drop sculpted discs to link 4 in a row with zero turn-timer stress. Spend 1-use Mid-Game Upgrades to widen the board (+1 col), zap a top disc, or drop twice in one turn.'
    },
    {
      id: 'pong',
      edition: '02',
      modes: ['solo', 'multi'],
      name: 'Glass Pong',
      sub: 'Snappy pace · Wide/Shrink',
      tag: 'Crisp opening serve, fair rally speed cap, bottom-first perspective, and floating paddle upgrades.',
      engine: 'canvas',
      mpLabel: '2–4P',
      controls1P: 'You are at the BOTTOM · Drag anywhere or use A/D / ←/→',
      controls2P: 'P1 (Bottom): A/D or Drag · P2 (Top): Arrows or Drag',
      controls4P: 'Bot: A/D · Top: ←/→ · Left: I/K · Right: 8/5 · Touch Walls',
      guide: 'Deflect the ceramic orb past rivals and grab mid-arena diamond upgrades (WIDE board, SHRINK foe, SHIELD barrier, CURVE shot). Online & Solo always place you at the bottom of your screen.'
    },
    {
      id: 'tug',
      edition: '03',
      modes: ['solo', 'multi'],
      name: 'Core Tug',
      sub: 'Rhythm ring · Combo surges',
      tag: 'Time your hits to the contracting resonance ring for 2.6× surges, combo chains, and orbiting power chips.',
      engine: 'canvas',
      mpLabel: '2–4P',
      controls1P: 'You are at the BOTTOM · Tap anywhere or press Space on jade ring',
      controls2P: 'P1 (Bottom): Tap or Q/Space · P2 (Top): Tap or P/↑',
      controls4P: 'Tap Corner or Keys: P1 [Q] · P2 [P] · P3 [Z] · P4 [M]',
      guide: 'Watch the brass ring contract onto the core. Tap when it turns jade to trigger a PERFECT 2.6× SURGE, build your combo streak, refill stamina, and claim orbiting Power Chips.'
    },
    {
      id: 'reversi',
      edition: '04',
      modes: ['solo', 'multi'],
      name: 'Glass Flip',
      sub: 'No timer · Domino flips',
      tag: 'Timeless 8×8 Reversi with cascading domino flips, move-count reticles, and zero turn-clock stress.',
      engine: 'board',
      mpLabel: '2P',
      controls1P: 'Tap any highlighted reticle (+N shows flips) · No timer · Undo ready',
      controls2P: 'Tap any highlighted reticle (+N shows how many discs flip) · No timer',
      controls4P: '2-Player Duel · Sandwich rival discs to flip them to your color',
      guide: 'Place a disc to trap one or more opponent discs in a straight or diagonal line. Every trapped disc flips in a domino cascade to your color. Most discs at the end wins.'
    },
    {
      id: 'boxes',
      edition: '05',
      modes: ['solo', 'multi'],
      name: 'Neon Boxes',
      sub: 'No timer · Chain combos',
      tag: 'Connect brass pins to claim enamel tiles and trigger extra-turn chain combos. Pure lounge play for 1–4P.',
      engine: 'board',
      mpLabel: '2–4P',
      controls1P: 'Tap any edge between two pins · Close a box for a bonus turn · Undo ready',
      controls2P: 'Tap any edge between two pins to draw a bar · No timer',
      controls4P: '5×5 Lounge Grid · Close a box to earn an extra turn and chain combos',
      guide: 'Take turns illuminating bars between brass pins. Completing the 4th side of any box claims it with your crest and grants an immediate bonus turn.'
    }
  ];

  const MULTI_GAMES = GAMES.filter((g) => g.modes.includes('multi'));
  function getGame(id) { return GAMES.find((g) => g.id === id) || GAMES[0]; }
  function getGamesForMode(mode) { return GAMES.filter((g) => g.modes.includes(mode === 'multi' ? 'multi' : 'solo')); }

  /* =====================================================================
   * 2. DOM REFERENCES & APP STATE
   * ===================================================================== */
  const el = {
    canvas: document.getElementById('gameCanvas'),
    boardArena: document.getElementById('boardArena'),
    homeHub: document.getElementById('homeHub'),
    heroStage: document.getElementById('heroStage'),
    reelCanvas: document.getElementById('reelCanvas'),
    heroEditionLine: document.getElementById('heroEditionLine'),
    heroHeadline: document.getElementById('heroHeadline'),
    heroSub: document.getElementById('heroSub'),
    heroReelDots: document.getElementById('heroReelDots'),
    heroStatsBar: document.getElementById('heroStatsBar'),
    statTotalPlayed: document.getElementById('statTotalPlayed'),
    statWinsLabel: document.getElementById('statWinsLabel'),
    statPlayerWins: document.getElementById('statPlayerWins'),
    statWinRate: document.getElementById('statWinRate'),
    statBestStreak: document.getElementById('statBestStreak'),
    statPlayerRank: document.getElementById('statPlayerRank'),
    btnPlayFeatured: document.getElementById('btnPlayFeatured'),
    lblPlayFeatured: document.getElementById('lblPlayFeatured'),
    btnHeroOnline: document.getElementById('btnHeroOnline'),
    btnOpenCup: document.getElementById('btnOpenCup'),
    rivalrySummary: document.getElementById('rivalrySummary'),
    hubGrid: document.getElementById('hubGrid'),

    hubModeTabs: document.getElementById('hubModeTabs'),
    soloControlsBar: document.getElementById('soloControlsBar'),
    multiControlsBar: document.getElementById('multiControlsBar'),
    multiRoomStrip: document.getElementById('multiRoomStrip'),
    hubQuickJoinForm: document.getElementById('hubQuickJoinForm'),
    inputHubQuickRoom: document.getElementById('inputHubQuickRoom'),
    btnStripCreateRoom: document.getElementById('btnStripCreateRoom'),
    btnEditLocalSquad: document.getElementById('btnEditLocalSquad'),

    btnPlayerChip: document.getElementById('btnPlayerChip'),
    sessionDot: document.getElementById('sessionDot'),
    lblSessionText: document.getElementById('lblSessionText'),
    hubSkillWrap: document.getElementById('hubSkillWrap'),
    lblSkillPrefix: document.getElementById('lblSkillPrefix'),
    btnOpenLeaderboard: document.getElementById('btnOpenLeaderboard'),
    btnHubMusic: document.getElementById('btnHubMusic'),

    arenaHud: document.getElementById('arenaHud'),
    hudPlayersStrip: document.getElementById('hudPlayersStrip'),
    hudGameTitle: document.getElementById('hudGameTitle'),
    hudRoundBadge: document.getElementById('hudRoundBadge'),
    hudTimerBadge: document.getElementById('hudTimerBadge'),
    hudStageBadge: document.getElementById('hudStageBadge'),
    hudCupBadge: document.getElementById('hudCupBadge'),
    dramaBanner: document.getElementById('dramaBanner'),

    bezelRail: document.getElementById('bezelRail'),
    btnBezelHome: document.getElementById('btnBezelHome'),
    btnBezelRestart: document.getElementById('btnBezelRestart'),
    btnBezelMusic: document.getElementById('btnBezelMusic'),
    btnBezelHelp: document.getElementById('btnBezelHelp'),

    introOverlay: document.getElementById('introOverlay'),
    introKicker: document.getElementById('introKicker'),
    introRoster: document.getElementById('introRoster'),
    introGameName: document.getElementById('introGameName'),
    introCountdown: document.getElementById('introCountdown'),
    introTip: document.getElementById('introTip'),
    btnSkipIntro: document.getElementById('btnSkipIntro'),

    // Onboarding Welcome Modal
    welcomeModal: document.getElementById('welcomeModal'),
    btnCloseWelcome: document.getElementById('btnCloseWelcome'),
    btnWelcomeCrestPreview: document.getElementById('btnWelcomeCrestPreview'),
    inputWelcomeName: document.getElementById('inputWelcomeName'),
    welcomeAvatarPicker: document.getElementById('welcomeAvatarPicker'),
    btnChooseSolo: document.getElementById('btnChooseSolo'),
    btnChooseMulti: document.getElementById('btnChooseMulti'),
    btnChooseJoin: document.getElementById('btnChooseJoin'),
    welcomeJoinDrawer: document.getElementById('welcomeJoinDrawer'),
    inputWelcomeRoomCode: document.getElementById('inputWelcomeRoomCode'),
    inputWelcomeRoomPin: document.getElementById('inputWelcomeRoomPin'),
    btnWelcomeJoinGo: document.getElementById('btnWelcomeJoinGo'),

    // Local 2P-4P Squad Editor Modal
    squadModal: document.getElementById('squadModal'),
    btnCloseSquad: document.getElementById('btnCloseSquad'),
    playerSetupGrid: document.getElementById('playerSetupGrid'),
    savedRosterWrap: document.getElementById('savedRosterWrap'),
    savedRosterList: document.getElementById('savedRosterList'),
    btnSavePlayers: document.getElementById('btnSavePlayers'),

    leaderboardModal: document.getElementById('leaderboardModal'),
    lbSummaryGrid: document.getElementById('lbSummaryGrid'),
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

    btnOpenOnline: document.getElementById('btnOpenOnline'),
    onlineDot: document.getElementById('onlineDot'),
    lblOnlineStatus: document.getElementById('lblOnlineStatus'),
    liveRoomBar: document.getElementById('liveRoomBar'),
    barRoomCode: document.getElementById('barRoomCode'),
    barRoomVibe: document.getElementById('barRoomVibe'),
    barRoomPlayers: document.getElementById('barRoomPlayers'),
    btnBarCopyLink: document.getElementById('btnBarCopyLink'),
    btnBarChat: document.getElementById('btnBarChat'),
    btnBarLounge: document.getElementById('btnBarLounge'),

    onlineModal: document.getElementById('onlineModal'),
    btnCloseOnline: document.getElementById('btnCloseOnline'),
    onlineEntryView: document.getElementById('onlineEntryView'),
    btnOnlineCycleCrest: document.getElementById('btnOnlineCycleCrest'),
    inputOnlineName: document.getElementById('inputOnlineName'),
    inputHostRoomCode: document.getElementById('inputHostRoomCode'),
    inputHostRoomPin: document.getElementById('inputHostRoomPin'),
    createVibePills: document.getElementById('createVibePills'),
    recentRoomsWrap: document.getElementById('recentRoomsWrap'),
    recentRoomsList: document.getElementById('recentRoomsList'),
    onlinePinPrompt: document.getElementById('onlinePinPrompt'),
    inputUnlockPin: document.getElementById('inputUnlockPin'),
    btnUnlockRoom: document.getElementById('btnUnlockRoom'),
    onlineStatusBox: document.getElementById('onlineStatusBox'),
    onlineLobbyView: document.getElementById('onlineLobbyView'),
    btnCreateRoom: document.getElementById('btnCreateRoom'),
    inputRoomCode: document.getElementById('inputRoomCode'),
    inputJoinPin: document.getElementById('inputJoinPin'),
    btnJoinRoom: document.getElementById('btnJoinRoom'),
    lblRoomCode: document.getElementById('lblRoomCode'),
    lblRoomVibe: document.getElementById('lblRoomVibe'),
    lblRoomLocked: document.getElementById('lblRoomLocked'),
    btnCopyRoomCode: document.getElementById('btnCopyRoomCode'),
    btnShareInvite: document.getElementById('btnShareInvite'),
    btnCopyInviteLink: document.getElementById('btnCopyInviteLink'),
    lblRoomCount: document.getElementById('lblRoomCount'),
    btnToggleReady: document.getElementById('btnToggleReady'),
    lblRoomPing: document.getElementById('lblRoomPing'),
    onlineRosterList: document.getElementById('onlineRosterList'),
    lblLoungeGamesTitle: document.getElementById('lblLoungeGamesTitle'),
    loungeQuickGames: document.getElementById('loungeQuickGames'),
    btnLoungeChat: document.getElementById('btnLoungeChat'),
    lblRoomHint: document.getElementById('lblRoomHint'),
    btnLeaveRoom: document.getElementById('btnLeaveRoom'),
    btnRoomPickGame: document.getElementById('btnRoomPickGame'),

    chatDock: document.getElementById('chatDock'),
    chatPanel: document.getElementById('chatPanel'),
    chatRoomLabel: document.getElementById('chatRoomLabel'),
    btnCloseChat: document.getElementById('btnCloseChat'),
    chatMessages: document.getElementById('chatMessages'),
    chatQuickBar: document.getElementById('chatQuickBar'),
    chatForm: document.getElementById('chatForm'),
    chatInput: document.getElementById('chatInput'),
    btnChatToggle: document.getElementById('btnChatToggle'),
    chatUnreadBadge: document.getElementById('chatUnreadBadge'),

    toastRack: document.getElementById('toastRack')
  };

  const app = {
    hubOpen: true,
    hubMode: Store.getHubMode(), // 'solo' | 'multi'
    selectedGameId: Store.getHubMode() === 'solo' ? 'tile2048' : 'connect4',
    diffMode: Store.getDiffMode(),
    createVibe: 'relax',
    localMultiCount: Math.max(2, Math.min(4, Store.getPlayerCount() >= 2 ? Store.getPlayerCount() : 2)),
    activeRoster: [],
    activeScores: [],
    lbTab: 'players',
    introTimer: null,
    introFinishFn: null,
    dramaTimer: null,

    welcomeAvatar: Store.getSlotConfig()[0].avatar,
    draftCount: Math.max(2, Store.getPlayerCount()),
    draftSlots: Store.getSlotConfig(),
    focusedSlotIdx: 0,

    cupDraftLen: 3,
    cupDraftCount: Math.max(2, Store.getPlayerCount()),
    cupDraftLineup: [],
    cup: null,

    pendingRoomCode: '',
    chatOpen: false,
    chatUnread: 0,
    chatLog: [],
    lastNetSyncTs: 0
  };

  /* =====================================================================
   * 3. TOASTS, DRAMA CALLOUT & CONFETTI
   * ===================================================================== */
  function showToast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    el.toastRack.appendChild(item);
    setTimeout(() => item.remove(), 2500);
  }

  function showDramaBanner(msg) {
    if (app.dramaTimer) clearTimeout(app.dramaTimer);
    el.dramaBanner.textContent = msg;
    el.dramaBanner.classList.remove('hidden');
    app.dramaTimer = setTimeout(() => el.dramaBanner.classList.add('hidden'), 1800);
  }

  let confettiAnim = null;
  function launchConfetti(primaryColor = '#EA5833') {
    const c = el.confettiCanvas;
    const cctx = c.getContext('2d');
    const w = window.innerWidth, h = window.innerHeight;
    c.width = w; c.height = h;
    const palette = [primaryColor, '#F3EFE6', '#DEA23A', '#5294D8', '#44A87D'];
    const pieces = Array.from({ length: 85 }, () => ({
      x: w * (0.22 + Math.random() * 0.56),
      y: h * 0.44,
      vx: (Math.random() - 0.5) * 480,
      vy: -200 - Math.random() * 420,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 11,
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
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 650 * dt; p.vx *= 0.99;
        p.rot += p.vrot * dt; p.life -= dt * 0.44;
        if (p.life > 0 && p.y < h + 30) {
          alive++;
          cctx.save();
          cctx.globalAlpha = Math.min(1, p.life * 1.4);
          cctx.translate(p.x, p.y); cctx.rotate(p.rot);
          cctx.fillStyle = p.color;
          cctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
          cctx.restore();
        }
      }
      if (alive > 0 && !el.victoryBackdrop.classList.contains('hidden')) confettiAnim = requestAnimationFrame(tick);
      else cctx.clearRect(0, 0, w, h);
    }
    confettiAnim = requestAnimationFrame(tick);
  }

  /* =====================================================================
   * 4. ENGINES (ONLINE MULTI-ROOM + MOTION STAGE + CANVAS + BOARD)
   * ===================================================================== */
  const online = window.createWhyntOnline({
    onToast: showToast,
    onStateChange: renderOnlineUI,
    onHostDisconnected: () => {
      app.chatLog = [];
      renderChatMessages();
      if (!app.hubOpen) openHomeHub();
      syncHubUI();
    },
    onPeerLeft: () => syncHubUI(),
    onMessage: handleNetMessage
  });

  function getLocalOnlineProfile() {
    const slots = Store.getSlotConfig();
    return { name: slots[0].name, avatar: slots[0].avatar };
  }

  function appendChatMessage({ slot, name, avatar, color, text }) {
    app.chatLog.push({ slot, name, avatar, color, text });
    if (app.chatLog.length > 60) app.chatLog.shift();
    renderChatMessages();
    if (!app.chatOpen) {
      app.chatUnread++;
      el.chatUnreadBadge.textContent = String(app.chatUnread);
      el.chatUnreadBadge.classList.remove('hidden');
      showToast(`${name}: ${text}`);
      Audio.glassClink(1.4);
    } else {
      Audio.glassClink(1.2);
    }
  }

  function renderChatMessages() {
    el.chatMessages.innerHTML = '';
    if (!app.chatLog.length) {
      const empty = document.createElement('div');
      empty.className = 'chat-empty';
      empty.textContent = 'Say hello to your room.';
      el.chatMessages.appendChild(empty);
      return;
    }
    app.chatLog.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'chat-msg';
      row.style.setProperty('--slot-color', m.color || '#EA5833');
      const head = document.createElement('div');
      head.className = 'chat-msg-head';
      head.innerHTML = `${crestHtml(m.avatar, m.color || '#EA5833', 13)} <span></span>`;
      head.querySelector('span').textContent = m.name;
      const body = document.createElement('div');
      body.className = 'chat-msg-text';
      body.textContent = m.text;
      row.appendChild(head);
      row.appendChild(body);
      el.chatMessages.appendChild(row);
    });
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  }

  function sendRoomChat(rawText) {
    const text = String(rawText || '').trim().slice(0, 120);
    if (!text || !online.isOnline()) return;
    if (online.isHost()) {
      const info = online.getInfo();
      const me = info.roster[0] || { slot: 0, ...getLocalOnlineProfile(), color: '#EA5833' };
      const msg = { t: 'chat', slot: 0, name: me.name, avatar: me.avatar, color: me.color, text };
      online.broadcast(msg);
      appendChatMessage(msg);
    } else {
      online.sendToHost({ t: 'chatReq', text });
    }
  }

  function handleNetMessage(msg, fromSlot) {
    if (!msg || !msg.t) return;

    if (msg.t === 'chatReq' && online.isHost()) {
      const info = online.getInfo();
      const sender = info.roster.find((p) => p.slot === fromSlot) || { slot: fromSlot, name: `P${fromSlot + 1}`, avatar: 'fox', color: Store.PLAYER_SLOTS[fromSlot % 4].color };
      const out = { t: 'chat', slot: sender.slot, name: sender.name, avatar: sender.avatar, color: sender.color, text: String(msg.text || '').trim().slice(0, 120) };
      if (!out.text) return;
      online.broadcast(out);
      appendChatMessage(out);
      return;
    }
    if (msg.t === 'chat') { appendChatMessage(msg); return; }

    if (online.isHost()) {
      if (msg.t === 'in') canvasEngine.applyRemoteInput(fromSlot, msg.p);
      else if (msg.t === 'boardIn') boardEngine.applyRemoteBoardInput(fromSlot, msg.p);
      else if (msg.t === 'reqBoardSync') boardEngine.pushSync();
      return;
    }

    if (online.isGuest()) {
      if (msg.t === 'startGame') startGuestOnlineMatch(msg);
      else if (msg.t === 'snap') canvasEngine.applyNetSnapshot(msg.s);
      else if (msg.t === 'boardSnap') boardEngine.applyNetBoardState(msg.s);
      else if (msg.t === 'score') handleScoreUpdate(msg.p);
      else if (msg.t === 'timer') handleTimerUpdate(msg.p);
      else if (msg.t === 'drama') showDramaBanner(msg.text);
      else if (msg.t === 'matchEnd') handleMatchEnd(msg.p, true);
      else if (msg.t === 'hub') {
        if (!app.hubOpen) showToast('Host returned to the Lounge.');
        openHomeHub(true);
      }
    }
  }

  function renderOnlineIdentityStrip() {
    const prof = getLocalOnlineProfile();
    el.btnOnlineCycleCrest.innerHTML = crestHtml(prof.avatar, '#EA5833', 22);
    if (document.activeElement !== el.inputOnlineName) el.inputOnlineName.value = prof.name;

    const recent = Store.getRecentRooms();
    if (recent.length > 0 && el.recentRoomsWrap && el.recentRoomsList) {
      el.recentRoomsWrap.classList.remove('hidden');
      el.recentRoomsList.innerHTML = recent.map((r) => `
        <button class="roster-pill recent-room-pill" data-rcode="${r.code}" type="button">
          <span class="recent-room-code">${r.code}</span>
          <span class="recent-room-role">${r.role === 'host' ? 'Hosted' : 'Joined'}</span>
        </button>
      `).join('');
      el.recentRoomsList.querySelectorAll('.recent-room-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          el.inputRoomCode.value = btn.dataset.rcode;
          Audio.glassClink(1.2);
          el.inputRoomCode.focus();
        });
      });
    } else if (el.recentRoomsWrap) {
      el.recentRoomsWrap.classList.add('hidden');
    }
  }

  function saveInlineOnlineProfile() {
    const cleaned = String(el.inputOnlineName.value || '').trim().slice(0, 14).toUpperCase();
    if (cleaned) {
      const slots = Store.getSlotConfig();
      Store.saveIdentity(cleaned, slots[0].avatar);
      syncHubUI();
    }
    return getLocalOnlineProfile();
  }

  function renderOnlineUI(info) {
    const isConn = info.online;
    const isNeedPin = info.status === 'needPin';
    const vibeLabel = VIBE_LABELS[info.vibe] || 'Chill';

    if (isConn && app.hubMode !== 'multi') {
      app.hubMode = Store.setHubMode('multi');
      motionReel.setModeFilter('multi');
    }

    el.onlineDot.classList.toggle('live', isConn);
    el.btnOpenOnline.classList.toggle('connected', isConn);
    el.lblOnlineStatus.textContent = isConn
      ? `Room ${info.roomCode}`
      : (info.status === 'connecting' ? 'Connecting...' : 'Rooms');

    el.liveRoomBar.classList.toggle('hidden', !isConn);
    if (isConn) {
      el.barRoomCode.textContent = `ROOM ${info.roomCode}`;
      el.barRoomVibe.textContent = info.locked ? `${vibeLabel} · LOCKED` : vibeLabel;
      el.barRoomPlayers.textContent = `${info.roster.map((p) => p.name).join(', ')} (${info.roster.length}/4)`;
    }

    el.chatDock.classList.toggle('hidden', !isConn);
    if (isConn) {
      el.chatRoomLabel.textContent = `Room ${info.roomCode} Chat`;
    } else {
      app.chatOpen = false;
      app.chatUnread = 0;
      el.chatPanel.classList.add('hidden');
      el.chatUnreadBadge.classList.add('hidden');
    }

    el.onlineEntryView.classList.toggle('hidden', isConn || isNeedPin);
    el.onlineLobbyView.classList.toggle('hidden', !isConn);
    if (el.onlinePinPrompt) el.onlinePinPrompt.classList.toggle('hidden', !isNeedPin);
    if (isNeedPin && el.inputUnlockPin) setTimeout(() => el.inputUnlockPin.focus(), 40);
    if (!isConn && !isNeedPin) renderOnlineIdentityStrip();

    if (info.status === 'connecting') {
      el.onlineStatusBox.classList.remove('hidden', 'is-error');
      el.onlineStatusBox.textContent = info.role === 'host'
        ? `Opening room ${info.roomCode}...`
        : `Connecting to room ${info.roomCode}...`;
    } else if ((info.status === 'error' || isNeedPin) && info.errorMsg) {
      el.onlineStatusBox.classList.remove('hidden');
      el.onlineStatusBox.classList.toggle('is-error', info.status === 'error');
      el.onlineStatusBox.textContent = info.errorMsg;
    } else {
      el.onlineStatusBox.classList.add('hidden');
    }

    if (isConn) {
      el.lblRoomVibe.textContent = vibeLabel;
      if (el.lblRoomLocked) el.lblRoomLocked.classList.toggle('hidden', !info.locked);
      const codeStr = String(info.roomCode || '');
      if (codeStr.length <= 6) {
        el.lblRoomCode.innerHTML = codeStr.split('').map((ch) => `<span class="code-tile">${ch}</span>`).join('');
      } else {
        el.lblRoomCode.innerHTML = `<span class="code-word-badge">${codeStr}</span>`;
      }
      el.lblRoomCount.textContent = `Lounge Seats (${info.roster.length}/4)`;
      el.lblRoomPing.textContent = info.role === 'host' ? 'HOST' : `${info.pingMs || '--'} ms`;

      const me = info.roster.find((p) => p.slot === info.localSlot);
      const amReady = !!(me && me.ready);
      el.btnToggleReady.classList.toggle('is-ready', amReady);
      el.btnToggleReady.textContent = amReady ? 'Ready ✓' : "I'm Ready";

      let seatsHtml = '';
      for (let s = 0; s < 4; s++) {
        const p = info.roster[s];
        if (p) {
          const roleTag = p.isHost ? 'HOST' : (p.slot === info.localSlot ? 'YOU' : `P${p.slot + 1}`);
          const readyTag = p.ready ? '<span class="seat-ready-tag">READY</span>' : '<span class="seat-role-tag">CHILLING</span>';
          seatsHtml += `
            <div class="seat-row">
              <div class="seat-left">${crestHtml(p.avatar, p.color, 18)}<span>${p.name}</span></div>
              <div class="seat-badges">${readyTag}<span class="seat-role-tag">${roleTag}</span></div>
            </div>
          `;
        } else {
          seatsHtml += `
            <div class="seat-row seat-empty">
              <div class="seat-left"><span class="seat-role-tag">Seat ${s + 1} · Open</span></div>
              <span class="seat-role-tag">Invite</span>
            </div>
          `;
        }
      }
      el.onlineRosterList.innerHTML = seatsHtml;

      const isHost = info.role === 'host';
      el.lblLoungeGamesTitle.textContent = isHost ? 'Quick Play Together' : 'Suggest a Game (Sends to Chat)';
      el.loungeQuickGames.innerHTML = MULTI_GAMES.map((g) => `
        <button class="lounge-game-chip" data-loungegame="${g.id}" type="button">
          <span class="lounge-game-name">${g.name}</span>
          <span class="lounge-game-tag">${g.mpLabel}</span>
        </button>
      `).join('');
      el.loungeQuickGames.querySelectorAll('[data-loungegame]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = getGame(btn.dataset.loungegame);
          if (isHost) { Audio.stageEscalate(); startSelectedGame(g.id); }
          else { sendRoomChat(`Want to play ${g.name}?`); showToast(`Suggested ${g.name} in Chat!`); }
        });
      });

      el.btnRoomPickGame.classList.toggle('hidden', !isHost);
      el.lblRoomHint.textContent = isHost
        ? (info.roster.length < 2
          ? `Share the invite link or tell friends password "${info.roomCode}" — they join Seat 2 immediately.`
          : `${info.roster.length} players ready. Tap any multiplayer game above to start together.`)
        : 'You are connected. Toggle Ready, chat, or tap any game above to suggest it to the Host.';
      renderChatMessages();
    }

    if (app.hubOpen) syncHubUI();
  }

  const motionReel = window.createWhyntMotionReel(el.reelCanvas, (reel) => {
    if (el.heroEditionLine && reel.edition) el.heroEditionLine.textContent = reel.edition;
    el.heroHeadline.textContent = reel.headline;
    el.heroSub.textContent = reel.sub;
    el.lblPlayFeatured.textContent = `Play ${getGame(reel.gameId).name}`;
    el.hubGrid.querySelectorAll('.game-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.id === reel.gameId);
    });
    if (el.heroReelDots) {
      el.heroReelDots.querySelectorAll('.reel-dot').forEach((dot) => {
        dot.classList.toggle('active', dot.dataset.id === reel.gameId);
      });
    }
  });

  const canvasEngine = window.createWhyntCanvasEngine(el.canvas, {
    onScoreUpdate: (payload) => {
      handleScoreUpdate(payload);
      if (online.isHost()) online.broadcast({ t: 'score', p: payload });
    },
    onTimerUpdate: handleTimerUpdate,
    onDrama: (text) => {
      showDramaBanner(text);
      if (online.isHost()) online.broadcast({ t: 'drama', text });
    },
    onNetInput: (p) => { if (online.isGuest()) online.sendToHost({ t: 'in', p }); },
    onMatchEnd: (payload) => {
      if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload });
      handleMatchEnd(payload);
    }
  });

  const boardEngine = window.createWhyntBoardEngine(el.boardArena, {
    onScoreUpdate: (payload) => {
      handleScoreUpdate(payload);
      if (online.isHost()) online.broadcast({ t: 'score', p: payload });
    },
    onTimerUpdate: (payload) => {
      handleTimerUpdate(payload);
      if (online.isHost()) online.broadcast({ t: 'timer', p: payload });
    },
    onDrama: (text) => {
      showDramaBanner(text);
      if (online.isHost()) online.broadcast({ t: 'drama', text });
    },
    onBoardSync: (s) => { if (online.isHost()) online.broadcast({ t: 'boardSnap', s }); },
    onNetBoardInput: (p) => { if (online.isGuest()) online.sendToHost({ t: 'boardIn', p }); },
    onReqBoardSync: () => { if (online.isGuest()) online.sendToHost({ t: 'reqBoardSync' }); },
    onTurnChange: handleBoardTurnChange,
    onMatchEnd: (payload) => {
      if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload });
      handleMatchEnd(payload);
    }
  });

  Audio.bindIntensity(() => ({
    hubOpen: app.hubOpen,
    level: canvasEngine.state.active ? canvasEngine.getProgression().level : 0.22
  }));

  /* =====================================================================
   * 5. IN-GAME HUD & MATCH LAUNCHER
   * ===================================================================== */
  function syncHudStageBadge() {
    const game = getGame(app.selectedGameId);
    if (game.soloOnly) {
      el.hudStageBadge.textContent = 'SOLO';
      el.hudStageBadge.title = 'Solo Puzzle Edition';
      return;
    }
    const isSolo = !online.isOnline() && app.activeRoster.some((p) => p.isAi);
    const label = (DIFF_LABELS[app.diffMode] || 'Chill').toUpperCase();
    el.hudStageBadge.textContent = isSolo ? `AI · ${label}` : label;
    el.hudStageBadge.title = isSolo ? 'Click to change AI skill (Chill / Balanced / Sharp)' : 'Click to change game pace';
  }

  function buildArenaHud(game, roster) {
    el.hudGameTitle.textContent = game.name;
    el.hudRoundBadge.textContent = game.soloOnly ? 'RUN' : 'R1';
    el.hudTimerBadge.textContent = game.engine === 'board' ? 'NO TIMER' : '--:--';
    el.hudTimerBadge.className = 'hud-timer-badge';
    syncHudStageBadge();

    if (app.cup) {
      el.hudCupBadge.textContent = `CUP ${app.cup.idx + 1}/${app.cup.lineup.length}`;
      el.hudCupBadge.classList.remove('hidden');
    } else {
      el.hudCupBadge.classList.add('hidden');
    }

    const isNet = online.isOnline();
    const isSolo = !isNet && (game.soloOnly || roster.some((p) => p.isAi));
    const mySlot = online.getLocalSlot();
    const keys = game.id === 'pong'
      ? (isSolo ? ['DRAG / KEYS', 'AI'] : ['A / D', '← / →', 'I / K', '8 / 5'])
      : (isSolo ? ['TAP / SPACE', 'AI'] : ['Q / SPACE', 'P / ↑', 'Z / I', 'M / 8']);
    const slotNames = ['Vermilion', 'Cerulean', 'Celadon', 'Brass'];
    el.hudPlayersStrip.innerHTML = roster.map((p, idx) => {
      const subText = game.soloOnly
        ? 'SCORE'
        : (isNet
          ? (p.slot === mySlot || idx === mySlot ? 'YOU · ONLINE' : 'ONLINE')
          : (p.isAi ? `AI · ${DIFF_LABELS[app.diffMode] || 'Chill'}` : (game.engine === 'board' ? slotNames[idx] : keys[idx])));
      return `
        <div class="hud-player" id="hudSlot_${idx}" style="--slot-color:${p.color}">
          <span class="hud-avatar crest-svg">${Art.getEmblemSvg(p.avatar)}</span>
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

  function handleTimerUpdate({ text, urgent, overdrive, round }) {
    if (round && !getGame(app.selectedGameId).soloOnly) el.hudRoundBadge.textContent = round;
    el.hudTimerBadge.textContent = text;
    el.hudTimerBadge.classList.toggle('timer-urgent', !!urgent);
    el.hudTimerBadge.classList.toggle('timer-overdrive', !!overdrive);
  }

  function handleScoreUpdate({ scores, scoredSlot, stageName }) {
    app.activeScores = [...scores];
    if (stageName) el.hudStageBadge.textContent = stageName;
    else syncHudStageBadge();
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
        setTimeout(() => card.classList.remove('score-pop'), 340);
      }
    });
  }

  function handleBoardTurnChange(turnIdx) {
    app.activeRoster.forEach((_, idx) => {
      const card = document.getElementById(`hudSlot_${idx}`);
      if (card) card.classList.toggle('turn-active', idx === turnIdx);
    });
  }

  function startGuestOnlineMatch(msg) {
    Audio.wake();
    const game = getGame(msg.gameId);
    app.selectedGameId = game.id;
    app.diffMode = msg.diffMode || 'chill';
    app.activeRoster = msg.roster || [];
    app.activeScores = app.activeRoster.map(() => 0);

    el.onlineModal.classList.add('hidden');
    app.hubOpen = false;
    motionReel.setRunning(false);
    el.homeHub.classList.add('hub-hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.dramaBanner.classList.add('hidden');
    el.arenaHud.classList.remove('hidden');
    el.bezelRail.classList.remove('hidden');

    canvasEngine.stop();
    boardEngine.stop();
    buildArenaHud(game, app.activeRoster);

    const mySlot = online.getLocalSlot();
    const idx = app.activeRoster.findIndex((p) => p.slot === mySlot);
    const effectiveSlot = idx >= 0 ? idx : mySlot;

    const launchGuest = () => {
      if (game.engine === 'canvas') {
        el.boardArena.classList.add('hidden');
        canvasEngine.initMatch({
          gameId: game.id, roster: app.activeRoster, aiEnabled: false,
          diffMode: app.diffMode, targetScore: msg.targetScore || 3,
          netMode: 'guest', localSlot: effectiveSlot
        });
      } else {
        canvasEngine.render();
        boardEngine.start({
          gameId: game.id, roster: app.activeRoster, aiEnabled: false,
          diffMode: app.diffMode, netMode: 'guest', localSlot: effectiveSlot
        });
      }
    };

    runKineticIntro(game, app.activeRoster, launchGuest);
  }

  function startSelectedGame(gameId, { fromCup = false } = {}) {
    Audio.wake();
    const game = getGame(gameId);

    if (online.isGuest() && !game.soloOnly) {
      showToast('Waiting for Host to start (tap a game in Lounge to suggest it!).');
      return;
    }

    const isHostOnline = online.isHost() && !game.soloOnly;
    if (isHostOnline) {
      const info = online.getInfo();
      if (info.roster.length < 2) {
        showToast(`Invite a friend to Room ${info.roomCode} first!`);
        el.onlineModal.classList.remove('hidden');
        return;
      }
    }

    app.selectedGameId = game.id;
    if (!fromCup) app.cup = null;

    let matchRoster;
    let aiEnabled = false;
    if (game.soloOnly) {
      matchRoster = [Store.getMatchRoster(1)[0]];
      aiEnabled = false;
    } else if (isHostOnline) {
      matchRoster = online.getInfo().roster;
      aiEnabled = false;
    } else if (app.cup) {
      matchRoster = app.cup.fullRoster;
      aiEnabled = app.cup.playerCount === 1;
    } else if (app.hubMode === 'solo') {
      matchRoster = Store.getMatchRoster(1);
      aiEnabled = true;
    } else {
      matchRoster = Store.getMatchRoster(app.localMultiCount);
      aiEnabled = false;
    }

    if (game.id === 'reversi' && matchRoster.length > 2) {
      matchRoster = matchRoster.slice(0, 2);
    }

    app.activeRoster = matchRoster;
    app.activeScores = matchRoster.map(() => 0);

    el.onlineModal.classList.add('hidden');
    app.hubOpen = false;
    motionReel.setRunning(false);
    el.homeHub.classList.add('hub-hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.dramaBanner.classList.add('hidden');
    el.arenaHud.classList.remove('hidden');
    el.bezelRail.classList.remove('hidden');

    canvasEngine.stop();
    boardEngine.stop();
    buildArenaHud(game, matchRoster);

    const targetScore = 3;
    if (isHostOnline) {
      online.broadcast({ t: 'startGame', gameId: game.id, roster: matchRoster, diffMode: app.diffMode, targetScore });
    }

    const launchActual = () => {
      if (game.engine === 'canvas') {
        el.boardArena.classList.add('hidden');
        canvasEngine.initMatch({
          gameId: game.id, roster: matchRoster, aiEnabled, diffMode: app.diffMode,
          targetScore, netMode: isHostOnline ? 'host' : 'local', localSlot: 0
        });
      } else {
        canvasEngine.render();
        boardEngine.start({
          gameId: game.id, roster: matchRoster, aiEnabled, diffMode: app.diffMode,
          netMode: isHostOnline ? 'host' : 'local', localSlot: 0
        });
      }
    };

    if (game.soloOnly) {
      launchActual();
      return;
    }
    runKineticIntro(game, matchRoster, launchActual);
  }

  function runKineticIntro(game, roster, onDone) {
    if (app.introTimer) clearTimeout(app.introTimer);
    app.introFinishFn = () => {
      if (app.introTimer) clearTimeout(app.introTimer);
      app.introTimer = null; app.introFinishFn = null;
      el.introOverlay.classList.add('hidden');
      onDone();
    };

    const isSolo = !online.isOnline() && roster.length === 2 && roster[1].isAi;
    const modeLabel = online.isOnline()
      ? `Room ${online.getInfo().roomCode} · ${roster.length}P Online`
      : (app.cup
        ? `Party Cup · Game ${app.cup.idx + 1}/${app.cup.lineup.length}`
        : (isSolo ? `Single Player · AI ${DIFF_LABELS[app.diffMode] || 'Chill'}` : `${roster.length}P Local`));

    el.introKicker.textContent = modeLabel;
    el.introRoster.innerHTML = roster.map((p) => `
      <span class="intro-player-pill">
        ${crestHtml(p.avatar, p.color, 15)}
        <span>${p.name}</span>
      </span>
    `).join('');
    el.introGameName.textContent = game.name;
    el.introTip.textContent = roster.length >= 3 ? game.controls4P : (isSolo && game.controls1P ? game.controls1P : game.controls2P);
    el.introOverlay.classList.remove('hidden');

    const seq = game.engine === 'board' ? ['READY', 'PLAY'] : ['3', '2', '1', 'GO'];
    let step = 0;
    function nextTick() {
      if (!app.introFinishFn) return;
      const val = seq[step];
      el.introCountdown.textContent = val;
      el.introCountdown.style.animation = 'none';
      void el.introCountdown.offsetWidth;
      el.introCountdown.style.animation = '';
      Audio.countdownTick(val === 'GO' || val === 'PLAY');
      step++;
      if (step < seq.length) app.introTimer = setTimeout(nextTick, 380);
      else app.introTimer = setTimeout(() => { if (app.introFinishFn) app.introFinishFn(); }, 260);
    }
    nextTick();
  }

  function animateNumber(node, target) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 420);
      node.textContent = String(Math.round(target * t));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function handleMatchEnd({ winnerIndex, scores, stageName, statText, recordCandidate }, fromRemote = false) {
    const game = getGame(app.selectedGameId);
    const roster = app.activeRoster;
    const winner = roster[winnerIndex] || roster[0];

    const saved = Store.recordMatch({
      gameId: game.id, gameName: game.name, roster, winnerIndex, scores, statText, recordCandidate
    });

    let cupNext = false, cupDone = false;
    if (app.cup && !fromRemote) {
      app.cup.points[winnerIndex] = (app.cup.points[winnerIndex] || 0) + 1;
      app.cup.idx++;
      if (app.cup.idx < app.cup.lineup.length) cupNext = true;
      else cupDone = true;
    }

    const displayWinner = cupDone
      ? app.cup.fullRoster[app.cup.points.indexOf(Math.max(...app.cup.points))]
      : winner;

    el.victoryOrb.innerHTML = crestHtml(displayWinner.avatar, '#FFFFFF', 32);
    el.victoryOrb.style.background = `linear-gradient(145deg, ${displayWinner.color}, #141311)`;
    el.victoryOrb.style.boxShadow = `0 0 32px ${displayWinner.color}66`;

    if (game.soloOnly) {
      el.victoryRankPill.textContent = saved.isNewRecord ? 'New High Score' : 'Solo Run Saved';
      el.victoryHeading.textContent = `${scores[0] || 0} Points`;
      el.victorySub.textContent = `${game.name} · ${stageName}`;
    } else if (cupDone) {
      el.victoryRankPill.textContent = 'Party Cup Champion';
      el.victoryHeading.textContent = `${displayWinner.name} wins the Cup`;
      el.victorySub.textContent = `${app.cup.lineup.length}-Game Series Complete`;
    } else if (saved.isNewRecord) {
      el.victoryRankPill.textContent = 'New Record';
      el.victoryHeading.textContent = `${winner.name} wins`;
      el.victorySub.textContent = `${game.name} · ${stageName}`;
    } else {
      el.victoryRankPill.textContent = `${saved.winnerRank} · +XP`;
      el.victoryHeading.textContent = `${winner.name} wins`;
      el.victorySub.textContent = `${game.name} · ${stageName}`;
    }

    el.victoryScoreStrip.innerHTML = roster.map((p, idx) => `
      <div class="vs-col">
        <span class="vs-name">${p.name}</span>
        <span class="vs-num" id="vicNum_${idx}" style="--slot-color:${p.color}">0</span>
      </div>
    `).join('');
    roster.forEach((_, idx) => {
      const node = document.getElementById(`vicNum_${idx}`);
      if (node) animateNumber(node, scores[idx] || 0);
    });

    el.victoryStats.textContent = statText;
    if (saved.rivalry && roster.length === 2) {
      el.victoryH2H.textContent = `Rivalry · ${roster[0].name} ${saved.rivalry.p1Wins} – ${saved.rivalry.p2Wins} ${roster[1].name}`;
      el.victoryH2H.classList.remove('hidden');
    } else {
      el.victoryH2H.classList.add('hidden');
    }

    if (app.cup) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = cupDone ? 'Final Cup Standings' : `Party Cup (${app.cup.idx}/${app.cup.lineup.length})`;
      el.cupStripScores.innerHTML = app.cup.fullRoster.map((p, i) =>
        `<span style="color:${p.color}">${p.name}: ${app.cup.points[i]}</span>`
      ).join('');
    } else {
      el.victoryCupStrip.classList.add('hidden');
    }

    if (online.isGuest() && !game.soloOnly) {
      el.btnRematch.textContent = 'Waiting for Host...';
      el.btnNextRandom.classList.add('hidden');
    } else if (cupNext) {
      el.btnRematch.textContent = `Next: ${getGame(app.cup.lineup[app.cup.idx]).name}`;
      el.btnNextRandom.classList.add('hidden');
    } else {
      el.btnRematch.textContent = cupDone ? 'New Party Cup' : 'Play Again';
      el.btnNextRandom.textContent = 'Next Game';
      el.btnNextRandom.classList.remove('hidden');
    }

    el.victoryBackdrop.classList.remove('hidden');
    launchConfetti(displayWinner.color);
    syncHubUI();
  }

  /* =====================================================================
   * 6. LOUNGE HUB RENDERING (SEPARATE SINGLE PLAYER & MULTIPLAYER)
   * ===================================================================== */
  function setHubMode(mode, { animate = true } = {}) {
    const clean = mode === 'multi' ? 'multi' : 'solo';
    app.hubMode = Store.setHubMode(clean);
    motionReel.setModeFilter(clean);
    syncHubUI(animate);
  }

  function openHomeHub(fromRemote = false) {
    if (app.introTimer) { clearTimeout(app.introTimer); app.introTimer = null; app.introFinishFn = null; }
    if (!fromRemote && online.isHost() && !app.hubOpen) {
      online.broadcast({ t: 'hub' });
      setTimeout(() => { if (app.hubOpen && online.isHost()) online.broadcast({ t: 'hub' }); }, 120);
    }
    app.hubOpen = true;
    app.cup = null;
    canvasEngine.stop();
    boardEngine.stop();
    canvasEngine.render();
    motionReel.setRunning(true);
    motionReel.resize();

    el.introOverlay.classList.add('hidden');
    el.dramaBanner.classList.add('hidden');
    el.arenaHud.classList.add('hidden');
    el.bezelRail.classList.add('hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.helpModal.classList.add('hidden');
    el.homeHub.classList.remove('hub-hidden');
    syncHubUI(false);
  }

  function buildHeroReelDots() {
    if (!el.heroReelDots) return;
    const list = getGamesForMode(app.hubMode);
    const activeReelId = motionReel.getActiveReel().gameId;
    el.heroReelDots.innerHTML = '';
    list.forEach((g) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `reel-dot${g.id === activeReelId ? ' active' : ''}`;
      btn.dataset.id = g.id;
      btn.title = `Preview ${g.name}`;
      btn.textContent = g.edition;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        Audio.glassClink(1.2);
        motionReel.selectByGameId(g.id);
      });
      el.heroReelDots.appendChild(btn);
    });
  }

  function renderStatsBar() {
    const stats = Store.getSummaryStats();
    if (el.statTotalPlayed) el.statTotalPlayed.textContent = String(stats.totalPlayed);
    if (el.statWinsLabel) el.statWinsLabel.textContent = `${stats.playerName} Wins`;
    if (el.statPlayerWins) el.statPlayerWins.textContent = String(stats.playerWins);
    if (el.statWinRate) el.statWinRate.textContent = stats.playerPlayed > 0 ? `${stats.winRate}%` : '—';
    if (el.statBestStreak) el.statBestStreak.textContent = String(stats.bestStreak);
    if (el.statPlayerRank) el.statPlayerRank.textContent = stats.rank;
  }

  function buildHubGrid(animate = false) {
    const list = getGamesForMode(app.hubMode);
    el.hubGrid.innerHTML = '';
    el.hubGrid.classList.toggle('grid-solo', app.hubMode === 'solo');
    el.hubGrid.classList.toggle('grid-multi', app.hubMode === 'multi');

    const activeReelId = motionReel.getActiveReel().gameId;
    list.forEach((g, idx) => {
      const rec = Store.getRecord(g.id);
      const plays = Store.getGamePlays(g.id);
      const badgeLabel = app.hubMode === 'solo' ? (g.soloOnly ? 'SOLO' : 'vs AI') : g.mpLabel;
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.id = g.id;
      card.style.setProperty('--stagger-i', String(idx));
      card.className = `game-card${g.id === activeReelId ? ' selected' : ''}${animate ? ' card-enter' : ''}`;
      card.innerHTML = `
        <div class="game-card-art">
          ${Art.getGameCoverSvg(g.id)}
          <span class="edition-index">${g.edition}</span>
          <span class="card-play-pill">PLAY</span>
        </div>
        <div class="game-card-body">
          <div class="game-card-head">
            <span class="game-card-title">${g.name}</span>
            <span class="game-card-mode">${badgeLabel}</span>
          </div>
          <div class="game-card-sub">${g.sub}</div>
          <div class="game-card-foot">
            <span class="game-card-plays">${plays} ${plays === 1 ? 'play' : 'plays'}</span>
            ${rec ? `<span class="game-card-rec">${rec.label}</span>` : ''}
          </div>
        </div>
      `;
      card.addEventListener('pointerenter', () => motionReel.selectByGameId(g.id));
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${Math.round(((e.clientX - rect.left) / rect.width) * 100)}%`);
        card.style.setProperty('--my', `${Math.round(((e.clientY - rect.top) / rect.height) * 100)}%`);
      });
      card.addEventListener('click', () => {
        Audio.glassClink(1.3);
        startSelectedGame(g.id);
      });
      el.hubGrid.appendChild(card);
    });
  }

  function syncHubUI(animateGrid = false) {
    const isNet = online.isOnline();
    const netInfo = online.getInfo();
    const isSoloMode = app.hubMode === 'solo';
    const roster = isNet ? netInfo.roster : Store.getMatchRoster(isSoloMode ? 1 : app.localMultiCount);

    // Sync Mode Tabs
    if (el.hubModeTabs) {
      el.hubModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
        const active = btn.dataset.mode === app.hubMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }

    // Separate Single Player vs Multiplayer Control Strips
    if (el.soloControlsBar) el.soloControlsBar.classList.toggle('hidden', !isSoloMode);
    if (el.multiControlsBar) el.multiControlsBar.classList.toggle('hidden', isSoloMode || isNet);
    if (el.multiRoomStrip) el.multiRoomStrip.classList.toggle('hidden', isSoloMode || isNet);

    el.sessionDot.classList.toggle('live', isNet);
    if (isNet) {
      el.lblSessionText.textContent = `Room ${netInfo.roomCode} · ${roster.length}/4 Online`;
      el.rivalrySummary.textContent = `Online Room ${netInfo.roomCode} · ${VIBE_LABELS[netInfo.vibe] || 'Chill'}`;
    } else if (isSoloMode) {
      el.lblSessionText.textContent = `${roster[0].name} · Single Player`;
      el.rivalrySummary.textContent = `Solo puzzles & ${DIFF_LABELS[app.diffMode] || 'Chill'} AI · Zero login`;
    } else {
      const names = roster.map((p) => p.name).join(' vs ');
      el.lblSessionText.textContent = `${roster[0].name} · Multiplayer (${app.localMultiCount}P)`;
      if (roster.length === 2) {
        const riv = Store.getRivalry(roster[0].name, roster[1].name);
        el.rivalrySummary.textContent = (riv.p1Wins + riv.p2Wins > 0)
          ? `Rivalry · ${roster[0].name} ${riv.p1Wins} – ${riv.p2Wins} ${roster[1].name}`
          : `${names} · Online or Local`;
      } else {
        el.rivalrySummary.textContent = `${roster.length}P Local Squad · Online Rooms Ready`;
      }
    }

    document.querySelectorAll('#hubCountPills .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === app.localMultiCount);
    });
    document.querySelectorAll('#hubDiffPills .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === app.diffMode);
    });

    const soundIcon = Art.getUiIcon(Audio.musicEnabled ? 'audioOn' : 'audioOff');
    el.btnHubMusic.innerHTML = `<span class="ui-icon-svg" style="width:16px;height:16px;">${soundIcon}</span>`;
    el.btnBezelMusic.innerHTML = `<span class="ui-icon-svg" style="width:16px;height:16px;">${soundIcon}</span>`;
    el.btnHubMusic.classList.toggle('active', Audio.musicEnabled);
    el.btnBezelMusic.classList.toggle('active', Audio.musicEnabled);
    renderStatsBar();
    buildHeroReelDots();
    buildHubGrid(animateGrid);
  }

  /* =====================================================================
   * 7. FRIENDLY ONBOARDING + LOCAL SQUAD + HALL OF FAME + PARTY CUP
   * ===================================================================== */
  function renderWelcomeCrests() {
    el.btnWelcomeCrestPreview.innerHTML = crestHtml(app.welcomeAvatar, '#EA5833', 22);
    el.welcomeAvatarPicker.innerHTML = Store.AVATARS.map((av) => `
      <button type="button" class="avatar-opt ${app.welcomeAvatar === av ? 'selected' : ''}" data-wav="${av}" title="${av}" style="--slot-color:#EA5833">
        ${crestHtml(av, app.welcomeAvatar === av ? '#EA5833' : 'currentColor', 16)}
      </button>
    `).join('');
    el.welcomeAvatarPicker.querySelectorAll('[data-wav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.welcomeAvatar = btn.dataset.wav;
        Audio.glassClink(1.3);
        renderWelcomeCrests();
      });
    });
  }

  function openWelcomeModal(allowClose = true, prefillRoom = '') {
    const slot0 = Store.getSlotConfig()[0];
    app.welcomeAvatar = slot0.avatar;
    el.inputWelcomeName.value = (slot0.name === 'PLAYER 1' && !Store.isOnboarded()) ? '' : slot0.name;
    el.btnCloseWelcome.classList.toggle('hidden', !allowClose);
    renderWelcomeCrests();

    const showJoin = !!prefillRoom;
    el.welcomeJoinDrawer.classList.toggle('hidden', !showJoin);
    [el.btnChooseSolo, el.btnChooseMulti, el.btnChooseJoin].forEach((b) => b.classList.remove('selected'));
    if (showJoin) {
      el.btnChooseJoin.classList.add('selected');
      el.inputWelcomeRoomCode.value = prefillRoom;
      el.inputWelcomeRoomPin.value = '';
    } else {
      el.inputWelcomeRoomCode.value = '';
      el.inputWelcomeRoomPin.value = '';
    }

    el.welcomeModal.classList.remove('hidden');
    setTimeout(() => el.inputWelcomeName.focus(), 60);
  }

  function commitWelcomeIdentity() {
    Audio.wake();
    const raw = String(el.inputWelcomeName.value || '').trim();
    const saved = Store.saveIdentity(raw || 'PLAYER 1', app.welcomeAvatar);
    return { name: saved.name, avatar: saved.avatar };
  }

  // Local 2P-4P Squad Editor Modal (#squadModal)
  function openSquadModal() {
    app.draftCount = app.localMultiCount;
    app.draftSlots = Store.getSlotConfig();
    app.focusedSlotIdx = 0;
    renderSquadModal();
    el.squadModal.classList.remove('hidden');
  }

  function renderSquadModal() {
    document.querySelectorAll('#modalCountPills .mcount-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.count) === app.draftCount);
    });
    const visibleSlots = Array.from({ length: app.draftCount }, (_, i) => i);

    el.playerSetupGrid.innerHTML = visibleSlots.map((idx) => {
      const meta = Store.PLAYER_SLOTS[idx];
      const slot = app.draftSlots[idx];
      return `
        <div class="setup-player-card" style="--slot-color:${meta.color}">
          <div class="setup-role-row">
            <span class="role-tag">PLAYER ${idx + 1}</span>
          </div>
          <input class="studio-input" data-slot="${idx}" type="text" maxlength="14" value="${slot.name}" placeholder="${(meta.label || `PLAYER ${idx + 1}`).toUpperCase()}" autocomplete="off" />
          <div class="avatar-picker">
            ${Store.AVATARS.map((av) => `
              <button type="button" class="avatar-opt ${slot.avatar === av ? 'selected' : ''}" data-slot="${idx}" data-av="${av}" title="${av}">
                ${crestHtml(av, slot.avatar === av ? meta.color : 'currentColor', 16)}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    el.playerSetupGrid.querySelectorAll('input').forEach((inp) => {
      const idx = Number(inp.dataset.slot);
      inp.addEventListener('focus', () => { app.focusedSlotIdx = idx; });
      inp.addEventListener('input', () => { app.draftSlots[idx].name = inp.value; });
    });
    el.playerSetupGrid.querySelectorAll('.avatar-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slot);
        app.draftSlots[idx].avatar = btn.dataset.av;
        Audio.glassClink(1.3);
        renderSquadModal();
      });
    });

    const saved = Store.getAllPlayers().slice(0, 8);
    if (saved.length > 0) {
      el.savedRosterWrap.classList.remove('hidden');
      el.savedRosterList.innerHTML = saved.map((p) => `
        <button class="roster-pill" data-name="${p.name}" data-av="${p.avatar}" type="button">
          ${crestHtml(p.avatar, '#EA5833', 14)}
          <span>${p.name}</span>
        </button>
      `).join('');
      el.savedRosterList.querySelectorAll('.roster-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          const targetIdx = Math.min(app.focusedSlotIdx, app.draftCount - 1);
          app.draftSlots[targetIdx].name = pill.dataset.name;
          app.draftSlots[targetIdx].avatar = pill.dataset.av;
          Audio.glassClink(1.25);
          renderSquadModal();
        });
      });
    } else {
      el.savedRosterWrap.classList.add('hidden');
    }
  }

  function renderLeaderboard() {
    document.querySelectorAll('.lb-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === app.lbTab));
    if (el.lbSummaryGrid) {
      const s = Store.getSummaryStats();
      el.lbSummaryGrid.innerHTML = `
        <div class="lb-kpi"><span class="lb-kpi-label">Games Played</span><span class="lb-kpi-val accent">${s.totalPlayed}</span></div>
        <div class="lb-kpi"><span class="lb-kpi-label">${s.playerName} Wins</span><span class="lb-kpi-val">${s.playerWins}</span></div>
        <div class="lb-kpi"><span class="lb-kpi-label">Win Rate</span><span class="lb-kpi-val">${s.playerPlayed > 0 ? `${s.winRate}%` : '—'}</span></div>
        <div class="lb-kpi"><span class="lb-kpi-label">Best Streak</span><span class="lb-kpi-val brass">${s.bestStreak}</span></div>
      `;
    }
    if (app.lbTab === 'players') {
      const list = Store.getAllPlayers();
      el.lbContent.innerHTML = !list.length
        ? '<div class="lb-empty">Play your first match to start tracking wins and streaks.</div>'
        : list.slice(0, 10).map((p, idx) => `
            <div class="lb-row">
              <div class="lb-row-left">
                <span class="lb-rank">${idx + 1}</span>
                ${crestHtml(p.avatar, Store.PLAYER_SLOTS[idx % 4].color, 18)}
                <div>
                  <div class="lb-name">${p.name}</div>
                  <div class="lb-sub">${Store.getRank(p.xp)} · ${p.gamesPlayed} played · Best streak ${p.bestStreak}</div>
                </div>
              </div>
              <div class="lb-val">${p.wins}W</div>
            </div>
          `).join('');
    } else if (app.lbTab === 'records') {
      el.lbContent.innerHTML = GAMES.map((g) => {
        const rec = Store.getRecord(g.id);
        const plays = Store.getGamePlays(g.id);
        return `
          <div class="lb-row">
            <div class="lb-row-left">
              <span class="lb-rank">${g.edition}</span>
              <div>
                <div class="lb-name">${g.name}</div>
                <div class="lb-sub">${plays} ${plays === 1 ? 'game' : 'games'} played${rec ? ` · Record by ${rec.holder}` : ''}</div>
              </div>
            </div>
            <div class="lb-val">${rec ? rec.label : `${plays}×`}</div>
          </div>
        `;
      }).join('');
    } else {
      const hist = Store.getHistory();
      el.lbContent.innerHTML = !hist.length
        ? '<div class="lb-empty">No recent matches yet.</div>'
        : hist.slice(0, 12).map((h) => `
            <div class="lb-row">
              <div class="lb-row-left">
                <div>
                  <div class="lb-name">${h.gameName} · ${h.winnerName} won</div>
                  <div class="lb-sub">${(h.players || []).map((x) => (typeof x === 'string' ? x : x.name)).join(' vs ')} · ${h.statText || ''}</div>
                </div>
              </div>
              <div class="lb-val">${(h.players || []).map((x) => (typeof x === 'object' ? x.score : '')).filter((s) => s !== '').join('–')}</div>
            </div>
          `).join('');
    }
  }

  function shuffleCupLineup() {
    const pool = [...MULTI_GAMES].sort(() => Math.random() - 0.5);
    app.cupDraftLineup = pool.slice(0, app.cupDraftLen).map((g) => g.id);
    renderCupModal();
  }

  function renderCupModal() {
    document.querySelectorAll('.cup-len-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.len) === app.cupDraftLen));
    document.querySelectorAll('#cupCountPills .cup-mode-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.count) === app.cupDraftCount));
    el.cupLineupList.innerHTML = app.cupDraftLineup.map((id, i) => `<span class="cup-pill">${i + 1}. ${getGame(id).name}</span>`).join('');
  }

  function openHelpModal() {
    const game = getGame(app.selectedGameId);
    canvasEngine.setPaused(true);
    el.helpGameSub.textContent = `${game.name} · ${game.mpLabel}`;
    el.helpBody.innerHTML = `
      <div class="help-box">${game.guide}</div>
      <div class="help-box"><strong>Controls:</strong><br/>${app.hubMode === 'solo' && game.controls1P ? game.controls1P : game.controls2P}</div>
      ${(!game.soloOnly && game.id !== 'reversi') ? `<div class="help-box"><strong>3P / 4P Controls:</strong><br/>${game.controls4P}</div>` : ''}
    `;
    el.helpModal.classList.remove('hidden');
  }

  /* =====================================================================
   * 8. EVENT WIRING & BOOTSTRAP
   * ===================================================================== */
  el.heroStage.addEventListener('pointermove', (e) => {
    const r = el.heroStage.getBoundingClientRect();
    motionReel.setPointer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });

  // Single Player vs Multiplayer Tab Switcher
  if (el.hubModeTabs) {
    el.hubModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode === 'multi' ? 'multi' : 'solo';
        if (nextMode === 'solo' && online.isOnline()) {
          showToast('Leave your online room to switch to Solo, or play Glass 2048 anytime.');
          return;
        }
        Audio.glassClink(1.25);
        setHubMode(nextMode, { animate: true });
      });
    });
  }

  // Local 2P / 3P / 4P Controls inside Multiplayer tab
  document.querySelectorAll('#hubCountPills .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (online.isOnline()) { openOnlineModal(); return; }
      const count = Math.max(2, Number(btn.dataset.count) || 2);
      app.localMultiCount = count;
      Store.setPlayerCount(count);
      Audio.glassClink(1.25);
      syncHubUI(false);
      showToast(`${count}P Local Squad`);
    });
  });

  if (el.btnEditLocalSquad) {
    el.btnEditLocalSquad.addEventListener('click', () => {
      Audio.glassClink(1.2);
      openSquadModal();
    });
  }

  // Multiplayer Hub Quick Multi-Room Strip
  if (el.hubQuickJoinForm) {
    el.hubQuickJoinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = online.cleanCode(el.inputHubQuickRoom.value);
      if (code.length < 3) {
        showToast('Type a room password (3+ letters/numbers).');
        el.inputHubQuickRoom.focus();
        return;
      }
      el.inputHubQuickRoom.value = '';
      el.inputRoomCode.value = code;
      openOnlineModal();
      online.joinRoom(code, getLocalOnlineProfile());
    });
  }
  if (el.btnStripCreateRoom) {
    el.btnStripCreateRoom.addEventListener('click', () => {
      openOnlineModal();
      setTimeout(() => el.inputHostRoomCode?.focus(), 60);
    });
  }

  function setDiffModeLive(nextMode) {
    app.diffMode = Store.setDiffMode(nextMode);
    canvasEngine.setDifficulty(app.diffMode);
    boardEngine.setDifficulty(app.diffMode);
    syncHubUI(false);
    syncHudStageBadge();
    const isSolo = app.hubMode === 'solo' || app.activeRoster.some((p) => p.isAi);
    if (!app.hubOpen && isSolo) {
      const aiSub = document.querySelector('#hudSlot_1 .hud-sub');
      if (aiSub) aiSub.textContent = `AI · ${DIFF_LABELS[app.diffMode]}`;
    }
    showToast(isSolo ? `AI Skill: ${DIFF_LABELS[app.diffMode]}` : `Pace: ${DIFF_LABELS[app.diffMode]}`);
  }

  document.querySelectorAll('#hubDiffPills .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      Audio.glassClink(1.2);
      setDiffModeLive(btn.dataset.diff || 'chill');
    });
  });

  el.hudStageBadge.addEventListener('click', () => {
    if (online.isGuest() || getGame(app.selectedGameId).soloOnly) return;
    const nextIdx = (DIFF_ORDER.indexOf(app.diffMode) + 1) % DIFF_ORDER.length;
    Audio.glassClink(1.2);
    setDiffModeLive(DIFF_ORDER[nextIdx]);
  });

  el.btnPlayFeatured.addEventListener('click', () => {
    Audio.glassClink(1.35);
    startSelectedGame(motionReel.getActiveReel().gameId);
  });

  function toggleMusic() {
    Audio.toggleMusic();
    if (Audio.musicEnabled) Audio.glassClink(1.25);
    syncHubUI(false);
  }
  el.btnHubMusic.addEventListener('click', toggleMusic);
  el.btnBezelMusic.addEventListener('click', toggleMusic);

  el.btnBezelHome.addEventListener('click', () => { Audio.glassClink(1.1); openHomeHub(); });
  el.btnBezelRestart.addEventListener('click', () => {
    Audio.glassClink(1.25);
    startSelectedGame(app.selectedGameId, { fromCup: !!app.cup });
  });
  el.btnBezelHelp.addEventListener('click', () => { Audio.glassClink(1.15); openHelpModal(); });
  el.btnCloseHelp.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });
  el.btnHelpResume.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });

  el.btnSkipIntro.addEventListener('click', () => { if (app.introFinishFn) app.introFinishFn(); });
  el.introOverlay.addEventListener('click', (e) => { if (e.target === el.introOverlay && app.introFinishFn) app.introFinishFn(); });

  // Friendly Onboarding Modal (#welcomeModal) Handlers
  el.btnPlayerChip.addEventListener('click', () => {
    Audio.glassClink(1.2);
    if (online.isOnline()) openOnlineModal();
    else openWelcomeModal(true);
  });
  el.btnCloseWelcome.addEventListener('click', () => el.welcomeModal.classList.add('hidden'));
  el.btnWelcomeCrestPreview.addEventListener('click', () => {
    const idx = Store.AVATARS.indexOf(app.welcomeAvatar);
    app.welcomeAvatar = Store.AVATARS[(idx + 1) % Store.AVATARS.length];
    Audio.glassClink(1.3);
    renderWelcomeCrests();
  });

  el.btnChooseSolo.addEventListener('click', () => {
    const prof = commitWelcomeIdentity();
    Audio.stageEscalate();
    el.welcomeModal.classList.add('hidden');
    setHubMode('solo', { animate: true });
    showToast(`Hi ${prof.name} — Single Player ready!`);
  });

  el.btnChooseMulti.addEventListener('click', () => {
    const prof = commitWelcomeIdentity();
    Audio.stageEscalate();
    el.welcomeModal.classList.add('hidden');
    setHubMode('multi', { animate: true });
    showToast(`Hi ${prof.name} — Multiplayer Lounge ready!`);
  });

  el.btnChooseJoin.addEventListener('click', () => {
    Audio.glassClink(1.25);
    [el.btnChooseSolo, el.btnChooseMulti, el.btnChooseJoin].forEach((b) => b.classList.remove('selected'));
    el.btnChooseJoin.classList.add('selected');
    el.welcomeJoinDrawer.classList.remove('hidden');
    setTimeout(() => el.inputWelcomeRoomCode.focus(), 40);
  });

  function submitWelcomeJoin() {
    const code = online.cleanCode(el.inputWelcomeRoomCode.value);
    if (code.length < 3) {
      showToast('Enter a room password / code (at least 3 characters).');
      el.inputWelcomeRoomCode.focus();
      return;
    }
    const prof = commitWelcomeIdentity();
    const pin = el.inputWelcomeRoomPin ? el.inputWelcomeRoomPin.value : '';
    Audio.stageEscalate();
    el.welcomeModal.classList.add('hidden');
    setHubMode('multi', { animate: false });
    el.inputRoomCode.value = code;
    openOnlineModal();
    online.joinRoom(code, prof, pin);
  }
  el.btnWelcomeJoinGo.addEventListener('click', submitWelcomeJoin);
  el.inputWelcomeRoomCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitWelcomeJoin(); } });
  el.inputWelcomeRoomPin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitWelcomeJoin(); } });

  // Local 2P-4P Squad Editor Modal (#squadModal) Handlers
  el.btnCloseSquad.addEventListener('click', () => el.squadModal.classList.add('hidden'));
  document.querySelectorAll('#modalCountPills .mcount-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.draftCount = Math.max(2, Number(btn.dataset.count) || 2);
      Audio.glassClink(1.2);
      renderSquadModal();
    });
  });
  el.btnSavePlayers.addEventListener('click', () => {
    Audio.stageEscalate();
    Store.saveSetup(app.draftCount, app.draftSlots);
    app.localMultiCount = app.draftCount;
    el.squadModal.classList.add('hidden');
    syncHubUI(false);
    showToast(`${app.localMultiCount}P local squad updated.`);
  });

  // Multi-Room Online Modal (#onlineModal) Handlers
  function openOnlineModal() {
    Audio.glassClink(1.2);
    renderOnlineUI(online.getInfo());
    el.onlineModal.classList.remove('hidden');
  }
  function flashCopiedButton(btn, doneText = 'Copied ✓') {
    if (!btn) return;
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    btn.textContent = doneText;
    btn.setAttribute('aria-label', doneText);
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = orig;
      btn.setAttribute('aria-label', orig);
      btn.classList.remove('btn-copied');
    }, 1800);
  }
  function copyInviteLink(triggerBtn = null) {
    const info = online.getInfo();
    if (!info.inviteUrl) return;
    navigator.clipboard?.writeText(info.inviteUrl).catch(() => {});
    Audio.stageEscalate();
    if (triggerBtn) flashCopiedButton(triggerBtn, 'Copied ✓');
    showToast(`Invite link copied for Room ${info.roomCode}`);
  }

  el.btnOpenOnline.addEventListener('click', openOnlineModal);
  el.btnHeroOnline.addEventListener('click', openOnlineModal);
  el.btnBarLounge.addEventListener('click', openOnlineModal);
  el.btnBarCopyLink.addEventListener('click', () => copyInviteLink(el.btnBarCopyLink));
  el.btnBarChat.addEventListener('click', () => { Audio.glassClink(1.2); setChatOpen(true); });
  el.btnCloseOnline.addEventListener('click', () => el.onlineModal.classList.add('hidden'));
  el.btnRoomPickGame.addEventListener('click', () => { Audio.glassClink(1.2); el.onlineModal.classList.add('hidden'); });

  el.btnOnlineCycleCrest.addEventListener('click', () => {
    const slots = Store.getSlotConfig();
    const curIdx = Store.AVATARS.indexOf(slots[0].avatar);
    const nextAv = Store.AVATARS[(curIdx + 1) % Store.AVATARS.length];
    Store.saveIdentity(slots[0].name, nextAv);
    Audio.glassClink(1.3);
    renderOnlineIdentityStrip();
    syncHubUI(false);
  });
  el.inputOnlineName.addEventListener('blur', saveInlineOnlineProfile);

  el.createVibePills.querySelectorAll('.vibe-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.createVibe = btn.dataset.vibe || 'relax';
      el.createVibePills.querySelectorAll('.vibe-btn').forEach((p) => p.classList.toggle('active', p.dataset.vibe === app.createVibe));
      Audio.glassClink(1.2);
    });
  });

  el.btnCreateRoom.addEventListener('click', () => {
    Audio.wake();
    Audio.stageEscalate();
    const prof = saveInlineOnlineProfile();
    const customCode = el.inputHostRoomCode ? el.inputHostRoomCode.value : '';
    const hostPin = el.inputHostRoomPin ? el.inputHostRoomPin.value : '';
    app.diffMode = Store.setDiffMode(VIBE_TO_DIFF[app.createVibe] || 'chill');
    syncHubUI(false);
    online.hostRoom(prof, app.createVibe, customCode, hostPin);
  });
  el.btnJoinRoom.addEventListener('click', () => {
    Audio.wake();
    Audio.glassClink(1.25);
    const pin = el.inputJoinPin ? el.inputJoinPin.value : '';
    online.joinRoom(el.inputRoomCode.value, saveInlineOnlineProfile(), pin);
  });
  el.inputRoomCode.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      online.joinRoom(el.inputRoomCode.value, saveInlineOnlineProfile(), el.inputJoinPin?.value || '');
    }
  });
  if (el.btnUnlockRoom) {
    el.btnUnlockRoom.addEventListener('click', () => {
      Audio.glassClink(1.25);
      online.submitPin(el.inputUnlockPin.value, saveInlineOnlineProfile());
    });
  }
  if (el.inputUnlockPin) {
    el.inputUnlockPin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        online.submitPin(el.inputUnlockPin.value, saveInlineOnlineProfile());
      }
    });
  }

  el.btnCopyRoomCode.addEventListener('click', () => {
    const code = online.getInfo().roomCode;
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    Audio.glassClink(1.3);
    flashCopiedButton(el.btnCopyRoomCode, 'Copied ✓');
    showToast(`Copied room password ${code}`);
  });
  el.btnCopyInviteLink.addEventListener('click', () => copyInviteLink(el.btnCopyInviteLink));
  el.btnShareInvite.addEventListener('click', async () => {
    const info = online.getInfo();
    if (!info.inviteUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: `Join Room ${info.roomCode} on Whynt Games`, text: `Let's play! Room password: ${info.roomCode}`, url: info.inviteUrl });
        return;
      } catch (e) {}
    }
    copyInviteLink(el.btnShareInvite);
  });
  el.btnToggleReady.addEventListener('click', () => { Audio.powerUpGood(); online.toggleReady(); });
  el.btnLoungeChat.addEventListener('click', () => { Audio.glassClink(1.2); el.onlineModal.classList.add('hidden'); setChatOpen(true); });
  el.btnLeaveRoom.addEventListener('click', () => {
    Audio.glassClink(1.1);
    online.leaveRoom();
    app.chatLog = [];
    renderChatMessages();
    el.onlineModal.classList.add('hidden');
    showToast('Left online room.');
  });

  // Floating Live Room Chat
  function setChatOpen(open) {
    app.chatOpen = !!open;
    el.chatPanel.classList.toggle('hidden', !app.chatOpen);
    if (app.chatOpen) {
      app.chatUnread = 0;
      el.chatUnreadBadge.classList.add('hidden');
      renderChatMessages();
      setTimeout(() => el.chatInput.focus(), 40);
    }
  }
  el.btnChatToggle.addEventListener('click', () => { Audio.glassClink(1.2); setChatOpen(!app.chatOpen); });
  el.btnCloseChat.addEventListener('click', () => setChatOpen(false));
  el.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.chatInput.value;
    if (!val.trim()) return;
    el.chatInput.value = '';
    sendRoomChat(val);
  });
  el.chatQuickBar.querySelectorAll('.quick-chip').forEach((btn) => {
    btn.addEventListener('click', () => sendRoomChat(btn.dataset.msg));
  });

  // Hall of Fame
  function openLeaderboardModal() {
    Audio.glassClink(1.2);
    renderLeaderboard();
    el.leaderboardModal.classList.remove('hidden');
  }
  el.btnOpenLeaderboard.addEventListener('click', openLeaderboardModal);
  if (el.heroStatsBar) {
    el.heroStatsBar.addEventListener('click', openLeaderboardModal);
    el.heroStatsBar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLeaderboardModal(); }
    });
  }
  el.btnCloseLeaderboard.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  el.btnLbDone.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  document.querySelectorAll('.lb-tab').forEach((t) => {
    t.addEventListener('click', () => { app.lbTab = t.dataset.tab; Audio.glassClink(1.15); renderLeaderboard(); });
  });
  el.btnResetStats.addEventListener('click', () => { Store.clearAllStats(); renderLeaderboard(); syncHubUI(false); showToast('Local stats cleared.'); });

  // Party Cup
  el.btnOpenCup.addEventListener('click', () => {
    if (online.isGuest()) { showToast('Only the Host can start a Party Cup.'); return; }
    Audio.glassClink(1.2);
    app.cupDraftCount = online.isHost() ? Math.max(2, online.getInfo().roster.length) : (app.hubMode === 'solo' ? 1 : app.localMultiCount);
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
    const isHostOnline = online.isHost();
    const fullRoster = isHostOnline ? online.getInfo().roster : Store.getMatchRoster(app.cupDraftCount);
    app.cup = { lineup: [...app.cupDraftLineup], idx: 0, fullRoster, points: fullRoster.map(() => 0), playerCount: app.cupDraftCount };
    el.cupModal.classList.add('hidden');
    startSelectedGame(app.cup.lineup[0], { fromCup: true });
  });

  // Victory Overlay Actions
  el.btnRematch.addEventListener('click', () => {
    if (online.isGuest() && !getGame(app.selectedGameId).soloOnly) { showToast('Ask the Host for a rematch in Chat!'); return; }
    Audio.glassClink(1.3);
    if (app.cup && app.cup.idx < app.cup.lineup.length) startSelectedGame(app.cup.lineup[app.cup.idx], { fromCup: true });
    else if (app.cup && app.cup.idx >= app.cup.lineup.length) { el.victoryBackdrop.classList.add('hidden'); shuffleCupLineup(); el.cupModal.classList.remove('hidden'); }
    else startSelectedGame(app.selectedGameId);
  });
  el.btnNextRandom.addEventListener('click', () => {
    if (online.isGuest()) return;
    Audio.glassClink(1.3);
    const pool = getGamesForMode(app.hubMode).filter((g) => g.id !== app.selectedGameId);
    startSelectedGame(pool[Math.floor(Math.random() * pool.length)].id);
  });
  el.btnAllGames.addEventListener('click', () => { Audio.glassClink(1.15); openHomeHub(); });

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === ' ' && app.introFinishFn) { e.preventDefault(); app.introFinishFn(); return; }
    if (e.key === 'Escape') {
      if (!el.helpModal.classList.contains('hidden')) { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); }
      else if (!el.onlineModal.classList.contains('hidden')) el.onlineModal.classList.add('hidden');
      else if (!el.squadModal.classList.contains('hidden')) el.squadModal.classList.add('hidden');
      else if (!el.leaderboardModal.classList.contains('hidden')) el.leaderboardModal.classList.add('hidden');
      else if (!el.cupModal.classList.contains('hidden')) el.cupModal.classList.add('hidden');
      else if (!app.hubOpen) openHomeHub();
    } else if (!app.hubOpen && e.key.toLowerCase() === 'r' && el.victoryBackdrop.classList.contains('hidden')) {
      startSelectedGame(app.selectedGameId, { fromCup: !!app.cup });
    } else if (app.hubOpen && e.key.toLowerCase() === 'm') {
      toggleMusic();
    }
  });

  function bootstrap() {
    motionReel.resize();
    motionReel.setModeFilter(app.hubMode);
    canvasEngine.resize(false);
    syncHubUI(true);
    openHomeHub();

    const params = new URLSearchParams(window.location.search);
    const urlRoom = online.cleanCode(params.get('room') || '');

    if (!Store.isOnboarded()) {
      openWelcomeModal(false, urlRoom.length >= 3 ? urlRoom : '');
    } else if (urlRoom.length >= 3) {
      setHubMode('multi', { animate: false });
      el.inputRoomCode.value = urlRoom;
      openOnlineModal();
      setTimeout(() => online.joinRoom(urlRoom, getLocalOnlineProfile()), 220);
    }

    const onResize = () => { canvasEngine.resize(true); motionReel.resize(); };
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(onResize);
      ro.observe(document.documentElement);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 60));

    let prev = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (app.hubOpen) {
        motionReel.stepAndDraw(dt);
      } else {
        canvasEngine.step(dt);
        canvasEngine.render();
        if (online.isHost() && canvasEngine.state.active && (now - app.lastNetSyncTs) >= 33) {
          app.lastNetSyncTs = now;
          online.broadcast({ t: 'snap', s: canvasEngine.getNetSnapshot() });
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();
