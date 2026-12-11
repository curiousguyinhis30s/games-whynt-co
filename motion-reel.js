/* =====================================================================
 * WHYNT GAMES — SPATIAL AMBIENT SHOWCASE REEL (5 FLAGSHIP GAMES)
 * Smooth 60fps interactive background canvas matching the hovered/selected game
 * ===================================================================== */
(function (global) {
  'use strict';

  const REELS = [
    {
      gameId: 'connect4',
      label: 'Connect 4',
      headline: 'Connect 4',
      sub: 'Relaxed no-timer strategy with falling glass physics, hover preview, and mid-game board upgrades.'
    },
    {
      gameId: 'pong',
      label: 'Glass Pong',
      headline: 'Glass Pong',
      sub: 'Crisp opening pace, fair rally speed cap, and floating diamond upgrades that grow or shrink your board.'
    },
    {
      gameId: 'tug',
      label: 'Core Tug',
      headline: 'Core Tug',
      sub: 'Time your hits to the contracting resonance ring for 2.6× surges, combo chains, and plasma tether chaos.'
    },
    {
      gameId: 'reversi',
      label: 'Glass Flip',
      headline: 'Glass Flip',
      sub: 'Timeless 8×8 Reversi with cascading domino flips, move-count hints, and zero turn-clock stress.'
    },
    {
      gameId: 'boxes',
      label: 'Neon Boxes',
      headline: 'Neon Boxes',
      sub: 'Connect glowing nodes to lock boxes and trigger massive extra-turn chains. Pure hangout fun for 1–4P.'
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
      bg.addColorStop(0, '#090B0F');
      bg.addColorStop(0.55, '#0F131C');
      bg.addColorStop(1, '#090B0E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const ox = (pointerX - 0.5) * 32;
      const oy = (pointerY - 0.5) * 20;

      const g1 = ctx.createRadialGradient(w * 0.72 + ox, h * 0.44 + oy, 10, w * 0.72 + ox, h * 0.44 + oy, w * 0.46);
      g1.addColorStop(0, colorA);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.25 - ox * 0.5, h * 0.75, 10, w * 0.25, h * 0.75, w * 0.42);
      g2.addColorStop(0, colorB);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
    }

    function drawConnect4Scene() {
      drawStageGlow('rgba(255, 93, 46, 0.16)', 'rgba(96, 165, 250, 0.08)');
      const bx = w * 0.68 + (pointerX - 0.5) * 14;
      const by = h * 0.5 + (pointerY - 0.5) * 10;
      const cols = 7, rows = 6;
      const cell = Math.min(w * 0.042, h * 0.105, 36);
      const bw = cols * cell + 24, bh = rows * cell + 24;

      ctx.save();
      ctx.translate(bx - bw * 0.5, by - bh * 0.5);
      ctx.fillStyle = 'rgba(18, 22, 32, 0.88)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(0, 0, bw, bh, 20);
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
            ctx.fillStyle = '#FF5D2E';
            ctx.fill();
          } else if (slot === 1) {
            ctx.fillStyle = '#60A5FA';
            ctx.fill();
          } else {
            ctx.fillStyle = '#0A0D13';
            ctx.fill();
          }
        }
      }

      // Animated falling disc in column 5
      const dropPhase = (t * 0.55) % 1;
      const bounceY = dropPhase < 0.72
        ? Math.pow(dropPhase / 0.72, 2)
        : 1 - Math.sin(((dropPhase - 0.72) / 0.28) * Math.PI) * 0.14;
      const fx = 12 + 5.5 * cell;
      const fy = -18 + bounceY * (12 + 2.5 * cell + 18);
      ctx.beginPath();
      ctx.arc(fx, fy, cell * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = '#FF5D2E';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function drawPongScene() {
      drawStageGlow('rgba(96, 165, 250, 0.14)', 'rgba(255, 93, 46, 0.1)');
      const cx = w * 0.68 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const tw = Math.min(w * 0.44, 340), th = Math.min(h * 0.68, 220);

      ctx.save();
      ctx.translate(cx - tw * 0.5, cy - th * 0.5);
      ctx.fillStyle = 'rgba(15, 19, 28, 0.82)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(0, 0, tw, th, 20);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(tw * 0.5, 16); ctx.lineTo(tw * 0.5, th - 16); ctx.stroke();
      ctx.setLineDash([]);

      const bx = tw * (0.5 + Math.sin(t * 2.1) * 0.34);
      const by = th * (0.5 + Math.cos(t * 1.6) * 0.3);
      const leftH = 62 + Math.sin(t * 1.1) * 14; // live WIDE/SHRK preview
      const rightH = 52 - Math.sin(t * 1.1) * 12;

      ctx.fillStyle = '#FF5D2E';
      ctx.beginPath(); ctx.roundRect(18, by - leftH * 0.5, 9, leftH, 4.5); ctx.fill();
      ctx.fillStyle = '#60A5FA';
      ctx.beginPath(); ctx.roundRect(tw - 27, (th - by) - rightH * 0.5, 9, rightH, 4.5); ctx.fill();

      // Floating WIDE upgrade diamond
      const ux = tw * 0.5, uy = th * 0.5 + Math.sin(t * 2.4) * 14;
      ctx.save();
      ctx.translate(ux, uy);
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(14, 0); ctx.lineTo(0, 14); ctx.lineTo(-14, 0); ctx.closePath();
      ctx.fillStyle = '#0D1119'; ctx.fill();
      ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();

      ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF7F2'; ctx.fill();
      ctx.strokeStyle = '#FF5D2E'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }

    function drawTugScene() {
      drawStageGlow('rgba(251, 191, 36, 0.14)', 'rgba(255, 93, 46, 0.1)');
      const cx = w * 0.68 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const span = Math.min(w * 0.18, 130);
      const pull = Math.sin(t * 2.2) * 26;

      ctx.save();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FF5D2E';
      ctx.beginPath(); ctx.moveTo(cx - span, cy); ctx.lineTo(cx + pull, cy); ctx.stroke();
      ctx.strokeStyle = '#60A5FA';
      ctx.beginPath(); ctx.moveTo(cx + pull, cy); ctx.lineTo(cx + span, cy); ctx.stroke();

      ctx.beginPath(); ctx.arc(cx - span, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,93,46,0.12)'; ctx.fill();
      ctx.strokeStyle = '#FF5D2E'; ctx.lineWidth = 1.6; ctx.stroke();

      ctx.beginPath(); ctx.arc(cx + span, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96,165,250,0.12)'; ctx.fill();
      ctx.strokeStyle = '#60A5FA'; ctx.lineWidth = 1.6; ctx.stroke();

      // Contracting resonance ring
      const ringFrac = 1 - ((t * 0.72) % 1);
      ctx.beginPath(); ctx.arc(cx + pull, cy, 18 + ringFrac * 44, 0, Math.PI * 2);
      ctx.strokeStyle = ringFrac < 0.22 ? '#4ADE80' : 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = ringFrac < 0.22 ? 3 : 1.5;
      ctx.stroke();

      ctx.beginPath(); ctx.arc(cx + pull, cy, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#FBBF24'; ctx.fill();
      ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }

    function drawReversiScene() {
      drawStageGlow('rgba(74, 222, 128, 0.12)', 'rgba(255, 93, 46, 0.08)');
      const cx = w * 0.68 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const size = Math.min(w * 0.34, h * 0.72, 230);
      const cell = size / 6;

      ctx.save();
      ctx.translate(cx - size * 0.5, cy - size * 0.5);
      ctx.fillStyle = 'rgba(15, 20, 28, 0.88)';
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(0, 0, size, size, 18); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); ctx.stroke();
      }

      const flipWave = (Math.sin(t * 1.8) + 1) * 0.5;
      const discs = [
        [2, 2, '#F5F3EE', 1], [3, 2, '#FF5D2E', 1],
        [2, 3, '#FF5D2E', Math.max(0.15, Math.abs(Math.cos(flipWave * Math.PI)))],
        [3, 3, '#F5F3EE', 1], [1, 3, '#FF5D2E', 1], [4, 2, '#F5F3EE', 1]
      ];
      discs.forEach(([c, r, col, sx]) => {
        ctx.save();
        ctx.translate((c + 0.5) * cell, (r + 0.5) * cell);
        ctx.scale(sx, 1);
        ctx.beginPath(); ctx.arc(0, 0, cell * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    }

    function drawBoxesScene() {
      drawStageGlow('rgba(96, 165, 250, 0.14)', 'rgba(255, 93, 46, 0.1)');
      const cx = w * 0.68 + (pointerX - 0.5) * 14;
      const cy = h * 0.5 + (pointerY - 0.5) * 10;
      const cell = Math.min(w * 0.08, h * 0.17, 54);
      const gridW = cell * 3, gridH = cell * 3;

      ctx.save();
      ctx.translate(cx - gridW * 0.5, cy - gridH * 0.5);
      const pulse = 0.16 + Math.sin(t * 2.2) * 0.06;
      ctx.fillStyle = `rgba(255, 93, 46, ${pulse})`;
      ctx.fillRect(0, 0, cell, cell);
      ctx.fillRect(cell, 0, cell, cell);
      ctx.fillStyle = `rgba(96, 165, 250, ${pulse})`;
      ctx.fillRect(cell * 2, cell, cell, cell);

      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#FF5D2E';
      ctx.strokeRect(0, 0, cell * 2, cell);
      ctx.beginPath(); ctx.moveTo(cell, 0); ctx.lineTo(cell, cell); ctx.stroke();

      ctx.strokeStyle = '#60A5FA';
      ctx.strokeRect(cell * 2, cell, cell, cell);

      for (let r = 0; r <= 3; r++) {
        for (let c = 0; c <= 3; c++) {
          ctx.beginPath(); ctx.arc(c * cell, r * cell, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = '#F5F3EE'; ctx.fill();
        }
      }
      ctx.restore();
    }

    function stepAndDraw(dt) {
      if (!running) return;
      t += dt;
      if (!lockedByUser) {
        reelElapsed += dt;
        if (reelElapsed >= REEL_DURATION) {
          reelElapsed = 0;
          activeIdx = (activeIdx + 1) % REELS.length;
          if (onReelChange) onReelChange(REELS[activeIdx], activeIdx);
        }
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

    return {
      REELS,
      resize,
      setReel,
      selectByGameId,
      setPointer,
      setRunning,
      stepAndDraw,
      getActiveReel: () => REELS[activeIdx],
      getProgress: () => Math.min(1, reelElapsed / REEL_DURATION)
    };
  }

  global.createWhyntMotionReel = createMotionReel;
})(window);
