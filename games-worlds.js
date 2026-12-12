/* =====================================================================
 * WHYNT ATELIER v9 — 60FPS WORLDS ENGINE (1:1 VISUAL PARITY WITH COVERS)
 * 1. BLADE GLASS (`slice`)  — Textured volcanic slate arena, photoreal
 *    botanical fruits (Blood Orange, Fuzzy Kiwi, Watermelon, Dragonfruit,
 *    Yuzu), brushed-steel golden-edge Katana blade & glossy juice splash!
 * 2. ABYSSAL DRIFT (`abyss`) — Parallax underwater basalt canyon walls,
 *    volumetric sunbeams, riveted brass-and-crystal Bathysphere with twin
 *    golden headlight beams, bioluminescent ribbed jellyfish & kelp!
 * 3. PEARL TIDE (`reef`)     — Sunlit coral sanctuary with seabed water
 *    caustics, lush reef corals, opening Giant Scalloped Pearl Clam, and
 *    bioluminescent veined Manta Rays with Whirlpool Vortex Dash!
 * ===================================================================== */
(function (global) {
  'use strict';

  const SLOT_COLORS = ['#EA5833', '#36C9D6', '#44A87D', '#DEA23A'];

  const FRUIT_KINDS = [
    { id: 'orange', name: 'Blood Orange', r: 36, rind: '#B82E18', rindHi: '#EA5833', pith: '#F7D9A8', flesh: '#A81E1E', fleshHi: '#E84A27', juice: 'rgba(220, 62, 42, 0.78)', pts: 2, style: 'bloodOrange' },
    { id: 'kiwi',   name: 'Jade Kiwi',    r: 32, rind: '#7C5A34', rindHi: '#A87D4E', pith: '#62A83B', flesh: '#4D9E36', fleshHi: '#9EE052', juice: 'rgba(118, 198, 72, 0.74)', pts: 2, style: 'kiwi' },
    { id: 'melon',  name: 'Watermelon',   r: 42, rind: '#1F6340', rindHi: '#3C9B68', pith: '#D8F2DC', flesh: '#C92C44', fleshHi: '#F05A6E', juice: 'rgba(226, 68, 92, 0.76)', pts: 3, style: 'melon' },
    { id: 'dragon', name: 'Dragonfruit',  r: 36, rind: '#B8215B', rindHi: '#EE4C86', pith: '#F9A9C5', flesh: '#F3EEE4', fleshHi: '#FFFFFF', juice: 'rgba(218, 52, 114, 0.72)', pts: 3, style: 'dragon' },
    { id: 'yuzu',   name: 'Golden Yuzu',  r: 31, rind: '#C7851B', rindHi: '#F4C152', pith: '#FFF6D6', flesh: '#E5A82C', fleshHi: '#FCE288', juice: 'rgba(244, 194, 82, 0.76)', pts: 2, style: 'bloodOrange' }
  ];

  function normalizeDiff(diff) {
    if (diff === 'balanced' || diff === 'adaptive') return 'balanced';
    if (diff === 'sharp' || diff === 'rival' || diff === 'pro') return 'sharp';
    return 'chill';
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 0.0001) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // Offscreen volcanic slate stone texture generator (matching cover_slice.webp!)
  function bakeSlateTexture(w, h) {
    const off = document.createElement('canvas');
    off.width = Math.max(320, Math.round(w));
    off.height = Math.max(240, Math.round(h));
    const c = off.getContext('2d');
    const bg = c.createRadialGradient(off.width * 0.52, off.height * 0.44, 40, off.width * 0.5, off.height * 0.5, Math.max(off.width, off.height) * 0.78);
    bg.addColorStop(0, '#232220');
    bg.addColorStop(0.5, '#151413');
    bg.addColorStop(1, '#090908');
    c.fillStyle = bg;
    c.fillRect(0, 0, off.width, off.height);

    // Subtle volcanic stone ridges & mineral specks
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * off.width;
      const y = Math.random() * off.height;
      const r = 0.6 + Math.random() * 2.2;
      c.fillStyle = Math.random() < 0.5 ? 'rgba(255,248,236,0.032)' : 'rgba(0,0,0,0.22)';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    // Fine natural slate fracture veins
    c.save();
    for (let v = 0; v < 7; v++) {
      let x = Math.random() * off.width;
      let y = Math.random() * off.height;
      c.beginPath(); c.moveTo(x, y);
      for (let s = 0; s < 9; s++) {
        x += (Math.random() - 0.35) * 90;
        y += (Math.random() - 0.5) * 65;
        c.lineTo(x, y);
      }
      c.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      c.lineWidth = 1.8; c.stroke();
      c.strokeStyle = 'rgba(243, 239, 230, 0.045)';
      c.lineWidth = 0.8; c.stroke();
    }
    c.restore();
    return off;
  }

  function createWorldsEngine(canvas, hooks) {
    const ctx = canvas.getContext('2d', { alpha: true });
    const view = {
      w: Math.max(window.innerWidth || 0, 320),
      h: Math.max(window.innerHeight || 0, 480),
      dpr: Math.min(window.devicePixelRatio || 1, 2)
    };
    let slateTex = null;

    const st = {
      active: false,
      paused: false,
      gameId: 'slice',
      netMode: 'local',
      localSlot: 0,
      roster: [],
      aiEnabled: true,
      diffMode: 'chill',
      scores: [0, 0],
      time: 0,
      matchOver: false,
      hitstop: 0,
      shakeTime: 0,
      shakeMag: 0,
      flashAlpha: 0,
      flashColor: '#FFFDF8',
      keys: new Set(),
      pointer: { down: false, x: 0.5, y: 0.5, active: false },
      remoteInput: [null, null],
      popups: [],
      particles: [],
      rings: [],

      slice: null,
      abyss: null,
      reef: null
    };

    function resize() {
      const w = Math.max(window.innerWidth || 0, 320);
      const h = Math.max(window.innerHeight || 0, 480);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      view.w = w; view.h = h; view.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      if (st.active && st.gameId === 'slice') slateTex = bakeSlateTexture(w, h);
    }

    function addShake(mag, dur = 0.22) {
      st.shakeMag = Math.max(st.shakeMag, mag);
      st.shakeTime = Math.max(st.shakeTime, dur);
    }

    function addPopup(x, y, text, color = '#F3EFE6', scale = 1.0) {
      st.popups.push({ x, y, text, color, scale, vy: -54, life: 1.0 });
    }

    function addRing(x, y, maxR, color) {
      st.rings.push({ x, y, r: 10, maxR, color, life: 1.0 });
    }

    function burstParticles(x, y, color, count = 16, spdMin = 65, spdMax = 300, gravity = 340, rMin = 2.5, rMax = 7, glossy = true) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = lerp(spdMin, spdMax, Math.random());
        st.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - gravity * 0.16,
          g: gravity,
          r: lerp(rMin, rMax, Math.random()),
          color,
          glossy,
          life: 1.0,
          decay: lerp(0.88, 1.65, Math.random())
        });
      }
    }

    function syncHud(scoredSlot = -1, stageName = null) {
      if (hooks.onScoreUpdate) hooks.onScoreUpdate({ scores: [...st.scores], scoredSlot, stageName });
    }

    function syncTimer(text, urgent = false, overdrive = false, round = 'LIVE') {
      if (hooks.onTimerUpdate) hooks.onTimerUpdate({ text, urgent, overdrive, round });
    }

    function finishMatch({ winnerIndex = 0, statText, stageName, recordCandidate = null }) {
      if (st.matchOver) return;
      st.matchOver = true;
      global.WhyntAudio.victoryFanfare();
      if (hooks.onMatchEnd) {
        hooks.onMatchEnd({ winnerIndex, scores: [...st.scores], stageName, statText, recordCandidate });
      }
    }

    /* =================================================================
     * 1. BLADE GLASS (`slice`) — MATCHES cover_slice.webp
     * ================================================================= */
    function initSlice() {
      slateTex = bakeSlateTexture(view.w, view.h);
      st.slice = {
        fruits: [],
        halves: [],
        splatters: [],
        trail: [],
        missedMarks: [],
        lives: 3,
        maxLives: 3,
        waveTimer: 0.42,
        waveNum: 0,
        slicedCount: 0,
        bestCombo: 0,
        comboCount: 0,
        comboWindow: 0,
        comboX: view.w * 0.5,
        comboY: view.h * 0.5,
        slowMoT: 0,
        lastWhooshT: 0,
        bokeh: Array.from({ length: 24 }, () => ({
          x: Math.random(), y: Math.random(),
          r: 1.5 + Math.random() * 3.2,
          spd: 0.008 + Math.random() * 0.018,
          phase: Math.random() * Math.PI * 2
        }))
      };
      st.scores = [0];
      syncHud(-1, 'BLADE GLASS');
      syncTimer('♥♥♥', false, false, 'WAVE 1');
    }

    function spawnSliceWave() {
      const sl = st.slice;
      sl.waveNum++;
      const diff = normalizeDiff(st.diffMode);
      const baseCount = diff === 'sharp' ? 3 : 2;
      const maxCount = diff === 'sharp' ? 6 : (diff === 'balanced' ? 5 : 4);
      const count = Math.min(maxCount, baseCount + Math.floor(sl.waveNum / 3) + (Math.random() < 0.45 ? 1 : 0));
      const bombChance = diff === 'sharp' ? 0.24 : (diff === 'balanced' ? 0.16 : 0.10);
      let spawnedBomb = false;

      for (let i = 0; i < count; i++) {
        const spawnX = lerp(view.w * 0.16, view.w * 0.84, Math.random());
        const targetX = lerp(view.w * 0.28, view.w * 0.72, Math.random());
        const peakH = lerp(view.h * 0.17, view.h * 0.34, Math.random());
        const g = Math.max(540, view.h * 0.94);
        const riseDist = Math.max(220, (view.h + 45) - peakH);
        const vy = -Math.sqrt(2 * g * riseDist);
        const flightTime = (-2 * vy) / g;
        const vx = (targetX - spawnX) / Math.max(0.8, flightTime);

        const isBomb = !spawnedBomb && sl.waveNum >= 2 && Math.random() < bombChance;
        const isStar = !isBomb && sl.waveNum >= 3 && Math.random() < 0.085;
        if (isBomb) spawnedBomb = true;

        const kind = FRUIT_KINDS[Math.floor(Math.random() * FRUIT_KINDS.length)];
        sl.fruits.push({
          x: spawnX, y: view.h + 46 + i * 26,
          vx, vy, g,
          r: isBomb ? 32 : (isStar ? 33 : kind.r),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4.2,
          kind, isBomb, isStar,
          entered: false, sliced: false
        });
      }

      const pace = diff === 'sharp' ? 1.55 : (diff === 'balanced' ? 1.85 : 2.18);
      sl.waveTimer = Math.max(0.95, pace - Math.min(0.6, sl.waveNum * 0.035));
      syncTimer('♥'.repeat(sl.lives) + '♡'.repeat(sl.maxLives - sl.lives), sl.lives === 1, sl.slowMoT > 0, `WAVE ${sl.waveNum}`);
    }

    function sliceFruit(f, angle) {
      const sl = st.slice;
      f.sliced = true;

      if (f.isBomb) {
        global.WhyntAudio.bombBlast();
        st.flashAlpha = 0.85;
        st.flashColor = '#FFF5EB';
        addShake(18, 0.45);
        st.hitstop = 0.09;
        burstParticles(f.x, f.y, '#EA5833', 32, 120, 520, 220, 3, 8, false);
        burstParticles(f.x, f.y, '#F6C868', 20, 80, 380, 160, 2, 5, false);
        addRing(f.x, f.y, 180, '#EA5833');
        addPopup(f.x, f.y - 16, 'BOOM!', '#EA5833', 1.45);

        if (normalizeDiff(st.diffMode) === 'chill' && sl.lives > 1) {
          sl.lives--;
          syncTimer('♥'.repeat(sl.lives) + '♡'.repeat(sl.maxLives - sl.lives), sl.lives === 1, false, `WAVE ${sl.waveNum}`);
          if (hooks.onDrama) hooks.onDrama('BOMB HIT · -1 LIFE');
        } else {
          sl.lives = 0;
          syncTimer('BOMB!', true, false, `WAVE ${sl.waveNum}`);
          setTimeout(() => {
            finishMatch({
              winnerIndex: 0,
              stageName: `Blade · ${st.diffMode.toUpperCase()}`,
              statText: `Score ${st.scores[0]} · ${sl.slicedCount} fruits sliced · Best ${Math.max(1, sl.bestCombo)}× combo`,
              recordCandidate: st.scores[0] > 0 ? { raw: st.scores[0], label: `${st.scores[0]} PTS`, holder: st.roster[0].name } : null
            });
          }, 550);
        }
        return;
      }

      sl.slicedCount++;
      sl.comboCount++;
      sl.comboWindow = 0.22;
      sl.comboX = f.x;
      sl.comboY = f.y;

      const mult = sl.slowMoT > 0 ? 2 : 1;
      const pts = (f.isStar ? 10 : f.kind.pts) * mult;
      st.scores[0] += pts;

      if (f.isStar) {
        sl.slowMoT = 5.0;
        global.WhyntAudio.slowMoStart();
        addRing(f.x, f.y, 165, '#F6C868');
        addPopup(f.x, f.y - 24, 'SLOW-MO 2×', '#F6C868', 1.35);
        if (hooks.onDrama) hooks.onDrama('GOLDEN STARFRUIT · SLOW-MO 2×');
      } else {
        global.WhyntAudio.fruitSplice(sl.comboCount);
        addPopup(f.x, f.y - 14, `+${pts}`, f.kind.pith, 1.0);
      }
      syncHud(0, sl.slowMoT > 0 ? 'SLOW-MO 2×' : `WAVE ${sl.waveNum}`);

      // Translucent glistening liquid splatter on the volcanic slate wall
      sl.splatters.push({
        x: f.x, y: f.y,
        r: f.r * (0.85 + Math.random() * 0.55),
        color: f.isStar ? 'rgba(246, 200, 104, 0.55)' : f.kind.juice,
        blobs: Array.from({ length: 9 }, () => ({
          dx: (Math.random() - 0.5) * f.r * 2.4,
          dy: (Math.random() - 0.5) * f.r * 2.4,
          r: 2.5 + Math.random() * 10
        })),
        life: 1.0
      });
      if (sl.splatters.length > 20) sl.splatters.shift();

      // Exact-angle split into TWO rotating cross-section halves
      const nx = -Math.sin(angle), ny = Math.cos(angle);
      const kick = 122;
      [-1, 1].forEach((side) => {
        sl.halves.push({
          x: f.x + nx * side * 8,
          y: f.y + ny * side * 8,
          vx: f.vx * 0.72 + nx * side * kick,
          vy: Math.min(f.vy * 0.62, -45) + ny * side * kick * 0.52,
          g: f.g * 1.05,
          r: f.r,
          angle, side,
          rot: angle,
          vrot: side * (2.6 + Math.random() * 2.2),
          kind: f.kind, isStar: f.isStar
        });
      });

      // Directional liquid droplet spray along the blade cut!
      burstParticles(f.x, f.y, f.isStar ? '#F6C868' : f.kind.fleshHi, 22, 95, 390, 410, 2.2, 6.8, true);
      addRing(f.x, f.y, f.r * 2.3, f.isStar ? '#F6C868' : f.kind.rindHi);
      addShake(f.isStar ? 7 : 3.4, 0.11);
    }

    function stepSlice(dt) {
      const sl = st.slice;
      const timeScale = sl.slowMoT > 0 ? 0.48 : 1.0;
      if (sl.slowMoT > 0) sl.slowMoT = Math.max(0, sl.slowMoT - dt);
      const simDt = dt * timeScale;

      for (let i = sl.trail.length - 1; i >= 0; i--) {
        sl.trail[i].life -= dt * 5.0;
        if (sl.trail[i].life <= 0) sl.trail.splice(i, 1);
      }

      if (sl.comboWindow > 0) {
        sl.comboWindow -= dt;
        if (sl.comboWindow <= 0) {
          if (sl.comboCount >= 3) {
            const bonus = sl.comboCount * 3;
            st.scores[0] += bonus;
            sl.bestCombo = Math.max(sl.bestCombo, sl.comboCount);
            st.hitstop = 0.045;
            addShake(7.5, 0.18);
            addRing(sl.comboX, sl.comboY, 138, '#F6C868');
            addPopup(sl.comboX, sl.comboY - 38, `${sl.comboCount}× COMBO +${bonus}`, '#F6C868', 1.4);
            global.WhyntAudio.powerUpGood();
            syncHud(0, `${sl.comboCount}× COMBO`);
          } else {
            sl.bestCombo = Math.max(sl.bestCombo, sl.comboCount);
          }
          sl.comboCount = 0;
        }
      }

      sl.waveTimer -= simDt;
      if (sl.waveTimer <= 0 && !st.matchOver) spawnSliceWave();

      for (let i = sl.fruits.length - 1; i >= 0; i--) {
        const f = sl.fruits[i];
        f.vy += f.g * simDt; f.x += f.vx * simDt; f.y += f.vy * simDt; f.rot += f.vrot * simDt;
        if (f.y < view.h - 10) f.entered = true;

        if (f.isBomb && Math.random() < 0.48) {
          st.particles.push({
            x: f.x + Math.cos(f.rot - 1.1) * (f.r + 8),
            y: f.y + Math.sin(f.rot - 1.1) * (f.r + 8),
            vx: (Math.random() - 0.5) * 95, vy: -45 - Math.random() * 85,
            g: 180, r: 2.6, color: Math.random() < 0.5 ? '#F6C868' : '#EA5833',
            glossy: false, life: 0.72, decay: 2.2
          });
        }

        if (f.entered && f.vy > 0 && f.y > view.h + f.r + 36) {
          sl.fruits.splice(i, 1);
          if (!f.isBomb && !f.isStar && !st.matchOver) {
            sl.lives = Math.max(0, sl.lives - 1);
            sl.missedMarks.push({ x: clamp(f.x, 48, view.w - 48), life: 1.0 });
            global.WhyntAudio.errorBuzz();
            addShake(6, 0.16);
            syncTimer('♥'.repeat(sl.lives) + '♡'.repeat(sl.maxLives - sl.lives), sl.lives === 1, sl.slowMoT > 0, `WAVE ${sl.waveNum}`);
            if (sl.lives <= 0) {
              finishMatch({
                winnerIndex: 0,
                stageName: `Blade · ${st.diffMode.toUpperCase()}`,
                statText: `Score ${st.scores[0]} · ${sl.slicedCount} fruits sliced · Best ${Math.max(1, sl.bestCombo)}× combo`,
                recordCandidate: st.scores[0] > 0 ? { raw: st.scores[0], label: `${st.scores[0]} PTS`, holder: st.roster[0].name } : null
              });
            }
          }
        }
      }

      for (let i = sl.halves.length - 1; i >= 0; i--) {
        const hf = sl.halves[i];
        hf.vy += hf.g * simDt; hf.x += hf.vx * simDt; hf.y += hf.vy * simDt; hf.rot += hf.vrot * simDt;
        if (hf.y > view.h + 120) sl.halves.splice(i, 1);
      }
      for (let i = sl.splatters.length - 1; i >= 0; i--) {
        const s = sl.splatters[i]; s.y += dt * 4.5; s.life -= dt * 0.14;
        if (s.life <= 0) sl.splatters.splice(i, 1);
      }
      for (let i = sl.missedMarks.length - 1; i >= 0; i--) {
        sl.missedMarks[i].life -= dt * 0.9;
        if (sl.missedMarks[i].life <= 0) sl.missedMarks.splice(i, 1);
      }
    }

    function applySliceSegment(x1, y1, x2, y2) {
      const sl = st.slice;
      if (!sl || st.matchOver) return;
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 4) return;
      if (dist > 26 && st.time - sl.lastWhooshT > 0.14) {
        sl.lastWhooshT = st.time;
        global.WhyntAudio.bladeWhoosh(Math.min(1.6, dist / 35));
      }
      const angle = Math.atan2(y2 - y1, x2 - x1);
      for (let i = sl.fruits.length - 1; i >= 0; i--) {
        const f = sl.fruits[i];
        if (f.sliced) continue;
        if (distToSegment(f.x, f.y, x1, y1, x2, y2) <= f.r + 11) {
          sliceFruit(f, angle);
          sl.fruits.splice(i, 1);
        }
      }
    }

    function drawPhotorealFruit(f, halfSide = 0) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      if (halfSide !== 0) {
        ctx.beginPath();
        if (halfSide < 0) ctx.rect(-f.r - 14, -f.r - 14, (f.r + 14) * 2, f.r + 14);
        else ctx.rect(-f.r - 14, 0, (f.r + 14) * 2, f.r + 14);
        ctx.clip();
      }
      const r = f.r;
      // Soft ambient drop shadow against the slate
      ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;

      if (f.isBomb) {
        const pulse = 0.5 + 0.5 * Math.sin(st.time * 12);
        const bg = ctx.createRadialGradient(-r * 0.32, -r * 0.34, 4, 0, 0, r);
        bg.addColorStop(0, '#554E48'); bg.addColorStop(0.55, '#1D1B19'); bg.addColorStop(1, '#070606');
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(234, 88, 51, ${0.55 + pulse * 0.45})`; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = '#DEA23A'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(r * 0.35, -r * 0.85); ctx.quadraticCurveTo(r * 0.9, -r * 1.18, r * 0.65, -r * 1.36); ctx.stroke();
        ctx.strokeStyle = '#EA5833'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, 9); ctx.moveTo(9, -9); ctx.lineTo(-9, 9); ctx.stroke();
      } else if (f.isStar) {
        ctx.shadowColor = 'rgba(246, 200, 104, 0.75)';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? r * 1.1 : r * 0.48;
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        const sg = ctx.createRadialGradient(-4, -4, 2, 0, 0, r * 1.1);
        sg.addColorStop(0, '#FFFDF2'); sg.addColorStop(0.5, '#F6C868'); sg.addColorStop(1, '#B37218');
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 1.6; ctx.stroke();
      } else {
        const k = f.kind;
        // Sculpted outer rind with rim light
        const rg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r);
        rg.addColorStop(0, k.rindHi); rg.addColorStop(1, k.rind);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = rg; ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

        // Pith layer
        ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = k.pith; ctx.fill();

        // Translucent juicy interior flesh
        const fg = ctx.createRadialGradient(-r * 0.18, -r * 0.18, 2, 0, 0, r * 0.82);
        fg.addColorStop(0, k.fleshHi); fg.addColorStop(0.7, k.flesh); fg.addColorStop(1, k.rind);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.fillStyle = fg; ctx.fill();

        if (k.style === 'bloodOrange') {
          // 10 Realistic ruby citrus segments with white pith membranes & wet gloss
          const segs = 10;
          for (let s = 0; s < segs; s++) {
            const a1 = (s / segs) * Math.PI * 2 + 0.06;
            const a2 = ((s + 1) / segs) * Math.PI * 2 - 0.06;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, r * 0.77, a1, a2);
            ctx.closePath();
            ctx.fillStyle = s % 2 === 0 ? k.flesh : k.fleshHi;
            ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
            ctx.strokeStyle = 'rgba(255, 245, 224, 0.78)';
            ctx.lineWidth = 1.5; ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF6E3'; ctx.fill();
        } else if (k.style === 'kiwi') {
          // Radial translucent green fibers + creamy star core + ring of glossy black seeds
          ctx.strokeStyle = 'rgba(222, 252, 184, 0.42)'; ctx.lineWidth = 1.1;
          for (let s = 0; s < 18; s++) {
            const a = (s / 18) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22);
            ctx.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76); ctx.stroke();
          }
          const core = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.34);
          core.addColorStop(0, '#F8FDE8'); core.addColorStop(1, 'rgba(220, 248, 175, 0)');
          ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fillStyle = core; ctx.fill();
          ctx.fillStyle = '#14120F';
          for (let s = 0; s < 14; s++) {
            const a = (s / 14) * Math.PI * 2;
            const d = r * (0.42 + (s % 2) * 0.06);
            ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a);
            ctx.beginPath(); ctx.ellipse(0, 0, 2.4, 1.3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        } else if (k.style === 'melon' || k.style === 'dragon') {
          ctx.fillStyle = '#161311';
          const seeds = k.style === 'dragon' ? 16 : 9;
          for (let s = 0; s < seeds; s++) {
            const a = (s / seeds) * Math.PI * 2;
            const d = r * (k.style === 'dragon' ? (0.28 + (s % 3) * 0.16) : 0.5);
            ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(a);
            ctx.beginPath(); ctx.ellipse(0, 0, 2.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }

        // Wet glossy top-left specular crescent (macro lens glint!)
        ctx.beginPath();
        ctx.arc(-r * 0.24, -r * 0.26, r * 0.42, Math.PI * 1.05, Math.PI * 1.68);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.46)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      }
      ctx.restore();
    }

    function renderSlice() {
      const sl = st.slice;
      const w = view.w, h = view.h;
      if (slateTex) ctx.drawImage(slateTex, 0, 0, w, h);
      else { ctx.fillStyle = '#11100E'; ctx.fillRect(0, 0, w, h); }

      // Golden slow-mo vignette tint
      if (sl.slowMoT > 0) {
        const sg = ctx.createRadialGradient(w * 0.5, h * 0.5, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        sg.addColorStop(0, 'rgba(246, 200, 104, 0.12)');
        sg.addColorStop(1, 'rgba(222, 162, 58, 0.22)');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
      }

      // Warm golden studio bokeh motes
      sl.bokeh.forEach((d) => {
        const px = d.x * w + Math.sin(st.time * 0.9 + d.phase) * 14;
        const py = ((d.y - st.time * d.spd) % 1 + 1) % 1 * h;
        ctx.beginPath(); ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fillStyle = sl.slowMoT > 0 ? 'rgba(246, 200, 104, 0.34)' : 'rgba(246, 200, 104, 0.16)';
        ctx.fill();
      });

      // Translucent wet juice splatters on the volcanic stone
      sl.splatters.forEach((s) => {
        ctx.save();
        ctx.globalAlpha = s.life * 0.50;
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        s.blobs.forEach((b) => {
          ctx.beginPath(); ctx.arc(s.x + b.dx, s.y + b.dy, b.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath(); ctx.arc(s.x + b.dx - b.r * 0.28, s.y + b.dy - b.r * 0.28, Math.max(1, b.r * 0.22), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = s.color;
        });
        ctx.restore();
      });

      sl.halves.forEach((hf) => drawPhotorealFruit(hf, hf.side));
      sl.fruits.forEach((f) => drawPhotorealFruit(f, 0));

      // Brushed-Steel Tapered Katana Blade Ribbon (matching cover_slice.webp!)
      if (sl.trail.length >= 2) {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let i = 1; i < sl.trail.length; i++) {
          const p0 = sl.trail[i - 1], p1 = sl.trail[i];
          const frac = i / sl.trail.length;
          const alpha = clamp(p1.life, 0, 1);
          const width = Math.max(2, frac * alpha * 16);
          // Warm golden katana specular edge bloom
          ctx.strokeStyle = `rgba(246, 200, 104, ${alpha * 0.58})`;
          ctx.lineWidth = width + 7;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
          // Brushed steel body
          ctx.strokeStyle = `rgba(218, 214, 206, ${alpha * 0.92})`;
          ctx.lineWidth = width;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
          // Razor-bright spine
          ctx.strokeStyle = `rgba(255, 254, 250, ${alpha})`;
          ctx.lineWidth = Math.max(1.2, width * 0.38);
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        ctx.restore();
      }

      sl.missedMarks.forEach((m) => {
        ctx.save(); ctx.globalAlpha = m.life;
        ctx.strokeStyle = '#EA5833'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x - 14, h - 44); ctx.lineTo(m.x + 14, h - 16);
        ctx.moveTo(m.x + 14, h - 44); ctx.lineTo(m.x - 14, h - 16);
        ctx.stroke(); ctx.restore();
      });

      if (st.scores[0] === 0 && st.time < 5) {
        ctx.save();
        ctx.fillStyle = `rgba(243, 239, 230, ${Math.min(0.68, (5 - st.time) * 0.25)})`;
        ctx.font = '600 13px "DM Sans", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('SWIPE OR DRAG ACROSS FRUITS TO SLICE · AVOID BOMBS · SLICE GOLDEN STARS FOR SLOW-MO', w * 0.5, h - 26);
        ctx.restore();
      }
    }

    /* =================================================================
     * 2. ABYSSAL DRIFT (`abyss`) — MATCHES cover_abyss.webp
     * ================================================================= */
    const ABYSS_BIOMES = [
      { minM: 0,   name: 'SUNLIT CANYON',    top: [18, 108, 126], mid: [9, 48, 68],   bot: [4, 20, 32],   rays: 0.30 },
      { minM: 220, name: 'KELP CATHEDRAL',   top: [12, 74, 88],   mid: [6, 33, 49],   bot: [3, 14, 24],   rays: 0.18 },
      { minM: 480, name: 'TWILIGHT TRENCH',  top: [11, 38, 72],   mid: [6, 18, 40],   bot: [3, 8, 18],    rays: 0.09 },
      { minM: 760, name: 'MIDNIGHT ABYSS',   top: [7, 16, 40],    mid: [4, 9, 24],    bot: [2, 4, 11],    rays: 0.04 }
    ];

    function initAbyss() {
      st.abyss = {
        sub: { x: view.w * 0.25, y: view.h * 0.52, vx: 0, vy: 0, angle: 0, r: 24, hull: 3, maxHull: 3, invuln: 0, shieldT: 0, boostEnergy: 1.0, boosting: false },
        depthM: 0, biomeIdx: 0, scrollSpeed: 195, combo: 0, comboT: 0, pearlsCollected: 0,
        pearls: [], hazards: [], sonarRings: [],
        canyonScroll: 0,
        bubbles: Array.from({ length: 40 }, () => ({
          x: Math.random() * view.w, y: Math.random() * view.h,
          r: 1.8 + Math.random() * 4.8, vy: 28 + Math.random() * 55, phase: Math.random() * Math.PI * 2
        })),
        kelp: Array.from({ length: 14 }, (_, i) => ({
          x: (i / 14) * (view.w + 260),
          h: 120 + Math.random() * 200, w: 12 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2, layer: i % 2
        })),
        fish: Array.from({ length: 18 }, () => ({
          x: Math.random() * view.w, y: 120 + Math.random() * (view.h - 220),
          spd: 22 + Math.random() * 32, sz: 4 + Math.random() * 4, phase: Math.random() * 6
        })),
        spawnPearlT: 0.35, spawnHazT: 1.05
      };
      st.scores = [0];
      syncHud(-1, 'SUNLIT CANYON');
      syncTimer('0m · ♥♥♥', false, false, 'DIVE');
      global.WhyntAudio.sonarPing();
    }

    function stepAbyss(dt) {
      const ab = st.abyss;
      const sub = ab.sub;
      const diff = normalizeDiff(st.diffMode);
      const speedMul = diff === 'sharp' ? 1.24 : (diff === 'balanced' ? 1.08 : 0.92);

      const wantBoost = st.keys.has(' ') || st.keys.has('shift') || st.pointer.down;
      if (wantBoost && sub.boostEnergy > 0.08) {
        if (!sub.boosting) global.WhyntAudio.waterDash();
        sub.boosting = true; sub.boostEnergy = Math.max(0, sub.boostEnergy - dt * 0.42);
      } else {
        sub.boosting = false; sub.boostEnergy = Math.min(1, sub.boostEnergy + dt * 0.24);
      }

      const curSpeed = (195 + Math.min(155, ab.depthM * 0.16)) * speedMul * (sub.boosting ? 1.48 : 1.0);
      ab.scrollSpeed = lerp(ab.scrollSpeed, curSpeed, dt * 4);
      ab.depthM += (ab.scrollSpeed * dt) * 0.14;
      ab.canyonScroll += ab.scrollSpeed * dt;

      let nextBiome = 0;
      for (let i = ABYSS_BIOMES.length - 1; i >= 0; i--) {
        if (ab.depthM >= ABYSS_BIOMES[i].minM) { nextBiome = i; break; }
      }
      if (nextBiome !== ab.biomeIdx) {
        ab.biomeIdx = nextBiome;
        global.WhyntAudio.sonarPing();
        ab.sonarRings.push({ x: sub.x, y: sub.y, r: 10, maxR: 380, life: 1.0 });
        if (hooks.onDrama) hooks.onDrama(`ENTERING ${ABYSS_BIOMES[nextBiome].name}`);
      }

      let kx = 0, ky = 0;
      if (st.keys.has('arrowup') || st.keys.has('w')) ky -= 1;
      if (st.keys.has('arrowdown') || st.keys.has('s')) ky += 1;
      if (st.keys.has('arrowleft') || st.keys.has('a')) kx -= 1;
      if (st.keys.has('arrowright') || st.keys.has('d')) kx += 1;

      if (kx !== 0 || ky !== 0) {
        sub.vx = lerp(sub.vx, kx * 340, dt * 7); sub.vy = lerp(sub.vy, ky * 340, dt * 7);
      } else if (st.pointer.active) {
        const tx = clamp(st.pointer.x * view.w, 64, view.w * 0.65);
        const ty = clamp(st.pointer.y * view.h, 92, view.h - 68);
        sub.vx = lerp(sub.vx, (tx - sub.x) * 5.2, dt * 7.5);
        sub.vy = lerp(sub.vy, (ty - sub.y) * 5.8, dt * 7.5);
      } else {
        sub.vx *= Math.pow(0.08, dt);
        sub.vy = lerp(sub.vy, Math.sin(st.time * 2.2) * 26, dt * 3);
      }

      sub.x = clamp(sub.x + sub.vx * dt, 58, view.w * 0.68);
      sub.y = clamp(sub.y + sub.vy * dt, 88, view.h - 66);
      sub.angle = lerp(sub.angle, clamp(sub.vy / 480, -0.38, 0.38), dt * 9);
      if (sub.invuln > 0) sub.invuln = Math.max(0, sub.invuln - dt);
      if (sub.shieldT > 0) sub.shieldT = Math.max(0, sub.shieldT - dt);
      if (ab.comboT > 0) { ab.comboT -= dt; if (ab.comboT <= 0) ab.combo = 0; }

      if (Math.random() < (sub.boosting ? 0.8 : 0.34)) {
        ab.bubbles.push({
          x: sub.x - 38, y: sub.y + (Math.random() - 0.5) * 12,
          r: sub.boosting ? (3 + Math.random() * 4.5) : (1.8 + Math.random() * 2.6),
          vy: 30 + Math.random() * 45, phase: Math.random() * Math.PI * 2
        });
        if (ab.bubbles.length > 76) ab.bubbles.shift();
      }

      ab.spawnPearlT -= dt;
      if (ab.spawnPearlT <= 0) {
        const patternY = lerp(124, view.h - 120, Math.random());
        const arcCount = 4 + Math.floor(Math.random() * 3);
        const isRelic = Math.random() < 0.14;
        const isShield = !isRelic && sub.hull < sub.maxHull && Math.random() < 0.18;
        if (isRelic || isShield) {
          ab.pearls.push({ x: view.w + 48, y: patternY, r: isRelic ? 16 : 15, kind: isRelic ? 'nautilus' : 'shield', phase: Math.random() * 6 });
        } else {
          const amp = (Math.random() - 0.5) * 95;
          for (let i = 0; i < arcCount; i++) {
            ab.pearls.push({
              x: view.w + 40 + i * 44,
              y: clamp(patternY + Math.sin((i / Math.max(1, arcCount - 1)) * Math.PI) * amp, 98, view.h - 82),
              r: 9.5, kind: 'pearl', phase: i * 0.5
            });
          }
        }
        ab.spawnPearlT = lerp(1.22, 2.0, Math.random());
      }

      ab.spawnHazT -= dt;
      if (ab.spawnHazT <= 0) {
        const isMine = Math.random() < 0.36;
        const y = lerp(115, view.h - 108, Math.random());
        ab.hazards.push({ x: view.w + 64, y, baseY: y, r: isMine ? 22 : 25, kind: isMine ? 'mine' : 'jelly', phase: Math.random() * 6 });
        const baseGap = diff === 'sharp' ? 0.95 : (diff === 'balanced' ? 1.25 : 1.62);
        ab.spawnHazT = Math.max(0.55, baseGap - Math.min(0.45, ab.depthM * 0.0005));
      }

      for (let i = ab.pearls.length - 1; i >= 0; i--) {
        const p = ab.pearls[i];
        p.x -= ab.scrollSpeed * dt;
        const py = p.y + Math.sin(st.time * 3 + p.phase) * 8;
        const d = Math.hypot(p.x - sub.x, py - sub.y);
        if (sub.boosting && d < 145) { p.x = lerp(p.x, sub.x, dt * 6); p.y = lerp(p.y, sub.y, dt * 6); }
        if (d <= sub.r + p.r + 8) {
          ab.pearls.splice(i, 1); ab.pearlsCollected++;
          if (p.kind === 'nautilus') {
            st.scores[0] += 50; sub.shieldT = Math.max(sub.shieldT, 5.0);
            ab.sonarRings.push({ x: sub.x, y: sub.y, r: 10, maxR: 340, life: 1.0 });
            global.WhyntAudio.powerUpGood();
            addPopup(sub.x, sub.y - 28, 'GOLDEN NAUTILUS +50', '#F6C868', 1.25);
            burstParticles(sub.x, sub.y, '#F6C868', 20, 60, 220, 0, 2.5, 5.5, true);
          } else if (p.kind === 'shield') {
            if (sub.hull < sub.maxHull) sub.hull++;
            sub.shieldT = Math.max(sub.shieldT, 6.0);
            global.WhyntAudio.bubblePop(1.3);
            addPopup(sub.x, sub.y - 24, 'BUBBLE SHIELD', '#7EE8F5', 1.15);
            burstParticles(sub.x, sub.y, '#7EE8F5', 14, 50, 180, -30, 2, 5, true);
          } else {
            ab.combo = Math.min(8, ab.combo + 1); ab.comboT = 2.2;
            const pts = 5 * Math.min(4, 1 + Math.floor(ab.combo / 3));
            st.scores[0] += pts;
            global.WhyntAudio.pearlChime(ab.combo);
            addPopup(p.x, py - 12, `+${pts}`, '#F6D58E', 0.95);
            burstParticles(p.x, py, '#F6D58E', 8, 40, 140, -20, 2, 4, true);
          }
          syncHud(0, ABYSS_BIOMES[ab.biomeIdx].name);
        } else if (p.x < -60) ab.pearls.splice(i, 1);
      }

      for (let i = ab.hazards.length - 1; i >= 0; i--) {
        const hz = ab.hazards[i];
        hz.x -= ab.scrollSpeed * (hz.kind === 'jelly' ? 0.85 : 1.0) * dt;
        hz.y = hz.baseY + Math.sin(st.time * (hz.kind === 'jelly' ? 2.4 : 1.6) + hz.phase) * (hz.kind === 'jelly' ? 44 : 10);
        const d = Math.hypot(hz.x - sub.x, hz.y - sub.y);
        if (d < sub.r + hz.r - 4 && !st.matchOver) {
          if (sub.shieldT > 0) {
            ab.hazards.splice(i, 1); sub.shieldT = 0; sub.invuln = 1.0;
            global.WhyntAudio.bubblePop(0.8);
            addRing(sub.x, sub.y, 92, '#7EE8F5');
            addPopup(sub.x, sub.y - 24, 'SHIELD ABSORBED', '#7EE8F5', 1.1);
          } else if (sub.invuln <= 0) {
            ab.hazards.splice(i, 1); sub.hull = Math.max(0, sub.hull - 1); sub.invuln = 1.5; ab.combo = 0;
            addShake(11, 0.28); global.WhyntAudio.bombBlast();
            burstParticles(sub.x, sub.y, '#EA5833', 18, 80, 260, 0, 2.5, 6, false);
            addPopup(sub.x, sub.y - 22, 'HULL HIT!', '#EA5833', 1.2);
            if (sub.hull <= 0) {
              const depthPts = Math.floor(ab.depthM);
              st.scores[0] += depthPts;
              finishMatch({
                winnerIndex: 0, stageName: ABYSS_BIOMES[ab.biomeIdx].name,
                statText: `Depth ${depthPts}m · ${ab.pearlsCollected} pearls · Total Score ${st.scores[0]}`,
                recordCandidate: { raw: st.scores[0], label: `${st.scores[0]} PTS`, holder: st.roster[0].name }
              });
            }
          }
        } else if (hz.x < -80) ab.hazards.splice(i, 1);
      }

      ab.kelp.forEach((k) => { k.x -= ab.scrollSpeed * (k.layer === 0 ? 0.35 : 0.62) * dt; if (k.x < -80) k.x = view.w + 90 + Math.random() * 120; });
      ab.fish.forEach((f) => { f.x -= (ab.scrollSpeed * 0.38 + f.spd) * dt; if (f.x < -30) { f.x = view.w + 30; f.y = 110 + Math.random() * (view.h - 220); } });
      ab.bubbles.forEach((b) => { b.y -= b.vy * dt; b.x -= ab.scrollSpeed * 0.22 * dt; if (b.y < -12 || b.x < -12) { b.x = Math.random() * (view.w + 100); b.y = view.h + 12; } });
      for (let i = ab.sonarRings.length - 1; i >= 0; i--) { ab.sonarRings[i].r += dt * 360; ab.sonarRings[i].life -= dt * 0.85; if (ab.sonarRings[i].life <= 0) ab.sonarRings.splice(i, 1); }

      syncTimer(`${Math.floor(ab.depthM)}m · ${'♥'.repeat(sub.hull)}${'♡'.repeat(sub.maxHull - sub.hull)}`, sub.hull === 1, sub.shieldT > 0, ABYSS_BIOMES[ab.biomeIdx].name.split(' ')[0]);
    }

    function renderAbyss() {
      const ab = st.abyss;
      const sub = ab.sub;
      const w = view.w, h = view.h;
      const bm = ABYSS_BIOMES[ab.biomeIdx];

      // Deep ocean gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, `rgb(${bm.top[0]}, ${bm.top[1]}, ${bm.top[2]})`);
      bg.addColorStop(0.52, `rgb(${bm.mid[0]}, ${bm.mid[1]}, ${bm.mid[2]})`);
      bg.addColorStop(1, `rgb(${bm.bot[0]}, ${bm.bot[1]}, ${bm.bot[2]})`);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Shimmering sunlit water surface band at top
      const surfG = ctx.createLinearGradient(0, 0, 0, 74);
      surfG.addColorStop(0, `rgba(170, 248, 255, ${bm.rays * 1.15})`);
      surfG.addColorStop(1, 'rgba(170, 248, 255, 0)');
      ctx.fillStyle = surfG; ctx.fillRect(0, 0, w, 74);

      // Distant parallax underwater basalt rock spires (matching cover_abyss.webp!)
      const drawRockLayer = (speed, baseH, amp, col) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(0, h);
        const off = ab.canyonScroll * speed;
        for (let x = 0; x <= w + 60; x += 56) {
          const sx = x + off;
          const ridge = Math.sin(sx * 0.0042) * amp + Math.cos(sx * 0.011) * (amp * 0.45) + Math.sin(sx * 0.023) * (amp * 0.18);
          ctx.lineTo(x, h - baseH - ridge);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      };
      drawRockLayer(0.16, 130, 62, 'rgba(7, 30, 42, 0.52)');
      drawRockLayer(0.32, 68, 38, 'rgba(5, 22, 32, 0.80)');

      // Volumetric turquoise sun god-rays pouring through the canyon
      if (bm.rays > 0.02) {
        ctx.save();
        for (let i = 0; i < 7; i++) {
          const rx = ((i * w * 0.19 - st.time * 16) % (w + 300) + (w + 300)) % (w + 300) - 90;
          const sway = Math.sin(st.time * 0.65 + i * 1.4) * 30;
          const rg = ctx.createLinearGradient(rx, 0, rx - 95, h * 0.94);
          rg.addColorStop(0, `rgba(155, 245, 255, ${bm.rays})`);
          rg.addColorStop(0.6, `rgba(135, 240, 255, ${bm.rays * 0.22})`);
          rg.addColorStop(1, 'rgba(135, 240, 255, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(rx - 20, 0); ctx.lineTo(rx + 48, 0);
          ctx.lineTo(rx - 28 + sway, h); ctx.lineTo(rx - 142 + sway, h);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // Background ambient glowing reef fish shoal
      ab.fish.forEach((f) => {
        const fy = f.y + Math.sin(st.time * 2.4 + f.phase) * 7;
        ctx.fillStyle = 'rgba(145, 238, 255, 0.22)';
        ctx.beginPath(); ctx.ellipse(f.x, fy, f.sz * 1.6, f.sz * 0.65, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(f.x + f.sz * 1.4, fy); ctx.lineTo(f.x + f.sz * 2.4, fy - f.sz * 0.7); ctx.lineTo(f.x + f.sz * 2.4, fy + f.sz * 0.7); ctx.closePath(); ctx.fill();
      });

      // Parallax swaying kelp with sculpted leaf blades
      ab.kelp.forEach((k) => {
        ctx.save();
        ctx.strokeStyle = k.layer === 0 ? 'rgba(8, 44, 46, 0.62)' : 'rgba(12, 62, 58, 0.82)';
        ctx.lineWidth = k.w * 0.55; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(k.x, h + 10);
        const s1 = Math.sin(st.time * 1.6 + k.phase) * 24;
        const s2 = Math.cos(st.time * 1.3 + k.phase) * 32;
        ctx.bezierCurveTo(k.x + s1, h - k.h * 0.35, k.x - s2, h - k.h * 0.7, k.x + s1 * 0.8, h - k.h);
        ctx.stroke(); ctx.restore();
      });

      // Rising glass bubbles
      ab.bubbles.forEach((b) => {
        const bx = b.x + Math.sin(st.time * 2.2 + b.phase) * 4;
        ctx.beginPath(); ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(155, 244, 255, 0.14)'; ctx.fill();
        ctx.strokeStyle = 'rgba(195, 248, 255, 0.54)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc(bx - b.r * 0.3, b.y - b.r * 0.3, Math.max(0.7, b.r * 0.25), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'; ctx.fill();
      });

      ab.sonarRings.forEach((sr) => {
        ctx.beginPath(); ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(126, 232, 245, ${sr.life * 0.55})`; ctx.lineWidth = 2.4; ctx.stroke();
      });

      // Glowing Golden Pearls & Relics
      ab.pearls.forEach((p) => {
        const py = p.y + Math.sin(st.time * 3 + p.phase) * 8;
        ctx.save();
        if (p.kind === 'nautilus') {
          ctx.beginPath(); ctx.arc(p.x, py, p.r * 2.0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(246, 200, 104, 0.26)'; ctx.fill();
          const ng = ctx.createRadialGradient(p.x - 4, py - 4, 2, p.x, py, p.r);
          ng.addColorStop(0, '#FFFDF2'); ng.addColorStop(0.55, '#F6C868'); ng.addColorStop(1, '#9E6214');
          ctx.beginPath(); ctx.arc(p.x, py, p.r, 0, Math.PI * 2); ctx.fillStyle = ng; ctx.fill();
          ctx.strokeStyle = '#FFF7DE'; ctx.lineWidth = 1.6; ctx.stroke();
        } else if (p.kind === 'shield') {
          ctx.beginPath(); ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(126, 232, 245, 0.26)'; ctx.fill();
          ctx.strokeStyle = '#8BF3FF'; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.arc(p.x - 4, py - 4, 4, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(p.x, py, p.r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(246, 213, 142, 0.18)'; ctx.fill();
          const pg = ctx.createRadialGradient(p.x - 3, py - 3, 1, p.x, py, p.r);
          pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.55, '#F6D58E'); pg.addColorStop(1, '#B87B1F');
          ctx.beginPath(); ctx.arc(p.x, py, p.r, 0, Math.PI * 2); ctx.fillStyle = pg; ctx.fill();
        }
        ctx.restore();
      });

      // Bioluminescent Ribbed Jellyfish & Anchored Sea Mines (matching cover_abyss.webp!)
      ab.hazards.forEach((hz) => {
        ctx.save(); ctx.translate(hz.x, hz.y);
        if (hz.kind === 'jelly') {
          const pulse = Math.sin(st.time * 4.5 + hz.phase);
          const rx = hz.r * (1 + pulse * 0.12), ry = hz.r * (0.88 - pulse * 0.1);
          const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, hz.r * 2.1);
          aura.addColorStop(0, 'rgba(110, 224, 255, 0.34)'); aura.addColorStop(1, 'rgba(110, 224, 255, 0)');
          ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, hz.r * 2.1, 0, Math.PI * 2); ctx.fill();
          // Translucent ribbed bell dome
          const domeG = ctx.createRadialGradient(0, -ry * 0.45, 2, 0, 0, rx);
          domeG.addColorStop(0, 'rgba(210, 252, 255, 0.78)');
          domeG.addColorStop(0.55, 'rgba(104, 204, 248, 0.44)');
          domeG.addColorStop(1, 'rgba(64, 144, 224, 0.25)');
          ctx.beginPath(); ctx.ellipse(0, -2, rx, ry, 0, Math.PI, 0); ctx.closePath();
          ctx.fillStyle = domeG; ctx.fill();
          ctx.strokeStyle = 'rgba(190, 248, 255, 0.9)'; ctx.lineWidth = 1.6; ctx.stroke();
          // Inner glowing ribs
          ctx.strokeStyle = 'rgba(220, 254, 255, 0.5)'; ctx.lineWidth = 1;
          for (let rb = -1; rb <= 1; rb++) {
            ctx.beginPath(); ctx.moveTo(0, -ry); ctx.quadraticCurveTo(rb * rx * 0.55, -ry * 0.4, rb * rx * 0.48, -2); ctx.stroke();
          }
          // Silk bioluminescent tentacles
          for (let t = -2; t <= 2; t++) {
            ctx.beginPath(); ctx.moveTo(t * 6.5, 0);
            ctx.quadraticCurveTo(t * 6.5 + Math.sin(st.time * 5 + t + hz.phase) * 9, 22, t * 5 + Math.cos(st.time * 4 + t) * 9, 44);
            ctx.strokeStyle = 'rgba(155, 240, 255, 0.72)'; ctx.lineWidth = 1.3; ctx.stroke();
          }
        } else {
          ctx.strokeStyle = 'rgba(243, 239, 230, 0.16)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(0, hz.r); ctx.lineTo(0, h - hz.y); ctx.stroke(); ctx.setLineDash([]);
          const blink = 0.5 + 0.5 * Math.sin(st.time * 7 + hz.phase);
          ctx.strokeStyle = '#5B5246'; ctx.lineWidth = 3.2;
          for (let s = 0; s < 8; s++) {
            const a = (s / 8) * Math.PI * 2 + st.time * 0.35;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * (hz.r - 2), Math.sin(a) * (hz.r - 2));
            ctx.lineTo(Math.cos(a) * (hz.r + 8), Math.sin(a) * (hz.r + 8)); ctx.stroke();
          }
          const mg = ctx.createRadialGradient(-6, -6, 2, 0, 0, hz.r);
          mg.addColorStop(0, '#443E38'); mg.addColorStop(1, '#12100E');
          ctx.beginPath(); ctx.arc(0, 0, hz.r, 0, Math.PI * 2); ctx.fillStyle = mg; ctx.fill();
          ctx.strokeStyle = `rgba(234, 88, 51, ${0.4 + blink * 0.6})`; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(234, 88, 51, ${0.55 + blink * 0.45})`; ctx.fill();
        }
        ctx.restore();
      });

      // DETAILED RIVETED ANTIQUE-BRASS BATHYSPHERE (matching cover_abyss.webp!)
      ctx.save();
      ctx.translate(sub.x, sub.y);
      ctx.rotate(sub.angle);
      if (sub.invuln > 0 && Math.floor(st.time * 16) % 2 === 0) ctx.globalAlpha = 0.52;

      // Twin Volumetric Warm Golden Headlight Cones!
      const coneLen = 260 + ab.biomeIdx * 75;
      [-7, 7].forEach((ly) => {
        const cg = ctx.createLinearGradient(28, ly, coneLen, ly * 2);
        cg.addColorStop(0, `rgba(255, 220, 138, ${0.44 + ab.biomeIdx * 0.08})`);
        cg.addColorStop(0.55, `rgba(246, 200, 104, ${0.14 + ab.biomeIdx * 0.04})`);
        cg.addColorStop(1, 'rgba(246, 200, 104, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(28, ly - 3); ctx.lineTo(coneLen, ly - 56);
        ctx.lineTo(coneLen, ly + 56); ctx.lineTo(28, ly + 3);
        ctx.closePath(); ctx.fill();
      });

      // Ducted rear brass propeller & fin
      ctx.fillStyle = '#6E4C1B';
      ctx.beginPath(); ctx.roundRect(-42, -14, 12, 28, 4); ctx.fill();
      const propH = 8 + Math.abs(Math.sin(st.time * (sub.boosting ? 42 : 20))) * 12;
      ctx.fillStyle = '#E8B858'; ctx.fillRect(-40, -propH / 2, 5, propH);

      // Lower brass ballast pod
      ctx.fillStyle = '#5E4016';
      ctx.beginPath(); ctx.roundRect(-20, 14, 34, 8, 4); ctx.fill();

      // Conning tower + twin brass periscope masts
      ctx.fillStyle = '#9C6D24';
      ctx.beginPath(); ctx.roundRect(-12, -29, 18, 12, 5); ctx.fill();
      ctx.strokeStyle = '#DEA23A'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-6, -29); ctx.lineTo(-6, -39); ctx.moveTo(-1, -29); ctx.lineTo(-1, -35); ctx.stroke();

      // Main Sculpted Riveted Antique-Brass Hull
      const hull = ctx.createRadialGradient(-10, -10, 4, 0, 0, 38);
      hull.addColorStop(0, '#F5CE7A'); hull.addColorStop(0.45, '#B5812D'); hull.addColorStop(0.85, '#593D16'); hull.addColorStop(1, '#2D1E0B');
      ctx.beginPath(); ctx.ellipse(0, 0, 35, 22, 0, 0, Math.PI * 2); ctx.fillStyle = hull; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.52)'; ctx.lineWidth = 1.5; ctx.stroke();

      // Brass structural ribs & rivets along hull
      ctx.strokeStyle = 'rgba(40, 26, 8, 0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-10, 0, 21, -1.1, 1.1); ctx.stroke();
      ctx.fillStyle = '#F6D58E';
      [-18, -6, 6].forEach((rx) => { ctx.beginPath(); ctx.arc(rx, -14, 1.3, 0, Math.PI * 2); ctx.arc(rx, 14, 1.3, 0, Math.PI * 2); ctx.fill(); });

      // Side porthole
      ctx.beginPath(); ctx.arc(-14, 1, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#123A4A'; ctx.fill(); ctx.strokeStyle = '#DEA23A'; ctx.lineWidth = 1.6; ctx.stroke();

      // Large Curved Crystal Front Observation Dome
      const dome = ctx.createRadialGradient(20, -5, 2, 17, 0, 14);
      dome.addColorStop(0, '#8CE8F5'); dome.addColorStop(0.45, '#19495C'); dome.addColorStop(1, '#081E2B');
      ctx.beginPath(); ctx.arc(17, 0, 13.5, 0, Math.PI * 2); ctx.fillStyle = dome; ctx.fill();
      ctx.strokeStyle = '#E8C06C'; ctx.lineWidth = 2.4; ctx.stroke();
      // Curved crystal reflection arc
      ctx.beginPath(); ctx.arc(17, 0, 10, Math.PI * 1.15, Math.PI * 1.68);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();

      // Glowing headlight lamps
      ctx.fillStyle = '#FFF7D6';
      ctx.beginPath(); ctx.arc(27, -7, 2.8, 0, Math.PI * 2); ctx.arc(27, 7, 2.8, 0, Math.PI * 2); ctx.fill();

      if (sub.shieldT > 0) {
        ctx.beginPath(); ctx.arc(0, 0, 44 + Math.sin(st.time * 8) * 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(126, 232, 245, 0.88)'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = 'rgba(126, 232, 245, 0.14)'; ctx.fill();
      }
      ctx.restore();

      // Hydro-Boost gauge
      const bw = 164, bh = 5, bx = w * 0.5 - bw / 2, by = h - 20;
      ctx.fillStyle = 'rgba(243, 239, 230, 0.16)';
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 3); ctx.fill();
      ctx.fillStyle = sub.boosting ? '#F6C868' : '#7EE8F5';
      ctx.beginPath(); ctx.roundRect(bx, by, bw * sub.boostEnergy, bh, 3); ctx.fill();
    }

    /* =================================================================
     * 3. PEARL TIDE (`reef`) — MATCHES cover_reef.webp
     * ================================================================= */
    function initReef() {
      st.reef = {
        timer: 55, targetScore: 30,
        mantas: [
          { x: 0.30, y: 0.70, vx: 0, vy: 0, angle: -Math.PI / 2, dashT: 0, dashCd: 0, stunT: 0, trail: [] },
          { x: 0.70, y: 0.32, vx: 0, vy: 0, angle: Math.PI / 2,  dashT: 0, dashCd: 0, stunT: 0, trail: [] }
        ],
        pearls: [],
        clam: { x: 0.78, y: 0.80, openAmt: 0.35, hasGolden: false },
        jellies: [
          { x: 0.34, y: 0.46, vx: 0.05, vy: 0.03, phase: 0.2 },
          { x: 0.64, y: 0.58, vx: -0.04, vy: -0.03, phase: 2.1 }
        ],
        fish: Array.from({ length: 18 }, (_, i) => ({
          x: Math.random(), y: 0.14 + Math.random() * 0.72,
          spd: 0.028 + Math.random() * 0.038, dir: i % 2 === 0 ? 1 : -1, phase: Math.random() * 6
        })),
        clamT: 4.0, spawnT: 0.2
      };
      for (let i = 0; i < 8; i++) spawnReefPearl(false);
      st.scores = [0, 0];
      syncHud(-1, 'PEARL TIDE');
      syncTimer('55s', false, false, 'CORAL');
      global.WhyntAudio.bubblePop(1.1);
    }

    function spawnReefPearl(golden = false) {
      if (!st.reef) return;
      const cl = st.reef.clam;
      st.reef.pearls.push({
        x: golden ? cl.x : lerp(0.10, 0.90, Math.random()),
        y: golden ? (cl.y - 0.06) : lerp(0.18, 0.84, Math.random()),
        golden, pts: golden ? 5 : 1, r: golden ? 16 : 9,
        phase: Math.random() * Math.PI * 2, life: golden ? 11 : 999
      });
      if (golden) cl.hasGolden = true;
    }

    function triggerMantaDash(slot) {
      const rf = st.reef;
      if (!rf || !rf.mantas[slot]) return;
      const m = rf.mantas[slot];
      if (m.dashCd > 0 || m.stunT > 0) return;
      m.dashT = 0.38; m.dashCd = 1.55;
      global.WhyntAudio.waterDash();
      addRing(m.x * view.w, m.y * view.h, 94, SLOT_COLORS[slot]);
      burstParticles(m.x * view.w, m.y * view.h, '#9CF6FF', 14, 45, 180, 0, 2, 4.8, true);
    }

    function stepReef(dt) {
      const rf = st.reef;
      if (st.netMode === 'guest') return;

      rf.timer = Math.max(0, rf.timer - dt);
      syncTimer(`${Math.ceil(rf.timer)}s`, rf.timer <= 10, rf.timer <= 10, 'TIDE');

      if (rf.timer <= 0 && !st.matchOver) {
        const winIdx = st.scores[0] >= st.scores[1] ? 0 : 1;
        const winner = st.roster[winIdx] || st.roster[0];
        finishMatch({
          winnerIndex: winIdx,
          stageName: st.aiEnabled ? `Reef · ${st.diffMode.toUpperCase()}` : 'Coral Duel',
          statText: `${st.roster[0].name} ${st.scores[0]} – ${st.scores[1]} ${st.roster[1].name} Pearls`,
          recordCandidate: { raw: Math.max(st.scores[0], st.scores[1]), label: `${Math.max(st.scores[0], st.scores[1])} PEARLS`, holder: winner.name }
        });
        return;
      }

      rf.spawnT -= dt;
      if (rf.spawnT <= 0 && rf.pearls.length < 11) { spawnReefPearl(false); rf.spawnT = 0.85; }
      rf.clamT -= dt;
      if (rf.clamT <= 0) {
        spawnReefPearl(true); global.WhyntAudio.sonarPing(); rf.clamT = 8.5;
      }
      const hasGold = rf.pearls.some((p) => p.golden);
      rf.clam.hasGolden = hasGold;
      rf.clam.openAmt = lerp(rf.clam.openAmt, hasGold ? 1.0 : 0.28, dt * 3.5);

      rf.mantas.forEach((m, idx) => {
        if (m.dashT > 0) m.dashT = Math.max(0, m.dashT - dt);
        if (m.dashCd > 0) m.dashCd = Math.max(0, m.dashCd - dt);
        if (m.stunT > 0) { m.stunT = Math.max(0, m.stunT - dt); return; }

        let tx = null, ty = null, dx = 0, dy = 0;
        if (idx === 0) {
          if (st.keys.has('w') || (st.aiEnabled && st.keys.has('arrowup'))) dy -= 1;
          if (st.keys.has('s') || (st.aiEnabled && st.keys.has('arrowdown'))) dy += 1;
          if (st.keys.has('a') || (st.aiEnabled && st.keys.has('arrowleft'))) dx -= 1;
          if (st.keys.has('d') || (st.aiEnabled && st.keys.has('arrowright'))) dx += 1;
          if (dx === 0 && dy === 0 && st.pointer.active) { tx = st.pointer.x; ty = st.pointer.y; }
        } else if (st.aiEnabled) {
          const diff = normalizeDiff(st.diffMode);
          let best = null, bestScore = -1e9;
          rf.pearls.forEach((p) => {
            const d = Math.hypot(p.x - m.x, p.y - m.y);
            const val = (p.golden ? 4.2 : 1.0) / (d + 0.08);
            if (val > bestScore) { bestScore = val; best = p; }
          });
          if (best) {
            const aiSpd = diff === 'sharp' ? 0.96 : (diff === 'balanced' ? 0.78 : 0.62);
            const ang = Math.atan2(best.y - m.y, best.x - m.x);
            dx = Math.cos(ang) * aiSpd; dy = Math.sin(ang) * aiSpd;
            if (best.golden && m.dashCd <= 0 && Math.hypot(best.x - m.x, best.y - m.y) < 0.25 && diff !== 'chill') triggerMantaDash(1);
          }
        } else if (st.netMode === 'host' && st.remoteInput[1]) {
          const ri = st.remoteInput[1];
          if (typeof ri.nx === 'number' && typeof ri.ny === 'number') { tx = 1 - ri.nx; ty = 1 - ri.ny; }
          if (ri.dash) { triggerMantaDash(1); ri.dash = false; }
        } else {
          if (st.keys.has('arrowup')) dy -= 1;
          if (st.keys.has('arrowdown')) dy += 1;
          if (st.keys.has('arrowleft')) dx -= 1;
          if (st.keys.has('arrowright')) dx += 1;
        }

        const speed = m.dashT > 0 ? 0.62 : 0.34;
        if (tx !== null && ty !== null) {
          const d = Math.hypot(tx - m.x, ty - m.y);
          if (d > 0.015) {
            m.vx = lerp(m.vx, ((tx - m.x) / d) * speed * Math.min(1, d * 7), dt * 8);
            m.vy = lerp(m.vy, ((ty - m.y) / d) * speed * Math.min(1, d * 7), dt * 8);
          } else { m.vx *= Math.pow(0.05, dt); m.vy *= Math.pow(0.05, dt); }
        } else if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy) || 1;
          m.vx = lerp(m.vx, (dx / len) * speed, dt * 8); m.vy = lerp(m.vy, (dy / len) * speed, dt * 8);
        } else { m.vx *= Math.pow(0.08, dt); m.vy *= Math.pow(0.08, dt); }

        m.x = clamp(m.x + m.vx * dt, 0.06, 0.94); m.y = clamp(m.y + m.vy * dt, 0.14, 0.91);
        if (Math.hypot(m.vx, m.vy) > 0.02) {
          const targetAng = Math.atan2(m.vy, m.vx);
          let diffAng = targetAng - m.angle;
          while (diffAng > Math.PI) diffAng -= Math.PI * 2;
          while (diffAng < -Math.PI) diffAng += Math.PI * 2;
          m.angle += diffAng * Math.min(1, dt * 11);
        }
        m.trail.push({ x: m.x, y: m.y });
        if (m.trail.length > 16) m.trail.shift();
      });

      for (let i = rf.pearls.length - 1; i >= 0; i--) {
        const p = rf.pearls[i];
        p.life -= dt; if (p.life <= 0) { rf.pearls.splice(i, 1); continue; }
        for (let idx = 0; idx < 2; idx++) {
          const m = rf.mantas[idx];
          const d = Math.hypot((p.x - m.x) * view.w, (p.y - m.y) * view.h);
          if (m.dashT > 0 && d < 140) { p.x = lerp(p.x, m.x, dt * 7); p.y = lerp(p.y, m.y, dt * 7); }
          if (d < 30 + p.r) {
            st.scores[idx] += p.pts;
            global.WhyntAudio.pearlChime(p.golden ? 5 : 2);
            addPopup(p.x * view.w, p.y * view.h - 14, p.golden ? 'GIANT PEARL +5' : '+1', p.golden ? '#F6C868' : SLOT_COLORS[idx], p.golden ? 1.24 : 0.95);
            burstParticles(p.x * view.w, p.y * view.h, p.golden ? '#F6C868' : SLOT_COLORS[idx], p.golden ? 18 : 8, 50, 180, 0, 2, 5, true);
            syncHud(idx, `${st.scores[0]} – ${st.scores[1]}`);
            rf.pearls.splice(i, 1);
            if (st.scores[idx] >= rf.targetScore && !st.matchOver) {
              const winner = st.roster[idx] || st.roster[0];
              finishMatch({
                winnerIndex: idx, stageName: st.aiEnabled ? `Reef · ${st.diffMode.toUpperCase()}` : 'Coral Duel',
                statText: `${winner.name} reached ${rf.targetScore} pearls first!`,
                recordCandidate: { raw: st.scores[idx], label: `${st.scores[idx]} PEARLS`, holder: winner.name }
              });
            }
            break;
          }
        }
      }

      rf.jellies.forEach((j) => {
        j.x += j.vx * dt; j.y += j.vy * dt;
        if (j.x < 0.09 || j.x > 0.91) j.vx *= -1;
        if (j.y < 0.18 || j.y > 0.86) j.vy *= -1;
        rf.mantas.forEach((m) => {
          const d = Math.hypot((j.x - m.x) * view.w, (j.y - m.y) * view.h);
          if (d < 36 && m.stunT <= 0 && m.dashT <= 0) {
            m.stunT = 0.65; m.vx = (m.x - j.x) * 3.5; m.vy = (m.y - j.y) * 3.5;
            global.WhyntAudio.errorBuzz();
            addPopup(m.x * view.w, m.y * view.h - 20, 'STUNG!', '#A8EFFF', 1.05);
          }
        });
      });

      rf.fish.forEach((f) => { f.x += f.spd * f.dir * dt; if (f.x > 1.08) f.x = -0.08; if (f.x < -0.08) f.x = 1.08; });
    }

    function renderReef() {
      const rf = st.reef;
      const w = view.w, h = view.h;
      const flipGuest = st.netMode === 'guest' && st.localSlot === 1;
      const sx = (nx) => (flipGuest ? 1 - nx : nx) * w;
      const sy = (ny) => (flipGuest ? 1 - ny : ny) * h;

      // Sunlit Turquoise Coral Sanctuary Gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#146E7D');
      bg.addColorStop(0.45, '#0C3E52');
      bg.addColorStop(0.84, '#082534');
      bg.addColorStop(1, '#123842');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Sunlit Surface God-Rays
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const rx = w * (0.16 + i * 0.18) + Math.sin(st.time * 0.7 + i) * 24;
        const rg = ctx.createLinearGradient(rx, 0, rx - 40, h * 0.85);
        rg.addColorStop(0, 'rgba(185, 252, 255, 0.24)'); rg.addColorStop(1, 'rgba(185, 252, 255, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.moveTo(rx - 22, 0); ctx.lineTo(rx + 36, 0); ctx.lineTo(rx - 20, h); ctx.lineTo(rx - 96, h); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Sculpted Sandy Seabed with Shimmering Aqua-Gold Water Caustics (matching cover_reef.webp!)
      const sandG = ctx.createLinearGradient(0, h * 0.76, 0, h);
      sandG.addColorStop(0, 'rgba(20, 74, 84, 0)');
      sandG.addColorStop(0.45, 'rgba(32, 92, 98, 0.42)');
      sandG.addColorStop(1, 'rgba(46, 114, 112, 0.65)');
      ctx.fillStyle = sandG; ctx.fillRect(0, h * 0.76, w, h * 0.24);

      ctx.save();
      ctx.strokeStyle = 'rgba(180, 250, 255, 0.14)'; ctx.lineWidth = 1.5;
      for (let r = 0; r < 6; r++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 26) {
          const y = h * (0.14 + r * 0.15) + Math.sin(x * 0.015 + st.time * 1.5 + r * 1.4) * 13;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Coral Reef Formations along seafloor corners
      const drawCoral = (cx, cy, r, col) => {
        ctx.save(); ctx.fillStyle = col;
        for (let b = -2; b <= 2; b++) {
          const sway = Math.sin(st.time * 1.4 + b + cx * 0.01) * 5;
          ctx.beginPath();
          ctx.ellipse(cx + b * r * 0.34 + sway, cy - r * (0.55 - Math.abs(b) * 0.08), r * 0.22, r * 0.62, b * 0.26, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawCoral(w * 0.08, h - 6, 54, 'rgba(218, 108, 92, 0.36)');
      drawCoral(w * 0.16, h - 4, 42, 'rgba(222, 174, 110, 0.28)');
      drawCoral(w * 0.92, h - 6, 56, 'rgba(234, 96, 78, 0.38)');
      drawCoral(w * 0.84, h - 4, 44, 'rgba(68, 198, 175, 0.28)');

      // Giant Scalloped Golden Pearl Clam (matching cover_reef.webp!)
      const clx = sx(rf.clam.x), cly = sy(rf.clam.y);
      ctx.save(); ctx.translate(clx, cly);
      // Lower shell saucer
      const shG = ctx.createRadialGradient(0, 6, 4, 0, 6, 46);
      shG.addColorStop(0, '#FFF4DA'); shG.addColorStop(0.55, '#CFA878'); shG.addColorStop(1, '#5D442B');
      ctx.fillStyle = shG;
      ctx.beginPath(); ctx.ellipse(0, 8, 44, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 244, 220, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
      // Upper scalloped fan lid opening gracefully
      ctx.save();
      ctx.scale(1, 0.35 + rf.clam.openAmt * 0.65);
      ctx.beginPath(); ctx.arc(0, 0, 42, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = shG; ctx.fill(); ctx.stroke();
      // Shell ribs
      ctx.strokeStyle = 'rgba(92, 64, 38, 0.42)'; ctx.lineWidth = 1.3;
      for (let rb = -3; rb <= 3; rb++) {
        const a = -Math.PI / 2 + rb * 0.32;
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.stroke();
      }
      ctx.restore();
      if (rf.clam.hasGolden) {
        ctx.beginPath(); ctx.arc(0, -14, 34 + Math.sin(st.time * 5) * 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(246, 200, 104, 0.24)'; ctx.fill();
      }
      ctx.restore();

      // Ambient Reef Fish Shoal
      rf.fish.forEach((f) => {
        const fx = f.x * w, fy = f.y * h + Math.sin(st.time * 2.5 + f.phase) * 8;
        ctx.save(); ctx.translate(fx, fy); ctx.scale(f.dir, 1);
        ctx.fillStyle = 'rgba(182, 242, 248, 0.24)';
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-14, -4); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      });

      // Pearls & Radiant Giant Golden Pearls
      rf.pearls.forEach((p) => {
        const px = sx(p.x), py = sy(p.y) + Math.sin(st.time * 3 + p.phase) * 5;
        if (p.golden) {
          ctx.beginPath(); ctx.arc(px, py, p.r * (2.1 + Math.sin(st.time * 5) * 0.25), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(246, 200, 104, 0.28)'; ctx.fill();
        }
        const pg = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, p.r);
        pg.addColorStop(0, '#FFFFFF');
        pg.addColorStop(0.5, p.golden ? '#FCE29B' : '#CCF6FC');
        pg.addColorStop(1, p.golden ? '#B8781A' : '#3C92A8');
        ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fillStyle = pg; ctx.fill();
      });

      // Bioluminescent Jellyfish
      rf.jellies.forEach((j) => {
        const jx = sx(j.x), jy = sy(j.y);
        ctx.save(); ctx.translate(jx, jy);
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fillStyle = 'rgba(168, 239, 255, 0.14)'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = 'rgba(176, 134, 255, 0.45)'; ctx.fill();
        ctx.strokeStyle = '#B8F4FF'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
      });

      // SCULPTED BIOLUMINESCENT VEINED MANTA RAYS (matching cover_reef.webp!)
      rf.mantas.forEach((m, idx) => {
        const mx = sx(m.x), my = sy(m.y);
        const isAqua = idx === 0;
        const primary = isAqua ? '#3AD8E2' : '#EA6B46';
        const darkWing = isAqua ? '#114A68' : '#7D2818';
        const glowVein = isAqua ? '#B6FFFF' : '#FFD3B6';
        const ang = flipGuest ? m.angle + Math.PI : m.angle;

        if (m.trail.length >= 2) {
          ctx.save(); ctx.beginPath();
          m.trail.forEach((pt, ti) => { const tx = sx(pt.x), ty = sy(pt.y); if (ti === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty); });
          ctx.strokeStyle = primary; ctx.globalAlpha = m.dashT > 0 ? 0.72 : 0.36;
          ctx.lineWidth = m.dashT > 0 ? 6.5 : 3.2; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        }

        if (m.dashT > 0) {
          ctx.beginPath(); ctx.arc(mx, my, 48, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(165, 250, 255, 0.78)'; ctx.lineWidth = 2.2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
        }

        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
        if (m.stunT > 0) ctx.globalAlpha = 0.5;
        const flap = Math.sin(st.time * (m.dashT > 0 ? 15 : 7) + idx) * 7;
        const wg = ctx.createRadialGradient(8, 0, 4, 0, 0, 34);
        wg.addColorStop(0, glowVein); wg.addColorStop(0.45, primary); wg.addColorStop(1, darkWing);
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(30, -3);
        ctx.quadraticCurveTo(2, -34 - flap, -24, -7);
        ctx.quadraticCurveTo(-16, 0, -24, 7);
        ctx.quadraticCurveTo(2, 34 + flap, 30, 3);
        ctx.quadraticCurveTo(24, 0, 30, -3);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(225, 255, 255, 0.8)'; ctx.lineWidth = 1.4; ctx.stroke();

        // Bioluminescent dorsal wing markings & luminous vein highlights
        ctx.strokeStyle = glowVein; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(12, -5); ctx.quadraticCurveTo(0, -18 - flap * 0.4, -12, -12);
        ctx.moveTo(12, 5); ctx.quadraticCurveTo(0, 18 + flap * 0.4, -12, 12);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(16, -5, 2.2, 0, Math.PI * 2); ctx.arc(16, 5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        const p = st.roster[idx];
        ctx.save(); ctx.font = '700 10.5px "IBM Plex Mono", monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(243, 239, 230, 0.9)'; ctx.fillText(p ? p.name : `P${idx + 1}`, mx, my + 36); ctx.restore();
      });
    }

    /* =================================================================
     * SHARED LIFECYCLE, INPUTS & SYNC
     * ================================================================= */
    function initMatch({ gameId, roster, aiEnabled, diffMode, netMode = 'local', localSlot = 0 }) {
      resize();
      st.active = true; st.paused = false; st.gameId = gameId;
      st.roster = roster; st.aiEnabled = !!aiEnabled; st.diffMode = normalizeDiff(diffMode);
      st.netMode = netMode; st.localSlot = localSlot; st.time = 0; st.matchOver = false;
      st.hitstop = 0; st.shakeTime = 0; st.flashAlpha = 0;
      st.popups = []; st.particles = []; st.rings = []; st.remoteInput = [null, null];

      if (gameId === 'slice') initSlice();
      else if (gameId === 'abyss') initAbyss();
      else if (gameId === 'reef') initReef();
    }

    function step(dt) {
      if (!st.active || st.paused) return;
      st.time += dt;
      if (st.shakeTime > 0) st.shakeTime = Math.max(0, st.shakeTime - dt);
      if (st.flashAlpha > 0) st.flashAlpha = Math.max(0, st.flashAlpha - dt * 2.2);
      if (st.hitstop > 0) { st.hitstop = Math.max(0, st.hitstop - dt); return; }

      if (st.gameId === 'slice' && st.slice) stepSlice(dt);
      else if (st.gameId === 'abyss' && st.abyss) stepAbyss(dt);
      else if (st.gameId === 'reef' && st.reef) stepReef(dt);

      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
        if (p.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.rings.length - 1; i >= 0; i--) {
        const r = st.rings[i]; r.r = lerp(r.r, r.maxR, dt * 8); r.life -= dt * 2.2;
        if (r.life <= 0) st.rings.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i--) {
        const pop = st.popups[i]; pop.y += pop.vy * dt; pop.life -= dt * 1.15;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }
    }

    function render() {
      if (!st.active) return;
      ctx.save(); ctx.scale(view.dpr, view.dpr);
      if (st.shakeTime > 0) {
        const m = st.shakeMag * (st.shakeTime / 0.25);
        ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
      }

      if (st.gameId === 'slice' && st.slice) renderSlice();
      else if (st.gameId === 'abyss' && st.abyss) renderAbyss();
      else if (st.gameId === 'reef' && st.reef) renderReef();

      st.rings.forEach((r) => {
        ctx.save(); ctx.globalAlpha = clamp(r.life, 0, 1);
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = r.color; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
      });
      st.particles.forEach((p) => {
        ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1);
        const rad = Math.max(0.8, p.r * p.life);
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
        if (p.glossy && rad > 1.8) {
          ctx.beginPath(); ctx.arc(p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'; ctx.fill();
        }
        ctx.restore();
      });
      st.popups.forEach((pop) => {
        ctx.save(); ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${Math.round(17 * pop.scale)}px "Bricolage Grotesque", sans-serif`;
        ctx.fillStyle = 'rgba(10, 9, 8, 0.85)'; ctx.fillText(pop.text, pop.x + 1.5, pop.y + 2);
        ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
      });
      if (st.flashAlpha > 0.01) {
        ctx.fillStyle = st.flashColor; ctx.globalAlpha = st.flashAlpha; ctx.fillRect(0, 0, view.w, view.h);
      }
      ctx.restore();
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (!st.active || st.paused || st.matchOver) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      st.pointer.down = true; st.pointer.active = true; st.pointer.x = x / view.w; st.pointer.y = y / view.h;
      if (st.gameId === 'slice' && st.slice) st.slice.trail.push({ x, y, life: 1.0 });
      else if (st.gameId === 'reef') {
        if (st.netMode === 'guest' && hooks.onNetInput) hooks.onNetInput({ a: 'reef', nx: st.pointer.x, ny: st.pointer.y, dash: true });
        else triggerMantaDash(0);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!st.active || st.paused || st.matchOver) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      st.pointer.active = true; st.pointer.x = x / view.w; st.pointer.y = y / view.h;
      if (st.gameId === 'slice' && st.slice && (st.pointer.down || e.buttons > 0)) {
        const tr = st.slice.trail;
        const prev = tr.length ? tr[tr.length - 1] : null;
        tr.push({ x, y, life: 1.0 }); if (tr.length > 22) tr.shift();
        if (prev) applySliceSegment(prev.x, prev.y, x, y);
      } else if (st.gameId === 'reef' && st.netMode === 'guest' && hooks.onNetInput) {
        hooks.onNetInput({ a: 'reef', nx: st.pointer.x, ny: st.pointer.y });
      }
    });

    window.addEventListener('pointerup', () => { st.pointer.down = false; });

    window.addEventListener('keydown', (e) => {
      if (!st.active || st.paused || st.matchOver) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const k = e.key.toLowerCase();
      st.keys.add(k);
      if (k === ' ' && st.gameId === 'slice' && st.slice) {
        e.preventDefault();
        const sy = view.h * (0.36 + Math.random() * 0.24);
        st.slice.trail = [
          { x: view.w * 0.08, y: sy + 32, life: 1.0 },
          { x: view.w * 0.50, y: sy, life: 1.0 },
          { x: view.w * 0.92, y: sy - 32, life: 1.0 }
        ];
        applySliceSegment(view.w * 0.08, sy + 32, view.w * 0.92, sy - 32);
      } else if (k === ' ' && st.gameId === 'reef') {
        e.preventDefault();
        if (st.netMode === 'guest' && hooks.onNetInput) hooks.onNetInput({ a: 'reef', dash: true });
        else triggerMantaDash(0);
      } else if (k === 'enter' && st.gameId === 'reef' && !st.aiEnabled && st.netMode === 'local') {
        e.preventDefault(); triggerMantaDash(1);
      }
    });

    window.addEventListener('keyup', (e) => { st.keys.delete(e.key.toLowerCase()); });

    function applyRemoteInput(slot, msg) {
      if (!st.active || st.paused || st.matchOver || !msg) return;
      if (msg.a === 'reef' && slot >= 0 && slot < 2) st.remoteInput[slot] = Object.assign(st.remoteInput[slot] || {}, msg);
    }
    function getNetSnapshot() { return { g: st.gameId, d: st.reef, sc: st.scores.slice() }; }
    function applyNetSnapshot(snap) {
      if (!st.active || !snap || snap.g !== st.gameId) return;
      if (st.gameId === 'reef' && snap.d) {
        st.reef = snap.d; if (Array.isArray(snap.sc)) st.scores = snap.sc;
        syncTimer(`${Math.ceil(st.reef.timer)}s`, st.reef.timer <= 10, st.reef.timer <= 10, 'TIDE');
      }
    }

    return {
      state: st, resize, initMatch,
      setDifficulty(d) { st.diffMode = normalizeDiff(d); },
      step, render,
      stop() { st.active = false; st.pointer.down = false; },
      setPaused(f) { st.paused = !!f; },
      applyRemoteInput, getNetSnapshot, applyNetSnapshot
    };
  }

  global.createWhyntWorldsEngine = createWorldsEngine;
})(window);
