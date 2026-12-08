/**
 * Board primitives.
 * Board is a flat row-major array of cells (index = r * BOARD_SIZE + c).
 */
import {
  BOARD_SIZE,
  COLORS,
  type Board,
  type Cell,
} from './types.ts';

export function idx(r: number, c: number): number {
  return r * BOARD_SIZE + c;
}

export function rc(cellIndex: number): { r: number; c: number } {
  return { r: Math.floor(cellIndex / BOARD_SIZE), c: cellIndex % BOARD_SIZE };
}

export function makeEmptyCell(id: number): Cell {
  return { id, color: 0, locked: false, hint: null };
}

/** Clone a board (shallow copy of cells). */
export function cloneBoard(b: Board): Board {
  return { size: b.size, cells: b.cells.map((c) => ({ ...c })) };
}

export function cellAt(b: Board, r: number, c: number): Cell {
  return b.cells[idx(r, c)];
}

export function getRow(b: Board, r: number): Cell[] {
  const out: Cell[] = [];
  for (let c = 0; c < BOARD_SIZE; c++) out.push(b.cells[idx(r, c)]);
  return out;
}

export function getCol(b: Board, c: number): Cell[] {
  const out: Cell[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) out.push(b.cells[idx(r, c)]);
  return out;
}

/** Count of distinct non-zero colors in a line (color 0 = neutral / clear).
 *  A line is "calm" when this returns 0 (all clear) or 1 (single color). */
export function lineDistinctColors(line: Cell[]): number {
  const set = new Set<number>();
  for (const c of line) if (c.color !== 0) set.add(c.color);
  return set.size;
}

export function linesOfBoard(b: Board): Cell[][] {
  const lines: Cell[][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) lines.push(getRow(b, r));
  for (let c = 0; c < BOARD_SIZE; c++) lines.push(getCol(b, c));
  return lines;
}

/** Convenience factory: build a board from a flat color array (length 36). */
export function fromColors(colors: number[]): Board {
  if (colors.length !== BOARD_SIZE * BOARD_SIZE) {
    throw new Error('fromColors: expected ' + BOARD_SIZE * BOARD_SIZE + ' cells');
  }
  const cells: Cell[] = colors.map((color, id) => ({
    id,
    color,
    locked: false,
    hint: null,
  }));
  return { size: BOARD_SIZE, cells };
}

export { BOARD_SIZE, COLORS };