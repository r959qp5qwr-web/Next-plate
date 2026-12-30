VERDICT: PASS
BUILD: d26a8ca50c81240325cf3535d4fc56d2cba6fc4f6b7b36cfb8c1d8078db8104b

Critic round 64 on HEAD 7af3cdf (branch claude/quirky-cerf-36q4gr). Promo film r8, 45.5 s, judged as a cut whose new part has no voice yet: PASS. Round 63's must-fix m1 is corrected in both files. This pass does not cover the film once a voice is added.

## Must fix
None.

## m1, checked again
- 0:28.2 to 0:28.65 the cross-out is drawn. It is complete by about 0:28.7 and stays still and sharp until about 0:29.35, so about 0.65 s instead of 0.15 s.
- The dish name stays dark and readable under the lines (fade 0.25, was 0.5).
- The card drops away by about 0:29.75, and only then does the new plate lift. The plate holds from about 0:30.4 to 0:31.4.
- Evidence: scratchpad check64/PROMO_np_r8-seq.png (10 frames a second), PROMO_np_r8_small-close.png, fine.png (15 frames a second).

## Cosmetic
c1 (round 63) is gone: the two cards no longer overlap.
c2. 0:27.2, 0:29.1 and 0:32.1: two pages show through each other for a few frames. At 0:29.1 it is very faint, behind the still card. It is the approved film's own page change.
c3. 0:23.8 to 0:27.2: nothing in the picture shows the rajma at lunch; the line carries it alone. Left on purpose.
c4. Lauki chana dal is on screen for a good part of the new section, first as the plate offered and then as the dish passed over. Left on purpose.
c5. 0:29.55 to 0:29.75: the crossed-out card falls across the new plate and briefly covers its title. About 0.2 s, in motion, and the same card move as elsewhere. No change needed.

## Checked and good
- The only change under docs/promo since 79adc20 is four lines of film.js: this timing and the fade.
- Both files decode with no errors, 45.5 s: 1080 x 1920 at 60 frames a second, and 720 x 1280 at 30. The small copy is complete and shows the same picture as the large one (similarity 0.994 over the whole film).
- Sound in both: -16.1 and -16.2 LUFS, peaks -3.3 and -3.2 dBFS, no gap of 0.7 s or more before the closing fade at 0:44.6.
- One frame every 3 s through the small copy: every other scene is as in round 63, and it ends on NEXT PLATE / Made for you.

Not inspected: app screens, and drill, review, rules, words and films checks (nothing they cover has changed since round 63); sound by ear; the new part with a voice; a phone in the hand; the live app.
