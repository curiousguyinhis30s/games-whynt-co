/* =====================================================================
 * WHYNT GAMES — 9 REAL-TIME DARK LIQUID GLASS CANVAS GAMES (1P–4P)
 * ===================================================================== */
(function (global) {
  'use strict';

  const SLOT_COLORS = ['#FF6A2B', '#38BDF8', '#34D399', '#FBBF24'];
  const SLOT_RGB = [
    '255, 106, 43',
    '56, 189, 248',
    '52, 211, 153',
    '251, 191, 36'
  ];

  function createSpring(sx = 1, sy = 1) {
    return { sx, sy, vx: 0, vy: 0, phase: 0 };
  }

  function impulseSpring(spring, ix, iy) {
    if (!spring) return;
    spring.vx += ix;
    spring.vy += iy;
  }

  function updateSpring(spring, dt) {
    if (!spring) return;
    const stiffness = 260;
    const damping = 16;
    const ax = (1 - spring.sx) * stiffness - spring.vx * damping;
    const ay = (1 - spring.sy) * stiffness - spring.vy * damping;
    spring.vx += ax * dt;
    spring.vy += ay * dt;
    spring.sx += spring.vx * dt;
    spring.sy += spring.vy * dt;
    spring.phase += dt * 14;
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
      gameId: 'pong',
      roster: [], // array of 2..4 player objects
      aiEnabled: false,
      diffMode: 'adaptive',
      scores: [0, 0, 0, 0],
      targetScore: 3,
      rallyHits: 0,
      peakRally: 0,
      bestReflexMs: Infinity,
      bestReflexHolder: null,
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
      causticPulsePos: { x: 0.5, y: 0.5, strength: 0, slot: 0 },
      hintAlpha: 1.0,
      particles: [],
      shards: [],
      shockwaves: [],
      popups: [], // floating kinetic callouts
      pointers: new Map(),
      keys: new Set(),

      // Game-specific states
      pong: null,
      hockey: null,
      prism: null,
      laser: null,
      bocce: null,
      portal: null,
      orbit: null,
      quickdraw: null,
      tug: null
    };

    function getPlayerCount() {
      return Math.max(2, st.roster.length || 2);
    }

    function getProgression() {
      const totalPts = st.scores.reduce((a, b) => a + b, 0);
      const maxPt = Math.max(...st.scores);
      const isMatchPoint = maxPt === st.targetScore - 1;
      const rallyBonus = Math.min(0.22, st.rallyHits * 0.02);

      let baseLevel = 0;
      let stageName = 'STAGE 1';
      if (st.diffMode === 'chill') {
        baseLevel = Math.min(0.35, totalPts * 0.05 + rallyBonus * 0.4);
        stageName = 'CHILL';
      } else if (st.diffMode === 'rival') {
        baseLevel = Math.min(0.88, 0.46 + totalPts * 0.07 + rallyBonus * 0.6);
        stageName = 'RIVAL';
      } else if (st.diffMode === 'pro') {
        baseLevel = Math.min(1.18, 0.82 + totalPts * 0.07 + rallyBonus * 0.7);
        stageName = 'PRO';
      } else {
        if (isMatchPoint && totalPts >= 3) {
          baseLevel = 0.94 + rallyBonus;
          stageName = 'OVERDRIVE';
        } else if (totalPts >= 3) {
          baseLevel = 0.66 + rallyBonus;
          stageName = 'STAGE 3';
        } else if (totalPts >= 1) {
          baseLevel = 0.34 + rallyBonus;
          stageName = 'STAGE 2';
        } else {
          baseLevel = 0.04 + rallyBonus;
          stageName = 'STAGE 1';
        }
      }

      return {
        level: baseLevel,
        stageName,
        speedScale: 0.86 + baseLevel * 0.52,
        paddleScale: Math.max(0.74, 1.14 - baseLevel * 0.34),
        aiReact: 3.4 + baseLevel * 7.2
      };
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
      st.popups.push({
        x: nx * view.w,
        y: ny * view.h,
        text,
        slot,
        scale,
        life: 1.0,
        vy: -56
      });
    }

    function emitGlassImpact(nx, ny, slot = 0, count = 14, shardMode = false) {
      const px = nx * view.w;
      const py = ny * view.h;
      const safeSlot = slot % 4;
      st.causticPulsePos = { x: nx, y: ny, strength: 1.0, slot: safeSlot };

      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const spd = 85 + Math.random() * 240;
        st.particles.push({
          x: px, y: py,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.2 + Math.random() * 3.8,
          slot: safeSlot,
          life: 1.0
        });
      }

      if (shardMode) {
        for (let i = 0; i < 8; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 70 + Math.random() * 185;
          st.shards.push({
            x: px, y: py,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            size: 5 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 12,
            slot: safeSlot,
            life: 1.0
          });
        }
      }

      st.shockwaves.push({
        x: px, y: py, r: 8,
        maxR: shardMode ? 136 : 102,
        slot: safeSlot,
        life: 1.0
      });
    }

    function triggerTactile(shakeMag = 7, freezeSec = 0.032, vibeMs = 16) {
      st.shakeTime = 0.16;
      st.shakeMag = shakeMag;
      st.hitstop = freezeSec;
      if (navigator.vibrate) {
        try { navigator.vibrate(vibeMs); } catch (e) {}
      }
    }

    function registerRallyHit() {
      st.rallyHits++;
      if (st.rallyHits > st.peakRally) st.peakRally = st.rallyHits;
      if (st.rallyHits > 0 && st.rallyHits % 5 === 0) {
        spawnPopup(0.5, 0.48, `RALLY ×${st.rallyHits}!`, 3, 1.15);
      }
    }

    function awardPoint(slotIndex, labelOverride = null) {
      if (st.matchOver || st.roundLock || !st.active) return;
      st.roundLock = true;
      const prevStage = getProgression().stageName;
      global.WhyntAudio.goalThump();

      st.scores[slotIndex] = (st.scores[slotIndex] || 0) + 1;
      const winner = st.roster[slotIndex] || { name: `P${slotIndex + 1}` };
      spawnPopup(0.5, 0.46, labelOverride || `${winner.name} +1`, slotIndex, 1.32);

      const nextProg = getProgression();
      if (nextProg.stageName !== prevStage && st.scores[slotIndex] < st.targetScore) {
        global.WhyntAudio.stageEscalate();
        spawnPopup(0.5, 0.55, nextProg.stageName + '!', 3, 1.1);
      }

      st.roundNum++;
      st.overdriveActive = false;
      st.roundTimer = st.roundDuration;
      st.lastTickSec = Math.ceil(st.roundTimer);
      if (st.scores[slotIndex] === st.targetScore - 1 && hooks.onDrama) {
        hooks.onDrama(`Match Point • ${winner.name}`);
      }

      if (hooks.onScoreUpdate) {
        hooks.onScoreUpdate({
          scores: st.scores.slice(0, getPlayerCount()),
          scoredSlot: slotIndex,
          stageName: nextProg.stageName
        });
      }

      if (st.scores[slotIndex] >= st.targetScore) {
        st.matchOver = true;
        global.WhyntAudio.victoryFanfare();

        let statText = `Peak Rally • ${Math.max(1, st.peakRally)} exchanges`;
        let recordCandidate = st.peakRally >= 4 ? {
          label: `${st.peakRally} RALLY`,
          raw: st.peakRally,
          holder: winner.name
        } : null;

        if (st.gameId === 'quickdraw' && st.bestReflexMs < Infinity) {
          statText = `Fastest Reflex • ${st.bestReflexMs} ms (${st.bestReflexHolder})`;
          recordCandidate = {
            label: `${st.bestReflexMs} ms`,
            raw: st.bestReflexMs,
            holder: st.bestReflexHolder,
            lowerIsBetter: true
          };
        } else if (st.gameId === 'tug') {
          statText = `Total Surges • ${st.rallyHits} pulls`;
        } else if (st.gameId === 'bocce') {
          statText = `Precision Curling • ${nextProg.stageName}`;
        }

        if (hooks.onMatchEnd) {
          hooks.onMatchEnd({
            winnerIndex: slotIndex,
            scores: st.scores.slice(0, getPlayerCount()),
            stageName: nextProg.stageName,
            statText,
            recordCandidate
          });
        }
      }
    }

    const ROUND_DURATIONS = {
      tug: 15,
      bocce: 10,
      orbit: 25,
      pong: 30,
      hockey: 30,
      portal: 30,
      prism: 35,
      laser: 35,
      quickdraw: 0
    };

    function syncTimerHud(customText = null, urgent = false, overdrive = false) {
      if (!hooks.onTimerUpdate) return;
      const secs = Math.max(0, Math.ceil(st.roundTimer));
      const text = customText || `00:${String(secs).padStart(2, '0')}`;
      hooks.onTimerUpdate({ text, urgent, overdrive, round: `R${st.roundNum}` });
    }

    /* =================================================================
     * GAME INITIALIZERS (2P, 3P, 4P + ONLINE WEBRTC)
     * ================================================================= */
    function initMatch({ gameId, roster, aiEnabled, diffMode, targetScore = 3, netMode = 'local', localSlot = 0 }) {
      st.active = true;
      st.paused = false;
      st.netMode = netMode || 'local';
      st.localSlot = localSlot || 0;
      st.gameId = gameId;
      st.roster = roster;
      st.aiEnabled = !!aiEnabled;
      st.diffMode = diffMode || 'adaptive';
      st.targetScore = targetScore;
      st.scores = [0, 0, 0, 0];
      st.rallyHits = 0;
      st.peakRally = 0;
      st.bestReflexMs = Infinity;
      st.bestReflexHolder = null;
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

    function unlockRoundHud() {
      st.roundLock = false;
      st.overdriveActive = false;
      st.roundDuration = ROUND_DURATIONS[st.gameId] ?? 30;
      st.roundTimer = st.roundDuration;
      st.lastTickSec = Math.ceil(st.roundTimer);
      syncTimerHud(st.gameId === 'quickdraw' ? 'HOLD' : null, false, false);
    }

    function resetCurrentRound(dirY = Math.random() < 0.5 ? -1 : 1) {
      unlockRoundHud();
      const g = st.gameId;
      if (g === 'pong') resetPong(dirY);
      else if (g === 'hockey') resetHockey(dirY);
      else if (g === 'prism') resetPrism();
      else if (g === 'laser') resetLaser();
      else if (g === 'bocce') resetBocce();
      else if (g === 'portal') resetPortal(dirY);
      else if (g === 'orbit') resetOrbit();
      else if (g === 'quickdraw') resetQuickDraw();
      else if (g === 'tug') resetTug();
    }

    // 1. GLASS PONG (2P Classic OR 3P/4P Quad-Wall Arena + Mid-Game Upgrades!)
    function resetPong(dirY) {
      unlockRoundHud();
      const prog = getProgression();
      const count = getPlayerCount();
      st.rallyHits = 0;
      const angle = count >= 3
        ? Math.random() * Math.PI * 2
        : (dirY < 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + (Math.random() - 0.5) * 0.7;
      const spd = 0.62 * prog.speedScale;
      const sideX = Math.random() < 0.5 ? 0.28 : 0.72;

      st.pong = {
        quad: count >= 3,
        count,
        // P0 top (x), P1 bottom (x), P2 left (y), P3 right (y)
        p: [
          { pos: 0.5, depth: 0.12, vel: 0, dvel: 0, spring: createSpring(), alive: true, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.5, depth: 0.88, vel: 0, dvel: 0, spring: createSpring(), alive: true, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.5, depth: 0.1,  vel: 0, dvel: 0, spring: createSpring(), alive: count >= 3, scale: 1, wideT: 0, shrinkT: 0, shield: false },
          { pos: 0.5, depth: 0.9,  vel: 0, dvel: 0, spring: createSpring(), alive: count >= 4, scale: 1, wideT: 0, shrinkT: 0, shield: false }
        ],
        ball: {
          x: 0.5, y: 0.5,
          vx: Math.cos(angle) * spd * (count >= 3 ? 0.85 : 0.6),
          vy: Math.sin(angle) * spd,
          spin: 0, charged: false, lastTouch: -1,
          trail: [], spring: createSpring()
        },
        pickups: [
          { x: sideX, y: 0.5, kind: Math.random() < 0.5 ? 'wide' : 'shrink', life: 12.0 }
        ],
        pickupTimer: 3.4,
        servePause: 0.4
      };
    }

    // 2. AIR HOCKEY (With Mid-Game Mallet & Goal Gate Upgrades!)
    function resetHockey(dirY) {
      unlockRoundHud();
      const prog = getProgression();
      st.rallyHits = 0;
      const sideX = Math.random() < 0.5 ? 0.27 : 0.73;
      st.hockey = {
        p1: { x: 0.5, y: 0.24, vx: 0, vy: 0, spring: createSpring(), rScale: 1, bigT: 0, miniT: 0, goalScale: 1, gateNarrowT: 0, gateWideT: 0 },
        p2: { x: 0.5, y: 0.76, vx: 0, vy: 0, spring: createSpring(), rScale: 1, bigT: 0, miniT: 0, goalScale: 1, gateNarrowT: 0, gateWideT: 0 },
        puck: {
          x: 0.5, y: 0.5,
          vx: (Math.random() - 0.5) * 0.22 * prog.speedScale,
          vy: dirY * 0.44 * prog.speedScale,
          lastTouch: -1,
          trail: [], spring: createSpring()
        },
        pickups: [
          { x: sideX, y: 0.5, kind: Math.random() < 0.5 ? 'big' : 'narrow', life: 12.0 }
        ],
        pickupTimer: 3.6,
        servePause: 0.4
      };
    }

    // 3. PRISM BREAKER (Wide, Shrink Foe, Multi-Orb & Pierce Upgrades!)
    function resetPrism() {
      unlockRoundHud();
      const prog = getProgression();
      const blocks = [];
      const cols = 6;
      const rows = (st.scores[0] + st.scores[1]) >= 2 ? 3 : 2;
      const startX = 0.13;
      const bw = 0.74 / cols;
      const bh = 0.034;
      const startY = 0.5 - rows * bh * 0.5;

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw * 0.2);
        for (let c = 0; c < cols; c++) {
          const bx = startX + c * bw + offset - bw * 0.1;
          if (bx < 0.08 || bx + bw > 0.92) continue;
          blocks.push({
            x: bx, y: startY + r * bh, w: bw - 0.008, h: bh - 0.006,
            slot: (r + c) % 2, alive: true
          });
        }
      }

      st.prism = {
        p1X: 0.5, p1WidthScale: 1, p1WideTimer: 0, p1ShrinkTimer: 0, p1PierceTimer: 0, p1Spring: createSpring(),
        p2X: 0.5, p2WidthScale: 1, p2WideTimer: 0, p2ShrinkTimer: 0, p2PierceTimer: 0, p2Spring: createSpring(),
        balls: [
          { owner: 0, x: 0.5, y: 0.26, vx: 0.22 * prog.speedScale, vy: 0.5 * prog.speedScale, trail: [], spring: createSpring() },
          { owner: 1, x: 0.5, y: 0.74, vx: -0.22 * prog.speedScale, vy: -0.5 * prog.speedScale, trail: [], spring: createSpring() }
        ],
        blocks, droplets: [],
        p1Cores: [true, true, true],
        p2Cores: [true, true, true]
      };
    }

    // 4. LASER MIRROR (With Dynamic Mirror Width & Beam Overcharge Upgrades!)
    function resetLaser() {
      unlockRoundHud();
      const sideX = Math.random() < 0.5 ? 0.25 : 0.75;
      st.laser = {
        p1X: 0.5, p1Angle: 0, p1Scale: 1, p1WideT: 0, p1ShrinkT: 0, p1Spring: createSpring(),
        p2X: 0.5, p2Angle: 0, p2Scale: 1, p2WideT: 0, p2ShrinkT: 0, p2Spring: createSpring(),
        p1Nodes: [1, 1, 1],
        p2Nodes: [1, 1, 1],
        pillars: [
          { x: 0.33, y: 0.44, r: 0.036, slot: 0 },
          { x: 0.67, y: 0.56, r: 0.036, slot: 1 }
        ],
        beamSegments: [],
        emitterAngle: (Math.random() < 0.5 ? -1 : 1) * (Math.PI * 0.5 + (Math.random() - 0.5) * 0.42),
        lastReflector: 0,
        overchargeT: 0,
        pickups: [
          { x: sideX, y: 0.34, kind: Math.random() < 0.5 ? 'wide' : 'shrink', life: 12.0 }
        ],
        pickupTimer: 3.8,
        humCooldown: 0
      };
    }

    // 5. LIQUID BOCCE (2P, 3P, 4P Simultaneous!)
    function resetBocce() {
      unlockRoundHud();
      const count = getPlayerCount();
      st.bocce = {
        count,
        jack: { x: 0.5, y: 0.52, vx: (Math.random() < 0.5 ? 1 : -1) * 0.032, vy: (Math.random() < 0.5 ? 1 : -1) * 0.015 },
        stones: [],
        drags: [null, null, null, null],
        cooldowns: [0, 0, 0, 0],
        lockTimer: 7.0,
        aiTimer: 0.9
      };
    }

    // 6. PORTAL RICOCHET (With Dynamic Wall Length & Speed Upgrades!)
    function resetPortal(dirY) {
      unlockRoundHud();
      const prog = getProgression();
      st.rallyHits = 0;
      const sideX = Math.random() < 0.5 ? 0.3 : 0.7;
      st.portal = {
        walls: [],
        p1Drag: null,
        p2Drag: null,
        p1LenScale: 1, p1LongT: 0, p1ShortT: 0,
        p2LenScale: 1, p2LongT: 0, p2ShortT: 0,
        portals: [
          { x: 0.24, y: 0.44, slot: 0, pulse: 0 },
          { x: 0.76, y: 0.58, slot: 1, pulse: 0 }
        ],
        orb: {
          x: 0.5, y: 0.52,
          vx: (Math.random() - 0.5) * 0.26 * prog.speedScale,
          vy: dirY * 0.46 * prog.speedScale,
          lastTouch: -1,
          warpCooldown: 0, trail: [], spring: createSpring()
        },
        pickups: [
          { x: sideX, y: 0.52, kind: Math.random() < 0.5 ? 'long' : 'short', life: 12.0 }
        ],
        pickupTimer: 3.8,
        servePause: 0.4,
        aiTimer: 0.7
      };
    }

    // 7. ORBIT CHASE (2P, 3P, 4P Simultaneous + Track Upgrade Cores!)
    function resetOrbit() {
      unlockRoundHud();
      const count = getPlayerCount();
      const sats = [];
      for (let i = 0; i < count; i++) {
        sats.push({
          slot: i,
          angle: -Math.PI * 0.5 + (Math.PI * 2 * i) / count,
          outer: i % 2 === 1,
          hold: false,
          pearls: [true, true, true],
          turboT: 0,
          slowT: 0,
          alive: true,
          trail: [],
          spring: createSpring()
        });
      }
      st.orbit = {
        sats,
        pickups: [
          { angle: Math.PI * 0.5, outer: true, kind: 'turbo', life: 11.0 }
        ],
        pickupTimer: 3.6,
        hitCooldown: 0.55,
        aiTimer: 0.5
      };
    }

    // 8. QUICK DRAW (2P, 3P, 4P Simultaneous Reflex Standoff!)
    function resetQuickDraw() {
      unlockRoundHud();
      const count = getPlayerCount();
      st.quickdraw = {
        count,
        phase: 'wait', // wait -> fakeout? -> go -> resolved
        waitTimer: 1.5 + Math.random() * 2.5,
        fakeoutDone: false,
        fakeoutFlash: 0,
        goTimestamp: 0,
        lockedOut: [false, false, false, false],
        aiDelay: 0.22 + (1 - Math.min(1, getProgression().level)) * 0.26 + Math.random() * 0.14,
        aiElapsed: 0,
        resolveTimer: 0,
        roundWinner: -1,
        winMs: 0
      };
    }

    // 9. TUG OF TAP / CORE PULL (2P Tug OR 3P/4P Radial King of the Core!)
    function resetTug() {
      unlockRoundHud();
      const count = getPlayerCount();
      const anchors = count === 2
        ? [{ x: 0.5, y: 0.16 }, { x: 0.5, y: 0.84 }]
        : count === 3
          ? [{ x: 0.5, y: 0.17 }, { x: 0.16, y: 0.82 }, { x: 0.84, y: 0.82 }]
          : [{ x: 0.18, y: 0.2 }, { x: 0.82, y: 0.2 }, { x: 0.18, y: 0.84 }, { x: 0.82, y: 0.84 }];
      st.tug = {
        count,
        anchors,
        core: { x: 0.5, y: 0.52, vx: 0, vy: 0, spring: createSpring() },
        goldenTimer: 1.4 + Math.random() * 1.6,
        goldenActive: 0,
        aiTimer: 0.22,
        pulses: [0, 0, 0, 0]
      };
    }

    /* =================================================================
     * ZONE MAPPING & INPUTS (2P, 3P, 4P TOUCH + KEYBOARD)
     * ================================================================= */
    function zoneForPoint(nx, ny, count) {
      if (count <= 2) return ny < 0.52 ? 0 : 1;
      if (count === 3) {
        if (ny < 0.45) return 0;
        return nx < 0.5 ? 1 : 2;
      }
      // 4P quadrants
      if (ny < 0.52) return nx < 0.5 ? 0 : 1;
      return nx < 0.5 ? 2 : 3;
    }

    function pongZoneForPoint(nx, ny, count) {
      if (count <= 2) return ny < 0.52 ? 0 : 1;
      // 4-wall distance heuristic for 3P/4P Quad Pong
      const dTop = ny;
      const dBot = 1 - ny;
      const dLeft = nx;
      const dRight = count >= 4 ? (1 - nx) : 99;
      const minD = Math.min(dTop, dBot, dLeft, dRight);
      if (minD === dTop) return 0;
      if (minD === dBot) return 1;
      if (minD === dLeft) return 2;
      return 3;
    }

    function triggerSlotTap(slot) {
      if (!st.active || st.paused || st.matchOver) return;
      if (slot >= getPlayerCount()) return;
      if (st.aiEnabled && slot === 1) return;

      st.hintAlpha = Math.max(0, st.hintAlpha - 0.5);

      if (st.gameId === 'orbit') {
        const sat = st.orbit.sats[slot];
        if (!sat || !sat.alive) return;
        sat.hold = true;
        sat.outer = !sat.outer;
        impulseSpring(sat.spring, 2.2, -2.2);
        global.WhyntAudio.orbitShift(sat.outer);
      } else if (st.gameId === 'quickdraw') {
        handleQuickDrawTap(slot);
      } else if (st.gameId === 'tug') {
        handleTugTap(slot);
      }
    }

    function handleQuickDrawTap(slot) {
      const qd = st.quickdraw;
      if (!qd || qd.phase === 'resolved' || qd.lockedOut[slot]) return;
      if (qd.phase === 'wait') {
        qd.lockedOut[slot] = true;
        global.WhyntAudio.errorBuzz();
        triggerTactile(6, 0.02, 18);
        const name = st.roster[slot]?.name || `P${slot + 1}`;
        spawnPopup(0.5, 0.35 + slot * 0.08, `${name}: FALSE START!`, slot, 1.05);
        // If only 1 player remains unlocked, they win automatically!
        const activeSlots = [];
        for (let i = 0; i < qd.count; i++) if (!qd.lockedOut[i]) activeSlots.push(i);
        if (activeSlots.length === 1) {
          qd.phase = 'resolved';
          qd.roundWinner = activeSlots[0];
          qd.winMs = 0;
          qd.resolveTimer = 1.25;
          awardPoint(activeSlots[0], `${st.roster[activeSlots[0]].name} WINS ROUND!`);
        } else if (activeSlots.length === 0) {
          qd.phase = 'resolved';
          qd.resolveTimer = 1.1;
          spawnPopup(0.5, 0.5, 'ALL FALSE START • RETRY', 3, 1.0);
        }
      } else if (qd.phase === 'go') {
        const ms = Math.max(45, Math.round(performance.now() - qd.goTimestamp));
        qd.phase = 'resolved';
        qd.roundWinner = slot;
        qd.winMs = ms;
        qd.resolveTimer = 1.45;
        const name = st.roster[slot]?.name || `P${slot + 1}`;
        if (!st.roster[slot]?.isAi && ms < st.bestReflexMs) {
          st.bestReflexMs = ms;
          st.bestReflexHolder = name;
        }
        emitGlassImpact(0.5, 0.52, slot, 26, true);
        triggerTactile(10, 0.04, 24);
        awardPoint(slot, `${name} • ${ms} ms!`);
      }
    }

    function handleTugTap(slot) {
      const tg = st.tug;
      if (!tg || st.roundLock) return;
      const anc = tg.anchors[slot];
      if (!anc) return;
      const dx = anc.x - tg.core.x;
      const dy = anc.y - tg.core.y;
      const dist = Math.hypot(dx, dy) || 1;
      const isGolden = tg.goldenActive > 0;
      const clutch = tg.clutchMult || 1.0;
      const power = (isGolden ? 0.16 : 0.062) * clutch;
      tg.core.vx += (dx / dist) * power;
      tg.core.vy += (dy / dist) * power;
      tg.pulses[slot] = 1.0;
      st.rallyHits++;
      impulseSpring(tg.core.spring, isGolden ? 3.2 : 1.5, isGolden ? -3.2 : -1.5);
      global.WhyntAudio.tugPulse(slot % 2 === 0);
      emitGlassImpact(tg.core.x, tg.core.y, slot, isGolden ? 16 : 5, isGolden);
      if (isGolden) {
        tg.goldenActive = 0;
        spawnPopup(tg.core.x, tg.core.y - 0.05, 'GOLDEN 3× SURGE!', slot, 1.18);
        global.WhyntAudio.powerSmash();
      }
    }

    function emitGuestInput(payload) {
      if (hooks.onNetInput) hooks.onNetInput(payload);
    }

    function applySlotActionDown(slot, pointerId, nx, ny) {
      if (st.gameId === 'pong') movePong(slot, nx, ny);
      else if (st.gameId === 'hockey') moveHockey(slot, nx, ny);
      else if (st.gameId === 'prism') movePrism(slot, nx);
      else if (st.gameId === 'laser') moveLaser(slot, nx, ny);
      else if (st.gameId === 'bocce') startBocceDrag(slot, pointerId, nx, ny);
      else if (st.gameId === 'portal') startPortalDrag(slot, pointerId, nx, ny);
      else if (st.gameId === 'orbit' || st.gameId === 'quickdraw' || st.gameId === 'tug') {
        triggerSlotTap(slot);
      }
    }

    function applySlotActionMove(slot, pointerId, nx, ny) {
      if (st.gameId === 'pong') movePong(slot, nx, ny);
      else if (st.gameId === 'hockey') moveHockey(slot, nx, ny);
      else if (st.gameId === 'prism') movePrism(slot, nx);
      else if (st.gameId === 'laser') moveLaser(slot, nx, ny);
      else if (st.gameId === 'bocce' && st.bocce) {
        const dr = st.bocce.drags[slot];
        if (dr && dr.pointerId === pointerId) { dr.cx = nx; dr.cy = ny; }
      } else if (st.gameId === 'portal' && st.portal) {
        const clampedY = slot === 0 ? Math.max(0.11, Math.min(0.46, ny)) : Math.max(0.56, Math.min(0.92, ny));
        if (slot === 0 && st.portal.p1Drag && st.portal.p1Drag.pointerId === pointerId) {
          st.portal.p1Drag.x2 = nx; st.portal.p1Drag.y2 = clampedY;
        }
        if (slot === 1 && st.portal.p2Drag && st.portal.p2Drag.pointerId === pointerId) {
          st.portal.p2Drag.x2 = nx; st.portal.p2Drag.y2 = clampedY;
        }
      }
    }

    function applySlotActionUp(slot, pointerId) {
      if (st.gameId === 'bocce' && st.bocce) {
        const dr = st.bocce.drags[slot];
        if (dr && dr.pointerId === pointerId) {
          launchBocceStone(slot, dr);
          st.bocce.drags[slot] = null;
        }
      } else if (st.gameId === 'portal' && st.portal) {
        if (slot === 0 && st.portal.p1Drag && st.portal.p1Drag.pointerId === pointerId) {
          commitPortalWall(0, st.portal.p1Drag);
          st.portal.p1Drag = null;
        }
        if (slot === 1 && st.portal.p2Drag && st.portal.p2Drag.pointerId === pointerId) {
          commitPortalWall(1, st.portal.p2Drag);
          st.portal.p2Drag = null;
        }
      } else if (st.gameId === 'orbit' && st.orbit) {
        const sat = st.orbit.sats[slot];
        if (sat) sat.hold = false;
      }
    }

    function onPointerDown(e) {
      if (!st.active || st.paused || st.matchOver) return;
      e.preventDefault();
      global.WhyntAudio.wake();
      st.hintAlpha = Math.min(st.hintAlpha, 0.3);

      const nx = e.clientX / view.w;
      const ny = e.clientY / view.h;
      const count = getPlayerCount();

      let slot;
      if (st.netMode === 'guest') slot = st.localSlot;
      else if (st.netMode === 'host') slot = 0;
      else slot = st.gameId === 'pong' ? pongZoneForPoint(nx, ny, count) : zoneForPoint(nx, ny, count);

      if (st.aiEnabled && slot === 1) return;
      st.pointers.set(e.pointerId, { slot, nx, ny });

      if (st.netMode === 'guest') {
        emitGuestInput({ a: 'down', nx, ny });
        return;
      }
      applySlotActionDown(slot, e.pointerId, nx, ny);
    }

    function onPointerMove(e) {
      const ptr = st.pointers.get(e.pointerId);
      if (!ptr || !st.active || st.paused || st.matchOver) return;
      const nx = e.clientX / view.w;
      const ny = e.clientY / view.h;
      ptr.nx = nx;
      ptr.ny = ny;

      if (st.netMode === 'guest') {
        emitGuestInput({ a: 'move', nx, ny });
        return;
      }
      applySlotActionMove(ptr.slot, e.pointerId, nx, ny);
    }

    function onPointerEnd(e) {
      const ptr = st.pointers.get(e.pointerId);
      if (!ptr) return;
      st.pointers.delete(e.pointerId);

      if (st.netMode === 'guest') {
        emitGuestInput({ a: 'up' });
        return;
      }
      applySlotActionUp(ptr.slot, e.pointerId);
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
      st.hintAlpha = Math.max(0, st.hintAlpha - 0.4);

      if (isFresh) {
        if (st.netMode === 'guest') {
          if (['q', 'w', ' ', 'enter', 'arrowup', 'p', 'z', 'm'].includes(k)) {
            emitGuestInput({ a: st.gameId === 'bocce' ? 'quickBocce' : 'tap' });
          }
          return;
        }
        if (st.netMode === 'host') {
          if (['q', 'w', ' ', 'enter', 'arrowup'].includes(k)) {
            if (st.gameId === 'bocce') quickLaunchBocce(0);
            else triggerSlotTap(0);
          }
          return;
        }
        // Offline local multi-player keys
        if (k === 'q' || k === 'w' || k === ' ') triggerSlotTap(0);
        if (k === 'p' || k === 'arrowup' || k === 'enter') triggerSlotTap(1);
        if (k === 'z' || k === 'i') triggerSlotTap(2);
        if (k === 'm' || k === '8') triggerSlotTap(3);

        if (st.gameId === 'bocce' && st.bocce) {
          if (k === 'w' || k === 'q') quickLaunchBocce(0);
          if (!st.aiEnabled && (k === 'arrowup' || k === 'p')) quickLaunchBocce(1);
          if (k === 'z' || k === 'i') quickLaunchBocce(2);
          if (k === 'm' || k === '8') quickLaunchBocce(3);
        }
      }
    }

    function onKeyUp(e) {
      const k = e.key.toLowerCase();
      st.keys.delete(k);
      if (st.netMode === 'guest') {
        if (st.gameId === 'orbit' && ['q', 'w', ' ', 'enter', 'arrowup', 'p', 'z', 'm'].includes(k)) {
          emitGuestInput({ a: 'release' });
        }
        return;
      }
      if (st.gameId === 'orbit' && st.orbit) {
        if (st.netMode === 'host') {
          if (['q', 'w', ' ', 'enter', 'arrowup'].includes(k) && st.orbit.sats[0]) st.orbit.sats[0].hold = false;
          return;
        }
        if (k === 'q' || k === 'w' || k === ' ') if (st.orbit.sats[0]) st.orbit.sats[0].hold = false;
        if (k === 'p' || k === 'arrowup' || k === 'enter') if (st.orbit.sats[1]) st.orbit.sats[1].hold = false;
        if (k === 'z' || k === 'i') if (st.orbit.sats[2]) st.orbit.sats[2].hold = false;
        if (k === 'm' || k === '8') if (st.orbit.sats[3]) st.orbit.sats[3].hold = false;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    /* --- Movement helpers --- */
    function movePong(slot, nx, ny) {
      const pg = st.pong;
      if (!pg || !pg.p[slot]) return;
      const p = pg.p[slot];
      if (slot === 0 || slot === 1) {
        const cx = Math.max(0.15, Math.min(0.85, nx));
        const cy = slot === 0 ? Math.max(0.11, Math.min(0.17, ny)) : Math.max(0.83, Math.min(0.91, ny));
        p.vel = (cx - p.pos) * 28;
        p.dvel = (cy - p.depth) * 28;
        p.pos = cx;
        p.depth = cy;
      } else {
        const cy = Math.max(0.18, Math.min(0.84, ny));
        p.vel = (cy - p.pos) * 28;
        p.pos = cy;
      }
    }

    function moveHockey(slot, nx, ny) {
      const hk = st.hockey;
      if (!hk) return;
      const cx = Math.max(0.13, Math.min(0.87, nx));
      const cy = slot === 0 ? Math.max(0.14, Math.min(0.46, ny)) : Math.max(0.56, Math.min(0.88, ny));
      const m = slot === 0 ? hk.p1 : hk.p2;
      m.vx = (cx - m.x) * 30;
      m.vy = (cy - m.y) * 30;
      m.x = cx; m.y = cy;
    }

    function movePrism(slot, nx) {
      const pr = st.prism;
      if (!pr) return;
      const c = Math.max(0.14, Math.min(0.86, nx));
      if (slot === 0) pr.p1X = c;
      else if (slot === 1) pr.p2X = c;
    }

    function moveLaser(slot, nx, ny) {
      const ls = st.laser;
      if (!ls) return;
      const cx = Math.max(0.16, Math.min(0.84, nx));
      if (slot === 0) {
        const dx = cx - ls.p1X;
        ls.p1X = cx;
        ls.p1Angle = Math.max(-0.62, Math.min(0.62, ls.p1Angle * 0.86 + dx * 3.8 + (ny - 0.16) * 0.3));
      } else if (slot === 1) {
        const dx = cx - ls.p2X;
        ls.p2X = cx;
        ls.p2Angle = Math.max(-0.62, Math.min(0.62, ls.p2Angle * 0.86 - dx * 3.8 - (0.86 - ny) * 0.3));
      }
    }

    function startBocceDrag(slot, pointerId, nx, ny) {
      const bc = st.bocce;
      if (!bc || slot >= bc.count || bc.cooldowns[slot] > 0 || bc.drags[slot]) return;
      bc.drags[slot] = { pointerId, sx: nx, sy: ny, cx: nx, cy: ny };
    }

    function quickLaunchBocce(slot) {
      const bc = st.bocce;
      if (!bc || slot >= bc.count || bc.cooldowns[slot] > 0) return;
      const spawns = bc.count === 2
        ? [{ x: 0.5, y: 0.16 }, { x: 0.5, y: 0.86 }]
        : bc.count === 3
          ? [{ x: 0.5, y: 0.16 }, { x: 0.18, y: 0.84 }, { x: 0.82, y: 0.84 }]
          : [{ x: 0.18, y: 0.18 }, { x: 0.82, y: 0.18 }, { x: 0.18, y: 0.84 }, { x: 0.82, y: 0.84 }];
      const sp = spawns[slot];
      const dx = (bc.jack.x - sp.x) + (Math.random() - 0.5) * 0.08;
      const dy = (bc.jack.y - sp.y) + (Math.random() - 0.5) * 0.08;
      launchBocceStone(slot, { sx: sp.x, sy: sp.y, cx: sp.x + dx * 0.58, cy: sp.y + dy * 0.58 });
    }

    function launchBocceStone(slot, drag) {
      const bc = st.bocce;
      if (!bc) return;
      let dx = drag.cx - drag.sx;
      let dy = drag.cy - drag.sy;
      // Aim toward jack if player pulled backward (slingshot)
      const toJackX = bc.jack.x - drag.sx;
      const toJackY = bc.jack.y - drag.sy;
      if (dx * toJackX + dy * toJackY < 0) {
        dx = -dx; dy = -dy;
      }
      const mag = Math.hypot(dx, dy);
      let vx = dx * 2.5;
      let vy = dy * 2.5;
      if (mag < 0.025) {
        const d = Math.hypot(toJackX, toJackY) || 1;
        vx = (toJackX / d) * 0.55;
        vy = (toJackY / d) * 0.55;
      }
      const spd = Math.hypot(vx, vy);
      if (spd > 0.94) { vx = (vx / spd) * 0.94; vy = (vy / spd) * 0.94; }

      const own = bc.stones.filter((s) => s.slot === slot);
      if (own.length >= 3) {
        const idx = bc.stones.indexOf(own[0]);
        if (idx >= 0) bc.stones.splice(idx, 1);
      }
      bc.stones.push({ slot, x: drag.sx, y: drag.sy, vx, vy, spring: createSpring(1.25, 0.8) });
      bc.cooldowns[slot] = 0.45;
      global.WhyntAudio.glassClink(1.2);
    }

    function startPortalDrag(slot, pointerId, nx, ny) {
      const pt = st.portal;
      if (!pt) return;
      const cy = slot === 0 ? Math.max(0.11, Math.min(0.46, ny)) : Math.max(0.56, Math.min(0.92, ny));
      if (slot === 0 && !pt.p1Drag) pt.p1Drag = { pointerId, x1: nx, y1: cy, x2: nx, y2: cy };
      else if (slot === 1 && !pt.p2Drag) pt.p2Drag = { pointerId, x1: nx, y1: cy, x2: nx, y2: cy };
    }

    function commitPortalWall(slot, drag) {
      const pt = st.portal;
      if (!pt) return;
      if (Math.hypot(drag.x2 - drag.x1, drag.y2 - drag.y1) < 0.04) return;
      const scale = slot === 0 ? (pt.p1LenScale || 1) : (pt.p2LenScale || 1);
      const mx = (drag.x1 + drag.x2) * 0.5, my = (drag.y1 + drag.y2) * 0.5;
      const hx = (drag.x2 - drag.x1) * 0.5 * scale;
      const hy = (drag.y2 - drag.y1) * 0.5 * scale;
      const life = scale > 1.1 ? 2.8 : (scale < 0.85 ? 1.25 : 1.7);
      pt.walls = pt.walls.filter((w) => w.slot !== slot);
      pt.walls.push({ slot, x1: mx - hx, y1: my - hy, x2: mx + hx, y2: my + hy, life });
      global.WhyntAudio.glassClink(1.15);
    }

    /* =================================================================
     * PHYSICS SIMULATION LOOP
     * ================================================================= */
    function step(dt) {
      st.time += dt;
      if (st.pointers.size > 0 && st.hintAlpha > 0) st.hintAlpha = Math.max(0, st.hintAlpha - dt * 2.5);
      if (st.causticPulsePos.strength > 0) st.causticPulsePos.strength = Math.max(0, st.causticPulsePos.strength - dt * 2.2);

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vx *= 0.94; p.vy *= 0.94;
        p.life -= dt * 2.3;
        if (p.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.shards.length - 1; i >= 0; i--) {
        const s = st.shards[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vrot * dt;
        s.vx *= 0.95; s.vy *= 0.95; s.life -= dt * 1.9;
        if (s.life <= 0) st.shards.splice(i, 1);
      }
      for (let i = st.shockwaves.length - 1; i >= 0; i--) {
        const s = st.shockwaves[i];
        s.r += (s.maxR - s.r) * dt * 9.5;
        s.life -= dt * 2.4;
        if (s.life <= 0) st.shockwaves.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        const pop = st.popups[i];
        pop.y += pop.vy * dt;
        pop.vy *= 0.93;
        pop.life -= dt * 1.15;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }

      if (st.shakeTime > 0) st.shakeTime = Math.max(0, st.shakeTime - dt);
      if (st.hitstop > 0) { st.hitstop = Math.max(0, st.hitstop - dt); return; }
      if (!st.active || st.paused || st.matchOver) return;

      if (st.netMode === 'guest') {
        // Forward continuous keyboard steering for Pong/Hockey/Prism/Laser to Host
        let dx = 0, dy = 0;
        if (st.keys.has('a') || st.keys.has('arrowleft')) dx -= 1;
        if (st.keys.has('d') || st.keys.has('arrowright')) dx += 1;
        if (st.keys.has('w') || st.keys.has('arrowup')) dy -= 1;
        if (st.keys.has('s') || st.keys.has('arrowdown')) dy += 1;
        if (dx !== 0 || dy !== 0) {
          emitGuestInput({ a: 'keyMove', dx, dy });
        }
        return;
      }

      stepRoundTimer(dt);
      applyKeyboardContinuous(dt);

      const g = st.gameId;
      const effDt = st.overdriveActive ? dt * 1.32 : dt;
      if (g === 'pong') stepPong(effDt);
      else if (g === 'hockey') stepHockey(effDt);
      else if (g === 'prism') stepPrism(effDt);
      else if (g === 'laser') stepLaser(effDt);
      else if (g === 'bocce') stepBocce(dt);
      else if (g === 'portal') stepPortal(effDt);
      else if (g === 'orbit') stepOrbit(dt);
      else if (g === 'quickdraw') stepQuickDraw(dt);
      else if (g === 'tug') stepTug(dt);
    }

    function stepRoundTimer(dt) {
      if (st.roundLock || st.matchOver) return;
      const g = st.gameId;

      if (g === 'quickdraw' && st.quickdraw) {
        const qd = st.quickdraw;
        if (qd.phase === 'wait') syncTimerHud('HOLD', false, false);
        else if (qd.phase === 'go') {
          const ms = Math.round(performance.now() - qd.goTimestamp);
          syncTimerHud(`${ms} ms`, true, false);
        }
        return;
      }

      if (g === 'bocce' && st.bocce) {
        st.roundTimer = st.bocce.lockTimer;
        const sec = Math.ceil(st.roundTimer);
        if (sec !== st.lastTickSec && sec > 0) {
          st.lastTickSec = sec;
          if (sec <= 3) global.WhyntAudio.timerTick(true);
        }
        syncTimerHud(null, st.roundTimer <= 3, false);
        return;
      }

      if (st.overdriveActive) {
        syncTimerHud('OVERDRIVE', false, true);
        return;
      }

      if (st.roundDuration <= 0) return;
      st.roundTimer = Math.max(0, st.roundTimer - dt);
      const sec = Math.ceil(st.roundTimer);
      if (sec !== st.lastTickSec && sec > 0) {
        st.lastTickSec = sec;
        if (sec <= 5) {
          global.WhyntAudio.timerTick(true);
          if (sec === 5 && hooks.onDrama) hooks.onDrama('Final 5 Seconds');
        }
      }
      syncTimerHud(null, st.roundTimer <= 5 && st.roundTimer > 0, false);

      if (st.roundTimer <= 0) {
        handleRoundTimeout();
      }
    }

    function handleRoundTimeout() {
      const g = st.gameId;
      if (g === 'tug' && st.tug) {
        // Core Tug 15s lock-in: closest player anchor wins the round!
        const tg = st.tug;
        const aspect = view.w / view.h;
        let bestSlot = 0, bestD = Infinity;
        for (let i = 0; i < tg.count; i++) {
          const anc = tg.anchors[i];
          const d = Math.hypot((tg.core.x - anc.x) * aspect, tg.core.y - anc.y);
          if (d < bestD) { bestD = d; bestSlot = i; }
        }
        triggerTactile(11, 0.045, 28);
        emitGlassImpact(tg.core.x, tg.core.y, bestSlot, 24, true);
        awardPoint(bestSlot, `TIME UP • ${st.roster[bestSlot].name} CLOSEST!`);
        if (!st.matchOver) resetCurrentRound();
      } else if (g === 'orbit' && st.orbit) {
        // Orbit Chase 25s lock-in: most surviving pearls wins!
        let bestSlot = 0, bestCount = -1;
        st.orbit.sats.forEach((sat) => {
          const cnt = sat.alive ? sat.pearls.filter(Boolean).length : 0;
          if (cnt > bestCount) { bestCount = cnt; bestSlot = sat.slot; }
        });
        awardPoint(bestSlot, `TIME UP • ${st.roster[bestSlot].name} LEADS!`);
        if (!st.matchOver) resetCurrentRound();
      } else if (g === 'prism' && st.prism) {
        const c1 = st.prism.p1Cores.filter(Boolean).length;
        const c2 = st.prism.p2Cores.filter(Boolean).length;
        if (c1 !== c2) {
          awardPoint(c1 > c2 ? 0 : 1, 'TIME UP • MORE CORES!');
          if (!st.matchOver) resetCurrentRound();
        } else {
          activateOverdrive();
        }
      } else if (g === 'laser' && st.laser) {
        const h1 = st.laser.p1Nodes.reduce((a, b) => a + b, 0);
        const h2 = st.laser.p2Nodes.reduce((a, b) => a + b, 0);
        if (Math.abs(h1 - h2) > 0.05) {
          awardPoint(h1 > h2 ? 0 : 1, 'TIME UP • MORE SHIELD!');
          if (!st.matchOver) resetCurrentRound();
        } else {
          activateOverdrive();
        }
      } else {
        // Pong / Hockey / Portal: Sudden Death Overdrive!
        activateOverdrive();
      }
    }

    function activateOverdrive() {
      st.overdriveActive = true;
      global.WhyntAudio.suddenDeath();
      triggerTactile(9, 0.03, 24);
      if (hooks.onDrama) hooks.onDrama('Sudden Death Overdrive • 1.35× Speed');
      spawnPopup(0.5, 0.46, 'SUDDEN DEATH OVERDRIVE!', 0, 1.25);
      syncTimerHud('OVERDRIVE', false, true);
    }

    function applyKeyboardContinuous(dt) {
      const spd = 0.98 * dt;
      if (st.gameId === 'pong' && st.pong) {
        const p = st.pong.p;
        if (st.keys.has('a')) { p[0].pos = Math.max(0.15, p[0].pos - spd); p[0].vel = -0.8; }
        if (st.keys.has('d')) { p[0].pos = Math.min(0.85, p[0].pos + spd); p[0].vel = 0.8; }
        if (!st.aiEnabled) {
          if (st.keys.has('arrowleft')) { p[1].pos = Math.max(0.15, p[1].pos - spd); p[1].vel = -0.8; }
          if (st.keys.has('arrowright')) { p[1].pos = Math.min(0.85, p[1].pos + spd); p[1].vel = 0.8; }
        }
        if (st.pong.quad) {
          if (st.keys.has('i') || st.keys.has('z')) p[2].pos = Math.max(0.18, p[2].pos - spd);
          if (st.keys.has('k') || st.keys.has('x')) p[2].pos = Math.min(0.84, p[2].pos + spd);
          if (st.pong.count >= 4) {
            if (st.keys.has('8') || st.keys.has('u')) p[3].pos = Math.max(0.18, p[3].pos - spd);
            if (st.keys.has('5') || st.keys.has('m')) p[3].pos = Math.min(0.84, p[3].pos + spd);
          }
        }
      } else if (st.gameId === 'hockey' && st.hockey) {
        const hk = st.hockey;
        if (st.keys.has('a')) { hk.p1.x = Math.max(0.13, hk.p1.x - spd); hk.p1.vx = -0.9; }
        if (st.keys.has('d')) { hk.p1.x = Math.min(0.87, hk.p1.x + spd); hk.p1.vx = 0.9; }
        if (st.keys.has('w')) { hk.p1.y = Math.max(0.14, hk.p1.y - spd); hk.p1.vy = -0.9; }
        if (st.keys.has('s')) { hk.p1.y = Math.min(0.46, hk.p1.y + spd); hk.p1.vy = 0.9; }
        if (!st.aiEnabled) {
          if (st.keys.has('arrowleft')) { hk.p2.x = Math.max(0.13, hk.p2.x - spd); hk.p2.vx = -0.9; }
          if (st.keys.has('arrowright')) { hk.p2.x = Math.min(0.87, hk.p2.x + spd); hk.p2.vx = 0.9; }
          if (st.keys.has('arrowup')) { hk.p2.y = Math.max(0.56, hk.p2.y - spd); hk.p2.vy = -0.9; }
          if (st.keys.has('arrowdown')) { hk.p2.y = Math.min(0.88, hk.p2.y + spd); hk.p2.vy = 0.9; }
        }
      } else if (st.gameId === 'prism' && st.prism) {
        if (st.keys.has('a')) st.prism.p1X = Math.max(0.14, st.prism.p1X - spd);
        if (st.keys.has('d')) st.prism.p1X = Math.min(0.86, st.prism.p1X + spd);
        if (!st.aiEnabled) {
          if (st.keys.has('arrowleft')) st.prism.p2X = Math.max(0.14, st.prism.p2X - spd);
          if (st.keys.has('arrowright')) st.prism.p2X = Math.min(0.86, st.prism.p2X + spd);
        }
      } else if (st.gameId === 'laser' && st.laser) {
        if (st.keys.has('a')) { st.laser.p1X = Math.max(0.16, st.laser.p1X - spd); st.laser.p1Angle = Math.max(-0.55, st.laser.p1Angle - 1.2 * dt); }
        if (st.keys.has('d')) { st.laser.p1X = Math.min(0.84, st.laser.p1X + spd); st.laser.p1Angle = Math.min(0.55, st.laser.p1Angle + 1.2 * dt); }
        if (!st.aiEnabled) {
          if (st.keys.has('arrowleft')) { st.laser.p2X = Math.max(0.16, st.laser.p2X - spd); st.laser.p2Angle = Math.min(0.55, st.laser.p2Angle + 1.2 * dt); }
          if (st.keys.has('arrowright')) { st.laser.p2X = Math.min(0.84, st.laser.p2X + spd); st.laser.p2Angle = Math.max(-0.55, st.laser.p2Angle - 1.2 * dt); }
        }
      }
    }

    /* --- 1. GLASS PONG (2P Classic + 3P/4P Quad-Wall + Mid-Game Upgrades!) --- */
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

      // Spawn floating mid-arena upgrade orbs (WIDE, SHRINK FOE, SHIELD, TURBO)
      pg.pickupTimer = (pg.pickupTimer ?? 3.5) - dt;
      if (pg.pickupTimer <= 0 && pg.pickups.length < 2) {
        const pool = ['wide', 'shrink', 'shield', 'turbo'];
        const kind = pool[Math.floor(Math.random() * pool.length)];
        pg.pickups.push({
          x: 0.24 + Math.random() * 0.52,
          y: 0.34 + Math.random() * 0.32,
          kind,
          life: 11.0
        });
        pg.pickupTimer = 4.6 + Math.random() * 2.2;
      }
      for (let i = pg.pickups.length - 1; i >= 0; i--) {
        pg.pickups[i].life -= dt;
        if (pg.pickups[i].life <= 0) pg.pickups.splice(i, 1);
      }

      if (st.aiEnabled && !pg.quad) {
        const prev = pg.p[1].pos;
        pg.p[1].pos += (pg.ball.x - pg.p[1].pos) * Math.min(1, dt * prog.aiReact);
        pg.p[1].pos = Math.max(0.15, Math.min(0.85, pg.p[1].pos));
        pg.p[1].vel = (pg.p[1].pos - prev) / dt;
      }

      const b = pg.ball;
      b.trail.push({ x: b.x, y: b.y, charged: b.charged, slot: b.lastTouch >= 0 ? b.lastTouch : 0 });
      if (b.trail.length > 14) b.trail.shift();

      const subSteps = 4;
      const subDt = dt / subSteps;
      const baseHalf = 0.135 * prog.paddleScale;
      const p0Half = baseHalf * (pg.p[0].scale || 1);
      const p1Half = baseHalf * (pg.p[1].scale || 1);
      const p2Half = baseHalf * (pg.p[2].scale || 1);
      const p3Half = baseHalf * (pg.p[3].scale || 1);

      for (let s = 0; s < subSteps; s++) {
        b.vx += b.spin * subDt * 0.65;
        b.spin *= Math.pow(0.985, subDt * 60);
        if (!pg.quad && Math.abs(b.vy) < 0.34) b.vy = (b.vy >= 0 ? 1 : -1) * 0.34;

        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        // Pickup orb collection by ball
        for (let pi = pg.pickups.length - 1; pi >= 0; pi--) {
          const pk = pg.pickups[pi];
          if (Math.hypot(b.x - pk.x, b.y - pk.y) < 0.052) {
            const owner = b.lastTouch >= 0 ? b.lastTouch : (b.vy > 0 ? 0 : 1);
            const ownerName = st.roster[owner]?.name || `P${owner + 1}`;
            if (pk.kind === 'wide') {
              pg.p[owner].wideT = 8.5;
              pg.p[owner].shrinkT = 0;
              impulseSpring(pg.p[owner].spring, 2.2, -1.2);
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${ownerName}: WIDE BOARD!`, owner, 1.05);
            } else if (pk.kind === 'shrink') {
              for (let k = 0; k < pg.count; k++) {
                if (k !== owner) {
                  pg.p[k].shrinkT = 7.5;
                  pg.p[k].wideT = 0;
                  impulseSpring(pg.p[k].spring, -1.8, 1.6);
                }
              }
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(pk.x, pk.y, 'RIVAL SHRUNK!', owner, 1.05);
            } else if (pk.kind === 'shield') {
              pg.p[owner].shield = true;
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${ownerName}: SHIELD!`, owner, 1.05);
            } else if (pk.kind === 'turbo') {
              b.charged = true;
              b.vx = Math.max(-1.4, Math.min(1.4, b.vx * 1.24));
              b.vy = Math.max(-1.65, Math.min(1.65, b.vy * 1.26));
              global.WhyntAudio.powerSmash();
              spawnPopup(pk.x, pk.y, 'TURBO ORB!', 3, 1.1);
            }
            emitGlassImpact(pk.x, pk.y, owner, 14, false);
            pg.pickups.splice(pi, 1);
          }
        }

        // Top paddle (P0)
        if (b.vy < 0 && Math.abs(b.y - pg.p[0].depth) <= 0.026 && Math.abs(b.x - pg.p[0].pos) <= p0Half) {
          b.y = pg.p[0].depth + 0.026;
          registerRallyHit();
          const hit = (b.x - pg.p[0].pos) / p0Half;
          const isSmash = pg.p[0].dvel > 0.6;
          b.charged = isSmash;
          b.lastTouch = 0;
          b.vy = Math.min(1.55, Math.abs(b.vy) * (isSmash ? 1.22 : 1.055));
          b.vx = hit * 0.72 + pg.p[0].vel * 0.15;
          b.spin = Math.max(-1.4, Math.min(1.4, pg.p[0].vel * 0.42));
          impulseSpring(pg.p[0].spring, 1.8, -2.5);
          impulseSpring(b.spring, 2.6, -2.6);
          if (isSmash) {
            global.WhyntAudio.powerSmash(); triggerTactile(8, 0.032, 22);
            emitGlassImpact(b.x, b.y, 0, 18, true); spawnPopup(b.x, b.y + 0.05, 'SMASH!', 0, 1.05);
          } else {
            global.WhyntAudio.glassClink(1.1); emitGlassImpact(b.x, b.y, 0, 10, false);
          }
        }

        // Bottom paddle (P1)
        if (b.vy > 0 && Math.abs(b.y - pg.p[1].depth) <= 0.026 && Math.abs(b.x - pg.p[1].pos) <= p1Half) {
          b.y = pg.p[1].depth - 0.026;
          registerRallyHit();
          const hit = (b.x - pg.p[1].pos) / p1Half;
          const isSmash = pg.p[1].dvel < -0.6;
          b.charged = isSmash;
          b.lastTouch = 1;
          b.vy = -Math.min(1.55, Math.abs(b.vy) * (isSmash ? 1.22 : 1.055));
          b.vx = hit * 0.72 + pg.p[1].vel * 0.15;
          b.spin = Math.max(-1.4, Math.min(1.4, pg.p[1].vel * 0.42));
          impulseSpring(pg.p[1].spring, 1.8, -2.5);
          impulseSpring(b.spring, 2.6, -2.6);
          if (isSmash) {
            global.WhyntAudio.powerSmash(); triggerTactile(8, 0.032, 22);
            emitGlassImpact(b.x, b.y, 1, 18, true); spawnPopup(b.x, b.y - 0.05, 'SMASH!', 1, 1.05);
          } else {
            global.WhyntAudio.glassClink(1.1); emitGlassImpact(b.x, b.y, 1, 10, false);
          }
        }

        // Left wall or P2 paddle (3P/4P)
        if (pg.quad && b.vx < 0 && Math.abs(b.x - pg.p[2].depth) <= 0.028 && Math.abs(b.y - pg.p[2].pos) <= p2Half) {
          b.x = pg.p[2].depth + 0.028;
          b.vx = Math.min(1.45, Math.abs(b.vx) * 1.06);
          b.vy = ((b.y - pg.p[2].pos) / p2Half) * 0.72;
          b.lastTouch = 2;
          registerRallyHit();
          impulseSpring(pg.p[2].spring, -2.4, 1.8);
          global.WhyntAudio.glassClink(1.15);
          emitGlassImpact(b.x, b.y, 2, 12, false);
        }

        // Right wall or P3 paddle (4P)
        if (pg.count >= 4 && b.vx > 0 && Math.abs(b.x - pg.p[3].depth) <= 0.028 && Math.abs(b.y - pg.p[3].pos) <= p3Half) {
          b.x = pg.p[3].depth - 0.028;
          b.vx = -Math.min(1.45, Math.abs(b.vx) * 1.06);
          b.vy = ((b.y - pg.p[3].pos) / p3Half) * 0.72;
          b.lastTouch = 3;
          registerRallyHit();
          impulseSpring(pg.p[3].spring, -2.4, 1.8);
          global.WhyntAudio.glassClink(1.15);
          emitGlassImpact(b.x, b.y, 3, 12, false);
        }

        // Arena boundary walls / goals (check Shield save first!)
        const awardQuadScorer = (missedSlot) => {
          let scorer = b.lastTouch >= 0 && b.lastTouch !== missedSlot ? b.lastTouch : ((missedSlot + 1) % pg.count);
          triggerTactile(10, 0.045, 26);
          emitGlassImpact(Math.max(0.06, Math.min(0.94, b.x)), Math.max(0.06, Math.min(0.94, b.y)), scorer, 22, true);
          awardPoint(scorer);
          if (!st.matchOver) resetPong(missedSlot === 0 ? -1 : 1);
        };

        if (b.x < 0.055) {
          if (pg.quad) {
            if (pg.p[2].shield) {
              pg.p[2].shield = false; b.x = 0.07; b.vx = Math.abs(b.vx); b.lastTouch = 2;
              global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, b.y, 2, 18, true); spawnPopup(0.14, b.y, 'SHIELD SAVE!', 2, 1.0); continue;
            }
            awardQuadScorer(2); return;
          }
          b.x = 0.055; b.vx = Math.abs(b.vx);
          global.WhyntAudio.glassClink(0.75); emitGlassImpact(b.x, b.y, 0, 7, false);
        } else if (b.x > 0.945) {
          if (pg.count >= 4) {
            if (pg.p[3].shield) {
              pg.p[3].shield = false; b.x = 0.93; b.vx = -Math.abs(b.vx); b.lastTouch = 3;
              global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, b.y, 3, 18, true); spawnPopup(0.86, b.y, 'SHIELD SAVE!', 3, 1.0); continue;
            }
            awardQuadScorer(3); return;
          }
          b.x = 0.945; b.vx = -Math.abs(b.vx);
          global.WhyntAudio.glassClink(0.75); emitGlassImpact(b.x, b.y, 1, 7, false);
        }

        if (b.y < 0.06) {
          if (pg.p[0].shield) {
            pg.p[0].shield = false; b.y = 0.08; b.vy = Math.abs(b.vy); b.lastTouch = 0;
            global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, 0.08, 0, 18, true); spawnPopup(b.x, 0.14, 'SHIELD SAVE!', 0, 1.0); continue;
          }
          if (pg.quad) { awardQuadScorer(0); return; }
          triggerTactile(10, 0.045, 26);
          emitGlassImpact(b.x, 0.07, 1, 22, true);
          awardPoint(1);
          if (!st.matchOver) resetPong(-1);
          return;
        } else if (b.y > 0.955) {
          if (pg.p[1].shield) {
            pg.p[1].shield = false; b.y = 0.935; b.vy = -Math.abs(b.vy); b.lastTouch = 1;
            global.WhyntAudio.portalWarp(); emitGlassImpact(b.x, 0.935, 1, 18, true); spawnPopup(b.x, 0.87, 'SHIELD SAVE!', 1, 1.0); continue;
          }
          if (pg.quad) { awardQuadScorer(1); return; }
          triggerTactile(10, 0.045, 26);
          emitGlassImpact(b.x, 0.94, 0, 22, true);
          awardPoint(0);
          if (!st.matchOver) resetPong(1);
          return;
        }
      }

      st.causticEnergy = Math.min(1.5, Math.hypot(b.vx, b.vy) * 0.85);
      pg.p.forEach((p) => { p.vel *= 0.8; p.dvel *= 0.8; });
    }

    /* --- 2. AIR HOCKEY (Dynamic Mallet & Goal Gate Upgrades!) --- */
    function stepHockey(dt) {
      const hk = st.hockey;
      const prog = getProgression();
      updateSpring(hk.p1.spring, dt); updateSpring(hk.p2.spring, dt); updateSpring(hk.puck.spring, dt);

      [hk.p1, hk.p2].forEach((m) => {
        if (m.bigT > 0) m.bigT = Math.max(0, m.bigT - dt);
        if (m.miniT > 0) m.miniT = Math.max(0, m.miniT - dt);
        if (m.gateNarrowT > 0) m.gateNarrowT = Math.max(0, m.gateNarrowT - dt);
        if (m.gateWideT > 0) m.gateWideT = Math.max(0, m.gateWideT - dt);
        const tR = m.bigT > 0 ? 1.42 : (m.miniT > 0 ? 0.68 : 1.0);
        const tG = m.gateNarrowT > 0 ? 0.62 : (m.gateWideT > 0 ? 1.4 : 1.0);
        m.rScale = (m.rScale || 1) + (tR - (m.rScale || 1)) * Math.min(1, dt * 10);
        m.goalScale = (m.goalScale || 1) + (tG - (m.goalScale || 1)) * Math.min(1, dt * 9);
      });

      if (hk.servePause > 0) { hk.servePause -= dt; return; }

      hk.pickupTimer = (hk.pickupTimer ?? 3.6) - dt;
      if (hk.pickupTimer <= 0 && hk.pickups.length < 2) {
        const pool = ['big', 'mini', 'narrow', 'widenFoe'];
        hk.pickups.push({
          x: 0.24 + Math.random() * 0.52,
          y: 0.34 + Math.random() * 0.34,
          kind: pool[Math.floor(Math.random() * pool.length)],
          life: 11.0
        });
        hk.pickupTimer = 4.8 + Math.random() * 2.2;
      }
      for (let i = hk.pickups.length - 1; i >= 0; i--) {
        hk.pickups[i].life -= dt;
        if (hk.pickups[i].life <= 0) hk.pickups.splice(i, 1);
      }

      if (st.aiEnabled) {
        const spd = prog.aiReact;
        const tx = hk.puck.y > 0.48 ? hk.puck.x : 0.5;
        const ty = hk.puck.y > 0.52 ? Math.min(0.86, hk.puck.y + 0.035) : 0.77;
        hk.p2.vx = (tx - hk.p2.x) * spd;
        hk.p2.vy = (ty - hk.p2.y) * spd;
        hk.p2.x += hk.p2.vx * dt;
        hk.p2.y += hk.p2.vy * dt;
      }

      const pk = hk.puck;
      pk.trail.push({ x: pk.x, y: pk.y, charged: Math.hypot(pk.vx, pk.vy) > 1.0, slot: Math.max(0, pk.lastTouch) });
      if (pk.trail.length > 11) pk.trail.shift();

      const subSteps = 4;
      const subDt = dt / subSteps;
      const aspect = view.w / view.h;
      const g1Half = 0.18 * (hk.p1.goalScale || 1);
      const g2Half = 0.18 * (hk.p2.goalScale || 1);

      for (let s = 0; s < subSteps; s++) {
        pk.x += pk.vx * subDt; pk.y += pk.vy * subDt;
        pk.vx *= Math.pow(0.994, subDt * 60);
        pk.vy *= Math.pow(0.994, subDt * 60);

        for (let pi = hk.pickups.length - 1; pi >= 0; pi--) {
          const orb = hk.pickups[pi];
          if (Math.hypot((pk.x - orb.x) * aspect, pk.y - orb.y) < 0.075) {
            const owner = pk.lastTouch >= 0 ? pk.lastTouch : (pk.vy > 0 ? 0 : 1);
            const selfM = owner === 0 ? hk.p1 : hk.p2;
            const foeM = owner === 0 ? hk.p2 : hk.p1;
            const name = st.roster[owner]?.name || `P${owner + 1}`;
            if (orb.kind === 'big') {
              selfM.bigT = 8.5; selfM.miniT = 0;
              global.WhyntAudio.powerUpGood();
              spawnPopup(orb.x, orb.y, `${name}: GIANT MALLET!`, owner, 1.05);
            } else if (orb.kind === 'mini') {
              foeM.miniT = 7.5; foeM.bigT = 0;
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(orb.x, orb.y, 'RIVAL MINI MALLET!', owner, 1.05);
            } else if (orb.kind === 'narrow') {
              selfM.gateNarrowT = 8.5; selfM.gateWideT = 0;
              global.WhyntAudio.powerUpGood();
              spawnPopup(orb.x, orb.y, `${name}: TINY GOAL!`, owner, 1.05);
            } else if (orb.kind === 'widenFoe') {
              foeM.gateWideT = 8.0; foeM.gateNarrowT = 0;
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(orb.x, orb.y, 'RIVAL WIDE GOAL!', owner, 1.05);
            }
            emitGlassImpact(orb.x, orb.y, owner, 14, false);
            hk.pickups.splice(pi, 1);
          }
        }

        if (pk.x < 0.085) { pk.x = 0.085; pk.vx = Math.abs(pk.vx); global.WhyntAudio.glassClink(0.75); }
        else if (pk.x > 0.915) { pk.x = 0.915; pk.vx = -Math.abs(pk.vx); global.WhyntAudio.glassClink(0.75); }

        if (pk.y < 0.09) {
          if (Math.abs(pk.x - 0.5) < g1Half) {
            triggerTactile(10, 0.045, 26); emitGlassImpact(pk.x, 0.09, 1, 24, true);
            awardPoint(1, 'GOAL!');
            if (!st.matchOver) resetHockey(-1);
            return;
          }
          pk.y = 0.09; pk.vy = Math.abs(pk.vy); global.WhyntAudio.glassClink(0.75);
        } else if (pk.y > 0.93) {
          if (Math.abs(pk.x - 0.5) < g2Half) {
            triggerTactile(10, 0.045, 26); emitGlassImpact(pk.x, 0.93, 0, 24, true);
            awardPoint(0, 'GOAL!');
            if (!st.matchOver) resetHockey(1);
            return;
          }
          pk.y = 0.93; pk.vy = -Math.abs(pk.vy); global.WhyntAudio.glassClink(0.75);
        }

        [hk.p1, hk.p2].forEach((m, idx) => {
          const dx = (pk.x - m.x) * aspect;
          const dy = pk.y - m.y;
          const dist = Math.hypot(dx, dy);
          const minD = 0.03 + 0.045 * (m.rScale || 1);
          if (dist < minD && dist > 0.0001) {
            const nx = dx / dist, ny = dy / dist;
            pk.x = m.x + (nx * minD) / aspect;
            pk.y = m.y + ny * minD;
            pk.lastTouch = idx;
            const maxSpd = 1.28 + prog.level * 0.42;
            const spd = Math.min(maxSpd, Math.max(0.68 * prog.speedScale, Math.hypot(pk.vx, pk.vy) * 1.05 + Math.hypot(m.vx, m.vy) * 0.24));
            pk.vx = (nx * spd) / aspect; pk.vy = ny * spd;
            registerRallyHit();
            impulseSpring(m.spring, 2.0, -2.0);
            impulseSpring(pk.spring, -2.5, 2.5);
            global.WhyntAudio.glassClink(spd * 1.1);
            emitGlassImpact(pk.x, pk.y, idx, 10, false);
          }
        });
      }

      hk.p1.vx *= 0.72; hk.p1.vy *= 0.72;
      hk.p2.vx *= 0.72; hk.p2.vy *= 0.72;
    }

    /* --- 3. PRISM BREAKER (Wide, Shrink Foe, Multi-Orb, Pierce!) --- */
    function stepPrism(dt) {
      const pr = st.prism;
      const prog = getProgression();
      updateSpring(pr.p1Spring, dt); updateSpring(pr.p2Spring, dt);

      if (pr.p1WideTimer > 0) pr.p1WideTimer = Math.max(0, pr.p1WideTimer - dt);
      if (pr.p1ShrinkTimer > 0) pr.p1ShrinkTimer = Math.max(0, pr.p1ShrinkTimer - dt);
      if (pr.p1PierceTimer > 0) pr.p1PierceTimer = Math.max(0, pr.p1PierceTimer - dt);
      if (pr.p2WideTimer > 0) pr.p2WideTimer = Math.max(0, pr.p2WideTimer - dt);
      if (pr.p2ShrinkTimer > 0) pr.p2ShrinkTimer = Math.max(0, pr.p2ShrinkTimer - dt);
      if (pr.p2PierceTimer > 0) pr.p2PierceTimer = Math.max(0, pr.p2PierceTimer - dt);

      const t1 = pr.p1WideTimer > 0 ? 1.52 : (pr.p1ShrinkTimer > 0 ? 0.64 : 1.0);
      const t2 = pr.p2WideTimer > 0 ? 1.52 : (pr.p2ShrinkTimer > 0 ? 0.64 : 1.0);
      pr.p1WidthScale += (t1 - pr.p1WidthScale) * Math.min(1, dt * 10);
      pr.p2WidthScale += (t2 - pr.p2WidthScale) * Math.min(1, dt * 10);

      if (st.aiEnabled && pr.balls.length > 0) {
        const lowest = pr.balls.reduce((best, b) => (b.y > best.y ? b : best), pr.balls[0]);
        pr.p2X += (lowest.x - pr.p2X) * Math.min(1, dt * prog.aiReact);
        pr.p2X = Math.max(0.14, Math.min(0.86, pr.p2X));
      }

      for (let i = pr.droplets.length - 1; i >= 0; i--) {
        const d = pr.droplets[i];
        d.y += d.vy * dt;
        if (d.vy < 0 && Math.abs(d.y - 0.14) < 0.036 && Math.abs(d.x - pr.p1X) < 0.15 * pr.p1WidthScale * prog.paddleScale) {
          applyPrismDroplet(0, d.kind); pr.droplets.splice(i, 1); continue;
        }
        if (d.vy > 0 && Math.abs(d.y - 0.88) < 0.036 && Math.abs(d.x - pr.p2X) < 0.15 * pr.p2WidthScale * prog.paddleScale) {
          applyPrismDroplet(1, d.kind); pr.droplets.splice(i, 1); continue;
        }
        if (d.y < 0 || d.y > 1) pr.droplets.splice(i, 1);
      }

      const p1Half = 0.135 * pr.p1WidthScale * prog.paddleScale;
      const p2Half = 0.135 * pr.p2WidthScale * prog.paddleScale;

      for (const b of pr.balls) {
        updateSpring(b.spring, dt);
        const piercing = (b.owner === 0 && pr.p1PierceTimer > 0) || (b.owner === 1 && pr.p2PierceTimer > 0);
        b.trail.push({ x: b.x, y: b.y, charged: piercing, slot: b.owner });
        if (b.trail.length > 9) b.trail.shift();
        b.x += b.vx * dt; b.y += b.vy * dt;

        if (b.x < 0.06) { b.x = 0.06; b.vx = Math.abs(b.vx); global.WhyntAudio.glassClink(0.7); }
        if (b.x > 0.94) { b.x = 0.94; b.vx = -Math.abs(b.vx); global.WhyntAudio.glassClink(0.7); }

        if (b.vy < 0 && Math.abs(b.y - 0.14) <= 0.025 && Math.abs(b.x - pr.p1X) <= p1Half) {
          b.y = 0.165; b.vy = Math.abs(b.vy); b.vx = ((b.x - pr.p1X) / p1Half) * 0.65; b.owner = 0;
          registerRallyHit(); impulseSpring(pr.p1Spring, 1.6, -2.4); global.WhyntAudio.glassClink(1.15);
        }
        if (b.vy > 0 && Math.abs(b.y - 0.88) <= 0.025 && Math.abs(b.x - pr.p2X) <= p2Half) {
          b.y = 0.855; b.vy = -Math.abs(b.vy); b.vx = ((b.x - pr.p2X) / p2Half) * 0.65; b.owner = 1;
          registerRallyHit(); impulseSpring(pr.p2Spring, 1.6, -2.4); global.WhyntAudio.glassClink(1.15);
        }

        for (const blk of pr.blocks) {
          if (!blk.alive) continue;
          if (b.x > blk.x - 0.014 && b.x < blk.x + blk.w + 0.014 && b.y > blk.y - 0.014 && b.y < blk.y + blk.h + 0.014) {
            blk.alive = false;
            if (!piercing) b.vy = -b.vy;
            global.WhyntAudio.crystalShatter();
            emitGlassImpact(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, blk.slot, 12, true);
            if (Math.random() < 0.48) {
              const kinds = ['wide', 'shrink', 'multi', 'pierce'];
              pr.droplets.push({
                x: blk.x + blk.w * 0.5, y: blk.y + blk.h * 0.5,
                vy: b.owner === 0 ? -0.32 : 0.32, kind: kinds[Math.floor(Math.random() * kinds.length)]
              });
            }
            if (!piercing) break;
          }
        }

        const coreXs = [0.26, 0.5, 0.74];
        if (b.y < 0.1) {
          coreXs.forEach((cx, idx) => {
            if (pr.p1Cores[idx] && Math.abs(b.x - cx) < 0.075) {
              pr.p1Cores[idx] = false; global.WhyntAudio.crystalShatter();
              triggerTactile(9, 0.04, 24); emitGlassImpact(cx, 0.09, 1, 18, true);
              spawnPopup(cx, 0.13, 'CORE BROKEN!', 1, 0.95);
            }
          });
          b.y = 0.115; b.vy = Math.abs(b.vy);
        } else if (b.y > 0.925) {
          coreXs.forEach((cx, idx) => {
            if (pr.p2Cores[idx] && Math.abs(b.x - cx) < 0.075) {
              pr.p2Cores[idx] = false; global.WhyntAudio.crystalShatter();
              triggerTactile(9, 0.04, 24); emitGlassImpact(cx, 0.935, 0, 18, true);
              spawnPopup(cx, 0.88, 'CORE BROKEN!', 0, 0.95);
            }
          });
          b.y = 0.91; b.vy = -Math.abs(b.vy);
        }
      }

      if (!pr.p1Cores.some(Boolean)) { awardPoint(1); if (!st.matchOver) resetPrism(); }
      else if (!pr.p2Cores.some(Boolean)) { awardPoint(0); if (!st.matchOver) resetPrism(); }
    }

    function applyPrismDroplet(slot, kind) {
      const pr = st.prism;
      const x = slot === 0 ? pr.p1X : pr.p2X;
      const y = slot === 0 ? 0.18 : 0.84;
      if (kind === 'wide') {
        if (slot === 0) { pr.p1WideTimer = 8.5; pr.p1ShrinkTimer = 0; }
        else { pr.p2WideTimer = 8.5; pr.p2ShrinkTimer = 0; }
        global.WhyntAudio.powerUpGood();
        spawnPopup(x, y, 'WIDE BAR!', slot, 1.0);
      } else if (kind === 'shrink') {
        if (slot === 0) { pr.p2ShrinkTimer = 7.5; pr.p2WideTimer = 0; }
        else { pr.p1ShrinkTimer = 7.5; pr.p1WideTimer = 0; }
        global.WhyntAudio.powerUpDebuff();
        spawnPopup(x, y, 'RIVAL SHRUNK!', slot, 1.0);
      } else if (kind === 'pierce') {
        if (slot === 0) pr.p1PierceTimer = 6.0; else pr.p2PierceTimer = 6.0;
        global.WhyntAudio.powerUpGood();
        spawnPopup(x, y, 'PIERCE ORB!', 3, 1.0);
      } else if (kind === 'multi' && pr.balls.length < 4) {
        const ref = pr.balls[0];
        pr.balls.push({ owner: slot, x: ref.x, y: ref.y, vx: -ref.vx || 0.28, vy: slot === 0 ? 0.54 : -0.54, trail: [], spring: createSpring() });
        global.WhyntAudio.stageEscalate();
        spawnPopup(ref.x, ref.y, 'MULTI-ORB!', slot, 1.0);
      }
    }

    /* --- 4. LASER MIRROR (With Dynamic Mirror Width & Beam Overcharge!) --- */
    function raySegmentIntersect(rx, ry, rdx, rdy, x1, y1, x2, y2) {
      const sx = x2 - x1, sy = y2 - y1;
      const denom = rdx * sy - rdy * sx;
      if (Math.abs(denom) < 1e-6) return null;
      const t = ((x1 - rx) * sy - (y1 - ry) * sx) / denom;
      const u = ((x1 - rx) * rdy - (y1 - ry) * rdx) / denom;
      if (t > 0.002 && u >= 0 && u <= 1) {
        const len = Math.hypot(sx, sy);
        let nx = -sy / len, ny = sx / len;
        if (rdx * nx + rdy * ny > 0) { nx = -nx; ny = -ny; }
        return { t, x: rx + rdx * t, y: ry + rdy * t, nx, ny };
      }
      return null;
    }

    function rayCircleIntersect(rx, ry, rdx, rdy, cx, cy, r) {
      const fx = rx - cx, fy = ry - cy;
      const b = 2 * (fx * rdx + fy * rdy);
      const c = fx * fx + fy * fy - r * r;
      let disc = b * b - 4 * c;
      if (disc < 0) return null;
      disc = Math.sqrt(disc);
      const t = (-b - disc) * 0.5;
      if (t > 0.002) {
        const x = rx + rdx * t, y = ry + rdy * t;
        const dist = Math.hypot(x - cx, y - cy) || 1;
        return { t, x, y, nx: (x - cx) / dist, ny: (y - cy) / dist };
      }
      return null;
    }

    function stepLaser(dt) {
      const ls = st.laser;
      const prog = getProgression();
      updateSpring(ls.p1Spring, dt); updateSpring(ls.p2Spring, dt);
      ls.p1Angle *= Math.pow(0.95, dt * 60);
      ls.p2Angle *= Math.pow(0.95, dt * 60);

      if (ls.p1WideT > 0) ls.p1WideT = Math.max(0, ls.p1WideT - dt);
      if (ls.p1ShrinkT > 0) ls.p1ShrinkT = Math.max(0, ls.p1ShrinkT - dt);
      if (ls.p2WideT > 0) ls.p2WideT = Math.max(0, ls.p2WideT - dt);
      if (ls.p2ShrinkT > 0) ls.p2ShrinkT = Math.max(0, ls.p2ShrinkT - dt);
      if (ls.overchargeT > 0) ls.overchargeT = Math.max(0, ls.overchargeT - dt);
      const t1 = ls.p1WideT > 0 ? 1.5 : (ls.p1ShrinkT > 0 ? 0.64 : 1.0);
      const t2 = ls.p2WideT > 0 ? 1.5 : (ls.p2ShrinkT > 0 ? 0.64 : 1.0);
      ls.p1Scale = (ls.p1Scale || 1) + (t1 - (ls.p1Scale || 1)) * Math.min(1, dt * 10);
      ls.p2Scale = (ls.p2Scale || 1) + (t2 - (ls.p2Scale || 1)) * Math.min(1, dt * 10);

      ls.pickupTimer = (ls.pickupTimer ?? 3.8) - dt;
      if (ls.pickupTimer <= 0 && ls.pickups.length < 2) {
        const pool = ['wide', 'shrink', 'overcharge'];
        ls.pickups.push({
          x: 0.22 + Math.random() * 0.56,
          y: 0.28 + Math.random() * 0.44,
          kind: pool[Math.floor(Math.random() * pool.length)],
          life: 11.0
        });
        ls.pickupTimer = 4.8 + Math.random() * 2.2;
      }
      for (let i = ls.pickups.length - 1; i >= 0; i--) {
        ls.pickups[i].life -= dt;
        if (ls.pickups[i].life <= 0) ls.pickups.splice(i, 1);
      }

      const orbitSpd = (0.55 + prog.level * 0.45) * dt;
      ls.pillars.forEach((pl, idx) => {
        const dir = idx === 0 ? 1 : -1;
        const ang = Math.atan2(pl.y - 0.5, pl.x - 0.5) + orbitSpd * dir;
        const dist = Math.hypot(pl.x - 0.5, pl.y - 0.5);
        pl.x = 0.5 + Math.cos(ang) * dist;
        pl.y = 0.5 + Math.sin(ang) * dist;
      });
      ls.emitterAngle += Math.sin(st.time * 0.7) * 0.24 * dt * prog.speedScale;

      if (st.aiEnabled) {
        const targetIdx = ls.p1Nodes.findIndex((hp) => hp > 0);
        const targetNodeX = targetIdx >= 0 ? [0.24, 0.5, 0.76][targetIdx] : 0.5;
        const lastSeg = ls.beamSegments[ls.beamSegments.length - 1];
        const aimX = lastSeg && lastSeg.y2 > 0.5 ? lastSeg.x2 : 0.5;
        ls.p2X += (aimX - ls.p2X) * Math.min(1, dt * prog.aiReact);
        ls.p2X = Math.max(0.16, Math.min(0.84, ls.p2X));
        const desiredAngle = Math.max(-0.55, Math.min(0.55, (ls.p2X - targetNodeX) * 0.95));
        ls.p2Angle += (desiredAngle - ls.p2Angle) * Math.min(1, dt * 4.5);
      }

      const aspect = view.w / view.h;
      const p1Half = 0.145 * prog.paddleScale * (ls.p1Scale || 1);
      const p2Half = 0.145 * prog.paddleScale * (ls.p2Scale || 1);
      const p1Cx = ls.p1X * aspect, p1Cy = 0.15;
      const p1Dx = Math.cos(ls.p1Angle) * p1Half * aspect, p1Dy = Math.sin(ls.p1Angle) * p1Half * aspect;
      const p2Cx = ls.p2X * aspect, p2Cy = 0.875;
      const p2Dx = Math.cos(ls.p2Angle) * p2Half * aspect, p2Dy = Math.sin(ls.p2Angle) * p2Half * aspect;

      const segments = [];
      let rx = 0.5 * aspect, ry = 0.51;
      let rdx = Math.cos(ls.emitterAngle), rdy = Math.sin(ls.emitterAngle);
      const nodeXs = [0.24, 0.5, 0.76];
      const chargeRate = (0.72 + prog.level * 0.35) * (ls.overchargeT > 0 ? 1.8 : 1.0) * dt;
      let hittingNode = false;

      for (let bounce = 0; bounce < 7; bounce++) {
        let best = null, hitTag = null;
        const checks = [
          ['wall', raySegmentIntersect(rx, ry, rdx, rdy, 0.04 * aspect, 0, 0.04 * aspect, 1)],
          ['wall', raySegmentIntersect(rx, ry, rdx, rdy, 0.96 * aspect, 0, 0.96 * aspect, 1)],
          ['topGoal', raySegmentIntersect(rx, ry, rdx, rdy, 0, 0.09, aspect, 0.09)],
          ['botGoal', raySegmentIntersect(rx, ry, rdx, rdy, 0, 0.94, aspect, 0.94)],
          ['m1', raySegmentIntersect(rx, ry, rdx, rdy, p1Cx - p1Dx, p1Cy - p1Dy, p1Cx + p1Dx, p1Cy + p1Dy)],
          ['m2', raySegmentIntersect(rx, ry, rdx, rdy, p2Cx - p2Dx, p2Cy - p2Dy, p2Cx + p2Dx, p2Cy + p2Dy)]
        ];
        ls.pillars.forEach((pl) => checks.push(['pillar', rayCircleIntersect(rx, ry, rdx, rdy, pl.x * aspect, pl.y, pl.r)]));
        for (const [tag, res] of checks) {
          if (res && (!best || res.t < best.t)) { best = res; hitTag = tag; }
        }
        if (!best) break;

        // Check if this beam segment slices through an optic upgrade orb
        for (let pi = ls.pickups.length - 1; pi >= 0; pi--) {
          const pk = ls.pickups[pi];
          const hitOrb = rayCircleIntersect(rx, ry, rdx, rdy, pk.x * aspect, pk.y, 0.045);
          if (hitOrb && hitOrb.t < best.t) {
            const owner = ls.lastReflector ?? 0;
            const name = st.roster[owner]?.name || `P${owner + 1}`;
            if (pk.kind === 'wide') {
              if (owner === 0) { ls.p1WideT = 8.5; ls.p1ShrinkT = 0; }
              else { ls.p2WideT = 8.5; ls.p2ShrinkT = 0; }
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${name}: WIDE MIRROR!`, owner, 1.0);
            } else if (pk.kind === 'shrink') {
              if (owner === 0) { ls.p2ShrinkT = 7.5; ls.p2WideT = 0; }
              else { ls.p1ShrinkT = 7.5; ls.p1WideT = 0; }
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(pk.x, pk.y, 'RIVAL SHORT MIRROR!', owner, 1.0);
            } else if (pk.kind === 'overcharge') {
              ls.overchargeT = 5.5;
              global.WhyntAudio.powerSmash();
              spawnPopup(pk.x, pk.y, '2× BEAM BURN!', 3, 1.05);
            }
            emitGlassImpact(pk.x, pk.y, owner, 14, false);
            ls.pickups.splice(pi, 1);
          }
        }

        segments.push({ x1: rx / aspect, y1: ry, x2: best.x / aspect, y2: best.y });

        if (hitTag === 'topGoal') {
          const hitNormX = best.x / aspect;
          nodeXs.forEach((nx, idx) => {
            if (ls.p1Nodes[idx] > 0 && Math.abs(hitNormX - nx) < 0.085) {
              ls.p1Nodes[idx] = Math.max(0, ls.p1Nodes[idx] - chargeRate);
              hittingNode = true;
              if (ls.p1Nodes[idx] <= 0) { global.WhyntAudio.crystalShatter(); triggerTactile(9, 0.04, 24); emitGlassImpact(nx, 0.09, 1, 18, true); }
            }
          });
          break;
        } else if (hitTag === 'botGoal') {
          const hitNormX = best.x / aspect;
          nodeXs.forEach((nx, idx) => {
            if (ls.p2Nodes[idx] > 0 && Math.abs(hitNormX - nx) < 0.085) {
              ls.p2Nodes[idx] = Math.max(0, ls.p2Nodes[idx] - chargeRate);
              hittingNode = true;
              if (ls.p2Nodes[idx] <= 0) { global.WhyntAudio.crystalShatter(); triggerTactile(9, 0.04, 24); emitGlassImpact(nx, 0.94, 0, 18, true); }
            }
          });
          break;
        } else {
          if (hitTag === 'm1') { ls.lastReflector = 0; registerRallyHit(); ls.emitterAngle += 0.04 * dt; }
          else if (hitTag === 'm2') { ls.lastReflector = 1; registerRallyHit(); ls.emitterAngle -= 0.04 * dt; }
          const dot = rdx * best.nx + rdy * best.ny;
          rdx -= 2 * dot * best.nx; rdy -= 2 * dot * best.ny;
          const nLen = Math.hypot(rdx, rdy) || 1;
          rdx /= nLen; rdy /= nLen;
          rx = best.x + rdx * 0.003; ry = best.y + rdy * 0.003;
        }
      }

      ls.beamSegments = segments;
      ls.humCooldown = Math.max(0, ls.humCooldown - dt);
      if (hittingNode && ls.humCooldown <= 0) { global.WhyntAudio.laserHum(); ls.humCooldown = 0.14; }

      if (!ls.p1Nodes.some((hp) => hp > 0)) { awardPoint(1); if (!st.matchOver) resetLaser(); }
      else if (!ls.p2Nodes.some((hp) => hp > 0)) { awardPoint(0); if (!st.matchOver) resetLaser(); }
    }

    /* --- 5. LIQUID BOCCE (2P–4P Simultaneous!) --- */
    function stepBocce(dt) {
      const bc = st.bocce;
      const prog = getProgression();
      for (let i = 0; i < 4; i++) if (bc.cooldowns[i] > 0) bc.cooldowns[i] = Math.max(0, bc.cooldowns[i] - dt);

      bc.jack.x += bc.jack.vx * dt * prog.speedScale;
      bc.jack.y += bc.jack.vy * dt * prog.speedScale;
      if (bc.jack.x < 0.28 || bc.jack.x > 0.72) bc.jack.vx = -bc.jack.vx;
      if (bc.jack.y < 0.43 || bc.jack.y > 0.6) bc.jack.vy = -bc.jack.vy;

      if (st.aiEnabled) {
        bc.aiTimer -= dt;
        if (bc.aiTimer <= 0) {
          quickLaunchBocce(1);
          bc.aiTimer = Math.max(0.95, 1.85 - prog.level * 0.65);
        }
      }

      const aspect = view.w / view.h;
      const stoneR = 0.042;
      bc.stones.forEach((s) => {
        updateSpring(s.spring, dt);
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.vx *= Math.pow(0.962, dt * 60);
        s.vy *= Math.pow(0.962, dt * 60);
        if (s.x < 0.07) { s.x = 0.07; s.vx = Math.abs(s.vx) * 0.8; global.WhyntAudio.glassClink(0.6); }
        if (s.x > 0.93) { s.x = 0.93; s.vx = -Math.abs(s.vx) * 0.8; global.WhyntAudio.glassClink(0.6); }
        if (s.y < 0.1)  { s.y = 0.1;  s.vy = Math.abs(s.vy) * 0.8; global.WhyntAudio.glassClink(0.6); }
        if (s.y > 0.93) { s.y = 0.93; s.vy = -Math.abs(s.vy) * 0.8; global.WhyntAudio.glassClink(0.6); }
      });

      for (let i = 0; i < bc.stones.length; i++) {
        for (let j = i + 1; j < bc.stones.length; j++) {
          const a = bc.stones[i], b = bc.stones[j];
          const dx = (b.x - a.x) * aspect, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < stoneR * 2 && dist > 0.0001) {
            const nx = dx / dist, ny = dy / dist;
            const ov = (stoneR * 2 - dist) * 0.5;
            a.x -= (nx * ov) / aspect; a.y -= ny * ov;
            b.x += (nx * ov) / aspect; b.y += ny * ov;
            const rvx = (b.vx - a.vx) * aspect, rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const imp = -1.85 * vn * 0.5;
              a.vx -= (imp * nx) / aspect; a.vy -= imp * ny;
              b.vx += (imp * nx) / aspect; b.vy += imp * ny;
              registerRallyHit();
              impulseSpring(a.spring, -2, 2); impulseSpring(b.spring, -2, 2);
              global.WhyntAudio.glassClink(Math.min(1.6, Math.abs(vn) * 1.6));
              emitGlassImpact((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, a.slot, 10, false);
            }
          }
        }
      }

      bc.lockTimer -= dt;
      if (bc.lockTimer <= 0) {
        let bestDist = Infinity, winner = -1;
        bc.stones.forEach((s) => {
          const d = Math.hypot((s.x - bc.jack.x) * aspect, s.y - bc.jack.y);
          if (d < bestDist) { bestDist = d; winner = s.slot; }
        });
        if (winner < 0) winner = Math.floor(Math.random() * bc.count);
        triggerTactile(9, 0.04, 24);
        emitGlassImpact(bc.jack.x, bc.jack.y, winner, 22, true);
        awardPoint(winner, `${st.roster[winner].name} CLOSEST!`);
        if (!st.matchOver) resetBocce();
      }
    }

    /* --- 6. PORTAL RICOCHET (With Mid-Game Wall Length & Turbo Upgrades!) --- */
    function stepPortal(dt) {
      const pt = st.portal;
      const prog = getProgression();
      updateSpring(pt.orb.spring, dt);
      if (pt.p1LongT > 0) pt.p1LongT = Math.max(0, pt.p1LongT - dt);
      if (pt.p1ShortT > 0) pt.p1ShortT = Math.max(0, pt.p1ShortT - dt);
      if (pt.p2LongT > 0) pt.p2LongT = Math.max(0, pt.p2LongT - dt);
      if (pt.p2ShortT > 0) pt.p2ShortT = Math.max(0, pt.p2ShortT - dt);
      pt.p1LenScale = pt.p1LongT > 0 ? 1.48 : (pt.p1ShortT > 0 ? 0.64 : 1.0);
      pt.p2LenScale = pt.p2LongT > 0 ? 1.48 : (pt.p2ShortT > 0 ? 0.64 : 1.0);

      for (let i = pt.walls.length - 1; i >= 0; i--) {
        pt.walls[i].life -= dt;
        if (pt.walls[i].life <= 0) pt.walls.splice(i, 1);
      }
      pt.portals.forEach((p) => { if (p.pulse > 0) p.pulse = Math.max(0, p.pulse - dt * 2.5); });
      if (pt.servePause > 0) { pt.servePause -= dt; return; }

      pt.pickupTimer = (pt.pickupTimer ?? 3.8) - dt;
      if (pt.pickupTimer <= 0 && pt.pickups.length < 2) {
        const pool = ['long', 'short', 'turbo'];
        pt.pickups.push({
          x: 0.28 + Math.random() * 0.44,
          y: 0.34 + Math.random() * 0.34,
          kind: pool[Math.floor(Math.random() * pool.length)],
          life: 11.0
        });
        pt.pickupTimer = 4.8 + Math.random() * 2.2;
      }
      for (let i = pt.pickups.length - 1; i >= 0; i--) {
        pt.pickups[i].life -= dt;
        if (pt.pickups[i].life <= 0) pt.pickups.splice(i, 1);
      }

      const orb = pt.orb;
      if (orb.warpCooldown > 0) orb.warpCooldown = Math.max(0, orb.warpCooldown - dt);

      if (st.aiEnabled) {
        pt.aiTimer -= dt;
        if (orb.vy > 0 && orb.y > 0.56 && pt.aiTimer <= 0) {
          const wx = Math.max(0.22, Math.min(0.78, orb.x + orb.vx * 0.16));
          const wy = Math.min(0.84, orb.y + 0.09);
          const tilt = (0.5 - wx) * 0.25;
          commitPortalWall(1, { x1: wx - 0.12, y1: wy - tilt, x2: wx + 0.12, y2: wy + tilt });
          pt.aiTimer = Math.max(0.45, 0.95 - prog.level * 0.4);
        }
      }

      orb.trail.push({ x: orb.x, y: orb.y, charged: Math.hypot(orb.vx, orb.vy) > 0.85, slot: Math.max(0, orb.lastTouch) });
      if (orb.trail.length > 13) orb.trail.shift();

      const subSteps = 4;
      const subDt = dt / subSteps;
      const aspect = view.w / view.h;

      for (let s = 0; s < subSteps; s++) {
        if (Math.abs(orb.vy) < 0.34) orb.vy = (orb.vy >= 0 ? 1 : -1) * 0.34;
        orb.x += orb.vx * subDt; orb.y += orb.vy * subDt;
        if (orb.x < 0.06) { orb.x = 0.06; orb.vx = Math.abs(orb.vx); global.WhyntAudio.glassClink(0.75); }
        if (orb.x > 0.94) { orb.x = 0.94; orb.vx = -Math.abs(orb.vx); global.WhyntAudio.glassClink(0.75); }

        for (let pi = pt.pickups.length - 1; pi >= 0; pi--) {
          const pk = pt.pickups[pi];
          if (Math.hypot((orb.x - pk.x) * aspect, orb.y - pk.y) < 0.07) {
            const owner = orb.lastTouch >= 0 ? orb.lastTouch : (orb.vy > 0 ? 0 : 1);
            const name = st.roster[owner]?.name || `P${owner + 1}`;
            if (pk.kind === 'long') {
              if (owner === 0) { pt.p1LongT = 9.0; pt.p1ShortT = 0; }
              else { pt.p2LongT = 9.0; pt.p2ShortT = 0; }
              global.WhyntAudio.powerUpGood();
              spawnPopup(pk.x, pk.y, `${name}: LONG WALLS!`, owner, 1.0);
            } else if (pk.kind === 'short') {
              if (owner === 0) { pt.p2ShortT = 7.5; pt.p2LongT = 0; }
              else { pt.p1ShortT = 7.5; pt.p1LongT = 0; }
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(pk.x, pk.y, 'RIVAL SHORT WALLS!', owner, 1.0);
            } else if (pk.kind === 'turbo') {
              orb.vx = Math.max(-1.4, Math.min(1.4, orb.vx * 1.25));
              orb.vy = Math.max(-1.55, Math.min(1.55, orb.vy * 1.25));
              global.WhyntAudio.powerSmash();
              spawnPopup(pk.x, pk.y, 'HYPER ORB!', 3, 1.05);
            }
            emitGlassImpact(pk.x, pk.y, owner, 14, false);
            pt.pickups.splice(pi, 1);
          }
        }

        for (let wi = pt.walls.length - 1; wi >= 0; wi--) {
          const w = pt.walls[wi];
          const ax = w.x1 * aspect, ay = w.y1, bx = w.x2 * aspect, by = w.y2;
          const px = orb.x * aspect, py = orb.y;
          const abx = bx - ax, aby = by - ay;
          const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1)));
          const cx = ax + abx * t, cy = ay + aby * t;
          if (Math.hypot(px - cx, py - cy) < 0.026) {
            let nx = -(by - ay), ny = bx - ax;
            const nLen = Math.hypot(nx, ny) || 1; nx /= nLen; ny /= nLen;
            const vxA = orb.vx * aspect, vyA = orb.vy;
            if (vxA * nx + vyA * ny > 0) { nx = -nx; ny = -ny; }
            const dot = vxA * nx + vyA * ny;
            orb.vx = ((vxA - 2 * dot * nx) * 1.12) / aspect;
            orb.vy = (vyA - 2 * dot * ny) * 1.12;
            orb.x = (cx + nx * 0.03) / aspect; orb.y = cy + ny * 0.03;
            orb.lastTouch = w.slot;
            registerRallyHit(); impulseSpring(orb.spring, 2.5, -2.5);
            global.WhyntAudio.glassClink(1.4); emitGlassImpact(orb.x, orb.y, w.slot, 12, false);
            pt.walls.splice(wi, 1);
            break;
          }
        }

        if (orb.warpCooldown <= 0) {
          for (let pi = 0; pi < pt.portals.length; pi++) {
            const pIn = pt.portals[pi], pOut = pt.portals[(pi + 1) % pt.portals.length];
            if (Math.hypot((orb.x - pIn.x) * aspect, orb.y - pIn.y) < 0.055) {
              orb.x = pOut.x; orb.y = pOut.y; orb.warpCooldown = 0.48;
              pIn.pulse = 1.0; pOut.pulse = 1.0;
              global.WhyntAudio.portalWarp();
              emitGlassImpact(pIn.x, pIn.y, pIn.slot, 10, false);
              emitGlassImpact(pOut.x, pOut.y, pOut.slot, 12, false);
              spawnPopup(pOut.x, pOut.y - 0.04, 'WARP!', pOut.slot, 0.9);
              break;
            }
          }
        }

        if (orb.y < 0.07) {
          triggerTactile(10, 0.045, 26); emitGlassImpact(orb.x, 0.08, 1, 22, true);
          awardPoint(1); if (!st.matchOver) resetPortal(-1); return;
        } else if (orb.y > 0.955) {
          triggerTactile(10, 0.045, 26); emitGlassImpact(orb.x, 0.94, 0, 22, true);
          awardPoint(0); if (!st.matchOver) resetPortal(1); return;
        }
      }
      // Drifting warp portals keep trajectories constantly evolving
      pt.portals.forEach((p, idx) => {
        p.y = (idx === 0 ? 0.43 : 0.57) + Math.sin(st.time * (1.2 + prog.level * 0.6) + idx * Math.PI) * 0.08;
      });
    }

    /* --- 7. ORBIT CHASE (2P–4P Simultaneous + Gravity Flip + Track Upgrades!) --- */
    function stepOrbit(dt) {
      const ob = st.orbit;
      const prog = getProgression();
      if (ob.hitCooldown > 0) ob.hitCooldown = Math.max(0, ob.hitCooldown - dt);
      if (ob.dir === undefined) { ob.dir = 1; ob.flipTimer = 6.0; }

      ob.flipTimer -= dt;
      if (ob.flipTimer <= 0) {
        ob.dir = -ob.dir;
        ob.flipTimer = Math.max(4.0, 6.5 - prog.level * 1.5);
        global.WhyntAudio.portalWarp();
        emitGlassImpact(0.5, 0.53, 3, 18, false);
        if (hooks.onDrama) hooks.onDrama('Gravity Flip • Orbit Reversed!');
        spawnPopup(0.5, 0.53, 'GRAVITY FLIP!', 3, 1.15);
      }

      ob.pickupTimer = (ob.pickupTimer ?? 3.6) - dt;
      if (ob.pickupTimer <= 0 && ob.pickups.length < 2) {
        const pool = ['turbo', 'heal', 'slowFoe'];
        ob.pickups.push({
          angle: Math.random() * Math.PI * 2,
          outer: Math.random() < 0.5,
          kind: pool[Math.floor(Math.random() * pool.length)],
          life: 10.0
        });
        ob.pickupTimer = 4.6 + Math.random() * 2.0;
      }
      for (let i = ob.pickups.length - 1; i >= 0; i--) {
        ob.pickups[i].life -= dt;
        if (ob.pickups[i].life <= 0) ob.pickups.splice(i, 1);
      }

      if (st.aiEnabled && ob.sats[1] && ob.sats[1].alive) {
        ob.aiTimer -= dt;
        if (ob.aiTimer <= 0) {
          ob.sats[1].outer = !ob.sats[1].outer;
          ob.sats[1].hold = Math.random() < 0.65;
          global.WhyntAudio.orbitShift(ob.sats[1].outer);
          ob.aiTimer = Math.max(0.24, 0.7 - prog.level * 0.35);
        }
      }

      const baseAngVel = 2.05 * prog.speedScale * ob.dir;
      const rBase = Math.min(view.w, view.h) * 0.25;
      const centerY = view.h * 0.53;

      ob.sats.forEach((sat) => {
        if (!sat.alive) return;
        updateSpring(sat.spring, dt);
        if (sat.turboT > 0) sat.turboT = Math.max(0, sat.turboT - dt);
        if (sat.slowT > 0) sat.slowT = Math.max(0, sat.slowT - dt);
        const speedMod = sat.turboT > 0 ? 1.38 : (sat.slowT > 0 ? 0.72 : 1.0);
        const mult = (sat.outer ? 0.84 : 1.16) * (sat.hold ? 1.36 : 1.0) * speedMod;
        sat.angle += baseAngVel * mult * dt;
        const rMult = sat.outer ? 1.32 : 0.76;
        const px = view.w * 0.5 + Math.cos(sat.angle) * rBase * rMult;
        const py = centerY + Math.sin(sat.angle) * rBase * rMult;
        const sx = px / view.w;
        const sy = py / view.h;
        sat.trail.push({ x: sx, y: sy, charged: sat.hold || sat.turboT > 0, slot: sat.slot });
        if (sat.trail.length > 13) sat.trail.shift();

        // Collect orbit track upgrades
        for (let pi = ob.pickups.length - 1; pi >= 0; pi--) {
          const pk = ob.pickups[pi];
          const pR = pk.outer ? 1.32 : 0.76;
          const pkx = view.w * 0.5 + Math.cos(pk.angle) * rBase * pR;
          const pky = centerY + Math.sin(pk.angle) * rBase * pR;
          if (Math.hypot(px - pkx, py - pky) < 28) {
            const name = st.roster[sat.slot]?.name || `P${sat.slot + 1}`;
            if (pk.kind === 'turbo') {
              sat.turboT = 5.5; sat.slowT = 0;
              global.WhyntAudio.powerUpGood();
              spawnPopup(sx, sy, `${name}: TURBO!`, sat.slot, 1.0);
            } else if (pk.kind === 'heal') {
              const missingIdx = sat.pearls.indexOf(false);
              if (missingIdx >= 0) {
                sat.pearls[missingIdx] = true;
                spawnPopup(sx, sy, `${name}: +1 PEARL!`, sat.slot, 1.0);
              } else {
                sat.turboT = 4.5;
                spawnPopup(sx, sy, `${name}: OVERBOOST!`, sat.slot, 1.0);
              }
              global.WhyntAudio.powerUpGood();
            } else if (pk.kind === 'slowFoe') {
              ob.sats.forEach((other) => {
                if (other.alive && other.slot !== sat.slot) { other.slowT = 4.8; other.turboT = 0; }
              });
              global.WhyntAudio.powerUpDebuff();
              spawnPopup(sx, sy, 'RIVALS SLOWED!', sat.slot, 1.0);
            }
            emitGlassImpact(sx, sy, sat.slot, 14, false);
            ob.pickups.splice(pi, 1);
          }
        }
      });

      if (ob.hitCooldown <= 0) {
        for (const attacker of ob.sats) {
          if (!attacker.alive) continue;
          const aR = attacker.outer ? 1.32 : 0.76;
          const ax = view.w * 0.5 + Math.cos(attacker.angle) * rBase * aR;
          const ay = centerY + Math.sin(attacker.angle) * rBase * aR;

          for (const target of ob.sats) {
            if (!target.alive || target.slot === attacker.slot) continue;
            const tR = target.outer ? 1.32 : 0.76;
            for (let i = 0; i < 3; i++) {
              if (!target.pearls[i]) continue;
              const tAng = target.angle - ob.dir * (i + 1) * 0.28;
              const tx = view.w * 0.5 + Math.cos(tAng) * rBase * tR;
              const ty = centerY + Math.sin(tAng) * rBase * tR;
              if (Math.hypot(ax - tx, ay - ty) < 25) {
                target.pearls[i] = false;
                ob.hitCooldown = 0.5;
                registerRallyHit();
                global.WhyntAudio.crystalShatter();
                triggerTactile(9, 0.04, 24);
                emitGlassImpact(tx / view.w, ty / view.h, attacker.slot, 16, true);
                if (!target.pearls.some(Boolean)) {
                  target.alive = false;
                  spawnPopup(tx / view.w, ty / view.h, `${st.roster[target.slot].name} OUT!`, attacker.slot, 1.1);
                }
                break;
              }
            }
            if (ob.hitCooldown > 0) break;
          }
          if (ob.hitCooldown > 0) break;
        }
      }

      const aliveSats = ob.sats.filter((s) => s.alive);
      if (aliveSats.length <= 1) {
        const winnerSlot = aliveSats.length === 1 ? aliveSats[0].slot : 0;
        awardPoint(winnerSlot, `${st.roster[winnerSlot].name} SURVIVES!`);
        if (!st.matchOver) resetOrbit();
      }
    }

    /* --- 8. QUICK DRAW (2P–4P Reflex Standoff + Double Fakeouts!) --- */
    function stepQuickDraw(dt) {
      const qd = st.quickdraw;
      if (qd.fakeoutFlash > 0) qd.fakeoutFlash = Math.max(0, qd.fakeoutFlash - dt * 2.6);
      if (qd.fakeoutCount === undefined) qd.fakeoutCount = 0;

      if (qd.phase === 'wait') {
        qd.waitTimer -= dt;
        // Up to 2 deceptive red fakeout pulses before STRIKE!
        if (qd.fakeoutCount < 2 && qd.fakeoutFlash <= 0 && qd.waitTimer > 0.45 && qd.waitTimer < 1.9 && Math.random() < 0.025) {
          qd.fakeoutCount++;
          qd.fakeoutFlash = 1.0;
          global.WhyntAudio.glassClink(0.62);
        }
        if (qd.waitTimer <= 0) {
          qd.phase = 'go';
          qd.goTimestamp = performance.now();
          qd.aiElapsed = 0;
          qd.aiDelay = Math.max(0.155, 0.36 - getProgression().level * 0.17 + Math.random() * 0.09);
          global.WhyntAudio.countdownTick(true);
          emitGlassImpact(0.5, 0.52, 3, 20, false);
        }
      } else if (qd.phase === 'go') {
        if (st.aiEnabled && !qd.lockedOut[1]) {
          qd.aiElapsed += dt;
          if (qd.aiElapsed >= qd.aiDelay) {
            handleQuickDrawTap(1);
          }
        }
      } else if (qd.phase === 'resolved') {
        qd.resolveTimer -= dt;
        if (qd.resolveTimer <= 0 && !st.matchOver) {
          resetQuickDraw();
        }
      }
    }

    /* --- 9. TUG OF TAP / KING OF THE CORE (15s + Clutch Surge!) --- */
    function stepTug(dt) {
      const tg = st.tug;
      const prog = getProgression();
      const clutchMult = st.roundTimer <= 5 ? 1.55 : 1.0;
      tg.clutchMult = clutchMult;
      updateSpring(tg.core.spring, dt);
      for (let i = 0; i < 4; i++) if (tg.pulses[i] > 0) tg.pulses[i] = Math.max(0, tg.pulses[i] - dt * 3.8);

      if (tg.goldenActive > 0) {
        tg.goldenActive = Math.max(0, tg.goldenActive - dt);
      } else {
        tg.goldenTimer -= dt;
        if (tg.goldenTimer <= 0) {
          tg.goldenActive = 1.15;
          tg.goldenTimer = 2.6 + Math.random() * 2.2;
          global.WhyntAudio.stageEscalate();
        }
      }

      if (st.aiEnabled) {
        tg.aiTimer -= dt;
        if (tg.aiTimer <= 0) {
          handleTugTap(1);
          const rate = Math.max(0.11, 0.28 - prog.level * 0.12);
          tg.aiTimer = rate + Math.random() * 0.08;
        }
      }

      const c = tg.core;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= Math.pow(0.92, dt * 60);
      c.vy *= Math.pow(0.92, dt * 60);

      // Gentle pull back to center only when untouched
      c.x = Math.max(0.1, Math.min(0.9, c.x));
      c.y = Math.max(0.12, Math.min(0.9, c.y));

      const aspect = view.w / view.h;
      for (let i = 0; i < tg.count; i++) {
        const anc = tg.anchors[i];
        const dist = Math.hypot((c.x - anc.x) * aspect, c.y - anc.y);
        if (dist < 0.095) {
          triggerTactile(11, 0.045, 28);
          emitGlassImpact(anc.x, anc.y, i, 26, true);
          awardPoint(i, `${st.roster[i].name} CAPTURED CORE!`);
          if (!st.matchOver) resetTug();
          return;
        }
      }
    }

    /* =================================================================
     * MULTI-PASS DARK LIQUID GLASS RENDERER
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

    function drawObsidianField(w, h) {
      const prog = getProgression();
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#07090F');
      bg.addColorStop(0.5, '#101524');
      bg.addColorStop(1, '#07090F');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const boost = 1 + prog.level * 0.35 + st.causticEnergy * 0.25;
      const c1x = w * (0.26 + Math.sin(st.time * 0.35) * 0.12);
      const c1y = h * (0.28 + Math.cos(st.time * 0.28) * 0.08);
      const g1 = ctx.createRadialGradient(c1x, c1y, 10, c1x, c1y, Math.min(w, h) * 0.55);
      g1.addColorStop(0, `rgba(255, 106, 43, ${0.075 * boost})`);
      g1.addColorStop(1, 'rgba(255, 106, 43, 0)');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);

      const c2x = w * (0.74 + Math.cos(st.time * 0.32) * 0.12);
      const c2y = h * (0.72 + Math.sin(st.time * 0.26) * 0.08);
      const g2 = ctx.createRadialGradient(c2x, c2y, 10, c2x, c2y, Math.min(w, h) * 0.55);
      g2.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
      g2.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);

      if (st.causticPulsePos.strength > 0) {
        const ix = st.causticPulsePos.x * w;
        const iy = st.causticPulsePos.y * h;
        const ir = Math.min(w, h) * 0.3 * (1.25 - st.causticPulsePos.strength * 0.25);
        const rgb = SLOT_RGB[st.causticPulsePos.slot % 4];
        const ig = ctx.createRadialGradient(ix, iy, 4, ix, iy, ir);
        ig.addColorStop(0, `rgba(${rgb}, ${0.26 * st.causticPulsePos.strength})`);
        ig.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = ig; ctx.fillRect(0, 0, w, h);
      }

      roundRectPath(12, 12, w - 24, h - 24, 28);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.stroke();
    }

    function drawGlassCapsule(cx, cy, pw, ph, slot = 0, spring = null, vx = 0) {
      const sx = spring ? spring.sx : 1, sy = spring ? spring.sy : 1;
      const w = pw * sx, h = ph * sy;
      const x = cx - w * 0.5, y = cy - h * 0.5;
      const rad = Math.min(h * 0.5, w * 0.5);
      const rgb = SLOT_RGB[slot % 4];

      ctx.save();
      roundRectPath(x, y, w, h, rad);
      const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
      bodyGrad.addColorStop(0, `rgba(${rgb}, 0.85)`);
      bodyGrad.addColorStop(0.5, `rgba(${rgb}, 0.44)`);
      bodyGrad.addColorStop(1, `rgba(${rgb}, 0.78)`);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      const shift = Math.max(-w * 0.25, Math.min(w * 0.25, vx * 14));
      const sheen = ctx.createLinearGradient(cx - w * 0.35 + shift, y, cx + w * 0.35 + shift, y + h);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.47, 'rgba(255,255,255,0.48)');
      sheen.addColorStop(0.54, 'rgba(255,255,255,0.08)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, w, h);
      ctx.restore();

      roundRectPath(x, y, w, h, rad);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = `rgba(255, 255, 255, 0.8)`;
      ctx.stroke();
      ctx.restore();
    }

    function drawGlassOrb(cx, cy, r, slot = 0, spring = null, trail = null, goldAccent = false) {
      if (trail && trail.length > 1) {
        trail.forEach((pt, i) => {
          const frac = (i + 1) / trail.length;
          const trRgb = SLOT_RGB[(pt.slot || 0) % 4];
          ctx.beginPath();
          ctx.arc(pt.x * view.w, pt.y * view.h, r * (pt.charged ? 0.96 : 0.75) * frac, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${trRgb}, ${frac * (pt.charged ? 0.38 : 0.22)})`;
          ctx.fill();
        });
      }

      const sx = spring ? spring.sx : 1, sy = spring ? spring.sy : 1;
      const color = SLOT_COLORS[slot % 4];

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
      if (goldAccent) {
        grad.addColorStop(0, '#FFFDF5');
        grad.addColorStop(0.55, '#FBBF24');
        grad.addColorStop(1, '#D97706');
      } else {
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.45, color);
        grad.addColorStop(1, '#0D1322');
      }
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.32, r * 0.26, r * 0.13, -Math.PI * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
      ctx.restore();
    }

    const UPGRADE_META = {
      wide:       { label: 'WIDE',   color: '#34D399', rgb: '52, 211, 153' },
      shrink:     { label: 'SHRK',   color: '#FB7185', rgb: '251, 113, 133' },
      shield:     { label: 'SHLD',   color: '#38BDF8', rgb: '56, 189, 248' },
      turbo:      { label: 'FAST',   color: '#FBBF24', rgb: '251, 191, 36' },
      big:        { label: 'BIG+',   color: '#34D399', rgb: '52, 211, 153' },
      mini:       { label: 'MINI',   color: '#FB7185', rgb: '251, 113, 133' },
      narrow:     { label: 'GATE-',  color: '#34D399', rgb: '52, 211, 153' },
      widenFoe:   { label: 'GATE+',  color: '#FB7185', rgb: '251, 113, 133' },
      multi:      { label: 'SPLIT',  color: '#38BDF8', rgb: '56, 189, 248' },
      pierce:     { label: 'PIERCE', color: '#FBBF24', rgb: '251, 191, 36' },
      overcharge: { label: '2X',     color: '#FBBF24', rgb: '251, 191, 36' },
      long:       { label: 'LONG',   color: '#34D399', rgb: '52, 211, 153' },
      short:      { label: 'SHRT',   color: '#FB7185', rgb: '251, 113, 133' },
      heal:       { label: '+1',     color: '#34D399', rgb: '52, 211, 153' },
      slowFoe:    { label: 'SLOW',   color: '#FB7185', rgb: '251, 113, 133' }
    };

    function drawUpgradeOrb(cx, cy, kind, compact = false) {
      const m = UPGRADE_META[kind] || UPGRADE_META.wide;
      const pulse = 1 + Math.sin(st.time * 7.5 + cx * 0.03) * 0.09;
      const r = (compact ? 14 : 18) * pulse;
      ctx.save();
      ctx.translate(cx, cy);

      // Soft outer halo
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.9);
      halo.addColorStop(0, `rgba(${m.rgb}, 0.42)`);
      halo.addColorStop(1, `rgba(${m.rgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2); ctx.fill();

      // Liquid-glass diamond capsule
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = `rgba(11, 15, 24, 0.88)`;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = m.color;
      ctx.stroke();

      // Crisp monospace tag
      ctx.fillStyle = '#F8FAFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${compact ? 8 : 9}px "JetBrains Mono", monospace`;
      ctx.fillText(m.label, 0, 0.5);
      ctx.restore();
    }

    function drawZoneHints(w, h) {
      if (st.hintAlpha <= 0.02) return;
      const count = getPlayerCount();
      const isSlider = ['pong', 'hockey', 'prism', 'laser', 'portal'].includes(st.gameId);
      const keys = isSlider ? ['[A/D]', '[←/→]', '[I/K]', '[8/5]'] : ['[Q/W]', '[P/↑]', '[Z/I]', '[M/8]'];
      const positions = count === 2
        ? [{ x: 0.5, y: 0.24 }, { x: 0.5, y: 0.78 }]
        : count === 3
          ? [{ x: 0.5, y: 0.24 }, { x: 0.25, y: 0.78 }, { x: 0.75, y: 0.78 }]
          : [{ x: 0.25, y: 0.24 }, { x: 0.75, y: 0.24 }, { x: 0.25, y: 0.78 }, { x: 0.75, y: 0.78 }];

      ctx.save();
      ctx.globalAlpha = st.hintAlpha * 0.75;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 11px -apple-system, BlinkMacSystemFont, sans-serif';
      for (let i = 0; i < count; i++) {
        const p = st.roster[i];
        const pos = positions[i];
        if (!p || !pos) continue;
        ctx.fillStyle = SLOT_COLORS[i];
        ctx.fillText(`${p.name} • ${p.isAi ? 'WHYNT AI' : keys[i]}`, pos.x * w, pos.y * h);
      }
      ctx.restore();
    }

    function render() {
      const w = view.w, h = view.h;
      const cx = w * 0.5, cy = h * 0.52;
      const prog = getProgression();

      ctx.save();
      ctx.scale(view.dpr, view.dpr);
      ctx.clearRect(0, 0, w, h);

      if (st.shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * st.shakeMag * 2, (Math.random() - 0.5) * st.shakeMag * 2);
      }

      drawObsidianField(w, h);

      if (!st.active) {
        ctx.restore();
        return;
      }

      // Subtle center crease for 2P top-vs-bottom games
      if (getPlayerCount() === 2 && !['orbit', 'quickdraw'].includes(st.gameId)) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(28, cy); ctx.lineTo(w - 28, cy); ctx.stroke();
        ctx.restore();
      }

      const g = st.gameId;
      if (g === 'pong' && st.pong) {
        const pg = st.pong;
        const basePw = w * 0.27 * prog.paddleScale;
        const basePh = h * 0.25 * prog.paddleScale;

        // Goal Shields (1-hit energy barrier)
        ctx.save();
        ctx.lineWidth = 4;
        if (pg.p[0].shield) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.065); ctx.lineTo(w * 0.94, h * 0.065); ctx.stroke();
        }
        if (pg.p[1].shield) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.948); ctx.lineTo(w * 0.94, h * 0.948); ctx.stroke();
        }
        if (pg.quad && pg.p[2].shield) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.08); ctx.lineTo(w * 0.06, h * 0.92); ctx.stroke();
        }
        if (pg.count >= 4 && pg.p[3].shield) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.beginPath(); ctx.moveTo(w * 0.94, h * 0.08); ctx.lineTo(w * 0.94, h * 0.92); ctx.stroke();
        }
        ctx.restore();

        // Floating Mid-Game Upgrade Orbs
        (pg.pickups || []).forEach((pk) => drawUpgradeOrb(pk.x * w, pk.y * h, pk.kind));

        drawGlassCapsule(pg.p[0].pos * w, pg.p[0].depth * h, basePw * (pg.p[0].scale || 1), 15, 0, pg.p[0].spring, pg.p[0].vel);
        drawGlassCapsule(pg.p[1].pos * w, pg.p[1].depth * h, basePw * (pg.p[1].scale || 1), 15, 1, pg.p[1].spring, pg.p[1].vel);
        if (pg.quad) {
          drawGlassCapsule(pg.p[2].depth * w, pg.p[2].pos * h, 15, basePh * (pg.p[2].scale || 1), 2, pg.p[2].spring, 0);
          if (pg.count >= 4) {
            drawGlassCapsule(pg.p[3].depth * w, pg.p[3].pos * h, 15, basePh * (pg.p[3].scale || 1), 3, pg.p[3].spring, 0);
          }
        }
        drawGlassOrb(pg.ball.x * w, pg.ball.y * h, 12, Math.max(0, pg.ball.lastTouch), pg.ball.spring, pg.ball.trail, pg.ball.charged);
      } else if (g === 'hockey' && st.hockey) {
        const hk = st.hockey;
        roundRectPath(w * 0.07, h * 0.085, w * 0.86, h * 0.85, 30);
        ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * 0.11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,106,43,0.3)'; ctx.stroke();

        // Dynamic Goal Gates (can shrink tighter or stretch wider mid-game!)
        const gw1 = w * 0.36 * (hk.p1.goalScale || 1);
        const gw2 = w * 0.36 * (hk.p2.goalScale || 1);
        ctx.fillStyle = (hk.p1.goalScale || 1) < 0.85 ? '#34D399' : ((hk.p1.goalScale || 1) > 1.15 ? '#FB7185' : 'rgba(255,106,43,0.65)');
        roundRectPath(cx - gw1 * 0.5, h * 0.085 - 3, gw1, 6, 3); ctx.fill();
        ctx.fillStyle = (hk.p2.goalScale || 1) < 0.85 ? '#34D399' : ((hk.p2.goalScale || 1) > 1.15 ? '#FB7185' : 'rgba(56,189,248,0.65)');
        roundRectPath(cx - gw2 * 0.5, h * 0.935 - 3, gw2, 6, 3); ctx.fill();

        (hk.pickups || []).forEach((pk) => drawUpgradeOrb(pk.x * w, pk.y * h, pk.kind));

        const mr = Math.min(w, h) * 0.052;
        drawGlassOrb(hk.p1.x * w, hk.p1.y * h, mr * (hk.p1.rScale || 1), 0, hk.p1.spring);
        drawGlassOrb(hk.p2.x * w, hk.p2.y * h, mr * (hk.p2.rScale || 1), 1, hk.p2.spring);
        drawGlassOrb(hk.puck.x * w, hk.puck.y * h, Math.min(w, h) * 0.03, 3, hk.puck.spring, hk.puck.trail, true);
      } else if (g === 'prism' && st.prism) {
        const pr = st.prism;
        [0.26, 0.5, 0.74].forEach((xN, idx) => {
          if (pr.p1Cores[idx]) drawGlassOrb(xN * w, h * 0.095, 10, 0);
          if (pr.p2Cores[idx]) drawGlassOrb(xN * w, h * 0.93, 10, 1);
        });
        pr.blocks.forEach((blk) => {
          if (blk.alive) drawGlassCapsule((blk.x + blk.w * 0.5) * w, (blk.y + blk.h * 0.5) * h, blk.w * w, blk.h * h, blk.slot);
        });
        pr.droplets.forEach((d) => drawUpgradeOrb(d.x * w, d.y * h, d.kind, true));
        drawGlassCapsule(pr.p1X * w, h * 0.14, w * 0.27 * pr.p1WidthScale * prog.paddleScale, 14, 0, pr.p1Spring);
        drawGlassCapsule(pr.p2X * w, h * 0.88, w * 0.27 * pr.p2WidthScale * prog.paddleScale, 14, 1, pr.p2Spring);
        pr.balls.forEach((b) => {
          const isPierce = (b.owner === 0 && pr.p1PierceTimer > 0) || (b.owner === 1 && pr.p2PierceTimer > 0);
          drawGlassOrb(b.x * w, b.y * h, 9.5, b.owner, b.spring, b.trail, isPierce);
        });
      } else if (g === 'laser' && st.laser) {
        const ls = st.laser;
        [0.24, 0.5, 0.76].forEach((nx, idx) => {
          if (ls.p1Nodes[idx] > 0) drawGlassOrb(nx * w, h * 0.095, 9.5 * (0.65 + ls.p1Nodes[idx] * 0.35), 0);
          if (ls.p2Nodes[idx] > 0) drawGlassOrb(nx * w, h * 0.935, 9.5 * (0.65 + ls.p2Nodes[idx] * 0.35), 1);
        });
        ls.pillars.forEach((pl) => drawGlassOrb(pl.x * w, pl.y * h, pl.r * Math.min(w, h), pl.slot));
        (ls.pickups || []).forEach((pk) => drawUpgradeOrb(pk.x * w, pk.y * h, pk.kind));
        if (ls.beamSegments.length > 0) {
          const charged = (ls.overchargeT || 0) > 0;
          ctx.save(); ctx.lineCap = 'round';
          ls.beamSegments.forEach((seg) => {
            ctx.beginPath(); ctx.moveTo(seg.x1 * w, seg.y1 * h); ctx.lineTo(seg.x2 * w, seg.y2 * h);
            ctx.lineWidth = charged ? 14 : 8; ctx.strokeStyle = charged ? 'rgba(251,191,36,0.45)' : 'rgba(255,106,43,0.3)'; ctx.stroke();
            ctx.lineWidth = charged ? 4.0 : 2.4; ctx.strokeStyle = charged ? '#FEF3C7' : '#FFE4D4'; ctx.stroke();
            ctx.beginPath(); ctx.arc(seg.x2 * w, seg.y2 * h, charged ? 6.5 : 4.5, 0, Math.PI * 2);
            ctx.fillStyle = charged ? '#FBBF24' : '#FF6A2B'; ctx.fill();
          });
          ctx.restore();
        }
        drawGlassOrb(cx, h * 0.51, 12, 3, null, null, true);
        const mw1 = w * 0.29 * prog.paddleScale * (ls.p1Scale || 1);
        const mw2 = w * 0.29 * prog.paddleScale * (ls.p2Scale || 1);
        ctx.save(); ctx.translate(ls.p1X * w, h * 0.15); ctx.rotate(ls.p1Angle); drawGlassCapsule(0, 0, mw1, 13, 0, ls.p1Spring); ctx.restore();
        ctx.save(); ctx.translate(ls.p2X * w, h * 0.875); ctx.rotate(ls.p2Angle); drawGlassCapsule(0, 0, mw2, 13, 1, ls.p2Spring); ctx.restore();
      } else if (g === 'bocce' && st.bocce) {
        const bc = st.bocce;
        const jx = bc.jack.x * w, jy = bc.jack.y * h, ringR = Math.min(w, h) * 0.15;
        ctx.save();
        ctx.beginPath(); ctx.arc(jx, jy, ringR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251,191,36,0.06)'; ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(251,191,36,0.3)'; ctx.stroke();
        const frac = Math.max(0, bc.lockTimer / 7.0);
        ctx.beginPath(); ctx.arc(jx, jy, ringR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.lineWidth = 3; ctx.strokeStyle = '#FBBF24'; ctx.stroke();
        ctx.restore();
        drawGlassOrb(jx, jy, 10, 3, null, null, true);
        const sR = 0.042 * Math.min(w, h);
        bc.stones.forEach((s) => drawGlassOrb(s.x * w, s.y * h, sR, s.slot, s.spring));
        bc.drags.forEach((dr, idx) => {
          if (!dr) return;
          ctx.save(); ctx.beginPath(); ctx.moveTo(dr.sx * w, dr.sy * h); ctx.lineTo(dr.cx * w, dr.cy * h);
          ctx.lineWidth = 2.4; ctx.strokeStyle = SLOT_COLORS[idx]; ctx.stroke();
          drawGlassOrb(dr.sx * w, dr.sy * h, sR * 0.85, idx);
          ctx.restore();
        });
      } else if (g === 'portal' && st.portal) {
        const pt = st.portal;
        pt.portals.forEach((p) => {
          const sc = 1 + p.pulse * 0.35;
          ctx.save(); ctx.translate(p.x * w, p.y * h); ctx.scale(sc, sc);
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 27, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${SLOT_RGB[p.slot]}, 0.24)`; ctx.fill();
          ctx.lineWidth = 2.2; ctx.strokeStyle = SLOT_COLORS[p.slot]; ctx.stroke();
          ctx.restore();
        });
        (pt.pickups || []).forEach((pk) => drawUpgradeOrb(pk.x * w, pk.y * h, pk.kind));
        pt.walls.forEach((wl) => {
          const a = Math.min(1, wl.life);
          ctx.save(); ctx.beginPath(); ctx.moveTo(wl.x1 * w, wl.y1 * h); ctx.lineTo(wl.x2 * w, wl.y2 * h);
          ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = `rgba(${SLOT_RGB[wl.slot]}, ${a * 0.72})`; ctx.stroke();
          ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,255,255,${a * 0.9})`; ctx.stroke();
          ctx.restore();
        });
        [pt.p1Drag, pt.p2Drag].forEach((dr, idx) => {
          if (!dr) return;
          ctx.save(); ctx.beginPath(); ctx.moveTo(dr.x1 * w, dr.y1 * h); ctx.lineTo(dr.x2 * w, dr.y2 * h);
          ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = SLOT_COLORS[idx]; ctx.stroke(); ctx.restore();
        });
        drawGlassOrb(pt.orb.x * w, pt.orb.y * h, 11.5, 3, pt.orb.spring, pt.orb.trail, true);
      } else if (g === 'orbit' && st.orbit) {
        const ob = st.orbit;
        const rBase = Math.min(w, h) * 0.25;
        const centerY = h * 0.53;
        [0.76, 1.32].forEach((m) => {
          ctx.beginPath(); ctx.arc(cx, centerY, rBase * m, 0, Math.PI * 2);
          ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.stroke();
        });
        (ob.pickups || []).forEach((pk) => {
          const pR = pk.outer ? 1.32 : 0.76;
          drawUpgradeOrb(cx + Math.cos(pk.angle) * rBase * pR, centerY + Math.sin(pk.angle) * rBase * pR, pk.kind, true);
        });
        drawGlassOrb(cx, centerY, rBase * 0.26, 3, null, null, true);
        ob.sats.forEach((sat) => {
          if (!sat.alive) return;
          const rMult = sat.outer ? 1.32 : 0.76;
          for (let i = 2; i >= 0; i--) {
            if (!sat.pearls[i]) continue;
            const tAng = sat.angle - (ob.dir || 1) * (i + 1) * 0.28;
            drawGlassOrb(cx + Math.cos(tAng) * rBase * rMult, centerY + Math.sin(tAng) * rBase * rMult, 7.5, sat.slot);
          }
          drawGlassOrb(cx + Math.cos(sat.angle) * rBase * rMult, centerY + Math.sin(sat.angle) * rBase * rMult, 13, sat.slot, sat.spring, sat.trail, sat.turboT > 0);
        });
      } else if (g === 'quickdraw' && st.quickdraw) {
        const qd = st.quickdraw;
        // Draw touch quadrant dividers
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.5;
        if (qd.count === 2) {
          ctx.beginPath(); ctx.moveTo(24, cy); ctx.lineTo(w - 24, cy); ctx.stroke();
        } else if (qd.count === 3) {
          ctx.beginPath(); ctx.moveTo(24, h * 0.45); ctx.lineTo(w - 24, h * 0.45); ctx.moveTo(cx, h * 0.45); ctx.lineTo(cx, h - 24); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(24, cy); ctx.lineTo(w - 24, cy); ctx.moveTo(cx, 78); ctx.lineTo(cx, h - 24); ctx.stroke();
        }

        // Player zone labels
        const zPos = qd.count === 2
          ? [{ x: 0.5, y: 0.28 }, { x: 0.5, y: 0.78 }]
          : qd.count === 3
            ? [{ x: 0.5, y: 0.26 }, { x: 0.25, y: 0.74 }, { x: 0.75, y: 0.74 }]
            : [{ x: 0.25, y: 0.3 }, { x: 0.75, y: 0.3 }, { x: 0.25, y: 0.76 }, { x: 0.75, y: 0.76 }];
        const qKeys = ['TAP ZONE / [Q]', 'TAP ZONE / [P]', 'TAP ZONE / [Z]', 'TAP ZONE / [M]'];
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < qd.count; i++) {
          const p = st.roster[i];
          const locked = qd.lockedOut[i];
          ctx.fillStyle = locked ? 'rgba(251, 113, 133, 0.75)' : SLOT_COLORS[i];
          ctx.font = '800 15px "Space Grotesk", -apple-system, sans-serif';
          ctx.fillText(p.name, zPos[i].x * w, zPos[i].y * h);
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillStyle = locked ? 'rgba(251,113,133,0.9)' : 'rgba(244,247,255,0.52)';
          ctx.fillText(locked ? 'LOCKED OUT (EARLY)' : (p.isAi ? 'WHYNT AI' : qKeys[i]), zPos[i].x * w, zPos[i].y * h + 20);
        }

        // Center signal crystal
        const r = Math.min(w, h) * 0.13;
        const isGo = qd.phase === 'go';
        ctx.beginPath();
        ctx.arc(cx, cy, r * (isGo ? 1.16 : 1 + qd.fakeoutFlash * 0.14), 0, Math.PI * 2);
        ctx.fillStyle = isGo ? 'rgba(52, 211, 153, 0.26)' : (qd.fakeoutFlash > 0 ? 'rgba(251, 113, 133, 0.25)' : 'rgba(255, 255, 255, 0.05)');
        ctx.fill();
        ctx.lineWidth = isGo ? 4 : 2;
        ctx.strokeStyle = isGo ? '#34D399' : (qd.fakeoutFlash > 0 ? '#FB7185' : 'rgba(255,255,255,0.28)');
        ctx.stroke();

        ctx.fillStyle = isGo ? '#34D399' : (qd.fakeoutFlash > 0 ? '#FB7185' : '#F4F7FF');
        ctx.font = '800 22px "Space Grotesk", -apple-system, sans-serif';
        ctx.fillText(isGo ? 'STRIKE!' : (qd.fakeoutFlash > 0 ? 'HOLD...' : (qd.phase === 'resolved' ? (qd.winMs ? `${qd.winMs} ms` : 'DONE') : 'WAIT')), cx, cy);
        ctx.restore();
      } else if (g === 'tug' && st.tug) {
        const tg = st.tug;
        const cPx = tg.core.x * w, cPy = tg.core.y * h;
        const goalR = Math.min(w, h) * 0.095;

        // Tethers & Anchor Goals
        tg.anchors.forEach((anc, idx) => {
          const ax = anc.x * w, ay = anc.y * h;
          ctx.save();
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(cPx, cPy);
          ctx.lineWidth = 2.5 + tg.pulses[idx] * 4;
          ctx.strokeStyle = `rgba(${SLOT_RGB[idx]}, ${0.32 + tg.pulses[idx] * 0.6})`;
          ctx.stroke();

          ctx.beginPath(); ctx.arc(ax, ay, goalR * (1 + tg.pulses[idx] * 0.16), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${SLOT_RGB[idx]}, ${0.14 + tg.pulses[idx] * 0.2})`; ctx.fill();
          ctx.lineWidth = 2.2; ctx.strokeStyle = SLOT_COLORS[idx]; ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = '800 12px "Space Grotesk", -apple-system, sans-serif';
          const p = st.roster[idx];
          ctx.fillText(p ? p.name : `P${idx + 1}`, ax, ay);
          ctx.restore();
        });

        // Live radial 15s countdown arc around the molten core
        const frac = Math.max(0, st.roundTimer / (st.roundDuration || 15));
        ctx.save();
        ctx.beginPath();
        ctx.arc(cPx, cPy, 31, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
        ctx.lineWidth = 3;
        ctx.strokeStyle = st.roundTimer <= 5 ? '#FB7185' : 'rgba(255, 255, 255, 0.35)';
        ctx.stroke();
        ctx.restore();

        // Golden surge ring around core
        if (tg.goldenActive > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cPx, cPy, 38 + Math.sin(st.time * 18) * 5, 0, Math.PI * 2);
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = '#FBBF24';
          ctx.stroke();
          ctx.fillStyle = '#FBBF24';
          ctx.textAlign = 'center';
          ctx.font = '800 11px "JetBrains Mono", monospace';
          ctx.fillText('3× GOLDEN SURGE!', cPx, cPy - 48);
          ctx.restore();
        }
        drawGlassOrb(cPx, cPy, 20, 3, tg.core.spring, null, true);
      }

      drawZoneHints(w, h);

      // Shockwaves, particles, glass shards
      st.shockwaves.forEach((s) => {
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.lineWidth = 2.5 * s.life;
        ctx.strokeStyle = `rgba(${SLOT_RGB[s.slot % 4]}, ${s.life})`;
        ctx.stroke();
      });
      st.particles.forEach((p) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${SLOT_RGB[p.slot % 4]}, ${p.life})`;
        ctx.fill();
      });
      st.shards.forEach((sh) => {
        ctx.save(); ctx.translate(sh.x, sh.y); ctx.rotate(sh.rot);
        ctx.beginPath();
        ctx.moveTo(0, -sh.size * sh.life);
        ctx.lineTo(sh.size * 0.7 * sh.life, sh.size * 0.6 * sh.life);
        ctx.lineTo(-sh.size * 0.7 * sh.life, sh.size * 0.4 * sh.life);
        ctx.closePath();
        ctx.fillStyle = `rgba(${SLOT_RGB[sh.slot % 4]}, ${sh.life * 0.65})`; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
        ctx.restore();
      });

      // Floating kinetic score/event popups
      st.popups.forEach((pop) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const px = Math.round(18 * pop.scale);
        ctx.font = `900 ${px}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillStyle = '#07090F';
        ctx.fillText(pop.text, pop.x + 1, pop.y + 2);
        ctx.fillStyle = SLOT_COLORS[pop.slot % 4];
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });

      ctx.restore();
    }

    function applyRemoteInput(slot, msg) {
      if (!st.active || st.paused || st.matchOver || !msg) return;
      const pid = 'remote_' + slot;
      if (msg.a === 'down') applySlotActionDown(slot, pid, msg.nx, msg.ny);
      else if (msg.a === 'move') applySlotActionMove(slot, pid, msg.nx, msg.ny);
      else if (msg.a === 'up') applySlotActionUp(slot, pid);
      else if (msg.a === 'tap') triggerSlotTap(slot);
      else if (msg.a === 'quickBocce') quickLaunchBocce(slot);
      else if (msg.a === 'release' && st.gameId === 'orbit' && st.orbit && st.orbit.sats[slot]) {
        st.orbit.sats[slot].hold = false;
      } else if (msg.a === 'keyMove') {
        const spd = 0.022;
        if (st.gameId === 'pong' && st.pong && st.pong.p[slot]) {
          const p = st.pong.p[slot];
          if (slot <= 1) { p.pos = Math.max(0.15, Math.min(0.85, p.pos + (msg.dx || 0) * spd)); p.vel = (msg.dx || 0) * 0.8; }
          else { p.pos = Math.max(0.18, Math.min(0.84, p.pos + (msg.dy || msg.dx || 0) * spd)); }
        } else if (st.gameId === 'hockey' && st.hockey) {
          const m = slot === 0 ? st.hockey.p1 : st.hockey.p2;
          m.x = Math.max(0.13, Math.min(0.87, m.x + (msg.dx || 0) * spd));
          m.y = slot === 0
            ? Math.max(0.14, Math.min(0.46, m.y + (msg.dy || 0) * spd))
            : Math.max(0.56, Math.min(0.88, m.y + (msg.dy || 0) * spd));
          m.vx = (msg.dx || 0) * 0.9; m.vy = (msg.dy || 0) * 0.9;
        } else if (st.gameId === 'prism' && st.prism) {
          if (slot === 0) st.prism.p1X = Math.max(0.14, Math.min(0.86, st.prism.p1X + (msg.dx || 0) * spd));
          else if (slot === 1) st.prism.p2X = Math.max(0.14, Math.min(0.86, st.prism.p2X + (msg.dx || 0) * spd));
        } else if (st.gameId === 'laser' && st.laser) {
          if (slot === 0) { st.laser.p1X = Math.max(0.16, Math.min(0.84, st.laser.p1X + (msg.dx || 0) * spd)); st.laser.p1Angle = Math.max(-0.55, Math.min(0.55, st.laser.p1Angle + (msg.dx || 0) * 0.04)); }
          else if (slot === 1) { st.laser.p2X = Math.max(0.16, Math.min(0.84, st.laser.p2X + (msg.dx || 0) * spd)); st.laser.p2Angle = Math.max(-0.55, Math.min(0.55, st.laser.p2Angle - (msg.dx || 0) * 0.04)); }
        }
      }
    }

    function getNetSnapshot() {
      const g = st.gameId;
      return {
        g,
        d: st[g],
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
      if (snap.g === 'quickdraw' && st.quickdraw) {
        if (st.quickdraw.phase === 'wait') syncTimerHud('HOLD', false, false);
        else if (st.quickdraw.phase === 'go') syncTimerHud('STRIKE!', true, false);
      } else if (st.overdriveActive) {
        syncTimerHud('OVERDRIVE', false, true);
      } else {
        syncTimerHud(null, st.roundTimer <= 5 && st.roundTimer > 0, false);
      }
    }

    return {
      state: st,
      resize,
      initMatch,
      setPaused(p) { st.paused = !!p; },
      stop() { st.active = false; st.pointers.clear(); },
      step,
      render,
      getProgression,
      applyRemoteInput,
      getNetSnapshot,
      applyNetSnapshot
    };
  }

  global.createWhyntCanvasEngine = createCanvasEngine;
})(window);
