# Resonance Grid — Playtest Notes (2026-12-08 daily board)

Video: `resonance-grid-gameplay.mov` (about 2 minutes, game area only)

## How the game works
- 6×6 board of colored tiles. Dark cells are **clear** (empty).
- **Goal:** make every row and every column "calm": each line holds only one color, ignoring clear cells.
- "Calm lines left" counts the rows and columns that still have mixed colors. Get it to **0** to win.
- **How to play:** tap a cell, then pick one move from the panel:
  - **Gravity · col N**: tiles fall down to fill the clear cells.
  - **Shift row N →**: the whole row rolls one step right (the last tile wraps to the front).
  - **Recolor → K**: changes the selected tile to color K.
- Each move adds 1 to "Moves used". Fewer moves is better. Solving keeps your daily **streak**.

## What the video shows (in order)
1. **The starting board.** Almost everything is pink. One purple tile sits in the top row and one blue tile in row 3, column 2, which leaves 4 calm lines left.
2. **Pressing Hint.** Nothing visible happens (see the findings below).
3. **Demo: Shift.** I selected the purple tile and pressed *Shift row 0 →*, and the purple tile rolled one step right.
4. **Demo: Gravity.** I selected a cell in column 2 and pressed *Gravity · col 2*, and tiles dropped to the bottom.
5. **Reset**, which brings back the original board.
6. **Clean solve in 2 moves:** recolor the purple tile to pink, then recolor the blue tile to pink.
7. The **"Calm reached 🌊"** win screen appears (Streak 1 day, Moves today 2). I closed it so the finished board shows.

## Findings
| # | Severity | Finding |
|---|----------|---------|
| 1 | High | **Gravity hits more than one column.** "Gravity · col 2" also dropped tiles in columns 3, 4 and 5. That contradicts the label and the help text ("Gravity settles the column"). |
| 2 | Medium | **Hint shows nothing visible.** Pressing Hint gave no highlight, message or toast. |
| 3 | Medium | **The "Daily seed" panel gives away the solution.** It lists the scramble moves, so undoing them solves the puzzle. Hide it or make it a debug-only panel. |
| 4 | Medium | **After a win, Hint, Reset and Solve are greyed out until the page is reloaded.** A reload brings back a fresh, playable board, so the daily lock can be bypassed (only "Play again" in the win dialog is offered). |
| 5 | Low | **Wording:** the win dialog says "Best · 1 days"; it should be "1 day". |
| 6 | Low | **Easy board:** the daily board took only 2 recolors, while the seed says "4 moves". There's no move-limit or par score to aim for. |
| 7 | Low | **Two coordinate formats:** the seed text uses (row,col) coordinates, while the move buttons say "col N" / "row N". This is easy to misread. |
