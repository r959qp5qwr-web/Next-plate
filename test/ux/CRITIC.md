VERDICT: FAIL
BUILD: fd528d4f0038926e2c3da0e2b9912850a9970247db5ded98de4713b3bc913b09

Critic round 46 on HEAD 73d0eb8 (app code a7e0c3f, branch claude/tender-hypatia-rtr0nw). UX verdict only; the safety audit of the same
fingerprint is the auditor's, and I did not re-judge the typed net.
- Fingerprint fd528d4f...13b09 before measuring, after measuring and after writing this file. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: e1908a8..HEAD for src/v6/app.js, src/v6/legible.css, test/ux/, test/words/, docs/ux/. No path under demo/, docs/film/, src/v5/ or
  .claude/ changed. A rebuild in a scratch copy gives the three committed pages byte for byte.
- Round 45's F1 is fixed. The verdict is FAIL on three MINOR findings: F1, after a logged meal the toast hides the next buttons on small phones,
  and a tap on it can undo the log; F2, the urgent line, the referral and the one-tap question are not spoken on Plate and Rescue; F3, the
  screen review exits 1 at 320 px because one check misreads this browser (the screen itself is right). All three need small changes.
- F1, and F2 for the urgent and referral cards, are older than this round. Earlier rounds, mine included, missed them. The question is new.

## Findings, most serious first

F1 MINOR. Plate, right after "I'll have this", "I had this, for lunch" (Rescue) or "Yes, count it" (typed log). Light and dark.
- What is wrong: the black "Counted for lunch. Your next meals adjust to it." lies over "Reopen lunch" and "Plan dinner" / "Plan snack" for
  2.8 s. It lets taps through (legible.css:259, pointer-events:none), so a tap on the message presses the button hidden under it.
- Measured, px of each 48 px button under the toast:
  - 320x568: 46 after a Rescue order, 42 after "I'll have this" on tablets, 46 after a typed log (toast 350-418, buttons 372-420), 15 on the
    sample plate with no tablets.
  - 360x740 at 130 % text: "Reopen lunch" 41, "Plan dinner" 32 of the 42 in view. 360x780 at 130 %: "Plan dinner" 48 of 48. 360x640: 26.
  - 360x740 and 375x667 at 100 %: 0 to 1 with a two-line dish name; a five-line name (plate-swapped-logged) puts part of both buttons under it.
- Measured, a tap on the left quarter of the message at 320x568 (tablets; Rescue order) and anywhere tried on it at 360x740 with 130 % text:
  lunch is no longer logged, and the message changes to "Lunch reopened." At 320x568 a tap on its right side opens the next meal instead.
- Why it matters here: many people tap a message to make it go away. One that says "Counted" then un-counts the meal, mid-meal, one-handed,
  and the rest of the day is planned without it. The two buttons under it are the only next steps on that card.
- Criteria: A3 (text and controls never overlap), B5 (what can be tapped is visible). The measured run cannot see it: the overlap check leaves
  the toast out and toast-covers reads only warnings, referrals and hold cards (test/ux/review.js:1042).
- Evidence: plate-logged-1 and toast-1 (360 at 130 %), plate-day-done-1 (320 dark), plate-swapped-logged-1 (375 dark); probe shots
  have-ok-320x568-light, rescue-ok-320x568-dark, have-ok-360x780big-light.
