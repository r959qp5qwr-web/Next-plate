# Promo film r5: three tricks on one table, 38 s

**Replaced on 30 Dec 2026 by `../film-r6/`.** Status, 27 Dec 2026: direction locked by the owner. This is the preview, with stand-in movement made from three still pictures. No paid clip has been made. The brief to Gemini is `../HANDOFF_GEMINI_np_promo_r5.md`.

- **Run:** `bash build.sh`. About three minutes on four cores.
- **The lines, the figures and the start of each act:** `src/copy.ts`. The sound reads the act starts from the same file.
- **The table and its movement:** `src/Table.tsx`. **The paper, the words and the app:** `src/Film.tsx`.
- **Three clip slots:** put a clip in `public/` under its name (see `build.sh`) and render again. It fades in over the still, and the stand-in movement for that act switches itself off.
- **Figures:** `figures.json`, from the live app, one ask each. No other figure is shown at any moment, not even in passing.
- **App parts:** `live/`, cut from the app's own screen after the five pooris. The Energy figure is set again in the same letters, because the tile is tilted in the app.

**Credits:** piano notes from the Salamander Grand Piano by Alexander Holm, CC BY 3.0 (package `@audio-samples/piano-mp3-velocity8`). Letters: EB Garamond, OFL. All other sounds are made in `sound.py`. Remotion 4.0.551, free for one person or a small company.
