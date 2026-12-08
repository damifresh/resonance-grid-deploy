/**
 * Shared frozen-contract types for the Resonance Grid engine.
 * The UI depends on these exact names.
 */

export const BOARD_SIZE = 6;
export const COLORS = 6;
export const MOVE_BUDGET = 4;
/** Total lines: 6 rows + 6 columns. */
export const LINE_COUNT = BOARD_SIZE * 2;

/** A single cell on the board. `color` is an integer 0..COLORS-1. */
export interface Cell {
  /** Stable row-major index: r * BOARD_SIZE + c. */
  id: number;
  color: number;
  /** Locked cells cannot be affected by any move (visual/feedback only). */
  locked: boolean;
  /** Optional transient UI hint state. */
  hint: 'dim' | 'bright' | null;
}

/** A flat, row-major 6x6 grid of cells (length = BOARD_SIZE*BOARD_SIZE). */
export interface Board {
  size: number;
  cells: Cell[];
}

export type MoveType = 'gravity' | 'shift' | 'recolor';

/** A move is identified by the cell it targets, its type, and an optional argument. */
export interface Move {
  /** Row-major cell index the move is based on. */
  cellIndex: number;
  type: MoveType;
  /** recolor: target color (0..COLORS-1). others: unused. */
  arg?: number;
}

/** A move sequence that, applied in order, takes `from` to `to`. */
export interface Solution {
  from: Board;
  to: Board;
  moves: Move[];
}

export function idx(r: number, c: number): number {
  return r * BOARD_SIZE + c;
}
