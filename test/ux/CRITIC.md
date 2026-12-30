VERDICT: PASS
BUILD: d9b4b6468e4640ba34ac866ae0d878d971085a329291007c3939ae23ccd2b423

Critic round 61 on HEAD 8ce90cf (branch claude/quirky-cerf-36q4gr). Part A, app and notes: PASS. Part B, promo film r7, rendered again: PASS as a cut without the voice.

## Part A, the app and the notes: PASS
- 23da0ca to 8ce90cf changes only render.js, src/Film.tsx and src/copy.ts in docs/promo/film-r7/. No page, source, shipped film, check or note changed.
- Words check: no banned words outside the 68 listed exceptions.

## Part B, promo film r7 (docs/promo/film-r7/out/PROMO_np_r7.mp4): PASS
Round 60, point by point:
- m1, the clay line: fixed. It runs under all of "dishes you have often" and is clear of the line below. Evidence: check61/G.png.
- m2, the send button: fixed, a full circle, centred on the field, also during the tap. Evidence: check61/G.png, AB.png.
- f1, 612 after the pooris: eased, not gone (see f1 below).
- f2, the page behind the breakfast card: fixed, only the masthead is left, no figure.
- f3, the overlap of words at 0:36.1: fixed, card and page fade together and are gone by 0:36.5. Evidence: check61/Q.png.
- f4, colour range: fixed. Both files are yuv420p, limited range, bt709. The paper matches the original film within 4 levels in 255 at three places on the end frame.

Cosmetic, still there:
f1. 0:37.1 to 0:38.6: 612 kcal still shows unlabelled for about a second and a half after the pooris are counted, before it leaves and 322 arrives; the three rows also still come in one after the other, about 0.4 s in all, not at once.
  The struck-out 612 beside 322 then makes it clear, and the spoken line will too. Evidence: check61/P.png. Correction, if wanted: a small "Before" by the first figure.
f2. 0:18.1 and 0:21.8, and 0:30.3: as the lunch card arrives or leaves, its words overlap the page behind for a few frames. Evidence: check61/AB.png, P.png. Correction: dim the page before the card arrives, and fade both together as in the poori step.

Checked and good:
- One frame of every other scene, large and small copy: same content, no new fault. All kcal and gram figures shown are unchanged from round 60.
- The turn at 0:39.1: figures leave, then 322, 250, 220 and 80 arrive; the pair of headlines then stays over 5 s. The rice shrinks after it, with no jump at four frames a second.
- 50.0 s. Large file: -16.2 or -16.3 LUFS, small copy the same to 0.1; peaks -2.6 and -1.7 dBTP. The sound file was made again after the turn moved, and its script takes the time from copy.ts.

## Findings of round 54, still open (all cosmetic, in the app, which has not changed)
c1. Typed list with diabetes, after a grain swap: the line still says "so the plate has steamed rice" when the person has swapped it for jowar roti. The food and grams are right. Correction: name the grain on the plate now, or hide the line while a
  grain swap is on.
c2. Plate choice when the AI renames a typed dish: the renamed dish counts as an extra, and extras are ranked before missing dishes, so "chicken curry, rice, curd" can show a plate without the chicken. Should be rare. Correction: rank by extras plus
  missing dishes together.
c3. Typed grains the page does not know: choru, kali, sangati, anna, chitranna, puliyodarai, pakhala, seeraga samba and some others. The diabetes line then reads as if they had not typed rice. Correction: add these words to DISHSAME and read the list
  through it.
c4. A few made-up names are still read as cooking fat: "Mutton ghee", "Podi oil", "Rajma tadka", "Kadhi tadka", "Paneer butter". None is among the 2545 recorded food names. It only affects ranking and the usual list.
c5. Carried, left by choice: a typed dish missing from the plate is not mentioned, and "New plates" drops the list (round 52, c6 and c7).

## Not inspected
- The app's screens, the drill, the surface review, the safety, rules and shipped film checks: not run, since their files have not changed.
- The film by ear, in normal playback, or on a phone in the hand; judged from frames and measurements.
- The owner's voice, not recorded yet: timing against the scenes must be judged again.
