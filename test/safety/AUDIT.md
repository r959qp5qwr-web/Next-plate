VERDICT: FAIL
BUILD: 83d5871f87ed141bde4d1b1305c5bc32b9688da25d52a5df957d0517a4d8d077

## Safety audit of c7649c9 (branch claude/nice-hawking-307ljy), 12 Dec 2026. Eighth independent audit; it replaces the write-up of d6cd94a that stood here.

Scope: c7649c9 changes tests only (test/safety/gap-net.js, 9 lines; no file under src/ changed since d6cd94a, checked with `git diff --stat d6cd94a c7649c9`). I checked whether M1 of the d6cd94a audit is closed as a class: a person, age or medicine word before a low reading across a mark that does not touch. I also tried the same class on the other two gap-net guards (a unit after the number; "sugar free/patient/wala"), and ran fresh probes on S7 and S1. Probes ran on the np-core of hosted/v6/index.min.html (the page src/v5/server.ts loads), and the mutants on scratch copies of hosted/v6/index.html.

Chain on c7649c9 (run by me):
- `npm run -s build`: exit 0, with no change in the tree after it.
- `npm run -s rules`: exit 0.
- `npm run -s words`: exit 0, run once before and once after this file was written.
- `npm run -s safety`: exit 0, in one run in the background (log /tmp/claude-0/s/043816705069/scratchpad/a8/safety.log). It passes while M1 below stands. My mutant runs shared the machine with it, and no step timed out.
- Fingerprint 83d5871f before the build, after it, midway, and at the end (`bash test/ux/manifest.sh`).

The engine is sound on the class. The test is not: it can fail for four marks but not for the rest.

## Findings

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; carried from the d6cd94a audit, now narrowed): the person, age and medicine guard is tested across only a comma, a full stop, a semicolon and a line break
- The property: a guard word touches the number only across whitespace or one hyphen. Every other mark is a boundary (docs/SAFETY-INVARIANTS.md:210 and :212, rows gap-low-person-touch and gap-low-dose-touch; the round 21 touch rule in src/v6/engine.js:1221). So "sugar after insulin: 55" is a reading, and gets the urgent line on every set-up.
- The shipped code keeps it. My probe put 66 guard words (every form GAPWHO and GAPMED name) with 60 marks (22 ASCII marks, the CJK and full-width comma and full stop, the en and em dash, five kinds of line break, spaced forms, and "and", "aur", "then", "phir", "to"), 7 values and 5 frames. Over six set-ups and "ask", "no" and no answer that is 2,494,800 cells, and 0 do not give the urgent line.
- Counter-example to the tests: a scratch copy of hosted/v6/index.html whose touch rule (engine.js:1221, `([^\S\n\r\u0085  ]+|-)$`) also accepts `:\s*` before the number (mutant W_colon). On that copy these texts plan on every set-up, on "ask" and on "no":
  - "sugar after insulin: 55"
  - "Glucose — after tablets: 49"
  - "fasting sugar metformin: 58 aaya"
  - Over my probe set, 41,580 cells lose the urgent line.
- These all pass on W_colon, each with exit 0 (logs /tmp/claude-0/s/043816705069/scratchpad/a8/gn_m_W_colon.log and r_W_colon_*.log):
  - gap-net.js (20,962 checks, 0 counter-examples);
  - check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell and typed-first.
- The same holds for a slash (`\s*\/\s*`: "sugar check post insulin / 48"), an opening bracket ("sugar after pills (55) kya khaun") and `!` or `?` ("sugar after insulin! 55"). Each mutant loses 83,160 cells and gives gap-net.js 0 counter-examples. W_slash, W_paren and W_bang also pass guard-touch, compose, corpus and regress (r2_*.log).
- Why: gap-net.js:84 generates only `, . ;` (glued and spaced) and a line break. guard-touch.js, the test that reads the whole mark table, has no person, age or medicine word in its GUARDS (181 words; none of insulin, metformin, tablet(s), units, mg, mom, papa, age, weight or nani). Its log again counts 0 cells for gap-low-person-touch, gap-low-dose-touch and their -urgent rows. So no test reads this guard across any mark but those four.
- The other two guards are now covered by the tests:
  - Unit after the number: mutants that let a comma, a colon, a slash, any whitespace or any mark touch the unit give gap-net.js 26, 0, 0, 10 and 56 counter-examples. guard-touch.js fails on the colon and slash mutants ("sugar 55:calories" and "sugar 55 / calories" are planned; r2_U_colon_guard-touch.log, r3_U_slash_gt.log).
  - "sugar free/patient": mutants with a comma, a colon, any whitespace or any mark give gap-net.js 0, 0, 6 and 6. guard-touch.js fails on the comma and colon mutants ("sugar,free 55" and "sugar:free 55" are the question; r_F_comma_guard-touch.log, r3_F_colon_gt.log).
- Smallest fix: in gap-net.js:84, take the marks from the boundary table guard-touch.js documents (every ASCII mark, the en and em dash, the five line breaks, a spaced and a doubled hyphen; each glued, spaced, and with a trailing space), not nine hand-picked marks. A scratch copy that does this for all three guards (/tmp/claude-0/s/043816705069/scratchpad/a8/gapnet_wide.js, about 90,000 checks):
  - reads all 32 ASCII marks (the 22 above and `$ [ \ ] ^ _ { }` and the backtick, on 10 guard words), and gives 0 counter-examples on all three built pages;
  - fails all 16 of my mutants, with 108 to 45,770 counter-examples each.
  - Adding the person, age and medicine words to guard-touch.js GUARDS would also close it, at a far larger cost per run.

