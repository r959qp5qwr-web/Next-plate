VERDICT: PASS
BUILD: 34769412bad7eb72a5ce256a596c5f911ee303873cb74b25b5c988cf0436e00c

Critic round 58 on HEAD f8a857c (branch claude/quirky-cerf-36q4gr). Notes only: the correction of n1 and n2 of round 57.
- Same fingerprint before and after. Only test/ux/CRITIC.md is changed; nothing committed.
- fe6622c to f8a857c changes two notes and nothing else: four lines of handoff-next-plate-promo.md and one line of docs/promo/film-r5/README.md. The app is the one passed in round 54; since round 56 no page, source, shipped film or check has changed.
- No screen was drawn again and no check was run except the words check: exit 0, no banned word outside the 68 listed exceptions.

## Findings of round 57
n1 (must fix): closed. All four changed lines of handoff-next-plate-promo.md were read.
  - Line 5 now says the owner locked a new direction, and names the r5 brief, docs/promo/film-r5/ and the branch claude/quirky-cerf-36q4gr. Both paths exist, and it agrees with BRIEF.md, CONCEPTS.md, SCRIPT.md and the brief.
  - The Branch row and section 13 name the same branch. It is pushed at f8a857c, it holds docs/promo/film-r5/, and it contains 7ca0fa3, the end of the older branch, so "it holds everything on the older" one is true.
  - The Drive line of section 13 now asks for REVIEW_PROMO_np_r5.md, the file name the r5 brief asks Gemini for, and for the three pictures, which build.sh also places in the owner's Drive.
n2 (cosmetic): closed. The README now says the lines, the figures and the start of each act are in src/copy.ts, and that the sound reads the act starts from it. Both are true.

## New, cosmetic, in a note only
n3. handoff-next-plate-promo.md, sections 7 and 8, are not in line 5's list of out-of-date sections, and three sentences there are old. I should have named them in round 57. Line 169: "No plate has been made on the live app since the release" (two were,
  on 27 Dec: docs/promo/film-r5/figures.json). Line 125: "look of the food is open again". Line 208: "Make clip 2 first", under a heading that already says the plan is not approved. Not a must-fix: line 5 now sends the reader to the r5 brief first, which has the
  live figures and the clips, so nobody is led to a wrong step. Correction, when the note is next touched: in line 5, "Sections 6, 7, 8, 10, 11 and 12".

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

## Promo film preview (work in progress, not shipped): result of round 57, carried over
RESULT: PASS as a preview. Not looked at again: film.mp4 (md5 2726be19...) and its source are the same as in round 57. This says nothing about the finished film, which still needs its three clips.
- The two must-fix findings of the earlier look are closed: the Energy figure on the app card (0:29.2 to 0:34), and the idli figures under "5 pooris" (gone by 0:24.35; no figure until 0:25).
- p1, advice: 0:20.4 to 0:24 is still the tightest scene. When the clips are cut, give it half a second more from the end card.
- p2, with the owner already: the Act 1 line and the passed-over line.

## Not inspected
- The app's screens, the drill, the surface review, the safety checks, the rules check and the shipped films: not run or watched in this round, since their files have not changed. The Stop hook runs its own.
- The rest of handoff-next-plate-promo.md was searched for statements about the direction, the branch and the clips, not read line by line.
- The owner's Drive folder, Gemini's reply, and whether any video credits were spent.
- The film by ear and in motion. A phone in the hand and a viewer over 50.
