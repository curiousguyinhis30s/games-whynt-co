/* =====================================================================
 * WHYNT GAMES — 3 TACTILE LIQUID GLASS BOARD & BRAIN GAMES (1P–4P)
 * 1. NEON CONNECT 4 (7x6 2P / 9x7 3P–4P + Smart AI)
 * 2. INFINITY TIC-TAC-TOE (3x3 2P / 4x4 3P–4P — Max 3 Pieces, Zero Draws!)
 * 3. MEMORY PULSE (3x3 Musical Pattern — 1P Endless / 2P–4P Elimination)
 * ===================================================================== */
(function (global) {
  'use strict';

  const SLOT_COLORS = ['#FF6A2B', '#38BDF8', '#34D399', '#FBBF24'];
  const PAD_COLORS = [
    '#FF6A2B', '#38BDF8', '#34D399',
    '#FBBF24', '#FB7185', '#2DD4BF',
    '#F97316', '#60A5FA', '#A3E635'
  ];

  function createBoardEngine(container, hooks) {
    let active = false;
    let gameId = 'connect4';
    let roster = [];
    let aiEnabled = false;
    let diffMode = 'adaptive';
    let scores = [0, 0, 0, 0];
    let targetScore = 2;
    let matchOver = false;
    let timers = [];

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
      matchOver = false;
      targetScore = id === 'memory' ? 1 : (roster.length >= 3 ? 2 : 2);
      container.classList.remove('hidden');

      if (id === 'connect4') initConnect4();
      else if (id === 'ttt') initInfinityTTT();
      else if (id === 'memory') initMemoryPulse();
    }

    function notifyTurn(turnIdx, eliminatedSet = null) {
      if (hooks.onTurnChange) hooks.onTurnChange(turnIdx, eliminatedSet);
    }

    function awardBoardPoint(slotIndex, customStat, recordCandidate = null) {
      if (matchOver) return;
      scores[slotIndex] = (scores[slotIndex] || 0) + 1;
      global.WhyntAudio.goalThump();

      if (hooks.onScoreUpdate) {
        hooks.onScoreUpdate({
          scores: [...scores],
          scoredSlot: slotIndex,
          stageName: gameId === 'memory' ? 'PULSE' : `ROUND ${scores.reduce((a, b) => a + b, 0)}`
        });
      }

      if (scores[slotIndex] >= targetScore) {
        matchOver = true;
        global.WhyntAudio.victoryFanfare();
        if (hooks.onMatchEnd) {
          hooks.onMatchEnd({
            winnerIndex: slotIndex,
            scores: [...scores],
            stageName: roster.length >= 3 ? `${roster.length}P PARTY` : 'STRATEGY',
            statText: customStat || `VICTORY BY ${roster[slotIndex].name}`,
            recordCandidate
          });
        }
        return true;
      }
      return false;
    }

    /* =================================================================
     * 1. NEON CONNECT 4 (7x6 for 1P/2P, 9x7 for 3P/4P)
     * ================================================================= */
    let c4 = null;

    function initConnect4() {
      const party = roster.length >= 3;
      const cols = party ? 9 : 7;
      const rows = party ? 7 : 6;
      c4 = {
        cols, rows,
        grid: Array.from({ length: rows }, () => Array(cols).fill(-1)),
        turn: 0,
        locked: false,
        winCells: [],
        moves: 0
      };
      notifyTurn(0);
      renderConnect4();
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
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] === player) {
                cells.push([nr, nc]);
              } else break;
            }
            if (cells.length === 4) return cells;
          }
        }
      }
      return null;
    }

    function getDropRow(grid, rows, col) {
      for (let r = rows - 1; r >= 0; r--) {
        if (grid[r][col] === -1) return r;
      }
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
        grid[r][c] = 1;
        const win = checkC4Win(grid, rows, cols, 1);
        grid[r][c] = -1;
        if (win) return c;
      }
      // 2. Block player win
      for (const c of valid) {
        const r = getDropRow(grid, rows, c);
        grid[r][c] = 0;
        const win = checkC4Win(grid, rows, cols, 0);
        grid[r][c] = -1;
        if (win) return c;
      }
      // 3. Heuristic center preference (adjusted by difficulty)
      if (diffMode === 'chill' && Math.random() < 0.35) {
        return valid[Math.floor(Math.random() * valid.length)];
      }
      valid.sort((a, b) => Math.abs(a - Math.floor(cols / 2)) - Math.abs(b - Math.floor(cols / 2)));
      return valid[Math.random() < 0.72 ? 0 : Math.min(1, valid.length - 1)];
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
        renderConnect4();
        later(() => {
          const ended = awardBoardPoint(slot, `CONNECT 4 IN ${c4.moves} MOVES`);
          if (!ended) initConnect4();
        }, 1150);
        return;
      }

      // Draw check
      const full = c4.grid[0].every((v) => v !== -1);
      if (full) {
        c4.locked = true;
        renderConnect4('BOARD FULL • RESETTING ROUND...');
        later(() => initConnect4(), 1100);
        return;
      }

      c4.turn = (c4.turn + 1) % roster.length;
      notifyTurn(c4.turn);
      renderConnect4();

      if (aiEnabled && c4.turn === 1) {
        c4.locked = true;
        later(() => {
          c4.locked = false;
          const aiCol = chooseC4AiCol();
          if (aiCol >= 0) dropC4(aiCol);
        }, 420);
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

      container.innerHTML = `
        <div class="board-shell">
          <div class="board-status-banner">
            <span class="turn-dot" style="--slot-color:${SLOT_COLORS[c4.turn]}"></span>
            <span>${customBanner || `${cur.avatar} ${cur.name}'S TURN • CONNECT 4`}</span>
          </div>
          <div class="c4-board" style="grid-template-columns:repeat(${c4.cols}, 1fr);">${colsHtml}</div>
          <div class="board-helper-text">Tap any column (or press keys 1–${c4.cols}) to drop your disc. First to ${targetScore} rounds wins!</div>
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
     * 2. INFINITY TIC-TAC-TOE (3x3 2P / 4x4 3P–4P, Max 3 Pieces!)
     * ================================================================= */
    let ttt = null;

    function initInfinityTTT() {
      const size = roster.length >= 3 ? 4 : 3;
      ttt = {
        size,
        board: Array(size * size).fill(-1),
        queues: roster.map(() => []), // stores cell indices per player (max 3!)
        turn: 0,
        locked: false,
        winCells: [],
        moves: 0
      };
      notifyTurn(0);
      renderTTT();
    }

    function checkTTTWin(board, size, slot) {
      // Connect 3 in a row (works on both 3x3 and 4x4!)
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r * size + c] !== slot) continue;
          for (const [dr, dc] of dirs) {
            const line = [r * size + c];
            for (let k = 1; k < 3; k++) {
              const nr = r + dr * k, nc = c + dc * k;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr * size + nc] === slot) {
                line.push(nr * size + nc);
              } else break;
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

      const simulate = (cell, slot) => {
        const bCopy = [...board];
        const qCopy = [...queues[slot]];
        if (qCopy.length >= 3) {
          const old = qCopy.shift();
          bCopy[old] = -1;
        }
        bCopy[cell] = slot;
        return checkTTTWin(bCopy, size, slot);
      };

      // Win now
      for (const c of empties) if (simulate(c, 1)) return c;
      // Block P1
      for (const c of empties) if (simulate(c, 0)) return c;
      // Center preference
      const center = Math.floor(board.length / 2);
      if (board[center] === -1 && diffMode !== 'chill') return center;
      return empties[Math.floor(Math.random() * empties.length)];
    }

    function playTTTCell(idx) {
      if (!ttt || ttt.locked || matchOver || ttt.board[idx] !== -1) return;
      const slot = ttt.turn;
      const q = ttt.queues[slot];
      if (q.length >= 3) {
        const expired = q.shift();
        ttt.board[expired] = -1;
      }
      q.push(idx);
      ttt.board[idx] = slot;
      ttt.moves++;
      global.WhyntAudio.glassClink(1.3);

      const win = checkTTTWin(ttt.board, ttt.size, slot);
      if (win) {
        ttt.winCells = win;
        ttt.locked = true;
        renderTTT();
        later(() => {
          const ended = awardBoardPoint(slot, `INFINITY 3-IN-A-ROW (${ttt.moves} TURNS)`);
          if (!ended) initInfinityTTT();
        }, 1100);
        return;
      }

      ttt.turn = (ttt.turn + 1) % roster.length;
      notifyTurn(ttt.turn);
      renderTTT();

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
            <span class="turn-dot" style="--slot-color:${SLOT_COLORS[ttt.turn]}"></span>
            <span>${cur.avatar} ${cur.name}'S TURN (${cur.mark}) • MAX 3 PIECES</span>
          </div>
          <div class="ttt-board" style="grid-template-columns:repeat(${ttt.size}, 1fr);">${cellsHtml}</div>
          <div class="board-helper-text">Infinity Twist: each player holds max 3 marks—your oldest pulsing mark vanishes on your 4th move. No draws!</div>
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
     * 3. MEMORY PULSE (1P Endless Record / 2P–4P Elimination!)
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
        soloMode: aiEnabled // In 1P mode, Memory Pulse is a pure solo streak challenge vs Target!
      };
      notifyTurn(0, mem.eliminated);
      renderMemory('WATCH THE PATTERN...');
      later(() => playMemorySequence(), 650);
    }

    function playMemorySequence() {
      if (!mem || !active) return;
      mem.playingSeq = true;
      mem.inputPos = 0;
      const cur = roster[mem.turn];
      renderMemory(`WATCH • LEVEL ${mem.sequence.length} (${cur.name})`);

      const stepMs = Math.max(290, 560 - mem.sequence.length * 22);
      mem.sequence.forEach((pad, idx) => {
        later(() => {
          mem.litPad = pad;
          global.WhyntAudio.memoryTone(pad);
          renderMemory(`WATCH • LEVEL ${mem.sequence.length}`);
        }, idx * stepMs);

        later(() => {
          mem.litPad = -1;
          renderMemory(`WATCH • LEVEL ${mem.sequence.length}`);
        }, idx * stepMs + Math.round(stepMs * 0.62));
      });

      later(() => {
        mem.playingSeq = false;
        renderMemory(`${cur.avatar} ${cur.name}: REPEAT ${mem.sequence.length} TONES!`);
      }, mem.sequence.length * stepMs + 120);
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
          // Completed round!
          mem.playingSeq = true;
          scores[mem.turn] = Math.max(scores[mem.turn], mem.sequence.length);
          mem.bestLevel = Math.max(mem.bestLevel, mem.sequence.length);
          if (hooks.onScoreUpdate) {
            hooks.onScoreUpdate({
              scores: [...scores],
              scoredSlot: mem.turn,
              stageName: `LVL ${mem.sequence.length}`
            });
          }
          global.WhyntAudio.stageEscalate();
          mem.sequence.push(Math.floor(Math.random() * 9));

          if (!mem.soloMode) {
            // Advance to next surviving player
            let next = (mem.turn + 1) % roster.length;
            while (mem.eliminated.has(next)) next = (next + 1) % roster.length;
            mem.turn = next;
            notifyTurn(mem.turn, mem.eliminated);
          }

          renderMemory(`NICE! NEXT: ${roster[mem.turn].name} (LVL ${mem.sequence.length})`);
          later(() => playMemorySequence(), 950);
        }
      } else {
        // Missed!
        mem.playingSeq = true;
        mem.wrongPad = padIdx;
        global.WhyntAudio.errorBuzz();
        const failedSlot = mem.turn;
        renderMemory(`${roster[failedSlot].name} MISSED!`);

        later(() => {
          mem.wrongPad = -1;
          mem.litPad = -1;
          const achieved = Math.max(1, mem.sequence.length - 1);

          if (mem.soloMode) {
            // Solo mode: compare against AI benchmark (e.g. Level 5) or celebrate high score
            const aiTarget = diffMode === 'pro' ? 9 : (diffMode === 'rival' ? 7 : 5);
            scores[1] = aiTarget;
            const won = achieved >= aiTarget;
            matchOver = true;
            global.WhyntAudio.victoryFanfare();
            if (hooks.onMatchEnd) {
              hooks.onMatchEnd({
                winnerIndex: won ? 0 : 1,
                scores: [achieved, aiTarget],
                stageName: `LEVEL ${achieved}`,
                statText: `MEMORY STREAK • ${achieved} TONES (TARGET ${aiTarget})`,
                recordCandidate: { label: `LVL ${achieved}`, raw: achieved, holder: roster[0].name }
              });
            }
          } else {
            // 2P–4P Elimination!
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
                  stageName: `PEAK LVL ${mem.bestLevel}`,
                  statText: `LAST MIND STANDING • LEVEL ${mem.bestLevel}`,
                  recordCandidate: { label: `LVL ${mem.bestLevel}`, raw: mem.bestLevel, holder: roster[winSlot].name }
                });
              }
            } else {
              let next = (mem.turn + 1) % roster.length;
              while (mem.eliminated.has(next)) next = (next + 1) % roster.length;
              mem.turn = next;
              notifyTurn(mem.turn, mem.eliminated);
              renderMemory(`${roster[failedSlot].name} ELIMINATED • ${roster[mem.turn].name}'S TURN!`);
              later(() => playMemorySequence(), 1100);
            }
          }
        }, 850);
      }
    }

    function renderMemory(bannerText) {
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
            <span class="turn-dot" style="--slot-color:${SLOT_COLORS[mem.turn]}"></span>
            <span>${bannerText}</span>
          </div>
          <div class="mem-board">${padsHtml}</div>
          <div class="board-helper-text">${mem.soloMode ? 'Memorize and repeat the harmonic light sequence. Beat the AI level target to win!' : 'Pass & Play Elimination: repeat the growing sequence on your turn. Miss once and you are out!'}</div>
        </div>
      `;

      container.querySelectorAll('.mem-pad').forEach((el) => {
        el.addEventListener('click', () => handleMemoryPad(Number(el.dataset.pad)));
      });
    }

    // Keyboard shortcuts 1–9 for Connect 4 columns & Memory Pulse pads
    window.addEventListener('keydown', (e) => {
      if (!active || matchOver) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= 9) {
        if (gameId === 'connect4' && c4 && num <= c4.cols && !(aiEnabled && c4.turn === 1)) {
          dropC4(num - 1);
        } else if (gameId === 'memory' && mem && !mem.playingSeq) {
          handleMemoryPad(num - 1);
        }
      }
    });

    return { start, stop };
  }

  global.createWhyntBoardEngine = createBoardEngine;
})(window);
