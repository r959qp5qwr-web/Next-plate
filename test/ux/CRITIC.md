VERDICT: FAIL
BUILD: 27c737746aae35378bd736ef09b5cbe90a646bb09eb9a784612c1cb59e819260

Critic round 45 on e1908a8 (HEAD 18986b4, branch claude/nice-hawking-307ljy; the app code is e1908a8's). UX verdict only. The safety audit of
the same fingerprint (test/safety/AUDIT.md, PASS) is the auditor's; I did not re-judge safety logic. I judged what a client sees.
- Fingerprint 27c7377...9260 before measuring, after all measuring, and after writing this file (manifest.sh does not read CRITIC.md).
  git status at the end: only test/ux/CRITIC.md modified. Nothing committed.
- Diff judged: f6a1c0c (my round 44 FAIL)..e1908a8 for src/v6/app.js, src/v6/legible.css, src/v5/core.js (DAIRYW), docs/ux/UX-CRITERIA.md
  (D14, round 10 to 12), test/ux/review.js (new states), test/ux/manifest.sh, package.json, handoff-next-plate.md (rows of 24, 25, 29 and
  30 Nov). test/ux/allow.json is empty and unchanged; test/words/allow.json and test/ux/criteria.js are unchanged since f6a1c0c.
- Round 44's F1 and c1 to c6 are resolved (below). The verdict is FAIL on one MINOR finding new in round 12 (F1): after a "Skipped it" the
  phone cannot store, a 7-second toast that repeats the line already at the top of the page lies over the skipped-meal low-sugar warning
  on the small phones these clients hold. Two cosmetic findings and two owner questions follow.

## Measured (run by me on this tree)
- Screen review, one width per run, each with its own --out in my scratchpad, page hosted/v6/index.html:
  `node test/ux/review.js --widths <w> --pool 6 --out <scratch>/w<w>`. Exits: 320 exit 0; 390 exit 0; 360 exit 0; 375 exit 0; 393 exit 0;
  412 exit 0; 430 exit 0. Every run: 3 runs (light, dark, 360 px at 130 %), 170 states, 510 checks, "No violations."
  report.json of every run: 510 entries, 0 with err (every state reached, no page error), 0 with violations; the new states
  plate-skip-not-saved, setup-not-saved, sheet-not-saved and rescue-meds-hold-one-ask present. Each --out folder deleted after reading.
- The served page: hosted/v6/index.min.html, 320, --only the four new states and the nine hold states: exit 0, 13 states, 39 checks,
  0 err, 0 violations; folder deleted.
- Drill: `node test/ux/review.js --drill --out <scratch>/drill`: exit 0, "drill (A12): every planted fault was caught"; folder deleted.
- npm run rules: exit 0, "every rule check holds" (all three built pages). npm run words: exit 0, "no banned words outside the 42 listed
  exceptions" (re-run after this file was written: same). npm run films: exit 0; four films, picture from 0 s, no decode errors, no 7 s
  freeze, -16.7 / -16.7 / -16.7 / -16.8 dB. No path under demo/, docs/film/ or .claude/ changed since f6a1c0c, so no film, poster, WhatsApp
  post or gate file changed.
- My own probes (scratch scripts, Playwright, the review's own mock engine and server, hosted/v6/index.min.html, no source touched):
  (t) "Skipped it" on medicines yes with every np6 write failing, at 320x568, 360x740, 375x667, 360x740 with 130 % text and 390x844: the toast rect
  against the warning note, the warning's text lines under it, and elementFromPoint at the centre of "Reopen lunch" and "Plan snack".
  (m5) the auditor's two-tab case in three forms: A's first np6 write fails then later ones succeed ("once"); every A write fails, B's
  succeed ("A only"); every write fails in both tabs ("both"). B saves high BP in My food after A's failed Leave out nuts.
  (l) every np6 write failing: "I'll have this", then "Reopen lunch", then the Builder and Rescue tabs; and a typed log ("Yes, count it"),
  at 320 light, 390 dark and 360 at 130 %; plus the auditor's c2 (only the first write of a skip fails) at 320 and 390.
  (a) log row alignment in the hold card at 320 and 390 light and dark, and in the body card (partial body) at 320.
  (b) the Builder under a stored hold at 320 light and 390 dark.

## Round 44 findings: resolved
- F1 (no plates behind "Back to my plates" under the hold): resolved. referCard (src/v6/app.js:180-181) and the one-ask read line (:757) draw
  no "Back to my plates" while medsHeld(). Seen: meds-hold-one-ask-1/2 (320 light, 390 light), meds-hold-referral-1 (320 light): the
  urgent line and "Your coach and doctor should plan this with you." with no button; the hold card under it carries the next step. The
  review asserts #back absent in both states at every width.
- c1 ("Change the mix" on the one-ask plate): resolved (app.js:695). meds-hold-one-ask-5 at 320: "Next plate (1 of 2)" and the log row, no
  "Change the mix".
- c2 (two primary buttons after a skip under the hold): resolved (app.js:618). meds-hold-skipped-3 at 320: "Reopen lunch" and "Plan snack"
  both plain; "Add it in My food" is the one filled button. The review asserts one visible primary.
- c3 (log row indented in the hold card): resolved (src/v6/legible.css:311). Probe (a): hold card h2 left 37 px, "I had something else" and "Skipped
  it" left 37 px at 320 and 390, light and dark; body card h2 34 px, log links 34 px at 320. At 320 the two links stack; the space under
  "Skipped it" is the 44 px tap height plus the card's 22 px padding.
- c4 (hold heading short of the measure): resolved. Probe (a): h2 37 to 286 px in a 16 to 304 px card at 320 (the full text width).
- c5 (D14 contradicted itself): resolved. docs/ux/UX-CRITERIA.md:715 and :718 now say a My food save with medicines yes or not sure
  switches the hold off and a later save without it brings the card back ("Hold returns").
- c6 ("Build the plate" over the hold card): resolved (app.js:817-818). Probe (b): no heading, "02 · Builder" kicker, the hold card.
- Q1 (meal figure in the one-ask why line): ruled by the owner ("Hide it (Recommended)", 24 Nov) and built; the review asserts no "should
  carry about" under the hold; meds-hold-one-ask-5 at 320 shows the plate's own "About 560 kcal and 38 g" only.

## Findings, most serious first

F1 MINOR. Plate after a "Skipped it" the phone cannot store, on insulin or sugar tablets (plate-skip-not-saved); the same toast after the
end of set-up the phone cannot store (setup-not-saved, over the kidney referral). Phones of 568 to 740 px height (320x568, 360x740,
375x667, 360x740 at 130 % text), light and dark; clear of the warning at 390x844 and taller.
- What is wrong: round 12 makes the skip's failed write raise the 7-second toast "Not saved. This phone could not store that change."
  (commit() sets UI.saveFail, app.js:90; the toast wrapper, app.js:961-962). The same sentence is already drawn at the top of the page
  (#not-saved, app.js:424), a few lines above. The toast lies over the skipped-meal warning card, whose sentences are the reason for this
  screen. Probe (t): text lines of the warning under the toast: 2 at 320x568, 4 at 360x740, 4 at 375x667, 4 at 360x740 with 130 % text,
  0 at 390x844 (there it lies over the row of "Reopen lunch" and "Plan snack"; elementFromPoint at their centres returns an element
  outside the toast, so I did not see the toast take the tap). The toast is gone
  at 7.3 s in every case. At 375x667 the lines hidden are "glimepiride or gliclazide, a skipped meal can drop your sugar. Follow your
  doctor's advice. If you feel shaky," - the warning's point. On set-up the toast lies over "For this, your meals are best planned with
  your coach and doctor" on the kidney referral (setup-not-saved-1 at 320 light and dark, 360 at 130 %).
- Why it matters here: the client who skipped lunch on sugar tablets glances at the phone, one-handed, mid-task; the dark toast is the
  strongest thing on the screen and says only what the beige line at the top already says, while the low-sugar sentence under it is
  hidden. Many will put the phone down inside 7 seconds. The app itself decided not to put a toast on this card: the logRow comment
  (app.js:705) reads "the card leads with the warning; a toast on top of it said the same twice", and Critic round 38 finding 9 removed a
  toast that lay over the row just tapped (test/ux/review.js:532). The owner approved the sentence (25 Nov, "Approve (Recommended)",
  including where it replaces a tap's own line); "Skipped it" and the set-up's last tap have no line of their own, and the owner was not
  shown the toast over the warning or the referral (handoff rows of 25 and 30 Nov read in full).
- Criteria: B1 (one first read; the warning is the first read of a skipped-meal card), B6 (what the state says comes first), A3 ("what a
  tap produces comes into view"). The measured run cannot see this: the A3 overlap check leaves out every element inside #toast
  (test/ux/review.js:988, `!e.closest('#toast,.said')`) and compares boxes within one layer only (:982, :989).
- Evidence: plate-skip-not-saved-1.png at 320 light and dark, 375 light, 360 at 130 % (min page), 390 dark; setup-not-saved-1.png at 320
  light, setup-not-saved-2 at 320 dark, setup-not-saved-1 at 360 at 130 %; probe shots toast-320x568, toast-375x667, toast-360x740big,
  toast-360x740, toast-390x844 in my scratchpad.
- Smallest correction: when #not-saved is drawn in the view and the tap has no line of its own (Skipped it, the end of set-up, My food
  Done), show no toast; keep #said as round 12 set it (the warning first, then "Not saved. This phone could not store that change."), so
  the spoken order the safety audit passed is unchanged. Any other change to where the sentence shows goes to the owner.

c1 COSMETIC (the auditor's m5). Two tabs; tab A's My food save fails once and its later writes succeed; tab B saves another My food answer.
- What I saw (probe m5 "once", 360 light, min page): A shows "Your day has moved on. Plan fresh plates?" with "Plan my plates" and the
  not-saved line; after each tap A is back on the same card (two taps, two cards; 4 /api requests from the two tabs per tap). The cause,
  per the auditor's AUDIT.md m5 (I did not trace it myself): each tab prunes the plates the other stored under other rules. With the server's default per-phone limit (15) the limit card was not reached in my run. Closing B
  gives A its plate on the next tap. "A only" (every A write fails): the same untrue card once, then one tap gives the plate. "both" (every
  write fails, the usual cause of a full or locked store): no loop, a plate at once.
- Why cosmetic: it needs one failed write followed by writes that succeed, in two open tabs, with a different My food save in the other;
  nothing barred is drawn. But the heading is untrue ("Your day has moved on") and the button loops. B6, B7.
- Evidence: m5-once/m5-A-tap2.png in my scratchpad; auditor's AUDIT.md m5.
- Smallest correction: owner decision (the auditor's question): should a tab keep plates made under other rules in the store while the other
  tab shows the answers in use? Short of that, word the card for this case (no "Your day has moved on" when the day has not moved).

c2 COSMETIC (the auditor's c2). Only the first of the skip's two writes fails: the skip is stored, the top line is not drawn, but the toast
and the spoken line still end with "Not saved. This phone could not store that change." Probe (l) at 320 and 390: stored
"shown:lunch,skipped:lunch", line false, toast "Not saved...". It errs toward a warning; a second tap on "Skipped it" is harmless. B6.
Correction: read UI.saveFail against EVPEND after the tap (say "Not saved" only while the line is drawn).

## Owner questions (not graded)
- Q1 (the auditor's m5, c1 above): when one tab is using My food answers the phone could not store, should its plates be kept in the store
  while another tab is open?
- Q2: the not-saved line gives no next step ("Not saved. This phone could not store that change." and nothing to do). It is the owner's
  approved sentence, as written, so it is not graded; should it say what to do next (B6)?

## What holds (judged on the screens and probes)
- The new states read plainly: the not-saved line sits at the top of Plate, Builder and Rescue in the paper note style (beige, clay rule),
  in light and dark (probe l: Builder at 320 light, Rescue at 390 dark); the logged card, the skipped card with its warning, the kidney
  referral and the plate stay drawn under it. Grams and kcal only; Sugar rise as a band (Sharp, rescue-meds-hold-one-ask-2 at 375); no
  supplement; no banned word in any new string; brand masthead unchanged.
- Under the hold: the owner's sentence, the line for someone else and "Add it in My food" on Plate, Builder and Rescue; the one-ask plate
  under the hold card with its grams; no "Back to my plates", no "Change the mix", one filled button after a skip.
- The one typed dish on Rescue under the hold draws its moves without "leave the rest" (rescue-meds-hold-one-ask-2 at 375).
- Buttermilk curries read as dairy: an engine word list (src/v5/core.js:91); no screen change; the safety audit covers it.

## Not inspected
- Dark screens of the new states at 375 (I opened 375 light only); at 412 and 430 I opened one screen each (setup-not-saved-1, 412
  dark: the toast clear of the referral; plate-skip-not-saved-1, 430 light: the toast clear of the warning, under the card).
- How often a client phone fails one write and then succeeds (the precondition of c1); the owner's own phone model; Android system font
  scaling on a device (130 % is simulated); live Gemini text variety; audio and films by ear or eye (only the automated film check ran; no
  film changed).
- A Rescue "I had this" whose write fails (probe l covered "I'll have this", "Reopen lunch" and a typed log on Plate only).
- A Rescue reply with every move filtered out by the new composed check in rescue() (no state renders it; whether "Moves you can make"
  shows over nothing is not seen).
- States unchanged since f6a1c0c were measured at every width, not reopened. docs/ux/UX-CRITERIA.md was read in parts (D14, the part B
  table, the A3 row and the toast rows), not whole.
- What I opened: 320 light and dark (plate-skip-not-saved, setup-not-saved, sheet-not-saved, meds-hold-one-ask, meds-hold-referral,
  meds-hold-skipped, plate-meds-hold), 360 light, dark and 130 % (meds-hold-skipped, sheet-not-saved, plate-skip-not-saved,
  setup-not-saved), 375 light (plate-skip-not-saved, rescue-meds-hold-one-ask, body-card states), 390 light and dark (plate-skip-not-saved,
  meds-hold-skipped, meds-hold-one-ask), plus my probe shots. Screens at 393 were measured, not opened; 412 and 430 as above. The review folders were deleted as
  instructed; any cited screen comes back with `node test/ux/review.js --widths <w> --only <state> --out <dir>`.
