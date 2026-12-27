VERDICT: FAIL
BUILD: 9fd5c0ca3792c9faa565774b71b3b2de5cabd17a548f6ff9cab4fd25ec27cabc

Critic round 48 on HEAD 77c70f1 (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: 7c80b93..HEAD for src/v6, src/v5/server.ts, test/ux, test/words/allow.json, docs/ux and docs/promo/SCRIPT.md.
- The owner's choices in D16 (three pages, their words, what moved to My food) are taken as settled. The findings are about how they are carried out.
- Two findings block (F1, F2). F3 is older than this change but is cheap to put right here. The rest are cosmetic.

## Findings, most serious first

F1. Set-up pages 1 and 2, every phone width: a double tap answers the next question too. BLOCKS.
- What is wrong: a tap moves on at once, and the next page draws its answers under the same finger. A double tap on "Non-veg" also picks "North",
  "Jain" picks "South", "Vegan" picks "West", and the health page opens. The home food question was never seen, and nothing says it was answered.
  On page 2 a double tap on "North" ticks "High BP", "South" ticks "Kidney condition" and "West" ticks "Pregnant or breastfeeding".
- Why it matters: these readers often double tap. A wrong home food plans the wrong cuisine from the first plate. A wrong health tick limits the
  plates, or refers the person and gives none. The tick can be seen on page 3; the home food cannot be seen until "My food" on the plate.
- Criteria: B5, B6; WCAG 3.3.4 (health answers) and 3.2.2. New with this change: the old steps moved on only by Next.
- Evidence: touch taps at 320x568, 360x740 and 390x844, gaps of 60, 150 and 250 ms: 27 of 27 double taps on Non-veg, Jain and Vegan chose a home food;
  9 of 9 on North, South and West ticked a condition. "Vegetarian" and "East" are spared by their place. At 400 ms (one try, 360) it still happens.
  src/v6/app.js, setupGo() and the two tiles() calls in renderSetup().
- Smallest correction: after setupGo() draws a page, take no tap on its answers for about 500 ms. Add a review state that taps twice.

F2. First plate and My food, every width: the goal is set to "Hold steady" and the way offered to finish the answers never says so. BLOCKS.
- What is wrong: the line on the first plate reads "Add your age, height, weight, sex and activity". It opens My food at the age box, with the goal tiles
  scrolled away above (their lower edge is 729 px above the top of the screen at 360x740). The person fills in what was asked, taps Done, and the line goes.
  The plate then has targets for a goal the person never chose. The only sign is a small "Hold steady" button about 2,490 px down the page.
- Why it matters: most of these clients come to lose weight, and the old set-up would not go on without a goal. A woman of 46, 158 cm, 82 kg, mostly sitting, gets
  "About 1840 kcal" a day this way. With "Lose weight gently" the same answers give "About 1340 kcal". She is not told that a choice was made for her.
- Criteria: B6, B11, BD-93. The move to My food and the starting value stay as the owner decided; what is missing is the way there.
- Evidence: src/v6/app.js:1016-1017 (line and button), bodyMissing(), openSheet() at :1251; my run of the whole route on a new phone.
- Smallest correction: while the goal has never been chosen, let the line begin "Add your goal, age, ..." and open My food at the goal. Keep that fact with the answers.

F3. Set-up page 3 and My food: two taps on "Diabetes" end at "None of these", ticked, with the button on. MINOR, older than this change.
- What is wrong: taking off the last tick writes "None of these" by itself. A double tap on "Diabetes" (3 of 3 widths) leaves a person with diabetes set as having nothing.
- Why it matters: the tick is in view, but the button lights up as if all is done, and the medicine question goes away with it.
- Criteria: B5, WCAG 3.3.4. Evidence: setCond() in src/v6/app.js.
- Smallest correction: in set-up, leave the question open again (no tick, button off, the line "Tap what applies, or None of these, to go on." is already there).

c1. Set-up and My food, screen reader. The groups of answers have no name: food, home food, health, and the medicine question. Someone who moves by control
  hears "No, Yes, Not sure" without the question about insulin. "Never give me" has its name. On page 3 the referral that comes with a kidney or pregnancy tick is not
  spoken, and the button changes to "I agree. Continue" without a word. WCAG 1.3.1, 4.1.2, 4.1.3. Correction: aria-labelledby to the heading or question in tiles() and
  choiceRow(); write the referral into the spoken line.

c2. Set-up page 3, the yes. The line that says what is agreed to is under the button, as in the picture the owner chose. At 320x568 the button can stand whole at the foot of the
  screen (512-568) with that line still out of sight (594-663). At 390 both show, unless the medicine question is open. B12. Correction: the same line above the button, if the
  owner agrees; or tie it to the button with aria-describedby at least, so a screen reader says it with the button.

c3. My food, the way from the first plate. The line asks for five things; the text over the boxes says "Give all three"; the cursor starts in Age, below Female and Male. With the
  three figures in, Done is accepted and the plate comes back with the same card: "These portions are not yet sized for you. Add your sex and activity". A second round
  for one task. B6, B7. Correction: start at Female and Male, and say on the sheet which answers are still missing.

c4. Set-up page 3 at 320 px with 130 % text. The tick box of "Pregnant or breastfeeding" stands out of its tile (tile ends at 156, box 151-173). It is inside at 360. A2, B2.
  Correction: let the tile's words shrink or break before the box does (min-width:0 on the text).

c5. Set-up pages 2 and 3, the phone's own Back. It leaves the app (Back in the page works and keeps the answers), and coming back starts at page 1 with nothing kept. Not new,
  but separate pages invite it. A3, IX-16. Correction: one history entry for each page, as the sheets already have.

c6. Set-up, spacing and place. "Read more" and "Back" start 4 px to the right of the text above, with about 40 px of empty paper before each. At 320 "Soya" stands alone on a second row.
  In Instagram's own browser the card stands between "What do you eat?" and its answers; at 320x568 it takes 200 px and cuts "Vegan". After "Read more" the
  button says "Close", which does not say what closes. B2, B7. Correction: no side padding on these links, two by two at 320, the card above the heading, "Show less".

c7. Carried from round 47: its c1 to c8 were not part of this change and I did not measure them again.

## What holds
- Nothing is sent and no answer is kept before the yes. In 11 runs through page 3 (four widths, light, dark, 130 % text) with diabetes, kidney, None and Nuts tapped and "Read more"
  open: no request, and the phone held only the code and default day settings. The yes is stored at the last button; kidney and pregnancy send nothing after it either.
- An older phone without the yes sees the full words and sends nothing until "I agree". A phone that cannot store goes on for that visit and says "Not saved."
- Kidney and pregnancy: "Never give me" and the medicine question go, the referral shows, the button reads "I agree. Continue", and the next page refers and offers "Change my answers".
- Diabetes: the button stays off until the medicine question is answered and the page says why. Insulin or tablets reach the plate request.
- First page: 11 words, nothing chosen beforehand. Back keeps the answers. "Read more" brings the full words into view and closes again.
- Keyboard: every answer is reached in order with a visible ring; the focus goes to each new heading and stays on a tile after a tick.
- Look: Raw Linen on every page, one clear question, 44 px targets or more, no sideways scroll at 320, 360, 390 and 820, dark mode on the same paper.
- My food: one or two figures hold Done and name the missing one; 16 is refused with "For adults, 18 and over."
- Grams and kcal only, no supplement, no banned word seen.

## Measured (run by me)
- Screen review, 22 set-up and first-sheet states, 9 runs of width and scheme, 198 checks: every state reached, no violation, planted faults caught. It has no double-tap state and
  reads 130 % text only at 360, so F1 and c4 pass it unseen.
- Rules: exit 0 on the three pages. Words: exit 0, 68 listed exceptions; the 24 new ones are quoted rules, quoted records or the name of an Act.
- test/ux/wave1-screens.js, parts link, agree and browser: all passed. test/ux/allow.json is empty.

## Not inspected
- The whole screen review and test/safety/two-tabs.js: run by the coordinator and judged there. No film changed, so films were not run.
- States outside set-up, the first plate and My food were not opened this round.
- A phone in the hand, a screen reader by ear, the on-screen keyboard over the boxes, the phone turned sideways. 130 % text is simulated. Live Gemini text: the plates seen are the mock's.
