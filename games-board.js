/* =====================================================================
 * WHYNT ATELIER — 3 FLAGSHIP ZERO-TIMER STRATEGY GAMES (1P–4P + ONLINE)
 * 1. CONNECT 4 (Gravity Bounce, Ghost Preview, 1P Undo, Widen/Zap/2× Upgrades)
 * 2. GLASS FLIP (8×8 Reversi with Domino Flips, Move Hints & 1P Undo)
 * 3. NEON BOXES (Dots & Boxes with Glowing Beams, Chain Combos & 1P Undo)
 * Human-tuned 3-tier AI: Chill (default, genuinely fun & winnable), Balanced, Sharp.
 * ===================================================================== */
(function (global) {
  'use strict';

  // Whynt Atelier Mineral Enamel Palette
  const SLOT_COLORS = ['#EA5833', '#5294D8', '#44A87D', '#DEA23A'];

  function crestHtml(avatarId, color, size = 16) {
    const svg = global.WhyntArt ? global.WhyntArt.getEmblemSvg(avatarId) : '';
    return `<span class="crest-svg" style="--slot-color:${color};width:${size}px;height:${size}px;">${svg}</span>`;
  }

  function uiIconHtml(name, size = 13) {
    const svg = global.WhyntArt ? global.WhyntArt.getUiIcon(name) : '';
    return `<span class="ui-icon-svg" style="width:${size}px;height:${size}px;">${svg}</span>`;
  }

  function normalizeDiff(diff) {
    if (diff === 'balanced' || diff === 'adaptive') return 'balanced';
    if (diff === 'sharp' || diff === 'rival' || diff === 'pro') return 'sharp';
    return 'chill';
  }

  function createBoardEngine(container, hooks) {
    let active = false;
    let gameId = 'connect4';
    let roster = [];
    let aiEnabled = false;
    let diffMode = 'chill';
    let netMode = 'local'; // 'local' | 'host' | 'guest'
    let localSlot = 0;
    let scores = [0, 0, 0, 0];
    let targetScore = 2;
    let roundNum = 1;
    let matchOver = false;
    let timers = [];
    let pendingSnap = null;

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function later(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (active) fn();
      }, ms);
      timers.push(id);
    }

    function pushStatusHud(label = 'NO TIMER') {
      if (hooks.onTimerUpdate) {
        hooks.onTimerUpdate({ text: label, urgent: false, overdrive: false, round: `R${roundNum}` });
      }
    }

    function emitBoardState(extra = {}) {
      if (netMode !== 'host' || !hooks.onBoardSync) return;
      const payload = { gameId, roundNum, ...extra };
      if (gameId === 'connect4' && c4) payload.c4 = c4;
      else if (gameId === 'reversi' && rev) payload.rev = rev;
      else if (gameId === 'boxes' && bx) payload.bx = bx;
      hooks.onBoardSync(payload);
    }

    function setDifficulty(diff) {
      diffMode = normalizeDiff(diff);
    }

    function stop() {
      active = false;
      pendingSnap = null;
      clearTimers();
      container.classList.add('hidden');
      container.innerHTML = '';
    }

    function start({ gameId: id, roster: r, aiEnabled: ai, diffMode: diff, netMode: nm = 'local', localSlot: ls = 0 }) {
      clearTimers();
      active = true;
      gameId = id;
      roster = r;
      aiEnabled = !!ai;
      diffMode = normalizeDiff(diff);
      netMode = nm || 'local';
      localSlot = ls || 0;
      scores = roster.map(() => 0);
      roundNum = 1;
      matchOver = false;
      targetScore = id === 'connect4' ? 2 : 1;
      container.classList.remove('hidden');

      if (netMode === 'guest') {
        if (pendingSnap && pendingSnap.gameId === id) {
          const snap = pendingSnap;
          pendingSnap = null;
          applyNetBoardState(snap);
        } else {
          container.innerHTML = `<div class="board-shell"><div class="board-status-banner">Syncing table with Host...</div></div>`;
          if (hooks.onReqBoardSync) hooks.onReqBoardSync();
        }
        return;
      }

      if (id === 'connect4') initConnect4();
      else if (id === 'reversi') initReversi();
      else if (id === 'boxes') initBoxes();
      else if (id === 'tile2048') init2048();
    }

    function notifyTurn(turnIdx) {
      if (hooks.onTurnChange) hooks.onTurnChange(turnIdx, null);
    }

    function syncScoresHud(scoredSlot = -1, stageName = null) {
      if (hooks.onScoreUpdate) {
        hooks.onScoreUpdate({
          scores: [...scores],
          scoredSlot,
          stageName: stageName || null
        });
      }
    }

    function awardBoardPoint(slotIndex, customStat, recordCandidate = null) {
      if (matchOver) return true;
      scores[slotIndex] = (scores[slotIndex] || 0) + 1;
      roundNum++;
      global.WhyntAudio.goalThump();
      syncScoresHud(slotIndex, null);

      if (scores[slotIndex] === targetScore - 1 && targetScore > 1 && hooks.onDrama) {
        hooks.onDrama(`Match Point · ${roster[slotIndex].name}`);
      }

      if (scores[slotIndex] >= targetScore) {
        matchOver = true;
        global.WhyntAudio.victoryFanfare();
        if (hooks.onMatchEnd) {
          hooks.onMatchEnd({
            winnerIndex: slotIndex,
            scores: [...scores],
            stageName: aiEnabled ? `Solo · ${diffMode.toUpperCase()}` : (roster.length >= 3 ? `${roster.length}P Table` : 'Flagship'),
            statText: customStat || `Victory by ${roster[slotIndex].name}`,
            recordCandidate
          });
        }
        return true;
      }
      return false;
    }

    /* =================================================================
     * 1. CONNECT 4 (NO TIMER · GRAVITY BOUNCE · GHOST PREVIEW · UPGRADES)
     * ================================================================= */
    let c4 = null;
    let c4HoverCol = -1;

    function initConnect4() {
      const party = roster.length >= 3;
      const cols = party ? 9 : 7;
      const rows = party ? 7 : 6;
      c4HoverCol = -1;
      c4 = {
        cols,
        rows,
        grid: Array.from({ length: rows }, () => Array(cols).fill(-1)),
        turn: 0,
        locked: false,
        winCells: [],
        lastDrop: null,
        moves: 0,
        history: [],
        boosts: roster.map(() => ({ widen: true, zap: true, double: true })),
        armed: null,
        extraDrops: 0
      };
      notifyTurn(0);
      pushStatusHud('NO TIMER');
      renderConnect4();
    }

    function getDropRow(grid, rows, col) {
      for (let r = rows - 1; r >= 0; r--) if (grid[r][col] === -1) return r;
      return -1;
    }

    function checkC4Win(grid, rows, cols, player) {
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] !== player) continue;
          for (const [dr, dc] of dirs) {
            const cells = [[r, c]];
            for (let k = 1; k < 4; k++) {
              const nr = r + dr * k, nc = c + dc * k;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === player) cells.push([nr, nc]);
              else break;
            }
            if (cells.length === 4) return cells;
          }
        }
      }
      return null;
    }

    function useC4Boost(slot, power) {
      if (!c4 || c4.locked || matchOver || c4.turn !== slot) return;
      const b = c4.boosts[slot];
      if (!b || !b[power]) return;
      const name = roster[slot]?.name || `P${slot + 1}`;

      if (power === 'widen') {
        if (c4.cols >= 10) return;
        b.widen = false;
        c4.cols += 1;
        c4.grid.forEach((row) => row.push(-1));
        c4.lastDrop = null;
        global.WhyntAudio.powerUpGood();
        if (hooks.onDrama) hooks.onDrama(`${name} Widened Board · ${c4.cols} Cols`);
        renderConnect4(`${name} expanded the board to ${c4.cols} columns`);
      } else if (power === 'zap') {
        c4.armed = c4.armed === 'zap' ? null : 'zap';
        global.WhyntAudio.glassClink(1.3);
        renderConnect4(c4.armed === 'zap' ? `${name}: Tap any column to zap its top disc` : null);
      } else if (power === 'double') {
        b.double = false;
        c4.extraDrops = 1;
        c4.armed = null;
        global.WhyntAudio.powerUpGood();
        if (hooks.onDrama) hooks.onDrama(`${name} Armed 2× Drop`);
        renderConnect4(`${name}: 2× Drop active — place 2 discs`);
      }
    }

    function undoC4Move() {
      if (!c4 || c4.locked || matchOver || !aiEnabled || netMode !== 'local') return;
      if (c4.history.length < 2) return;
      for (let k = 0; k < 2; k++) {
        const last = c4.history.pop();
        if (last) c4.grid[last.r][last.c] = -1;
      }
      c4.moves = Math.max(0, c4.moves - 2);
      c4.lastDrop = null;
      c4.turn = 0;
      c4.armed = null;
      global.WhyntAudio.glassClink(0.95);
      renderConnect4('Undid last turn');
    }

    function chooseC4AiCol() {
      const { cols, rows, grid } = c4;
      const valid = [];
      for (let c = 0; c < cols; c++) if (getDropRow(grid, rows, c) >= 0) valid.push(c);
      if (!valid.length) return -1;

      const winChance = diffMode === 'chill' ? 0.68 : 1.0;
      const blockChance = diffMode === 'chill' ? 0.52 : (diffMode === 'balanced' ? 0.84 : 1.0);

      // 1. Immediate win
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        grid[r][c] = 1; const win = checkC4Win(grid, rows, cols, 1); grid[r][c] = -1;
        if (win && Math.random() < winChance) return c;
      }
      // 2. Immediate block
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        grid[r][c] = 0; const win = checkC4Win(grid, rows, cols, 0); grid[r][c] = -1;
        if (win && Math.random() < blockChance) return c;
      }

      // CHILL: Organic human-like play — natural center-leaning choice with playful variety, zero 2-ply trap lookahead!
      if (diffMode === 'chill') {
        const weighted = [];
        const mid = Math.floor(cols / 2);
        for (const c of valid) {
          const w = Math.max(1, 4 - Math.abs(c - mid));
          for (let k = 0; k < w; k++) weighted.push(c);
        }
        return weighted[Math.floor(Math.random() * weighted.length)];
      }

      // BALANCED: Light 1-ply positional scoring with small randomness
      if (diffMode === 'balanced') {
        const scored = valid.map((c) => {
          const r = getDropRow(grid, rows, c);
          let sc = (cols - Math.abs(c - Math.floor(cols / 2))) * 3 + Math.random() * 11;
          grid[r][c] = 1;
          if (r > 0) {
            grid[r - 1][c] = 0;
            if (checkC4Win(grid, rows, cols, 0)) sc -= 80;
            grid[r - 1][c] = -1;
          }
          grid[r][c] = -1;
          return { c, sc };
        }).sort((a, b) => b.sc - a.sc);
        return scored[0].c;
      }

      // SHARP: Full 2-ply tactical scoring
      let bestCol = valid[0], bestScore = -9999;
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        let score = (cols - Math.abs(c - Math.floor(cols / 2))) * 4;
        grid[r][c] = 1;
        if (r > 0) {
          grid[r - 1][c] = 0;
          if (checkC4Win(grid, rows, cols, 0)) score -= 500;
          grid[r - 1][c] = -1;
        }
        let threats = 0;
        for (const c2 of valid) {
          const r2 = getDropRow(grid, rows, c2);
          if (r2 < 0) continue;
          grid[r2][c2] = 1;
          if (checkC4Win(grid, rows, cols, 1)) threats++;
          grid[r2][c2] = -1;
        }
        score += threats * 45 + Math.random() * 2;
        grid[r][c] = -1;
        if (score > bestScore) { bestScore = score; bestCol = c; }
      }
      return bestCol;
    }

    function dropC4(col) {
      if (!c4 || c4.locked || matchOver) return;
      const slot = c4.turn;

      if (c4.armed === 'zap') {
        let topRow = -1;
        for (let r = 0; r < c4.rows; r++) {
          if (c4.grid[r][col] !== -1) { topRow = r; break; }
        }
        if (topRow < 0) return;
        c4.grid[topRow][col] = -1;
        c4.boosts[slot].zap = false;
        c4.armed = null;
        c4.lastDrop = null;
        global.WhyntAudio.powerUpDebuff();
        if (hooks.onDrama) hooks.onDrama(`${roster[slot].name} Zapped Column ${col + 1}`);
        renderConnect4(`${roster[slot].name} zapped a disc — now drop yours`);
        return;
      }

      const row = getDropRow(c4.grid, c4.rows, col);
      if (row < 0) return;

      c4.grid[row][col] = slot;
      c4.lastDrop = { r: row, c: col, slot };
      c4.history.push({ r: row, c: col, slot });
      c4.moves++;
      global.WhyntAudio.discDrop();

      const win = checkC4Win(c4.grid, c4.rows, c4.cols, slot);
      if (win) {
        c4.winCells = win;
        c4.locked = true;
        c4.extraDrops = 0;
        pushStatusHud('CONNECT 4');
        renderConnect4(`${roster[slot].name} connected four!`);
        later(() => {
          const ended = awardBoardPoint(slot, `Connect 4 in ${c4.moves} moves`);
          if (!ended) initConnect4();
        }, 1250);
        return;
      }

      if (c4.grid[0].every((v) => v !== -1)) {
        c4.locked = true;
        c4.extraDrops = 0;
        renderConnect4('Board full — fresh grid...');
        later(() => initConnect4(), 1100);
        return;
      }

      if (c4.extraDrops > 0) {
        c4.extraDrops--;
        renderConnect4(`${roster[slot].name}: Bonus 2nd Drop`);
        return;
      }

      c4.turn = (c4.turn + 1) % roster.length;
      notifyTurn(c4.turn);
      pushStatusHud(aiEnabled && c4.turn === 1 ? 'AI TURN' : 'NO TIMER');
      renderConnect4();

      if (aiEnabled && c4.turn === 1) {
        c4.locked = true;
        later(() => {
          c4.locked = false;
          const aiCol = chooseC4AiCol();
          if (aiCol >= 0) dropC4(aiCol);
        }, diffMode === 'chill' ? 480 : 380);
      }
    }

    function updateC4HoverVisuals(colIdx) {
      c4HoverCol = colIdx;
      const canAct = c4 && !c4.locked && !(aiEnabled && c4.turn === 1) && (netMode === 'local' || c4.turn === localSlot);
      const railSlots = container.querySelectorAll('.c4-preview-slot');
      railSlots.forEach((s) => {
        const idx = Number(s.dataset.col);
        s.classList.toggle('active', canAct && idx === colIdx && getDropRow(c4.grid, c4.rows, idx) >= 0);
      });
      container.querySelectorAll('.c4-cell.landing-hint').forEach((el) => el.classList.remove('landing-hint'));
      if (canAct && colIdx >= 0 && colIdx < c4.cols && c4.armed !== 'zap') {
        const targetRow = getDropRow(c4.grid, c4.rows, colIdx);
        if (targetRow >= 0) {
          const cell = container.querySelector(`.c4-cell[data-r="${targetRow}"][data-c="${colIdx}"]`);
          if (cell) cell.classList.add('landing-hint');
        }
      }
    }

    function renderConnect4(customBanner = null) {
      const cur = roster[c4.turn];
      const winSet = new Set(c4.winCells.map(([r, c]) => `${r}_${c}`));
      const isZap = c4.armed === 'zap';
      const canAct = !c4.locked && !(aiEnabled && c4.turn === 1) && (netMode === 'local' || c4.turn === localSlot);
      const b = c4.boosts[c4.turn] || {};

      let railHtml = '';
      let colsHtml = '';
      for (let c = 0; c < c4.cols; c++) {
        railHtml += `
          <div class="c4-preview-slot" data-col="${c}">
            <div class="c4-ghost-disc slot-${c4.turn}"></div>
          </div>
        `;
        let cellsHtml = '';
        for (let r = 0; r < c4.rows; r++) {
          const val = c4.grid[r][c];
          const isWin = winSet.has(`${r}_${c}`);
          const isNew = c4.lastDrop && c4.lastDrop.r === r && c4.lastDrop.c === c;
          const dropDist = (r + 1) * 100;
          const discCls = `c4-disc slot-${val}${isWin ? ' win-cell' : ''}${isNew ? ' disc-fall' : ''}`;
          cellsHtml += `
            <div class="c4-cell" data-r="${r}" data-c="${c}">
              ${val >= 0 ? `<div class="${discCls}" style="--drop-pct:-${dropDist}%"></div>` : ''}
            </div>
          `;
        }
        colsHtml += `<div class="c4-col${isZap ? ' zap-ready' : ''}" data-col="${c}" role="button" aria-label="Drop in column ${c + 1}">${cellsHtml}</div>`;
      }

      const showUndo = aiEnabled && netMode === 'local';
      container.innerHTML = `
        <div class="board-shell c4-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[c4.turn], 16)}
            <span>${customBanner || `${cur.name}'s turn · Relaxed (No Timer)`}</span>
          </div>

          <div class="c4-frame">
            <div class="c4-preview-rail" style="grid-template-columns:repeat(${c4.cols}, 1fr);">${railHtml}</div>
            <div class="c4-board" style="grid-template-columns:repeat(${c4.cols}, 1fr);">${colsHtml}</div>
          </div>

          <div class="board-power-bar">
            <button class="power-chip" data-c4power="widen" style="--chip-accent:#44A87D" ${(!canAct || !b.widen || c4.cols >= 10) ? 'disabled' : ''}>
              <span class="power-chip-dot"></span><span>WIDE +1 COL</span>
            </button>
            <button class="power-chip${isZap ? ' armed' : ''}" data-c4power="zap" style="--chip-accent:#D9626E" ${(!canAct || !b.zap || c4.moves === 0) ? 'disabled' : ''}>
              <span class="power-chip-dot"></span><span>${isZap ? 'TAP COL TO ZAP' : 'ZAP TOP DISC'}</span>
            </button>
            <button class="power-chip${c4.extraDrops > 0 ? ' armed' : ''}" data-c4power="double" style="--chip-accent:#DEA23A" ${(!canAct || !b.double || c4.extraDrops > 0) ? 'disabled' : ''}>
              <span class="power-chip-dot"></span><span>2× DROP</span>
            </button>
            ${showUndo ? `<button class="power-chip" id="btnC4Undo" style="--chip-accent:#A9A194" ${(!canAct || c4.history.length < 2) ? 'disabled' : ''}>${uiIconHtml('undo', 12)}<span>UNDO</span></button>` : ''}
          </div>
          <div class="board-helper-text">No turn timer — take your time. Hover to preview landing slot, tap column (or keys 1–${c4.cols}) to drop. First to ${targetScore} rounds wins.</div>
        </div>
      `;

      container.querySelectorAll('.c4-col').forEach((el) => {
        const col = Number(el.dataset.col);
        el.addEventListener('pointerenter', () => updateC4HoverVisuals(col));
        el.addEventListener('pointerleave', () => updateC4HoverVisuals(-1));
        el.addEventListener('click', () => {
          if (aiEnabled && c4.turn === 1) return;
          if (netMode !== 'local' && c4.turn !== localSlot) return;
          if (netMode === 'guest') {
            if (hooks.onNetBoardInput) hooks.onNetBoardInput({ kind: 'connect4', idx: col });
            return;
          }
          dropC4(col);
        });
      });

      container.querySelectorAll('[data-c4power]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!canAct) return;
          const power = btn.dataset.c4power;
          if (netMode === 'guest') {
            if (hooks.onNetBoardInput) hooks.onNetBoardInput({ kind: 'c4Boost', power });
            return;
          }
          useC4Boost(c4.turn, power);
        });
      });

      const undoBtn = container.querySelector('#btnC4Undo');
      if (undoBtn) undoBtn.addEventListener('click', undoC4Move);

      if (c4HoverCol >= 0) updateC4HoverVisuals(c4HoverCol);
      emitBoardState({ banner: customBanner });
    }

    /* =================================================================
     * 2. GLASS FLIP (8×8 REVERSI · ZERO TIMER · DOMINO FLIPS · 1P UNDO)
     * ================================================================= */
    let rev = null;
    const REV_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    const REV_WEIGHTS = [
      100, -20, 12,  6,  6, 12, -20, 100,
      -20, -40, -4, -4, -4, -4, -40, -20,
       12,  -4,  4,  2,  2,  4,  -4,  12,
        6,  -4,  2,  1,  1,  2,  -4,   6,
        6,  -4,  2,  1,  1,  2,  -4,   6,
       12,  -4,  4,  2,  2,  4,  -4,  12,
      -20, -40, -4, -4, -4, -4, -40, -20,
      100, -20, 12,  6,  6, 12, -20, 100
    ];

    function initReversi() {
      const board = Array(64).fill(-1);
      board[27] = 1; board[28] = 0;
      board[35] = 0; board[36] = 1;
      rev = {
        board,
        turn: 0,
        locked: false,
        lastPlaced: -1,
        flipped: [],
        moves: 0,
        undoStack: []
      };
      scores = [2, 2];
      syncScoresHud(-1, null);
      notifyTurn(0);
      pushStatusHud('NO TIMER');
      renderReversi();
    }

    function undoReversiMove() {
      if (!rev || rev.locked || matchOver || !aiEnabled || netMode !== 'local') return;
      if (!rev.undoStack || !rev.undoStack.length) return;
      const snap = rev.undoStack.pop();
      rev.board = [...snap.board];
      rev.moves = snap.moves;
      rev.turn = 0;
      rev.lastPlaced = -1;
      rev.flipped = [];
      const [c0, c1] = countReversiScores(rev.board);
      scores = [c0, c1];
      syncScoresHud(-1, null);
      global.WhyntAudio.glassClink(0.95);
      renderReversi('Undid last turn');
    }

    function getReversiFlips(board, idx, slot) {
      if (board[idx] !== -1) return [];
      const r = Math.floor(idx / 8), c = idx % 8;
      const opp = 1 - slot;
      const flips = [];
      for (const [dr, dc] of REV_DIRS) {
        const line = [];
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc] === opp) {
          line.push(nr * 8 + nc);
          nr += dr; nc += dc;
        }
        if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc] === slot) {
          flips.push(...line);
        }
      }
      return flips;
    }

    function getValidReversiMoves(board, slot) {
      const map = new Map();
      for (let i = 0; i < 64; i++) {
        const fl = getReversiFlips(board, i, slot);
        if (fl.length > 0) map.set(i, fl);
      }
      return map;
    }

    function countReversiScores(board) {
      let c0 = 0, c1 = 0;
      for (let i = 0; i < 64; i++) {
        if (board[i] === 0) c0++;
        else if (board[i] === 1) c1++;
      }
      return [c0, c1];
    }

    function chooseReversiAiMove(validMap) {
      const entries = Array.from(validMap.entries());
      if (!entries.length) return -1;

      // CHILL: Casual human play — picks freely without guarding corners ruthlessly!
      if (diffMode === 'chill') {
        if (Math.random() < 0.65) {
          return entries[Math.floor(Math.random() * entries.length)][0];
        }
        // Softly prefer moderate flips rather than corner locks
        const sorted = [...entries].sort((a, b) => a[1].length - b[1].length);
        return sorted[Math.floor(Math.random() * Math.min(3, sorted.length))][0];
      }

      // BALANCED: Mix of flip count and light positional awareness
      if (diffMode === 'balanced') {
        let bestIdx = entries[0][0], bestScore = -9999;
        for (const [idx, fl] of entries) {
          const sc = (REV_WEIGHTS[idx] * 0.35) + fl.length * 4 + Math.random() * 14;
          if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
        }
        return bestIdx;
      }

      // SHARP: Full positional corner control
      let bestIdx = entries[0][0], bestScore = -9999;
      for (const [idx, fl] of entries) {
        const sc = REV_WEIGHTS[idx] + fl.length * 3 + Math.random() * 2;
        if (sc > bestScore) { bestScore = sc; bestIdx = idx; }
      }
      return bestIdx;
    }

    function playReversiCell(idx) {
      if (!rev || rev.locked || matchOver) return;
      const slot = rev.turn;
      const flips = getReversiFlips(rev.board, idx, slot);
      if (!flips.length) return;

      // Save undo snapshot right before human's move in 1P
      if (aiEnabled && netMode === 'local' && slot === 0) {
        rev.undoStack.push({ board: [...rev.board], moves: rev.moves });
        if (rev.undoStack.length > 20) rev.undoStack.shift();
      }

      rev.board[idx] = slot;
      flips.forEach((f) => { rev.board[f] = slot; });
      rev.lastPlaced = idx;
      rev.flipped = flips;
      rev.moves++;

      const [c0, c1] = countReversiScores(rev.board);
      scores = [c0, c1];
      syncScoresHud(slot, null);
      global.WhyntAudio.glassClink(1.25 + Math.min(0.45, flips.length * 0.08));

      const nextSlot = 1 - slot;
      const nextValid = getValidReversiMoves(rev.board, nextSlot);
      const curValid = getValidReversiMoves(rev.board, slot);

      if (nextValid.size === 0 && curValid.size === 0) {
        rev.locked = true;
        renderReversi(`Board complete · ${roster[0].name} ${c0} – ${c1} ${roster[1].name}`);
        const winnerIndex = c0 >= c1 ? 0 : 1;
        later(() => {
          matchOver = true;
          global.WhyntAudio.victoryFanfare();
          if (hooks.onMatchEnd) {
            hooks.onMatchEnd({
              winnerIndex,
              scores: [c0, c1],
              stageName: aiEnabled ? `Solo · ${diffMode.toUpperCase()}` : 'Glass Flip',
              statText: `Final Discs · ${roster[0].name} ${c0} – ${c1} ${roster[1].name}`,
              recordCandidate: { label: `${Math.max(c0, c1)} DISCS`, raw: Math.max(c0, c1), holder: roster[winnerIndex].name }
            });
          }
        }, 900);
        return;
      }

      if (nextValid.size > 0) {
        rev.turn = nextSlot;
        notifyTurn(rev.turn);
        pushStatusHud(aiEnabled && rev.turn === 1 ? 'AI TURN' : 'NO TIMER');
        renderReversi();
      } else {
        if (hooks.onDrama) hooks.onDrama(`${roster[nextSlot].name} has no moves · Pass`);
        renderReversi(`${roster[nextSlot].name} passes — ${roster[slot].name} goes again`);
      }

      if (aiEnabled && rev.turn === 1) {
        rev.locked = true;
        later(() => {
          rev.locked = false;
          const vm = getValidReversiMoves(rev.board, 1);
          const aiIdx = chooseReversiAiMove(vm);
          if (aiIdx >= 0) playReversiCell(aiIdx);
        }, 500);
      }
    }

    function renderReversi(customBanner = null) {
      const cur = roster[rev.turn];
      const canAct = !rev.locked && !(aiEnabled && rev.turn === 1) && (netMode === 'local' || rev.turn === localSlot);
      const validMap = canAct ? getValidReversiMoves(rev.board, rev.turn) : new Map();
      const flipOrder = new Map();
      (rev.flipped || []).forEach((cellIdx, orderIdx) => flipOrder.set(cellIdx, orderIdx));
      const showUndo = aiEnabled && netMode === 'local';

      let cellsHtml = '';
      for (let i = 0; i < 64; i++) {
        const v = rev.board[i];
        const flips = validMap.get(i);
        const isFlip = flipOrder.has(i);
        const flipDelay = isFlip ? (flipOrder.get(i) * 48) : 0;
        const isNew = i === rev.lastPlaced;
        const cls = ['rev-cell'];
        if (flips) cls.push('valid-move');
        cellsHtml += `
          <button class="${cls.join(' ')}" data-idx="${i}" type="button" aria-label="Square ${i + 1}">
            ${v >= 0
              ? `<span class="rev-disc slot-${v}${isFlip ? ' flip-ripple' : ''}${isNew ? ' disc-pop' : ''}"${isFlip ? ` style="--flip-delay:${flipDelay}ms"` : ''}></span>`
              : (flips ? `<span class="rev-hint-dot" style="--slot-color:${SLOT_COLORS[rev.turn]}">+${flips.length}</span>` : '')}
          </button>
        `;
      }

      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[rev.turn], 16)}
            <span>${customBanner || `${cur.name}'s turn · Flip rival discs`}</span>
          </div>
          <div class="rev-board">${cellsHtml}</div>
          ${showUndo ? `
            <div class="board-power-bar">
              <button class="power-chip" id="btnRevUndo" style="--chip-accent:#A9A194" ${(!canAct || !(rev.undoStack && rev.undoStack.length)) ? 'disabled' : ''}>
                ${uiIconHtml('undo', 12)}<span>UNDO TURN</span>
              </button>
            </div>` : ''}
          <div class="board-helper-text">Sandwich rival discs horizontally, vertically, or diagonally to flip them to your color. No turn timer.</div>
        </div>
      `;

      container.querySelectorAll('.rev-cell.valid-move').forEach((el) => {
        el.addEventListener('click', () => {
          if (!canAct) return;
          const idx = Number(el.dataset.idx);
          if (netMode === 'guest') {
            if (hooks.onNetBoardInput) hooks.onNetBoardInput({ kind: 'reversi', idx });
            return;
          }
          playReversiCell(idx);
        });
      });

      const undoBtn = container.querySelector('#btnRevUndo');
      if (undoBtn) undoBtn.addEventListener('click', undoReversiMove);

      emitBoardState({ banner: customBanner });
    }

    /* =================================================================
     * 3. NEON BOXES (DOTS & BOXES · 1P–4P · ZERO TIMER · CHAIN COMBOS)
     * ================================================================= */
    let bx = null;

    function initBoxes() {
      const size = roster.length >= 3 ? 5 : 4;
      bx = {
        size,
        hEdges: Array.from({ length: size + 1 }, () => Array(size).fill(-1)),
        vEdges: Array.from({ length: size }, () => Array(size + 1).fill(-1)),
        boxes: Array.from({ length: size }, () => Array(size).fill(-1)),
        turn: 0,
        locked: false,
        chain: 0,
        moves: 0,
        lastEdge: null,
        undoStack: []
      };
      scores = roster.map(() => 0);
      syncScoresHud(-1, null);
      notifyTurn(0);
      pushStatusHud('NO TIMER');
      renderBoxes();
    }

    function undoBoxesMove() {
      if (!bx || bx.locked || matchOver || !aiEnabled || netMode !== 'local') return;
      if (!bx.undoStack || !bx.undoStack.length) return;
      const snap = bx.undoStack.pop();
      bx.hEdges = snap.hEdges.map((r) => [...r]);
      bx.vEdges = snap.vEdges.map((r) => [...r]);
      bx.boxes = snap.boxes.map((r) => [...r]);
      scores = [...snap.scores];
      bx.moves = snap.moves;
      bx.turn = 0;
      bx.chain = 0;
      bx.lastEdge = null;
      syncScoresHud(-1, null);
      global.WhyntAudio.glassClink(0.95);
      renderBoxes('Undid last turn');
    }

    function countBoxSides(hEdges, vEdges, r, c) {
      let n = 0;
      if (hEdges[r][c] >= 0) n++;
      if (hEdges[r + 1][c] >= 0) n++;
      if (vEdges[r][c] >= 0) n++;
      if (vEdges[r][c + 1] >= 0) n++;
      return n;
    }

    function chooseBoxesAiEdge() {
      const { size, hEdges, vEdges } = bx;
      const all = [];
      for (let r = 0; r <= size; r++) {
        for (let c = 0; c < size; c++) if (hEdges[r][c] === -1) all.push({ type: 'h', r, c });
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c <= size; c++) if (vEdges[r][c] === -1) all.push({ type: 'v', r, c });
      }
      if (!all.length) return null;

      // 1. Check for any 3-sided box to close
      const claimChance = diffMode === 'chill' ? 0.68 : 1.0;
      for (const e of all) {
        const adj = e.type === 'h'
          ? [[e.r - 1, e.c], [e.r, e.c]]
          : [[e.r, e.c - 1], [e.r, e.c]];
        for (const [br, bc] of adj) {
          if (br >= 0 && br < size && bc >= 0 && bc < size && countBoxSides(hEdges, vEdges, br, bc) === 3) {
            if (Math.random() < claimChance) return e;
          }
        }
      }

      // 2. Safe edges that don't hand away a 3-sided box
      const safe = all.filter((e) => {
        const adj = e.type === 'h'
          ? [[e.r - 1, e.c], [e.r, e.c]]
          : [[e.r, e.c - 1], [e.r, e.c]];
        for (const [br, bc] of adj) {
          if (br >= 0 && br < size && bc >= 0 && bc < size && countBoxSides(hEdges, vEdges, br, bc) === 2) {
            return false;
          }
        }
        return true;
      });

      // CHILL: Sometimes opens a friendly box so the human gets exciting chain combos!
      const safeChance = diffMode === 'chill' ? 0.52 : (diffMode === 'balanced' ? 0.78 : 1.0);
      const pool = (safe.length && Math.random() < safeChance) ? safe : all;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function playBoxesEdge(type, r, c) {
      if (!bx || bx.locked || matchOver) return;
      if (type === 'h') {
        if (bx.hEdges[r][c] !== -1) return;
      } else {
        if (bx.vEdges[r][c] !== -1) return;
      }

      const slot = bx.turn;
      if (aiEnabled && netMode === 'local' && slot === 0) {
        bx.undoStack.push({
          hEdges: bx.hEdges.map((row) => [...row]),
          vEdges: bx.vEdges.map((row) => [...row]),
          boxes: bx.boxes.map((row) => [...row]),
          scores: [...scores],
          moves: bx.moves
        });
        if (bx.undoStack.length > 20) bx.undoStack.shift();
      }

      if (type === 'h') bx.hEdges[r][c] = slot;
      else bx.vEdges[r][c] = slot;

      bx.lastEdge = `${type}_${r}_${c}`;
      bx.moves++;

      let claimed = 0;
      const newBoxes = [];
      for (let br = 0; br < bx.size; br++) {
        for (let bc = 0; bc < bx.size; bc++) {
          if (bx.boxes[br][bc] === -1 && countBoxSides(bx.hEdges, bx.vEdges, br, bc) === 4) {
            bx.boxes[br][bc] = slot;
            scores[slot] = (scores[slot] || 0) + 1;
            claimed++;
            newBoxes.push(`${br}_${bc}`);
          }
        }
      }
      bx.lastClaimed = newBoxes;

      if (claimed > 0) {
        bx.chain += claimed;
        global.WhyntAudio.powerUpGood();
        syncScoresHud(slot, null);
        if (bx.chain >= 2 && hooks.onDrama) hooks.onDrama(`${roster[slot].name} · Chain ×${bx.chain}`);
      } else {
        bx.chain = 0;
        global.WhyntAudio.glassClink(1.18);
        bx.turn = (bx.turn + 1) % roster.length;
        notifyTurn(bx.turn);
      }

      const totalBoxes = bx.size * bx.size;
      const claimedTotal = scores.reduce((a, b) => a + b, 0);
      if (claimedTotal >= totalBoxes) {
        bx.locked = true;
        const maxVal = Math.max(...scores);
        const winnerIndex = scores.indexOf(maxVal);
        renderBoxes(`${roster[winnerIndex].name} wins with ${maxVal} boxes!`);
        later(() => {
          matchOver = true;
          global.WhyntAudio.victoryFanfare();
          if (hooks.onMatchEnd) {
            hooks.onMatchEnd({
              winnerIndex,
              scores: [...scores],
              stageName: aiEnabled ? `Solo · ${diffMode.toUpperCase()}` : 'Neon Boxes',
              statText: `Claimed ${maxVal} of ${totalBoxes} boxes`,
              recordCandidate: { label: `${maxVal} BOXES`, raw: maxVal, holder: roster[winnerIndex].name }
            });
          }
        }, 900);
        return;
      }

      pushStatusHud(aiEnabled && bx.turn === 1 ? 'AI TURN' : 'NO TIMER');
      renderBoxes(claimed > 0 ? `${roster[slot].name} claimed +${claimed} · Bonus turn!` : null);

      if (aiEnabled && bx.turn === 1) {
        bx.locked = true;
        later(() => {
          bx.locked = false;
          const pick = chooseBoxesAiEdge();
          if (pick) playBoxesEdge(pick.type, pick.r, pick.c);
        }, 440);
      }
    }

    function renderBoxes(customBanner = null) {
      const cur = roster[bx.turn];
      const canAct = !bx.locked && !(aiEnabled && bx.turn === 1) && (netMode === 'local' || bx.turn === localSlot);
      const showUndo = aiEnabled && netMode === 'local';
      const claimedSet = new Set(bx.lastClaimed || []);
      const n = bx.size;
      const tpl = Array.from({ length: n * 2 + 1 }, (_, i) => (i % 2 === 0 ? '12px' : '1fr')).join(' ');
      let cellsHtml = '';

      for (let gr = 0; gr < n * 2 + 1; gr++) {
        for (let gc = 0; gc < n * 2 + 1; gc++) {
          const isRowDot = gr % 2 === 0;
          const isColDot = gc % 2 === 0;
          if (isRowDot && isColDot) {
            cellsHtml += '<div class="bx-dot"></div>';
          } else if (isRowDot && !isColDot) {
            const r = gr / 2, c = (gc - 1) / 2;
            const owner = bx.hEdges[r][c];
            const isNew = bx.lastEdge === `h_${r}_${c}`;
            cellsHtml += `<button class="bx-edge bx-h${owner >= 0 ? ` owned slot-${owner}` : ''}${isNew ? ' edge-pop' : ''}" data-type="h" data-r="${r}" data-c="${c}" style="--hover-color:${SLOT_COLORS[bx.turn]}" type="button" aria-label="Horizontal edge ${r + 1}-${c + 1}"></button>`;
          } else if (!isRowDot && isColDot) {
            const r = (gr - 1) / 2, c = gc / 2;
            const owner = bx.vEdges[r][c];
            const isNew = bx.lastEdge === `v_${r}_${c}`;
            cellsHtml += `<button class="bx-edge bx-v${owner >= 0 ? ` owned slot-${owner}` : ''}${isNew ? ' edge-pop' : ''}" data-type="v" data-r="${r}" data-c="${c}" style="--hover-color:${SLOT_COLORS[bx.turn]}" type="button" aria-label="Vertical edge ${r + 1}-${c + 1}"></button>`;
          } else {
            const br = (gr - 1) / 2, bc = (gc - 1) / 2;
            const owner = bx.boxes[br][bc];
            const p = owner >= 0 ? roster[owner] : null;
            const isPop = claimedSet.has(`${br}_${bc}`);
            cellsHtml += `<div class="bx-square${owner >= 0 ? ` claimed slot-${owner}` : ''}${isPop ? ' box-claim-pop' : ''}">${p ? crestHtml(p.avatar, SLOT_COLORS[owner], 20) : ''}</div>`;
          }
        }
      }

      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[bx.turn], 16)}
            <span>${customBanner || `${cur.name}'s turn · Connect two pins`}</span>
          </div>
          <div class="bx-board" style="grid-template-columns:${tpl};grid-template-rows:${tpl};">${cellsHtml}</div>
          ${showUndo ? `
            <div class="board-power-bar">
              <button class="power-chip" id="btnBxUndo" style="--chip-accent:#A9A194" ${(!canAct || !(bx.undoStack && bx.undoStack.length)) ? 'disabled' : ''}>
                ${uiIconHtml('undo', 12)}<span>UNDO TURN</span>
              </button>
            </div>` : ''}
          <div class="board-helper-text">Tap any edge between two pins to draw a bar. Closing the 4th side claims the tile and grants a bonus turn.</div>
        </div>
      `;

      container.querySelectorAll('.bx-edge:not(.owned)').forEach((el) => {
        el.addEventListener('click', () => {
          if (!canAct) return;
          const type = el.dataset.type;
          const r = Number(el.dataset.r);
          const c = Number(el.dataset.c);
          if (netMode === 'guest') {
            if (hooks.onNetBoardInput) hooks.onNetBoardInput({ kind: 'boxes', type, r, c });
            return;
          }
          playBoxesEdge(type, r, c);
        });
      });

      const undoBtn = container.querySelector('#btnBxUndo');
      if (undoBtn) undoBtn.addEventListener('click', undoBoxesMove);

      emitBoardState({ banner: customBanner });
    }

    /* =================================================================
     * 4. GLASS 2048 (SOLO ORIGINAL · ZERO TIMER · SWIPE/KEYS · UNDO)
     * ================================================================= */
    let g2 = null;

    function spawn2048Tile(grid) {
      const empties = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) if (grid[r][c] === 0) empties.push([r, c]);
      }
      if (!empties.length) return null;
      const [r, c] = empties[Math.floor(Math.random() * empties.length)];
      grid[r][c] = Math.random() < 0.88 ? 2 : 4;
      return `${r}_${c}`;
    }

    function has2048Moves(grid) {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = grid[r][c];
          if (v === 0) return true;
          if (c < 3 && grid[r][c + 1] === v) return true;
          if (r < 3 && grid[r + 1][c] === v) return true;
        }
      }
      return false;
    }

    function max2048Tile(grid) {
      let m = 0;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c] > m) m = grid[r][c];
      return m;
    }

    function init2048() {
      const grid = Array.from({ length: 4 }, () => Array(4).fill(0));
      const s1 = spawn2048Tile(grid);
      const s2 = spawn2048Tile(grid);
      g2 = {
        grid,
        score: 0,
        lastGain: 0,
        moves: 0,
        won2048: false,
        spawned: s2 || s1,
        merged: [],
        undoStack: []
      };
      scores = [0];
      syncScoresHud(-1, 'SOLO');
      notifyTurn(0);
      pushStatusHud('NO TIMER');
      render2048();
    }

    function undo2048() {
      if (!g2 || matchOver || !g2.undoStack.length) return;
      const snap = g2.undoStack.pop();
      g2.grid = snap.grid.map((row) => [...row]);
      g2.score = snap.score;
      g2.moves = snap.moves;
      g2.lastGain = 0;
      g2.spawned = null;
      g2.merged = [];
      scores = [g2.score];
      syncScoresHud(-1, 'SOLO');
      global.WhyntAudio.glassClink(0.95);
      render2048('Undid last swipe');
    }

    function finish2048Run() {
      if (!g2 || matchOver) return;
      matchOver = true;
      const bestTile = max2048Tile(g2.grid);
      global.WhyntAudio.victoryFanfare();
      if (hooks.onMatchEnd) {
        hooks.onMatchEnd({
          winnerIndex: 0,
          scores: [g2.score],
          stageName: `Best Tile ${bestTile}`,
          statText: `Score ${g2.score} · Best Tile ${bestTile} · ${g2.moves} moves`,
          recordCandidate: g2.score > 0 ? { label: `${g2.score} PTS`, raw: g2.score, holder: roster[0].name } : null
        });
      }
    }

    function slideLineLeft(vals) {
      const compact = vals.filter((v) => v > 0);
      const out = [];
      const mergedIdx = [];
      let gain = 0;
      for (let i = 0; i < compact.length; i++) {
        if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
          const val = compact[i] * 2;
          out.push(val);
          mergedIdx.push(out.length - 1);
          gain += val;
          i++;
        } else {
          out.push(compact[i]);
        }
      }
      while (out.length < 4) out.push(0);
      return { out, mergedIdx, gain };
    }

    function move2048(dir) {
      if (!g2 || matchOver) return;
      const prev = g2.grid.map((row) => [...row]);
      const next = Array.from({ length: 4 }, () => Array(4).fill(0));
      const merged = [];
      let totalGain = 0;

      for (let i = 0; i < 4; i++) {
        let line = [];
        for (let j = 0; j < 4; j++) {
          if (dir === 'left') line.push(prev[i][j]);
          else if (dir === 'right') line.push(prev[i][3 - j]);
          else if (dir === 'up') line.push(prev[j][i]);
          else line.push(prev[3 - j][i]);
        }
        const { out, mergedIdx, gain } = slideLineLeft(line);
        totalGain += gain;
        const mSet = new Set(mergedIdx);
        for (let j = 0; j < 4; j++) {
          let r = i, c = j;
          if (dir === 'right') { r = i; c = 3 - j; }
          else if (dir === 'up') { r = j; c = i; }
          else if (dir === 'down') { r = 3 - j; c = i; }
          next[r][c] = out[j];
          if (mSet.has(j)) merged.push(`${r}_${c}`);
        }
      }

      let changed = false;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) if (next[r][c] !== prev[r][c]) changed = true;
      }
      if (!changed) return;

      g2.undoStack.push({ grid: prev, score: g2.score, moves: g2.moves });
      if (g2.undoStack.length > 25) g2.undoStack.shift();

      g2.grid = next;
      g2.score += totalGain;
      g2.lastGain = totalGain;
      g2.moves++;
      g2.merged = merged;
      g2.spawned = spawn2048Tile(g2.grid);
      scores = [g2.score];
      syncScoresHud(totalGain > 0 ? 0 : -1, `BEST ${max2048Tile(g2.grid)}`);

      if (totalGain > 0) {
        if (totalGain >= 128) global.WhyntAudio.powerUpGood();
        else global.WhyntAudio.glassClink(1.18 + Math.min(0.45, Math.log2(totalGain) * 0.04));
      } else {
        global.WhyntAudio.glassClink(0.92);
      }

      const bestTile = max2048Tile(g2.grid);
      if (bestTile >= 2048 && !g2.won2048) {
        g2.won2048 = true;
        global.WhyntAudio.victoryFanfare();
        if (hooks.onDrama) hooks.onDrama('2048 UNLOCKED · KEEP MERGING!');
      }

      if (!has2048Moves(g2.grid)) {
        render2048(`No moves left · Final Score ${g2.score}`);
        later(() => finish2048Run(), 950);
        return;
      }
      render2048();
    }

    function render2048(customBanner = null) {
      const p0 = roster[0] || { name: 'PLAYER 1', avatar: 'bolt' };
      const mergedSet = new Set(g2.merged || []);
      const bestTile = max2048Tile(g2.grid);

      let cellsHtml = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = g2.grid[r][c];
          const key = `${r}_${c}`;
          const isNew = g2.spawned === key;
          const isMerged = mergedSet.has(key);
          const tier = val > 2048 ? 'super' : String(val);
          cellsHtml += `
            <div class="t2048-cell">
              ${val > 0 ? `<div class="t2048-tile t-${tier}${isNew ? ' tile-spawn' : ''}${isMerged ? ' tile-merge' : ''}">${val}</div>` : ''}
            </div>
          `;
        }
      }

      container.innerHTML = `
        <div class="board-shell t2048-shell">
          <div class="board-status-banner">
            ${crestHtml(p0.avatar, SLOT_COLORS[0], 16)}
            <span>${customBanner || `Score ${g2.score} · Top Tile ${bestTile}`}</span>
            ${g2.lastGain > 0 ? `<span class="t2048-gain">+${g2.lastGain}</span>` : ''}
          </div>

          <div class="t2048-board" id="t2048Board">${cellsHtml}</div>

          <div class="board-power-bar">
            <button class="power-chip" id="btn2048Undo" style="--chip-accent:#A9A194" ${!g2.undoStack.length ? 'disabled' : ''}>
              ${uiIconHtml('undo', 12)}<span>UNDO</span>
            </button>
            <button class="power-chip" data-dir2048="left" aria-label="Slide Left">←</button>
            <button class="power-chip" data-dir2048="up" aria-label="Slide Up">↑</button>
            <button class="power-chip" data-dir2048="down" aria-label="Slide Down">↓</button>
            <button class="power-chip" data-dir2048="right" aria-label="Slide Right">→</button>
            <button class="power-chip" id="btn2048Save" style="--chip-accent:#44A87D" ${g2.score === 0 ? 'disabled' : ''}>
              <span class="power-chip-dot"></span><span>SAVE RUN</span>
            </button>
          </div>
          <div class="board-helper-text">Swipe anywhere on the grid or use Arrow / WASD keys to slide &amp; merge matching enamel tiles. No timer.</div>
        </div>
      `;

      const boardEl = container.querySelector('#t2048Board');
      if (boardEl) {
        let sx = 0, sy = 0, tracking = false;
        boardEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; });
        boardEl.addEventListener('pointerup', (e) => {
          if (!tracking) return;
          tracking = false;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.hypot(dx, dy) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) move2048(dx > 0 ? 'right' : 'left');
          else move2048(dy > 0 ? 'down' : 'up');
        });
      }

      container.querySelectorAll('[data-dir2048]').forEach((btn) => {
        btn.addEventListener('click', () => move2048(btn.dataset.dir2048));
      });
      const undoBtn = container.querySelector('#btn2048Undo');
      if (undoBtn) undoBtn.addEventListener('click', undo2048);
      const saveBtn = container.querySelector('#btn2048Save');
      if (saveBtn) saveBtn.addEventListener('click', finish2048Run);
    }

    /* =================================================================
     * ONLINE INPUT & SNAPSHOT SYNC
     * ================================================================= */
    function applyRemoteBoardInput(slot, msg) {
      if (!active || matchOver || !msg) return;
      if (msg.kind === 'connect4' && gameId === 'connect4' && c4 && c4.turn === slot) {
        dropC4(msg.idx);
      } else if (msg.kind === 'c4Boost' && gameId === 'connect4' && c4 && c4.turn === slot) {
        useC4Boost(slot, msg.power);
      } else if (msg.kind === 'reversi' && gameId === 'reversi' && rev && rev.turn === slot) {
        playReversiCell(msg.idx);
      } else if (msg.kind === 'boxes' && gameId === 'boxes' && bx && bx.turn === slot) {
        playBoxesEdge(msg.type, msg.r, msg.c);
      }
    }

    function applyNetBoardState(snap) {
      if (!snap) return;
      if (!active) {
        pendingSnap = snap;
        return;
      }
      if (snap.gameId !== gameId) return;
      roundNum = snap.roundNum || roundNum;
      if (gameId === 'connect4' && snap.c4) {
        const prevMoves = c4 ? c4.moves : -1;
        c4 = snap.c4;
        if (c4.moves > prevMoves && prevMoves >= 0) global.WhyntAudio.discDrop();
        notifyTurn(c4.turn);
        renderConnect4(snap.banner || null);
      } else if (gameId === 'reversi' && snap.rev) {
        const prevMoves = rev ? rev.moves : -1;
        rev = snap.rev;
        if (rev.moves > prevMoves && prevMoves >= 0) global.WhyntAudio.glassClink(1.25);
        notifyTurn(rev.turn);
        renderReversi(snap.banner || null);
      } else if (gameId === 'boxes' && snap.bx) {
        const prevMoves = bx ? bx.moves : -1;
        bx = snap.bx;
        if (bx.moves > prevMoves && prevMoves >= 0) global.WhyntAudio.glassClink(1.2);
        notifyTurn(bx.turn);
        renderBoxes(snap.banner || null);
      }
    }

    function pushSync() {
      if (!active || netMode !== 'host') return;
      emitBoardState();
    }

    window.addEventListener('keydown', (e) => {
      if (!active || matchOver) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if (gameId === 'tile2048' && g2) {
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a') { e.preventDefault(); move2048('left'); return; }
        if (k === 'arrowright' || k === 'd') { e.preventDefault(); move2048('right'); return; }
        if (k === 'arrowup' || k === 'w') { e.preventDefault(); move2048('up'); return; }
        if (k === 'arrowdown' || k === 's') { e.preventDefault(); move2048('down'); return; }
        if (k === 'z' || k === 'u') { e.preventDefault(); undo2048(); return; }
      }

      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 9) {
        if (gameId === 'connect4' && c4 && num <= c4.cols && !(aiEnabled && c4.turn === 1)) {
          if (netMode !== 'local' && c4.turn !== localSlot) return;
          if (netMode === 'guest') { if (hooks.onNetBoardInput) hooks.onNetBoardInput({ kind: 'connect4', idx: num - 1 }); return; }
          dropC4(num - 1);
        }
      }
    });

    return { start, stop, setDifficulty, applyRemoteBoardInput, applyNetBoardState, pushSync };
  }

  global.createWhyntBoardEngine = createBoardEngine;
})(window);
