# Next Plate v6, hosted (context engine, Phase 1)

Architecture: `docs/ARCHITECTURE-v6.md`. Parameters and their sources: `docs/RESEARCH-parameters.md`, `src/v6/params.js`.

## What is live right now
The Railway function runs the code of `src/v5/server.ts` and serves `hosted/v6/index.min.html` (the v6 screens and the v6 engine) from the commit in `PAGE_REF`.
The "Live now" row of `handoff-next-plate.md` names that commit.

## To put the v6 screens live (only on the owner's word "Deploy.")
1. Railway, service next-plate, Variables: set `PAGE_PATH=hosted/v6/index.min.html` and `PAGE_REF=<commit>`. No code change.
2. Check `GET /health`, then `node eval/v6/run.js https://<app> <code> live`.
Rollback: set `PAGE_REF` back to `a08157b5392d47d19d37a0029df7b5d71a6c5b87` (the page live before the learning of 27 Dec), keep `PAGE_PATH`, change `PAGE_SHA256` to that page's own (or empty it) if it is set, then check byte for byte with `test/deploy/verify-live.sh`.
That commit carries its own pages, so the old screens and the old core return together. Do not roll back by removing `PAGE_PATH`
at a newer `PAGE_REF`: from 14 Nov the v5 page there carries the new core under the old v5 screens, and its day-type pill and Builder
do not work (Critic round 36).

## Build
`ESBUILD=<path to node_modules/esbuild> node build5.js && ESBUILD=... node build6.js`
build6 writes `hosted/v6/index.html`, `hosted/v6/index.min.html`, and refreshes `hosted/v5/index.min.html` with the newest core.

## Calls and speed (measured on gemini-3.8-flash, THINKING=low, 2026-11-12)
| Call | What | Typical time | Counts as |
|---|---|---|---|
| `/api/meals` with `ctx.lite` | 3 plates planned around the day | 10 to 16 s | 1 ask |
| `/api/tune` | swaps and one-tap changes for the plate on screen (background) | 7 to 10 s | 0.25 |
| `/api/log` | "I had something else": typed meal to estimate | 3 to 7 s | 0.25 |
| `/api/rescue` | a dish as served, plus moves | 4 to 8 s | 1 ask |
| `/api/menu` | removed (owner, 17 Nov): menu reading is off; "menu" is not in `KINDS`, so the server answers 404 and `plan()` refuses it. The code (`docs/FEATURE-menu.md`) is dormant | — | — |
`/api/meals` without `lite` (the v5 screens) returns everything in one reply and takes about 27 s.

## Checks
- `eval/v5/run.js`: 26 scenarios on the v5 path (diet, leave-outs, diabetes, BP, referrals, rescue).
- `eval/v6/run.js`: 18 context scenarios (hooks offered and cited, targets met, variety, diabetes grain and medicine, logging).
- `eval/v6/menu-checks.js`: unit checks for Read the menu (dormant since 17 Nov: menu reading removed, the engine refuses the kind).
- `eval/v6/run-menu.js` with `eval/v6/scenarios-menu.json`: menus for the live-engine check (dormant since 17 Nov: the server answers /api/menu with 404).
- `test/v6/shots-menu.js`: phone screenshots of Read the menu (dormant since 17 Nov: the page has no menu entry).
- `test/v6/shots.js`: phone screenshots; with `LIVE=<url> CODE=<code>` every call goes to the live engine, so the screens show live output.
- `EVAL_CODE` (Railway variable) lets the checks run without touching client limits. Set it for a run, clear it after.
