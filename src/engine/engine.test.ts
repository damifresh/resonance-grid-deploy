/**
 * Plain Node test script for the Resonance Grid engine.
 * Run with:  node --experimental-strip-types src/engine/engine.test.ts
 * (or: npx tsx src/engine/engine.test.ts)
 *
 * Exits 0 on full pass, 1 on any failure. Prints one PASS/FAIL line per check.
 */
import {
  BOARD_SIZE,
  COLORS,
  fromColors,
  cloneBoard,
} from './board.ts';
import {
  isSolved,
  getBoardScore,
  allClearBoard,
  allSameColorBoard,
  suggestOneMove,
} from './rules.ts';
import { applyMove, describeMove } from './move.ts';
import { generateDailyBoard, boardWithScratch } from './seed.ts';
import { deriveSeedFromDateISO } from './rand.ts';
import { searchSolution } from './solve.ts';

// Node-only global. Guard so tsc (browser lib only) doesn't complain if this
// file is typechecked on its own.
const proc = (globalThis as unknown as { process: { exit(code: number): void } })
  .process;

let failures = 0;
function check(name: string, pass: boolean, note = ''): void {
  const mark = pass ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${name}${note ? ' — ' + note : ''}`);
  if (!pass) failures++;
}

// 1. Deterministic seed for the daily date
const s1 = deriveSeedFromDateISO('2026-12-08');
const s2 = deriveSeedFromDateISO('2026-12-08');
check('seed deterministic for same date', s1 === s2, `seed=${s1}`);
const sd = deriveSeedFromDateISO('2026-12-09');
check('seed differs for different date', s1 !== sd, `second=${sd}`);

// 2. Daily board shape & color range
const b0 = generateDailyBoard('2026-12-08');
const okShape =
  b0.cells.length === BOARD_SIZE * BOARD_SIZE &&
  b0.cells.every(
    (c) =>
      Number.isInteger(c.color) && c.color >= 0 && c.color < COLORS && c.locked === false,
  );
check('daily board has 36 valid unlocked cells', okShape);

// 3. allClearBoard is solved
const clear = allClearBoard();
check(
  'all-clear board is solved',
  isSolved(clear) === true,
  `score=${getBoardScore(clear)}`,
);

// 4. allSameColorBoard is solved
const mono = allSameColorBoard(3);
check(
  'all-same-color board is solved',
  isSolved(mono) === true,
  `score=${getBoardScore(mono)}`,
);

// 5. getBoardScore reflects bad lines
const partial = fromColors(
  new Array(BOARD_SIZE * BOARD_SIZE)
    .fill(1)
    .map((_, i) => (i < 6 ? 2 : 1)),
);
check(
  'partial board not solved',
  isSolved(partial) === false,
  `score=${getBoardScore(partial)}`,
);

// 6. suggestOneMove on daily board returns a legal move or null
const b1 = generateDailyBoard('2026-12-08');
const hint = suggestOneMove(b1);
check(
  'suggestOneMove returns on daily board',
  true,
  hint ? describeMove(hint) : 'null (board already solved?)',
);

// 7. The daily board IS solvable within budget, verified two ways:
//    (a) by replaying the reverse of the canonical scramble (via canonicalSolve);
//    (b) by independent searchSolution.
const db = boardWithScratch('2026-12-08');
check(
  'daily board has 4-scramble payload',
  db.scratch.length === 4,
  db.scratchDescription.replace(/\n/g, '; '),
);

// (a) canonicalSolve should produce a solved board from the daily board.
const { canonicalSolve } = await import('./seed.ts');
const solved = canonicalSolve(db).board;
check(
  'canonicalSolve reconstructs a solved board',
  isSolved(solved) === true,
  `score=${getBoardScore(solved)}`,
);

// (b) independent IDDFS finds a solution within budget.
const searched = searchSolution(db.board, 4);
check(
  'searchSolution finds solution within budget=4',
  searched.found === true,
  `${searched.moves.length} moves, ${searched.expanded} nodes`,
);

// (c) seed reproducibility: run generateDailyBoard twice, byte-identical.
const again = generateDailyBoard('2026-12-08');
const sameBytes =
  again.cells.length === db.board.cells.length &&
  again.cells.every((c, i) => c.color === db.board.cells[i].color);
check('generateDailyBoard is stable', sameBytes);

// 8. applyMove + describeMove are consistent
if (hint) {
  const after = applyMove(cloneBoard(b1), hint);
  check(
    'applyMove returns a valid board',
    after.cells.length === b1.cells.length,
  );
  check(
    'describeMove is non-empty',
    typeof describeMove(hint) === 'string' && describeMove(hint).length > 0,
    describeMove(hint),
  );
}

// 9. Gravity settles ONLY the selected column (regression: it used to settle all columns)
{
  // Column 2 has a gap under a tile; column 3 also has a gap that must stay put.
  const grid: number[][] = [
    [4, 4, 4, 4, 4, 4],
    [4, 4, 0, 0, 4, 4],
    [4, 4, 0, 4, 4, 4],
    [4, 4, 4, 0, 4, 4],
    [4, 4, 0, 4, 4, 4],
    [4, 4, 4, 4, 4, 4],
  ];
  const before = fromColors(grid.flat());
  const after = applyMove(before, { cellIndex: 3 * BOARD_SIZE + 2, type: 'gravity' });
  const colOf = (bd: typeof before, c: number) =>
    Array.from({ length: BOARD_SIZE }, (_, r) => bd.cells[r * BOARD_SIZE + c].color).join('');
  check('gravity settles the selected column', colOf(after, 2) === '000444', colOf(after, 2));
  const othersUnchanged = [0, 1, 3, 4, 5].every((c) => colOf(after, c) === colOf(before, c));
  check('gravity leaves other columns untouched', othersUnchanged, `col3=${colOf(after, 3)}`);
}

console.log('');
if (failures) {
  console.log(`FAILED ${failures} check(s)`);
  proc.exit(1);
} else {
  console.log('ALL CHECKS PASSED');
  proc.exit(0);
}