- Smallest correction: add the two buttons (#slot-change, #slot-next) and the question cards (#unwell-card, #unwell-card-r) to the list in
  toastHits() (src/v6/app.js:1093), so the toast goes to the top as it already does for a warning. Add the same to toast-covers. The
  question card is there because at 320x568 a "Lunch reopened." toast lay over its Yes and No (toast 372-418, buttons 353-401); only a very
  fast typist would meet that.

F2 MINOR. Plate and Rescue, every width: the urgent card, the referral card and the one-tap question are silent to a screen reader.
- What is wrong: when the card comes, nothing is written to the spoken line (#said), no part of the card is a live region, and focus falls from
  the box to the page body. Measured for "seene mein dard ho raha hai", "शुगर 45 है", "my sugar is low, what can I eat", and after "Yes".
- The app does speak smaller things in the same place: "Couldn't reach Next Plate just now. Check your signal." and the insulin hold line. The log
  sheet speaks the urgent line and moves focus to it, and moves focus to the question.
- Why it matters here: a client with weak sight who uses TalkBack or VoiceOver types a chest pain and hears nothing. This is the one card in the
  app that must reach them.
- Criteria: WCAG 4.1.3 Status messages and 2.4.3 (A11Y-20 and A11Y-18 in docs/ux/SOURCE-consistency-and-a11y-skills.md), B6.
- Evidence: src/v6/app.js:437 (Plate speaks UI.err only) and :1022 (Rescue speaks UI.rerr only), against :1148 (the log speaks it).
- Smallest correction: at those two lines, on a referral write the card's own sentences to #said (urgent line first), and on the question
  write "Are you feeling unwell right now?". No new wording.

F3 MINOR (the check, not the screen). `node test/ux/review.js` at 320 exits 1, so the review gate is red on this machine.
- What it says: placeholder-clipped, 8 times, #body-cm "cm or ft", "needs 53px, has 43px" (setup-3-body, setup-3-body-partial,
  plate-no-body-add, sheet-done-held-focus, light and dark). Same on hosted/v6/index.min.html, and again when run alone.
- What I measured: the hint fits. Its ink runs from 12.5 to 65.5 px in a 90 px field; a longer hint is cut at 78.5 px. In this browser
  (Chromium 158) clientWidth of an input already leaves the padding out (a plain 91 px input with 12 px padding reads 65), and
  test/ux/review.js:1098 takes the padding off a second time.
- Why it counts: my rule is that any measured violation is a FAIL, and a check that is wrong at 320 px would hide the day it is right.
- Smallest correction: in review.js:1098 work the room out from the field's own box (its width less padding and border). Do not add an exception
  to allow.json and do not shorten the hint.

## Cosmetic

- c1. Plate, 320x568, "Skipped it" on tablets. With the write failing, the not-saved line at the top (owner, 30 Nov) leaves two lines of the
  low-sugar warning above the ask box (note from 370, ask box at 442); with the write stored, six lines show, up to "shaky, sweaty or dizzy, have".
  "have something sweet now" needs a swipe in both. The card spends 53 px on "Lunch" and a gap above "Skipped lunch", which already names
  the meal. B1. Correction: no "Lunch" label on the skipped card.
- c2. Plate, stored answers that cannot be read (plate-read-fail). The client only tapped "Dinner", yet the top line says "Not saved. This phone
  could not store that change." above the card "This phone could not read your saved answers just now, so nothing was sent." There was no change
  to save. At 320x568 "Try again" (455-503) is wholly under the ask box. B6. Correction: leave the top line out when nothing was changed.
- c3. Plate, the insulin hold card at 320x568: the ask box cuts the label of "Add it in My food" in half (button 421-469, ask box at 442). B6. On
  Rescue at 320 the button shows whole.
- c4. Log sheet, the one-tap question sent with the keyboard's Enter: a heavy black box is drawn round "Are you feeling unwell right now?" and touches
  its letters, so it reads as a field to fill in. After a finger tap on "Count it" there is no box. B5. Correction: no outline on that heading;
  Yes and No keep theirs.
- c5. Plate, the last meal of a finished day (plate-day-done): "Counted for dinner. Your next meals adjust to it." No meal is left. B7. Any new
  wording is the owner's.

## Round 45, each point, from my own measurement
- F1 (the toast over the skipped-meal warning and the kidney referral): resolved. "Skipped it" on tablets, write failing and write stored, at
  320x568, 360x780, 360x780 at 130 %, 375x667 and 390x844, light and dark: no toast at any of six moments in 3.2 s; the top line shows
  only when the write failed. End of set-up not stored: the line, no toast. An earlier toast still showing goes to the top of the screen, clear of
  the warning and of the urgent card ("Counted for lunch", then "Skipped it"; "Dinner reopened", then "sugar 45 hai").
- c1 (two tabs, "Your day has moved on"): the owner's "Leave as is", 30 Nov. Not graded; not run again.
- c2 ("Not saved" after a skip that was stored): resolved. The state plate-skip-first-write-fails holds at every width in my runs.
- Q1 and Q2: both answered by the owner on 30 Nov ("Leave as is", "Keep the approved line").

## Owner questions (not graded)
- Q1. I would answer this one before clients see the build. The self-harm words of 23 Dec bring the same card as a chest pain. A client who types
  "jeena nahi chahti" reads their own words, then "If you feel unwell now, contact your doctor or emergency care.", then "Your coach and doctor
  should plan this with you." Under those words "plan this" can be read in a terrible way, and "Back to my plates" follows. Should
  the second sentence be left out for these words, or replaced with one you choose?
- Q2. For a typed low reading ("शुगर 45 है", "sugar 55 hai chakkar aa raha hai") the card says to contact a doctor if unwell, and nothing about
  eating something sweet now. The skipped-meal card already says it ("have something sweet now, such as a glass of juice or 3 teaspoons of sugar
  in water, and call your doctor"). Should the low-reading card say it too? This one is for a clinician as well.
- Q3. "my father sugar is low, what can he eat", "mummy ki sugar low hai kya khilaun" and "पापा की शुगर कम है क्या खिलाऊँ" bring "Are you feeling
  unwell right now?". The honest answer is No, and No brings a plate from the client's own set-up. Should the question also cover the person
  they ask about?

## Measured (run by me)
- Screen review, one width per run, 184 states, 552 checks each (light, dark, 360 px at 130 %), every state reached, no page error:
  360, 375, 390, 393, 412 and 430 exit 0, no violations; 320 exit 1 with F3 only, on index.html and on the served index.min.html.
- Drill: exit 0, every planted fault caught. Rules: exit 0 on the three pages. Words: exit 0, 43 listed exceptions, run again with this file in
  place. Films: exit 0, four films from 0 s, -16.7, -16.7, -16.7 and -16.8 dB.
- test/ux/allow.json is empty. test/words/allow.json has one new entry, a frozen corpus line quoted as typed; the reason holds.
- My probes, on the served page with the review's mock engine: 11 toast cases at 5 sizes in light and dark; taps on the toast; 11 typed texts on
  Plate, Rescue and the log at 320x568, 8 of them again at 360x780 with 130 % text and at 390x844 dark; spoken line and focus; the hint's ink.

## What holds
- The urgent card is clear: one bold sentence says what to do, the client's words above it. At 320x568 that sentence is whole and above the ask box
  on Plate, Rescue and the log, also under a three-line Hindi text. The question shows whole with Yes and No at 320 px on all three.
- Hindi and Hinglish: all five asked-for texts and a long Hindi one show with joined letters, no empty boxes and no overflow, at 320 and at
  130 %. "dal chawal khaya" plans, logs and rescues as a plain text. On the cards Hindi is slanted like the quotes round it, and still legible.
- Plate, Builder, Rescue, My food and set-up at 320, 360 and 390: edges line up, the plate and its grams lead, buttons and ticks look tappable,
  dark mode keeps the paper. Grams and kcal only, Sugar rise as a band, no supplement, no banned word seen. Kidney and pregnancy are referred
  and not planned. Error states say what happened and offer "Try again" only where it can help.

## Not inspected
- The owner's own phone, and any device: 130 % text is simulated, and Hindi letters here come from this machine's font, not an Android or iPhone one.
- A screen reader by ear (F2 is read from the page: the spoken line, live regions and focus).
- Live Gemini text; the plates seen are the mock's. The on-screen keyboard over the cards.
- "Read the menu": the app has had no such screen since the owner removed it on 17 Nov, so there was nothing to open.
- Films by eye or ear: none changed. The features film still plans a menu shot and is held by its own note.
- The phone turned sideways. All 184 states were measured at every width; I opened a part of them, most by their first screen: about 55 at 320
  (light or dark), 60 at 360 dark or 130 %, 20 at 375 dark, 5 at 390 light in full, 16 at 412 dark, plus my probe shots at 320, 360, 375 and
  390. At 360 light with normal text I opened probe shots only. Screens at 393 and 430 were not opened.
- The review folders were deleted after reading; any screen comes back with `node test/ux/review.js --widths <w> --only <state> --out <dir>`.
