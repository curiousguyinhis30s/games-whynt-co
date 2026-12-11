/* =====================================================================
 * WHYNT GAMES — 3 TACTILE BOARD & BRAIN GAMES (1P–4P + SHOT CLOCKS!)
 * 1. NEON CONNECT 4 (7x6 2P / 9x7 3P–4P + 15s Turn Shot Clock + AI)
 * 2. INFINITY XO (3x3 2P / 4x4 3P–4P — Max 3 Pieces + 15s Shot Clock)
 * 3. MEMORY PULSE (3x3 Musical Pattern + Live Input Timer + Elimination)
 * ===================================================================== */
(function (global) {
  'use strict';

  const SLOT_COLORS = ['#FF5C1A', '#38BDF8', '#34D399', '#FBBF24'];
  const PAD_COLORS = [
    '#FF5C1A', '#38BDF8', '#34D399',
    '#FBBF24', '#FB7185', '#2DD4BF',
    '#F97316', '#60A5FA', '#A3E635'
  ];

  function crestHtml(avatarId, color, size = 16) {
    const svg = global.WhyntArt ? global.WhyntArt.getEmblemSvg(avatarId) : '';
    return `<span class="crest-svg" style="--slot-color:${color};width:${size}px;height:${size}px;">${svg}</span>`;
  }

  function createBoardEngine(container, hooks) {
    let active = false;
    let gameId = 'connect4';
    let roster = [];
    let aiEnabled = false;
    let diffMode = 'adaptive';
    let scores = [0, 0, 0, 0];
    let targetScore = 2;
    let roundNum = 1;
    let matchOver = false;
    let timers = [];
    let clockInterval = null;
    let clockLeft = 15;
    let clockActive = false;
    let onClockExpire = null;

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
      clockActive = false;
    }

    function later(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (active) fn();
      }, ms);
      timers.push(id);
    }

    function pushTimerHud(sec, urgent = false, customText = null) {
      if (!hooks.onTimerUpdate) return;
      const s = Math.max(0, Math.ceil(sec));
      const text = customText || `00:${String(s).padStart(2, '0')}`;
      hooks.onTimerUpdate({ text, urgent, overdrive: false, round: `R${roundNum}` });
    }

    function startShotClock(seconds, expireFn) {
      if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
      clockLeft = seconds;
      clockActive = true;
      onClockExpire = expireFn;
      pushTimerHud(clockLeft, clockLeft <= 5);
      clockInterval = setInterval(() => {
        if (!active || matchOver || !clockActive) return;
        clockLeft -= 1;
        const urgent = clockLeft <= 5 && clockLeft > 0;
        if (urgent) global.WhyntAudio.timerTick(true);
        pushTimerHud(clockLeft, urgent);
        if (clockLeft <= 0) {
          clockActive = false;
          clearInterval(clockInterval);
          clockInterval = null;
          global.WhyntAudio.errorBuzz();
          if (onClockExpire) onClockExpire();
        }
      }, 1000);
    }

    function pauseShotClock(label = 'WAIT') {
      clockActive = false;
      if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
      pushTimerHud(0, false, label);
    }

    function stop() {
      active = false;
      clearTimers();
      container.classList.add('hidden');
      container.innerHTML = '';
    }

    function start({ gameId: id, roster: r, aiEnabled: ai, diffMode: diff }) {
      clearTimers();
      active = true;
      gameId = id;
      roster = r;
      aiEnabled = !!ai;
      diffMode = diff || 'adaptive';
      scores = roster.map(() => 0);
      roundNum = 1;
      matchOver = false;
      targetScore = id === 'memory' ? 1 : 2;
      container.classList.remove('hidden');

      if (id === 'connect4') initConnect4();
      else if (id === 'ttt') initInfinityTTT();
      else if (id === 'memory') initMemoryPulse();
    }

    function notifyTurn(turnIdx, eliminatedSet = null) {
      if (hooks.onTurnChange) hooks.onTurnChange(turnIdx, eliminatedSet);
    }

    function awardBoardPoint(slotIndex, customStat, recordCandidate = null) {
      if (matchOver) return true;
      pauseShotClock('POINT');
      scores[slotIndex] = (scores[slotIndex] || 0) + 1;
      roundNum++;
      global.WhyntAudio.goalThump();

      if (hooks.onScoreUpdate) {
        hooks.onScoreUpdate({
          scores: [...scores],
          scoredSlot: slotIndex,
          stageName: gameId === 'memory' ? 'Pulse' : `Round ${roundNum}`
        });
      }

      if (scores[slotIndex] === targetScore - 1 && hooks.onDrama) {
        hooks.onDrama(`Match Point • ${roster[slotIndex].name}`);
      }

      if (scores[slotIndex] >= targetScore) {
        matchOver = true;
        global.WhyntAudio.victoryFanfare();
        if (hooks.onMatchEnd) {
          hooks.onMatchEnd({
            winnerIndex: slotIndex,
            scores: [...scores],
            stageName: roster.length >= 3 ? `${roster.length}P Party` : 'Strategy',
            statText: customStat || `Victory by ${roster[slotIndex].name}`,
            recordCandidate
          });
        }
        return true;
      }
      return false;
    }

    /* =================================================================
     * 1. NEON CONNECT 4 (7x6 2P / 9x7 3P–4P + 15s Shot Clock)
     * ================================================================= */
    let c4 = null;

    function initConnect4() {
      const party = roster.length >= 3;
      const cols = party ? 9 : 7;
      const rows = party ? 7 : 6;
      c4 = {
        cols, rows,
        grid: Array.from({ length: rows }, () => Array(cols).fill(-1)),
        turn: 0, locked: false, winCells: [], moves: 0
      };
      notifyTurn(0);
      renderConnect4();
      armC4Clock();
    }

    function getTurnClockSec() {
      if (diffMode === 'pro') return 10;
      if (diffMode === 'rival') return 12;
      return 15;
    }

    function armC4Clock() {
      if (aiEnabled && c4.turn === 1) { pauseShotClock('AI...'); return; }
      startShotClock(getTurnClockSec(), () => {
        if (!c4 || c4.locked || matchOver) return;
        const valid = [];
        for (let c = 0; c < c4.cols; c++) if (getDropRow(c4.grid, c4.rows, c) >= 0) valid.push(c);
        if (valid.length) {
          if (hooks.onDrama) hooks.onDrama(`Time Up • Auto-Drop!`);
          dropC4(valid[Math.floor(Math.random() * valid.length)]);
        }
      });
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

    function getDropRow(grid, rows, col) {
      for (let r = rows - 1; r >= 0; r--) if (grid[r][col] === -1) return r;
      return -1;
    }

    function chooseC4AiCol() {
      const { cols, rows, grid } = c4;
      const valid = [];
      for (let c = 0; c < cols; c++) if (getDropRow(grid, rows, c) >= 0) valid.push(c);
      if (!valid.length) return -1;

      // 1. Immediate AI win
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        grid[r][c] = 1; const win = checkC4Win(grid, rows, cols, 1); grid[r][c] = -1;
        if (win) return c;
      }
      // 2. Immediate block of player win
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        grid[r][c] = 0; const win = checkC4Win(grid, rows, cols, 0); grid[r][c] = -1;
        if (win) return c;
      }
      if (diffMode === 'chill' && Math.random() < 0.3) return valid[Math.floor(Math.random() * valid.length)];

      // 3. 2-ply tactical scoring: avoid feeding winning spot directly above + prefer fork threats & center
      let bestCol = valid[0], bestScore = -9999;
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        let score = (cols - Math.abs(c - Math.floor(cols / 2))) * 3;
        grid[r][c] = 1;

        // Penalize heavily if placing here lets player win directly above
        if (r > 0) {
          grid[r - 1][c] = 0;
          if (checkC4Win(grid, rows, cols, 0)) score -= 500;
          grid[r - 1][c] = -1;
        }

        // Count how many next-turn winning threats this move creates for AI
        let threats = 0;
        for (const c2 of valid) {
          const r2 = getDropRow(grid, rows, c2);
          if (r2 < 0) continue;
          grid[r2][c2] = 1;
          if (checkC4Win(grid, rows, cols, 1)) threats++;
          grid[r2][c2] = -1;
        }
        score += threats * 45 + (Math.random() * 2);
        grid[r][c] = -1;

        if (score > bestScore) { bestScore = score; bestCol = c; }
      }
      return bestCol;
    }

    function dropC4(col) {
      if (!c4 || c4.locked || matchOver) return;
      const row = getDropRow(c4.grid, c4.rows, col);
      if (row < 0) return;

      const slot = c4.turn;
      c4.grid[row][col] = slot;
      c4.moves++;
      global.WhyntAudio.discDrop();

      const win = checkC4Win(c4.grid, c4.rows, c4.cols, slot);
      if (win) {
        c4.winCells = win;
        c4.locked = true;
        pauseShotClock('WIN');
        renderConnect4();
        later(() => {
          const ended = awardBoardPoint(slot, `Connect 4 in ${c4.moves} moves`);
          if (!ended) initConnect4();
        }, 1150);
        return;
      }

      if (c4.grid[0].every((v) => v !== -1)) {
        c4.locked = true;
        pauseShotClock('DRAW');
        renderConnect4('Board full • Resetting round...');
        later(() => initConnect4(), 1100);
        return;
      }

      c4.turn = (c4.turn + 1) % roster.length;
      notifyTurn(c4.turn);
      renderConnect4();
      armC4Clock();

      if (aiEnabled && c4.turn === 1) {
        c4.locked = true;
        later(() => {
          c4.locked = false;
          const aiCol = chooseC4AiCol();
          if (aiCol >= 0) dropC4(aiCol);
        }, 380);
      }
    }

    function renderConnect4(customBanner = null) {
      const cur = roster[c4.turn];
      const winSet = new Set(c4.winCells.map(([r, c]) => `${r}_${c}`));
      let colsHtml = '';
      for (let c = 0; c < c4.cols; c++) {
        let cellsHtml = '';
        for (let r = 0; r < c4.rows; r++) {
          const val = c4.grid[r][c];
          const isWin = winSet.has(`${r}_${c}`);
          cellsHtml += `<div class="c4-cell">${val >= 0 ? `<div class="c4-disc slot-${val}${isWin ? ' win-cell' : ''}"></div>` : ''}</div>`;
        }
        colsHtml += `<div class="c4-col" data-col="${c}" role="button" aria-label="Drop in column ${c + 1}">${cellsHtml}</div>`;
      }

      const sec = getTurnClockSec();
      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[c4.turn], 16)}
            <span>${customBanner || `${cur.name}'s turn • ${sec}s shot clock`}</span>
          </div>
          <div class="c4-board" style="grid-template-columns:repeat(${c4.cols}, 1fr);">${colsHtml}</div>
          <div class="board-helper-text">Tap a column (or keys 1–${c4.cols}) before the ${sec}s clock hits zero. First to ${targetScore} rounds wins.</div>
        </div>
      `;

      container.querySelectorAll('.c4-col').forEach((el) => {
        el.addEventListener('click', () => {
          if (aiEnabled && c4.turn === 1) return;
          dropC4(Number(el.dataset.col));
        });
      });
    }

    /* =================================================================
     * 2. INFINITY XO (3x3 2P / 4x4 3P–4P + Tactical 2-Ply AI)
     * ================================================================= */
    let ttt = null;

    function initInfinityTTT() {
      const size = roster.length >= 3 ? 4 : 3;
      ttt = {
        size,
        board: Array(size * size).fill(-1),
        queues: roster.map(() => []),
        turn: 0, locked: false, winCells: [], moves: 0
      };
      notifyTurn(0);
      renderTTT();
      armTTTClock();
    }

    function armTTTClock() {
      if (aiEnabled && ttt.turn === 1) { pauseShotClock('AI...'); return; }
      startShotClock(getTurnClockSec(), () => {
        if (!ttt || ttt.locked || matchOver) return;
        const empties = [];
        for (let i = 0; i < ttt.board.length; i++) if (ttt.board[i] === -1) empties.push(i);
        if (empties.length) {
          if (hooks.onDrama) hooks.onDrama(`Time Up • Random Move!`);
          playTTTCell(empties[Math.floor(Math.random() * empties.length)]);
        }
      });
    }

    function checkTTTWin(board, size, slot) {
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r * size + c] !== slot) continue;
          for (const [dr, dc] of dirs) {
            const line = [r * size + c];
            for (let k = 1; k < 3; k++) {
              const nr = r + dr * k, nc = c + dc * k;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === slot) line.push(nr * size + nc);
              else break;
            }
            if (line.length === 3) return line;
          }
        }
      }
      return null;
    }

    function chooseTTTAiCell() {
      const { size, board, queues } = ttt;
      const empties = [];
      for (let i = 0; i < board.length; i++) if (board[i] === -1) empties.push(i);
      if (!empties.length) return -1;

      const applyMove = (bIn, qIn, cell, slot) => {
        const b = [...bIn], q = qIn.map((arr) => [...arr]);
        if (q[slot].length >= 3) b[q[slot].shift()] = -1;
        q[slot].push(cell);
        b[cell] = slot;
        return { b, q };
      };

      // 1. Immediate AI win
      for (const c of empties) {
        const next = applyMove(board, queues, c, 1);
        if (checkTTTWin(next.b, size, 1)) return c;
      }
      // 2. Immediate block of P1 win
      for (const c of empties) {
        const next = applyMove(board, queues, c, 0);
        if (checkTTTWin(next.b, size, 0)) return c;
      }

      // 3. 2-ply trap lookahead: avoid leaving P1 an unstoppable win, prefer double threats & center
      let bestCell = empties[0], bestScore = -9999;
      const center = Math.floor(board.length / 2);
      for (const c of empties) {
        const afterAi = applyMove(board, queues, c, 1);
        let score = (c === center ? 14 : 0) + Math.random() * 2;
        let oppWins = 0;
        for (let i = 0; i < afterAi.b.length; i++) {
          if (afterAi.b[i] !== -1) continue;
          const afterP1 = applyMove(afterAi.b, afterAi.q, i, 0);
          if (checkTTTWin(afterP1.b, size, 0)) oppWins++;
        }
        score -= oppWins * 120;
        if (score > bestScore) { bestScore = score; bestCell = c; }
      }
      return bestCell;
    }

    function playTTTCell(idx) {
      if (!ttt || ttt.locked || matchOver || ttt.board[idx] !== -1) return;
      const slot = ttt.turn;
      const q = ttt.queues[slot];
      if (q.length >= 3) ttt.board[q.shift()] = -1;
      q.push(idx);
      ttt.board[idx] = slot;
      ttt.moves++;
      global.WhyntAudio.glassClink(1.3);

      const win = checkTTTWin(ttt.board, ttt.size, slot);
      if (win) {
        ttt.winCells = win;
        ttt.locked = true;
        pauseShotClock('WIN');
        renderTTT();
        later(() => {
          const ended = awardBoardPoint(slot, `Infinity 3-in-a-row (${ttt.moves} moves)`);
          if (!ended) initInfinityTTT();
        }, 1100);
        return;
      }

      ttt.turn = (ttt.turn + 1) % roster.length;
      notifyTurn(ttt.turn);
      renderTTT();
      armTTTClock();

      if (aiEnabled && ttt.turn === 1) {
        ttt.locked = true;
        later(() => {
          ttt.locked = false;
          const aiIdx = chooseTTTAiCell();
          if (aiIdx >= 0) playTTTCell(aiIdx);
        }, 420);
      }
    }

    function renderTTT() {
      const cur = roster[ttt.turn];
      const expiringIdx = ttt.queues[ttt.turn].length >= 3 ? ttt.queues[ttt.turn][0] : -1;
      const winSet = new Set(ttt.winCells);

      let cellsHtml = '';
      for (let i = 0; i < ttt.board.length; i++) {
        const val = ttt.board[i];
        const cls = ['ttt-cell'];
        if (i === expiringIdx && !ttt.locked) cls.push('expiring');
        if (winSet.has(i)) cls.push('win-cell');
        cellsHtml += `
          <button class="${cls.join(' ')}" data-idx="${i}" type="button" aria-label="Cell ${i + 1}">
            ${val >= 0 ? `<span class="ttt-mark" style="--slot-color:${SLOT_COLORS[val]}">${roster[val].mark}</span>` : ''}
          </button>
        `;
      }

      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[ttt.turn], 16)}
            <span>${cur.name}'s turn (${cur.mark}) • Max 3 pieces</span>
          </div>
          <div class="ttt-board" style="grid-template-columns:repeat(${ttt.size}, 1fr);">${cellsHtml}</div>
          <div class="board-helper-text">Infinity Twist: hold max 3 marks—your pulsing mark vanishes on move 4. 15s turn shot clock keeps pace sharp.</div>
        </div>
      `;

      container.querySelectorAll('.ttt-cell').forEach((el) => {
        el.addEventListener('click', () => {
          if (aiEnabled && ttt.turn === 1) return;
          playTTTCell(Number(el.dataset.idx));
        });
      });
    }

    /* =================================================================
     * 3. MEMORY PULSE (1P Endless / 2P–4P Elimination + Input Clock)
     * ================================================================= */
    let mem = null;

    function initMemoryPulse() {
      mem = {
        sequence: [Math.floor(Math.random() * 9)],
        inputPos: 0,
        playingSeq: true,
        turn: 0,
        eliminated: new Set(),
        bestLevel: 1,
        litPad: -1,
        wrongPad: -1,
        soloMode: aiEnabled
      };
      notifyTurn(0, mem.eliminated);
      pauseShotClock('WATCH');
      renderMemory('Watch the harmonic pattern...');
      later(() => playMemorySequence(), 650);
    }

    function playMemorySequence() {
      if (!mem || !active) return;
      mem.playingSeq = true;
      mem.inputPos = 0;
      pauseShotClock('WATCH');
      const cur = roster[mem.turn];
      renderMemory(`Watch • Level ${mem.sequence.length} (${cur.name})`);

      const stepMs = Math.max(290, 560 - mem.sequence.length * 22);
      mem.sequence.forEach((pad, idx) => {
        later(() => {
          mem.litPad = pad;
          global.WhyntAudio.memoryTone(pad);
          renderMemory(`Watch • Level ${mem.sequence.length}`);
        }, idx * stepMs);

        later(() => {
          mem.litPad = -1;
          renderMemory(`Watch • Level ${mem.sequence.length}`);
        }, idx * stepMs + Math.round(stepMs * 0.62));
      });

      later(() => {
        mem.playingSeq = false;
        renderMemory(`${cur.name}: Repeat ${mem.sequence.length} tones`);
        const inputSec = Math.max(7, Math.round(5 + mem.sequence.length * 1.6));
        startShotClock(inputSec, () => {
          if (!mem || mem.playingSeq || matchOver) return;
          failMemoryTurn(-1, 'Time expired!');
        });
      }, mem.sequence.length * stepMs + 120);
    }

    function failMemoryTurn(padIdx, reasonText = null) {
      mem.playingSeq = true;
      mem.wrongPad = padIdx;
      pauseShotClock('MISS');
      global.WhyntAudio.errorBuzz();
      const failedSlot = mem.turn;
      renderMemory(`${roster[failedSlot].name}: ${reasonText || 'Missed pattern!'}`);

      later(() => {
        mem.wrongPad = -1;
        mem.litPad = -1;
        const achieved = Math.max(1, mem.sequence.length - 1);

        if (mem.soloMode) {
          const aiTarget = diffMode === 'pro' ? 9 : (diffMode === 'rival' ? 7 : 5);
          scores[1] = aiTarget;
          const won = achieved >= aiTarget;
          matchOver = true;
          global.WhyntAudio.victoryFanfare();
          if (hooks.onMatchEnd) {
            hooks.onMatchEnd({
              winnerIndex: won ? 0 : 1,
              scores: [achieved, aiTarget],
              stageName: `Level ${achieved}`,
              statText: `Memory Streak • ${achieved} tones (Target ${aiTarget})`,
              recordCandidate: { label: `LVL ${achieved}`, raw: achieved, holder: roster[0].name }
            });
          }
        } else {
          mem.eliminated.add(failedSlot);
          const survivors = roster.map((_, i) => i).filter((i) => !mem.eliminated.has(i));
          if (survivors.length <= 1) {
            const winSlot = survivors[0] ?? 0;
            matchOver = true;
            global.WhyntAudio.victoryFanfare();
            if (hooks.onMatchEnd) {
              hooks.onMatchEnd({
                winnerIndex: winSlot,
                scores: [...scores],
                stageName: `Peak Lvl ${mem.bestLevel}`,
                statText: `Last mind standing • Level ${mem.bestLevel}`,
                recordCandidate: { label: `LVL ${mem.bestLevel}`, raw: mem.bestLevel, holder: roster[winSlot].name }
              });
            }
          } else {
            let next = (mem.turn + 1) % roster.length;
            while (mem.eliminated.has(next)) next = (next + 1) % roster.length;
            mem.turn = next;
            notifyTurn(mem.turn, mem.eliminated);
            renderMemory(`${roster[failedSlot].name} eliminated • ${roster[mem.turn].name}'s turn`);
            later(() => playMemorySequence(), 1100);
          }
        }
      }, 850);
    }

    function handleMemoryPad(padIdx) {
      if (!mem || mem.playingSeq || matchOver) return;
      mem.litPad = padIdx;
      const expected = mem.sequence[mem.inputPos];

      if (padIdx === expected) {
        global.WhyntAudio.memoryTone(padIdx);
        mem.inputPos++;
        renderMemory(`${roster[mem.turn].name}: ${mem.inputPos} / ${mem.sequence.length}`);
        later(() => {
          mem.litPad = -1;
          if (!mem.playingSeq) renderMemory(`${roster[mem.turn].name}: ${mem.inputPos} / ${mem.sequence.length}`);
        }, 180);

        if (mem.inputPos >= mem.sequence.length) {
          mem.playingSeq = true;
          pauseShotClock('CLEAR');
          scores[mem.turn] = Math.max(scores[mem.turn], mem.sequence.length);
          mem.bestLevel = Math.max(mem.bestLevel, mem.sequence.length);
          roundNum = mem.sequence.length + 1;
          if (hooks.onScoreUpdate) {
            hooks.onScoreUpdate({ scores: [...scores], scoredSlot: mem.turn, stageName: `Lvl ${mem.sequence.length}` });
          }
          global.WhyntAudio.stageEscalate();
          mem.sequence.push(Math.floor(Math.random() * 9));

          if (!mem.soloMode) {
            let next = (mem.turn + 1) % roster.length;
            while (mem.eliminated.has(next)) next = (next + 1) % roster.length;
            mem.turn = next;
            notifyTurn(mem.turn, mem.eliminated);
          }

          renderMemory(`Clean! Next: ${roster[mem.turn].name} (Lvl ${mem.sequence.length})`);
          later(() => playMemorySequence(), 950);
        }
      } else {
        failMemoryTurn(padIdx);
      }
    }

    function renderMemory(bannerText) {
      const cur = roster[mem.turn];
      let padsHtml = '';
      for (let i = 0; i < 9; i++) {
        const cls = ['mem-pad'];
        if (mem.litPad === i) cls.push('lit');
        if (mem.wrongPad === i) cls.push('wrong');
        padsHtml += `<button class="${cls.join(' ')}" data-pad="${i}" style="--pad-color:${PAD_COLORS[i]}" type="button">${i + 1}</button>`;
      }

      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            ${crestHtml(cur.avatar, SLOT_COLORS[mem.turn], 16)}
            <span>${bannerText}</span>
          </div>
          <div class="mem-board">${padsHtml}</div>
          <div class="board-helper-text">${mem.soloMode ? 'Memorize and repeat the harmonic sequence before time runs out.' : 'Pass & Play Elimination: repeat the growing sequence on your turn before the clock hits zero.'}</div>
        </div>
      `;

      container.querySelectorAll('.mem-pad').forEach((el) => {
        el.addEventListener('click', () => handleMemoryPad(Number(el.dataset.pad)));
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!active || matchOver) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 9) {
        if (gameId === 'connect4' && c4 && num <= c4.cols && !(aiEnabled && c4.turn === 1)) dropC4(num - 1);
        else if (gameId === 'memory' && mem && !mem.playingSeq) handleMemoryPad(num - 1);
      }
    });

    return { start, stop };
  }

  global.createWhyntBoardEngine = createBoardEngine;
})(window);
