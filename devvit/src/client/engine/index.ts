/**
 * Public engine API — the barrel import the UI uses.
 *
 * Importing anything from this file also drags in the concrete move types and
 * helpers the UI needs to render, apply, and verify moves.
 */
export {
  BOARD_SIZE,
  COLORS,
  LINE_COUNT,
  MOVE_BUDGET,
  type Board,
  type Cell,
  type Move,
  type MoveType,
} from './types.ts';

// board
export {
  idx,
  rc,
  cloneBoard,
  cellAt,
  getRow,
  getCol,
  lineDistinctColors,
  linesOfBoard,
  fromColors,
} from './board.ts';

// rules
export {
  getBoardScore,
  isSolved,
  isLineCalm,
  suggestOneMove,
  decorativeStreakPips,
  allClearBoard,
  allSameColorBoard,
} from './rules.ts';

// move
export {
  applyMove,
  isLegal,
  describeMove,
  listMovesForCell,
  enumerateMoves,
} from './move.ts';

// seed
export {
  boardWithScratch,
  generateDailyBoard,
  canonicalSolve,
  shiftRowRightInPlace,
} from './seed.ts';
export type { DailyBoard } from './seed.ts';

// solve
export { searchSolution } from './solve.ts';
export type { SolveResult } from './solve.ts';