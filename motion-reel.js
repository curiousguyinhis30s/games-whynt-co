/* =====================================================================
 * WHYNT ATELIER — LIVE INTERACTIVE HERO SHOWCASE (5 FLAGSHIP EDITIONS)
 * Warm mineral-basalt stages & enamel physics matching the hovered edition.
 * ===================================================================== */
(function (global) {
  'use strict';

  const REELS = [
    {
      gameId: 'connect4',
      edition: 'EDITION 01 · ZERO TIMER',
      label: 'Connect 4',
      headline: 'Connect 4',
      sub: 'Relaxed no-timer strategy with falling enamel physics, hover preview, 1P undo, and mid-game board upgrades.'
    },
    {
      gameId: 'pong',
      edition: 'EDITION 02 · ARCADE DUEL',
      label: 'Glass Pong',
      headline: 'Glass Pong',
      sub: 'Crisp opening pace, fair rally speed cap, and floating upgrades that widen or shrink your paddle mid-rally.'
    },
    {
      gameId: 'tug',
      edition: 'EDITION 03 · RHYTHM TUG',
      label: 'Core Tug',
      headline: 'Core Tug',
      sub: 'Time your hits to the contracting brass resonance ring for 2.6× surges, combo chains, and orbiting power chips.'
    },
    {
      gameId: 'reversi',
      edition: 'EDITION 04 · ZERO TIMER',
      label: 'Glass Flip',
      headline: 'Glass Flip',
      sub: 'Timeless 8×8 Reversi with cascading domino flips, live flip-count reticles, and zero turn-clock pressure.'
    },
    {
      gameId: 'boxes',
      edition: 'EDITION 05 · ZERO TIMER',
      label: 'Neon Boxes',
      headline: 'Neon Boxes',
      sub: 'Connect brass pins to claim enamel tiles and trigger extra-turn chain combos. Pure lounge play for 1–4P.'
    }
  ];

  function createMotionReel(canvas, onReelChange) {
    const ctx = canvas.getContext('2d');
    let w = 800, h = 420, dpr = 1;
    let activeIdx = 0;
    let t = 0;
    let running = true;
    let pointerX = 0.5, pointerY = 0.5;
    let lockedByUser = false;
    let reelElapsed = 0;
    const REEL_DURATION = 9.0;

    function resize() {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : { width: 800, height: 420 };
      w = Math.max(320, rect.width || 800);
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

    function selectByGameId(gameId) {
      const idx = REELS.findIndex((r) => r.gameId === gameId);
      if (idx >= 0) setReel(idx, true);
    }

    function setPointer(nx, ny) {
      pointerX = Math.max(0, Math.min(1, nx));
      pointerY = Math.max(0, Math.min(1, ny));
    }

    function setRunning(flag) { running = !!flag; }

    function drawStageGlow(colorA, colorB) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0E0D0B');
      bg.addColorStop(0.55, '#171512');
      bg.addColorStop(1, '#0E0D0B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const ox = (pointerX - 0.5) * 30;
      const oy = (pointerY - 0.5) * 18;

      const g1 = ctx.createRadialGradient(w * 0.72 + ox, h * 0.45 + oy, 10, w * 0.72 + ox, h * 0.45 + oy, w * 0.46);
      g1.addColorStop(0, colorA);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.25 - ox * 0.5, h * 0.78, 10, w * 0.25, h * 0.78, w * 0.42);
      g2.addColorStop(0, colorB);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
    }

    function drawConnect4Scene() {
      drawStageGlow('rgba(234, 88, 51, 0.16)', 'rgba(82, 148, 216, 0.08)');
      const bx = w * 0.69 + (pointerX - 0.5) * 14;
      const by = h * 0.52 + (pointerY - 0.5) * 10;
      const cols = 7, rows = 6;
      const cell = Math.min(w * 0.042, h * 0.105, 36);
      const bw = cols * cell + 24, bh = rows * cell + 24;

      ctx.save();
      ctx.translate(bx - bw * 0.5, by - bh * 0.5);
      ctx.fillStyle = 'rgba(26, 24, 21, 0.92)';
      ctx.strokeStyle = 'rgba(243, 239, 230, 0.14)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(0, 0, bw, bh, 18);
      ctx.fill();
      ctx.stroke();

      const pattern = [
        [2, 5, 0], [3, 5, 1], [4, 5, 0], [3, 4, 0], [4, 4, 1],
        [2, 4, 1], [4, 3, 0], [5, 5, 1], [5, 4, 0], [5, 3, 1]
      ];
      const map = new Map(pattern.map(([c, r, s]) => [`${c}_${r}`, s]));

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = 12 + (c + 0.5) * cell;
          const cy = 12 + (r + 0.5) * cell;
          const slot = map.get(`${c}_${r}`);
          ctx.beginPath();
          ctx.arc(cx, cy, cell * 0.36, 0, Math.PI * 2);
          if (slot === 0) {
            ctx.fillStyle = '#EA5833';
            ctx.fill();
          } else if (slot === 1) {
            ctx.fillStyle = '#5294D8';
            ctx.fill();
          } else {
            ctx.fillStyle = '#0B0A09';
            ctx.fill();
          }
        }
      }

      const dropPhase = (t * 0.55) % 1;
      const bounceY = dropPhase < 0.72
        ? Math.pow(dropPhase / 0.72, 2)
        : 1 - Math.sin(((dropPhase - 0.72) / 0.28) * Math.PI) * 0.14;
      const fx = 12 + 5.5 * cell;
      const fy = -18 + bounceY * (12 + 2.5 * cell + 18);
      ctx.beginPath();
      ctx.arc(fx, fy, cell * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = '#EA5833';
      ctx.fill();
      ctx.strokeStyle = 'rgba(243,239,230,0.68)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function drawPongScene() {
      drawStageGlow('rgba(82, 148, 216, 0.14)', 'rgba(234, 88, 51, 0.1)');
      const cx = w * 0.69 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const tw = Math.min(w * 0.44, 340), th = Math.min(h * 0.68, 220);

      ctx.save();
      ctx.translate(cx - tw * 0.5, cy - th * 0.5);
      ctx.fillStyle = 'rgba(22, 20, 18, 0.9)';
      ctx.strokeStyle = 'rgba(243, 239, 230, 0.13)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(0, 0, tw, th, 18);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(243,239,230,0.09)';
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(tw * 0.5, 16); ctx.lineTo(tw * 0.5, th - 16); ctx.stroke();
      ctx.setLineDash([]);

      const bx = tw * (0.5 + Math.sin(t * 2.0) * 0.34);
      const by = th * (0.5 + Math.cos(t * 1.55) * 0.3);
      const leftH = 62 + Math.sin(t * 1.1) * 14;
      const rightH = 52 - Math.sin(t * 1.1) * 12;

      ctx.fillStyle = '#EA5833';
      ctx.beginPath(); ctx.roundRect(18, by - leftH * 0.5, 9, leftH, 4.5); ctx.fill();
      ctx.fillStyle = '#5294D8';
      ctx.beginPath(); ctx.roundRect(tw - 27, (th - by) - rightH * 0.5, 9, rightH, 4.5); ctx.fill();

      const ux = tw * 0.5, uy = th * 0.5 + Math.sin(t * 2.2) * 14;
      ctx.save();
      ctx.translate(ux, uy);
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(14, 0); ctx.lineTo(0, 14); ctx.lineTo(-14, 0); ctx.closePath();
      ctx.fillStyle = '#141311'; ctx.fill();
      ctx.strokeStyle = '#44A87D'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();

      ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#F3EFE6'; ctx.fill();
      ctx.strokeStyle = '#EA5833'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    function drawTugScene() {
      drawStageGlow('rgba(222, 162, 58, 0.14)', 'rgba(234, 88, 51, 0.1)');
      const cx = w * 0.69 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const span = Math.min(w * 0.18, 130);
      const pull = Math.sin(t * 2.1) * 26;

      ctx.save();
      ctx.lineWidth = 3.8;
      ctx.strokeStyle = '#EA5833';
      ctx.beginPath(); ctx.moveTo(cx - span, cy); ctx.lineTo(cx + pull, cy); ctx.stroke();
      ctx.strokeStyle = '#5294D8';
      ctx.beginPath(); ctx.moveTo(cx + pull, cy); ctx.lineTo(cx + span, cy); ctx.stroke();

      ctx.beginPath(); ctx.arc(cx - span, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234,88,51,0.14)'; ctx.fill();
      ctx.strokeStyle = '#EA5833'; ctx.lineWidth = 1.6; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx + span, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(82,148,216,0.14)'; ctx.fill();
      ctx.strokeStyle = '#5294D8'; ctx.lineWidth = 1.6; ctx.stroke();

      const ringFrac = 1 - ((t * 0.66) % 1);
      ctx.beginPath(); ctx.arc(cx + pull, cy, 18 + ringFrac * 44, 0, Math.PI * 2);
      ctx.strokeStyle = ringFrac < 0.24 ? '#44A87D' : 'rgba(222, 162, 58, 0.58)';
      ctx.lineWidth = ringFrac < 0.24 ? 3 : 1.5;
      ctx.stroke();

      ctx.beginPath(); ctx.arc(cx + pull, cy, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#DEA23A'; ctx.fill();
      ctx.strokeStyle = '#F3EFE6'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }

    function drawReversiScene() {
      drawStageGlow('rgba(68, 168, 125, 0.13)', 'rgba(234, 88, 51, 0.08)');
      const cx = w * 0.69 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const size = Math.min(w * 0.34, h * 0.72, 224);
      const cell = size / 6;

      ctx.save();
      ctx.translate(cx - size * 0.5, cy - size * 0.5);
      ctx.fillStyle = 'rgba(22, 20, 18, 0.92)';
      ctx.strokeStyle = 'rgba(243,239,230,0.13)';
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(0, 0, size, size, 16); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(243,239,230,0.07)';
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); ctx.stroke();
      }

      const discs = [
        [2, 2, 1], [3, 2, 0], [2, 3, 0], [3, 3, 1],
        [1, 2, 0], [4, 3, 0], [3, 4, 1], [2, 4, 0]
      ];
      const flipPulse = Math.abs(Math.cos(t * 2.1));
      discs.forEach(([c, r, slot], idx) => {
        ctx.save();
        ctx.translate((c + 0.5) * cell, (r + 0.5) * cell);
        if (idx === 0 || idx === 3) ctx.scale(Math.max(0.15, flipPulse), 1);
        ctx.beginPath(); ctx.arc(0, 0, cell * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = slot === 0 ? '#EA5833' : '#F3EFE6';
        ctx.fill();
        ctx.restore();
      });

      ctx.beginPath(); ctx.arc(4.5 * cell, 2.5 * cell, cell * 0.22, 0, Math.PI * 2);
      ctx.strokeStyle = '#44A87D'; ctx.lineWidth = 1.8; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }

    function drawBoxesScene() {
      drawStageGlow('rgba(82, 148, 216, 0.13)', 'rgba(234, 88, 51, 0.09)');
      const cx = w * 0.69 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const size = Math.min(w * 0.34, h * 0.68, 216);
      const step = size / 3;

      ctx.save();
      ctx.translate(cx - size * 0.5, cy - size * 0.5);

      ctx.fillStyle = 'rgba(234, 88, 51, 0.18)';
      ctx.fillRect(0, 0, step, step);
      ctx.fillRect(step, 0, step, step);
      ctx.fillStyle = 'rgba(82, 148, 216, 0.18)';
      ctx.fillRect(step, step, step, step);

      ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.strokeStyle = '#EA5833';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(step * 2, 0); ctx.lineTo(step * 2, step); ctx.lineTo(0, step); ctx.lineTo(0, 0);
      ctx.moveTo(step, 0); ctx.lineTo(step, step);
      ctx.stroke();

      ctx.strokeStyle = '#5294D8';
      ctx.beginPath();
      ctx.moveTo(step, step); ctx.lineTo(step * 2, step); ctx.lineTo(step * 2, step * 2); ctx.lineTo(step, step * 2); ctx.lineTo(step, step);
      ctx.stroke();

      ctx.strokeStyle = `rgba(68, 168, 125, ${0.4 + Math.sin(t * 4) * 0.35})`;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(step * 2, step * 2); ctx.lineTo(step * 3, step * 2); ctx.stroke();
      ctx.setLineDash([]);

      for (let r = 0; r <= 3; r++) {
        for (let c = 0; c <= 3; c++) {
          ctx.beginPath(); ctx.arc(c * step, r * step, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = '#F3EFE6'; ctx.fill();
        }
      }
      ctx.restore();
    }

    function stepAndDraw(dt) {
      if (!running) return;
      t += dt;
      if (!lockedByUser) {
        reelElapsed += dt;
        if (reelElapsed >= REEL_DURATION) setReel(activeIdx + 1, false);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const id = REELS[activeIdx].gameId;
      if (id === 'connect4') drawConnect4Scene();
      else if (id === 'pong') drawPongScene();
      else if (id === 'tug') drawTugScene();
      else if (id === 'reversi') drawReversiScene();
      else drawBoxesScene();
      ctx.restore();
    }

    function getActiveReel() { return REELS[activeIdx]; }
    return { REELS, resize, setReel, selectByGameId, setPointer, setRunning, stepAndDraw, getActiveReel };
  }

  global.createWhyntMotionReel = createMotionReel;
})(window);
