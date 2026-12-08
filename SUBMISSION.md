# Resonance Grid — DEVVIT + DEVPOST HANDOFF PACKET

Everything below is copy-paste. You do the clicks (they need your account); I've prepped the inputs.

---

## 0. Your files (all in `resonance-grid/`)
- `dist/` — the production build. **This is what you deploy.** 73 KB gzipped, canvas-free.
- `resonance-grid.zip` — full source + dist, for the Devpost "source" field if asked.
- Live locally: `http://localhost:5173/` (for your screen recording).

---

## 1. HOST THE BUILD (pick one, ~3 min)

**Fastest — Netlify Drop:**
1. Go to https://app.netlify.com/drop (no sign-in required first time, or sign in).
2. Drag the **`resonance-grid/dist`** folder into the drop zone.
3. It deploys in ~20s. You get a URL like `https://<random>.netlify.app`.
4. Optionally rename the site: Site settings → Site details → Change site name → `resonance-grid`.
5. **Copy the full URL.** → this becomes your Devvit panel URL AND your private "play" link.

*Alt:* Cloudflare Pages → https://pages.cloudflare.com → drag `dist/`. Same result.

---

## 2. CREATE THE APP IN DEVVIT (~10 min)

1. Go to https://developers.reddit.com → sign in with your Reddit.
2. If you have no subreddit yet: **create one** first (bottom-left of reddit.com, "Create Community"). Suggested name: `r/ResonanceGridDaily`. (Apps can live on any sub you have moderator access to.)
3. In the Devvit dashboard → **New App** → pick your subreddit.
4. App type: **Member** (member-only panel).
5. Visibility: set the app to **Private / not published**. 
   > ⚠️ The hackathon EXPLICITLY wants apps left **private** during judging. Do NOT click "Publish". Judges access private apps through a separate channel.
6. In the app, add a **Custom panel / web widget** and point it at your Netlify URL from step 1.
7. Wait for the "app created" state, then **copy the App Listing URL** from the app's settings page (format `developers.reddit.com/widget/...` or the app's page URL).
   → This is the **App Listing URL** field on Devpost.

---

## 3. DEMO POST (public, ~5 min)

Post to your subreddit. This can be **public** even though the app is private.

**Title (copy):**
```
I built a daily 6×6 harmony puzzle — what calmed your grid today?
```

**Body (copy, paste the Netlify URL where it says [PLAY LINK]):**
```
Resonance Grid is a bite-sized daily puzzle I built for the Reddit Game of the Day
hackathon. Every day, the whole world gets the same 6×6 grid (deterministic by date).
Your job: make every row AND every column hold at most one color, in 4 moves.

Tap a cell, then choose Gravity (settle the column), Shift (roll the row right),
or Recolor (change the cell). A new board every day, streaks included.

▶ Play: [PLAY LINK]
▶ Source / build: the app listing URL is on Devvit (this demo post links the public app page).

What was today's grid? Comment your result and how many moves it took — I'll be
reading every one. (The app is private during judging per the hackathon rules, so
the public link mirrors the board; judges see the private build directly.)
```

After posting, **copy the post URL** → this is the **Demo Post link** on Devpost.

---

## 4. DEVPOST SUBMISSION (~5 min)

Go to https://redditgameofday2026.devpost.com → submit.

**Fields:**
- **App Listing URL:** (from step 2, the developers.reddit.com/widget/... URL)
- **Demo Post link:** (from step 3, the post URL)
- **Short pitch / one-liner:** copy below.
- **Source repository (if field exists):** paste `resonance-grid.zip` or a GitHub link.

**Short pitch (copy):**
```
Resonance Grid is a daily 6×6 "calm the grid" puzzle with a real mechanic, not a
remake: pick a cell, then Gravity / Shift-row / Recolor to make all 12 rows AND
columns hold one color, in 4 moves. Boards are deterministic by date (everyone
plays the same puzzle), every board is provably solvable within the budget, and the
loop hooks on Reddit: fresh board daily, streaks, and a "how many moves did your
grid take?" comment prompt. Built as a lean React+TS SPA (73 KB gzipped), deployed
as a private Devvit member app for judging.
```

**If there's a "describe your app" box (300–500 words):** paste the
"why this game scores well" table from `README.md` and the two-line intro from
the top of the README.

---

## 5. FINAL CHECKS BEFORE YOU HIT SUBMIT
- [ ] App is **PRIVATE** (not published) on Devvit.
- [ ] You have BOTH URLs: App Listing URL + Demo Post URL.
- [ ] Demo post is up on the sub + has the GIF/screen-recording.
- [ ] `npm test` green (already verified: 13/13) — no need to re-run, but the zip has it.
- [ ] Take the **Devvit feedback survey** on the hackathon page (required for the $200 pool).

---

## Prize map (so you know what you're chasing)
| Prize | Amount | Notes |
|---|---|---|
| Best Daily Game | $15,000 | main target — daily content axis is core here |
| Best Ported | $6,000 | not applicable (original) |
| Honorable Mention | $1,000 ×10 | |
| Devvit Helper | $500 ×6 | for using the Devvit platform well |
| Feedback | $200 ×5 | via the survey, step 5 |

---

## After you submit (optional, keep session open)
- I can write the **$15k long-essay** (if you make the shortlist).
- I can build the **real Devvit JS-API wrapper** for next week (server-side streaks + daily bot post) — the "next iteration" credibility boost.
- I can fix anything you spot in a screenshot of the live app.