/* =====================================================================
 * WHYNT GAMES v11 — MOBILE-FIRST REAL GAME COORDINATOR
 * Zero fake hero video, zero SaaS clutter, thumb-first bottom dock,
 * swipeable spotlight, pure-art 2-col grid, PBKDF2 4-digit PIN & Story.
 * ===================================================================== */
(function () {
  'use strict';

  const Store = window.WhyntStore;
  const Audio = window.WhyntAudio;
  const Art = window.WhyntArt;
  const esc = (s) => (Store.escapeHtml ? Store.escapeHtml(s) : String(s == null ? '' : s));

  const DIFF_ORDER = ['chill', 'balanced', 'sharp'];
  const DIFF_LABELS = { chill: 'CHILL', balanced: 'BALANCED', sharp: 'SHARP' };
  const VIBE_LABELS = { relax: 'Chill', balanced: 'Balanced', pro: 'Sharp' };
  const VIBE_TO_DIFF = { relax: 'chill', balanced: 'balanced', pro: 'sharp' };

  function crestHtml(avatarId, color, size = 18, photo = null, extraClass = '') {
    if (photo && typeof photo === 'string' && photo.startsWith('data:image/')) {
      const box = size + 6;
      return `<span class="avatar-photo-badge ${extraClass}" style="--slot-color:${color};width:${box}px;height:${box}px;"><img src="${photo}" alt="" /></span>`;
    }
    return `<span class="crest-svg ${extraClass}" style="--slot-color:${color};width:${size}px;height:${size}px;">${Art.getEmblemSvg(avatarId)}</span>`;
  }

  /* =====================================================================
   * 1. 12 GAMES CATALOG (CONCISE, REAL GAME TITLES)
   * ===================================================================== */
  const GAMES = [
    {
      id: 'slice', cat: 'arcade', modes: ['solo'], soloOnly: true, featuredSolo: true,
      name: 'Blade Glass', engine: 'worlds', mpLabel: 'SOLO',
      tip: 'Swipe fruits · Avoid bombs',
      guide: 'Swipe across fruit to slice in half. Chain 3+ in one swipe for combos. Slice gold starfruit for slow-mo. Avoid bombs!'
    },
    {
      id: 'abyss', cat: 'underwater', modes: ['solo'], soloOnly: true, featuredSolo: true,
      name: 'Abyssal Drift', engine: 'worlds', mpLabel: 'OCEAN',
      tip: 'Drag to steer · Hold to boost',
      guide: 'Steer your brass sub deeper through 4 ocean zones. Grab pearls and shields. Dodge jellyfish and sea mines.'
    },
    {
      id: 'sudoku', cat: 'brain', modes: ['solo'], soloOnly: true, featuredSolo: true,
      name: 'Sudoku', engine: 'board', mpLabel: 'BRAIN',
      tip: 'Fill 1–9 · No repeats',
      guide: 'Fill every row, column, and 3×3 box with 1–9. Use Notes to sketch candidates and Hint if stuck.'
    },
    {
      id: 'connect4', cat: 'strategy', modes: ['solo', 'multi'], featuredSolo: true, featuredMulti: true,
      name: 'Connect 4', engine: 'board', mpLabel: '2–4P',
      tip: 'Tap a column · Link 4 to win',
      guide: 'Drop discs to connect 4 in a row. Spend power chips to widen the board, zap a top disc, or drop twice!'
    },
    {
      id: 'reef', cat: 'underwater', modes: ['solo', 'multi'], featuredMulti: true,
      name: 'Pearl Tide', engine: 'worlds', mpLabel: '1–2P',
      tip: 'Drag to swim · Tap to dash',
      guide: 'Glide your manta ray to collect pearls and grab the giant golden clam pearl (+5). Tap for a vortex dash!'
    },
    {
      id: 'tile2048', cat: 'brain', modes: ['solo'], soloOnly: true,
      name: 'Glass 2048', engine: 'board', mpLabel: 'BRAIN',
      tip: 'Swipe to merge matching tiles',
      guide: 'Swipe in any direction to merge matching tiles up to 2048. Unlimited pace with undo.'
    },
    {
      id: 'mines', cat: 'brain', modes: ['solo'], soloOnly: true,
      name: 'Prism Mines', engine: 'board', mpLabel: 'BRAIN',
      tip: 'Tap to reveal · Toggle Flag for mines',
      guide: 'Open every safe tile. First tap is always safe. Numbers show how many mines touch that square.'
    },
    {
      id: 'cipher', cat: 'brain', modes: ['solo'], soloOnly: true,
      name: 'Cipher Vault', engine: 'board', mpLabel: 'BRAIN',
      tip: 'Crack the 4-gem code in 8 tries',
      guide: 'Gold pin = right gem & spot. White pin = right gem, wrong spot.'
    },
    {
      id: 'pong', cat: 'arcade', modes: ['solo', 'multi'], featuredMulti: true,
      name: 'Glass Pong', engine: 'canvas', mpLabel: '2–4P',
      tip: 'Drag your paddle at the bottom',
      guide: 'Deflect the orb past your rival. Grab glowing mid-court upgrades for wide paddle, shrink, or shield.'
    },
    {
      id: 'tug', cat: 'arcade', modes: ['solo', 'multi'], featuredMulti: true,
      name: 'Core Tug', engine: 'canvas', mpLabel: '2–4P',
      tip: 'Tap when the ring turns green!',
      guide: 'Time your tap when the brass ring hits the green sweet spot for a 2.6× surge.'
    },
    {
      id: 'reversi', cat: 'strategy', modes: ['solo', 'multi'],
      name: 'Glass Flip', engine: 'board', mpLabel: '2P',
      tip: 'Trap enemy discs to flip them',
      guide: 'Place a stone to sandwich opponent stones in any line and flip them to your color.'
    },
    {
      id: 'boxes', cat: 'strategy', modes: ['solo', 'multi'],
      name: 'Neon Boxes', engine: 'board', mpLabel: '2–4P',
      tip: 'Tap edges · Close a box for a bonus turn',
      guide: 'Connect brass pins. Completing the 4th side of any box scores it and gives you another turn.'
    }
  ];

  const MULTI_GAMES = GAMES.filter((g) => g.modes.includes('multi'));
  const getGame = (id) => GAMES.find((g) => g.id === id) || GAMES[0];
  function getGamesForMode(mode, soloCat = 'all') {
    const m = mode === 'multi' ? 'multi' : 'solo';
    return GAMES.filter((g) => {
      if (!g.modes.includes(m)) return false;
      if (m === 'solo' && soloCat && soloCat !== 'all') return g.cat === soloCat;
      return true;
    });
  }

  /* =====================================================================
   * 2. DOM REFERENCES & APP STATE
   * ===================================================================== */
  const $ = (id) => document.getElementById(id);
  const el = {
    canvas: $('gameCanvas'),
    boardArena: $('boardArena'),
    homeHub: $('homeHub'),
    brandLogoStage: $('brandLogoStage'),
    btnHeaderWins: $('btnHeaderWins'),
    headerWinsCount: $('headerWinsCount'),
    btnHeaderSound: $('btnHeaderSound'),
    headerSoundIcon: $('headerSoundIcon'),
    btnHeaderProfile: $('btnHeaderProfile'),
    headerProfileAvatar: $('headerProfileAvatar'),
    headerProfileDot: $('headerProfileDot'),

    heroCarousel: $('heroCarousel'),
    heroDots: $('heroDots'),
    soloControlsWrap: $('soloControlsWrap'),
    soloCategoryBar: $('soloCategoryBar'),
    btnCycleDiff: $('btnCycleDiff'),
    multiControlsWrap: $('multiControlsWrap'),
    btnEditLocalSquad: $('btnEditLocalSquad'),
    btnOpenCup: $('btnOpenCup'),
    multiRoomStrip: $('multiRoomStrip'),
    hubQuickJoinForm: $('hubQuickJoinForm'),
    inputHubQuickRoom: $('inputHubQuickRoom'),
    btnStripCreateRoom: $('btnStripCreateRoom'),
    hubGrid: $('hubGrid'),

    bottomDock: $('bottomDock'),
    dockSolo: $('dockSolo'),
    dockLocal: $('dockLocal'),
    dockOnline: $('dockOnline'),
    dockOnlineDot: $('dockOnlineDot'),
    dockOnlineLabel: $('dockOnlineLabel'),
    dockLeaderboard: $('dockLeaderboard'),
    dockStory: $('dockStory'),

    arenaHud: $('arenaHud'),
    hudPlayersStrip: $('hudPlayersStrip'),
    hudGameTitle: $('hudGameTitle'),
    hudRoundBadge: $('hudRoundBadge'),
    hudTimerBadge: $('hudTimerBadge'),
    hudStageBadge: $('hudStageBadge'),
    hudCupBadge: $('hudCupBadge'),
    dramaBanner: $('dramaBanner'),
    btnBezelHome: $('btnBezelHome'),
    btnBezelRestart: $('btnBezelRestart'),
    btnBezelMusic: $('btnBezelMusic'),
    btnBezelHelp: $('btnBezelHelp'),

    introOverlay: $('introOverlay'),
    introKicker: $('introKicker'),
    introRoster: $('introRoster'),
    introGameName: $('introGameName'),
    introCountdown: $('introCountdown'),
    introTip: $('introTip'),
    btnSkipIntro: $('btnSkipIntro'),

    welcomeModal: $('welcomeModal'),
    welcomeTitle: $('welcomeTitle'),
    btnCloseWelcome: $('btnCloseWelcome'),
    authErrorBox: $('authErrorBox'),
    onbPickerView: $('onbPickerView'),
    onbProfileGrid: $('onbProfileGrid'),
    btnShowPasskeyDrawer: $('btnShowPasskeyDrawer'),
    onbPinView: $('onbPinView'),
    pinTargetAvatar: $('pinTargetAvatar'),
    pinTargetName: $('pinTargetName'),
    pinDotsLogin: $('pinDotsLogin'),
    pinKeypadLogin: $('pinKeypadLogin'),
    btnPinBack: $('btnPinBack'),
    onbCreateView: $('onbCreateView'),
    createBackWrap: $('createBackWrap'),
    btnCreateBack: $('btnCreateBack'),
    btnWelcomeCrestPreview: $('btnWelcomeCrestPreview'),
    inputAvatarFile: $('inputAvatarFile'),
    btnUploadAvatar: $('btnUploadAvatar'),
    btnRemoveAvatar: $('btnRemoveAvatar'),
    inputWelcomeName: $('inputWelcomeName'),
    welcomeAvatarPicker: $('welcomeAvatarPicker'),
    btnToggleCreatePin: $('btnToggleCreatePin'),
    lblCreatePinToggle: $('lblCreatePinToggle'),
    pinToggleArrow: $('pinToggleArrow'),
    createPinDrawer: $('createPinDrawer'),
    pinDotsCreate: $('pinDotsCreate'),
    pinKeypadCreate: $('pinKeypadCreate'),
    btnCreateNext: $('btnCreateNext'),
    accountSignedInBar: $('accountSignedInBar'),
    btnOpenTransferFromEdit: $('btnOpenTransferFromEdit'),
    btnAccountLogout: $('btnAccountLogout'),
    onbModeView: $('onbModeView'),
    modePlayerBadge: $('modePlayerBadge'),
    btnModeBack: $('btnModeBack'),
    btnChooseSolo: $('btnChooseSolo'),
    btnChooseMulti: $('btnChooseMulti'),
    btnChooseJoin: $('btnChooseJoin'),
    welcomeJoinDrawer: $('welcomeJoinDrawer'),
    btnWelcomeCreateOnline: $('btnWelcomeCreateOnline'),
    inputWelcomeRoomCode: $('inputWelcomeRoomCode'),
    inputWelcomeRoomPin: $('inputWelcomeRoomPin'),
    btnWelcomeJoinGo: $('btnWelcomeJoinGo'),
    onbPasskeyView: $('onbPasskeyView'),
    btnPasskeyBack: $('btnPasskeyBack'),
    btnCopyPasskey: $('btnCopyPasskey'),
    inputImportPasskey: $('inputImportPasskey'),
    btnImportPasskey: $('btnImportPasskey'),

    storyModal: $('storyModal'),
    btnCloseStory: $('btnCloseStory'),
    storyTabBar: $('storyTabBar'),
    storyAboutView: $('storyAboutView'),
    btnStoryGoRequests: $('btnStoryGoRequests'),
    storyRequestsView: $('storyRequestsView'),
    storyReqForm: $('storyReqForm'),
    inputReqTitle: $('inputReqTitle'),
    selectReqCategory: $('selectReqCategory'),
    inputReqDetails: $('inputReqDetails'),
    inputReqAuthor: $('inputReqAuthor'),
    storyReqStatus: $('storyReqStatus'),
    storyRequestList: $('storyRequestList'),

    squadModal: $('squadModal'),
    btnCloseSquad: $('btnCloseSquad'),
    playerSetupGrid: $('playerSetupGrid'),
    savedRosterWrap: $('savedRosterWrap'),
    savedRosterList: $('savedRosterList'),
    btnSavePlayers: $('btnSavePlayers'),

    leaderboardModal: $('leaderboardModal'),
    lbSummaryGrid: $('lbSummaryGrid'),
    btnCloseLeaderboard: $('btnCloseLeaderboard'),
    btnLbDone: $('btnLbDone'),
    btnResetStats: $('btnResetStats'),
    lbContent: $('lbContent'),

    cupModal: $('cupModal'),
    btnCloseCup: $('btnCloseCup'),
    cupLineupList: $('cupLineupList'),
    btnShuffleCup: $('btnShuffleCup'),
    btnLaunchCup: $('btnLaunchCup'),

    helpModal: $('helpModal'),
    helpGameSub: $('helpGameSub'),
    helpBody: $('helpBody'),
    btnCloseHelp: $('btnCloseHelp'),
    btnHelpResume: $('btnHelpResume'),

    victoryBackdrop: $('victoryBackdrop'),
    confettiCanvas: $('confettiCanvas'),
    victoryRankPill: $('victoryRankPill'),
    victoryOrb: $('victoryOrb'),
    victoryHeading: $('victoryHeading'),
    victorySub: $('victorySub'),
    victoryScoreStrip: $('victoryScoreStrip'),
    victoryStats: $('victoryStats'),
    victoryH2H: $('victoryH2H'),
    victoryCupStrip: $('victoryCupStrip'),
    cupStripTitle: $('cupStripTitle'),
    cupStripScores: $('cupStripScores'),
    btnRematch: $('btnRematch'),
    btnNextRandom: $('btnNextRandom'),
    btnAllGames: $('btnAllGames'),

    liveRoomBar: $('liveRoomBar'),
    barRoomCode: $('barRoomCode'),
    barRoomPlayers: $('barRoomPlayers'),
    btnBarCopyLink: $('btnBarCopyLink'),
    btnBarChat: $('btnBarChat'),
    btnBarLounge: $('btnBarLounge'),

    onlineModal: $('onlineModal'),
    btnCloseOnline: $('btnCloseOnline'),
    onlineEntryView: $('onlineEntryView'),
    btnOnlineCycleCrest: $('btnOnlineCycleCrest'),
    inputOnlineName: $('inputOnlineName'),
    inputHostRoomCode: $('inputHostRoomCode'),
    inputHostRoomPin: $('inputHostRoomPin'),
    createVibePills: $('createVibePills'),
    recentRoomsWrap: $('recentRoomsWrap'),
    recentRoomsList: $('recentRoomsList'),
    onlinePinPrompt: $('onlinePinPrompt'),
    inputUnlockPin: $('inputUnlockPin'),
    btnUnlockRoom: $('btnUnlockRoom'),
    onlineStatusBox: $('onlineStatusBox'),
    onlineLobbyView: $('onlineLobbyView'),
    btnCreateRoom: $('btnCreateRoom'),
    inputRoomCode: $('inputRoomCode'),
    inputJoinPin: $('inputJoinPin'),
    btnJoinRoom: $('btnJoinRoom'),
    lblRoomCode: $('lblRoomCode'),
    lblRoomVibe: $('lblRoomVibe'),
    lblRoomLocked: $('lblRoomLocked'),
    btnCopyRoomCode: $('btnCopyRoomCode'),
    btnShareInvite: $('btnShareInvite'),
    btnCopyInviteLink: $('btnCopyInviteLink'),
    lblRoomCount: $('lblRoomCount'),
    btnToggleReady: $('btnToggleReady'),
    lblRoomPing: $('lblRoomPing'),
    onlineRosterList: $('onlineRosterList'),
    lblLoungeGamesTitle: $('lblLoungeGamesTitle'),
    loungeQuickGames: $('loungeQuickGames'),
    btnLoungeChat: $('btnLoungeChat'),
    lblRoomHint: $('lblRoomHint'),
    btnLeaveRoom: $('btnLeaveRoom'),
    btnRoomPickGame: $('btnRoomPickGame'),

    chatDock: $('chatDock'),
    chatPanel: $('chatPanel'),
    chatRoomLabel: $('chatRoomLabel'),
    btnCloseChat: $('btnCloseChat'),
    chatMessages: $('chatMessages'),
    chatQuickBar: $('chatQuickBar'),
    chatForm: $('chatForm'),
    chatInput: $('chatInput'),
    btnChatToggle: $('btnChatToggle'),
    chatUnreadBadge: $('chatUnreadBadge'),
    toastRack: $('toastRack')
  };

  const initSlot0 = Store.getSlotConfig()[0];
  const app = {
    hubOpen: true,
    hubMode: Store.getHubMode(),
    soloCategory: Store.getSoloCategory(),
    selectedGameId: 'slice',
    diffMode: Store.getDiffMode(),
    createVibe: 'relax',
    localMultiCount: Math.max(2, Math.min(4, Store.getPlayerCount() >= 2 ? Store.getPlayerCount() : 2)),
    activeRoster: [],
    activeScores: [],
    lbTab: 'players',
    introTimer: null,
    introFinishFn: null,
    dramaTimer: null,

    onbView: 'create',
    onbPrevView: 'picker',
    onbPrefillRoom: '',
    onbAllowClose: true,
    onbEditExisting: false,
    pinTargetAccount: null,
    loginPin: '',
    createPin: '',
    createPinOpen: false,
    pinBusy: false,
    welcomeAvatar: initSlot0.avatar,
    welcomePhoto: initSlot0.photo || null,

    draftCount: Math.max(2, Store.getPlayerCount()),
    draftSlots: Store.getSlotConfig(),
    focusedSlotIdx: 0,
    storyTab: 'about',
    cupDraftLen: 3,
    cupDraftCount: Math.max(2, Store.getPlayerCount()),
    cupDraftLineup: [],
    cup: null,
    chatOpen: false,
    chatUnread: 0,
    chatLog: [],
    lastNetSyncTs: 0
  };

  /* =====================================================================
   * 3. TOASTS, CALLOUTS & CONFETTI
   * ===================================================================== */
  function showToast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    el.toastRack.appendChild(item);
    setTimeout(() => item.remove(), 2200);
  }

  function showDramaBanner(msg) {
    if (app.dramaTimer) clearTimeout(app.dramaTimer);
    el.dramaBanner.textContent = msg;
    el.dramaBanner.classList.remove('hidden');
    app.dramaTimer = setTimeout(() => el.dramaBanner.classList.add('hidden'), 1700);
  }

  let confettiAnim = null;
  function launchConfetti(primaryColor = '#F05A30') {
    const c = el.confettiCanvas;
    const cctx = c.getContext('2d');
    const w = window.innerWidth, h = window.innerHeight;
    c.width = w; c.height = h;
    const palette = [primaryColor, '#FFFBF4', '#F2B538', '#4B96E8', '#38B580'];
    const pieces = Array.from({ length: 72 }, () => ({
      x: w * (0.2 + Math.random() * 0.6), y: h * 0.42,
      vx: (Math.random() - 0.5) * 420, vy: -180 - Math.random() * 380,
      size: 5 + Math.random() * 6, rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 10, color: palette[Math.floor(Math.random() * palette.length)], life: 1
    }));
    if (confettiAnim) cancelAnimationFrame(confettiAnim);
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt;
        p.rot += p.vrot * dt; p.life -= dt * 0.48;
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
   * 4. ENGINES (ONLINE + CANVAS + WORLDS + BOARD)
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
    return { name: slots[0].name, avatar: slots[0].avatar, photo: slots[0].photo || null };
  }

  function appendChatMessage({ slot, name, avatar, photo, color, text }) {
    app.chatLog.push({ slot, name, avatar, photo, color, text });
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
      el.chatMessages.innerHTML = '<div class="chat-empty">Say hi!</div>';
      return;
    }
    app.chatLog.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'chat-msg';
      row.style.setProperty('--slot-color', m.color || '#F05A30');
      const head = document.createElement('div');
      head.className = 'chat-msg-head';
      head.innerHTML = `${crestHtml(m.avatar, m.color || '#F05A30', 13, m.photo)} <span></span>`;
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
      const me = info.roster[0] || { slot: 0, ...getLocalOnlineProfile(), color: '#F05A30' };
      const msg = { t: 'chat', slot: 0, name: me.name, avatar: me.avatar, photo: me.photo || null, color: me.color, text };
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
      const sender = info.roster.find((p) => p.slot === fromSlot) || { slot: fromSlot, name: `P${fromSlot + 1}`, avatar: 'fox', photo: null, color: Store.PLAYER_SLOTS[fromSlot % 4].color };
      const out = { t: 'chat', slot: sender.slot, name: sender.name, avatar: sender.avatar, photo: sender.photo || null, color: sender.color, text: String(msg.text || '').trim().slice(0, 120) };
      if (!out.text) return;
      online.broadcast(out);
      appendChatMessage(out);
      return;
    }
    if (msg.t === 'chat') { appendChatMessage(msg); return; }

    if (online.isHost()) {
      if (msg.t === 'in') canvasEngine.applyRemoteInput(fromSlot, msg.p);
      else if (msg.t === 'wIn') worldsEngine.applyRemoteInput(fromSlot, msg.p);
      else if (msg.t === 'boardIn') boardEngine.applyRemoteBoardInput(fromSlot, msg.p);
      else if (msg.t === 'reqBoardSync') boardEngine.pushSync();
      return;
    }

    if (online.isGuest()) {
      if (msg.t === 'startGame') startGuestOnlineMatch(msg);
      else if (msg.t === 'snap') canvasEngine.applyNetSnapshot(msg.s);
      else if (msg.t === 'wSnap') worldsEngine.applyNetSnapshot(msg.s);
      else if (msg.t === 'boardSnap') boardEngine.applyNetBoardState(msg.s);
      else if (msg.t === 'score') handleScoreUpdate(msg.p);
      else if (msg.t === 'timer') handleTimerUpdate(msg.p);
      else if (msg.t === 'drama') showDramaBanner(msg.text);
      else if (msg.t === 'matchEnd') handleMatchEnd(msg.p, true);
      else if (msg.t === 'hub') { openHomeHub(true); }
    }
  }

  function renderOnlineIdentityStrip() {
    const prof = getLocalOnlineProfile();
    el.btnOnlineCycleCrest.innerHTML = crestHtml(prof.avatar, '#F05A30', 22, prof.photo);
    if (document.activeElement !== el.inputOnlineName) el.inputOnlineName.value = prof.name;

    const recent = Store.getRecentRooms();
    if (recent.length > 0 && el.recentRoomsWrap) {
      el.recentRoomsWrap.classList.remove('hidden');
      el.recentRoomsList.innerHTML = recent.map((r) => `
        <button class="roster-pill recent-room-pill" data-rcode="${esc(r.code)}" type="button">
          <span class="recent-room-code">${esc(r.code)}</span>
          <span class="recent-room-role">${r.role === 'host' ? 'Host' : 'Join'}</span>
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
      Store.saveIdentity(cleaned, slots[0].avatar, slots[0].photo);
      syncHubUI();
    }
    return getLocalOnlineProfile();
  }

  function renderOnlineUI(info) {
    const isConn = info.online;
    const isNeedPin = info.status === 'needPin';
    const vibeLabel = VIBE_LABELS[info.vibe] || 'Chill';

    if (isConn && app.hubMode !== 'multi') app.hubMode = Store.setHubMode('multi');

    el.dockOnlineDot.classList.toggle('live', isConn);
    el.dockOnline.classList.toggle('connected', isConn);
    el.dockOnlineLabel.textContent = isConn ? info.roomCode : (info.status === 'connecting' ? '...' : 'Online');

    el.liveRoomBar.classList.toggle('hidden', !isConn);
    if (isConn) {
      el.barRoomCode.textContent = `ROOM ${info.roomCode}`;
      el.barRoomPlayers.textContent = `${info.roster.length}/4`;
    }

    el.chatDock.classList.toggle('hidden', !isConn);
    if (isConn) {
      el.chatRoomLabel.textContent = `Room ${info.roomCode}`;
    } else {
      app.chatOpen = false;
      app.chatUnread = 0;
      el.chatPanel.classList.add('hidden');
      el.chatUnreadBadge.classList.add('hidden');
    }

    el.onlineEntryView.classList.toggle('hidden', isConn || isNeedPin);
    el.onlineLobbyView.classList.toggle('hidden', !isConn);
    el.onlinePinPrompt.classList.toggle('hidden', !isNeedPin);
    if (isNeedPin) setTimeout(() => el.inputUnlockPin.focus(), 40);
    if (!isConn && !isNeedPin) renderOnlineIdentityStrip();

    if (info.status === 'connecting') {
      el.onlineStatusBox.classList.remove('hidden', 'is-error');
      el.onlineStatusBox.textContent = `Connecting to ${info.roomCode}...`;
    } else if ((info.status === 'error' || isNeedPin) && info.errorMsg) {
      el.onlineStatusBox.classList.remove('hidden');
      el.onlineStatusBox.classList.toggle('is-error', info.status === 'error');
      el.onlineStatusBox.textContent = info.errorMsg;
    } else {
      el.onlineStatusBox.classList.add('hidden');
    }

    if (isConn) {
      el.lblRoomVibe.textContent = vibeLabel;
      el.lblRoomLocked.classList.toggle('hidden', !info.locked);
      const codeStr = String(info.roomCode || '');
      el.lblRoomCode.innerHTML = codeStr.length <= 6
        ? codeStr.split('').map((ch) => `<span class="code-tile">${esc(ch)}</span>`).join('')
        : `<span class="code-word-badge">${esc(codeStr)}</span>`;
      el.lblRoomCount.textContent = `PLAYERS (${info.roster.length}/4)`;
      el.lblRoomPing.textContent = info.role === 'host' ? 'HOST' : `${info.pingMs || '--'} ms`;

      const me = info.roster.find((p) => p.slot === info.localSlot);
      const amReady = !!(me && me.ready);
      el.btnToggleReady.classList.toggle('is-ready', amReady);
      el.btnToggleReady.textContent = amReady ? 'READY ✓' : 'READY';

      let seatsHtml = '';
      for (let s = 0; s < 4; s++) {
        const p = info.roster[s];
        if (p) {
          const roleTag = p.isHost ? 'HOST' : (p.slot === info.localSlot ? 'YOU' : `P${p.slot + 1}`);
          const readyTag = p.ready ? '<span class="seat-ready-tag">RDY</span>' : '';
          seatsHtml += `<div class="seat-row"><div class="seat-left">${crestHtml(p.avatar, p.color, 18, p.photo)}<span>${esc(p.name)}</span></div><div class="seat-badges">${readyTag}<span class="seat-role-tag">${roleTag}</span></div></div>`;
        } else {
          seatsHtml += `<div class="seat-row seat-empty"><div class="seat-left"><span class="seat-role-tag">Open</span></div></div>`;
        }
      }
      el.onlineRosterList.innerHTML = seatsHtml;

      const isHost = info.role === 'host';
      el.lblLoungeGamesTitle.textContent = isHost ? 'PLAY TOGETHER' : 'SUGGEST A GAME';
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
          else { sendRoomChat(`Play ${g.name}?`); showToast(`Suggested ${g.name}`); }
        });
      });
      el.lblRoomHint.textContent = isHost && info.roster.length < 2 ? `Share code "${info.roomCode}" with a friend.` : '';
      renderChatMessages();
    }
    if (app.hubOpen) syncHubUI();
  }

  const canvasEngine = window.createWhyntCanvasEngine(el.canvas, {
    onScoreUpdate: (payload) => { handleScoreUpdate(payload); if (online.isHost()) online.broadcast({ t: 'score', p: payload }); },
    onTimerUpdate: handleTimerUpdate,
    onDrama: (text) => { showDramaBanner(text); if (online.isHost()) online.broadcast({ t: 'drama', text }); },
    onNetInput: (p) => { if (online.isGuest()) online.sendToHost({ t: 'in', p }); },
    onMatchEnd: (payload) => { if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload }); handleMatchEnd(payload); }
  });

  const worldsEngine = window.createWhyntWorldsEngine(el.canvas, {
    onScoreUpdate: (payload) => { handleScoreUpdate(payload); if (online.isHost()) online.broadcast({ t: 'score', p: payload }); },
    onTimerUpdate: handleTimerUpdate,
    onDrama: (text) => { showDramaBanner(text); if (online.isHost()) online.broadcast({ t: 'drama', text }); },
    onNetInput: (p) => { if (online.isGuest()) online.sendToHost({ t: 'wIn', p }); },
    onMatchEnd: (payload) => { if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload }); handleMatchEnd(payload); }
  });

  const boardEngine = window.createWhyntBoardEngine(el.boardArena, {
    onScoreUpdate: (payload) => { handleScoreUpdate(payload); if (online.isHost()) online.broadcast({ t: 'score', p: payload }); },
    onTimerUpdate: (payload) => { handleTimerUpdate(payload); if (online.isHost()) online.broadcast({ t: 'timer', p: payload }); },
    onDrama: (text) => { showDramaBanner(text); if (online.isHost()) online.broadcast({ t: 'drama', text }); },
    onBoardSync: (s) => { if (online.isHost()) online.broadcast({ t: 'boardSnap', s }); },
    onNetBoardInput: (p) => { if (online.isGuest()) online.sendToHost({ t: 'boardIn', p }); },
    onReqBoardSync: () => { if (online.isGuest()) online.sendToHost({ t: 'reqBoardSync' }); },
    onTurnChange: handleBoardTurnChange,
    onMatchEnd: (payload) => { if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload }); handleMatchEnd(payload); }
  });

  Audio.bindIntensity(() => ({
    hubOpen: app.hubOpen,
    level: canvasEngine.state.active ? canvasEngine.getProgression().level : (worldsEngine.state.active ? 0.42 : 0.2)
  }));

  /* =====================================================================
   * 5. IN-GAME HUD & MATCH LAUNCHER
   * ===================================================================== */
  function syncHudStageBadge() {
    el.hudStageBadge.textContent = DIFF_LABELS[app.diffMode] || 'CHILL';
  }

  function buildArenaHud(game, roster) {
    el.hudGameTitle.textContent = game.name;
    el.hudRoundBadge.textContent = game.soloOnly ? 'SOLO' : 'R1';
    el.hudTimerBadge.textContent = game.engine === 'board' ? '∞' : '--:--';
    el.hudTimerBadge.className = 'hud-chip';
    syncHudStageBadge();
    if (app.cup) {
      el.hudCupBadge.textContent = `${app.cup.idx + 1}/${app.cup.lineup.length}`;
      el.hudCupBadge.classList.remove('hidden');
    } else {
      el.hudCupBadge.classList.add('hidden');
    }

    el.hudPlayersStrip.innerHTML = roster.map((p, idx) => `
      <div class="hud-player" id="hudSlot_${idx}" style="--slot-color:${p.color}">
        ${crestHtml(p.avatar, p.color, 16, p.photo)}
        <div class="hud-name">${esc(p.name)}</div>
        <span class="odometer-digit" id="hudScore_${idx}">0</span>
      </div>
    `).join('');
  }

  function handleTimerUpdate({ text, urgent, overdrive, round }) {
    if (round) el.hudRoundBadge.textContent = round;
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
      if (digit) digit.textContent = String(val);
      if (card && idx === scoredSlot) {
        card.classList.add('score-pop');
        setTimeout(() => card.classList.remove('score-pop'), 280);
      }
    });
  }

  function handleBoardTurnChange(turnIdx) {
    app.activeRoster.forEach((_, idx) => {
      const card = document.getElementById(`hudSlot_${idx}`);
      if (card) card.classList.toggle('turn-active', idx === turnIdx);
    });
  }

  function enterArenaChrome() {
    el.onlineModal.classList.add('hidden');
    app.hubOpen = false;
    el.homeHub.classList.add('hub-hidden');
    el.bottomDock.classList.add('hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.dramaBanner.classList.add('hidden');
    el.arenaHud.classList.remove('hidden');
    canvasEngine.stop();
    worldsEngine.stop();
    boardEngine.stop();
  }

  function startGuestOnlineMatch(msg) {
    Audio.wake();
    const game = getGame(msg.gameId);
    app.selectedGameId = game.id;
    app.diffMode = msg.diffMode || 'chill';
    app.activeRoster = msg.roster || [];
    app.activeScores = app.activeRoster.map(() => 0);

    enterArenaChrome();
    buildArenaHud(game, app.activeRoster);

    const mySlot = online.getLocalSlot();
    const idx = app.activeRoster.findIndex((p) => p.slot === mySlot);
    const effectiveSlot = idx >= 0 ? idx : mySlot;

    const launchGuest = () => {
      if (game.engine === 'canvas') {
        el.boardArena.classList.add('hidden');
        canvasEngine.initMatch({ gameId: game.id, roster: app.activeRoster, aiEnabled: false, diffMode: app.diffMode, targetScore: msg.targetScore || 3, netMode: 'guest', localSlot: effectiveSlot });
      } else if (game.engine === 'worlds') {
        el.boardArena.classList.add('hidden');
        worldsEngine.initMatch({ gameId: game.id, roster: app.activeRoster, aiEnabled: false, diffMode: app.diffMode, netMode: 'guest', localSlot: effectiveSlot });
      } else {
        canvasEngine.render();
        boardEngine.start({ gameId: game.id, roster: app.activeRoster, aiEnabled: false, diffMode: app.diffMode, netMode: 'guest', localSlot: effectiveSlot });
      }
    };
    runKineticIntro(game, app.activeRoster, launchGuest);
  }

  function startSelectedGame(gameId, { fromCup = false } = {}) {
    Audio.wake();
    const game = getGame(gameId);
    if (online.isGuest() && !game.soloOnly) { showToast('Waiting for Host!'); return; }

    const isHostOnline = online.isHost() && !game.soloOnly;
    if (isHostOnline && online.getInfo().roster.length < 2) {
      showToast(`Share code ${online.getInfo().roomCode} first!`);
      openOnlineModal();
      return;
    }

    app.selectedGameId = game.id;
    if (!fromCup) app.cup = null;

    let matchRoster;
    let aiEnabled = false;
    if (game.soloOnly) {
      matchRoster = [Store.getMatchRoster(1)[0]];
    } else if (isHostOnline) {
      matchRoster = online.getInfo().roster;
    } else if (app.cup) {
      matchRoster = app.cup.fullRoster;
      aiEnabled = app.cup.playerCount === 1;
    } else if (app.hubMode === 'solo') {
      matchRoster = Store.getMatchRoster(1);
      aiEnabled = true;
    } else {
      matchRoster = Store.getMatchRoster(app.localMultiCount);
    }

    if ((game.id === 'reversi' || game.id === 'reef') && matchRoster.length > 2) {
      matchRoster = matchRoster.slice(0, 2);
    }

    app.activeRoster = matchRoster;
    app.activeScores = matchRoster.map(() => 0);

    enterArenaChrome();
    buildArenaHud(game, matchRoster);

    const targetScore = 3;
    if (isHostOnline) {
      online.broadcast({ t: 'startGame', gameId: game.id, roster: matchRoster, diffMode: app.diffMode, targetScore });
    }

    const launchActual = () => {
      if (game.engine === 'canvas') {
        el.boardArena.classList.add('hidden');
        canvasEngine.initMatch({ gameId: game.id, roster: matchRoster, aiEnabled, diffMode: app.diffMode, targetScore, netMode: isHostOnline ? 'host' : 'local', localSlot: 0 });
      } else if (game.engine === 'worlds') {
        el.boardArena.classList.add('hidden');
        worldsEngine.initMatch({ gameId: game.id, roster: matchRoster, aiEnabled, diffMode: app.diffMode, netMode: isHostOnline ? 'host' : 'local', localSlot: 0 });
      } else {
        canvasEngine.render();
        boardEngine.start({ gameId: game.id, roster: matchRoster, aiEnabled, diffMode: app.diffMode, netMode: isHostOnline ? 'host' : 'local', localSlot: 0 });
      }
    };

    if (game.soloOnly) { launchActual(); return; }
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

    el.introKicker.textContent = online.isOnline() ? `ROOM ${online.getInfo().roomCode}` : (roster[1]?.isAi ? 'SOLO' : `${roster.length}P`);
    el.introRoster.innerHTML = roster.map((p) => `<span class="intro-player-pill">${crestHtml(p.avatar, p.color, 14, p.photo)}<span>${esc(p.name)}</span></span>`).join('');
    el.introGameName.textContent = game.name;
    el.introTip.textContent = game.tip;
    el.introOverlay.classList.remove('hidden');

    const seq = game.engine === 'board' ? ['READY', 'GO!'] : ['3', '2', '1', 'GO!'];
    let step = 0;
    function nextTick() {
      if (!app.introFinishFn) return;
      const val = seq[step];
      el.introCountdown.textContent = val;
      Audio.countdownTick(val === 'GO!');
      step++;
      if (step < seq.length) app.introTimer = setTimeout(nextTick, 330);
      else app.introTimer = setTimeout(() => { if (app.introFinishFn) app.introFinishFn(); }, 220);
    }
    nextTick();
  }

  function handleMatchEnd({ winnerIndex, scores, stageName, statText, recordCandidate }, fromRemote = false) {
    const game = getGame(app.selectedGameId);
    const roster = app.activeRoster;
    const winner = roster[winnerIndex] || roster[0];
    const saved = Store.recordMatch({ gameId: game.id, gameName: game.name, roster, winnerIndex, scores, statText, recordCandidate });

    let cupNext = false, cupDone = false;
    if (app.cup && !fromRemote) {
      app.cup.points[winnerIndex] = (app.cup.points[winnerIndex] || 0) + 1;
      app.cup.idx++;
      if (app.cup.idx < app.cup.lineup.length) cupNext = true;
      else cupDone = true;
    }

    const displayWinner = cupDone ? app.cup.fullRoster[app.cup.points.indexOf(Math.max(...app.cup.points))] : winner;
    el.victoryOrb.innerHTML = displayWinner.photo
      ? `<img src="${displayWinner.photo}" class="victory-orb-photo" alt="" />`
      : crestHtml(displayWinner.avatar, '#FFFFFF', 32);
    el.victoryOrb.style.background = `linear-gradient(145deg, ${displayWinner.color}, #141210)`;

    if (game.soloOnly) {
      el.victoryRankPill.textContent = saved.isNewRecord ? 'NEW BEST!' : 'NICE RUN!';
      el.victoryHeading.textContent = `${scores[0] || 0} pts`;
      el.victorySub.textContent = game.name;
    } else if (cupDone) {
      el.victoryRankPill.textContent = 'CUP CHAMPION';
      el.victoryHeading.textContent = `${displayWinner.name} wins!`;
      el.victorySub.textContent = `${app.cup.lineup.length}-Game Cup`;
    } else {
      el.victoryRankPill.textContent = saved.isNewRecord ? 'NEW RECORD!' : 'VICTORY';
      el.victoryHeading.textContent = `${winner.name} wins!`;
      el.victorySub.textContent = game.name;
    }

    el.victoryScoreStrip.innerHTML = roster.map((p, idx) => `
      <div class="vs-col">
        <span class="vs-name">${esc(p.name)}</span>
        <span class="vs-num" style="--slot-color:${p.color}">${scores[idx] || 0}</span>
      </div>
    `).join('');

    el.victoryStats.textContent = statText || '';
    if (saved.rivalry && roster.length === 2) {
      el.victoryH2H.textContent = `${roster[0].name} ${saved.rivalry.p1Wins} – ${saved.rivalry.p2Wins} ${roster[1].name}`;
      el.victoryH2H.classList.remove('hidden');
    } else {
      el.victoryH2H.classList.add('hidden');
    }

    if (app.cup) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = cupDone ? 'FINAL CUP' : `CUP ${app.cup.idx}/${app.cup.lineup.length}`;
      el.cupStripScores.innerHTML = app.cup.fullRoster.map((p, i) => `<span style="color:${p.color}">${esc(p.name)}: ${app.cup.points[i]}</span>`).join('');
    } else {
      el.victoryCupStrip.classList.add('hidden');
    }

    if (online.isGuest() && !game.soloOnly) {
      el.btnRematch.textContent = 'WAITING...';
      el.btnNextRandom.classList.add('hidden');
    } else if (cupNext) {
      el.btnRematch.textContent = 'NEXT GAME';
      el.btnNextRandom.classList.add('hidden');
    } else {
      el.btnRematch.textContent = 'AGAIN';
      el.btnNextRandom.classList.remove('hidden');
    }

    el.victoryBackdrop.classList.remove('hidden');
    launchConfetti(displayWinner.color);
    syncHubUI();
  }

  /* =====================================================================
   * 6. MOBILE HUB RENDERING (SWIPE SPOTLIGHT + PURE-ART 2-COL GRID)
   * ===================================================================== */
  function setHubMode(mode, { animate = true } = {}) {
    app.hubMode = Store.setHubMode(mode === 'multi' ? 'multi' : 'solo');
    syncHubUI(animate);
  }

  function openHomeHub(fromRemote = false) {
    if (app.introTimer) { clearTimeout(app.introTimer); app.introTimer = null; app.introFinishFn = null; }
    if (!fromRemote && online.isHost() && !app.hubOpen) online.broadcast({ t: 'hub' });
    app.hubOpen = true;
    app.cup = null;
    canvasEngine.stop();
    worldsEngine.stop();
    boardEngine.stop();
    canvasEngine.render();

    el.introOverlay.classList.add('hidden');
    el.dramaBanner.classList.add('hidden');
    el.arenaHud.classList.add('hidden');
    el.victoryBackdrop.classList.add('hidden');
    el.helpModal.classList.add('hidden');
    el.homeHub.classList.remove('hub-hidden');
    el.bottomDock.classList.remove('hidden');
    syncHubUI(false);
  }

  function buildSpotlight() {
    const featured = app.hubMode === 'solo'
      ? GAMES.filter((g) => g.featuredSolo)
      : GAMES.filter((g) => g.featuredMulti);

    el.heroCarousel.innerHTML = featured.map((g) => {
      const coverUrl = Art.getGameCoverUrl ? Art.getGameCoverUrl(g.id) : `assets/covers/${g.id}.webp?v=11`;
      return `
        <div class="spotlight-card" data-spot="${g.id}">
          <img class="spotlight-img" src="${coverUrl}" alt="${g.name}" />
          <div class="spotlight-scrim"></div>
          <div class="spotlight-footer">
            <span class="spotlight-title">${g.name}</span>
            <button class="spotlight-play-btn" type="button" data-play="${g.id}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 5 19 12 7 19V5Z" fill="currentColor"/></svg>
              <span>PLAY</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    el.heroDots.innerHTML = featured.map((_, i) => `<span class="sp-dot${i === 0 ? ' active' : ''}"></span>`).join('');

    el.heroCarousel.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('click', () => {
        Audio.glassClink(1.3);
        startSelectedGame(card.dataset.spot);
      });
    });
  }

  function buildHubGrid(animate = false) {
    const list = getGamesForMode(app.hubMode, app.hubMode === 'solo' ? app.soloCategory : 'all');
    el.hubGrid.innerHTML = '';
    list.forEach((g, idx) => {
      const badge = app.hubMode === 'solo' ? (g.soloOnly ? g.mpLabel : 'VS AI') : g.mpLabel;
      const coverUrl = Art.getGameCoverUrl ? Art.getGameCoverUrl(g.id) : `assets/covers/${g.id}.webp?v=11`;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.dataset.id = g.id;
      tile.style.setProperty('--stagger-i', String(idx));
      tile.className = `game-tile${animate ? ' card-enter' : ''}`;
      tile.innerHTML = `
        <img class="tile-cover-img" src="${coverUrl}" alt="${g.name}" loading="lazy" />
        <div class="tile-cover-fallback">${Art.getGameCoverSvg(g.id)}</div>
        <div class="tile-scrim"></div>
        <span class="tile-badge">${badge}</span>
        <span class="tile-title">${g.name}</span>
      `;
      const img = tile.querySelector('.tile-cover-img');
      if (img) img.addEventListener('error', () => { img.style.display = 'none'; });
      tile.addEventListener('click', () => {
        Audio.glassClink(1.3);
        startSelectedGame(g.id);
      });
      el.hubGrid.appendChild(tile);
    });
  }

  function syncHubUI(animateGrid = false) {
    const isNet = online.isOnline();
    const isSoloMode = app.hubMode === 'solo';
    const slot0 = Store.getSlotConfig()[0];
    const stats = Store.getSummaryStats();

    el.headerWinsCount.textContent = String(stats.playerWins);
    el.headerProfileAvatar.innerHTML = crestHtml(slot0.avatar, '#F05A30', 22, slot0.photo);
    el.headerProfileDot.classList.toggle('live', isNet);

    el.dockSolo.classList.toggle('active', isSoloMode && !isNet);
    el.dockLocal.classList.toggle('active', !isSoloMode && !isNet);
    el.dockOnline.classList.toggle('active', isNet);

    el.soloControlsWrap.classList.toggle('hidden', !isSoloMode);
    el.multiControlsWrap.classList.toggle('hidden', isSoloMode || isNet);
    el.multiRoomStrip.classList.toggle('hidden', isSoloMode || isNet);

    el.soloCategoryBar.querySelectorAll('.cat-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === app.soloCategory);
    });
    el.btnCycleDiff.textContent = DIFF_LABELS[app.diffMode] || 'CHILL';

    document.querySelectorAll('#hubCountPills .count-chip').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === app.localMultiCount);
    });

    const soundIcon = Art.getUiIcon(Audio.musicEnabled ? 'audioOn' : 'audioOff');
    el.headerSoundIcon.innerHTML = `<span class="ui-icon-svg" style="width:16px;height:16px;">${soundIcon}</span>`;
    el.btnHeaderSound.classList.toggle('active', Audio.musicEnabled);
    el.btnBezelMusic.innerHTML = `<span class="ui-icon-svg" style="width:16px;height:16px;">${soundIcon}</span>`;

    buildSpotlight();
    buildHubGrid(animateGrid);
  }

  /* =====================================================================
   * 7. 5-TO-50 SIMPLE ONBOARDING, VISUAL 4-DIGIT PIN & STORY
   * ===================================================================== */
  function setAuthError(msg = '') {
    el.authErrorBox.textContent = msg;
    el.authErrorBox.classList.toggle('hidden', !msg);
  }

  function renderPinDots(container, count, shake = false) {
    if (!container) return;
    container.querySelectorAll('.pin-dot').forEach((d, i) => d.classList.toggle('filled', i < count));
    if (shake) {
      container.classList.remove('pin-shake');
      void container.offsetWidth;
      container.classList.add('pin-shake');
    }
  }

  function updateCreatePinUI() {
    renderPinDots(el.pinDotsCreate, app.createPin.length);
    el.createPinDrawer.classList.toggle('hidden', !app.createPinOpen);
    el.pinToggleArrow.textContent = app.createPinOpen ? '▴' : '▾';
    if (app.createPin.length === 4) {
      el.lblCreatePinToggle.textContent = '🔒 4-Digit PIN Ready ✓';
      el.btnToggleCreatePin.classList.add('has-pin');
    } else if (app.createPin.length > 0) {
      el.lblCreatePinToggle.textContent = `🔒 Tap ${4 - app.createPin.length} more`;
      el.btnToggleCreatePin.classList.remove('has-pin');
    } else {
      el.lblCreatePinToggle.textContent = '🔒 Add 4-Digit PIN (Optional)';
      el.btnToggleCreatePin.classList.remove('has-pin');
    }
  }

  function setOnbView(view) {
    if (view !== 'passkey') app.onbPrevView = app.onbView;
    app.onbView = view;
    setAuthError('');

    el.onbPickerView.classList.toggle('hidden', view !== 'picker');
    el.onbPinView.classList.toggle('hidden', view !== 'pin');
    el.onbCreateView.classList.toggle('hidden', view !== 'create');
    el.onbModeView.classList.toggle('hidden', view !== 'mode');
    el.onbPasskeyView.classList.toggle('hidden', view !== 'passkey');

    if (view === 'picker') {
      el.welcomeTitle.textContent = "Who's Playing?";
      renderProfilePicker();
    } else if (view === 'pin') {
      const target = app.pinTargetAccount || { username: 'PLAYER', avatar: 'bolt', photo: null };
      el.welcomeTitle.textContent = 'Enter PIN';
      el.pinTargetName.textContent = target.username;
      el.pinTargetAvatar.innerHTML = target.photo ? `<img src="${target.photo}" class="avatar-ring-img" alt="" />` : crestHtml(target.avatar, '#F05A30', 30);
      app.loginPin = '';
      renderPinDots(el.pinDotsLogin, 0);
    } else if (view === 'create') {
      const savedCount = Store.getSavedAccounts().length;
      el.createBackWrap.classList.toggle('hidden', savedCount === 0 || app.onbEditExisting);
      el.welcomeTitle.textContent = app.onbEditExisting ? 'Your Profile' : 'New Player';
      el.btnCreateNext.textContent = app.onbEditExisting ? 'SAVE →' : 'NEXT →';
      renderWelcomeAvatarUI();
      updateCreatePinUI();
    } else if (view === 'mode') {
      const slot0 = Store.getSlotConfig()[0];
      el.welcomeTitle.textContent = 'How to Play?';
      el.modePlayerBadge.innerHTML = `${crestHtml(slot0.avatar, '#F05A30', 20, slot0.photo)}<span>${esc(slot0.name)}</span>`;
      const showJoin = !!app.onbPrefillRoom;
      el.welcomeJoinDrawer.classList.toggle('hidden', !showJoin);
      el.inputWelcomeRoomCode.value = showJoin ? app.onbPrefillRoom : '';
      el.inputWelcomeRoomPin.value = '';
    } else if (view === 'passkey') {
      el.welcomeTitle.textContent = 'Profile Key';
    }
  }

  function renderWelcomeAvatarUI() {
    if (app.welcomePhoto) {
      el.btnWelcomeCrestPreview.innerHTML = `<img src="${app.welcomePhoto}" class="avatar-ring-img" alt="" />`;
      el.btnRemoveAvatar.classList.remove('hidden');
    } else {
      el.btnWelcomeCrestPreview.innerHTML = `<span class="avatar-ring-crest">${Art.getEmblemSvg(app.welcomeAvatar)}</span>`;
      el.btnRemoveAvatar.classList.add('hidden');
    }
    el.welcomeAvatarPicker.innerHTML = Store.AVATARS.map((av) => `
      <button type="button" class="avatar-opt ${!app.welcomePhoto && app.welcomeAvatar === av ? 'selected' : ''}" data-wav="${av}">
        ${crestHtml(av, !app.welcomePhoto && app.welcomeAvatar === av ? '#FF7B54' : 'currentColor', 16)}
      </button>
    `).join('');
    el.welcomeAvatarPicker.querySelectorAll('[data-wav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.welcomeAvatar = btn.dataset.wav;
        app.welcomePhoto = null;
        Audio.glassClink(1.3);
        renderWelcomeAvatarUI();
      });
    });
  }

  function renderProfilePicker() {
    const accounts = Store.getSavedAccounts();
    const tiles = accounts.map((acc) => `
      <button type="button" class="profile-tile" data-accname="${esc(acc.username)}" data-haspin="${acc.hasPasscode ? '1' : '0'}">
        <span class="profile-tile-avatar">
          ${acc.photo ? `<img src="${acc.photo}" alt="" />` : crestHtml(acc.avatar, '#F05A30', 28)}
          ${acc.hasPasscode ? '<span class="profile-pin-badge">PIN</span>' : ''}
        </span>
        <span class="profile-tile-name">${esc(acc.username)}</span>
        <span class="profile-tile-meta">${acc.wins}W</span>
      </button>
    `).join('');
    el.onbProfileGrid.innerHTML = tiles + `
      <button type="button" class="profile-tile profile-tile-new" id="btnTileNewPlayer">
        <span class="profile-tile-avatar profile-tile-plus">+</span>
        <span class="profile-tile-name">New</span>
        <span class="profile-tile-meta">Add player</span>
      </button>
    `;

    el.onbProfileGrid.querySelectorAll('.profile-tile[data-accname]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const uname = btn.dataset.accname;
        const acc = accounts.find((a) => a.username === uname);
        Audio.glassClink(1.25);
        if (btn.dataset.haspin !== '1') {
          const res = await Store.loginAccount({ username: uname, passcode: '' });
          if (res.ok) {
            Audio.stageEscalate();
            if (app.onbPrefillRoom) setOnbView('mode');
            else { el.welcomeModal.classList.add('hidden'); setHubMode(res.account.favoriteMode); showToast(`Hi ${res.account.username}!`); }
          } else setAuthError(res.error);
        } else {
          app.pinTargetAccount = acc || { username: uname, avatar: 'bolt', photo: null };
          setOnbView('pin');
        }
      });
    });

    const newBtn = $('btnTileNewPlayer');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        Audio.glassClink(1.25);
        app.onbEditExisting = false;
        app.welcomeAvatar = Store.AVATARS[Math.floor(Math.random() * 6)];
        app.welcomePhoto = null;
        app.createPin = '';
        app.createPinOpen = false;
        el.inputWelcomeName.value = '';
        el.accountSignedInBar.classList.add('hidden');
        setOnbView('create');
      });
    }
  }

  async function handleLoginPinDigit(digit) {
    if (app.pinBusy || app.loginPin.length >= 4) return;
    app.loginPin += digit;
    Audio.glassClink(1.15 + app.loginPin.length * 0.08);
    setAuthError('');
    renderPinDots(el.pinDotsLogin, app.loginPin.length);
    if (app.loginPin.length === 4) {
      app.pinBusy = true;
      const res = await Store.loginAccount({ username: app.pinTargetAccount?.username || '', passcode: app.loginPin });
      app.pinBusy = false;
      if (!res.ok) {
        Audio.errorBuzz();
        setAuthError(res.error);
        app.loginPin = '';
        renderPinDots(el.pinDotsLogin, 0, true);
        return;
      }
      Audio.stageEscalate();
      if (app.onbPrefillRoom) setOnbView('mode');
      else { el.welcomeModal.classList.add('hidden'); setHubMode(res.account.favoriteMode); showToast(`Hi ${res.account.username}!`); }
    }
  }

  function openWelcomeModal(allowClose = true, prefillRoom = '', forceView = '') {
    const acc = Store.getCurrentAccount();
    const savedAccounts = Store.getSavedAccounts();
    const slot0 = Store.getSlotConfig()[0];
    app.onbAllowClose = allowClose;
    app.onbPrefillRoom = prefillRoom || '';
    app.createPin = '';
    app.createPinOpen = false;
    app.loginPin = '';
    app.pinBusy = false;
    el.btnCloseWelcome.classList.toggle('hidden', !allowClose);

    if (forceView === 'picker' && savedAccounts.length > 0) {
      app.onbEditExisting = false;
      setOnbView('picker');
    } else if (acc) {
      app.onbEditExisting = true;
      app.welcomeAvatar = acc.avatar;
      app.welcomePhoto = acc.photo || null;
      el.inputWelcomeName.value = acc.username;
      el.accountSignedInBar.classList.remove('hidden');
      setOnbView('create');
    } else if (savedAccounts.length > 0 && !forceView) {
      app.onbEditExisting = false;
      setOnbView('picker');
    } else {
      app.onbEditExisting = false;
      app.welcomeAvatar = slot0.avatar;
      app.welcomePhoto = slot0.photo || null;
      el.inputWelcomeName.value = (slot0.name === 'PLAYER 1' && !Store.isOnboarded()) ? '' : slot0.name;
      el.accountSignedInBar.classList.add('hidden');
      setOnbView('create');
    }
    el.welcomeModal.classList.remove('hidden');
  }

  async function advanceFromCreateStep() {
    Audio.wake();
    setAuthError('');
    const raw = String(el.inputWelcomeName.value || '').trim();
    if (raw.length < 2) {
      setAuthError('Type your name (2+ letters)');
      Audio.errorBuzz();
      el.inputWelcomeName.focus();
      return;
    }
    if (app.createPin.length > 0 && app.createPin.length < 4) {
      setAuthError('Finish 4 numbers or tap SKIP');
      Audio.errorBuzz();
      renderPinDots(el.pinDotsCreate, app.createPin.length, true);
      return;
    }

    const existingAcc = Store.getCurrentAccount();
    if (existingAcc && existingAcc.username === raw.toUpperCase() && app.createPin.length === 0) {
      Store.updateCurrentProfile({ avatar: app.welcomeAvatar, photo: app.welcomePhoto, favoriteMode: app.hubMode });
    } else {
      const res = await Store.registerAccount({
        username: raw, passcode: app.createPin, avatar: app.welcomeAvatar, photo: app.welcomePhoto, favoriteMode: app.hubMode
      });
      if (!res.ok) { setAuthError(res.error); Audio.errorBuzz(); return; }
    }
    Audio.stageEscalate();
    syncHubUI(false);
    setOnbView('mode');
  }

  // Story & Requests Sheet
  function setStoryTab(tab) {
    app.storyTab = tab === 'requests' ? 'requests' : 'about';
    el.storyTabBar.querySelectorAll('.sheet-tab').forEach((b) => b.classList.toggle('active', b.dataset.storytab === app.storyTab));
    el.storyAboutView.classList.toggle('hidden', app.storyTab !== 'about');
    el.storyRequestsView.classList.toggle('hidden', app.storyTab !== 'requests');
    if (app.storyTab === 'requests') {
      if (!el.inputReqAuthor.value.trim()) el.inputReqAuthor.value = Store.getSlotConfig()[0].name;
      renderFeatureRequests();
    }
  }

  function openStoryModal(tab = 'about') {
    Audio.glassClink(1.2);
    el.storyReqStatus.classList.add('hidden');
    setStoryTab(tab);
    el.storyModal.classList.remove('hidden');
  }

  function renderFeatureRequests() {
    const list = Store.getFeatureRequests();
    el.storyRequestList.innerHTML = list.map((r) => `
      <div class="req-card">
        <button type="button" class="req-vote-btn ${r.voted ? 'voted' : ''}" data-reqvote="${esc(r.id)}">
          <span class="req-vote-arrow">▲</span>
          <span class="req-vote-num">${Number(r.votes) || 0}</span>
        </button>
        <div class="req-card-body">
          <div class="req-card-top">
            <span class="req-cat-pill">${esc(r.category)}</span>
            <span class="req-author">${esc(r.author)}</span>
          </div>
          <div class="req-title">${esc(r.title)}</div>
          <p class="req-details">${esc(r.details)}</p>
        </div>
      </div>
    `).join('');
    el.storyRequestList.querySelectorAll('[data-reqvote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.upvoteFeatureRequest(btn.dataset.reqvote);
        Audio.glassClink(1.3);
        renderFeatureRequests();
      });
    });
  }

  function openSquadModal() {
    app.draftCount = app.localMultiCount;
    app.draftSlots = Store.getSlotConfig();
    app.focusedSlotIdx = 0;
    renderSquadModal();
    el.squadModal.classList.remove('hidden');
  }

  function renderSquadModal() {
    document.querySelectorAll('#modalCountPills .mcount-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.count) === app.draftCount));
    el.playerSetupGrid.innerHTML = Array.from({ length: app.draftCount }, (_, idx) => {
      const meta = Store.PLAYER_SLOTS[idx];
      const slot = app.draftSlots[idx];
      return `
        <div class="setup-player-card" style="--slot-color:${meta.color}">
          <span class="role-tag">PLAYER ${idx + 1}</span>
          <input class="game-input" data-slot="${idx}" type="text" maxlength="14" value="${esc(slot.name)}" autocomplete="off" />
          <div class="avatar-picker">
            ${Store.AVATARS.map((av) => `<button type="button" class="avatar-opt ${slot.avatar === av ? 'selected' : ''}" data-slot="${idx}" data-av="${av}">${crestHtml(av, slot.avatar === av ? meta.color : 'currentColor', 15)}</button>`).join('')}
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
      btn.addEventListener('click', () => { app.draftSlots[Number(btn.dataset.slot)].avatar = btn.dataset.av; Audio.glassClink(1.3); renderSquadModal(); });
    });
    const saved = Store.getAllPlayers().slice(0, 6);
    el.savedRosterWrap.classList.toggle('hidden', saved.length === 0);
    if (saved.length > 0) {
      el.savedRosterList.innerHTML = saved.map((p) => `<button class="roster-pill" data-name="${esc(p.name)}" data-av="${p.avatar}" type="button">${crestHtml(p.avatar, '#F05A30', 14, p.photo)}<span>${esc(p.name)}</span></button>`).join('');
      el.savedRosterList.querySelectorAll('.roster-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          const t = Math.min(app.focusedSlotIdx, app.draftCount - 1);
          app.draftSlots[t].name = pill.dataset.name;
          app.draftSlots[t].avatar = pill.dataset.av;
          renderSquadModal();
        });
      });
    }
  }

  function renderLeaderboard() {
    document.querySelectorAll('.lb-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === app.lbTab));
    const s = Store.getSummaryStats();
    el.lbSummaryGrid.innerHTML = `
      <div class="lb-kpi"><span class="lb-kpi-label">Plays</span><span class="lb-kpi-val accent">${s.totalPlayed}</span></div>
      <div class="lb-kpi"><span class="lb-kpi-label">Wins</span><span class="lb-kpi-val">${s.playerWins}</span></div>
      <div class="lb-kpi"><span class="lb-kpi-label">Rate</span><span class="lb-kpi-val">${s.playerPlayed > 0 ? `${s.winRate}%` : '—'}</span></div>
      <div class="lb-kpi"><span class="lb-kpi-label">Streak</span><span class="lb-kpi-val brass">${s.bestStreak}</span></div>
    `;
    if (app.lbTab === 'players') {
      const list = Store.getAllPlayers();
      el.lbContent.innerHTML = !list.length
        ? '<div class="lb-empty">Play a game to earn ranks!</div>'
        : list.slice(0, 10).map((p, idx) => `
            <div class="lb-row">
              <div class="lb-row-left">
                <span class="lb-rank">${idx + 1}</span>
                ${crestHtml(p.avatar, Store.PLAYER_SLOTS[idx % 4].color, 18, p.photo)}
                <div><div class="lb-name">${esc(p.name)}</div><div class="lb-sub">${Store.getRank(p.xp)} · ${p.gamesPlayed} played</div></div>
              </div>
              <div class="lb-val">${p.wins}W</div>
            </div>
          `).join('');
    } else if (app.lbTab === 'records') {
      el.lbContent.innerHTML = GAMES.map((g) => {
        const rec = Store.getRecord(g.id);
        return `<div class="lb-row"><div class="lb-row-left"><div><div class="lb-name">${g.name}</div><div class="lb-sub">${rec ? esc(rec.holder) : 'No record yet'}</div></div></div><div class="lb-val">${rec ? esc(rec.label) : '—'}</div></div>`;
      }).join('');
    } else {
      const hist = Store.getHistory();
      el.lbContent.innerHTML = !hist.length
        ? '<div class="lb-empty">No matches yet.</div>'
        : hist.slice(0, 10).map((h) => `<div class="lb-row"><div class="lb-row-left"><div><div class="lb-name">${esc(h.gameName)}</div><div class="lb-sub">${esc(h.winnerName)} won</div></div></div><div class="lb-val">${(h.players || []).map((x) => (typeof x === 'object' ? x.score : '')).filter((v) => v !== '').join('–')}</div></div>`).join('');
    }
  }

  function shuffleCupLineup() {
    app.cupDraftLineup = [...MULTI_GAMES].sort(() => Math.random() - 0.5).slice(0, app.cupDraftLen).map((g) => g.id);
    document.querySelectorAll('.cup-len-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.len) === app.cupDraftLen));
    document.querySelectorAll('#cupCountPills .cup-mode-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.count) === app.cupDraftCount));
    el.cupLineupList.innerHTML = app.cupDraftLineup.map((id, i) => `<span class="cup-pill">${i + 1}. ${getGame(id).name}</span>`).join('');
  }

  function openHelpModal() {
    const game = getGame(app.selectedGameId);
    canvasEngine.setPaused(true);
    worldsEngine.setPaused(true);
    el.helpGameSub.textContent = game.name.toUpperCase();
    el.helpBody.innerHTML = `<div class="help-box">${game.guide}</div><div class="help-box">${game.tip}</div>`;
    el.helpModal.classList.remove('hidden');
  }

  function closeHelpModal() {
    el.helpModal.classList.add('hidden');
    canvasEngine.setPaused(false);
    worldsEngine.setPaused(false);
  }

  function openOnlineModal() {
    Audio.glassClink(1.2);
    renderOnlineUI(online.getInfo());
    el.onlineModal.classList.remove('hidden');
  }

  function openLeaderboardModal() {
    Audio.glassClink(1.2);
    renderLeaderboard();
    el.leaderboardModal.classList.remove('hidden');
  }

  function toggleMusic() {
    Audio.toggleMusic();
    if (Audio.musicEnabled) Audio.glassClink(1.25);
    syncHubUI(false);
  }

  function setDiffModeLive(nextMode) {
    app.diffMode = Store.setDiffMode(nextMode);
    canvasEngine.setDifficulty(app.diffMode);
    worldsEngine.setDifficulty(app.diffMode);
    boardEngine.setDifficulty(app.diffMode);
    syncHubUI(false);
    syncHudStageBadge();
    showToast(DIFF_LABELS[app.diffMode]);
  }

  /* =====================================================================
   * 8. EVENT WIRING & BOOTSTRAP
   * ===================================================================== */
  el.brandLogoStage.addEventListener('click', () => {
    Audio.wake();
    Audio.glassClink(1.45);
    el.brandLogoStage.classList.remove('logo-pulse');
    void el.brandLogoStage.offsetWidth;
    el.brandLogoStage.classList.add('logo-pulse');
    el.homeHub.scrollTo({ top: 0, behavior: 'smooth' });
  });
  el.btnHeaderWins.addEventListener('click', openLeaderboardModal);
  el.btnHeaderSound.addEventListener('click', toggleMusic);
  el.btnHeaderProfile.addEventListener('click', () => {
    Audio.glassClink(1.2);
    if (online.isOnline()) openOnlineModal();
    else openWelcomeModal(true);
  });

  // Spotlight dot sync on swipe
  el.heroCarousel.addEventListener('scroll', () => {
    const w = el.heroCarousel.clientWidth || 1;
    const idx = Math.round(el.heroCarousel.scrollLeft / (w + 12));
    el.heroDots.querySelectorAll('.sp-dot').forEach((d, i) => d.classList.toggle('active', i === idx));
  }, { passive: true });

  // Floating Bottom Dock
  el.dockSolo.addEventListener('click', () => {
    if (online.isOnline()) { showToast('Leave room to play Solo'); return; }
    Audio.glassClink(1.25);
    setHubMode('solo', { animate: true });
    el.homeHub.scrollTo({ top: 0, behavior: 'smooth' });
  });
  el.dockLocal.addEventListener('click', () => {
    Audio.glassClink(1.25);
    setHubMode('multi', { animate: true });
    el.homeHub.scrollTo({ top: 0, behavior: 'smooth' });
  });
  el.dockOnline.addEventListener('click', openOnlineModal);
  el.dockLeaderboard.addEventListener('click', openLeaderboardModal);
  el.dockStory.addEventListener('click', () => openStoryModal('about'));

  // Categories, Difficulty & Local Count
  el.soloCategoryBar.querySelectorAll('.cat-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      Audio.glassClink(1.2);
      app.soloCategory = Store.setSoloCategory(btn.dataset.cat || 'all');
      syncHubUI(true);
    });
  });
  el.btnCycleDiff.addEventListener('click', () => {
    const next = DIFF_ORDER[(DIFF_ORDER.indexOf(app.diffMode) + 1) % DIFF_ORDER.length];
    Audio.glassClink(1.2);
    setDiffModeLive(next);
  });
  el.hudStageBadge.addEventListener('click', () => {
    if (online.isGuest()) return;
    const next = DIFF_ORDER[(DIFF_ORDER.indexOf(app.diffMode) + 1) % DIFF_ORDER.length];
    Audio.glassClink(1.2);
    setDiffModeLive(next);
  });

  document.querySelectorAll('#hubCountPills .count-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.localMultiCount = Math.max(2, Number(btn.dataset.count) || 2);
      Store.setPlayerCount(app.localMultiCount);
      Audio.glassClink(1.25);
      syncHubUI(false);
    });
  });
  el.btnEditLocalSquad.addEventListener('click', () => { Audio.glassClink(1.2); openSquadModal(); });

  el.hubQuickJoinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = online.cleanCode(el.inputHubQuickRoom.value);
    if (code.length < 3) { showToast('Enter room code'); el.inputHubQuickRoom.focus(); return; }
    el.inputHubQuickRoom.value = '';
    el.inputRoomCode.value = code;
    openOnlineModal();
    online.joinRoom(code, getLocalOnlineProfile());
  });
  el.btnStripCreateRoom.addEventListener('click', () => { openOnlineModal(); setTimeout(() => el.inputHostRoomCode?.focus(), 60); });

  // In-game bar
  el.btnBezelHome.addEventListener('click', () => { Audio.glassClink(1.1); openHomeHub(); });
  el.btnBezelRestart.addEventListener('click', () => { Audio.glassClink(1.25); startSelectedGame(app.selectedGameId, { fromCup: !!app.cup }); });
  el.btnBezelMusic.addEventListener('click', toggleMusic);
  el.btnBezelHelp.addEventListener('click', () => { Audio.glassClink(1.15); openHelpModal(); });
  el.btnCloseHelp.addEventListener('click', closeHelpModal);
  el.btnHelpResume.addEventListener('click', closeHelpModal);
  el.btnSkipIntro.addEventListener('click', () => { if (app.introFinishFn) app.introFinishFn(); });

  // Onboarding & 4-Digit PIN Keypad
  el.btnCloseWelcome.addEventListener('click', () => el.welcomeModal.classList.add('hidden'));
  el.btnPinBack.addEventListener('click', () => { Audio.glassClink(1.1); setOnbView('picker'); });
  el.btnCreateBack.addEventListener('click', () => { Audio.glassClink(1.1); setOnbView('picker'); });
  el.btnModeBack.addEventListener('click', () => { Audio.glassClink(1.1); app.onbEditExisting = true; setOnbView('create'); });
  el.btnShowPasskeyDrawer.addEventListener('click', () => { Audio.glassClink(1.15); setOnbView('passkey'); });
  el.btnOpenTransferFromEdit.addEventListener('click', () => { Audio.glassClink(1.15); setOnbView('passkey'); });
  el.btnPasskeyBack.addEventListener('click', () => { Audio.glassClink(1.1); setOnbView(app.onbPrevView || 'picker'); });

  el.btnToggleCreatePin.addEventListener('click', () => {
    app.createPinOpen = !app.createPinOpen;
    Audio.glassClink(1.15);
    updateCreatePinUI();
  });

  el.pinKeypadLogin.addEventListener('click', (e) => {
    const btn = e.target.closest('.pin-key');
    if (!btn) return;
    if (btn.dataset.digit !== undefined) handleLoginPinDigit(btn.dataset.digit);
    else if (btn.dataset.fn === 'clear') { app.loginPin = ''; setAuthError(''); renderPinDots(el.pinDotsLogin, 0); }
    else if (btn.dataset.fn === 'back') { app.loginPin = app.loginPin.slice(0, -1); renderPinDots(el.pinDotsLogin, app.loginPin.length); }
  });

  el.pinKeypadCreate.addEventListener('click', (e) => {
    const btn = e.target.closest('.pin-key');
    if (!btn) return;
    if (btn.dataset.digit !== undefined && app.createPin.length < 4) {
      app.createPin += btn.dataset.digit;
      Audio.glassClink(1.15 + app.createPin.length * 0.08);
      setAuthError('');
      updateCreatePinUI();
    } else if (btn.dataset.fn === 'clear') {
      app.createPin = '';
      app.createPinOpen = false;
      setAuthError('');
      updateCreatePinUI();
    } else if (btn.dataset.fn === 'back') {
      app.createPin = app.createPin.slice(0, -1);
      updateCreatePinUI();
    }
  });

  const triggerPhoto = () => el.inputAvatarFile.click();
  el.btnWelcomeCrestPreview.addEventListener('click', triggerPhoto);
  el.btnUploadAvatar.addEventListener('click', triggerPhoto);
  el.btnRemoveAvatar.addEventListener('click', () => { app.welcomePhoto = null; renderWelcomeAvatarUI(); });
  el.inputAvatarFile.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    el.inputAvatarFile.value = '';
    if (!file) return;
    try {
      app.welcomePhoto = await Store.processAvatarFile(file);
      Audio.powerUpGood();
      renderWelcomeAvatarUI();
      showToast('Photo ready!');
    } catch (err) {
      setAuthError(err.message || 'Could not load photo');
    }
  });

  el.btnCreateNext.addEventListener('click', advanceFromCreateStep);
  el.inputWelcomeName.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); advanceFromCreateStep(); } });

  el.btnChooseSolo.addEventListener('click', () => {
    Store.updateCurrentProfile({ favoriteMode: 'solo' });
    Audio.stageEscalate();
    el.welcomeModal.classList.add('hidden');
    setHubMode('solo', { animate: true });
  });
  el.btnChooseMulti.addEventListener('click', () => {
    Store.updateCurrentProfile({ favoriteMode: 'multi' });
    Audio.stageEscalate();
    el.welcomeModal.classList.add('hidden');
    setHubMode('multi', { animate: true });
  });
  el.btnChooseJoin.addEventListener('click', () => {
    Audio.glassClink(1.25);
    el.welcomeJoinDrawer.classList.remove('hidden');
    setTimeout(() => el.inputWelcomeRoomCode.focus(), 40);
  });
  el.btnWelcomeCreateOnline.addEventListener('click', () => {
    Store.updateCurrentProfile({ favoriteMode: 'multi' });
    el.welcomeModal.classList.add('hidden');
    setHubMode('multi', { animate: false });
    openOnlineModal();
  });

  function submitWelcomeJoin() {
    const code = online.cleanCode(el.inputWelcomeRoomCode.value);
    if (code.length < 3) { setAuthError('Type room code (3+ chars)'); el.inputWelcomeRoomCode.focus(); return; }
    Store.updateCurrentProfile({ favoriteMode: 'multi' });
    el.welcomeModal.classList.add('hidden');
    setHubMode('multi', { animate: false });
    el.inputRoomCode.value = code;
    openOnlineModal();
    online.joinRoom(code, getLocalOnlineProfile(), el.inputWelcomeRoomPin.value || '');
  }
  el.btnWelcomeJoinGo.addEventListener('click', submitWelcomeJoin);
  el.inputWelcomeRoomCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitWelcomeJoin(); } });

  el.btnAccountLogout.addEventListener('click', () => {
    Store.logoutAccount();
    syncHubUI(false);
    openWelcomeModal(true, '', 'picker');
  });
  el.btnCopyPasskey.addEventListener('click', () => {
    const key = Store.exportAccountCode();
    if (!key) return;
    navigator.clipboard?.writeText(key).catch(() => {});
    showToast('Profile Key copied!');
  });
  el.btnImportPasskey.addEventListener('click', () => {
    const res = Store.importAccountCode(el.inputImportPasskey.value);
    if (!res.ok) { setAuthError(res.error); return; }
    el.inputImportPasskey.value = '';
    el.welcomeModal.classList.add('hidden');
    setHubMode(res.account.favoriteMode);
    showToast(`Loaded ${res.account.username}!`);
  });

  // Story & Requests
  el.btnCloseStory.addEventListener('click', () => el.storyModal.classList.add('hidden'));
  el.storyModal.addEventListener('click', (e) => { if (e.target === el.storyModal) el.storyModal.classList.add('hidden'); });
  el.storyTabBar.querySelectorAll('.sheet-tab').forEach((btn) => {
    btn.addEventListener('click', () => { Audio.glassClink(1.15); setStoryTab(btn.dataset.storytab); });
  });
  el.btnStoryGoRequests.addEventListener('click', () => { setStoryTab('requests'); setTimeout(() => el.inputReqTitle.focus(), 50); });
  el.storyReqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await Store.submitFeatureRequest({
      author: el.inputReqAuthor.value, category: el.selectReqCategory.value,
      title: el.inputReqTitle.value, details: el.inputReqDetails.value
    });
    if (!res.ok) {
      el.storyReqStatus.textContent = res.error;
      el.storyReqStatus.className = 'req-msg is-err';
      return;
    }
    Audio.powerUpGood();
    el.inputReqTitle.value = '';
    el.inputReqDetails.value = '';
    el.storyReqStatus.textContent = 'Added to Wishlist!';
    el.storyReqStatus.className = 'req-msg is-ok';
    renderFeatureRequests();
  });

  // Squad, Online, Chat, Ranks, Cup, Victory
  el.btnCloseSquad.addEventListener('click', () => el.squadModal.classList.add('hidden'));
  document.querySelectorAll('#modalCountPills .mcount-btn').forEach((b) => b.addEventListener('click', () => { app.draftCount = Number(b.dataset.count); renderSquadModal(); }));
  el.btnSavePlayers.addEventListener('click', () => { Store.saveSetup(app.draftCount, app.draftSlots); app.localMultiCount = app.draftCount; el.squadModal.classList.add('hidden'); syncHubUI(false); showToast('Saved!'); });

  function flashCopied(btn) {
    const orig = btn.textContent;
    btn.textContent = 'Copied ✓';
    btn.classList.add('btn-copied');
    setTimeout(() => { btn.textContent = orig; btn.classList.remove('btn-copied'); }, 1500);
  }
  function copyInvite(btn) {
    const url = online.getInfo().inviteUrl;
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    if (btn) flashCopied(btn);
    showToast('Invite link copied!');
  }

  el.btnBarLounge.addEventListener('click', openOnlineModal);
  el.btnBarCopyLink.addEventListener('click', () => copyInvite(el.btnBarCopyLink));
  el.btnBarChat.addEventListener('click', () => setChatOpen(true));
  el.btnCloseOnline.addEventListener('click', () => el.onlineModal.classList.add('hidden'));
  el.btnRoomPickGame.addEventListener('click', () => el.onlineModal.classList.add('hidden'));
  el.btnOnlineCycleCrest.addEventListener('click', () => {
    const slots = Store.getSlotConfig();
    Store.saveIdentity(slots[0].name, Store.AVATARS[(Store.AVATARS.indexOf(slots[0].avatar) + 1) % Store.AVATARS.length], null);
    renderOnlineIdentityStrip(); syncHubUI(false);
  });
  el.inputOnlineName.addEventListener('blur', saveInlineOnlineProfile);
  el.createVibePills.querySelectorAll('.vibe-chip').forEach((b) => b.addEventListener('click', () => {
    app.createVibe = b.dataset.vibe;
    el.createVibePills.querySelectorAll('.vibe-chip').forEach((p) => p.classList.toggle('active', p.dataset.vibe === app.createVibe));
  }));
  el.btnCreateRoom.addEventListener('click', () => {
    Audio.wake(); Audio.stageEscalate();
    app.diffMode = Store.setDiffMode(VIBE_TO_DIFF[app.createVibe] || 'chill');
    online.hostRoom(saveInlineOnlineProfile(), app.createVibe, el.inputHostRoomCode.value, el.inputHostRoomPin.value);
  });
  el.btnJoinRoom.addEventListener('click', () => { Audio.wake(); online.joinRoom(el.inputRoomCode.value, saveInlineOnlineProfile(), el.inputJoinPin.value); });
  el.inputRoomCode.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); online.joinRoom(el.inputRoomCode.value, saveInlineOnlineProfile(), el.inputJoinPin.value); } });
  el.btnUnlockRoom.addEventListener('click', () => online.submitPin(el.inputUnlockPin.value, saveInlineOnlineProfile()));
  el.btnCopyRoomCode.addEventListener('click', () => { navigator.clipboard?.writeText(online.getInfo().roomCode || '').catch(() => {}); flashCopied(el.btnCopyRoomCode); });
  el.btnCopyInviteLink.addEventListener('click', () => copyInvite(el.btnCopyInviteLink));
  el.btnShareInvite.addEventListener('click', async () => {
    const info = online.getInfo();
    if (navigator.share && info.inviteUrl) { try { await navigator.share({ title: `WHYNT Room ${info.roomCode}`, url: info.inviteUrl }); return; } catch (e) {} }
    copyInvite(el.btnShareInvite);
  });
  el.btnToggleReady.addEventListener('click', () => { Audio.powerUpGood(); online.toggleReady(); });
  el.btnLoungeChat.addEventListener('click', () => { el.onlineModal.classList.add('hidden'); setChatOpen(true); });
  el.btnLeaveRoom.addEventListener('click', () => { online.leaveRoom(); app.chatLog = []; renderChatMessages(); el.onlineModal.classList.add('hidden'); });

  function setChatOpen(open) {
    app.chatOpen = !!open;
    el.chatPanel.classList.toggle('hidden', !app.chatOpen);
    if (app.chatOpen) { app.chatUnread = 0; el.chatUnreadBadge.classList.add('hidden'); renderChatMessages(); setTimeout(() => el.chatInput.focus(), 40); }
  }
  el.btnChatToggle.addEventListener('click', () => setChatOpen(!app.chatOpen));
  el.btnCloseChat.addEventListener('click', () => setChatOpen(false));
  el.chatForm.addEventListener('submit', (e) => { e.preventDefault(); if (el.chatInput.value.trim()) { sendRoomChat(el.chatInput.value); el.chatInput.value = ''; } });
  el.chatQuickBar.querySelectorAll('.quick-chip').forEach((b) => b.addEventListener('click', () => sendRoomChat(b.dataset.msg)));

  el.btnCloseLeaderboard.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  el.btnLbDone.addEventListener('click', () => el.leaderboardModal.classList.add('hidden'));
  document.querySelectorAll('.lb-tab').forEach((t) => t.addEventListener('click', () => { app.lbTab = t.dataset.tab; renderLeaderboard(); }));
  el.btnResetStats.addEventListener('click', () => { Store.clearAllStats(); renderLeaderboard(); syncHubUI(false); showToast('Stats reset'); });

  el.btnOpenCup.addEventListener('click', () => {
    app.cupDraftCount = online.isHost() ? Math.max(2, online.getInfo().roster.length) : app.localMultiCount;
    shuffleCupLineup();
    el.cupModal.classList.remove('hidden');
  });
  el.btnCloseCup.addEventListener('click', () => el.cupModal.classList.add('hidden'));
  document.querySelectorAll('.cup-len-btn').forEach((b) => b.addEventListener('click', () => { app.cupDraftLen = Number(b.dataset.len); shuffleCupLineup(); }));
  document.querySelectorAll('#cupCountPills .cup-mode-btn').forEach((b) => b.addEventListener('click', () => { app.cupDraftCount = Number(b.dataset.count); shuffleCupLineup(); }));
  el.btnShuffleCup.addEventListener('click', shuffleCupLineup);
  el.btnLaunchCup.addEventListener('click', () => {
    const fullRoster = online.isHost() ? online.getInfo().roster : Store.getMatchRoster(app.cupDraftCount);
    app.cup = { lineup: [...app.cupDraftLineup], idx: 0, fullRoster, points: fullRoster.map(() => 0), playerCount: app.cupDraftCount };
    el.cupModal.classList.add('hidden');
    startSelectedGame(app.cup.lineup[0], { fromCup: true });
  });

  el.btnRematch.addEventListener('click', () => {
    if (online.isGuest() && !getGame(app.selectedGameId).soloOnly) return;
    if (app.cup && app.cup.idx < app.cup.lineup.length) startSelectedGame(app.cup.lineup[app.cup.idx], { fromCup: true });
    else if (app.cup && app.cup.idx >= app.cup.lineup.length) { el.victoryBackdrop.classList.add('hidden'); shuffleCupLineup(); el.cupModal.classList.remove('hidden'); }
    else startSelectedGame(app.selectedGameId);
  });
  el.btnNextRandom.addEventListener('click', () => {
    if (online.isGuest()) return;
    const pool = getGamesForMode(app.hubMode, app.hubMode === 'solo' ? app.soloCategory : 'all').filter((g) => g.id !== app.selectedGameId);
    const pick = pool.length ? pool : GAMES;
    startSelectedGame(pick[Math.floor(Math.random() * pick.length)].id);
  });
  el.btnAllGames.addEventListener('click', () => openHomeHub());

  // Backdrop click-to-dismiss for secondary sheets
  [el.onlineModal, el.squadModal, el.leaderboardModal, el.cupModal, el.helpModal].forEach((m) => {
    m.addEventListener('click', (e) => { if (e.target === m) { if (m === el.helpModal) closeHelpModal(); else m.classList.add('hidden'); } });
  });

  window.addEventListener('keydown', (e) => {
    if (!el.welcomeModal.classList.contains('hidden') && app.onbView === 'pin') {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); handleLoginPinDigit(e.key); return; }
      if (e.key === 'Backspace') { e.preventDefault(); app.loginPin = app.loginPin.slice(0, -1); renderPinDots(el.pinDotsLogin, app.loginPin.length); return; }
    }
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'Escape') {
      if (!el.helpModal.classList.contains('hidden')) closeHelpModal();
      else if (!el.storyModal.classList.contains('hidden')) el.storyModal.classList.add('hidden');
      else if (!el.onlineModal.classList.contains('hidden')) el.onlineModal.classList.add('hidden');
      else if (!el.squadModal.classList.contains('hidden')) el.squadModal.classList.add('hidden');
      else if (!el.leaderboardModal.classList.contains('hidden')) el.leaderboardModal.classList.add('hidden');
      else if (!el.cupModal.classList.contains('hidden')) el.cupModal.classList.add('hidden');
      else if (!el.welcomeModal.classList.contains('hidden') && app.onbAllowClose) el.welcomeModal.classList.add('hidden');
      else if (!app.hubOpen) openHomeHub();
    }
  });

  function bootstrap() {
    const acc = Store.getCurrentAccount();
    if (acc && acc.favoriteMode) app.hubMode = acc.favoriteMode;
    canvasEngine.resize(false);
    worldsEngine.resize();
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

    const onResize = () => { canvasEngine.resize(true); worldsEngine.resize(); };
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(onResize).observe(document.documentElement);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 60));

    let prev = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      if (!app.hubOpen) {
        if (worldsEngine.state.active) {
          worldsEngine.step(dt);
          worldsEngine.render();
          if (online.isHost() && (now - app.lastNetSyncTs) >= 33) {
            app.lastNetSyncTs = now;
            online.broadcast({ t: 'wSnap', s: worldsEngine.getNetSnapshot() });
          }
        } else {
          canvasEngine.step(dt);
          canvasEngine.render();
          if (online.isHost() && canvasEngine.state.active && (now - app.lastNetSyncTs) >= 33) {
            app.lastNetSyncTs = now;
            online.broadcast({ t: 'snap', s: canvasEngine.getNetSnapshot() });
          }
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
  else bootstrap();
})();
