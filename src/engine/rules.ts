/**
 * Rules. A board is SOLVED when every row AND every column is "calm"
 * (at most one distinct non-zero color; 0 = clear/empty).
 */
import { cloneBoard } from './board.ts';
import {
  fromColors,
  linesOfBoard,
} from './board.ts';
import { BOARD_SIZE, type Board, type Move, type MoveType } from './types.ts';
import { applyMove, listMovesForCell } from './move.ts';
import { newRng, stringToSeed } from './rand.ts';

/** Number of lines (6 rows + 6 cols) that are NOT yet calm. 0 = fully solved. */
export function getBoardScore(b: Board): number {
  let bad = 0;
  for (const line of linesOfBoard(b)) {
    if (lineDistinct(line) > 1) bad++;
  }
  return bad;
}

function lineDistinct(line: { color: number }[]): number {
  const s = new Set<number>();
  for (const c of line) if (c.color !== 0) s.add(c.color);
  return s.size;
}

/** A board is solved when all 12 lines are calm. */
export function isSolved(b: Board): boolean {
  return getBoardScore(b) === 0;
}

/** True if this line is calm (0 or 1 distinct colors). */
export function isLineCalm(line: { color: number }[]): boolean {
  return lineDistinct(line) <= 1;
}

/** A one-ply, greedy hint: pick the single move that most reduces score.
 *  Ties broken by preferring variety in move type, then by a stable key. */
export function suggestOneMove(b: Board): Move | null {
  const cur = getBoardScore(b);
  if (cur === 0) return null;
  const seen = new Set<MoveType>();
  let best: { m: Move; score: number; depthFirst: boolean; key: number } | null =
    null;
  const keySeed = stringToSeed('hint::' + b.cells.map((c) => c.color).join(','));
  const rng = newRng(keySeed);
  // Enumerate all candidate moves without bias.
  for (let i = 0; i < b.cells.length; i++) {
    if (b.cells[i].locked) continue;
    for (const m of listMovesForCell(b, i)) {
      const n = applyMove(cloneBoard(b), m);
      const s = getBoardScore(n);
      let score = s;
      // Small penalty for repeating a move type seen earlier in this hint cycle,
      // so the hint sequence naturally rotates types.
      if (seen.has(m.type)) score += 0.25;
      const cand = { m, score, depthFirst: false, key: i * 7 + (m.type === 'recolor' ? (m.arg ?? 0) * 13 : 1) };
      if (
        !best ||
        cand.score < best.score ||
        (cand.score === best.score && cand.key > best.key)
      )
        best = cand;
    }
  }
  if (!best) return null;
  seen.add(best.m.type);
  void rng;
  void keySeed;
  return best.score < cur ? best.m : null;
}

/** Decorative "resonance pips" (0..5) for the streak display. Purely cosmetic,
 *  derived from the date so it is stable for a given daily board. */
export function decorativeStreakPips(dateISO: string): number {
  const s = stringToSeed('pips::' + dateISO);
  return s % 6;
}

/** Hand-built helpers used by tests and the dev tools. */
export function allClearBoard(): Board {
  const colors = new Array(BOARD_SIZE * BOARD_SIZE).fill(0);
  return fromColors(colors);
}

export function allSameColorBoard(color = 1): Board {
  const colors = new Array(BOARD_SIZE * BOARD_SIZE).fill(color);
  return fromColors(colors);
}