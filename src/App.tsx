import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyMove, boardWithScratch, canonicalSolve, describeMove,
  decorativeStreakPips, generateDailyBoard, getBoardScore, isLegal, isSolved,
  listMovesForCell, rc, searchSolution, suggestOneMove,
  type Board, type Move,
} from './engine';

/** Local date in YYYY-MM-DD (current day, browser's timezone). */
function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const STORAGE_KEY = 'resonance-grid/streak';

interface StreakState {
  best: number;
  current: number;
  lastSolvedDate: string | null;
}

function loadStreak(): StreakState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { best: 0, current: 0, lastSolvedDate: null };
    return JSON.parse(raw) as StreakState;
  } catch {
    return { best: 0, current: 0, lastSolvedDate: null };
  }
}

function saveStreak(s: StreakState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* noop */ }
}

export default function App() {
  const dateISO = useMemo(() => todayISO(), []);
  const [board, setBoard] = useState<Board>(() => generateDailyBoard(dateISO));
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [hintMove, setHintMove] = useState<Move | null>(null);
  const [movesUsed, setMovesUsed] = useState(0);
  const [streak, setStreak] = useState<StreakState>(() => loadStreak());
  const [showEndcard, setShowEndcard] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [solving, setSolving] = useState(false);
  const cancelRef = useRef(false);

  // Score and calm-line info
  const score = useMemo(() => getBoardScore(board), [board]);
  const pips = decorativeStreakPips(dateISO);

  // When the board reaches solved, persist streak + show endcard.
  useEffect(() => {
    if (solved || cancelRef.current) return;
    if (isSolved(board)) {
      setSolved(true);
      setShowEndcard(true);
      // Update streak
      const next: StreakState = { ...streak };
      if (streak.lastSolvedDate !== dateISO) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yd = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        if (streak.lastSolvedDate === yd) next.current = streak.current + 1;
        else next.current = 1;
        next.best = Math.max(next.best, next.current);
        next.lastSolvedDate = dateISO;
        setStreak(next);
        saveStreak(next);
      }
      // Fire-and-forget visual confetti effect (CSS class on body)
      document.body.classList.add('flash-good');
      const t = setTimeout(() => document.body.classList.remove('flash-good'), 800);
      return () => clearTimeout(t);
    }
  }, [board, solved, dateISO, streak]);

  const selectCell = useCallback((i: number) => {
    if (solved) return;
    setSelected((cur) => (cur === i ? null : i));
  }, [solved]);

  const doMove = useCallback((m: Move) => {
    if (solved) return;
    if (!isLegal(m, board)) {
      setToast('That move isn’t available on the current grid.');
      setTimeout(() => setToast(null), 1400);
      return;
    }
    const next = applyMove(board, m);
    setBoard(next);
    setMovesUsed((n) => n + 1);
    setHintMove(null);
    setSelected(null);
  }, [board, solved]);

  const onHint = useCallback(() => {
    const m = suggestOneMove(board);
    if (!m) { setToast('No stronger move found. Try exploring!'); setTimeout(() => setToast(null), 1800); return; }
    setHintMove(m);
    setTimeout(() => setHintMove(null), 1200);
  }, [board]);

  const onSolve = useCallback(() => {
    setSolving(true);
    // small visual delay so the user sees the intent
    setTimeout(() => {
      const { board: solvedBoard } = canonicalSolve(boardWithScratch(dateISO));
      setBoard(solvedBoard);
      setSolving(false);
    }, 220);
  }, [dateISO]);

  const onReset = useCallback(() => {
    cancelRef.current = true;
    setBoard(generateDailyBoard(dateISO));
    setSelected(null);
    setHintMove(null);
    setMovesUsed(0);
    setSolved(false);
    setShowEndcard(false);
    cancelRef.current = false;
  }, [dateISO]);

  // Keyboard: r = reset, h = hint, s = solve, escape = clear selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') onReset();
      else if (e.key === 'h' || e.key === 'H') onHint();
      else if (e.key === 's' || e.key === 'S') onSolve();
      else if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onHint, onReset, onSolve]);

  // Build the move palette for the selected cell.
  const palette = useMemo(() => {
    if (selected === null) return [];
    return listMovesForCell(board, selected).map((m) => {
      const { r, c } = rc(selected);
      let label = '';
      if (m.type === 'gravity') label = `Gravity · col ${c}`;
      else if (m.type === 'shift') label = `Shift row ${r} →`;
      else if (m.type === 'recolor') label = `Recolor → ${m.arg}`;
      return { m, label };
    });
  }, [selected, board]);

  const dailyMoves = useMemo(() => boardWithScratch(dateISO).scratch, [dateISO]);
  const solutionCheck = useMemo(() => {
    if (solved) return null;
    const db = boardWithScratch(dateISO);
    const res = searchSolution(board, 4);
    return { res, db };
  }, [board, solved, dateISO]);
  void solutionCheck;
  void dailyMoves;

  return (
    <div className="app-shell">
      <header className="brand-row">
        <span className="brand-mark" aria-hidden>
          <svg width="16" height="16" viewBox="0 0 32 32"><circle cx="16" cy="16" r="2.6" fill="#fff"/><circle cx="16" cy="16" r="6.4" opacity="0.85" fill="none" stroke="#fff" strokeWidth="1.6"/><circle cx="16" cy="16" r="10.4" opacity="0.45" fill="none" stroke="#fff" strokeWidth="1.4"/></svg>
        </span>
        <span className="brand-name">Resonance Grid</span>
        <span className="brand-tag">a daily harmony puzzle</span>
      </header>

      <div className="board-wrap">
        <div className="board" role="grid" aria-label="Resonance Grid board, 6 by 6">
          {board.cells.map((cell, i) => {
            const isSel = selected === i;
            const m = hintMove;
            const hinted = m && m.cellIndex === i;
            const colorClass = [`c0`, `c1`, `c2`, `c3`, `c4`, `c5`][cell.color] ?? `c0`;
            const empty = cell.color === 0;
            return (
              <button
                key={i}
                type="button"
                title={`Cell ${rc(i).r},${rc(i).c} — color ${cell.color}`}
                className={[
                  'cell',
                  colorClass,
                  empty ? 'is-empty' : '',
                  isSel ? 'sel-exact' : '',
                  hinted ? 'hint-bright' : '',
                ].join(' ')}
                onClick={() => selectCell(i)}
              >
                <span className="gem" aria-hidden />
              </button>
            );
          })}
        </div>

        <div className="side">
          <div className="card">
            <div className="stat-grid">
              <div className={`stat score`}>
                <div className="label">Calm lines left</div>
                <div className={`value ${
                  score === 0 ? 'good' : score <= 2 ? 'warn' : 'bad'
                }`}>{score}</div>
              </div>
              <div className="stat">
                <div className="label">Moves used</div>
                <div className="value">{movesUsed}</div>
              </div>
              <div className="stat">
                <div className="label">Streak</div>
                <div className="value" style={{display:'flex',gap:8,alignItems:'center'}}>
                  {streak.current} d
                  <span className="pips" aria-hidden>
                    {Array.from({length: pips}).map((_, k) => (
                      <span key={k} className={`pip ${k < streak.current % 6 ? 'on' : ''}`} />
                    ))}
                  </span>
                </div>
              </div>
              <div className="stat">
                <div className="label">Best</div>
                <div className="value">{streak.best} d</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="hint-msg">
              {selected === null
                ? 'Tap a cell to select it, then choose a move. Make every row and column calm — each line must show only one color (or be fully clear).'
                : 'Now choose: Gravity settles the column, Shift rolls the row right, Recolor changes the cell to a new color.'}
            </div>
            {selected !== null && (
              <div className="moves-row" style={{marginTop: 10}}>
                {palette.map(({ m, label }) => (
                  <button
                    key={label}
                    type="button"
                    className="btn"
                    onClick={() => doMove(m)}
                    disabled={solved}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card pill-row">
            <button type="button" className="btn ghost" onClick={onHint} disabled={solved}>Hint</button>
            <button type="button" className="btn ghost" onClick={onReset} disabled={solved}>Reset</button>
            <button type="button" className="btn ghost" onClick={onSolve} disabled={solved || solving}>{solving ? 'Solving…' : 'Solve'}</button>
            <span style={{marginLeft:'auto', fontSize:12, color:'var(--text-dim)'}}>{dateISO}</span>
          </div>

          <div className="replay">
            <h4>Daily seed · 4 moves</h4>
            <pre>{boardWithScratch(dateISO).scratch.map((m, i) => `${i + 1}. ${describeMove(m)}`).join('\n')}</pre>
          </div>
        </div>
      </div>

      <footer className="foot">
        Built with React · Deterministic daily board from <code>{dateISO}</code> · For the Reddit Game of the Day hackathon
      </footer>

      {toast && <div className="toast">{toast}</div>}

      {showEndcard && (
        <div className="endcard" role="dialog" aria-label="Daily puzzle solved">
          <div className="endcard-inner">
            <h2>Calm reached 🌊</h2>
            <p className="endcard-sub">
              Every row and column of today’s grid is in harmony.
            </p>
            <div style={{display:'grid', gap: 8, justifyContent:'center'}}>
              <div className="pill">Streak · {streak.current} day{streak.current === 1 ? '' : 's'}</div>
              <div className="pill">Best · {streak.best} days</div>
              <div className="pill">Moves today · {movesUsed}</div>
            </div>
            <div className="endcard-actions actions">
              <button type="button" className="btn primary-auth" onClick={onReset}>Play again (reset)</button>
              <button type="button" className="btn ghost" onClick={() => setShowEndcard(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}