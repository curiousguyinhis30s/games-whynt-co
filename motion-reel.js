/* =====================================================================
 * WHYNT GAMES — LIVE 60FPS MOTION REEL HERO (INTERACTIVE ATTRACT SCREEN)
 * Real-time GPU-accelerated gameplay showcase with cursor parallax & reels
 * ===================================================================== */
(function (global) {
  'use strict';

  const REELS = [
    { id: 'pong',  label: '01  Glass Pong',  gameId: 'pong',      kicker: 'QUAD-WALL PHYSICS • 1–4P',  headline: 'Curve shots. Smash glass.',      sub: 'Live Magnus-spin physics with 4-wall survival when 3 or 4 players join.' },
    { id: 'orbit', label: '02  Orbit Chase', gameId: 'orbit',     kicker: 'SIMULTANEOUS ARENA • 1–4P', headline: 'Switch rings. Hunt rivals.',     sub: 'Four colored satellites weaving concentric tracks—clip rival pearls to eliminate.' },
    { id: 'laser', label: '03  Laser Mirror',gameId: 'laser',     kicker: 'OPTICS DUEL • 1–4P',        headline: 'Bend light around pillars.',     sub: 'Real-time raycast laser deflection around rotating crystal prisms.' },
    { id: 'tug',   label: '04  Core Tug',    gameId: 'tug',       kicker: '4-CORNER CHAOS • 1–4P',     headline: 'Yank the molten core home.',     sub: 'Rapid-fire corner pull with timed 3× Golden Surge shockwaves.' }
  ];

  const COLORS = ['#FF5C1A', '#38BDF8', '#34D399', '#FBBF24'];

  function createMotionReel(canvas, onReelChange) {
    const ctx = canvas.getContext('2d', { alpha: true });
    let w = 960, h = 280, dpr = 1;
    let activeIdx = 0;
    let reelTime = 0;
    let totalTime = 0;
    let running = true;
    let pointer = { x: 0.72, y: 0.5 };
    const REEL_DURATION = 7.5;

    // Live simulation objects for the 4 attract scenes
    const pongBall = { x: 0.68, y: 0.5, vx: 0.34, vy: 0.24, trail: [] };
    const sparks = [];
    const ripples = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width || 960));
      h = Math.max(200, Math.round(rect.height || 260));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function emitSpark(px, py, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        sparks.push({ x: px, y: py, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life: 1.0, r: 1.8 + Math.random() * 2.5 });
      }
      ripples.push({ x: px, y: py, r: 6, maxR: 72, color, life: 1.0 });
    }

    function setReel(idx) {
      activeIdx = ((idx % REELS.length) + REELS.length) % REELS.length;
      reelTime = 0;
      if (onReelChange) onReelChange(REELS[activeIdx], activeIdx);
    }

    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / (r.width || 1);
      pointer.y = (e.clientY - r.top) / (r.height || 1);
    });

    function drawStageOrb(x, y, r, color) {
      ctx.save();
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, color);
      g.addColorStop(1, '#090B10');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.stroke();
      ctx.restore();
    }

    function stepAndDraw(dt) {
      if (!running) return;
      totalTime += dt;
      reelTime += dt;
      if (reelTime >= REEL_DURATION) {
        setReel(activeIdx + 1);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Rich cinematic dark backdrop with subtle parallax stage glow
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0C0F18');
      bg.addColorStop(0.55, '#121827');
      bg.addColorStop(1, '#0B0E17');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const focusX = w * (0.64 + (pointer.x - 0.5) * 0.1);
      const focusY = h * (0.5 + (pointer.y - 0.5) * 0.12);
      const accent = COLORS[activeIdx % 4];
      const halo = ctx.createRadialGradient(focusX, focusY, 12, focusX, focusY, Math.max(w, h) * 0.45);
      halo.addColorStop(0, accent + '36');
      halo.addColorStop(1, accent + '00');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural stage arcs on the right side (visual theater area)
      const stageCx = w > 700 ? w * 0.72 : w * 0.52;
      const stageCy = h * 0.5;
      const reelId = REELS[activeIdx].id;

      if (reelId === 'pong') {
        const boxW = Math.min(w * 0.48, 420);
        const boxH = h * 0.76;
        const bx = stageCx - boxW * 0.5;
        const by = stageCy - boxH * 0.5;

        // Arena frame
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 18);
        ctx.stroke();

        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(stageCx, by + 10);
        ctx.lineTo(stageCx, by + boxH - 10);
        ctx.stroke();
        ctx.setLineDash([]);

        // Step demo ball inside normalized box
        pongBall.x += pongBall.vx * dt;
        pongBall.y += pongBall.vy * dt;
        if (pongBall.y < 0.1 || pongBall.y > 0.9) {
          pongBall.vy = -pongBall.vy;
          emitSpark(bx + pongBall.x * boxW, by + pongBall.y * boxH, '#FBBF24', 8);
        }
        if (pongBall.x < 0.1 || pongBall.x > 0.9) {
          pongBall.vx = -pongBall.vx;
          pongBall.vy += (Math.random() - 0.5) * 0.18;
          emitSpark(bx + pongBall.x * boxW, by + pongBall.y * boxH, pongBall.x < 0.5 ? '#FF5C1A' : '#38BDF8', 12);
        }
        pongBall.x = Math.max(0.09, Math.min(0.91, pongBall.x));
        pongBall.y = Math.max(0.09, Math.min(0.91, pongBall.y));

        const bpx = bx + pongBall.x * boxW;
        const bpy = by + pongBall.y * boxH;
        pongBall.trail.push({ x: bpx, y: bpy });
        if (pongBall.trail.length > 16) pongBall.trail.shift();

        // Trail
        pongBall.trail.forEach((pt, i) => {
          const f = (i + 1) / pongBall.trail.length;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 9 * f, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 92, 26, ${f * 0.34})`;
          ctx.fill();
        });

        // AI demo paddles tracking ball smoothly
        const p1Y = by + Math.max(0.2, Math.min(0.8, pongBall.y + Math.sin(totalTime * 3) * 0.05)) * boxH;
        const p2Y = by + Math.max(0.2, Math.min(0.8, pongBall.y + Math.cos(totalTime * 2.7) * 0.05)) * boxH;
        ctx.fillStyle = '#FF5C1A';
        ctx.beginPath(); ctx.roundRect(bx + 14, p1Y - 26, 10, 52, 5); ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.roundRect(bx + boxW - 24, p2Y - 26, 10, 52, 5); ctx.fill();

        drawStageOrb(bpx, bpy, 10, '#FF5C1A');
      } else if (reelId === 'orbit') {
        const rBase = Math.min(w * 0.2, h * 0.38);
        [0.64, 1.05].forEach((m) => {
          ctx.beginPath();
          ctx.arc(stageCx, stageCy, rBase * m, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
        drawStageOrb(stageCx, stageCy, 15, '#FBBF24');

        for (let i = 0; i < 4; i++) {
          const speed = (i % 2 === 0 ? 1.55 : 1.15);
          const ang = totalTime * speed + i * (Math.PI * 0.5);
          const rMult = (Math.floor(totalTime * 0.5 + i) % 2 === 0) ? 1.05 : 0.64;
          const r = rBase * rMult;
          // Pearl trail
          for (let p = 3; p >= 1; p--) {
            const pa = ang - p * 0.24;
            drawStageOrb(stageCx + Math.cos(pa) * r, stageCy + Math.sin(pa) * r, 5, COLORS[i]);
          }
          drawStageOrb(stageCx + Math.cos(ang) * r, stageCy + Math.sin(ang) * r, 10, COLORS[i]);
        }
      } else if (reelId === 'laser') {
        const boxW = Math.min(w * 0.46, 400);
        const boxH = h * 0.76;
        const bx = stageCx - boxW * 0.5;
        const by = stageCy - boxH * 0.5;

        const sweep = Math.sin(totalTime * 1.4) * 0.42;
        const m1x = bx + boxW * 0.22, m1y = by + boxH * (0.32 + Math.sin(totalTime * 1.1) * 0.14);
        const m2x = bx + boxW * 0.78, m2y = by + boxH * (0.68 + Math.cos(totalTime * 1.2) * 0.14);
        const endX = bx + boxW * (0.5 + sweep * 0.75);
        const endY = by + boxH * 0.14;

        // Outer glow beam
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(stageCx, stageCy);
        ctx.lineTo(m1x, m1y);
        ctx.lineTo(m2x, m2y);
        ctx.lineTo(endX, endY);
        ctx.lineWidth = 10;
        ctx.strokeStyle = 'rgba(255, 92, 26, 0.28)';
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#FFF1E6';
        ctx.stroke();
        ctx.restore();

        // Mirrors & central crystal
        ctx.save();
        ctx.translate(m1x, m1y); ctx.rotate(-0.55);
        ctx.fillStyle = '#FF5C1A'; ctx.beginPath(); ctx.roundRect(-28, -5, 56, 10, 5); ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(m2x, m2y); ctx.rotate(0.62);
        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.roundRect(-28, -5, 56, 10, 5); ctx.fill();
        ctx.restore();

        drawStageOrb(stageCx, stageCy, 12, '#FBBF24');
        drawStageOrb(endX, endY, 7, '#34D399');
      } else if (reelId === 'tug') {
        const spanX = Math.min(w * 0.2, 165);
        const spanY = h * 0.31;
        const corners = [
          { x: stageCx - spanX, y: stageCy - spanY },
          { x: stageCx + spanX, y: stageCy - spanY },
          { x: stageCx - spanX, y: stageCy + spanY },
          { x: stageCx + spanX, y: stageCy + spanY }
        ];
        const cx = stageCx + Math.sin(totalTime * 2.6) * 34;
        const cy = stageCy + Math.cos(totalTime * 2.1) * 20;

        corners.forEach((pt, idx) => {
          const pulse = 0.5 + 0.5 * Math.sin(totalTime * 6 + idx * 1.6);
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(cx, cy);
          ctx.lineWidth = 2 + pulse * 3;
          ctx.strokeStyle = COLORS[idx] + '99';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 13 + pulse * 4, 0, Math.PI * 2);
          ctx.fillStyle = COLORS[idx] + '26';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = COLORS[idx];
          ctx.stroke();
        });

        ctx.beginPath();
        ctx.arc(cx, cy, 26 + Math.sin(totalTime * 8) * 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawStageOrb(cx, cy, 16, '#FBBF24');
      }

      // Sparks & shockwaves
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * dt * 8;
        rp.life -= dt * 2.2;
        if (rp.life <= 0) { ripples.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color; ctx.globalAlpha = rp.life * 0.65;
        ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        sp.vx *= 0.94; sp.vy *= 0.94; sp.life -= dt * 2.4;
        if (sp.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
        ctx.fillStyle = sp.color; ctx.globalAlpha = sp.life;
        ctx.fill(); ctx.globalAlpha = 1;
      }

      // Left cinematic vignette so editorial copy stays razor-sharp
      const vig = ctx.createLinearGradient(0, 0, w * 0.68, 0);
      vig.addColorStop(0, 'rgba(9, 11, 16, 0.94)');
      vig.addColorStop(0.58, 'rgba(9, 11, 16, 0.68)');
      vig.addColorStop(1, 'rgba(9, 11, 16, 0)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
    }

    return {
      REELS,
      resize,
      setReel,
      getActiveReel() { return REELS[activeIdx]; },
      getProgress() { return Math.min(1, reelTime / REEL_DURATION); },
      setRunning(val) { running = !!val; },
      stepAndDraw
    };
  }

  global.createWhyntMotionReel = createMotionReel;
})(window);
