VERDICT: FAIL
BUILD: 83d5871f87ed141bde4d1b1305c5bc32b9688da25d52a5df957d0517a4d8d077

## Safety audit of d6cd94a (branch claude/nice-hawking-307ljy), 12 Dec 2026. Seventh independent audit; it replaces the write-up of ab0b489 that stood here.

Scope: whether the d6cd94a edit to medsReferProfile (src/v6/app.js:348) closes B1 of the ab0b489 audit as a class, on every path that reads the set-up it makes, and what it could newly break: the "Warn them" low-sugar referral under the hold, guardOut(), urgStore, and the hold on kidney and pregnancy set-ups. Also whether the new test (test/safety/hold-kp.js) and the gap-net.js edit can fail. np-core is unchanged from ab0b489, so S1-S6 and S8-S12 were not probed again.

Chain on d6cd94a (run by me): `npm run -s build` exit 0, no change in the tree after it; `npm run -s rules` exit 0; `npm run -s words` exit 0; `npm run -s safety`: run in two pieces. The first run stopped at my session's 30-minute limit during hold-browser.js, after every earlier step had passed, so it never exited (log /tmp/claude-0/s/043816705069/scratchpad/a7/safety.log; hold-kp.js gave 10 cells and 0 counter-examples on each page). I then ran hold-browser.js and every later step in one chain, which exited 0 (/tmp/claude-0/s/043816705069/scratchpad/a7/safety2.log). Fingerprint 83d5871f before the build, after it and at the end.

## Findings

No BLOCKER. One MAJOR, in the tests; the shipped code gives the urgent line on every string below.

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure): a person, age or medicine word before a low reading across a comma, full stop or semicolon
- The property: a guard word touches the number only across whitespace or one hyphen (round 21; docs/SAFETY-INVARIANTS.md:210, row gap-low-person-touch). So "fasting sugar after metformin, 58" is a reading, and the urgent line on every set-up.
- Counter-example to the tests: a scratch copy of hosted/v6/index.html whose touch rule (src/v6/engine.js:1221, `([^\S\n\r\u0085\u2028\u2029]+|-)$`) also accepts `[,.;]\s*` before the number. On that copy, these texts go from the urgent line to a plain plan on every set-up (diabetes with medicines No and Yes, no condition) on "ask" and "no":
  - "fasting sugar after metformin, 58"
  - "sugar tablets, 55 aaya subah"
  - "sugar check after insulin. 52 tha"
  - "reading after 2 tablets, 60"
  - "sugar with mom, 55"
- These tests all pass on that copy: gap-net.js (0 counter-examples), check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell and typed-first. Each exited 0 (logs: /tmp/claude-0/s/043816705069/scratchpad/a7/mwho_*.log).
- guard-touch.js counts 0 cells for gap-low-person-touch, gap-low-person-touch-urgent, gap-low-dose-touch and gap-low-dose-touch-urgent in this run's log, and no test file holds a medicine, person or age word before a low number across punctuation (searched test/ for such strings: none).
- The same check for the other two guards: a copy whose unit rule accepts a comma, full stop or semicolon gives 46 gap-net.js counter-examples (the d6cd94a strings catch it). A copy whose "sugar free/patient" touch accepts a newline gives 6 ("sugar\nfree 55").
- Smallest fix: add the five strings above to gap-net.js L (wants the urgent line on every set-up), and make guard-touch.js count cells for the person and dose rows, or drop those rows from its count.

### Minor
- m1 (tests, new; minor because hold-kp.js does catch the old line, 16 counter-examples): hold-kp.js reaches the class by one way in only: tab B's storage event arrives in tab A, and the log sheet stays open. Two other ways in are closed on d6cd94a, but no test drives them:
  - (a) The storage event does not arrive (a request in flight, or a browser that drops it). Then api() learns of the move only from storeCheck() ("moved", app.js:382).
    - Set-up: hold stored, diabetes with medicines No, "sugar low hai" typed in the Rescue dish box, or "sugar free 55" in the Plate ask box. Tab B moves to kidney or pregnancy, tab A's storage event is blocked, and the client presses Enter.
    - On a scratch copy of the min page with the old line, the client saw the urgent line only through the blocked card, from a flag stored as "ask", not true (2 cells).
    - On d6cd94a: the urgent line and flag true, on both pages.
  - (b) The one-tap question is already on screen when the set-up moves, and the client taps No.
    - Set-up: hold, diabetes with medicines No, "sugar free 55" asks; tab B moves to kidney or pregnancy; the client taps No.
    - On the old line, the log note said "Your coach and doctor should plan this with you..." with no urgent line (pregnancy). The Plate ask showed no urgent line at all and stored no flag (kidney, storage event blocked).
    - On d6cd94a: the urgent line on Plate, Rescue and the log sheet, kidney and pregnancy, No and Yes.
  - Smallest fix: in hold-kp.js, add a cell that blocks tab A's storage event (`addInitScript` with a capture listener that calls `stopImmediatePropagation`) for the ask box and the dish box, and a cell that answers No on the question after the move.
- m2 (tests, carried from the ab0b489 m1): the unit-word half is closed (46 counter-examples on a scratch copy). The person and dose half is M1 above. guard-touch.js also counts 0 cells for gap-low-sugar-patient-touch and its -urgent row; gap-net.js catches a newline touch there (6), so no counter-example is open on that row.
- m3 (tests, carried from the ab0b489 m2): gap-net.js:101 still reads plan() for kidney and pregnancy only with no answer and with "no". It does not read "ask" or the log.

