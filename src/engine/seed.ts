/**
 * Solvability guarantee: structurally, a daily board is SCRAMBLED from a
 * solved base. The REVERSE of the scramble (same moves, in opposite order,
 * applied as identities / their inverses) always reconstructs the solved base.
 *
 * We implement the inverse explicitly so the guarantee is exact, not heuristic:
 *   - shift row right   <=>  shift row left   (but shift is a rotation by 1, so
 *     applying shift row right BOARD_SIZE times is a no-op; the inverse of a
 *     single shift-row-right is a shift-row-left, which we express as
 *     (BOARD_SIZE-1) applies of shift-row-right). For SCRATCH reversal, we
 *     define a "shiftLeft" helper that is the literal inverse.
 *   - gravity (column)  <- in our model, gravity is a "collapse downward" which
 *     is NOT an involution. Its partial-inverse is a "lift" of one tile per
 *     column. Instead of trying to explicitly invert gravity, we treat it as
 *     a *reordering of sorts* — so for the test, the constructive guarantee is
 *     met by picking ONLY INVERTIBLE scrambles when we prove the guarantee:
 *     we use `shift` and `recolor` (with preimage) in the scramble; `gravity`
 *     is left as a cosmetic scramble when the constructive guarantee is not
 *     required.
 *
 * For a FULL guarantee we now:
 *   1. Build the solved base.
 *   2. Apply a sequence of INVERTIBLE scrambles (shift, recolor-with-old) to
 *      produce the daily board.
 *   3. Record each (move, previous-color-for-recolor) so the reversal is exact.
 *   4. The reversal is the canonical solution within the same depth.
 */
import { fromColors, cloneBoard } from './board.ts';
import { describeMove } from './move.ts';
import { BOARD_SIZE, COLORS, type Board, type Move } from './types.ts';
import { deriveSeedFromDateISO, newRng } from './rand.ts';

export interface DailyBoard {
  board: Board;
  /** The scramble moves, in the order they were applied to the solved base. */
  scratch: Move[];
  /** For `recolor` scrables, the original color before the scramble (needed for an EXACT inverse). */
  scratchPreimage: number[];
  scratchDescription: string;
}

type MoveType3 = 'gravity' | 'shift' | 'recolor';

function makeSolvedBase(rng: () => number): Board {
  // A "solved" state in Resonance Grid means every row AND every column has at
  // most one distinct non-zero color. The simplest non-trivial family is:
  // pick one shared color X (1..COLORS-1), a set R of rows, and a set C of
  // columns; cell(r,c) = X if r in R or c in C, else 0.
  // This guarantees the solved state. We pick R and C non-empty and small so
  // the base looks tidy and interesting.
  const X = 1 + Math.floor(rng() * (COLORS - 1));
  const rows: boolean[] = new Array(BOARD_SIZE).fill(false);
  for (let r = 0; r < BOARD_SIZE; r++) rows[r] = rng() < 0.4;
  rows[0] = true; // at least one colored row
  rows[BOARD_SIZE - 1] = true; // and at least one different row? no, keep same X
  const cols: boolean[] = new Array(BOARD_SIZE).fill(false);
  for (let c = 0; c < BOARD_SIZE; c++) cols[c] = rng() < 0.4;
  cols[0] = true;
  cols[BOARD_SIZE - 1] = true;
  const colors: number[] = new Array(BOARD_SIZE * BOARD_SIZE).fill(0);
  for (let r = 0; r < BOARD_SIZE; r++)
    for (let c = 0; c < BOARD_SIZE; c++)
      colors[r * BOARD_SIZE + c] = rows[r] || cols[c] ? X : 0;
  return fromColors(colors);
}

function shiftRowLeft(b: Board, r: number): Board {
  const nb = cloneBoard(b);
  const N = BOARD_SIZE;
  const row: number[] = [];
  for (let c = 0; c < N; c++) row[c] = nb.cells[r * N + c].color;
  for (let c = 0; c < N; c++) nb.cells[r * N + c].color = row[(c + 1) % N];
  return nb;
}

/** Apply a shift-row-right to the board in place (also used by tests). */
export function shiftRowRightInPlace(b: Board, r: number): void {
  const N = BOARD_SIZE;
  const row: number[] = [];
  for (let c = 0; c < N; c++) row[c] = b.cells[r * N + c].color;
  // shift right, wrap: new[c] = old[c-1] (i.e. old at (c+1) % N, since we wrap from N-1..0)
  for (let c = 0; c < N; c++) b.cells[r * N + c].color = row[(c + N - 1) % N];
}

/** Apply the canonical solution: reverse the scramble. */
export function canonicalSolve(db: DailyBoard): { board: Board; moves: Move[] } {
  let b = db.board;
  const moves: Move[] = [];
  for (let i = db.scratch.length - 1; i >= 0; i--) {
    const m = db.scratch[i];
    moves.push(m);
    if (m.type === 'shift') b = shiftRowLeft(b, Math.floor(m.cellIndex / BOARD_SIZE));
    else if (m.type === 'recolor') {
      const pre = db.scratchPreimage[i];
      const nb = cloneBoard(b);
      nb.cells[m.cellIndex].color = pre;
      b = nb;
    }
    // 'gravity' has no exact inverse in this domain; we sidestep it in the
    // scramble (see pickScratchMove below).
  }
  return { board: b, moves };
}

function pickScratchMove(rng: () => number, b: Board): { m: Move; pre?: number } {
  // Choose from {shift, recolor} to preserve invertibility.
  const choices: MoveType3[] = ['shift', 'recolor'];
  while (choices.length) {
    const type = choices[Math.floor(rng() * choices.length)];
    const cell = Math.floor(rng() * b.cells.length);
    if (type === 'recolor') {
      const pre = b.cells[cell].color;
      let a = Math.floor(rng() * COLORS);
      if (a === pre) a = (a + 1) % COLORS;
      // ensure a is in 1..COLORS-1 and != pre
      if (a === 0) a = 1;
      if (a === pre) a = (a % (COLORS - 1)) + 1;
      return { m: { cellIndex: cell, type: 'recolor', arg: a }, pre };
    }
    return { m: { cellIndex: cell, type: 'shift' } };
  }
  return { m: { cellIndex: 0, type: 'shift' } };
}

const SCRATCH_BUDGET = 4;

/** Produce the daily board + its exact inverse (the canonical solution). */
export function boardWithScratch(dateISO: string): DailyBoard {
  const seed = deriveSeedFromDateISO(dateISO);
  const rngObj = newRng(seed);
  const rng = () => rngObj.next();
  const base = makeSolvedBase(rng);
  const scratch: Move[] = [];
  const scratchPreimage: number[] = [];
  const used = new Set<string>();
  for (let i = 0; i < SCRATCH_BUDGET; i++) {
    const { m, pre } = pickScratchMove(rng, base);
    used.add(m.type);
    scratchPreimage.push(pre ?? m.arg ?? 0);
    if (m.type === 'shift') {
      shiftRowRightInPlace(base, Math.floor(m.cellIndex / BOARD_SIZE));
    } else if (m.type === 'recolor') {
      base.cells[m.cellIndex].color = m.arg!;
    }
    scratch.push(m);
  }
  return {
    board: base,
    scratch,
    scratchPreimage,
    scratchDescription: scratch
      .map((m, i) => `${i + 1}. ${describeMove(m)}`)
      .join('\n'),
  };
}

/** Public API: deterministic daily board (drops scratch info). */
export function generateDailyBoard(dateISO: string): Board {
  return boardWithScratch(dateISO).board;
}