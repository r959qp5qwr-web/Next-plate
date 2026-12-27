VERDICT: PASS
BUILD: 9f31246b1c7c2c124fca595523b0a2950510db55ab67081cde1f974e3d00463b

Critic round 51 on HEAD 510e86e (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: 10c1984..HEAD, and over rounds 48 to 51 the whole change 7c80b93..HEAD for src/v6, src/v5/server.ts, test/ux, test/words/allow.json and docs/ux.
- The owner's D16 choices (three pages, their words, what moved to My food) are taken as settled.
- Every finding above cosmetic from rounds 48, 49 and 50 is closed. Six cosmetic points stand, none new and none that stops a release.
- This verdict rests on my own runs, listed below. The whole screen review and test/safety/two-tabs.js were still running at the coordinator's side and I have not seen their
  results. A red result in either on this fingerprint takes this PASS away.

## Findings, most serious first (all cosmetic)

c1. My food: two taps on "Diabetes" end at "None of these". Older than this work; the tick is in view, and set-up itself is put right. B5.
  Correction, when My food is next touched: take the last tick off without choosing None, and hold Done until one is chosen.
c2. My food, from the first plate: it opens at the goal, and the age, height and weight boxes are five questions further down. "Give all three" stands over a task of more than three, and
  Done with the three figures brings the plate's line back for sex and activity. B6. Correction: goal next to the figures, and one line that names what is still missing.
c3. My food, screen reader: the nutrient group has no name, and Female and Male are named "For your targets". WCAG 1.3.1. Correction: "Want more of a nutrient?" and "Sex".
c4. Set-up page 3: the line that says what is agreed to is under the button, as in the owner's picture. At 320x568 the button can stand at the foot of the screen with the line
  still below it. It is tied to the button for a screen reader. B12. Left by choice.
c5. Set-up pages 2 and 3: the phone's own Back leaves the app, and coming back starts at page 1. A3. Left by choice.
c6. Carried from round 47: its c1 to c8 were not part of this change and I did not measure them again.

## Round 50, each point, from my own measurement
- F1 (Builder's link): closed. "No calorie or protein target yet. Add your goal, age, height, weight, sex and activity" at 320, 360, 390 and 820, and at 130 % text. It opens My food at
  the goal each time.
- c1 (the box outside its tile): closed. No tile on any of the three pages has its words or its box past its edge, at 320, 360 and 390 with 100 and 130 % text, and at 820.

## The three set-up pages after the grid rule
- At 100 % nothing moved: two columns of 140 px at 320, 160 at 360, 175 at 390, 180 at 820.
- At 130 % the answers stand in one column (288, 328 and 358 px), each on one line, in the same order. It reads better than two columns did.
- At 320x568 and 130 % page 1 needs 22 px of scrolling and "Vegan" still shows whole; on page 2 the four answers show and Back is just under the fold.
- No sideways scroll. Dark mode at 320 measures the same as light.

## The whole change since 7c80b93, from rounds 48 to 51
- Nothing is sent and no answer is kept before "I agree" (11 runs in round 48; the code for it has not changed since). Kidney and pregnancy are referred and not planned.
- A double tap never answers a page the person has not seen (81 taps, round 49) and never stops the first plate (27 taps in round 50, 9 more now: a plate, a referral, a phone that
  cannot store). Taps come back after half a second in every route tried: reload, server error, no signal, "Remove my data".
- The first plate and Builder name the goal, and choosing "Lose weight gently" there gives the lower target.
- Taking the last health tick off in set-up leaves the question open. The spoken referral is cleared with the tick.
- Look: Raw Linen on every page, one question first, grams and kcal only, no supplement, no banned word seen.

## Measured (run by me, this round)
- Own scripts on the page: 8 runs of the three pages and Builder's card (320, 360 and 390 at 100 and 130 %, 320 dark, 820), and the 9 double taps. No page error.
- Screen review, 8 states only (setup-1-food, setup-2-home, setup-3-health, setup-3-referred, setup-double-tap, setup-3-untick, sheet-first-goal, build-first-goal): 72 checks, no
  violation, planted faults caught.
- Rules: exit 0. Words: exit 0 with this file in place. test/ux/allow.json is empty. No film changed since 7c80b93, so films were not run.

## Not inspected
- The whole screen review and two-tabs.js, as said above. Screens outside set-up, the first plate, Builder's card and My food.
- A phone in the hand, a screen reader by ear, the on-screen keyboard, the phone turned sideways. Larger text is simulated. The plates are the mock's, not live Gemini text.
- The promo notes under docs/promo as scripts: only the words check was run on them.
