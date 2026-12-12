/* =====================================================================
 * WHYNT ATELIER v8 — CINEMATIC ATMOSPHERIC HERO OVERLAY (TRANSPARENT 60FPS)
 * Composites live volumetric light shafts, underwater rising glass bubbles,
 * katana glint sparks, and floating gilded embers directly over the
 * full-bleed studio cover posters for a living, museum-grade Hero Stage.
 * ===================================================================== */
(function (global) {
  'use strict';

  const REELS = [
    {
      gameId: 'slice',
      modes: ['solo'],
      mood: 'blade',
      accent: 'rgba(234, 88, 51, 0.30)',
      edition: 'ARCADE ORIGINAL · 60FPS SLICER',
      label: 'Blade Glass',
      headline: 'Blade Glass',
      sub: 'Razor-sharp fruit slicing with exact-angle split halves, translucent juice bursts, combo hit-stops, and slow-mo starfruit.'
    },
    {
      gameId: 'abyss',
      modes: ['solo'],
      mood: 'ocean',
      accent: 'rgba(41, 182, 196, 0.34)',
      edition: 'UNDERWATER WORLD · DEEP DIVE',
      label: 'Abyssal Drift',
      headline: 'Abyssal Drift',
      sub: 'Pilot a brass bathysphere through volumetric sunbeams, swaying kelp cathedrals, pearl currents, and bioluminescent trenches.'
    },
    {
      gameId: 'reef',
      modes: ['solo', 'multi'],
      mood: 'reef',
      accent: 'rgba(48, 208, 194, 0.32)',
      edition: 'UNDERWATER DUEL · 1–2P',
      label: 'Pearl Tide',
      headline: 'Pearl Tide',
      sub: 'Glide a bioluminescent manta ray across sunlit coral caustics, unleash vortex dashes, and race for golden clam pearls.'
    },
    {
      gameId: 'sudoku',
      modes: ['solo'],
      mood: 'gold',
      accent: 'rgba(222, 162, 58, 0.28)',
      edition: 'BRAIN STUDIO · ZERO TIMER',
      label: 'Atelier Sudoku',
      headline: 'Atelier Sudoku',
      sub: 'Hand-crafted 9×9 logic puzzles with pencil notes, smart row/column/digit illumination, unlimited undo, and instant hints.'
    },
    {
      gameId: 'tile2048',
      modes: ['solo'],
      mood: 'gold',
      accent: 'rgba(222, 162, 58, 0.26)',
      edition: 'BRAIN STUDIO · ZERO TIMER',
      label: 'Glass 2048',
      headline: 'Glass 2048',
      sub: 'Tactile 4×4 enamel tile puzzle with elastic merge cascades, 25-step undo, and swipe or arrow controls.'
    },
    {
      gameId: 'mines',
      modes: ['solo'],
      mood: 'jade',
      accent: 'rgba(68, 168, 125, 0.28)',
      edition: 'BRAIN STUDIO · SAFE FIRST CLICK',
      label: 'Prism Mines',
      headline: 'Prism Mines',
      sub: 'Architectural Minesweeper with guaranteed safe openings, flood-fill cascade reveals, brass pennant flags, and zero timer.'
    },
    {
      gameId: 'cipher',
      modes: ['solo'],
      mood: 'gold',
      accent: 'rgba(222, 162, 58, 0.28)',
      edition: 'BRAIN STUDIO · CODEBREAKER',
      label: 'Cipher Vault',
      headline: 'Cipher Vault',
      sub: 'Decode a hidden 4-mineral sequence using pure logic and precision brass/ivory feedback pins in 8 relaxed turns.'
    },
    {
      gameId: 'connect4',
      modes: ['solo', 'multi'],
      mood: 'blade',
      accent: 'rgba(234, 88, 51, 0.26)',
      edition: 'STRATEGY · ZERO TIMER',
      label: 'Connect 4',
      headline: 'Connect 4',
      sub: 'Relaxed no-timer strategy with falling enamel physics, hover preview, 1P undo, and mid-game board upgrades.'
    },
    {
      gameId: 'pong',
      modes: ['solo', 'multi'],
      mood: 'cobalt',
      accent: 'rgba(82, 148, 216, 0.26)',
      edition: 'ARCADE DUEL · 1–4P',
      label: 'Glass Pong',
      headline: 'Glass Pong',
      sub: 'Crisp opening pace, fair rally speed cap, bottom-first perspective, and floating paddle upgrades.'
    },
    {
      gameId: 'tug',
      modes: ['solo', 'multi'],
      mood: 'gold',
      accent: 'rgba(222, 162, 58, 0.28)',
      edition: 'RHYTHM TUG · 1–4P',
      label: 'Core Tug',
      headline: 'Core Tug',
      sub: 'Time your hits to the contracting brass resonance ring for 2.6× surges, combo chains, and orbiting power chips.'
    },
    {
      gameId: 'reversi',
      modes: ['solo', 'multi'],
      mood: 'jade',
      accent: 'rgba(68, 168, 125, 0.26)',
      edition: 'STRATEGY · ZERO TIMER',
      label: 'Glass Flip',
      headline: 'Glass Flip',
      sub: 'Timeless 8×8 Reversi with cascading domino flips, live flip-count reticles, and zero turn-clock pressure.'
    },
    {
      gameId: 'boxes',
      modes: ['solo', 'multi'],
      mood: 'cobalt',
      accent: 'rgba(82, 148, 216, 0.26)',
      edition: 'STRATEGY · 1–4P',
      label: 'Neon Boxes',
      headline: 'Neon Boxes',
      sub: 'Connect brass pins to claim enamel tiles and trigger extra-turn chain combos. Pure lounge play for 1–4P.'
    }
  ];

  function createMotionReel(canvas, onReelChange) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let w = 960, h = 420, dpr = 1;
    let activeMode = 'solo';
    let activeIdx = 0;
    let t = 0;
    let running = true;
    let pointerX = 0.5, pointerY = 0.5;
    let lockedByUser = false;
    let reelElapsed = 0;
    const REEL_DURATION = 9.5;

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.8,
      spd: 0.015 + Math.random() * 0.042,
      drift: (Math.random() - 0.5) * 0.018,
      phase: Math.random() * Math.PI * 2,
      bright: i % 3 === 0
    }));

    function getVisibleIndices() {
      const idxs = [];
      REELS.forEach((r, i) => { if (r.modes.includes(activeMode)) idxs.push(i); });
      return idxs.length ? idxs : [0];
    }

    function resize() {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: 960, height: 420 };
      w = Math.max(320, rect.width || 960);
      h = Math.max(240, rect.height || 420);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function setReel(idx, lock = false) {
      activeIdx = ((idx % REELS.length) + REELS.length) % REELS.length;
      reelElapsed = 0;
      if (lock) lockedByUser = true;
      if (onReelChange) onReelChange(REELS[activeIdx], activeIdx);
    }

    function setModeFilter(mode) {
      activeMode = mode === 'multi' ? 'multi' : 'solo';
      lockedByUser = false;
      const visible = getVisibleIndices();
      if (!visible.includes(activeIdx)) setReel(visible[0], false);
      else setReel(activeIdx, false);
    }

    function selectByGameId(gameId) {
      const idx = REELS.findIndex((r) => r.gameId === gameId);
      if (idx >= 0) setReel(idx, true);
    }

    function setPointer(nx, ny) {
      pointerX = Math.max(0, Math.min(1, nx));
      pointerY = Math.max(0, Math.min(1, ny));
    }

    function setRunning(flag) { running = !!flag; }

    function drawOceanAtmosphere() {
      // Shimmering volumetric turquoise god-rays over the right side of the poster
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rx = w * (0.46 + i * 0.14) + Math.sin(t * 0.55 + i * 1.4) * 26 + (pointerX - 0.5) * 18;
        const g = ctx.createLinearGradient(rx, 0, rx - 70, h);
        g.addColorStop(0, 'rgba(135, 244, 255, 0.16)');
        g.addColorStop(0.65, 'rgba(135, 244, 255, 0.03)');
        g.addColorStop(1, 'rgba(135, 244, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(rx - 18, 0); ctx.lineTo(rx + 36, 0);
        ctx.lineTo(rx - 32, h); ctx.lineTo(rx - 108, h);
        ctx.closePath(); ctx.fill();
      }
      // Rising glass bubbles
      motes.forEach((m) => {
        const bx = ((m.x + Math.sin(t * 1.4 + m.phase) * 0.015) * w);
        const by = (((m.y - t * m.spd) % 1) + 1) % 1 * h;
        const r = m.r * (m.bright ? 1.55 : 0.95);
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fillStyle = m.bright ? 'rgba(165, 248, 255, 0.18)' : 'rgba(246, 200, 104, 0.18)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(210, 252, 255, 0.42)';
        ctx.lineWidth = 0.8; ctx.stroke();
      });
      ctx.restore();
    }

    function drawBladeAtmosphere() {
      // Subtle gleaming katana diagonal light sweep + warm ruby/gold embers
      const cycle = (t * 0.34) % 1;
      if (cycle < 0.24) {
        const p = cycle / 0.24;
        const fade = Math.sin(p * Math.PI);
        const x1 = w * 0.46, y1 = h * 0.88;
        const x2 = w * 0.96, y2 = h * 0.08;
        ctx.save();
        ctx.globalAlpha = fade * 0.65;
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, 'rgba(255,244,225,0.95)');
        g.addColorStop(1, 'rgba(246,200,104,0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x1 + (x2 - x1) * Math.max(0, p - 0.35), y1 + (y2 - y1) * Math.max(0, p - 0.35));
        ctx.lineTo(x1 + (x2 - x1) * Math.min(1, p + 0.1), y1 + (y2 - y1) * Math.min(1, p + 0.1));
        ctx.stroke();
        ctx.restore();
      }
      drawEmbers('rgba(246, 200, 104, 0.55)', 'rgba(234, 88, 51, 0.45)');
    }

    function drawEmbers(colA, colB) {
      ctx.save();
      motes.forEach((m) => {
        const bx = ((m.x + t * m.drift + Math.sin(t * 0.9 + m.phase) * 0.014) % 1 + 1) % 1 * w;
        const by = (((m.y - t * m.spd * 0.6) % 1) + 1) % 1 * h;
        const pulse = 0.45 + 0.55 * Math.sin(t * 2.6 + m.phase);
        ctx.globalAlpha = pulse * 0.62;
        ctx.beginPath(); ctx.arc(bx, by, m.r * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = m.bright ? colA : colB;
        ctx.fill();
      });
      ctx.restore();
    }

    function stepAndDraw(dt) {
      if (!running) return;
      t += dt;
      if (!lockedByUser) {
        reelElapsed += dt;
        if (reelElapsed >= REEL_DURATION) {
          const visible = getVisibleIndices();
          const pos = visible.indexOf(activeIdx);
          setReel(visible[(pos + 1) % visible.length], false);
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle pointer-reactive studio spotlight sheen
      const lx = w * (0.68 + (pointerX - 0.5) * 0.16);
      const ly = h * (0.45 + (pointerY - 0.5) * 0.16);
      const rad = ctx.createRadialGradient(lx, ly, 12, lx, ly, Math.max(w, h) * 0.46);
      rad.addColorStop(0, 'rgba(255, 250, 240, 0.075)');
      rad.addColorStop(1, 'rgba(255, 250, 240, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      const mood = REELS[activeIdx].mood;
      if (mood === 'ocean' || mood === 'reef') drawOceanAtmosphere();
      else if (mood === 'blade') drawBladeAtmosphere();
      else if (mood === 'jade') drawEmbers('rgba(110, 232, 180, 0.52)', 'rgba(246, 200, 104, 0.40)');
      else if (mood === 'cobalt') drawEmbers('rgba(130, 195, 255, 0.52)', 'rgba(246, 200, 104, 0.36)');
      else drawEmbers('rgba(246, 200, 104, 0.54)', 'rgba(243, 239, 230, 0.36)');

      ctx.restore();
    }

    return {
      REELS,
      resize,
      setReel,
      setModeFilter,
      selectByGameId,
      setPointer,
      setRunning,
      stepAndDraw,
      getActiveReel() { return REELS[activeIdx]; },
      getActiveIndex() { return activeIdx; }
    };
  }

  global.createWhyntMotionReel = createMotionReel;
})(window);
