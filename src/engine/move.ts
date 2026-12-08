/**
 * Move application. Each move takes a (cellIndex, type, arg) and returns a new
 * board. Moves are pure and deterministic — the same (board, move) always
 * yields the same result.
 *
 *  - gravity: the selected cell's column settles so tiles drop to the bottom
 *    (empty cells rise to the top). Other columns are untouched.
 *  - shift:   one row shifts one column to the right, wrapping (rotated by 1).
 *  - recolor: change a cell's color to any of the other (COLORS-1) colors.
 */
import {
  BOARD_SIZE,
  COLORS,
  idx,
  type Board,
  type Move,
  type MoveType,
} from './types.ts';

import { cloneBoard } from './board.ts';

export function isLegal(m: Move, b: Board): boolean {
  if (m.cellIndex < 0 || m.cellIndex >= b.cells.length) return false;
  const c = b.cells[m.cellIndex];
  if (c.locked) return false;
  if (m.type === 'recolor') {
    if (m.arg === undefined || m.arg < 1 || m.arg >= COLORS) return false;
    if (m.arg === c.color) return false;
    return true;
  }
  return m.type === 'gravity' || m.type === 'shift';
}

function applyGravity(b: Board, m: Move): Board {
  // Settle a SINGLE column: the one the selected cell sits in. Tiles drop to
  // the bottom of that column (keeping their order); empty cells rise to the top.
  const c = m.cellIndex % BOARD_SIZE;
  const cells = b.cells;
  const col: number[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const v = cells[idx(r, c)].color;
    if (v !== 0) col.push(v);
  }
  const empty = BOARD_SIZE - col.length;
  for (let r = 0; r < BOARD_SIZE; r++) {
    cells[idx(r, c)].color = r >= empty ? col[r - empty] : 0;
  }
  return b;
}

function applyShift(b: Board, m: Move): Board {
  const r = Math.floor(m.cellIndex / BOARD_SIZE);
  const cells = b.cells;
  const row = new Array<number>(BOARD_SIZE);
  for (let c = 0; c < BOARD_SIZE; c++) row[c] = cells[idx(r, c)].color;
  // shift one right, wrap
  for (let c = 0; c < BOARD_SIZE; c++) {
    const src = (c + BOARD_SIZE - 1) % BOARD_SIZE;
    cells[idx(r, c)].color = row[src];
  }
  return b;
}

function applyRecolor(b: Board, m: Move): Board {
  const cells = b.cells;
  const id = m.cellIndex;
  if (m.arg === undefined) return b;
  cells[id].color = m.arg;
  return b;
}

export function applyMove(b: Board, m: Move): Board {
  if (!isLegal(m, b)) return b;
  const n = cloneBoard(b);
  switch (m.type) {
    case 'gravity':
      return applyGravity(n, m);
    case 'shift':
      return applyShift(n, m);
    case 'recolor':
      return applyRecolor(n, m);
  }
}

/** Human-readable description for a move. */
export function describeMove(m: Move): string {
  const r = Math.floor(m.cellIndex / BOARD_SIZE);
  const c = m.cellIndex % BOARD_SIZE;
  if (m.type === 'gravity') return `Gravity on col ${c}`;
  if (m.type === 'shift') return `Shift row ${r} right`;
  return `Recolor (${r},${c}) to color ${m.arg}`;
}

/** All legal moves that can be generated from this single cell.
 *  gravity and shift are 1 move each; recolor is (COLORS-1) moves. */
export function listMovesForCell(b: Board, cellIndex: number): Move[] {
  const cell = b.cells[cellIndex];
  if (!cell || cell.locked) return [];
  const out: Move[] = [];
  out.push({ cellIndex, type: 'gravity' });
  out.push({ cellIndex, type: 'shift' });
  if (cell.color !== 0) {
    for (let k = 1; k < COLORS; k++) if (k !== cell.color)
      out.push({ cellIndex, type: 'recolor', arg: k });
  }
  return out;
}

/** All legal moves on a board (flat). */
export function enumerateMoves(b: Board): Move[] {
  const out: Move[] = [];
  for (let i = 0; i < b.cells.length; i++)
    out.push(...listMovesForCell(b, i));
  return out;
}

export type { Move, MoveType };