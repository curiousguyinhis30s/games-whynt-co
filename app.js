/* =====================================================================
 * WHYNT GAMES (games.whynt.co) — STUDIO ARCADE COORDINATOR
 * Live Motion Reel, Custom Vector Crests, 1P–4P Modes, Round Timers & Party Cup
 * ===================================================================== */
(function () {
  'use strict';

  const Store = window.WhyntStore;
  const Audio = window.WhyntAudio;
  const Art = window.WhyntArt;

  const DIFF_ORDER = ['adaptive', 'chill', 'rival', 'pro'];
  const DIFF_LABELS = { adaptive: 'Adaptive', chill: 'Chill', rival: 'Rival', pro: 'Pro' };

  function crestHtml(avatarId, color, size = 16, extraClass = '') {
    return `<span class="crest-svg ${extraClass}" style="--slot-color:${color};width:${size}px;height:${size}px;">${Art.getEmblemSvg(avatarId)}</span>`;
  }

  /* =====================================================================
   * 1. CURATED 12-GAME CARTRIDGE ROSTER (1P–4P)
   * ===================================================================== */
  const GAMES = [
    {
      id: 'pong', name: 'Glass Pong',
      tag: 'Spin-curve rallies • 30s clock & Quad-Wall in 3P/4P',
      cat: 'kinetic', engine: 'canvas', mpMode: 'simul', mpLabel: '1–4P LIVE',
      controls2P: 'P1: A/D or Drag Top • P2: Arrows or Drag Bottom',
      controls4P: 'Top: A/D • Bot: ←/→ • Left: I/K • Right: 8/5 • Touch Walls',
      guide: 'Deflect the luminous orb past rivals and thrust forward for a Power Smash. At 00:00, Sudden Death Overdrive accelerates play by 1.35×. In 3P/4P, all walls open into a survival arena.'
    },
    {
      id: 'quickdraw', name: 'Quick Draw',
      tag: 'Hold through fakeouts • Millisecond reflex standoff',
      cat: 'reflex', engine: 'canvas', mpMode: 'simul', mpLabel: '1–4P LIVE',
      controls2P: 'P1: Tap Top or Q • P2: Tap Bottom or P',
      controls4P: 'Tap Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Wait while the crystal charges and ignore red fakeouts. The millisecond it flashes green STRIKE!, hit your zone or key first. Early taps lock you out for the round.'
    },
    {
      id: 'tug', name: 'Core Tug',
      tag: '15s timed energy pull • 4-corner tug chaos',
      cat: 'reflex', engine: 'canvas', mpMode: 'simul', mpLabel: '1–4P LIVE',
      controls2P: 'P1: Mash Top or Q • P2: Mash Bottom or P',
      controls4P: 'Mash Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Yank the molten core into your corner anchor before the 15-second radial clock runs out! If the timer hits 00:00, whichever player is closest to the core wins the round. Hit Golden Surge rings for 3× pull.'
    },
    {
      id: 'orbit', name: 'Orbit Chase',
      tag: '25s orbital hunt • Switch tracks & shatter pearls',
      cat: 'kinetic', engine: 'canvas', mpMode: 'simul', mpLabel: '1–4P LIVE',
      controls2P: 'P1: Tap Top or Q • P2: Tap Bottom or P (Hold Boost)',
      controls4P: 'Tap Corner or Keys: P1 [Q] • P2 [P] • P3 [Z] • P4 [M]',
      guide: 'Tap to jump between inner (fast) and outer (wide) rings; hold to engage boost. Clip opponents’ trailing pearls to eliminate them before the 25s round timer expires.'
    },
    {
      id: 'bocce', name: 'Liquid Bocce',
      tag: '10s curling clock • Slingshot glass stones to jack',
      cat: 'precision', engine: 'canvas', mpMode: 'simul', mpLabel: '1–4P LIVE',
      controls2P: 'Drag & Flick in Your Zone (or Q / P quick-throw)',
      controls4P: 'Flick from Corner (or Keys Q / P / Z / M)',
      guide: 'Slingshot glass curling stones toward the drifting golden jack and knock rivals out of the ring. Closest stone when the 10-second lock-in ring closes scores.'
    },
    {
      id: 'connect4', name: 'Neon Connect 4',
      tag: '15s shot clock • 9×7 Party Grid in 3P/4P',
      cat: 'strategy', engine: 'board', mpMode: 'turn', mpLabel: '1–4P TURN',
      controls2P: 'Tap Column or Press Keys 1–7 (15s Turn Clock)',
      controls4P: '9×7 Party Grid • Tap Column or Keys 1–9 (15s Clock)',
      guide: 'Drop glowing discs to link 4 in a row before your 15-second shot clock expires. In 3P & 4P, the board expands to 9×7 for multi-player blocks and alliances.'
    },
    {
      id: 'ttt', name: 'Infinity XO',
      tag: 'Max 3 marks each • Zero draws! 4×4 in 3P/4P',
      cat: 'strategy', engine: 'board', mpMode: 'turn', mpLabel: '1–4P TURN',
      controls2P: 'Tap Cell • Oldest Mark Vanishes on Move 4 (15s Clock)',
      controls4P: '4×4 Grid • Connect 3 in a Row (Max 3 Marks Each)',
      guide: 'No draws ever: you can only keep 3 marks on the board. Placing a 4th erases your pulsing oldest mark. Beat the 15-second turn clock.'
    },
    {
      id: 'memory', name: 'Memory Pulse',
      tag: 'Timed harmonic synth grid • Elimination hot-seat',
      cat: 'strategy', engine: 'board', mpMode: 'turn', mpLabel: '1–4P ELIM',
      controls2P: 'Watch & Listen • Repeat with Tap or Keys 1–9',
      controls4P: 'Pass & Play Elimination • Last Mind Standing Wins',
      guide: 'Watch and listen to the musical pads light up, then repeat the growing pattern before the input timer runs out. One mistake eliminates you.'
    },
    {
      id: 'hockey', name: 'Air Hockey',
      tag: '30s clock • Direct mallet strikes & 3P/4P bracket',
      cat: 'kinetic', engine: 'canvas', mpMode: 'bracket', mpLabel: '1–4P DUEL',
      controls2P: 'P1: WASD or Drag Top • P2: Arrows or Drag Bottom',
      controls4P: 'Auto Mini-Bracket • WASD vs Arrows or Touch Halves',
      guide: 'Slide your crystal mallet inside your half to smash the puck home. With 3P or 4P active, Whynt runs an instant tournament mini-bracket automatically.'
    },
    {
      id: 'prism', name: 'Prism Breaker',
      tag: '35s clock • Shatter crystal wall & 3 baseline cores',
      cat: 'kinetic', engine: 'canvas', mpMode: 'bracket', mpLabel: '1–4P DUEL',
      controls2P: 'P1: A/D or Drag Top • P2: Arrows or Drag Bottom',
      controls4P: 'Auto Mini-Bracket • A/D vs ←/→ or Touch',
      guide: 'Break through the shared crystal wall to shatter all 3 opponent cores. Catch falling power droplets for Multi-Orb and Wide-Paddle boosts.'
    },
    {
      id: 'laser', name: 'Laser Mirror',
      tag: '35s clock • Deflect raycast beam around pillars',
      cat: 'precision', engine: 'canvas', mpMode: 'bracket', mpLabel: '1–4P DUEL',
      controls2P: 'P1: A/D or Drag Top • P2: Arrows or Drag Bottom',
      controls4P: 'Auto Mini-Bracket • A/D vs ←/→ or Touch',
      guide: 'Slide and tilt your prism mirror to bounce the continuous central laser around orbiting glass pillars and melt all 3 rival nodes.'
    },
    {
      id: 'portal', name: 'Portal Ricochet',
      tag: '30s clock • Sketch deflector walls around warp gates',
      cat: 'precision', engine: 'canvas', mpMode: 'bracket', mpLabel: '1–4P DUEL',
      controls2P: 'Drag Inside Your Half to Draw Glass Deflector Walls',
      controls4P: 'Auto Mini-Bracket • Draw Deflector Walls',
      guide: 'Sketch temporary glass reflector barriers in your half to curve the orb through linked warp portals and score past your rival.'
    }
  ];

  /* =====================================================================
   * 2. DOM REFERENCES & APP STATE
   * ===================================================================== */
  const el = {
    canvas: document.getElementById('gameCanvas'),
    reelCanvas: document.getElementById('reelCanvas'),
    boardArena: document.getElementById('boardArena'),
    arenaHud: document.getElementById('arenaHud'),
    hudPlayersStrip: document.getElementById('hudPlayersStrip'),
    hudGameTitle: document.getElementById('hudGameTitle'),
    hudRoundBadge: document.getElementById('hudRoundBadge'),
    hudTimerBadge: document.getElementById('hudTimerBadge'),
    hudStageBadge: document.getElementById('hudStageBadge'),
    hudCupBadge: document.getElementById('hudCupBadge'),
    hudBracketBadge: document.getElementById('hudBracketBadge'),
    dramaBanner: document.getElementById('dramaBanner'),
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
    btnCycleDiff: document.getElementById('btnCycleDiff'),
    lblDiffMode: document.getElementById('lblDiffMode'),
    btnOpenLeaderboard: document.getElementById('btnOpenLeaderboard'),
    btnHubMusic: document.getElementById('btnHubMusic'),
    btnHubSfx: document.getElementById('btnHubSfx'),
    rivalrySummary: document.getElementById('rivalrySummary'),
    btnOpenCup: document.getElementById('btnOpenCup'),
    btnSurpriseGame: document.getElementById('btnSurpriseGame'),

    heroKicker: document.getElementById('heroKicker'),
    heroHeadline: document.getElementById('heroHeadline'),
    heroSub: document.getElementById('heroSub'),
    btnPlayFeatured: document.getElementById('btnPlayFeatured'),
    lblPlayFeatured: document.getElementById('lblPlayFeatured'),
    reelScrubber: document.getElementById('reelScrubber'),

    welcomeModal: document.getElementById('welcomeModal'),
    btnCloseWelcome: document.getElementById('btnCloseWelcome'),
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

    btnOpenOnline: document.getElementById('btnOpenOnline'),
    btnHeroOnline: document.getElementById('btnHeroOnline'),
    onlineDot: document.getElementById('onlineDot'),
    lblOnlineStatus: document.getElementById('lblOnlineStatus'),
    onlineModal: document.getElementById('onlineModal'),
    btnCloseOnline: document.getElementById('btnCloseOnline'),
    onlineEntryView: document.getElementById('onlineEntryView'),
    onlineStatusBox: document.getElementById('onlineStatusBox'),
    onlineLobbyView: document.getElementById('onlineLobbyView'),
    btnCreateRoom: document.getElementById('btnCreateRoom'),
    inputRoomCode: document.getElementById('inputRoomCode'),
    btnJoinRoom: document.getElementById('btnJoinRoom'),
    lblRoomCode: document.getElementById('lblRoomCode'),
    btnCopyRoomCode: document.getElementById('btnCopyRoomCode'),
    btnCopyInviteLink: document.getElementById('btnCopyInviteLink'),
    lblRoomCount: document.getElementById('lblRoomCount'),
    lblRoomPing: document.getElementById('lblRoomPing'),
    onlineRosterList: document.getElementById('onlineRosterList'),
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
    selectedGameId: 'pong',
    category: 'all',
    diffMode: 'adaptive',
    playerCount: Store.getPlayerCount(),
    activeRoster: [],
    activeScores: [],
    lbTab: 'players',
    introTimer: null,
    introFinishFn: null,
    dramaTimer: null,

    draftCount: Store.getPlayerCount(),
    draftSlots: Store.getSlotConfig(),
    focusedSlotIdx: 0,

    bracket: null,
    cupDraftLen: 3,
    cupDraftCount: Store.getPlayerCount(),
    cupDraftLineup: [],
    cup: null,

    pendingRoomCode: '',
    chatOpen: false,
    chatUnread: 0,
    chatLog: [],
    lastNetSyncTs: 0
  };

  /* =====================================================================
   * 3. TOASTS, DRAMA BANNER & CONFETTI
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
    el.dramaBanner.style.animation = 'none';
    void el.dramaBanner.offsetWidth;
    el.dramaBanner.style.animation = '';
    app.dramaTimer = setTimeout(() => {
      el.dramaBanner.classList.add('hidden');
    }, 1850);
  }

  let confettiAnim = null;
  function launchConfetti(primaryColor = '#FF5C1A') {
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
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 680 * dt; p.vx *= 0.99;
        p.rot += p.vrot * dt; p.life -= dt * 0.42;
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
   * 4. ENGINES (ONLINE P2P + MOTION REEL + CANVAS + BOARD)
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
    onPeerLeft: () => {
      syncHubUI();
    },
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
      Audio.glassClink(1.45);
    } else {
      Audio.glassClink(1.25);
    }
  }

  function renderChatMessages() {
    if (!app.chatLog.length) {
      el.chatMessages.innerHTML = '<div class="chat-empty">Room chat is live. Tap a quick reaction or say hi!</div>';
      return;
    }
    el.chatMessages.innerHTML = '';
    app.chatLog.forEach((m) => {
      const row = document.createElement('div');
      row.className = 'chat-msg';
      row.style.setProperty('--slot-color', m.color || '#FF5C1A');
      const head = document.createElement('div');
      head.className = 'chat-msg-head';
      head.innerHTML = `${crestHtml(m.avatar, m.color || '#FF5C1A', 13)} <span></span>`;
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
      const me = info.roster[0] || { slot: 0, name: getLocalOnlineProfile().name, avatar: getLocalOnlineProfile().avatar, color: '#FF5C1A' };
      const msg = { t: 'chat', slot: 0, name: me.name, avatar: me.avatar, color: me.color, text };
      online.broadcast(msg);
      appendChatMessage(msg);
    } else {
      online.sendToHost({ t: 'chatReq', text });
    }
  }

  function handleNetMessage(msg, fromSlot) {
    if (!msg || !msg.t) return;

    // Room chat (Host relays guest messages authoritatively)
    if (msg.t === 'chatReq' && online.isHost()) {
      const info = online.getInfo();
      const sender = info.roster.find((p) => p.slot === fromSlot) || { slot: fromSlot, name: `P${fromSlot + 1}`, avatar: 'fox', color: Store.PLAYER_SLOTS[fromSlot % 4].color };
      const out = { t: 'chat', slot: sender.slot, name: sender.name, avatar: sender.avatar, color: sender.color, text: String(msg.text || '').trim().slice(0, 120) };
      if (!out.text) return;
      online.broadcast(out);
      appendChatMessage(out);
      return;
    }
    if (msg.t === 'chat') {
      appendChatMessage(msg);
      return;
    }

    // Host receives Guest gameplay inputs
    if (online.isHost()) {
      if (msg.t === 'in') canvasEngine.applyRemoteInput(fromSlot, msg.p);
      else if (msg.t === 'boardIn') boardEngine.applyRemoteBoardInput(fromSlot, msg.p);
      return;
    }

    // Guest receives authoritative Host game events
    if (online.isGuest()) {
      if (msg.t === 'startGame') {
        startGuestOnlineMatch(msg);
      } else if (msg.t === 'snap') {
        canvasEngine.applyNetSnapshot(msg.s);
      } else if (msg.t === 'boardSnap') {
        boardEngine.applyNetBoardState(msg.s);
      } else if (msg.t === 'score') {
        handleScoreUpdate(msg.p);
      } else if (msg.t === 'timer') {
        handleTimerUpdate(msg.p);
      } else if (msg.t === 'drama') {
        showDramaBanner(msg.text);
      } else if (msg.t === 'matchEnd') {
        handleMatchEnd(msg.p, true);
      } else if (msg.t === 'hub') {
        openHomeHub(true);
      }
    }
  }

  function renderOnlineUI(info) {
    const isConn = info.online;
    el.onlineDot.classList.toggle('live', isConn);
    el.btnOpenOnline.classList.toggle('connected', isConn);
    el.lblOnlineStatus.textContent = isConn
      ? `Room ${info.roomCode} (${info.roster.length}P)`
      : (info.status === 'connecting' ? 'Connecting...' : 'Online');

    el.chatDock.classList.toggle('hidden', !isConn);
    if (isConn) {
      el.chatRoomLabel.textContent = `Room ${info.roomCode} Chat`;
    } else {
      app.chatOpen = false;
      app.chatUnread = 0;
      el.chatPanel.classList.add('hidden');
      el.chatUnreadBadge.classList.add('hidden');
    }

    // Update Online Modal views
    el.onlineEntryView.classList.toggle('hidden', isConn);
    el.onlineLobbyView.classList.toggle('hidden', !isConn);

    if (info.status === 'connecting') {
      el.onlineStatusBox.classList.remove('hidden', 'is-error');
      el.onlineStatusBox.textContent = info.role === 'host'
        ? `Opening room ${info.roomCode}...`
        : `Connecting to room ${info.roomCode}...`;
    } else if (info.status === 'error' && info.errorMsg) {
      el.onlineStatusBox.classList.remove('hidden');
      el.onlineStatusBox.classList.add('is-error');
      el.onlineStatusBox.textContent = info.errorMsg;
    } else {
      el.onlineStatusBox.classList.add('hidden');
    }

    if (isConn) {
      el.lblRoomCode.textContent = info.roomCode;
      el.lblRoomCount.textContent = `Connected Squad (${info.roster.length}/4)`;
      el.lblRoomPing.textContent = info.role === 'host' ? 'HOST' : `${info.pingMs || '--'} ms`;
      el.onlineRosterList.innerHTML = info.roster.map((p) => `
        <div class="online-roster-row" style="--slot-color:${p.color}">
          <div class="online-roster-left">
            ${crestHtml(p.avatar, p.color, 18)}
            <span>${p.name}</span>
          </div>
          <span class="room-host-tag">${p.isHost ? 'HOST' : (p.slot === info.localSlot ? 'YOU' : `P${p.slot + 1}`)}</span>
        </div>
      `).join('');

      el.btnRoomPickGame.classList.toggle('hidden', info.role !== 'host');
      el.lblRoomHint.textContent = info.role === 'host'
        ? (info.roster.length < 2
          ? 'Copy the Invite Link and send it to your friend. As soon as they open it, they appear here!'
          : `${info.roster.length} players ready! Click "Choose a Game" and tap any cartridge to start together.`)
        : 'Connected! Waiting for the Host to pick a game—use Room Chat while you wait.';
      renderChatMessages();
    }

    if (app.hubOpen) syncHubUI();
  }

  const motionReel = window.createWhyntMotionReel(el.reelCanvas, (reel, idx) => {
    el.heroKicker.textContent = reel.kicker;
    el.heroHeadline.textContent = reel.headline;
    el.heroSub.textContent = reel.sub;
    el.lblPlayFeatured.textContent = `Play ${getGame(reel.gameId).name}`;
    el.reelScrubber.querySelectorAll('.reel-tab').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
    });
  });

  function buildReelScrubber() {
    el.reelScrubber.innerHTML = motionReel.REELS.map((r, i) => `
      <button class="reel-tab ${i === 0 ? 'active' : ''}" data-idx="${i}" type="button">
        <span>${r.label}</span>
        <span class="reel-progress" id="reelProg_${i}"></span>
      </button>
    `).join('');
    el.reelScrubber.querySelectorAll('.reel-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        Audio.glassClink(1.2);
        motionReel.setReel(Number(btn.dataset.idx));
      });
    });
  }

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
    onTurnChange: handleBoardTurnChange,
    onMatchEnd: (payload) => {
      if (online.isHost()) online.broadcast({ t: 'matchEnd', p: payload });
      handleMatchEnd(payload);
    }
  });

  Audio.bindIntensity(() => ({
    hubOpen: app.hubOpen,
    level: canvasEngine.state.active ? canvasEngine.getProgression().level : 0.25
  }));

  /* =====================================================================
   * 5. LIVE ADAPTIVE HUD (2P–4P) + ODOMETER + TIMER PILL
   * ===================================================================== */
  function buildArenaHud(game, roster) {
    el.hudGameTitle.textContent = game.name;
    el.hudRoundBadge.textContent = 'R1';
    el.hudTimerBadge.textContent = '--:--';
    el.hudTimerBadge.className = 'hud-timer-badge';
    el.hudStageBadge.textContent = DIFF_LABELS[app.diffMode] || 'Adaptive';

    if (app.cup) {
      el.hudCupBadge.textContent = `Cup ${app.cup.idx + 1}/${app.cup.lineup.length}`;
      el.hudCupBadge.classList.remove('hidden');
    } else {
      el.hudCupBadge.classList.add('hidden');
    }

    if (app.bracket) {
      el.hudBracketBadge.textContent = `Duel ${app.bracket.matchIdx + 1}/${app.bracket.pairs.length}`;
      el.hudBracketBadge.classList.remove('hidden');
    } else {
      el.hudBracketBadge.classList.add('hidden');
    }

    const isNet = online.isOnline();
    const mySlot = online.getLocalSlot();
    const isSliderGame = ['pong', 'hockey', 'prism', 'laser', 'portal'].includes(game.id);
    const keys = isSliderGame ? ['A / D', '← / →', 'I / K', '8 / 5'] : ['Q / W', 'P / ↑', 'Z / I', 'M / 8'];
    const slotNames = ['Orange', 'Sky', 'Mint', 'Gold'];
    el.hudPlayersStrip.innerHTML = roster.map((p, idx) => {
      const subText = isNet
        ? (p.slot === mySlot || (p.origIdx === undefined && idx === mySlot) ? 'YOU • ONLINE' : 'ONLINE')
        : (p.isAi
          ? 'Whynt AI'
          : (game.engine === 'board'
            ? (game.id === 'ttt' ? `Mark ${p.mark}` : slotNames[idx])
            : keys[idx]));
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
    if (round) el.hudRoundBadge.textContent = round;
    el.hudTimerBadge.textContent = text;
    el.hudTimerBadge.classList.toggle('timer-urgent', !!urgent);
    el.hudTimerBadge.classList.toggle('timer-overdrive', !!overdrive);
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
   * 6. MATCH LAUNCHER, KINETIC COUNTDOWN, ONLINE SYNC & MINI-BRACKETS
   * ===================================================================== */
  function getGame(id) { return GAMES.find((g) => g.id === id) || GAMES[0]; }

  function startGuestOnlineMatch(msg) {
    Audio.wake();
    const game = getGame(msg.gameId);
    app.selectedGameId = game.id;
    app.diffMode = msg.diffMode || 'adaptive';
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

    const myOnlineSlot = online.getLocalSlot();
    const matchLocalIdx = app.activeRoster.findIndex((p) => (p.origIdx !== undefined ? p.origIdx : p.slot) === myOnlineSlot);
    const effectiveSlot = matchLocalIdx >= 0 ? matchLocalIdx : myOnlineSlot;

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

  function startSelectedGame(gameId, { fromCup = false, keepBracket = false } = {}) {
    Audio.wake();
    if (online.isGuest()) {
      showToast('Waiting for Host to pick the next game (use Chat!).');
      return;
    }

    const isHostOnline = online.isHost();
    if (isHostOnline) {
      const info = online.getInfo();
      if (info.roster.length < 2) {
        showToast(`Invite a friend to room ${info.roomCode} first!`);
        el.onlineModal.classList.remove('hidden');
        return;
      }
    }

    const game = getGame(gameId);
    app.selectedGameId = game.id;
    if (!fromCup) app.cup = null;
    if (!keepBracket) app.bracket = null;

    const fullRoster = isHostOnline
      ? online.getInfo().roster
      : (app.cup ? app.cup.fullRoster : Store.getMatchRoster(app.playerCount));

    if (!keepBracket && fullRoster.length >= 3 && game.mpMode === 'bracket') {
      const pairs = [];
      for (let i = 0; i < fullRoster.length; i++) {
        for (let j = i + 1; j < fullRoster.length; j++) pairs.push([i, j]);
      }
      const selectedPairs = fullRoster.length === 4 ? [[0, 1], [2, 3], [0, 2], [1, 3]] : pairs;
      app.bracket = { gameId: game.id, fullRoster, pairs: selectedPairs, matchIdx: 0, wins: fullRoster.map(() => 0) };
    }

    let matchRoster = fullRoster;
    let aiEnabled = !isHostOnline && (app.cup ? app.cup.playerCount : app.playerCount) === 1;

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

    const targetScore = app.bracket ? 2 : 3;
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

    const modeLabel = online.isOnline()
      ? `Online Room ${online.getInfo().roomCode} • ${roster.length}P Live`
      : (app.bracket
        ? `Mini-Bracket • Duel ${app.bracket.matchIdx + 1} of ${app.bracket.pairs.length}`
        : (app.cup
          ? `Party Cup • Game ${app.cup.idx + 1} of ${app.cup.lineup.length}`
          : `${roster.length === 2 && roster[1].isAi ? '1P vs Whynt AI' : `${roster.length}P Offline`}`));

    const keys = ['Q', 'P', 'Z', 'M'];
    el.introKicker.textContent = modeLabel;
    el.introRoster.innerHTML = roster.map((p, idx) => `
      <span class="intro-player-pill" style="--slot-color:${p.color}">
        ${crestHtml(p.avatar, p.color, 16, 'intro-crest')}
        <span>${p.name}</span>
        ${!p.isAi && !online.isOnline() && game.engine === 'canvas' ? `<span class="intro-key-tag">${keys[idx]}</span>` : ''}
      </span>
    `).join('');
    el.introGameName.textContent = game.name;
    el.introTip.textContent = roster.length >= 3 ? game.controls4P : game.controls2P;
    el.introOverlay.classList.remove('hidden');

    const seq = ['3', '2', '1', 'GO'];
    let step = 0;
    function nextTick() {
      if (!app.introFinishFn) return;
      const val = seq[step];
      el.introCountdown.textContent = val;
      el.introCountdown.style.animation = 'none';
      void el.introCountdown.offsetWidth;
      el.introCountdown.style.animation = '';
      Audio.countdownTick(val === 'GO');
      step++;
      if (step < seq.length) app.introTimer = setTimeout(nextTick, 440);
      else app.introTimer = setTimeout(() => { if (app.introFinishFn) app.introFinishFn(); }, 300);
    }
    nextTick();
  }

  /* =====================================================================
   * 7. MATCH END, MINI-BRACKETS & PARTY CUP PODIUM
   * ===================================================================== */
  function animateNumber(elNode, target) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 420);
      elNode.textContent = String(Math.round(target * t));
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

    let bracketNext = false, bracketChamp = null;
    if (app.bracket && !fromRemote) {
      app.bracket.wins[winner.origIdx]++;
      app.bracket.matchIdx++;
      if (app.bracket.matchIdx < app.bracket.pairs.length) bracketNext = true;
      else {
        const champIdx = app.bracket.wins.indexOf(Math.max(...app.bracket.wins));
        bracketChamp = { idx: champIdx, player: app.bracket.fullRoster[champIdx] };
      }
    }

    let cupNext = false, cupDone = false;
    if (app.cup && !bracketNext && !fromRemote) {
      const cupWinnerIdx = bracketChamp ? bracketChamp.idx : winnerIndex;
      app.cup.points[cupWinnerIdx] = (app.cup.points[cupWinnerIdx] || 0) + 1;
      app.cup.idx++;
      if (app.cup.idx < app.cup.lineup.length) cupNext = true;
      else cupDone = true;
    }

    const displayWinner = cupDone
      ? app.cup.fullRoster[app.cup.points.indexOf(Math.max(...app.cup.points))]
      : (bracketChamp ? bracketChamp.player : winner);

    el.victoryOrb.innerHTML = crestHtml(displayWinner.avatar, '#FFFFFF', 34);
    el.victoryOrb.style.background = `linear-gradient(145deg, ${displayWinner.color}, #0C101B)`;
    el.victoryOrb.style.boxShadow = `0 0 36px ${displayWinner.color}88`;

    if (cupDone) {
      el.victoryRankPill.textContent = 'Party Cup Champion';
      el.victoryHeading.textContent = `${displayWinner.name} wins the Cup`;
      el.victorySub.textContent = `${app.cup.lineup.length}-Game Tournament Complete`;
    } else if (bracketChamp) {
      el.victoryRankPill.textContent = 'Bracket Champion';
      el.victoryHeading.textContent = `${displayWinner.name} wins Bracket`;
      el.victorySub.textContent = `${game.name} • ${app.bracket.fullRoster.length}P Series`;
    } else if (saved.isNewRecord) {
      el.victoryRankPill.textContent = 'New Device Record';
      el.victoryHeading.textContent = `${winner.name} wins`;
      el.victorySub.textContent = `${game.name} • ${stageName}`;
    } else {
      el.victoryRankPill.textContent = `${saved.winnerRank} • +XP`;
      el.victoryHeading.textContent = `${winner.name} wins`;
      el.victorySub.textContent = `${game.name} • ${stageName}`;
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
      el.victoryH2H.textContent = `Rivalry • ${roster[0].name} ${saved.rivalry.p1Wins} – ${saved.rivalry.p2Wins} ${roster[1].name}`;
      el.victoryH2H.classList.remove('hidden');
    } else {
      el.victoryH2H.classList.add('hidden');
    }

    if (app.bracket && (bracketNext || bracketChamp)) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = bracketNext
        ? `Mini-Bracket • Next Duel (${app.bracket.matchIdx + 1}/${app.bracket.pairs.length})`
        : 'Final Mini-Bracket Standings';
      el.cupStripScores.innerHTML = app.bracket.fullRoster.map((p, i) =>
        `<span style="color:${p.color}">${p.name}: ${app.bracket.wins[i]}W</span>`
      ).join('');
    } else if (app.cup) {
      el.victoryCupStrip.classList.remove('hidden');
      el.cupStripTitle.textContent = cupDone ? 'Final Party Cup Standings' : `Party Cup Standings (${app.cup.idx}/${app.cup.lineup.length})`;
      el.cupStripScores.innerHTML = app.cup.fullRoster.map((p, i) =>
        `<span style="color:${p.color}">${p.name}: ${app.cup.points[i]} pts</span>`
      ).join('');
    } else {
      el.victoryCupStrip.classList.add('hidden');
    }

    if (online.isGuest()) {
      el.btnRematch.textContent = 'Waiting for Host...';
      el.btnNextRandom.classList.add('hidden');
    } else if (bracketNext) {
      const [na, nb] = app.bracket.pairs[app.bracket.matchIdx];
      el.btnRematch.textContent = `Next: ${app.bracket.fullRoster[na].name} vs ${app.bracket.fullRoster[nb].name}`;
      el.btnNextRandom.classList.add('hidden');
    } else if (cupNext) {
      const nextG = getGame(app.cup.lineup[app.cup.idx]);
      el.btnRematch.textContent = `Next Cup: ${nextG.name}`;
      el.btnNextRandom.classList.add('hidden');
    } else {
      el.btnRematch.textContent = cupDone ? 'New Party Cup' : 'Rematch';
      el.btnNextRandom.textContent = 'Next Random';
      el.btnNextRandom.classList.remove('hidden');
    }

    el.victoryBackdrop.classList.remove('hidden');
    launchConfetti(displayWinner.color);
    syncHubUI();
  }

  /* =====================================================================
   * 8. HUB RENDERING (BESPOKE CARTRIDGES & CONSOLE DOCK)
   * ===================================================================== */
  function openHomeHub(fromRemote = false) {
    if (app.introTimer) { clearTimeout(app.introTimer); app.introTimer = null; app.introFinishFn = null; }
    if (!fromRemote && online.isHost() && !app.hubOpen) {
      online.broadcast({ t: 'hub' });
    }
    app.hubOpen = true;
    app.cup = null;
    app.bracket = null;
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
    syncHubUI();
  }

  function renderSquadChips() {
    const isNet = online.isOnline();
    const netInfo = online.getInfo();
    const roster = isNet ? netInfo.roster : Store.getMatchRoster(app.playerCount);

    el.activeSquadChips.innerHTML = roster.map((p) => `
      <button class="squad-chip" type="button" style="--slot-color:${p.color}" title="${isNet ? 'Online room lobby' : 'Edit player names & crests'}">
        ${crestHtml(p.avatar, p.color, 15, 'squad-crest')}
        <span>${p.name}</span>
      </button>
    `).join('');
    el.activeSquadChips.querySelectorAll('.squad-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isNet) el.onlineModal.classList.remove('hidden');
        else openWelcomeModal(true);
      });
    });

    if (isNet) {
      el.rivalrySummary.textContent = `Online Room ${netInfo.roomCode} • ${roster.length}/4 Connected`;
    } else if (roster.length === 2) {
      const riv = Store.getRivalry(roster[0].name, roster[1].name);
      el.rivalrySummary.textContent = (riv.p1Wins + riv.p2Wins > 0)
        ? `Rivalry: ${roster[0].name} ${riv.p1Wins} – ${riv.p2Wins} ${roster[1].name}`
        : `Zero login • ${roster[0].name} vs ${roster[1].name}`;
    } else {
      el.rivalrySummary.textContent = `${roster.length}P Squad Ready • Offline Local`;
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
      const card = document.createElement('article');
      card.className = 'cartridge';
      card.dataset.id = g.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const badgeText = app.playerCount >= 3
        ? (g.mpMode === 'simul' ? `${app.playerCount}P LIVE` : (g.mpMode === 'turn' ? `${app.playerCount}P PARTY` : `${app.playerCount}P BRACKET`))
        : g.mpLabel;

      card.innerHTML = `
        <div class="cart-art-stage">
          ${Art.GAME_COVERS[g.id] || ''}
          <span class="cart-mode-chip ${g.mpMode}">${badgeText}</span>
        </div>
        <div class="cart-body">
          <div class="cart-title-row">
            <span class="cart-title">${g.name}</span>
            <span class="cart-play-cue">PLAY →</span>
          </div>
          <div class="cart-sub">${g.tag}</div>
          ${rec ? `<div class="cart-record-line">RECORD • ${rec.label} (${rec.holder})</div>` : ''}
        </div>
      `;

      card.addEventListener('click', () => {
        Audio.glassClink(1.3);
        startSelectedGame(g.id);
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
    el.lblDiffMode.textContent = DIFF_LABELS[app.diffMode] || 'Adaptive';
    document.querySelectorAll('#hubCountBar .count-seg').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === app.playerCount);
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
   * 9. ZERO-LOGIN 1P–4P PLAYER SETUP MODAL (BESPOKE CREST PICKER)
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
          <span class="role-tag">P${i + 1} • ${slotMeta.colorName.toUpperCase()}</span>
          <button class="btn-tiny-ghost btn-rand-slot" data-slot="${i}" type="button">Random</button>
        </div>
        <input class="glass-input slot-name-input" data-slot="${i}" type="text" maxlength="14" value="${draft.name}" placeholder="Enter name..." autocomplete="off" />
        <div class="avatar-picker" data-slot="${i}">
          ${Art.EMBLEMS.map((em) => `
            <button type="button" class="avatar-opt ${draft.avatar === em.id ? 'selected' : ''}" data-slot="${i}" data-av="${em.id}" title="${em.name}" aria-label="${em.name}">
              ${em.svg}
            </button>
          `).join('')}
        </div>
      `;
      el.playerSetupGrid.appendChild(card);
    }

    el.playerSetupGrid.querySelectorAll('.slot-name-input').forEach((inp) => {
      inp.addEventListener('focus', () => { app.focusedSlotIdx = Number(inp.dataset.slot); });
      inp.addEventListener('input', () => { app.draftSlots[Number(inp.dataset.slot)].name = inp.value; });
    });
    el.playerSetupGrid.querySelectorAll('.btn-rand-slot').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = Number(btn.dataset.slot);
        app.draftSlots[s].name = Store.getRandomName(app.draftSlots.map((d) => d.name.toUpperCase()));
        Audio.glassClink(1.25);
        renderWelcomeModal();
      });
    });
    el.playerSetupGrid.querySelectorAll('.avatar-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        app.draftSlots[Number(btn.dataset.slot)].avatar = btn.dataset.av;
        Audio.glassClink(1.2);
        renderWelcomeModal();
      });
    });

    const allPlayers = Store.getAllPlayers();
    if (allPlayers.length > 0) {
      el.savedRosterWrap.classList.remove('hidden');
      el.savedRosterList.innerHTML = allPlayers.slice(0, 10).map((p) => `
        <button type="button" class="roster-pill" data-name="${p.name}" data-av="${p.avatar}">
          ${crestHtml(p.avatar, '#FF5C1A', 14)}
          <span>${p.name}</span>
          <span style="color:var(--accent-bright);font-family:var(--font-mono);font-size:10px;">${p.wins}W</span>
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
        el.lbContent.innerHTML = '<div class="lb-empty">Play your first match to climb the Hall of Fame.</div>';
        return;
      }
      el.lbContent.innerHTML = players.map((p, idx) => `
        <div class="lb-row">
          <div class="lb-row-left">
            <span class="lb-rank ${idx < 3 ? `top-${idx + 1}` : ''}">${idx + 1}</span>
            <div>
              <div class="lb-name">${crestHtml(p.avatar, Store.PLAYER_SLOTS[idx % 4].color, 15)} <span>${p.name}</span></div>
              <div class="lb-meta">${Store.getRank(p.xp)} • ${p.gamesPlayed} games • Best streak ${p.bestStreak}</div>
            </div>
          </div>
          <span class="lb-stat-pill">${p.wins}W</span>
        </div>
      `).join('');
    } else if (app.lbTab === 'records') {
      const recs = Store.getAllRecords();
      if (!recs.length) {
        el.lbContent.innerHTML = '<div class="lb-empty">No device records yet. Set a record in Quick Draw, Memory Pulse, or Glass Pong.</div>';
        return;
      }
      el.lbContent.innerHTML = recs.map((r) => `
        <div class="lb-row">
          <div class="lb-row-left">
            <span class="lb-rank top-1">01</span>
            <div>
              <div class="lb-name">${r.gameName}</div>
              <div class="lb-meta">Holder: ${r.holder}</div>
            </div>
          </div>
          <span class="lb-stat-pill">${r.label}</span>
        </div>
      `).join('');
    } else {
      const hist = Store.getHistory();
      if (!hist.length) {
        el.lbContent.innerHTML = '<div class="lb-empty">Recent local matches will appear here.</div>';
        return;
      }
      el.lbContent.innerHTML = hist.slice(0, 12).map((h) => {
        const line = (h.players || []).map((p) => `${p.name} ${p.score}`).join(' • ');
        return `
          <div class="lb-row">
            <div class="lb-row-left">
              <div>
                <div class="lb-name">${h.gameName} — ${h.winnerName} won</div>
                <div class="lb-meta">${line}</div>
              </div>
            </div>
            <span class="lb-stat-pill">FINAL</span>
          </div>
        `;
      }).join('');
    }
  }

  function shuffleCupLineup() {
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
          <span class="cart-mode-chip ${g.mpMode}" style="position:static;">${g.mpLabel}</span>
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
      <div class="help-key-box"><strong>Controls</strong><br/>${app.activeRoster.length >= 3 ? g.controls4P : g.controls2P}</div>
      <div class="help-key-box"><strong>Shortcuts:</strong> <code>Esc</code> Hub • <code>R</code> Restart • <code>M</code> Music</div>
    `;
    el.helpModal.classList.remove('hidden');
  }

  /* =====================================================================
   * 11. EVENT WIRING & BOOTSTRAP
   * ===================================================================== */
  document.querySelectorAll('#hubCountBar .count-seg').forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = Number(btn.dataset.count);
      app.playerCount = Store.setPlayerCount(count);
      Audio.glassClink(1.25);
      syncHubUI();
      showToast(count === 1 ? '1P vs Whynt AI' : `${count}-Player Offline Mode`);
    });
  });

  el.btnCycleDiff.addEventListener('click', () => {
    const nextIdx = (DIFF_ORDER.indexOf(app.diffMode) + 1) % DIFF_ORDER.length;
    app.diffMode = DIFF_ORDER[nextIdx];
    Audio.glassClink(1.2);
    syncHubUI();
    showToast(`Intensity: ${DIFF_LABELS[app.diffMode]}`);
  });

  document.querySelectorAll('#categoryFilters .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.category = btn.dataset.cat;
      Audio.glassClink(1.15);
      syncHubUI();
    });
  });

  el.btnPlayFeatured.addEventListener('click', () => {
    Audio.glassClink(1.35);
    startSelectedGame(motionReel.getActiveReel().gameId);
  });

  el.btnSurpriseGame.addEventListener('click', () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
    Audio.stageEscalate();
    startSelectedGame(pick.id);
  });

  function toggleMusic() {
    Audio.toggleMusic();
    if (Audio.musicEnabled) Audio.glassClink(1.25);
    syncHubUI();
  }
  el.btnHubMusic.addEventListener('click', toggleMusic);
  el.btnBezelMusic.addEventListener('click', toggleMusic);
  el.btnHubSfx.addEventListener('click', () => { Audio.toggleSfx(); syncHubUI(); });

  el.btnBezelHome.addEventListener('click', () => { Audio.glassClink(1.1); openHomeHub(); });
  el.btnBezelRestart.addEventListener('click', () => {
    Audio.glassClink(1.25);
    startSelectedGame(app.selectedGameId, { fromCup: !!app.cup, keepBracket: !!app.bracket });
  });
  el.btnBezelHelp.addEventListener('click', () => { Audio.glassClink(1.15); openHelpModal(); });
  el.btnCloseHelp.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });
  el.btnHelpResume.addEventListener('click', () => { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); });

  el.btnSkipIntro.addEventListener('click', () => { if (app.introFinishFn) app.introFinishFn(); });
  el.introOverlay.addEventListener('click', (e) => {
    if (e.target === el.introOverlay && app.introFinishFn) app.introFinishFn();
  });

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
    showToast(`Ready: ${roster.map((p) => p.name).join(' · ')}`);
    if (app.pendingRoomCode) {
      const code = app.pendingRoomCode;
      app.pendingRoomCode = '';
      el.inputRoomCode.value = code;
      el.onlineModal.classList.remove('hidden');
      online.joinRoom(code, getLocalOnlineProfile());
    }
  });

  // Online Room Modal & Copy Invite Link
  function openOnlineModal() {
    Audio.glassClink(1.2);
    renderOnlineUI(online.getInfo());
    el.onlineModal.classList.remove('hidden');
  }
  el.btnOpenOnline.addEventListener('click', openOnlineModal);
  el.btnHeroOnline.addEventListener('click', openOnlineModal);
  el.btnCloseOnline.addEventListener('click', () => el.onlineModal.classList.add('hidden'));
  el.btnRoomPickGame.addEventListener('click', () => {
    Audio.glassClink(1.2);
    el.onlineModal.classList.add('hidden');
  });
  el.btnCreateRoom.addEventListener('click', () => {
    Audio.wake();
    Audio.stageEscalate();
    online.hostRoom(getLocalOnlineProfile());
  });
  el.btnJoinRoom.addEventListener('click', () => {
    Audio.wake();
    Audio.glassClink(1.25);
    online.joinRoom(el.inputRoomCode.value, getLocalOnlineProfile());
  });
  el.inputRoomCode.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      online.joinRoom(el.inputRoomCode.value, getLocalOnlineProfile());
    }
  });
  el.btnCopyRoomCode.addEventListener('click', () => {
    const code = online.getInfo().roomCode;
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    Audio.glassClink(1.3);
    showToast(`Copied Room Code: ${code}`);
  });
  el.btnCopyInviteLink.addEventListener('click', () => {
    const url = online.getInfo().inviteUrl;
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    Audio.stageEscalate();
    showToast('Invite link copied — send to your friend!');
  });
  el.btnLeaveRoom.addEventListener('click', () => {
    Audio.glassClink(1.1);
    online.leaveRoom();
    app.chatLog = [];
    renderChatMessages();
    el.onlineModal.classList.add('hidden');
    showToast('Left online room.');
  });

  // Floating Live Room Chat + 1-Tap Quick Banter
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
    showToast('Local stats cleared.');
  });

  el.btnOpenCup.addEventListener('click', () => {
    if (online.isGuest()) { showToast('Only the Host can start a Party Cup.'); return; }
    Audio.glassClink(1.2);
    app.cupDraftCount = online.isHost() ? Math.max(2, online.getInfo().roster.length) : app.playerCount;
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
    if (!isHostOnline) app.playerCount = Store.setPlayerCount(app.cupDraftCount);
    const fullRoster = isHostOnline ? online.getInfo().roster : Store.getMatchRoster(app.cupDraftCount);
    app.cup = {
      lineup: [...app.cupDraftLineup], idx: 0, fullRoster,
      points: fullRoster.map(() => 0), playerCount: fullRoster.length
    };
    el.cupModal.classList.add('hidden');
    startSelectedGame(app.cup.lineup[0], { fromCup: true });
  });

  el.btnRematch.addEventListener('click', () => {
    if (online.isGuest()) { showToast('Ask the Host for a rematch in Chat!'); return; }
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
    if (online.isGuest()) { showToast('Only the Host can pick the next game.'); return; }
    Audio.glassClink(1.3);
    const others = GAMES.filter((g) => g.id !== app.selectedGameId);
    startSelectedGame(others[Math.floor(Math.random() * others.length)].id);
  });

  el.btnAllGames.addEventListener('click', () => { Audio.glassClink(1.15); openHomeHub(); });

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === ' ' && app.introFinishFn) { e.preventDefault(); app.introFinishFn(); return; }
    if (e.key === 'Escape') {
      if (!el.helpModal.classList.contains('hidden')) { el.helpModal.classList.add('hidden'); canvasEngine.setPaused(false); }
      else if (!el.onlineModal.classList.contains('hidden')) el.onlineModal.classList.add('hidden');
      else if (!el.leaderboardModal.classList.contains('hidden')) el.leaderboardModal.classList.add('hidden');
      else if (!el.cupModal.classList.contains('hidden')) el.cupModal.classList.add('hidden');
      else if (!app.hubOpen) openHomeHub();
    } else if (!app.hubOpen && e.key.toLowerCase() === 'r' && el.victoryBackdrop.classList.contains('hidden')) {
      startSelectedGame(app.selectedGameId, { fromCup: !!app.cup, keepBracket: !!app.bracket });
    } else if (app.hubOpen && e.key.toLowerCase() === 'm') {
      toggleMusic();
    }
  });

  function bootstrap() {
    buildReelScrubber();
    motionReel.resize();
    motionReel.setReel(0);
    canvasEngine.resize(false);
    syncHubUI();
    openHomeHub();

    const params = new URLSearchParams(window.location.search);
    const urlRoom = (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

    if (!Store.isOnboarded()) {
      if (urlRoom.length >= 4) app.pendingRoomCode = urlRoom;
      openWelcomeModal(false);
    } else if (urlRoom.length >= 4) {
      el.inputRoomCode.value = urlRoom;
      el.onlineModal.classList.remove('hidden');
      setTimeout(() => online.joinRoom(urlRoom, getLocalOnlineProfile()), 250);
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
        const activeIdx = motionReel.REELS.indexOf(motionReel.getActiveReel());
        motionReel.REELS.forEach((_, idx) => {
          const bar = document.getElementById(`reelProg_${idx}`);
          if (bar) bar.style.width = idx === activeIdx ? `${(motionReel.getProgress() * 100).toFixed(1)}%` : '0%';
        });
      } else {
        canvasEngine.step(dt);
        canvasEngine.render();
        // Host streams ~30Hz live canvas state snapshots over WebRTC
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
