VERDICT: FAIL
BUILD: b6ed6de792f2286059b90d8a54f010fd21ec8db0408fefae1dce87764191f774

Critic round 50 on HEAD 10c1984 (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: f84793d..HEAD for src, test/ux/review.js and docs/ux. The owner's D16 choices are taken as settled.
- The double tap (round 49, F1) is closed on every page and in every route tried. One new fault, made by the fix of round 49's F3, is above cosmetic. It is one line of code.

## Findings, most serious first

F1. Builder with no body figures, every new phone: the link has lost its verb. MINOR, new, above cosmetic.
- What is wrong: the card reads "No calorie or protein target yet. goal, age, height, weight, sex and activity". It is a list in small letters after a full stop, and nothing says
  what to do with it. It was "Add your age, height and weight" before.
- Why it matters: every new phone meets it on its first visit to Builder. A screen reader says a button named "goal, age, height, weight, sex and activity". The place it opens is
  right (My food, at the goal).
- Criteria: B6, B7, WCAG 2.4.4. Evidence: src/v6/app.js, renderBuild(), btn("linkbtn",bodyMissing().text,...); read on the page at 360x740.
- Smallest correction: "Add your "+bodyMissing().text, as the plate's line has it. My report of round 49 gave the short form without "Add your"; the file had it whole.
  Add a check of these words to a Builder state, since the screen review did not name them.

c1. Set-up page 3 at 320 px with larger text: the box of "Pregnant or breastfeeding" is still outside its tile. The change does nothing.
- Measured, tile ends at 156 px: box 125-147 at 100 % (inside), 151-173 at 130 %, 160-182 at 140 %, 212-234 at 200 %. At 360 and 130 % it is inside (151-173 of 176).
- Why: the new rule in src/v6/legible.css:380-381 is written for .choice, and these answers have the class .tile, so it matches nothing.
- With .tile in its place the box goes inside, but the word breaks as "breastfee / ding". One column reads better.
- Smallest correction: take the two lines out and use
  #app #v-setup .grid2{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(140px,8.2em)),1fr))}
  Tried on the page: two columns at 100 % at 320, 360 and 390; one column at 130 % at all three, with the box inside each time. A2, B2. Cosmetic, as before.
c2. My food: two taps on "Diabetes" end at "None of these". Older than this work, the tick is in view. B5. Not changed, known.
c3. My food: the nutrient group has no spoken name; Female and Male are named "For your targets". WCAG 1.3.1. Not changed, known.
c4. My food: from the goal, the age, height and weight boxes are five questions further down. B6. Not changed, known.
c5. The agree line under the button (the owner's picture) and the phone's own Back leaving the app from pages 2 and 3. Left by choice.

## Round 49, each point, from my own measurement
- F1 (double tap on the last button): closed. 27 double taps by touch at 320, 360 and 390, gaps of 80, 150 and 300 ms, in three routes: a plate, a kidney referral, and a phone that
  cannot store. 27 of 27 end on the Plate tab with the plate or the referral.
- F2 (the spoken referral): closed. The line is empty after the untick, after None, and on the first plate.
- F3 (Builder's link): its words and its place agree now, but see F1.

## Can the rest leave the app without taps?
No route found where it does.
- The rest is over about half a second after the last button in all 27 cases above, and a tap on the Builder tab then works.
- A reload in the middle of the rest, and "Remove my data" with set-up begun again: the page takes taps at once.
- The server answers with an error, or there is no signal: "Try again" takes a tap.
- From the code: the timer that ends the rest is set in the same step that starts it, and each new rest replaces the old timer. The one early return in setupEnd() (the data was removed
  in another tab) comes before the rest and reloads the page. The rest is a style on the page and is not kept anywhere.

## What holds
- Pages 1 to 3, the first plate's line and My food at the goal look as in round 49 at 100 % text; only the rule named in c1 changed, and it matches nothing.
- No page error in the 27 runs of the last button. No banned word seen.

## Not inspected
- The whole screen review and test/safety/two-tabs.js: run by the coordinator, judged there. Drill and films: not run this round.
- Dark mode, 820 px and screens outside set-up, the first plate and Builder's card.
- A phone in the hand, a screen reader by ear, the on-screen keyboard. Larger text is simulated; the plates are the mock's.
- docs/promo/HANDOFF_GEMINI_np_promo_r3.md: not judged as a script; the words check passes with it.
