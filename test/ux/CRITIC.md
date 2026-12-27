VERDICT: FAIL
BUILD: ca5460f9756830496cc1f22760e6dfb0af88cbc37b8b0b123b3c87a1d8c8983f

Critic round 49 on HEAD f84793d (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: 77c70f1..HEAD for src/v6, test/ux/review.js and docs/ux. The owner's D16 choices are taken as settled.
- F1, F2 and F3 of round 48 are closed as they were written. One finding blocks (F1 below): the same double tap, on the last button of set-up. It was already there
  in round 48; my own run then ended with no plate and I did not report it. F2 and F3 are new with this change and small.

## Findings, most serious first

F1. Set-up page 3, "I agree. Show my plate", every phone width tried: a double tap stops the person's first plate, or leaves it. BLOCKS.
- What is wrong: the button acts at once and the Plate page is drawn under the same finger. At 360x740 the second tap lands on Stop, and the person reads "Stopped. Plan plates when
  you are ready." At 390x844 the same at 80 and 150 ms. At 320x568 it lands on the Builder tab, and the first thing they see is "Build the plate".
- Why it matters: it is the same reader and the same slip as on pages 1 and 2, at the moment the app should show what it does. They pressed "Show my plate" and got no plate.
  Nothing is lost and "Plan my plates" is there, but a new person does not know what they stopped.
- Criteria: B5, B6; WCAG 3.2.2. Evidence: touch taps on a new phone, 8 of 9 went wrong (320, 360 and 390, gaps of 80, 150 and 300 ms; 390 at 300 ms was spared). The pages'
  own clicks were: setup-next, then wait-stop (360, 390) or tab-build (320). src/v6/app.js, setupEnd(): the 500 ms rest in setupGo() covers only #v-setup.
- Smallest correction: the same 500 ms rest in setupEnd(), on the whole app (page, ask box and tabs) and not only #v-setup. Extend the state setup-double-tap to this button:
  after two taps the Plate tab is open and the plate comes.

F2. Set-up page 3 and the first plate, screen reader: the referral words stay after the tick is taken off. MINOR, new.
- What is wrong: ticking "Kidney condition" writes "With a kidney condition, ... Next Plate suggests none." into the spoken line. Taking the tick off, or tapping None, does not
  clear it. It is still there on the first plate. Someone who swipes through the page meets a health statement about them that is not true, beside a plate.
- Criteria: WCAG 4.1.3, B6. Evidence: #said read after the untick, after None and on the plate. src/v6/app.js, healthQs().
- Smallest correction: with first set, write the referral or an empty text: $("said").textContent=rs?rs.textContent:"".

F3. Builder with no body figures, new phone: the link reads "Add your age, height and weight" and now opens My food at the goal. MINOR, new.
- What is wrong: it uses the same place as the plate's line, which now starts at the goal, but its words did not change. The age box is far below: its top is at 1,398 px on a
  568 px screen (320) and at 1,346 on 740 (360). Before this change it opened at Age.
- Criteria: WCAG 2.4.4, B6. Evidence: src/v6/app.js:1114. Smallest correction: "Add your "+bodyMissing().text, as on the plate.

c1. Set-up page 3 at 320 px with larger text: the box of "Pregnant or breastfeeding" is still outside its tile (tile ends at 156; box 151-173 at 130 %, 160-182 at 140 %).
  The new rule waits for the class bigtext, which comes only above 135 %, and my simulation of 140 % does not set it, so the rule itself was not seen at work. At 130 % it
  cannot help. A2, B2. Correction: put the rule on narrow tiles without the class, or let the words shrink before the box.
c2. My food: two taps on "Diabetes" still end at "None of these" there. Older than this change, the tick is in view, and set-up is put right. B5.
c3. My food: the nutrient group has no name for a screen reader, and Female and Male are named "For your targets". WCAG 1.3.1. Correction: name them "Want more of a nutrient?" and "Sex".
c4. The plate's line now opens at the goal, with age, height and weight five questions further down, and "Give all three" still stands over a task of more than three. After the goal alone
  the line comes back without the goal, which is right. B6. No change needed now; it was my own correction, and the owner may prefer the goal next to the figures.
c5. Left as they are by choice, noted: the agree line under the button (the owner's picture; it is now tied to the button for a screen reader), and the phone's own Back
  leaving the app from pages 2 and 3.

## Round 48, each point, from my own measurement
- F1 (double tap on pages 1 and 2): closed. 81 double taps by touch, on food, home food and Diabetes, at 320, 360 and 390, gaps of 100, 300 and 450 ms: none answered a page the person
  had not seen, and two taps on Diabetes leave the question open with the button off. The keyboard answers at once; it does not wait.
- F2 (the goal): closed. The first plate says "Add your goal, age, height, weight, sex and activity" and opens My food with the goal in view at 320 and 360. The whole way, with
  "Lose weight gently" chosen, gives "About 1340 kcal". The same words stand in "Your day".
- F3 (last tick off): closed in set-up. Button off, no tick, the reason under it.
- c1 (names, spoken referral): done for food, home food, health and the medicine question, but see F2 and c3. c2: tied to the button. c3: see c4. c4: open, see c1.
  c6: links stand on the left edge, "Soya" is on the row at 320, the browser card is above the question, and "Close" is spoken as "Close the full words".
- The finished set-up page: emptied. No id stands twice in the document with My food open.

## What holds
- The three pages at 320 and 360: one question, one left edge, four short answers in a row, the button and its line clear. The first plate's line wraps to two lines at both
  widths and leaves the plate below it. My food at the goal: the question first under the title, the chosen goal plain to see.
- At 130 and 140 % text the four "Never give me" answers fit their shapes, though "Wheat" comes close to the edge at 140 %.
- Nothing is sent before the yes. No page error on the whole way from set-up to a sized plate (one run at 360). No banned word seen.

## Not inspected
- The whole screen review and test/safety/two-tabs.js: run by the coordinator, judged there. I did not run the new review states apart; my own taps cover the same ground and more.
- Drill, films: not run this round. Screens outside set-up, the first plate, Builder's link and My food.
- 820 px and dark mode were looked at in round 48 and not again; the change to the look is spacing only.
- A phone in the hand, a screen reader by ear, the on-screen keyboard. Larger text is simulated. Plates are the mock's, and it answers faster than Gemini, so Stop stays on screen
  longer on a live phone than here.
