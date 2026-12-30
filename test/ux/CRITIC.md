VERDICT: PASS
BUILD: a2bef8abddfe46a5e51fac702eef342a19865a0189cf7c08c517c8cc69b8b5b1

Critic round 59 on HEAD 4fe592b (branch claude/quirky-cerf-36q4gr). Part A: notes. Part B: the promo film r6, not yet sent to clients, with its own result.

## Part A, the app and the notes: PASS
- Same fingerprint before and after. f8a857c to 4fe592b changes only docs/promo/, handoff-next-plate-promo.md and this file. No page, source, shipped film or check changed, so nothing a client sees in the app did.
- Words check: exit 0, 68 listed exceptions.
- handoff-next-plate-promo.md line 5: true. It names r6 and its folder, which exists, and now lists sections 7 and 8, which closes n3 of round 58.
- docs/promo/film-r5/README.md status line: true.
- docs/promo/film-r6/README.md: true where it could be checked. The figures match figures.json; the sound reads the act starts from src/copy.ts; render.js uses the clip by name if it is there; the slot runs 0:03.0 to 0:09.4, then a 0.3 s fade; 80 g against 150 g is 81% of the width.
  The widths of the two end pictures (93% and 54%) agree with a look by eye, not a measurement. That the clip has not reached the shared folder was not checked.

## Findings of round 54, still open (all cosmetic, in the app, which has not changed)
c1. Typed list with diabetes, after a grain swap: the line still says "so the plate has steamed rice" when the person has swapped it for jowar roti. The food and grams are right. Correction: name the grain on the plate now, or hide the line while a
  grain swap is on.
c2. Plate choice when the AI renames a typed dish: the renamed dish counts as an extra, and extras are ranked before missing dishes, so "chicken curry, rice, curd" can show a plate without the chicken. Should be rare. Correction: rank by extras plus
  missing dishes together.
c3. Typed grains the page does not know: choru, kali, sangati, anna, chitranna, puliyodarai, pakhala, seeraga samba and some others. The diabetes line then reads as if they had not typed rice. Correction: add these words to DISHSAME and read the list
  through it.
c4. A few made-up names are still read as cooking fat: "Mutton ghee", "Podi oil", "Rajma tadka", "Kadhi tadka", "Paneer butter". None is among the 2545 recorded food names. It only affects ranking and the usual list.
c5. Carried, left by choice: a typed dish missing from the plate is not mentioned, and "New plates" drops the list (round 52, c6 and c7).
c6 of round 56 was closed in round 57.

## Part B, promo film r6 (docs/promo/film-r6/out/PROMO_np_r6.mp4)
RESULT: PASS as a cut with stand-in vapour in Act 1. No must-fix finding. Four cosmetic ones:
f1. 0:26 to 0:29, the plate below and right of the rice: the shadow of the large mound stays on the plate as a faint grey patch outside the clay line, after the mound has shrunk; the shade between rice and beans also turns slightly purple.
  Evidence: check59/rice_end.png, check59/shade.png. Correction: in plates.py rice(), widen the patched area (z) down and right to take in the old shadow, and match its colour to the plate.
f2. 0:17.1, the potato bowl: at its nearest it stops about 5 px short of the outer line, so the touch is a near miss when paused. Clink, ripple and turn-back are on time. Evidence: check59/touch.png. Correction: in Table.tsx, near = R + 126 (now R + 131).
f3. 0:24.1 to 0:24.25, the morning switch: for about four frames the pill has left the idli words while they are still cream on cream, and lies under dark poori words. Evidence: check59/flip.png. Correction: colour the words by what lies under them (clip a cream copy to the pill).
f4. 0:28, right edge of the small mound: one dark speck, a hole in the cut-out. Evidence: check59/rice_end.png. Correction: fill holes in the mask (al) before it is softened.

Checked and good:
- 1080x1920, 30 frames a second, 38.0 s. No gram sticker and no app tab before 0:29.2. One headline at a time; the old one is gone before the next appears.
- Text measured on nine areas of seven frames, the rest seen in the frames: all inside x 72 to 1008, y 185 to 1565. Settled contrast 4.7:1 (the reply line, lowest) to 14:1. Smallest text is 46 px, about 15 px on a 360 px phone.
- 0:04 to 0:08: the four bowls dissolve in turn from the top left, no seam or jump. A faint warm stain remains at the right until about 0:07.5. To be judged again when the clip is in.
- 0:25 to 0:28: no jump and no white halo. The swap from loose to packed grains shows for about half a second and is covered by the vapour.
- 612 is gone by 0:24.3; no figure stands beside "5 pooris" until 322 at 0:25.
- App card: 322 kcal, 220 g beans palya, 250 g sambar, 80 g rice. All match figures.json, with a clear space before g.
- Sound: -16.0 LUFS, peak -3.0 dBFS, silent from 0:23.997 to 0:25.003.
For the owner, not a fault: between the two lunches the app also cuts sambar from 420 g to 250 g, but the bowl on the plate looks the same. No sambar figure is shown before the card, so nothing on screen is contradicted.

## Not inspected
- The app's screens, the drill, the surface review, the safety checks, the rules check and the shipped films: not run in this round, since their files have not changed.
- The film by ear, in normal playback, or on a phone in the hand; it was judged from frames and measurements. The small copy and the contact sheet were not opened.
- The owner's Drive folder and clip1_clearing.mp4.
