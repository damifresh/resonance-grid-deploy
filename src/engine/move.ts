/**
 * Move application. Each move takes a (cellIndex, type, arg) and returns a new
 * board. Moves are pure and deterministic — the same (board, move) always
 * yields the same result.
 *
 *  - gravity: every column shifts down so tiles "settle" (empty cells rise to
 *    the top). Cheap, predictable, never fails.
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

// Simple legality check used by the engine (gravity/shift are always allowed)
function simpleIsLegal(m: Move, b: Board): boolean {
  if (m.cellIndex < 0 || m.cellIndex >= b.cells.length) return false;
  const c = b.cells[m.cellIndex];
  if (c.locked) return false;
  if (m.type === 'recolor') {
    if (m.arg === undefined || m.arg < 1 || m.arg >= COLORS) return false;
    if (m.arg === c.color) return false;
    return true;
  }
  // Gravity and shift are always legal – UI can filter no‑ops.
  return m.type === 'gravity' || m.type === 'shift';
}

  // if (m.type !== 'gravity' && m.type !== 'shift') return false;
  // A gravity/shift only does something if the column/row isn't already calm
  // along the axis it acts on. Withholding it otherwise keeps the move set
  // honest (and stops a "gravity" that would settle the whole board).
  // if (m.type === 'gravity') {
  //   for (let r = 0; r < BOARD_SIZE; r++) {
  //       const i = idx(r, m.cellIndex % BOARD_SIZE);
      if (cells[i].color === 0 && r < BOARD_SIZE - 1 && cells[idx(r + 1, m.cellIndex % BOARD_SIZE)].color !== 0) return false;
    }
    // column already settled -> applying would be a no-op
  } else {
    const r = Math.floor(m.cellIndex / BOARD_SIZE);
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (cells[idx(r, (c + 1) % BOARD_SIZE)].color !== cells[idx(r, c)].color) return true;
    }
    return false; // row already fully uniform
  }
  return true;
}

function applyGravity(b: Board, m: Move): Board {
  // Settle a SINGLE column: the one the selected cell sits in. Empty cells rise
  // to the top of that column; tiles drop to the bottom, preserving order.
  const c = m.cellIndex % BOARD_SIZE;
  const cells = b.cells;
  // gather non-zero colors in the column, preserving top-to-bottom order
  const col: number[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const v = cells[idx(r, c)].color;
    if (v !== 0) col.push(v);
  }
  for (let r = 0; r < BOARD_SIZE; r++) {
    const fromTop = r >= BOARD_SIZE - col.length;
    cells[idx(r, c)].color = fromTop ? col[r - (BOARD_SIZE - col.length)] : 0;
  }
  return b;
}

/**
 * Inverse of a single-column gravity. Given the board AFTER gravity on `c`,
 * restore the exact column that existed before: the same tiles, moved back up
 * by `rise` empty slots (top-aligned). Used by the solver. Does not mutate.
 */
export function liftColumn(b: Board, c: number): Board {
  const nb = cloneBoard(b);
  const cells = nb.cells;
  const col: number[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const v = cells[idx(r, c)].color;
    if (v !== 0) col.push(v); // non-zero tiles, in current (settled) order
  }
  const rise = BOARD_SIZE - col.length; // number of trailing empty slots gravity added
  for (let r = 0; r < BOARD_SIZE; r++) {
    cells[idx(r, c)].color = r < rise ? col[r - rise] : 0;
  }
  return nb;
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
  if (!simpleIsLegal(m, b)) return b;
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