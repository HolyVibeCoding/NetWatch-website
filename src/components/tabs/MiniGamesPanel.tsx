import { Flag, RotateCcw } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

type GameId = 'mines' | 'snake' | '2048';

// ===== 1. Minesweeper (9x9, 10 mines) =====
const SIZE = 9;
const MINES = 10;

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

function createBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
  let placed = 0;
  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    if (!board[r][c].mine) {
      board[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr][nc].mine) count++;
        }
      }
      board[r][c].adj = count;
    }
  }
  return board;
}

function floodReveal(board: Cell[][], r: number, c: number) {
  const stack: Array<[number, number]> = [[r, c]];
  while (stack.length > 0) {
    const [cr, cc] = stack.pop()!;
    const cell = board[cr][cc];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adj === 0 && !cell.mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !board[nr][nc].revealed) {
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
}

const MinesweeperGame: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [state, setState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);

  const flagsUsed = board.flat().filter((c) => c.flagged).length;

  const reset = () => {
    setBoard(createBoard());
    setState('playing');
  };

  const handleCell = (r: number, c: number, isRightClick = false) => {
    if (state !== 'playing') return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    const target = next[r][c];

    if (isRightClick || flagMode) {
      if (!target.revealed) target.flagged = !target.flagged;
      setBoard(next);
      return;
    }

    if (target.flagged || target.revealed) return;
    if (target.mine) {
      next.forEach((row) =>
        row.forEach((cell) => {
          if (cell.mine) cell.revealed = true;
        })
      );
      setBoard(next);
      setState('lost');
      return;
    }

    floodReveal(next, r, c);
    const unrevealedSafe = next.flat().filter((x) => !x.mine && !x.revealed).length;
    setBoard(next);
    if (unrevealedSafe === 0) setState('won');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          Міни: {MINES - flagsUsed}
        </span>
        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border whitespace-nowrap ${
            flagMode
              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-medium'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
          }`}
        >
          <Flag className="w-3 h-3" />
          <span>{flagMode ? 'Режим прапорця' : 'Прапорець'}</span>
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Нова гра</span>
        </button>
        {state !== 'playing' && (
          <span
            className={`font-semibold ${
              state === 'won' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {state === 'won' ? 'Перемога!' : 'Підірвано'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-9 gap-1 p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handleCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCell(r, c, true);
              }}
              className={`w-8 h-8 rounded text-xs font-mono font-semibold flex items-center justify-center transition-colors ${
                cell.revealed
                  ? cell.mine
                    ? 'bg-red-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  : 'bg-slate-300/80 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
              }`}
            >
              {cell.revealed
                ? cell.mine
                  ? '*'
                  : cell.adj > 0
                    ? cell.adj
                    : ''
                : cell.flagged
                  ? 'F'
                  : ''}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

// ===== 2. Snake (14x14) =====
const GRID = 14;
type Pt = [number, number];

function randFood(snake: Pt[]): Pt {
  let pt: Pt = [0, 0];
  do {
    pt = [Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)];
  } while (snake.some(([x, y]) => x === pt[0] && y === pt[1]));
  return pt;
}

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Pt[]>([
    [7, 7],
    [6, 7],
    [5, 7],
  ]);
  const [dir, setDir] = useState<Pt>([1, 0]);
  const [food, setFood] = useState<Pt>([10, 7]);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const reset = () => {
    const start: Pt[] = [
      [7, 7],
      [6, 7],
      [5, 7],
    ];
    setSnake(start);
    setDir([1, 0]);
    setFood(randFood(start));
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!running) return;
      if (['ArrowUp', 'w', 'W'].includes(e.key)) setDir((d) => (d[1] === 1 ? d : [0, -1]));
      if (['ArrowDown', 's', 'S'].includes(e.key)) setDir((d) => (d[1] === -1 ? d : [0, 1]));
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) setDir((d) => (d[0] === 1 ? d : [-1, 0]));
      if (['ArrowRight', 'd', 'D'].includes(e.key)) setDir((d) => (d[0] === -1 ? d : [1, 0]));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running]);

  useEffect(() => {
    if (!running || gameOver) return;
    const timer = window.setInterval(() => {
      setSnake((prev) => {
        const nextHead: Pt = [prev[0][0] + dir[0], prev[0][1] + dir[1]];
        if (
          nextHead[0] < 0 ||
          nextHead[0] >= GRID ||
          nextHead[1] < 0 ||
          nextHead[1] >= GRID ||
          prev.some(([x, y]) => x === nextHead[0] && y === nextHead[1])
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const ate = nextHead[0] === food[0] && nextHead[1] === food[1];
        const next = ate ? [nextHead, ...prev] : [nextHead, ...prev.slice(0, -1)];
        if (ate) setFood(randFood(next));
        return next;
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [running, gameOver, dir, food]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3 text-xs">
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          Рахунок: {snake.length - 3}
        </span>
        <button
          type="button"
          onClick={running ? () => setRunning(false) : reset}
          className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
        >
          {running ? 'Пауза' : gameOver ? 'Спробувати ще' : 'Старт'}
        </button>
        {gameOver && <span className="text-red-600 dark:text-red-400 font-semibold">Зіткнення</span>}
      </div>

      <div
        className="grid gap-[2px] p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950"
        style={{ gridTemplateColumns: `repeat(${GRID}, 18px)` }}
      >
        {Array.from({ length: GRID * GRID }).map((_, idx) => {
          const x = idx % GRID;
          const y = Math.floor(idx / GRID);
          const isHead = snake[0][0] === x && snake[0][1] === y;
          const isBody = snake.slice(1).some(([sx, sy]) => sx === x && sy === y);
          const isFood = food[0] === x && food[1] === y;
          return (
            <div
              key={idx}
              className={`w-[18px] h-[18px] rounded-[3px] ${
                isHead
                  ? 'bg-blue-700 dark:bg-sky-400'
                  : isBody
                    ? 'bg-blue-500/80 dark:bg-sky-600'
                    : isFood
                      ? 'bg-red-500'
                      : 'bg-white dark:bg-slate-900'
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
        Керування: стрілки або WASD
      </div>
    </div>
  );
};

// ===== 3. Mini 2048 =====
function spawnTile(grid: number[][]): number[][] {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const nums = row.filter((n) => n !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

function init2048(): number[][] {
  const empty = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return spawnTile(spawnTile(empty));
}

const Game2048: React.FC = () => {
  const [grid, setGrid] = useState<number[][]>(() => init2048());
  const [score, setScore] = useState(0);

  const move = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    setGrid((prev) => {
      let gained = 0;
      let changed = false;
      const next = prev.map((r) => [...r]);

      const applyLine = (line: number[]) => {
        const res = slideRowLeft(line);
        gained += res.gained;
        if (res.row.some((v, i) => v !== line[i])) changed = true;
        return res.row;
      };

      if (dir === 'left') {
        for (let r = 0; r < 4; r++) next[r] = applyLine(next[r]);
      } else if (dir === 'right') {
        for (let r = 0; r < 4; r++) next[r] = applyLine([...next[r]].reverse()).reverse();
      } else if (dir === 'up') {
        for (let c = 0; c < 4; c++) {
          const col = applyLine([next[0][c], next[1][c], next[2][c], next[3][c]]);
          for (let r = 0; r < 4; r++) next[r][c] = col[r];
        }
      } else {
        for (let c = 0; c < 4; c++) {
          const col = applyLine([next[3][c], next[2][c], next[1][c], next[0][c]]).reverse();
          for (let r = 0; r < 4; r++) next[r][c] = col[r];
        }
      }

      if (gained > 0) setScore((s) => s + gained);
      return changed ? spawnTile(next) : prev;
    });
  }, []);

  const reset = () => {
    setGrid(init2048());
    setScore(0);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3 text-xs">
        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
          Рахунок: {score}
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Скинути</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
        {grid.flat().map((v, idx) => (
          <div
            key={idx}
            className={`w-14 h-14 rounded-md font-mono font-bold text-sm tabular-nums flex items-center justify-center ${
              v === 0
                ? 'bg-white dark:bg-slate-900 text-transparent'
                : v >= 64
                  ? 'bg-blue-600 text-white'
                  : v >= 16
                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-sky-200'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
            }`}
          >
            {v || '.'}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-xs">
        <button type="button" onClick={() => move('left')} className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">←</button>
        <button type="button" onClick={() => move('up')} className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">↑</button>
        <button type="button" onClick={() => move('down')} className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">↓</button>
        <button type="button" onClick={() => move('right')} className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">→</button>
      </div>
    </div>
  );
};

export const MiniGamesPanel: React.FC = () => {
  const [game, setGame] = useState<GameId>('mines');

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {(
            [
              ['mines', 'Сапер (9×9)'],
              ['snake', 'Змійка'],
              ['2048', '2048'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGame(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                game === id
                  ? 'bg-slate-900 dark:bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Офлайн-ігри для очікування під час CHKDSK / DISM / SFC у WinRE
        </span>
      </div>

      <div className="flex-1 overflow-auto p-6 flex items-center justify-center">
        {game === 'mines' && <MinesweeperGame />}
        {game === 'snake' && <SnakeGame />}
        {game === '2048' && <Game2048 />}
      </div>
    </div>
  );
};
