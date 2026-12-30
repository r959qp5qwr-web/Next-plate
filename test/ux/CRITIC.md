VERDICT: PASS
BUILD: b8059582fe6f560da1a9972c32371cbbc2f59e55c7f7e2e522d664e945a0e4b3

Critic round 62 on HEAD f680623 (branch claude/quirky-cerf-36q4gr). Part A, app and notes: PASS, with two small corrections to the notes. Part B, promo film r7, now 52 s: PASS as a cut without the voice. No must-fix finding.

## Part A, the app and the notes: PASS
- 8ce90cf to f680623 changes only files in docs/promo/film-r7/ and this file. No page, source, shipped film or check changed.
- Words check: no banned words outside the 68 listed exceptions.
Cosmetic, in the notes:
n1. docs/promo/film-r7/README.md, "The lunch at 0:15 and 0:27": it says the 180 g and 140 g lines "belong to another lunch than the 612 one". They do come from another ask, but that lunch is also 612 kcal (learned.json), so the sentence misleads. The line left off also read "Protein foods 370 g", which is not named.
  The list of what was left off also misses the pages at 0:08 and 0:30, where all but the masthead is covered. Correction: "the page's weight lines (370 g, 180 g and 140 g), from the ask of 30 December, whose grams differ from the typed lunch of 27 December", and one line on the two covered pages.
n2. handoff-next-plate-promo.md, line 5, still says r7 is 50 s. Correction: 52 s.

## Part B, promo film r7 (docs/promo/film-r7/out/PROMO_np_r7.mp4): PASS
The owner's list, point by point:
- Clashing grams at 0:16: gone, also from the faded page behind. The gap left on the page looks like normal space.
- "Paneer and curd added for protein": there from about 0:19.2 to 0:21.6, large and clear. True to the app: both foods are on its plate and its own reason is "protein to catch up".
- Day names at 0:15: Monday, then Wednesday, over the home's plate, then Friday over the app. This makes "two days" clear with the sound off. All three days fit the seven-day rule in usual.js.
- Friday at 0:27: only the dish name, up for about 3 s.
- End card: the name appears at once at about 0:45.6, all lines are up by 0:46.8 and stay 5 s.
- Small things: no words under the food at 0:08; the crossed-out grams have a clear space; the tap on Count it is darker and easy to see. The whooshes are set to less than half their level in sound.py; not judged by ear.

Cosmetic:
f1. 0:37.1 to 0:38.6: 612 kcal still shows unlabelled for about a second and a half after the pooris are counted (carried from round 61). Correction, if wanted: a small "Before".
f2. 0:14.75, 0:17.75 and 0:21.75: words overlap what is behind them for a few frames as cards change; at 0:14.75 the fading "150 g Rice" lies over the rising food. Evidence: check62/b.png. Correction: start the food a little later, and dim the page before the card arrives.

Checked and good:
- Kcal and gram figures are the same as in round 61, and match figures.json. Lunch at 0:15 matches learned.json.
- One frame of every scene in the large and small copy: no new fault, nothing cut off.
- Both files 52.0 s, yuv420p, limited range, bt709. Sound -16.1 LUFS on both, peaks -2.0 and -2.5 dBTP.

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
- Gemini's review itself. The owner's approval of the list is taken from the task and the README.
- The owner's voice, not recorded yet: timing against the scenes must be judged again.
