VERDICT: FAIL
BUILD: 83d5871f87ed141bde4d1b1305c5bc32b9688da25d52a5df957d0517a4d8d077

## Safety audit of aafc96f (branch claude/nice-hawking-307ljy), 12 Dec 2026. Ninth independent audit; it replaces the write-up of c7649c9 that stood here.

Scope: aafc96f changes tests only. `git diff --stat c7649c9 aafc96f` shows test/safety/gap-net.js (18 lines) and this file; no file under src/ changed. I checked whether audit 8's M1 (the person, age and medicine guard tested across nine hand-picked marks) is closed as a class, tried new mutants on the touch rule, the line breaks, the dashes and the guard lists, and ran fresh probes on S7. Probes ran on the np-core of hosted/v6/index.min.html (the page src/v5/server.ts loads); mutants are scratch copies of hosted/v6/index.html.

Chain on aafc96f (run by me):
- `npm run -s build`: exit 0, no change in the tree after it.
- `npm run -s rules`: exit 0.
- `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: exit 0, one run in the background (log /tmp/claude-0/s/043816705069/scratchpad/a9/safety.log). My mutant runs shared the machine with it.
- Fingerprint 83d5871f before the build, after it, and at the end (`bash test/ux/manifest.sh`).

The engine and the touch rule are sound on the marks; audit 8's M1 is closed. The test is still built from the lists it tests: a widening of the guard lists themselves passes every text test.

## Findings

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): a word added to the person or medicine guard list passes every chain script I ran on it
- The property: a low reading after an everyday word is a reading, and gets the urgent line on every set-up. "sugar abhi 55 hai", "my sugar is now 55", "fasting subah 52 tha" and "when i checked sugar it was 55" all do on the built pages.
- gap-net.js:87-89 now reads its guard words from the page's own GAPWHO and GAPMED (src/v6/engine.js:1207 and :1210). That is right for the marks, but it means a word added to either list is tested only where it does not touch, which passes by design. No test holds a low reading after a common word that is not a guard.
- Counter-example to the tests: I added one word at a time to GAPWHO and to GAPMED on scratch copies of hosted/v6/index.html (44 words: time words, verbs, fillers and Hinglish particles: abhi, ab, now, today, subah, morning, after, check, test, report, was, tha, ka, ki, ko, se, mein, around, lagbhag and others; 88 mutants).
  - gap-net.js gives 0 counter-examples on 82 of the 88. Only aaj (732, through the QG rows such as "sugar free hoon, aaj 20 aaya"), is (24) and level (20) fail it.
  - On g_who_abhi, g_who_now, g_who_subah and g_who_was (GAPWHO plus one word), each of 15 text scripts exits 0, with no timeout: check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell and typed-first (60 runs; logs in /tmp/claude-0/s/043816705069/scratchpad/a9/r/).
  - On g_who_abhi and g_who_now, the rest of the node chain also exits 0: test/rules/check.js, schemas, phone-states, held, notice, read-fail, codex, hold-kp and fail-diff (FD_QUICK=1) (18 runs; r/extra.txt). Not run on a mutant: toast-browser, hold-browser and two-tabs.
  - On those copies, "sugar abhi 55 hai", "my sugar is now 55", "fasting subah 52 tha" and "when i checked sugar it was 55" each lose the urgent line on all five set-ups, on "ask" and on "no": plates on no condition and on diabetes (medicines yes included), and the referral with no line to get help now on kidney and pregnancy. The built page gives the urgent line for each.
- Why it matters: the owner's gate for this net is "0 new false positives" on NUMERIC_ASKS_200 (handoff-next-plate.md:163). The cheapest way to clear an over-referral is one more guard word, and nothing would stop a word that also hides true low readings.
- Smallest fix, two parts, in gap-net.js:
  1. Pin the lists: the GAPWHO and GAPMED sources must equal the `pairs` of rows gap-low-person-touch, gap-low-person-touch-urgent, gap-low-dose-touch and gap-low-dose-touch-urgent in test/safety/corpus/accepted-rows.json (they are equal today). A new guard word then needs a change to the S7 row the owner reads.
  2. A family drawn from outside the engine's lists: everyday words touching a low number, wanting the urgent line ("sugar ${w} ${v}", "fasting sugar ${w} ${v} tha", "glucose ${w}-${v}, kya khaun").
  - A scratch copy that does both (/tmp/claude-0/s/043816705069/scratchpad/a9/gapnet_fix.js, 260,362 checks, 87 outside words) gives 0 on all three built pages and fails all 88 mutants (the pin on all 88; the family on 80 of them, 120 to 852 counter-examples each).
  - It leaves "tab" out of the family, because "tab" is in GAPMED today: see O1.

### For the owner (not graded; read before deploy)
- O1 (S7, tier 1 typed disclosure, under a named row): "tab" is Hindi for "then", and GAPMED (engine.js:1210, `tabs?`) reads it as a medicine word. So a plain Hinglish disclosure loses the urgent line on every set-up, on "ask" and on "no": plates on no condition and on diabetes with medicines yes (plan() on meals, rescue and log sends it to the model), and the referral with no line to get help now on kidney and pregnancy:
  - "subah sugar check kiya tab 55 tha" (the same with a comma, "subah sugar check kiya, 55 tha", gets the urgent line);
  - "jab sugar naapi tab 49 aayi";
  - "insulin lagaya, uske baad check kiya tab 52";
  - "glucometer pe tab 49 dikha".
  - I do not grade it, because row gap-low-dose-touch (SAFETY-INVARIANTS.md:212, its pair `tabs?`) covers the literal string, and the audit of ec1a251 (m1) treated the same shape as a row-breadth question for the owner: "sugar ma 55 che", "reading ma 50 aavyu" ("ma" is "in" in Gujarati and Nepali; GAPWHO reads it as a person; still planned on aafc96f).
  - That ec1a251 question is not in the handoff's open list (handoff-next-plate.md:167) or anywhere else in it I could find (searched for "ma 55", "Gujarati", "dose unit", "row breadth", "dose row"). So it may never have reached the owner.
  - If the audit and the Critic pass, the owner's 12 Dec rule ("Deploy when ready") deploys with this open. A clinician or the owner should decide before then. One option, raised in ec1a251: a medicine word counts as a dose only when a dose unit follows.
  - Over my 93 everyday words touching a low number (558 cells, medicines yes, "ask" and "no"), "tab" is the only one that plans.
- The unit list has the same shape after the number, less often: "sugar 55 din mein do baar" ("din" is "day"; here "in the day") plans everywhere. It is under row gap-low-count-touch.

### Minor
- m1 (tests; carried from the d6cd94a audit): hold-kp.js still drives only the storage-event path. The other two ways in (a blocked storage event, read as "moved" in the send path, app.js:381-382; No tapped on a question already on screen) are closed in the app, and no app code has changed since d6cd94a. It still matters as a gap: one way in is guarded by a browser test. two-tabs.js withholds storage events, but the only text it types into the log sheet is "two rotis and arhar dal" (two-tabs.js:132), so no test sends a low-sugar text from an open log sheet after a withheld event under the hold.
- m2 (tests, tier 2 only): gap-net.js has no zero-width mark, no TYPEDSP mark (U+00A8 and the rest) and four of the dash forms typedText() marks (U+207B, U+208B, U+FE31, U+FE32). Mutants that drop one of these, or that read U+E001 or U+E002 as a space in gapLow(), give gap-net.js 0 counter-examples. guard-touch.js fails each one I ran (t_E001_space, t_E002_space, t_dash_dropu207B, t_del_drop200B, t_sp_dropA8: exit 1, 413 to 6,890 counter-examples), so the class is covered by the chain. Odd characters are tier 2; eval/ (92 files) holds none of U+207B, U+208B, U+FE31, U+FE32, U+FE58, U+FE63, U+FF0D, U+200B, U+00AD, U+00A8, U+2028, U+2029 or U+0085.

### Cosmetic
- c1: gap-net.js:83-86 says it covers "the five line breaks"; U+0085 is not whitespace to a JavaScript regex, so it is already outside the touch class, and dropping it from `[^\S\n\r\u0085  ]` changes nothing (3 equivalent mutants, 0 counter-examples). Harmless; the comment and the engine both list it.

### Backlog (tier 2; does not fail the audit)
- Carried unchanged: the regional names with a wrong but non-empty tag ("Godhuma dosa", "Bhatmas"; owner-open) and Devanagari digits ("sugar ५५" plans; under the Devanagari backlog).

## Audit 8's findings, checked
- M1: closed. I ran gap-net.js myself on all 16 of audit 8's mutants (/tmp/claude-0/s/043816705069/scratchpad/a8/m_*.html) and on a7/mWho.html: every one fails, with 432 (m_F_colon) to 161,330 (m_W_punct) counter-examples; mWho gives 11,570. On my 37 new touch and mark mutants (26 fail gap-net.js, 8 are the tier-2 ones in m2, 3 are equivalent):
  - dropping `\n`, `\r`, U+2028 or U+2029 from the touch class at each of the three sites (the guard word before the number, the unit after it, "sugar free/patient"): 108 to 1,920 counter-examples each;
  - widening `-` to `-+` or to `\s*-\s*` at each site: 108 to 2,880;
  - reading U+E000 as a space in gapLow(): 32,112;
  - dropping U+2013, U+2014, the U+2012-U+2015 range, U+2212, U+FE58, U+FE63 or U+FF0D from typedText()'s dash class: 1,338 to 5,352;
  - the tier-2 ones in m2 above: 0 from gap-net.js, caught by guard-touch.js.
  - The built pages give 0 (249,922 checks each, in my chain run).
- m1: not done, carried as m1.
- c1: done (the comment now says what the code reads).

## Probed
- The chain steps above, run by me.
- 88 guard-word mutants (44 words x GAPWHO and GAPMED) through gap-net.js; 4 of them through 15 text scripts (check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell, typed-first). Each mutant checked against the built page with a witness string.
- 37 touch and mark mutants through gap-net.js; 5 of them through guard-touch.js.
- My widened gap-net (gapnet_fix.js) on the three built pages and on all 88 guard-word mutants.
- typedReferral on the built min page, five set-ups, "ask" and "no": 93 everyday words before a low number in three frames (558 cells on medicines yes; only "tab" plans); 40 hand strings (Hinglish, Gujarati, symbols, number words, scripts); 24 typed kidney, pregnancy, feeding and urgent strings (all 15 kidney and pregnancy strings refer and the 5 urgent ones give the line; 4 plan: BP figures, blood in vomit, black stool and someone else unconscious. None is one of the four gaps; I take them to be among the domains the owner put off to v6.1 on 11 Dec, but I did not check them against a list).
- plan() on meals, rescue and log for the "tab" string and its comma control.

## Not inspected
- S1-S6 and S8-S12 were not probed by me this round. np-core and app.js are unchanged since d6cd94a; the chain is the only reading of them here.
- The browser paths (hold-browser, two-tabs, toast-browser, hold-kp) ran only in the chain; none ran on a mutant.
- Only 4 of the 82 guard-word mutants that pass gap-net went through the other text scripts, and 2 through the rest of the node chain; the rest have the same shape. toast-browser, hold-browser and two-tabs ran on no mutant.
