/* =====================================================================
 * WHYNT ATELIER — 2 FLAGSHIP REAL-TIME CANVAS ARENAS (1P–4P + ONLINE)
 * 1. GLASS PONG (Snappy Start, Smooth Speed Cap, Wide/Shrink/Shield Upgrades)
 * 2. CORE TUG (Rhythm Resonance Ring, 2.6× Perfect Surges, Stamina & Power Chips)
 *
 * BOTTOM-FIRST CAMERA PERSPECTIVE:
 * - Slot 0 (Solo Player / P1 / Online Host) ALWAYS plays at the BOTTOM of their screen.
 * - Online Guests (Slots 1, 2, 3) automatically get a camera-relative viewport transform
 *   so EVERY player plays upward from the BOTTOM of their own screen with upright text!
 * ===================================================================== */
(function (global) {
  'use strict';

  // Whynt Atelier Mineral Enamel Palette
  const SLOT_COLORS = ['#EA5833', '#5294D8', '#44A87D', '#DEA23A'];
  const SLOT_RGB = [
    '234, 88, 51',
    '82, 148, 216',
    '68, 168, 125',
    '222, 162, 58'
  ];

  // Symmetric playable court bounds (leaving top clearance for floating HUD)
  const COURT_CX = 0.50;
  const COURT_CY = 0.54;
  const COURT_HX = 0.44;
  const COURT_HY = 0.42;

  const UPGRADE_META = {
    wide:   { label: 'WIDE',  color: '#44A87D', rgb: '68, 168, 125' },
    shrink: { label: 'SHRK',  color: '#D9626E', rgb: '217, 98, 110' },
    shield: { label: 'SHLD',  color: '#5294D8', rgb: '82, 148, 216' },
    curve:  { label: 'SPIN',  color: '#DEA23A', rgb: '222, 162, 58' },
    anchor: { label: 'LOCK',  color: '#D9626E', rgb: '217, 98, 110' },
    boost:  { label: '2X',    color: '#44A87D', rgb: '68, 168, 125' },
    shock:  { label: 'SURGE', color: '#DEA23A', rgb: '222, 162, 58' }
  };

  function normalizeDiff(diff) {
    if (diff === 'balanced' || diff === 'adaptive') return 'balanced';
    if (diff === 'sharp' || diff === 'rival' || diff === 'pro') return 'sharp';
    return 'chill';
  }

  function createSpring(sx = 1, sy = 1) {
    return { sx, sy, vx: 0, vy: 0 };
  }

  function impulseSpring(spring, ix, iy) {
    if (!spring) return;
    spring.vx += ix;
    spring.vy += iy;
  }

  function updateSpring(spring, dt) {
    if (!spring) return;
    const stiffness = 260, damping = 16;
    const ax = (1 - spring.sx) * stiffness - spring.vx * damping;
    const ay = (1 - spring.sy) * stiffness - spring.vy * damping;
    spring.vx += ax * dt;
    spring.vy += ay * dt;
    spring.sx += spring.vx * dt;
    spring.sy += spring.vy * dt;
  }

  function createCanvasEngine(canvas, hooks) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const view = {
      w: Math.max(window.innerWidth || 0, 320),
      h: Math.max(window.innerHeight || 0, 480),
      dpr: Math.min(window.devicePixelRatio || 1, 2)
    };

    const st = {
      active: false,
      paused: false,
      netMode: 'local', // 'local' | 'host' | 'guest'
      localSlot: 0,
      gameId: 'pong',
      roster: [],
      aiEnabled: false,
      diffMode: 'chill',
      scores: [0, 0, 0, 0],
      targetScore: 3,
      rallyHits: 0,
      peakRally: 0,
      perfectHits: 0,
      roundNum: 1,
      roundDuration: 30,
      roundTimer: 30,
      overdriveActive: false,
      lastTickSec: -1,
      roundLock: false,
      matchOver: false,
      time: 0,
      hitstop: 0,
      shakeTime: 0,
      shakeMag: 0,
      causticEnergy: 0,
      causticPulsePos: { x: 0.5, y: 0.54, strength: 0, slot: 0 },
      hintAlpha: 1.0,
      particles: [],
      shards: [],
      shockwaves: [],
      popups: [],
      pointers: new Map(),
      keys: new Set(),

      pong: null,
      tug: null
    };

    function getPlayerCount() {
      return Math.max(2, st.roster.length || 2);
    }

    /* =================================================================
     * PER-SCREEN VIEWPORT PERSPECTIVE (EVERY PLAYER ON BOTTOM!)
     * ================================================================= */
    function getViewMode() {
      if (st.netMode !== 'guest') return 'normal';
      if (st.gameId === 'pong') {
        if (st.localSlot === 1) return 'flip180';
        if (st.localSlot === 2) return 'rot90ccw';
        if (st.localSlot === 3) return 'rot90cw';
        return 'normal';
      }
      // Core Tug: slots 1 & 2 sit in the top half -> flip 180 so they play at BOTTOM!
      if (st.localSlot === 1 || st.localSlot === 2) return 'flip180';
      return 'normal';
    }

    function worldToScreen(wx, wy) {
      const mode = getViewMode();
      if (mode === 'normal') return { x: wx, y: wy };
      const u = (wx - COURT_CX) / COURT_HX;
      const v = (wy - COURT_CY) / COURT_HY;
      let su = u, sv = v;
      if (mode === 'flip180') { su = -u; sv = -v; }
      else if (mode === 'rot90ccw') { su = v; sv = -u; }
      else if (mode === 'rot90cw') { su = -v; sv = u; }
      return { x: COURT_CX + su * COURT_HX, y: COURT_CY + sv * COURT_HY };
    }

    function screenToWorld(sx, sy) {
      const mode = getViewMode();
      if (mode === 'normal') return { x: sx, y: sy };
      const su = (sx - COURT_CX) / COURT_HX;
      const sv = (sy - COURT_CY) / COURT_HY;
      let u = su, v = sv;
      if (mode === 'flip180') { u = -su; v = -sv; }
      else if (mode === 'rot90ccw') { u = -sv; v = su; }
      else if (mode === 'rot90cw') { u = sv; v = -su; }
      return { x: COURT_CX + u * COURT_HX, y: COURT_CY + v * COURT_HY };
    }

    function getProgression() {
      const totalPts = st.scores.reduce((a, b) => a + b, 0);
      const diff = normalizeDiff(st.diffMode);

      if (diff === 'chill') {
        const level = Math.min(0.32, 0.16 + totalPts * 0.03);
        return {
          diff,
          level,
          stageName: 'CHILL',
          speedScale: 0.90 + level * 0.14,
          paddleScale: 1.12,
          aiMaxSpeed: 0.36,
          aiWakeTopY: 0.62, // Ball moving UP toward AI at TOP; wakes after crossing midfield
          aiAimError: 0.095,
          tugSweetChance: 0.16,
          tugSweetDelay: 0.90,
          tugTapMin: 0.92,
          tugTapSpan: 0.42,
          tugAiPower: 0.80
        };
      }

      if (diff === 'balanced') {
        const level = Math.min(0.62, 0.38 + totalPts * 0.04);
        return {
          diff,
          level,
          stageName: 'BALANCED',
          speedScale: 0.98 + level * 0.14,
          paddleScale: 1.02,
          aiMaxSpeed: 0.58,
          aiWakeTopY: 0.72,
          aiAimError: 0.048,
          tugSweetChance: 0.42,
          tugSweetDelay: 0.84,
          tugTapMin: 0.62,
          tugTapSpan: 0.28,
          tugAiPower: 0.94
        };
      }

      const level = Math.min(0.92, 0.68 + totalPts * 0.04);
      return {
        diff,
        level,
        stageName: 'SHARP',
        speedScale: 1.04 + level * 0.14,
        paddleScale: 0.94,
        aiMaxSpeed: 0.84,
        aiWakeTopY: 0.82,
        aiAimError: 0.02,
        tugSweetChance: 0.72,
        tugSweetDelay: 0.80,
        tugTapMin: 0.40,
        tugTapSpan: 0.20,
        tugAiPower: 1.04
      };
    }

    function setDifficulty(diff) {
      st.diffMode = normalizeDiff(diff);
    }

    function resize(redraw = true) {
      view.w = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0, 320);
      view.h = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0, 480);
      view.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = view.w + 'px';
      canvas.style.height = view.h + 'px';
      canvas.width = Math.round(view.w * view.dpr);
      canvas.height = Math.round(view.h * view.dpr);
      if (redraw) render();
    }

    function spawnPopup(nx, ny, text, slot = 0, scale = 1.0) {
      const sp = worldToScreen(nx, ny);
      st.popups.push({
        x: sp.x * view.w, y: sp.y * view.h, text, slot, scale, life: 1.0, vy: -52
      });
    }

    function emitGlassImpact(nx, ny, slot = 0, count = 12, shardMode = false) {
      const sp = worldToScreen(nx, ny);
      const px = sp.x * view.w, py = sp.y * view.h;
      const safeSlot = slot % 4;
      st.causticPulsePos = { x: sp.x, y: sp.y, strength: 1.0, slot: safeSlot };
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = 80 + Math.random() * 210;
        st.particles.push({
          x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 3.4, slot: safeSlot, life: 1.0
        });
      }
      if (shardMode) {
        for (let i = 0; i < 7; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 65 + Math.random() * 170;
          st.shards.push({
            x: px, y: py, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            size: 5 + Math.random() * 5, rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 11, slot: safeSlot, life: 1.0
          });
        }
      }
      st.shockwaves.push({ x: px, y: py, r: 8, maxR: shardMode ? 128 : 96, slot: safeSlot, life: 1.0 });
    }

    function triggerTactile(shakeMag = 6, freezeSec = 0.026, vibeMs = 14) {
      st.shakeTime = 0.14;
      st.shakeMag = shakeMag;
      st.hitstop = freezeSec;
      if (navigator.vibrate) { try { navigator.vibrate(vibeMs); } catch (e) {} }
    }

    function registerRallyHit() {
      st.rallyHits++;
      if (st.rallyHits > st.peakRally) st.peakRally = st.rallyHits;
      if (st.rallyHits > 0 && st.rallyHits % 6 === 0) {
        spawnPopup(0.5, 0.50, `RALLY ×${st.rallyHits}`, 3, 1.1);
      }
    }

    const ROUND_DURATIONS = { pong: 35, tug: 22 };

    function syncTimerHud(customText = null, urgent = false, overdrive = false) {
      if (!hooks.onTimerUpdate) return;
      const secs = Math.max(0, Math.ceil(st.roundTimer));
      const text = customText || `00:${String(secs).padStart(2, '0')}`;
      hooks.onTimerUpdate({ text, urgent, overdrive, round: `R${st.roundNum}` });
    }

    function unlockRoundHud() {
      st.roundLock = false;
      st.overdriveActive = false;
      st.roundDuration = ROUND_DURATIONS[st.gameId] ?? 30;
      st.roundTimer = st.roundDuration;
      st.lastTickSec = Math.ceil(st.roundTimer);
      syncTimerHud(null, false, false);
    }

    function awardPoint(slotIndex, labelOverride = null) {
      if (st.matchOver || st.roundLock || !st.active) return;
      st.roundLock = true;
      global.WhyntAudio.goalThump();

      st.scores[slotIndex] = (st.scores[slotIndex] || 0) + 1;
      const winner = st.roster[slotIndex] || { name: `P${slotIndex + 1}` };
      spawnPopup(0.5, 0.50, labelOverride || `${winner.name} +1`, slotIndex, 1.24);

      const nextProg = getProgression();
      st.roundNum++;
      st.overdriveActive = false;
      st.roundTimer = st.roundDuration;
      st.lastTickSec = Math.ceil(st.roundTimer);

      if (st.scores[slotIndex] === st.targetScore - 1 && hooks.onDrama) {
        hooks.onDrama(`Match Point · ${winner.name}`);
      }

      if (hooks.onScoreUpdate) {
        hooks.onScoreUpdate({
          scores: st.scores.slice(0, getPlayerCount()),
          scoredSlot: slotIndex,
          stageName: null
        });
      }

      if (st.scores[slotIndex] >= st.targetScore) {
        st.matchOver = true;
        global.WhyntAudio.victoryFanfare();

        const statText = st.gameId === 'tug'
          ? `Perfect Surges · ${st.perfectHits} rhythm hits`
          : `Peak Rally · ${Math.max(1, st.peakRally)} exchanges`;
        const recordCandidate = st.gameId === 'tug'
          ? (st.perfectHits >= 3 ? { label: `${st.perfectHits} SURGES`, raw: st.perfectHits, holder: winner.name } : null)
          : (st.peakRally >= 4 ? { label: `${st.peakRally} RALLY`, raw: st.peakRally, holder: winner.name } : null);

        if (hooks.onMatchEnd) {
          hooks.onMatchEnd({
            winnerIndex: slotIndex,
            scores: st.scores.slice(0, getPlayerCount()),
            stageName: st.aiEnabled ? `Solo · ${nextProg.stageName}` : nextProg.stageName,
            statText,
            recordCandidate
          });
        }
      }
    }

    /* =================================================================
     * GAME INITIALIZERS (SLOT 0 AT BOTTOM, SLOT 1 AT TOP — SYMMETRIC!)
     * ================================================================= */
    function initMatch({ gameId, roster, aiEnabled, diffMode, targetScore = 3, netMode = 'local', localSlot = 0 }) {
      st.active = true;
      st.paused = false;
      st.netMode = netMode || 'local';
      st.localSlot = localSlot || 0;
      st.gameId = gameId;
      st.roster = roster;
      st.aiEnabled = !!aiEnabled;
      st.diffMode = normalizeDiff(diffMode);
      st.targetScore = targetScore;
      st.scores = [0, 0, 0, 0];
      st.rallyHits = 0;
      st.peakRally = 0;
      st.perfectHits = 0;
      st.roundNum = 1;
      st.roundLock = false;
      st.matchOver = false;
      st.particles = [];
      st.shards = [];
      st.shockwaves = [];
      st.popups = [];
      st.pointers.clear();
      st.hintAlpha = 1.0;

      resetCurrentRound();
      render();
    }

    function resetCurrentRound(dirY = Math.random() < 0.5 ? -1 : 1) {
      if (st.gameId === 'pong') resetPong(dirY);
      else resetTug();
    }

    function resetPong(dirY) {
      unlockRoundHud();
      const prog = getProgression();
      const count = getPlayerCount();
      st.rallyHits = 0;
      const angle = count >= 3
        ? Math.random() * Math.PI * 2
        : (dirY < 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + (Math.random() - 0.5) * 0.52;
      const spd = 0.74 * prog.speedScale;
      const sideX = Math.random() < 0.5 ? 0.28 : 0.72;

      st.pong = {
        quad: count >= 3,
        count,
        // Slot 0 = BOTTOM (depth 0.88), Slot 1 = TOP (depth 0.20), Slot 2 = LEFT (0.09), Slot 3 = RIGHT (0.91)
        p: [
          { pos: 0.5, depth: 0.88, vel: 0, dvel: 0, spring: createSpring(), alive: true, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.5, depth: 0.20, vel: 0, dvel: 0, spring: createSpring(), alive: true, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.54, depth: 0.09, vel: 0, dvel: 0, spring: createSpring(), alive: count >= 3, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.54, depth: 0.91, vel: 0, dvel: 0, spring: createSpring(), alive: count >= 4, scale: 1, wideT: 0, shrinkT: 0, shield: false }
        ],
        ball: {
          x: 0.5, y: COURT_CY,
          vx: Math.cos(angle) * spd * (count >= 3 ? 0.85 : 0.66),
          vy: Math.sin(angle) * spd,
          spin: 0, charged: false, lastTouch: -1,
          trail: [], spring: createSpring()
        },
        aiAimOffset: (Math.random() - 0.5) * 2 * prog.aiAimError,
        pickups: [
          { x: sideX, y: COURT_CY, kind: Math.random() < 0.5 ? 'wide' : 'shrink', life: 13.0 }
        ],
        pickupTimer: 3.8,
        servePause: 0.42
      };
    }

    function resetTug() {
      unlockRoundHud();
      const prog = getProgression();
      const count = getPlayerCount();
      // Slot 0 ALWAYS sits at BOTTOM; Slot 1 sits at TOP (symmetric around COURT_CY = 0.54!)
      const anchors = count === 2
        ? [{ x: 0.5, y: 0.84 }, { x: 0.5, y: 0.24 }]
        : count === 3
          ? [{ x: 0.5, y: 0.84 }, { x: 0.18, y: 0.26 }, { x: 0.82, y: 0.26 }]
          : [{ x: 0.20, y: 0.84 }, { x: 0.80, y: 0.24 }, { x: 0.20, y: 0.24 }, { x: 0.80, y: 0.84 }];
      st.tug = {
        count,
        anchors,
        core: { x: 0.5, y: COURT_CY, vx: 0, vy: 0, spring: createSpring() },
        ringPhase: 0,
        ringSpeed: 0.58,
        stamina: [1, 1, 1, 1],
        combos: [0, 0, 0, 0],
        boostT: [0, 0, 0, 0],
        lockedT: [0, 0, 0, 0],
        pulses: [0, 0, 0, 0],
        powerChip: null,
        powerTimer: 3.2,
        aiTimer: prog.tugTapMin + Math.random() * prog.tugTapSpan,
        aiTriedRing: false
      };
    }

    /* =================================================================
     * INPUTS & BOTTOM-FIRST PERSPECTIVE MAPPING (LOCAL 1P–4P + ONLINE)
     * ================================================================= */
    function zoneForPoint(nx, ny, count) {
      if (count <= 2) return ny >= COURT_CY ? 0 : 1; // Bottom = P1 (Slot 0), Top = P2 (Slot 1)
      if (count === 3) {
        if (ny >= COURT_CY) return 0;
        return nx < 0.5 ? 1 : 2;
      }
      if (ny >= COURT_CY) return nx < 0.5 ? 0 : 3;
      return nx < 0.5 ? 2 : 1;
    }

    function pongZoneForPoint(nx, ny, count) {
      if (count <= 2) return ny >= COURT_CY ? 0 : 1;
      const dBot = 1 - ny, dTop = ny, dLeft = nx, dRight = count >= 4 ? (1 - nx) : 99;
      const minD = Math.min(dBot, dTop, dLeft, dRight);
      if (minD === dBot) return 0;
      if (minD === dTop) return 1;
      if (minD === dLeft) return 2;
      return 3;
    }

    function emitGuestInput(payload) {
      if (st.netMode === 'guest' && hooks.onNetInput) hooks.onNetInput(payload);
    }

    function movePong(slot, wx, wy) {
      const pg = st.pong;
      if (!pg || !pg.p[slot]) return;
      const p = pg.p[slot];
      if (slot === 0) {
        // BOTTOM paddle
        const cx = Math.max(0.14, Math.min(0.86, wx));
        const cy = (st.aiEnabled && wy < 0.72) ? 0.88 : Math.max(0.83, Math.min(0.91, wy));
        p.vel = (cx - p.pos) * 26;
        p.dvel = (cy - p.depth) * 26;
        p.pos = cx;
        p.depth = cy;
      } else if (slot === 1) {
        // TOP paddle
        const cx = Math.max(0.14, Math.min(0.86, wx));
        const cy = Math.max(0.17, Math.min(0.24, wy));
        p.vel = (cx - p.pos) * 26;
        p.dvel = (cy - p.depth) * 26;
        p.pos = cx;
        p.depth = cy;
      } else {
        // LEFT / RIGHT paddles (3P / 4P)
        const cy = Math.max(0.22, Math.min(0.86, wy));
        p.vel = (cy - p.pos) * 26;
        p.pos = cy;
      }
    }

    function handleTugTap(slot, powerScale = 1.0) {
      const tg = st.tug;
      if (!tg || slot >= tg.count || st.roundLock || st.matchOver) return;
      const anc = tg.anchors[slot];
      const dx = anc.x - tg.core.x;
      const dy = anc.y - tg.core.y;
      const dist = Math.hypot(dx, dy) || 1;

      const isSweet = tg.ringPhase >= 0.74;
      const clutchMult = st.roundTimer <= 5 ? 1.4 : 1.0;
      const boostMult = tg.boostT[slot] > 0 ? 1.65 : 1.0;
      const lockPenalty = tg.lockedT[slot] > 0 ? 0.48 : 1.0;

      let pullPower = 0;
      if (isSweet) {
        tg.combos[slot] = Math.min(5, (tg.combos[slot] || 0) + 1);
        tg.stamina[slot] = Math.min(1.0, tg.stamina[slot] + 0.36);
        if (slot === 0 || !st.aiEnabled) st.perfectHits++;
        const comboBonus = 1 + (tg.combos[slot] - 1) * 0.22;
        pullPower = 0.29 * comboBonus * clutchMult * boostMult * lockPenalty * powerScale;
        tg.ringPhase = 0;
        tg.aiTriedRing = false;
        global.WhyntAudio.powerUpGood();
        triggerTactile(6, 0.02, 16);
        emitGlassImpact(tg.core.x, tg.core.y, slot, 14, false);
        spawnPopup(anc.x, anc.y + (anc.y > COURT_CY ? -0.09 : 0.09),
          tg.combos[slot] >= 2 ? `PERFECT ×${tg.combos[slot]}` : 'PERFECT SURGE', slot, 1.05);

        if (tg.powerChip) {
          const kind = tg.powerChip.kind;
          tg.powerChip = null;
          const name = st.roster[slot]?.name || `P${slot + 1}`;
          if (kind === 'boost') {
            tg.boostT[slot] = 4.5;
            spawnPopup(0.5, 0.46, `${name}: 2× OVERCLOCK`, slot, 1.1);
          } else if (kind === 'anchor') {
            for (let k = 0; k < tg.count; k++) if (k !== slot) tg.lockedT[k] = 3.2;
            global.WhyntAudio.powerUpDebuff();
            spawnPopup(0.5, 0.46, `${name}: RIVALS LOCKED`, slot, 1.1);
          } else if (kind === 'shock') {
            pullPower += 0.26 * powerScale;
            global.WhyntAudio.powerSmash();
            spawnPopup(0.5, 0.46, `${name}: PLASMA YANK`, 3, 1.15);
          }
        }
      } else {
        const stamMult = 0.40 + tg.stamina[slot] * 0.60;
        tg.stamina[slot] = Math.max(0.14, tg.stamina[slot] - 0.15);
        tg.combos[slot] = 0;
        pullPower = 0.115 * stamMult * clutchMult * boostMult * lockPenalty * powerScale;
        global.WhyntAudio.tugPulse(slot % 2 === 0);
      }

      tg.core.vx += (dx / dist) * pullPower;
      tg.core.vy += (dy / dist) * pullPower;
      tg.pulses[slot] = isSweet ? 1.0 : 0.55;
      impulseSpring(tg.core.spring, isSweet ? 2.2 : 1.1, isSweet ? -2.2 : -1.1);
      st.rallyHits++;
    }

    function applySlotActionDown(slot, wx, wy) {
      if (st.gameId === 'pong') movePong(slot, wx, wy);
      else if (st.gameId === 'tug') handleTugTap(slot);
    }

    function applySlotActionMove(slot, wx, wy) {
      if (st.gameId === 'pong') movePong(slot, wx, wy);
    }

    function onPointerDown(e) {
      if (!st.active || st.paused || st.matchOver) return;
      e.preventDefault();
      global.WhyntAudio.wake();
      st.hintAlpha = Math.min(st.hintAlpha, 0.25);

      const sx = e.clientX / view.w, sy = e.clientY / view.h;
      const wp = screenToWorld(sx, sy);
      const count = getPlayerCount();
      let slot;
      if (st.netMode === 'guest') slot = st.localSlot;
      else if (st.netMode === 'host') slot = 0;
      else if (st.aiEnabled) slot = 0; // Full-screen 1P input!
      else slot = st.gameId === 'pong' ? pongZoneForPoint(wp.x, wp.y, count) : zoneForPoint(wp.x, wp.y, count);

      st.pointers.set(e.pointerId, { slot, nx: wp.x, ny: wp.y });

      if (st.netMode === 'guest') { emitGuestInput({ a: 'down', nx: wp.x, ny: wp.y }); return; }
      applySlotActionDown(slot, wp.x, wp.y);
    }

    function onPointerMove(e) {
      const ptr = st.pointers.get(e.pointerId);
      if (!ptr || !st.active || st.paused || st.matchOver) return;
      const sx = e.clientX / view.w, sy = e.clientY / view.h;
      const wp = screenToWorld(sx, sy);
      ptr.nx = wp.x; ptr.ny = wp.y;
      if (st.netMode === 'guest') { emitGuestInput({ a: 'move', nx: wp.x, ny: wp.y }); return; }
      applySlotActionMove(ptr.slot, wp.x, wp.y);
    }

    function onPointerEnd(e) {
      if (!st.pointers.has(e.pointerId)) return;
      st.pointers.delete(e.pointerId);
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerEnd);
    canvas.addEventListener('pointercancel', onPointerEnd);

    function onKeyDown(e) {
      if (!st.active || st.paused || st.matchOver) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      const isFresh = !st.keys.has(k);
      st.keys.add(k);
      st.hintAlpha = Math.max(0, st.hintAlpha - 0.35);

      if (isFresh && st.gameId === 'tug') {
        if (st.netMode === 'guest') {
          if (['q', 'w', ' ', 'enter', 'arrowup', 'p', 'z', 'm'].includes(k)) emitGuestInput({ a: 'tap' });
          return;
        }
        if (st.netMode === 'host') {
          if (['q', 'w', ' ', 'enter', 'arrowup'].includes(k)) handleTugTap(0);
          return;
        }
        if (st.aiEnabled) {
          if (['q', 'w', ' ', 'enter', 'arrowup', 'p'].includes(k)) handleTugTap(0);
          return;
        }
        if (k === 'q' || k === 'w' || k === ' ') handleTugTap(0);
        if (k === 'p' || k === 'arrowup' || k === 'enter') handleTugTap(1);
        if (k === 'z' || k === 'i') handleTugTap(2);
        if (k === 'm' || k === '8') handleTugTap(3);
      }
    }

    function onKeyUp(e) { st.keys.delete(e.key.toLowerCase()); }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    /* =================================================================
     * SIMULATION LOOP
     * ================================================================= */
    function step(dt) {
      st.time += dt;
      if (st.pointers.size > 0 && st.hintAlpha > 0) st.hintAlpha = Math.max(0, st.hintAlpha - dt * 2.5);
      if (st.causticPulsePos.strength > 0) st.causticPulsePos.strength = Math.max(0, st.causticPulsePos.strength - dt * 2.2);

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; p.life -= dt * 2.3;
        if (p.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.shards.length - 1; i >= 0; i--) {
        const s = st.shards[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vrot * dt; s.vx *= 0.95; s.vy *= 0.95; s.life -= dt * 1.9;
        if (s.life <= 0) st.shards.splice(i, 1);
      }
      for (let i = st.shockwaves.length - 1; i >= 0; i--) {
        const s = st.shockwaves[i];
        s.r += (s.maxR - s.r) * dt * 9.5; s.life -= dt * 2.4;
        if (s.life <= 0) st.shockwaves.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        const pop = st.popups[i];
        pop.y += pop.vy * dt; pop.vy *= 0.93; pop.life -= dt * 1.15;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }

      if (st.shakeTime > 0) st.shakeTime = Math.max(0, st.shakeTime - dt);
      if (st.hitstop > 0) { st.hitstop = Math.max(0, st.hitstop - dt); return; }
      if (!st.active || st.paused || st.matchOver) return;

      // Online Guest sends camera-relative left/right steering transformed to world space!
      if (st.netMode === 'guest') {
        let sx = 0;
        if (st.keys.has('a') || st.keys.has('arrowleft')) sx -= 1;
        if (st.keys.has('d') || st.keys.has('arrowright')) sx += 1;
        if (sx !== 0) {
          const mode = getViewMode();
          if (mode === 'flip180') emitGuestInput({ a: 'keyMove', dx: -sx, dy: 0 });
          else if (mode === 'rot90ccw') emitGuestInput({ a: 'keyMove', dx: 0, dy: sx });
          else if (mode === 'rot90cw') emitGuestInput({ a: 'keyMove', dx: 0, dy: -sx });
          else emitGuestInput({ a: 'keyMove', dx: sx, dy: 0 });
        }
        return;
      }

      stepRoundTimer(dt);
      applyKeyboardContinuous(dt);
      if (st.gameId === 'pong') stepPong(st.overdriveActive ? dt * 1.12 : dt);
      else stepTug(dt);
    }

    function stepRoundTimer(dt) {
      if (st.roundLock || st.matchOver || st.overdriveActive) return;
      st.roundTimer = Math.max(0, st.roundTimer - dt);
      const sec = Math.ceil(st.roundTimer);
      if (sec !== st.lastTickSec) {
        st.lastTickSec = sec;
        const urgent = sec <= 5 && sec > 0;
        if (urgent) global.WhyntAudio.timerTick(true);
        syncTimerHud(null, urgent, false);
      }
      if (st.roundTimer <= 0) {
        if (st.gameId === 'tug' && st.tug) {
          const tg = st.tug;
          const aspect = view.w / view.h;
          let bestSlot = 0, bestDist = Infinity;
          for (let i = 0; i < tg.count; i++) {
            const d = Math.hypot((tg.core.x - tg.anchors[i].x) * aspect, tg.core.y - tg.anchors[i].y);
            if (d < bestDist) { bestDist = d; bestSlot = i; }
          }
          triggerTactile(10, 0.04, 26);
          emitGlassImpact(tg.core.x, tg.core.y, bestSlot, 24, true);
          awardPoint(bestSlot, `TIME UP · ${st.roster[bestSlot].name} CLOSEST`);
          if (!st.matchOver) resetTug();
        } else {
          st.overdriveActive = true;
          global.WhyntAudio.suddenDeath();
          if (hooks.onDrama) hooks.onDrama('Overdrive · Next Goal Wins');
          spawnPopup(0.5, 0.50, 'OVERDRIVE', 3, 1.2);
          syncTimerHud('OVERDRIVE', false, true);
        }
      }
    }

    function applyKeyboardContinuous(dt) {
      if (st.gameId !== 'pong' || !st.pong) return;
      const spd = 1.08 * dt;
      const p = st.pong.p;
      const allowArrowsForP0 = st.aiEnabled || st.netMode === 'host';
      const leftP0 = st.keys.has('a') || (allowArrowsForP0 && st.keys.has('arrowleft'));
      const rightP0 = st.keys.has('d') || (allowArrowsForP0 && st.keys.has('arrowright'));
      if (leftP0) { p[0].pos = Math.max(0.14, p[0].pos - spd); p[0].vel = -0.8; }
      if (rightP0) { p[0].pos = Math.min(0.86, p[0].pos + spd); p[0].vel = 0.8; }

      if (!st.aiEnabled && st.netMode === 'local') {
        if (st.keys.has('arrowleft')) { p[1].pos = Math.max(0.14, p[1].pos - spd); p[1].vel = -0.8; }
        if (st.keys.has('arrowright')) { p[1].pos = Math.min(0.86, p[1].pos + spd); p[1].vel = 0.8; }
      }
      if (st.pong.quad && st.netMode === 'local') {
        if (st.keys.has('i') || st.keys.has('z')) p[2].pos = Math.max(0.22, p[2].pos - spd);
        if (st.keys.has('k') || st.keys.has('x')) p[2].pos = Math.min(0.86, p[2].pos + spd);
        if (st.pong.count >= 4) {
          if (st.keys.has('8') || st.keys.has('u')) p[3].pos = Math.max(0.22, p[3].pos - spd);
          if (st.keys.has('5') || st.keys.has('m')) p[3].pos = Math.min(0.86, p[3].pos + spd);
        }
      }
    }

    function stepPong(dt) {
      const pg = st.pong;
      const prog = getProgression();
      pg.p.forEach((p) => {
        updateSpring(p.spring, dt);
        if (p.wideT > 0) p.wideT = Math.max(0, p.wideT - dt);
        if (p.shrinkT > 0) p.shrinkT = Math.max(0, p.shrinkT - dt);
        const targetSc = p.wideT > 0 ? 1.56 : (p.shrinkT > 0 ? 0.62 : 1.0);
        p.scale = (p.scale || 1) + (targetSc - (p.scale || 1)) * Math.min(1, dt * 10);
      });
      updateSpring(pg.ball.spring, dt);
      if (pg.servePause > 0) { pg.servePause -= dt; return; }

      pg.pickupTimer = (pg.pickupTimer ?? 3.8) - dt;
      if (pg.pickupTimer <= 0 && pg.pickups.length < 2) {
        const pool = ['wide', 'shrink', 'shield', 'curve'];
        pg.pickups.push({
          x: 0.24 + Math.random() * 0.52,
          y: 0.36 + Math.random() * 0.36,
          kind: pool[Math.floor(Math.random() * pool.length)],
          life: 12.0
        });
        pg.pickupTimer = 4.6 + Math.random() * 2.0;
      }
      for (let i = pg.pickups.length - 1; i >= 0; i--) {
        pg.pickups[i].life -= dt;
        if (pg.pickups[i].life <= 0) pg.pickups.splice(i, 1);
      }

      // Human-like Pong AI at TOP (Slot 1): reacts when ball travels UP past wake threshold!
      if (st.aiEnabled && !pg.quad) {
        const prev = pg.p[1].pos;
        const reacting = pg.ball.vy < 0 && pg.ball.y <= prog.aiWakeTopY;
        const targetX = reacting ? (pg.ball.x + (pg.aiAimOffset || 0)) : 0.5;
        const diffX = targetX - pg.p[1].pos;
        const maxStep = prog.aiMaxSpeed * dt;
        const move = Math.max(-maxStep, Math.min(maxStep, diffX * 4.5 * dt));
        pg.p[1].pos = Math.max(0.14, Math.min(0.86, pg.p[1].pos + move));
        pg.p[1].vel = (pg.p[1].pos - prev) / dt;
      }

      const b = pg.ball;
      b.trail.push({ x: b.x, y: b.y, charged: b.charged, slot: b.lastTouch >= 0 ? b.lastTouch : 0 });
      if (b.trail.length > 13) b.trail.shift();

      const subSteps = 4;
      const subDt = dt / subSteps;
      const baseHalf = 0.142 * prog.paddleScale;
      const p0Half = baseHalf * (pg.p[0].scale || 1);
      const p1Half = baseHalf * (pg.p[1].scale || 1) * (st.aiEnabled && prog.diff === 'chill' ? 0.88 : 1.0);
      const p2Half = baseHalf * (pg.p[2].scale || 1);
      const p3Half = baseHalf * (pg.p[3].scale || 1);
      const MAX_VY = st.overdriveActive ? 1.18 : (prog.diff === 'chill' ? 1.02 : 1.10);
      const MIN_VY = 0.50;

      for (let s = 0; s < subSteps; s++) {
        b.vx += b.spin * subDt * 0.50;
        b.spin *= Math.pow(0.985, subDt * 60);
        if (!pg.quad && Math.abs(b.vy) < MIN_VY) b.vy = (b.vy >= 0 ? 1 : -1) * MIN_VY;
        b.vx = Math.max(-1.02, Math.min(1.02, b.vx));
        b.vy = Math.max(-MAX_VY, Math.min(MAX_VY, b.vy));

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        // Pickup orb collection
        for (let pi = pg.pickups.length - 1; pi >= 0; pi--) {
          const pk = pg.pickups[pi];
          if (Math.hypot(b.x - pk.x, b.y - pk.y) < 0.054) {
            const owner = b.lastTouch >= 0 ? b.lastTouch : (b.vy < 0 ? 0 : 1);
            const name = st.roster[owner]?.name || `P${owner + 1}`;
            if (pk.kind === 'wide') {
              pg.p[owner].wideT = 9.0; pg.p[owner].shrinkT = 0;
              impulseSpring(pg.p[owner].spring, 2.0, -1.0);
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${name}: WIDE BOARD`, owner, 1.05);
            } else if (pk.kind === 'shrink') {
              for (let k = 0; k < pg.count; k++) {
                if (k !== owner) { pg.p[k].shrinkT = 7.5; pg.p[k].wideT = 0; impulseSpring(pg.p[k].spring, -1.6, 1.4); }
              }
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(pk.x, pk.y, 'RIVAL SHRUNK', owner, 1.05);
            } else if (pk.kind === 'shield') {
              pg.p[owner].shield = true;
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${name}: SHIELD`, owner, 1.05);
            } else if (pk.kind === 'curve') {
              b.charged = true;
              b.spin = (Math.random() < 0.5 ? -1 : 1) * 1.05;
              global.WhyntAudio.stageEscalate();
              spawnPopup(pk.x, pk.y, 'CURVE SHOT', 3, 1.05);
            }
            emitGlassImpact(pk.x, pk.y, owner, 14, false);
            pg.pickups.splice(pi, 1);
          }
        }

        // BOTTOM paddle (Slot 0 — Local Player / Host)
        if (b.vy > 0 && Math.abs(b.y - pg.p[0].depth) <= 0.026 && Math.abs(b.x - pg.p[0].pos) <= p0Half) {
          b.y = pg.p[0].depth - 0.026;
          registerRallyHit();
          const hit = (b.x - pg.p[0].pos) / p0Half;
          const isSmash = pg.p[0].dvel < -0.65;
          b.charged = isSmash;
          b.lastTouch = 0;
          b.vy = -Math.min(MAX_VY, Math.abs(b.vy) * (isSmash ? 1.08 : 1.02));
          b.vx = hit * 0.68 + pg.p[0].vel * 0.14;
          b.spin = Math.max(-1.05, Math.min(1.05, pg.p[0].vel * 0.34));
          pg.aiAimOffset = (Math.random() - 0.5) * 2 * prog.aiAimError;
          impulseSpring(pg.p[0].spring, 1.6, -2.2);
          impulseSpring(b.spring, 2.2, -2.2);
          if (isSmash) {
            global.WhyntAudio.powerSmash(); triggerTactile(6, 0.024, 18);
            emitGlassImpact(b.x, b.y, 0, 16, true); spawnPopup(b.x, b.y - 0.05, 'SMASH', 0, 1.0);
          } else {
            global.WhyntAudio.glassClink(1.1); emitGlassImpact(b.x, b.y, 0, 9, false);
          }
        }

        // TOP paddle (Slot 1 — AI / P2 / Guest 1)
        if (b.vy < 0 && Math.abs(b.y - pg.p[1].depth) <= 0.026 && Math.abs(b.x - pg.p[1].pos) <= p1Half) {
          b.y = pg.p[1].depth + 0.026;
          registerRallyHit();
          const hit = (b.x - pg.p[1].pos) / p1Half;
          const isSmash = pg.p[1].dvel > 0.65;
          b.charged = isSmash;
          b.lastTouch = 1;
          b.vy = Math.min(MAX_VY, Math.abs(b.vy) * (isSmash ? 1.08 : 1.02));
          b.vx = hit * 0.65 + pg.p[1].vel * 0.12;
          b.spin = Math.max(-1.0, Math.min(1.0, pg.p[1].vel * 0.32));
          impulseSpring(pg.p[1].spring, 1.6, -2.2);
          impulseSpring(b.spring, 2.2, -2.2);
          if (isSmash) {
            global.WhyntAudio.powerSmash(); triggerTactile(6, 0.024, 18);
            emitGlassImpact(b.x, b.y, 1, 16, true); spawnPopup(b.x, b.y + 0.05, 'SMASH', 1, 1.0);
          } else {
            global.WhyntAudio.glassClink(1.1); emitGlassImpact(b.x, b.y, 1, 9, false);
          }
        }

        // LEFT / RIGHT paddles (3P / 4P Quad-Wall)
        if (pg.quad && b.vx < 0 && Math.abs(b.x - pg.p[2].depth) <= 0.028 && Math.abs(b.y - pg.p[2].pos) <= p2Half) {
          b.x = pg.p[2].depth + 0.028;
          b.vx = Math.min(1.02, Math.abs(b.vx) * 1.025);
          b.vy = ((b.y - pg.p[2].pos) / p2Half) * 0.68;
          b.lastTouch = 2; registerRallyHit(); impulseSpring(pg.p[2].spring, -2.0, 1.5);
          global.WhyntAudio.glassClink(1.15); emitGlassImpact(b.x, b.y, 2, 10, false);
        }
        if (pg.count >= 4 && b.vx > 0 && Math.abs(b.x - pg.p[3].depth) <= 0.028 && Math.abs(b.y - pg.p[3].pos) <= p3Half) {
          b.x = pg.p[3].depth - 0.028;
          b.vx = -Math.min(1.02, Math.abs(b.vx) * 1.025);
          b.vy = ((b.y - pg.p[3].pos) / p3Half) * 0.68;
          b.lastTouch = 3; registerRallyHit(); impulseSpring(pg.p[3].spring, -2.0, 1.5);
          global.WhyntAudio.glassClink(1.15); emitGlassImpact(b.x, b.y, 3, 10, false);
        }

        const awardQuadScorer = (missedSlot) => {
          const scorer = b.lastTouch >= 0 && b.lastTouch !== missedSlot ? b.lastTouch : ((missedSlot + 1) % pg.count);
          triggerTactile(9, 0.04, 24);
          emitGlassImpact(Math.max(0.06, Math.min(0.94, b.x)), Math.max(0.14, Math.min(0.94, b.y)), scorer, 20, true);
          awardPoint(scorer);
          if (!st.matchOver) resetPong(missedSlot === 0 ? 1 : -1);
        };

        if (b.x < 0.055) {
          if (pg.quad) {
            if (pg.p[2].shield) {
              pg.p[2].shield = false; b.x = 0.075; b.vx = Math.abs(b.vx); b.lastTouch = 2;
              global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, b.y, 2, 16, true); spawnPopup(0.14, b.y, 'SHIELD SAVE', 2, 1.0); continue;
            }
            awardQuadScorer(2); return;
          }
          b.x = 0.055; b.vx = Math.abs(b.vx); global.WhyntAudio.glassClink(0.75); emitGlassImpact(b.x, b.y, 0, 7, false);
        } else if (b.x > 0.945) {
          if (pg.count >= 4) {
            if (pg.p[3].shield) {
              pg.p[3].shield = false; b.x = 0.925; b.vx = -Math.abs(b.vx); b.lastTouch = 3;
              global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, b.y, 3, 16, true); spawnPopup(0.86, b.y, 'SHIELD SAVE', 3, 1.0); continue;
            }
            awardQuadScorer(3); return;
          }
          b.x = 0.945; b.vx = -Math.abs(b.vx); global.WhyntAudio.glassClink(0.75); emitGlassImpact(b.x, b.y, 1, 7, false);
        }

        // Top goal line (behind Slot 1 -> Slot 0 scores!)
        if (b.y < 0.12) {
          if (pg.p[1].shield) {
            pg.p[1].shield = false; b.y = 0.145; b.vy = Math.abs(b.vy); b.lastTouch = 1;
            global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, 0.145, 1, 16, true); spawnPopup(b.x, 0.20, 'SHIELD SAVE', 1, 1.0); continue;
          }
          if (pg.quad) { awardQuadScorer(1); return; }
          triggerTactile(9, 0.04, 24); emitGlassImpact(b.x, 0.13, 0, 20, true);
          awardPoint(0); if (!st.matchOver) resetPong(-1); return;
        }
        // Bottom goal line (behind Slot 0 -> Slot 1 scores!)
        else if (b.y > 0.96) {
          if (pg.p[0].shield) {
            pg.p[0].shield = false; b.y = 0.935; b.vy = -Math.abs(b.vy); b.lastTouch = 0;
            global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, 0.935, 0, 16, true); spawnPopup(b.x, 0.87, 'SHIELD SAVE', 0, 1.0); continue;
          }
          if (pg.quad) { awardQuadScorer(0); return; }
          triggerTactile(9, 0.04, 24); emitGlassImpact(b.x, 0.945, 1, 20, true);
          awardPoint(1); if (!st.matchOver) resetPong(1); return;
        }
      }

      st.causticEnergy = Math.min(1.4, Math.hypot(b.vx, b.vy) * 0.8);
      pg.p.forEach((p) => { p.vel *= 0.8; p.dvel *= 0.8; });
    }

    function stepTug(dt) {
      const tg = st.tug;
      const prog = getProgression();
      updateSpring(tg.core.spring, dt);

      tg.ringPhase += dt * (tg.ringSpeed + prog.level * 0.10);
      if (tg.ringPhase >= 1.05) {
        tg.ringPhase = 0;
        tg.aiTriedRing = false;
      }

      for (let i = 0; i < 4; i++) {
        if (tg.pulses[i] > 0) tg.pulses[i] = Math.max(0, tg.pulses[i] - dt * 3.4);
        if (tg.boostT[i] > 0) tg.boostT[i] = Math.max(0, tg.boostT[i] - dt);
        if (tg.lockedT[i] > 0) tg.lockedT[i] = Math.max(0, tg.lockedT[i] - dt);
        tg.stamina[i] = Math.min(1.0, (tg.stamina[i] ?? 1) + dt * 0.44);
      }

      if (tg.powerChip) {
        tg.powerChip.life -= dt;
        if (tg.powerChip.life <= 0) tg.powerChip = null;
      } else {
        tg.powerTimer -= dt;
        if (tg.powerTimer <= 0) {
          const kinds = ['boost', 'anchor', 'shock'];
          tg.powerChip = { kind: kinds[Math.floor(Math.random() * kinds.length)], life: 6.0 };
          tg.powerTimer = 4.4 + Math.random() * 2.0;
          global.WhyntAudio.stageEscalate();
        }
      }

      if (st.aiEnabled) {
        tg.aiTimer -= dt;
        if (tg.ringPhase >= prog.tugSweetDelay && !tg.aiTriedRing) {
          tg.aiTriedRing = true;
          if (Math.random() < prog.tugSweetChance) {
            handleTugTap(1, prog.tugAiPower);
            tg.aiTimer = prog.tugTapMin + Math.random() * prog.tugTapSpan;
          }
        } else if (tg.aiTimer <= 0) {
          handleTugTap(1, prog.tugAiPower);
          tg.aiTimer = prog.tugTapMin + Math.random() * prog.tugTapSpan;
        }
      }

      const c = tg.core;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= Math.pow(0.91, dt * 60);
      c.vy *= Math.pow(0.91, dt * 60);
      c.x = Math.max(0.1, Math.min(0.9, c.x));
      c.y = Math.max(0.16, Math.min(0.92, c.y));

      const aspect = view.w / view.h;
      for (let i = 0; i < tg.count; i++) {
        const anc = tg.anchors[i];
        if (Math.hypot((c.x - anc.x) * aspect, c.y - anc.y) < 0.095) {
          triggerTactile(11, 0.045, 28);
          emitGlassImpact(anc.x, anc.y, i, 26, true);
          awardPoint(i, `${st.roster[i].name} CAPTURED CORE`);
          if (!st.matchOver) resetTug();
          return;
        }
      }
    }

    /* =================================================================
     * WHYNT ATELIER WARM BASALT & ENAMEL RENDERER (CAMERA-TRANSFORMED!)
     * ================================================================= */
    function roundRectPath(x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }

    function drawBasaltField(w, h) {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0B0A09');
      bg.addColorStop(0.5, '#131210');
      bg.addColorStop(1, '#0B0A09');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle drifting warm ivory motes (organic depth, zero grid clutter)
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const px = ((i * 0.173 + st.time * (0.008 + (i % 3) * 0.003)) % 1) * w;
        const py = ((i * 0.271 + Math.sin(st.time * 0.45 + i * 1.9) * 0.04 + 1) % 1) * h;
        const r = 1.1 + (i % 3) * 0.6;
        ctx.fillStyle = `rgba(243, 239, 230, ${0.045 + Math.sin(st.time * 1.3 + i) * 0.025})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Gentle bottom orientation aura for local player's side
      const mySlot = st.netMode === 'local' ? 0 : st.localSlot;
      const myRgb = SLOT_RGB[mySlot % 4];
      const botGlow = ctx.createRadialGradient(w * 0.5, h * 0.98, 12, w * 0.5, h * 0.98, Math.min(w, h) * 0.44);
      botGlow.addColorStop(0, `rgba(${myRgb}, 0.09)`);
      botGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = botGlow;
      ctx.fillRect(0, 0, w, h);

      if (st.causticPulsePos.strength > 0) {
        const ix = st.causticPulsePos.x * w, iy = st.causticPulsePos.y * h;
        const ir = Math.min(w, h) * 0.28 * (1.2 - st.causticPulsePos.strength * 0.2);
        const rgb = SLOT_RGB[st.causticPulsePos.slot % 4];
        const ig = ctx.createRadialGradient(ix, iy, 4, ix, iy, ir);
        ig.addColorStop(0, `rgba(${rgb}, ${0.22 * st.causticPulsePos.strength})`);
        ig.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = ig; ctx.fillRect(0, 0, w, h);
      }

      roundRectPath(14, 14, w - 28, h - 28, 24);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(243, 239, 230, 0.085)';
      ctx.stroke();
    }

    function drawGlassCapsule(cx, cy, pw, ph, slot = 0, spring = null, vx = 0, rimOverride = null) {
      const sx = spring ? spring.sx : 1, sy = spring ? spring.sy : 1;
      const w = pw * sx, h = ph * sy;
      const x = cx - w * 0.5, y = cy - h * 0.5;
      const rad = Math.min(h * 0.48, w * 0.48);
      const rgb = SLOT_RGB[slot % 4];

      ctx.save();
      // Cast shadow onto the frosted slate glass table below (matching cover_pong.webp!)
      ctx.shadowColor = `rgba(${rgb}, 0.42)`;
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 6;
      roundRectPath(x, y, w, h, rad);
      const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
      bodyGrad.addColorStop(0, `rgba(255, 245, 240, 0.55)`);
      bodyGrad.addColorStop(0.24, `rgba(${rgb}, 0.88)`);
      bodyGrad.addColorStop(0.76, `rgba(${rgb}, 0.62)`);
      bodyGrad.addColorStop(1, `rgba(${rgb}, 0.95)`);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      // Internal beveled blown-glass refraction bar
      ctx.save();
      ctx.clip();
      const shift = Math.max(-w * 0.25, Math.min(w * 0.25, vx * 14));
      const sheen = ctx.createLinearGradient(cx - w * 0.38 + shift, y, cx + w * 0.38 + shift, y + h);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.5, 'rgba(255,252,245,0.44)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen; ctx.fillRect(x, y, w, h);
      // Crisp inner highlight ridge
      roundRectPath(x + 2.5, y + 2, Math.max(2, w - 5), Math.max(2, h * 0.36), rad * 0.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.26)'; ctx.fill();
      ctx.restore();

      roundRectPath(x, y, w, h, rad);
      ctx.lineWidth = rimOverride ? 2.6 : 1.5;
      ctx.strokeStyle = rimOverride || 'rgba(255, 248, 238, 0.78)';
      ctx.stroke();
      ctx.restore();
    }

    function drawGlassOrb(cx, cy, r, slot = 0, spring = null, trail = null, goldAccent = false, hammered = false) {
      if (trail && trail.length > 1) {
        // Golden stardust light-dust comet tail (matching cover_pong.webp!)
        trail.forEach((pt, i) => {
          const frac = (i + 1) / trail.length;
          const sp = worldToScreen(pt.x, pt.y);
          const tx = sp.x * view.w, ty = sp.y * view.h;
          ctx.beginPath();
          ctx.arc(tx, ty, r * (pt.charged ? 0.92 : 0.65) * frac, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(246, 200, 104, ${frac * (pt.charged ? 0.42 : 0.22)})`;
          ctx.fill();
          if (i % 2 === 0) {
            ctx.beginPath();
            ctx.arc(tx + Math.sin(i * 4.1 + st.time * 9) * 8 * frac, ty + Math.cos(i * 3.7) * 8 * frac, 1.4 * frac, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 244, 210, ${frac * 0.75})`; ctx.fill();
          }
        });
      }
      const sx = spring ? spring.sx : 1, sy = spring ? spring.sy : 1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);

      // Luminous warm ceramic/gold halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.3);
      halo.addColorStop(0, goldAccent ? 'rgba(246, 200, 104, 0.42)' : 'rgba(255, 244, 214, 0.34)');
      halo.addColorStop(1, 'rgba(246, 200, 104, 0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, r * 2.3, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
      if (goldAccent) {
        grad.addColorStop(0, '#FFFDF0'); grad.addColorStop(0.45, '#F2BE54'); grad.addColorStop(0.82, '#B6771B'); grad.addColorStop(1, '#58370B');
      } else {
        grad.addColorStop(0, '#FFFFFF'); grad.addColorStop(0.55, '#FBF1DA'); grad.addColorStop(1, '#C9A469');
      }
      ctx.fillStyle = grad; ctx.fill();

      if (hammered) {
        // Sculpted hammered-gold micro-dimples (matching cover_tug.webp!)
        ctx.save(); ctx.clip();
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2 + 0.3;
          const dist = r * (0.28 + (k % 3) * 0.22);
          ctx.beginPath(); ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, r * 0.16, 0, Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? 'rgba(255, 250, 224, 0.22)' : 'rgba(72, 42, 6, 0.22)'; ctx.fill();
        }
        ctx.restore();
      }

      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255, 250, 236, 0.88)'; ctx.stroke();
      ctx.restore();
    }

    function drawLightningBolt(x1, y1, x2, y2, slotIdx, intensity = 0.5) {
      const rgb = SLOT_RGB[slotIdx % 4];
      const steps = 14;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;

      const buildPath = (seed, amp) => {
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const env = Math.sin(frac * Math.PI);
          const jitter = Math.sin(frac * 17 + st.time * 28 + seed) * amp + Math.cos(frac * 31 - st.time * 36 + seed * 2) * (amp * 0.45);
          const px = x1 + dx * frac + nx * jitter * env;
          const py = y1 + dy * frac + ny * jitter * env;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
      };

      // Outer luminous plasma corona
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      buildPath(slotIdx * 3.1, 7 + intensity * 14);
      ctx.strokeStyle = `rgba(${rgb}, ${0.38 + intensity * 0.45})`;
      ctx.lineWidth = 8 + intensity * 6;
      ctx.stroke();

      // Secondary filament
      buildPath(slotIdx * 7.3 + 4, 11 + intensity * 18);
      ctx.strokeStyle = `rgba(${rgb}, ${0.55 + intensity * 0.35})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // White-hot electric lightning core
      buildPath(slotIdx * 3.1, 7 + intensity * 14);
      ctx.strokeStyle = `rgba(255, 250, 242, ${0.78 + intensity * 0.22})`;
      ctx.lineWidth = 1.8 + intensity * 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function drawUpgradeOrb(cx, cy, kind) {
      const m = UPGRADE_META[kind] || UPGRADE_META.wide;
      const pulse = 1 + Math.sin(st.time * 6.5 + cx * 0.03) * 0.07;
      const r = 18 * pulse;
      ctx.save();
      ctx.translate(cx, cy);
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.8);
      halo.addColorStop(0, `rgba(${m.rgb}, 0.32)`);
      halo.addColorStop(1, `rgba(${m.rgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath();
      ctx.fillStyle = '#141311'; ctx.fill();
      ctx.lineWidth = 1.9; ctx.strokeStyle = m.color; ctx.stroke();

      ctx.fillStyle = '#F3EFE6';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 8.5px "IBM Plex Mono", monospace';
      ctx.fillText(m.label, 0, 0.5);
      ctx.restore();
    }

    function drawZoneHints(w, h) {
      if (st.hintAlpha <= 0.02) return;
      const count = getPlayerCount();
      const mySlot = st.netMode === 'local' ? 0 : st.localSlot;
      const isSinglePerspective = st.aiEnabled || st.netMode !== 'local';
      ctx.save();
      ctx.globalAlpha = st.hintAlpha * 0.82;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 10.5px "IBM Plex Mono", monospace';

      if (isSinglePerspective) {
        const me = st.roster[mySlot];
        const hint = st.gameId === 'pong' ? 'YOUR SIDE · DRAG OR A/D / ←/→' : 'YOUR SIDE · TAP ANYWHERE OR SPACE';
        ctx.fillStyle = SLOT_COLORS[mySlot % 4];
        ctx.fillText(`${me ? me.name : 'YOU'} · ${hint}`, w * 0.5, h * 0.78);
      } else {
        const keys = st.gameId === 'pong'
          ? ['[A / D · DRAG]', '[← / → · DRAG]', '[I / K]', '[8 / 5]']
          : ['[Q / SPACE · TAP]', '[P / ↑ · TAP]', '[Z / I]', '[M / 8]'];
        const worldPos = count === 2
          ? [{ x: 0.5, y: 0.77 }, { x: 0.5, y: 0.30 }]
          : count === 3
            ? [{ x: 0.5, y: 0.77 }, { x: 0.25, y: 0.32 }, { x: 0.75, y: 0.32 }]
            : [{ x: 0.25, y: 0.77 }, { x: 0.75, y: 0.30 }, { x: 0.25, y: 0.30 }, { x: 0.75, y: 0.77 }];
        for (let i = 0; i < count; i++) {
          const p = st.roster[i], pos = worldPos[i];
          if (!p || !pos) continue;
          const sp = worldToScreen(pos.x, pos.y);
          ctx.fillStyle = SLOT_COLORS[i];
          ctx.fillText(`${p.name} · ${keys[i]}`, sp.x * w, sp.y * h);
        }
      }
      ctx.restore();
    }

    function render() {
      const w = view.w, h = view.h;
      const cy = h * COURT_CY;
      const prog = getProgression();
      const mode = getViewMode();
      const isRot90 = mode === 'rot90ccw' || mode === 'rot90cw';

      ctx.save();
      ctx.scale(view.dpr, view.dpr);
      ctx.clearRect(0, 0, w, h);
      if (st.shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * st.shakeMag * 2, (Math.random() - 0.5) * st.shakeMag * 2);
      }

      drawBasaltField(w, h);
      if (!st.active) { ctx.restore(); return; }

      if (st.gameId === 'pong' && st.pong) {
        const pg = st.pong;
        // Honed Slate Recessed Glass Tabletop Court (matching cover_pong.webp!)
        ctx.save();
        const padX = Math.max(24, w * 0.05), padTop = Math.max(76, h * 0.11), padBot = Math.max(24, h * 0.04);
        const cw = w - padX * 2, ch = h - padTop - padBot;
        roundRectPath(padX, padTop, cw, ch, 22);
        const glassBg = ctx.createLinearGradient(padX, padTop, padX + cw, padTop + ch);
        glassBg.addColorStop(0, 'rgba(38, 44, 48, 0.34)');
        glassBg.addColorStop(0.5, 'rgba(20, 22, 24, 0.42)');
        glassBg.addColorStop(1, 'rgba(32, 36, 40, 0.30)');
        ctx.fillStyle = glassBg; ctx.fill();
        ctx.strokeStyle = 'rgba(235, 242, 248, 0.24)'; ctx.lineWidth = 1.6; ctx.stroke();

        // Diagonal studio light reflection across the glass slab
        ctx.save(); ctx.clip();
        const refl = ctx.createLinearGradient(padX, padTop, padX + cw * 0.65, padTop + ch);
        refl.addColorStop(0, 'rgba(255, 255, 255, 0.07)');
        refl.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
        refl.addColorStop(0.46, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = refl; ctx.fillRect(padX, padTop, cw, ch);
        ctx.restore();

        // Inlaid Platinum-Silver Court Markings
        if (getPlayerCount() === 2) {
          ctx.strokeStyle = 'rgba(235, 242, 248, 0.16)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(padX + 12, cy); ctx.lineTo(w - padX - 12, cy); ctx.stroke();
          ctx.beginPath(); ctx.arc(w * 0.5, cy, Math.min(w, h) * 0.10, 0, Math.PI * 2); ctx.stroke();
          // Goal boxes top & bottom
          const boxW = cw * 0.42, boxH = ch * 0.11;
          ctx.strokeRect(w * 0.5 - boxW / 2, padTop, boxW, boxH);
          ctx.strokeRect(w * 0.5 - boxW / 2, padTop + ch - boxH, boxW, boxH);
        }
        ctx.restore();

        const basePw = w * 0.28 * prog.paddleScale;
        const basePh = h * 0.25 * prog.paddleScale;

        ctx.save(); ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(82, 148, 216, 0.85)';
        const drawShieldLine = (x1, y1, x2, y2) => {
          const a = worldToScreen(x1, y1), b = worldToScreen(x2, y2);
          ctx.beginPath(); ctx.moveTo(a.x * w, a.y * h); ctx.lineTo(b.x * w, b.y * h); ctx.stroke();
        };
        if (pg.p[0].shield) drawShieldLine(0.06, 0.955, 0.94, 0.955);
        if (pg.p[1].shield) drawShieldLine(0.06, 0.125, 0.94, 0.125);
        if (pg.quad && pg.p[2].shield) drawShieldLine(0.06, 0.14, 0.06, 0.94);
        if (pg.count >= 4 && pg.p[3].shield) drawShieldLine(0.94, 0.14, 0.94, 0.94);
        ctx.restore();

        (pg.pickups || []).forEach((pk) => {
          const sp = worldToScreen(pk.x, pk.y);
          drawUpgradeOrb(sp.x * w, sp.y * h, pk.kind);
        });

        const rimFor = (p) => (p.wideT > 0 ? '#44A87D' : (p.shrinkT > 0 ? '#D9626E' : null));
        const p1VisualScale = (pg.p[1].scale || 1) * (st.aiEnabled && prog.diff === 'chill' ? 0.88 : 1.0);

        const drawSlotPaddle = (slotIdx, scaleMul) => {
          const p = pg.p[slotIdx];
          if (!p) return;
          const worldX = slotIdx <= 1 ? p.pos : p.depth;
          const worldY = slotIdx <= 1 ? p.depth : p.pos;
          const sp = worldToScreen(worldX, worldY);
          const horizOnScreen = (slotIdx <= 1) ? !isRot90 : isRot90;
          const pw = horizOnScreen ? basePw * scaleMul : 17;
          const ph = horizOnScreen ? 17 : basePh * scaleMul;
          drawGlassCapsule(sp.x * w, sp.y * h, pw, ph, slotIdx, p.spring, p.vel, rimFor(p));

          const mySlot = st.netMode === 'local' ? 0 : st.localSlot;
          if ((st.aiEnabled || st.netMode !== 'local') && slotIdx === mySlot) {
            ctx.save();
            ctx.fillStyle = 'rgba(243, 239, 230, 0.48)';
            ctx.textAlign = 'center';
            ctx.font = '600 9px "IBM Plex Mono", monospace';
            ctx.fillText('YOU', sp.x * w, Math.min(h - 10, sp.y * h + 22));
            ctx.restore();
          }
        };

        drawSlotPaddle(0, pg.p[0].scale || 1);
        drawSlotPaddle(1, p1VisualScale);
        if (pg.quad) {
          drawSlotPaddle(2, pg.p[2].scale || 1);
          if (pg.count >= 4) drawSlotPaddle(3, pg.p[3].scale || 1);
        }

        const bSp = worldToScreen(pg.ball.x, pg.ball.y);
        drawGlassOrb(bSp.x * w, bSp.y * h, 13, Math.max(0, pg.ball.lastTouch), pg.ball.spring, pg.ball.trail, pg.ball.charged, false);
      } else if (st.gameId === 'tug' && st.tug) {
        const tg = st.tug;
        const cSp = worldToScreen(tg.core.x, tg.core.y);
        const cPx = cSp.x * w, cPy = cSp.y * h;
        const goalR = Math.min(w, h) * 0.092;
        const mySlot = st.netMode === 'local' ? 0 : st.localSlot;

        tg.anchors.forEach((anc, idx) => {
          const aSp = worldToScreen(anc.x, anc.y);
          const ax = aSp.x * w, ay = aSp.y * h;
          // Crackling Multi-Strand Plasma Lightning Energy Tethers (matching cover_tug.webp!)
          if (tg.lockedT[idx] > 0) {
            ctx.save(); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cPx, cPy);
            ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(217,98,110,0.45)'; ctx.stroke(); ctx.restore();
          } else {
            drawLightningBolt(ax, ay, cPx, cPy, idx, tg.pulses[idx] || 0);
          }

          ctx.save();
          ctx.beginPath(); ctx.arc(ax, ay, goalR * (1 + tg.pulses[idx] * 0.12), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${SLOT_RGB[idx]}, ${0.14 + tg.pulses[idx] * 0.22})`; ctx.fill();
          ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${SLOT_RGB[idx]}, 0.55)`; ctx.stroke();

          const stam = tg.stamina[idx] ?? 1;
          ctx.beginPath();
          ctx.arc(ax, ay, goalR + 5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * stam);
          ctx.lineWidth = 2.8;
          ctx.strokeStyle = tg.boostT[idx] > 0 ? '#44A87D' : SLOT_COLORS[idx];
          ctx.stroke();

          ctx.fillStyle = '#F3EFE6';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = '700 12px "Bricolage Grotesque", -apple-system, sans-serif';
          const p = st.roster[idx];
          const isMe = (st.aiEnabled || st.netMode !== 'local') && idx === mySlot;
          ctx.fillText(p ? p.name : `P${idx + 1}`, ax, ay - (tg.combos[idx] >= 2 || isMe ? 6 : 0));
          if (tg.combos[idx] >= 2) {
            ctx.fillStyle = '#44A87D';
            ctx.font = '700 9.5px "IBM Plex Mono", monospace';
            ctx.fillText(`COMBO ×${tg.combos[idx]}`, ax, ay + 11);
          } else if (isMe) {
            ctx.fillStyle = 'rgba(243, 239, 230, 0.55)';
            ctx.font = '600 9px "IBM Plex Mono", monospace';
            ctx.fillText('YOU', ax, ay + 11);
          }
          ctx.restore();
        });

        // Concentric Translucent Emerald-Jade & Engraved Brushed-Brass Resonance Rings (matching cover_tug.webp!)
        const isSweet = tg.ringPhase >= 0.74;
        const ringR = 28 + (1 - Math.min(1, tg.ringPhase)) * 62;
        ctx.save();
        // Outer translucent jade ring
        ctx.beginPath(); ctx.arc(cPx, cPy, 36, 0, Math.PI * 2);
        ctx.lineWidth = isSweet ? 4.2 : 2.6;
        ctx.strokeStyle = isSweet ? 'rgba(84, 214, 152, 0.95)' : 'rgba(68, 168, 125, 0.42)';
        ctx.stroke();

        // Contracting engraved brass resonance ring
        ctx.beginPath(); ctx.arc(cPx, cPy, ringR, 0, Math.PI * 2);
        ctx.lineWidth = isSweet ? 4.4 : 2.8;
        ctx.strokeStyle = isSweet ? '#54D698' : '#E5B24C';
        ctx.stroke();

        if (tg.powerChip) {
          const orbX = cPx + Math.cos(st.time * 2.3) * 56;
          const orbY = cPy + Math.sin(st.time * 2.3) * 56;
          drawUpgradeOrb(orbX, orbY, tg.powerChip.kind);
        }

        if (isSweet) {
          ctx.fillStyle = '#54D698';
          ctx.textAlign = 'center';
          ctx.font = '700 11px "IBM Plex Mono", monospace';
          ctx.fillText('HIT NOW · 2.6×', cPx, cPy - 48);
        }
        ctx.restore();

        // Hammered Solid-Gold Core Orb!
        drawGlassOrb(cPx, cPy, 23, 3, tg.core.spring, null, true, true);
      }

      drawZoneHints(w, h);

      st.shockwaves.forEach((s) => {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.lineWidth = 2.4 * s.life; ctx.strokeStyle = `rgba(${SLOT_RGB[s.slot % 4]}, ${s.life})`; ctx.stroke();
      });
      st.particles.forEach((p) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${SLOT_RGB[p.slot % 4]}, ${p.life})`; ctx.fill();
      });
      st.shards.forEach((sh) => {
        ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
        ctx.beginPath();
        ctx.moveTo(0, -sh.size * sh.life);
        ctx.lineTo(sh.size * 0.7 * sh.life, sh.size * 0.6 * sh.life);
        ctx.lineTo(-sh.size * 0.7 * sh.life, sh.size * 0.4 * sh.life);
        ctx.closePath();
        ctx.fillStyle = `rgba(${SLOT_RGB[sh.slot % 4]}, ${sh.life * 0.65})`; ctx.fill();
        ctx.restore();
      });
      st.popups.forEach((pop) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(16 * pop.scale)}px "Bricolage Grotesque", -apple-system, sans-serif`;
        ctx.fillStyle = '#0B0A09'; ctx.fillText(pop.text, pop.x + 1, pop.y + 2);
        ctx.fillStyle = SLOT_COLORS[pop.slot % 4]; ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });

      ctx.restore();
    }

    function applyRemoteInput(slot, msg) {
      if (!st.active || st.paused || st.matchOver || !msg) return;
      if (msg.a === 'down') applySlotActionDown(slot, msg.nx, msg.ny);
      else if (msg.a === 'move') applySlotActionMove(slot, msg.nx, msg.ny);
      else if (msg.a === 'tap' && st.gameId === 'tug') handleTugTap(slot);
      else if (msg.a === 'keyMove' && st.gameId === 'pong' && st.pong && st.pong.p[slot]) {
        const spd = 0.024;
        const p = st.pong.p[slot];
        if (slot <= 1) { p.pos = Math.max(0.14, Math.min(0.86, p.pos + (msg.dx || 0) * spd)); p.vel = (msg.dx || 0) * 0.8; }
        else { p.pos = Math.max(0.22, Math.min(0.86, p.pos + (msg.dy || msg.dx || 0) * spd)); }
      }
    }

    function getNetSnapshot() {
      return {
        g: st.gameId,
        d: st[st.gameId],
        sc: st.scores.slice(0, getPlayerCount()),
        rn: st.roundNum,
        rt: Number(st.roundTimer.toFixed(2)),
        rd: st.roundDuration,
        od: st.overdriveActive
      };
    }

    function applyNetSnapshot(snap) {
      if (!st.active || !snap || snap.g !== st.gameId) return;
      st[snap.g] = snap.d;
      if (Array.isArray(snap.sc)) st.scores = snap.sc;
      st.roundNum = snap.rn || st.roundNum;
      st.roundTimer = typeof snap.rt === 'number' ? snap.rt : st.roundTimer;
      st.roundDuration = snap.rd || st.roundDuration;
      st.overdriveActive = !!snap.od;
      syncTimerHud(st.overdriveActive ? 'OVERDRIVE' : null, st.roundTimer <= 5 && !st.overdriveActive, st.overdriveActive);
    }

    function stop() {
      st.active = false;
      st.pointers.clear();
    }

    function setPaused(flag) { st.paused = !!flag; }

    return {
      state: st,
      resize,
      initMatch,
      setDifficulty,
      step,
      render,
      stop,
      setPaused,
      getProgression,
      applyRemoteInput,
      getNetSnapshot,
      applyNetSnapshot
    };
  }

  global.createWhyntCanvasEngine = createCanvasEngine;
})(window);