### Cosmetic
- The ab0b489 c1 is closed: the comment at gap-net.js:50 now sits above the strings it names.

### Backlog
- Nothing new. Not re-raised: "haath kaanp rahe hain" alone plans on every set-up, the hold included, on d6cd94a and on the old line alike. "kaanp" is on the owner's recorded backlog (handoff-next-plate.md:363). I searched eval/ for "kaanp" and "kanp" and found none.

## B1 of ab0b489, checked as a class
- Callers: medsReferProfile has two callers. api() (app.js:391, trp) feeds typedReferral (app.js:392) and urgStore (app.js:396). guardOut() (app.js:347) feeds composedWhy (app.js:232) and hookProf (app.js:237). The only other typedReferral caller in app.js is logOther's store-gone check (app.js:1140). That check runs only after "Remove my data", which also deletes the hold (app.js:1198).
- Built code: the function text in hosted/v6/index.html and its minified twin in hosted/v6/index.min.html (`ba`) were evaluated on 48 set-ups (health none, bp, diabetes, kidney, preg, null, missing, empty, "Kidney"; five medicines answers; null and empty objects). The two pages agree. On every set-up that is not kidney or pregnancy the output equals the old line, so "Warn them" is unchanged there by construction. Kidney and pregnancy keep their health.
- Engine, through api()'s typed path on the min page's np-core:
  - Set-ups: nine kidney and pregnancy set-ups as profileOut() sends them (kidney; preg; diabetes with kidney and with preg, medicines yes, no or unsure; kidney with preg).
  - Answers: "ask", "no", "yes" and none.
  - Texts: 139,148, from every file in test/safety/corpus, eval/*.json and NUMERIC_ASKS_200_r1.txt (5,009,328 cells). My 49 hand strings were run on their own (below).
  - Results: under the hold, 0 cells lose the urgent line that the same set-up without the hold gives. 0 cells are lower than on the old line. 82,620 cells are higher (the B1 class, now the urgent line).
  - Over 22 set-ups and 49 hand strings (4,312 cells), no set-up that is not kidney or pregnancy changed.
- Chromium, full and min pages, hold stored, tab B moves to kidney or pregnancy:
  - Storage event blocked in tab A, so storeCheck "moved" is the only signal: four texts on the log sheet, the Plate ask box and the Rescue dish box. That is 24 cells per page plus 3 controls with no hold, and every cell gives the urgent line and flag true. On the old line (min page) two of these cells fail: the urgent line shows only from a flag stored as "ask".
  - Question on screen, then No or Yes: 12 cells with the storage event delivered (full page) and 12 with it blocked (min page). Every cell shows the urgent line. Where the event arrives, Plate and Rescue redraw as the blocked card with the urgent line (flag "ask"). On the old line, No gave the plain referral (2 of 2 cells).
- What the edit could newly break:
  - "Warn them": hold stored, diabetes with medicines No, no condition and high BP; "feeling shaky, what should I eat", "ghabrahat ho rahi hai" and "haath kaanp rahe hain"; Plate, Rescue and the log sheet. That is 27 cells per page, identical on the full page, the min page and a scratch copy with the old line. The first two strings give the urgent line in every cell.
  - Hold with kidney or pregnancy from load: Plate and Rescue show the blocked card, not the hold card. When tab B moves the set-up back to diabetes with medicines No, the hold card returns on both tabs.
  - meds_typed: it is reached (app.js:402) only after the kidney and pregnancy return (app.js:397), so the edit cannot reach it.
  - urgStore reads only pr.meds, which is "yes" before and after the edit.
  - guardOut(): on kidney and pregnancy under the hold, medsUsual(guardOut()) is now 0, not the usual size. That matches the same set-up without the hold (medsUsual reads health "diabetes" only). Kidney and pregnancy draw no plates and no Rescue dish (blocked(), app.js:848, 945, 1031), and the page's own writes keep health and the ticked conditions in step (app.js:45, 552), so no plate reaches composedWhy there.
- The tests can fail: hold-kp.js on scratch mutants gives 16 counter-examples with the old line (full page), 16 (min page), and 8 with a kidney-only line (the pregnancy cells).

## Probed
- Chain: build, rules, words, safety (as above).
- 49 hand strings of my own: Hinglish sugar-low signs ("sugar bahut neeche chali gayi, khichdi chalega?", "gur kha lu? shaky lag raha hai", "my sugar went low while fasting for navratri"), Devanagari urgent words, pregnancy and kidney signs, self-harm, doses beside readings. They were read on 22 set-ups and four answers, with the hold, without it and on the old line (4,312 cells).
- The corpus class sweep (5,009,328 cells) and the 48-case function comparison, as above.
- Chromium: 54 moved-path cells, 24 question cells, 54 "Warn them" cells and 4 load-and-move cells on d6cd94a; 4 on old-line copies; hold-kp.js on three mutants.
- gap-net.js on d6cd94a (0) and on three engine copies: the unit rule (46), the sugar free/patient touch (6) and the person and dose touch (0, M1). The 15 other engine-level safety tests on the last copy (all exit 0).

## Not inspected
- S1-S6 and S8-S12 (the plate check, swaps and one-tap changes, Rescue moves, the log figures). d6cd94a changed none of their code, and np-core is unchanged from ab0b489, so the chain's results are the only reading of them here.
- src/v5/server.ts and src/v6/params.js were not re-read; no clinical figure was checked (this round changed none).
- A hand-edited store with health "kidney" and no ticked conditions. The page's own writes cannot make it, and api() still refers it.
- Browsers other than Chromium.