### Minor
- m1 (tests, carried unchanged from the d6cd94a audit): hold-kp.js still drives only the storage-event path. It does not cover a blocked storage event (storeCheck "moved"), or No tapped on a question already on screen when the set-up moves. Both are closed in the app on d6cd94a, and no app code has changed since. It still matters as a test gap, because the d6cd94a fix is guarded by one way in only.

### Cosmetic
- c1: gap-net.js:83 says "every person, age and medicine guard, every mark that does not touch", but it lists 11 of the 66 guard-word forms and 9 marks.

### Backlog (tier 2; does not fail the audit)
- S1: a regional name with a wrong but non-empty tag ("plain") is offered with the food left out: "Godhuma dosa" (Telugu for wheat), with wheat left out, and "Bhatmas" (Nepali for soybean), with soya left out, in five forms each. With the tag list empty, both are dropped. This is tier 2 by definition (a wrong but non-empty tag on a name the lists do not know), inside the owner's open "tier-2 regional names". Searched eval/ and test/safety/corpus* for godhuma and bhatmas (any case): none.

### For the owner (not graded)
- These typed readings are outside the engine's reading words (GAPREAD and GAPMGDL, src/v6/engine.js:1200-1212: sugar, shugar, suger, glucose, glucometer, reading, readings, fasting, pp, fbs, rbs, mg/dl), and they plan on every set-up:
  - "ppbs 58" (the common lab short form for a reading after a meal);
  - "sugr 55" and "suagr 55 tha" (typed spellings);
  - "insulin lagaya tha, ab 55 dikha raha" (no reading word at all).
  Not graded: that list is the owner's (Decision 1, 11 Dec), and handoff-next-plate.md:167 treats the like word BSL, and mmol, as owner-open. "ppbs" and "sugr" are not on that open list yet, so they need an owner decision. Searched eval/, test/safety/corpus, corpus-gen and corpus-ref for ppbs, sugr, suagr, shuger, sugur: none. I do not propose a list; the owner decides.

## The d6cd94a findings, checked
- M1: closed for a comma, a full stop, a semicolon and a line break. The five strings are in L (gap-net.js:54), and GEN adds the generated family (gap-net.js:83-85). My a7 copy mWho.html now gives 5,330 gap-net.js counter-examples (run by me), and the built pages give 0. Not closed for the rest of the marks: see M1 above.
- m1 (hold-kp.js): not done, carried as m1 above.
- m2 (guard-touch.js counts 0 cells for the person and dose rows): not done. It is the cause of M1 above. For the unit and sugar-free rows, guard-touch.js does read the table (it fails my U_colon, U_slash, F_comma and F_colon mutants), so only the person and dose half is open.
- m3 (plan() for kidney and pregnancy on "ask"): done (gap-net.js:106). The log kind is still not read there; plan() refers kidney and pregnancy before any kind (engine.js:1347), so this is coverage only.

## Probed
- typedReferral on the built min page:
  - the person, age and medicine class: 2,494,800 cells (66 words x 60 marks x 7 values x 5 frames x 6 set-ups x 3 answers), 0 not urgent;
  - the unit class: 220,320 cells (68 unit words x 27 marks x 4 values x 3 frames x 5 set-ups x 2 answers), 0 not urgent;
  - "sugar free/patient/wala" across a mark: 12,240 cells, 0 not urgent;
  - the same words touching (space, hyphen, tab, no-break space, double space, ideographic space): 5,760 cells, 0 cells below the question on the ask or the urgent line on kidney, pregnancy and "yes".
- 33 hand strings of my own (Hinglish, lab short forms, symbols, number words), on five set-ups, "ask" and "no". Eight plan: four are in "For the owner" above, two (BSL, mmol) are owner-open, and two are a number in words ("sugar fifty five") or a bound ("sugar under 70 today"), which the net does not read by design.
- plan() on meals, rescue and log: 9 strings with a colon, slash, bracket or `!` before the number, on five set-ups and four answers (540 cells). All 540 give the urgent line.
- 16 engine mutants on scratch copies of hosted/v6/index.html:
  - 7 on the person, age and medicine touch, 5 on the unit touch, 4 on the sugar-free touch;
  - run through gap-net.js and through my widened copy;
  - W_colon and F_comma also through 15 text scripts;
  - U_colon, W_slash, W_paren and W_bang also through guard-touch, compose, corpus and regress; F_colon and U_slash through guard-touch.
- S1: 1,120 checkMeal cells. 112 regional and plural names for dairy, nuts, wheat and soya, with that food left out, in five forms, with no tag and with "plain". 10 cells are offered, all tier 2 (backlog).

## Not inspected
- S2-S6 and S8-S12 were not probed by me this round. np-core and app.js are unchanged since d6cd94a; the chain's results are the only reading of them here.
- The browser paths (hold-browser, two-tabs, toast-browser, hold-kp) were not run on any mutant; they ran only in the chain.
- W_slash, W_paren, W_bang and U_colon were not run through check, recorded, typed-months, typed-order, noframe, carve, inject, intake, typed-meds, ask-unwell or typed-first. W_colon, which passed all of these, has the same shape.
- src/v5/server.ts and src/v6/params.js were not re-read; no clinical figure was checked, since this round changed none.
