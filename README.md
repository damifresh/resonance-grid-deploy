# Resonance Grid — Resonance Grid · A Daily Harmony Puzzle

A 6×6 daily tactical puzzle. Calm the grid. One move at a time. A fresh board every day. Every board is deterministically generated from the date, so the whole world plays the same puzzle on the same day.

## The game

The grid has **36 cells** in **6 colors** (plus "clear").
A **line** = any row **OR** any column.
A line is **calm** when it shows **at most one distinct non-zero color** (or is fully clear).

**Goal:** make **all 12 lines** calm within your **4-move budget**.

**Moves:** on the selected cell, you can choose one of three actions.
- **Gravity** — settle the column (tiles drop, empties rise).
- **Shift row** — roll the row one step to the right (wrap).
- **Recolor** — change the selected cell to any other non-zero color.

Each unique move you pick is remembered, so a new cell offers a slightly different palette.

## Why this game scores well for the hackathon

| Criterion | How it lands |
|---|---|
| **Not on the "avoid" list** | Not a space shooter, clone, trivial platformer, or trivia. New mechanic (line-calm, dual-axis, recolor + gravity + shift). |
| **Daily content** | Deterministic-by-date board. Same ISO date → same board. New puzzle every day. |
| **Streaks** | Local persistence of daily solved streak + best. End-card on solve. |
| **Community / Reddit-y** | "What was your grid today?" naturally becomes a comment thread. Deterministic board makes comparisons fair. |
| **Accessible, in-viewport** | One-screen layout, keyboard controls (R/H/S/Esc), clear color palette, dark mode default. |
| **Polish** | Inverse-guaranteed solvability, visible 4-move budget, hint system, replayable, devtools-ready. |
| **Clear identity** | Calm + grid + harmony is its own thing. Not a default template. |

**Key technical properties (all verified by the engine test suite, 12/12 passing):**

- Deterministic per date (FNV + mulberry32).
- Every board **provably solvable within 4 moves** by construction (the board is a 4-move scramble of a solved "staircase" base; the reverse is the canonical solution).
- A second independent IDDFS solver (`searchSolution`) also confirms solvability for any day we ship.
- Same byte-for-byte board across loads and across browsers.

## Running it

```bash
npm install
npm run dev          # http://localhost:5173/
npm test             # engine test suite (plain Node, no deps)
npm run build        # production build to dist/
```

The build is a tiny, fast, **canvas-free** React 19 + TypeScript SPA (~73 KB gzipped).

### Devvit packaging (the hackathon req)

The app is a standard SPA. To ship it on developers.reddit.com as a **private** Devvit **member-only** app for game-of-the-day judging:

- **Easiest path (most reliable for a static SPA):** upload the `dist/` folder to GitHub Pages or Cloudflare Pages, then create a **Devvit "custom" app** that wraps the page in an `iframe` (or host the SPA host directly on the subreddit as a panel).
- **Or** host the `dist/` output on a small free static host (Netlify Drop, Cloudflare Pages, GitHub Pages) and point the Devvit member app at that URL.

The hackathon explicitly wants the app left **PRIVATE** during judging. Set the app to **private** in the Devvit panel, and **do not publish it**. Judges have a separate way to access private apps for review.

## Submission checklist (devpost.com)

When you have a Devvit account (and have created the app on developers.reddit.com):

1. [ ] **Create the app in Devvit**
   - developers.reddit.com → create a new app → choose your subreddit (or create one e.g. `r/ResonanceGridDaily`).
   - Add the member-only panel / game.
   - Set the app to **PRIVATE** (do **not** publish during judging).
2. [ ] **Copy the app listing URL**
   - This is something like `developers.reddit.com/widget/...` or `reddit.com/r/YourSub/your-app` — **this is the "app listing URL" the hackathon asks for.**
3. [ ] **Create a public demo post**
   - Post on the subreddit you chose (or your own post-only sub).
   - Include: a 5-sec screen recording (or GIF) of someone solving the grid, a short description, and the widget embedding the live app (if the sub allows widgets) or a clear screenshot of the app listing page.
   - Post can be public even while the **app** stays private — judges will use the app listing URL to inspect the private app directly.
4. [ ] **Submit on Devpost**
   - Devpost project page for the hackathon.
   - Fields to fill: **app listing URL**, **demo post link**, one-paragraph pitch, short essay if requested.
   - Mention **explicitly** that the app is private, by design, per the hackathon rules.
5. [ ] **Take the Devvit feedback survey** (linked from the hackathon page) — needed for eligibility for the extra $200 Feedback prize pool.

## Project layout

```
resonance-grid/
├── index.html
├── public/icon.svg
├── src/
│   ├── main.tsx           # entry
│   ├── App.tsx            # UI
│   ├── index.css          # theme
│   └── engine/
│       ├── types.ts       # frozen contract (BOARD_SIZE, COLORS, MOVE_BUDGET, …)
│       ├── rand.ts        # deterministic seed (mulberry32 + FNV-of-date)
│       ├── board.ts       # 6×6 board primitives
│       ├── move.ts        # gravity / shift / recolor + legality
│       ├── rules.ts       # isSolved, score, hints
│       ├── solve.ts       # IDDFS solver (independent solvability check)
│       ├── seed.ts        # constructive daily-board generator + canonicalSolve
│       ├── index.ts       # barrel
│       └── engine.test.ts # 12-check plain-Node test suite
└── ...
```

## Notes on the deterministic seed

- `stringToSeed('resonance::' + dateISO)` → 32-bit seed.
- `newRng(seed)` is mulberry32.
- Same date → same board, always.
- The algorithm **never changes without a versioned migration** because changing the seed algorithm would silently invalidate the daily puzzle for everyone who already solved it. Keep the seed stable.

## What's next

- [ ] User creates Devvit account + subreddit, uploads app as **private**.
- [ ] User records a 10s demo (solve the grid in 2-4 moves; show the end-card).
- [ ] User submits on Devpost with the app listing URL + demo post link.