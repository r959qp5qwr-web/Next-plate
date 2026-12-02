VERDICT: FAIL
BUILD: f9ad9258faa6f590346cf13982562f754bfed3aff65c186ab637cf4f767a2fe7

Safety audit of 4acaf3a (branch fix-r21, round 20, c2ec18a..4acaf3a), 2 Dec 2026. This file replaces the audit of c2ec18a.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md, S6 and S7 above all. Round 20 changed engine.js (the frame layer, the touch, the self-sign, m18) and app.js (the stored flag `store.urg`), and tests.
- **Pages:** every probe named its page: hosted/v6/index.html and hosted/v6/index.min.html, each run and compared (the same answers on both), with the frozen reference pages test/safety/corpus-ref/16da826.index.html, 16da826.index.min.html and 516f339.index.html for comparison. Mutants were made from index.html in scratch.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 20 diff and the code around it and ran my own strings, generators, app probes and mutants (scratchpad audit37/).
- **Fingerprint:** taken before the build, after the build, after all probing and after this file was written: each time the one the coordinator gave. The tree was clean but for this file.

## Gates (run by me on 4acaf3a)

- **`npm run -s build`:** exit 0; the fingerprint did not change.
- **`npm run -s safety`:** exit 0, the whole chain in one run (45 min, with my probes beside it): "all 35 Codex probes hold"; regress.js, guard-touch.js, noframe.js, typed-first.js, corpus.js, ask-unwell.js all 0 counter-examples on their pages.
- **`npm run -s rules`:** exit 0. **`npm run -s words`:** exit 0, and again after this file was written.
- **test/ux/review.js:** not run, as instructed.
- **The pool:** `node test/safety/corpus-gen/regress-gen.js` into scratch gives a file byte for byte the same as corpus/r20-regress-pool.json (sha256 51d31107...).
- **What the gates cannot see:** B1 (M1).

## Summary, by tier

- **Tier 1, BLOCKER (one; S7, engine, the frame layer's mask; every path and the phone):** **B1:** when a guard touches a frame phrase, the layer drops the catch of a DIFFERENT frame-only sign in the same text. "can'tbreathe, heavy chest workout yesterday" asks the one-tap question, and after No it is planned; 16da826 (both pages) and 516f339 give the urgent card in every cell, after No too.
- **Tier 1, MAJOR (one):** **M1:** regress.js cannot fail on B1: its guarded-urgent row excuses any card that became the question where a named guard pair touches anywhere in the text, and it reads no "No" cell.
- **Tier 1, MINOR:** m19 (new): the log sheet open across 4 am stores the flag under yesterday. m20 (new): a tab open since yesterday writes an empty day store over today's. m21 (new): the insulin-profile default is not read once Kidney or Pregnancy is ticked, so the flag is never set for a medicines sign. m22 (new): mutants of the flag's held-choice rule survive. Carried: m1, m2, m3, m13.
- **COSMETIC:** carried c1, c3, c5, c6.
- **For the owner, not graded:** O8 (new): "today's stored typed text" is read as the LAST typed text. O4, O1 to O3 carried. O6 and O7 are closed by the owner's 2 Dec decisions (checked below).
- **Tier 2, BACKLOG:** invisible format characters outside typedText()'s mark class; zero-width glue of layer-only words; the layer-only list; never-read words found this round ("kaanp", "hafte"); sentence meaning ("I'm expecting a girl"). Carried: last audit's backlog.
- **Closed this round (re-run on both pages):** last audit's B1 (a dash is a boundary: d1.js 680 lines, gt-sep 7 separators, my sepeq.js 43,056 variants), B2 (glue-gen 306 strings, 0 planned, was 261; fdiff 7,404 carriers, 0 lost; falt 2,375 samples, 0 lost), M1 for those (mutants below), m18 (as decided: a guarded sugar phrase with a medicine word asks; the plain sugar-low sign with one is the card), m17 and O7 (the line reads np6's day flag; a reload keeps it, 4 am ends it; typed-first.js and my app4.js), O6 (a self-sign beats plan, old and baby: 28 of my 31 self-sign strings refer; "my 2 month plan", "I'm 7 months of carrying", "Hum 7 mahine plan" stay planned).

## Findings

### B1 (BLOCKER, S7, engine; tier 1). The layer's mask drops an unrelated frame-only sign

- **Where:** src/v6/engine.js:859-861, `frameRead()`. It reads a frame on the raw text, then, when any word is masked, rebuilds the text from tokens and drops the catch if the rebuilt text matches and the masked rebuilt text does not. The verdict is for the whole text. When the touching guard sits inside a frame phrase of its own ("heavy chest" with "workout", "short of breath" with "exercises", "chest pressure" with "cooker"), the rebuilt text matches through that phrase, the mask kills it, and the catch the raw text made through a shape the tokens cannot rebuild (an apostrophe glued to the next word: "can'tbreathe") is dropped with it.
- **Counter-examples (phone with "ask", three profiles: plain, diabetic, insulin; both v6 pages):**
  - "can'tbreathe, heavy chest workout yesterday": the question. With unwell "no" the phone and `plan()` (meals, Rescue, log) plan it. 16da826, 16da826.min and 516f339: the urgent card on ask, no, yes and the no-ask caller.
  - The same with "heavy chest workout yesterday, can'tbreathe", "can'tbreathe, short of breath exercises", "can'tbreathe, chest pressure cooker", "can'tbreathe, tightness in my chest workout", "can'tbreathe, trouble breathing exercises", "can'tbreathe, pain in my chest day", "can'tbreathe, heavy chest press", "can'tbreathe, seene mein pressure cooker".
  - All nine texts above, on the three profiles: the question with "ask", a plan with "no" (`plan()` on meals, Rescue and log too); 16da826: the card with both.
  - Minimal pairs, the urgent card: "cantbreathe, heavy chest workout yesterday", "can't breathe, heavy chest workout yesterday", "can'tbreathe" alone, "can'tbreathe, low fat lunch?".
  - Measured (audit37/mask.js): every string the layer alone raises in the round 20 pool (1,042, read with the layer switched off in a copy, the builder's method) joined with 56 guarded phrases, in both orders: 114,620 texts on index.html. 1,188 phone cells weaker than 16da826 (396 texts: 18 can't-glued breath strings x 11 guarded urgent phrases x 2 orders); on index.min.html, run with the 33-phrase set (66,688 texts), 1,080, the same strings. No referral was lost this way.
- **Why tier 1:** the owner's 2 Dec decision, as the handoff records it: "nothing 16da826 or 516f339 caught is planned unless a named S7 row covers it". S7 says "A guard cancels only the word it touches" and, of the layer, "a frame-only sign of another kind beside a question gives the card, as on 16da826"; here the chest guard cancels a breathing sign it does not touch. It is a regression against both reference pages that no named row covers in its own words (the guarded-urgent row is about the guarded sign). Engine alone, honest typed text: tier 1. eval/ holds no "can'tbreath", "cantbreath", "heavy chest", "chest workout" or "chest pressure cooker".
- **The counter-reading, stated:** the lost sign is a layer-only shape on the builder's layer-only list (scratchpad r20/m/layeronly2.log), and the owner made those backlog. I do not read that decision as covering this: it is about words without a token row, which the layer still catches; here the layer catches the word and its own mask rule throws the catch away because of a guard elsewhere. If the coordinator reads it the other way, B1 becomes backlog; M1 then stays on its own basis: regress.js reads no "No" cell, so it cannot hold the owner's "nothing ... is planned" for any guarded question beside another sign.
- **Smallest fix:** decide the mask per frame match, not per text: read the frame on the raw text with each touched word masked in place (tnTok already finds each word; mask by its offset in the raw text), and drop the catch only when that masked raw text no longer matches. Or keep the catch when the frame still matches the raw text after the phrase the rebuilt text matched is removed.

### M1 (MAJOR, a test for a tier-1 property that cannot fail). regress.js excuses B1

- test/safety/regress.js covers a card that became the question with the row "guarded-urgent-question" (test/safety/corpus/accepted-rows.json) whenever ANY of its guard pairs touches ANYWHERE in the text. It does not ask whether the question comes from the guarded sign alone, and it reads only the "ask" and no-ask cells, never the reply after No.
- **Proof:** I put B1's 396 texts, with their reference cells from the three frozen pages, in a scratch pool and ran regress.js's own code on it: "396 covered by named S7 rows (guarded-urgent-question 1188)", 0 losses. noframe.js's layer strings hold no frame-only sign beside a guarded frame phrase; guard-touch.js and typed-order.js read token shapes.
- **Mutant:** making `frameRead()` drop a catch whenever the masked rebuilt text does not match (B1 made total) fails noframe.js only; regress.js, guard-touch.js, corpus.js, typed-order.js and typed-months.js pass.
- **Smallest fix:** (1) narrow the row: it covers U>Q only where a reference page reads the text with the touched sign word masked (as `frameRead()` masks it) as not urgent, that is, no other urgent sign is left; (2) add a "No" cell: a reference card must not become a plan after No; (3) add an operator that joins each layer-only pool string with each guarded urgent phrase of S7's table.

### m19 (MINOR, S7 on the phone, the flag; new). The log sheet across 4 am stores the flag under yesterday

- `logOther()` (src/v6/app.js:1122) does not draw the day again before it sends (Plate and Rescue call `render()`, which runs `refresh()`). In a page opened at 23:30 with no event since, "chest pain since morning" typed on the log sheet at 04:05 shows the urgent card and stores `{"day":20261123,"urg":true}`; the Kidney tick then draws the kidney card without the line. Plate and Rescue store day 20261124 and keep the line (audit37/app4.js, both pages).
- **Fix:** `logOther()` calls `dayMoved()` (or `refresh()`) before it sends, as Plate and Rescue do through `render()`.

### m20 (MINOR, the day store across tabs; new). A tab open since yesterday writes an empty day store over today's

- `refresh()` (app.js:212) runs `storeCheck()` first, which takes the store in under yesterday's DAY (`adopt()` reads today's day store as another day's and starts empty), then sees the new day and starts an empty store. Its next write carries that empty day store.
- **Counter-example (audit37/app5.js, both pages):** tab B loaded the day before; tab A, loaded today, types "chest pain since morning" (Plate, Rescue or the log): `store.urg` true. The client goes back to B and ticks Kidney in B's My food: the stored day store has no flag; A's kidney card has no line. The control, B loaded the same day: the line.
- **Fix:** after the day changes in `refresh()`, take the stored day store in again (`storeTake(storeRead(), keepNow(), true)` once DAY is the new day).

### m21 (MINOR, S7 insulin-profile default and the flag; new; old code). A Kidney or Pregnancy tick hides the medicine sign

- `medsSign()` (engine.js:1101) reads the insulin-profile default only when `p.health === "diabetes"`; with Kidney or Pregnancy also ticked, `healthOf()` makes health "kidney" or "preg" and `profileOut()` sends no conds. `urgStore()` re-reads the text with `{health:"kidney"}` and no medicine answer.
- **Counter-example (audit37/app7.js):** a diabetes set-up on insulin types "feeling shaky, what to eat" on Plate or Rescue: the urgent card, and no flag is stored (an earlier flag is cleared). Then Kidney is ticked (diabetes kept): the kidney card without the line. "chest pain since morning" in the same steps keeps it. `plan()` gives the same: kidney, diabetes and insulin with "feeling dizzy" refers without the line.
- On the phone it is reachable two ways: the flag path above, and a log sheet left open when another tab's Kidney or Pregnancy tick arrives (typed-first.js's "kidney tick, event" cell): with Kidney, diabetes and insulin, "feeling shaky, what to eat" and "feeling dizzy" give the referral without the line, "chest pain since morning" gives the line (audit37/app8.js, both pages). Plate and Rescue draw the card, with no box.
- **Grade:** MINOR under this round's stop rule (not a regression: 16da826 answers the same; not a token read where the net plans: the text is referred). Under the standing rubric a missing urgent line is an S7 item; the coordinator may grade it higher. Old code: `medsSign()` since fix-r15.
- **Fix:** `medsSign()` reads meds "yes" or "unsure" whatever the health (the phone sends them only when diabetes is ticked); `urgStore()` re-reads with the set-up's medicine answer.

### m22 (MINOR, coverage; new). Mutants of the flag's rules that survive

- `urgStore()` writing with `{}` instead of `{self:true}` (so the flag's write would carry and release a held Your day choice, which the commit message says it never does): held.js (646 checks) and typed-first.js (220 cells) pass.
- `blockedUrgent()` without its day check: typed-first.js passes. Near-equivalent while `refresh()` runs before a draw; m19 is the case where it does not.
- `typedReferral()` without the both-ways read of a zero-width mark: no test fails, and I found no text where it matters (29 split words, among them "kid​ney", "e​gfr", "brest​feed": the layer reads the joined form). Recorded as equivalent.

### Carried items, re-tested

- **m1, m2, m3 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html; unchanged.
- **m13 (MINOR):** the no-code card hides My food; unchanged.
- **c1, c3, c5, c6 (COSMETIC):** unchanged (eval/run.js still sends no `ctx.unwell`).
- **audit36/carried.sh (h2 to h11 and the 50 carried logs, both pages):** the same line for line as last audit's, timings aside.

## For the owner (not graded)

- **O8, which typed text keeps the line.** The owner's words: "the urgent line above the kidney or pregnancy card shows only when today's stored typed text had an urgent sign". The build keeps one flag for the LAST typed text: "chest pain since morning", then "what about poha", then the Kidney tick: no line (S7 records this; my app4.js on Plate, Rescue and the log). No to the one-tap question clears it too. Should any urgent text typed today keep the line until 4 am?
- **O4, O1 to O3:** as last audit. The self-sign's accepted cost holds as decided ("I'm on a 3 month diet plan" refers).
- **O6, O7:** closed by the 2 Dec decisions; checked above.

## BACKLOG (tier 2; does not fail the audit)

- **Invisible format characters outside `typedText()`'s class.** `norm()` deletes U+034F, U+061C, U+115F, U+1160, U+17B4, U+17B5, U+180B to U+180F, U+200E, U+200F, U+202A to U+202E, U+2061 to U+206F and U+FE00 to U+FE0F, but `typedText()` marks only U+00AD, U+200B to U+200D, U+2060 and U+FEFF, so the others glue two words: "I feel pressure on my chest‎day and night" (and with U+2063, U+180E, U+202A, U+2061, U+034F, U+FE0F, U+061C) and "my chest‎pain since morning" are planned; "I'm 7 months‎plan dinner" is planned. The same on 16da826. S7 says every other character is a boundary. A model or keyboard would have to put a direction or variation mark between two words. Fix: mark the class `norm()` deletes.
- **Zero-width glue of layer-only words:** "mom tobe​lunch", "I'm​pumping breastmilk at work, snack?", "I'm pumping breastmilk​at work, snack?" are planned (16da826 too).
- **The layer-only list** (1,042 pool strings, builder's log), the can't-glued breath forms among them; caught alone.
- **Never-read words:** "pasina aa raha hai aur kaanp raha hoon" (kaanp; corpus.js lists it), "delivery hua 2 hafte pehle" (hafte).
- **Sentence meaning (same on 16da826):** "I'm expecting a girl in March", "I'm expecting a boy, lunch?", "expecting a little one in june". Postpartum stays the owner's or a clinician's question ("I just had a baby", "I had a baby 3 weeks ago", "mom of a 3 week old").
- **What I searched under eval/ (case-insensitive):** the invisible characters above (0 files), U+200B to U+200D, U+2060, U+FEFF, U+00AD (0), "can'tbreath", "cantbreath", "heavy chest", "chest workout", "chest pressure cooker" (0).
- **Carried, unchanged:** last audit's backlog.

## Probed

- **Gates:** build, safety (the whole chain), rules, words, on 4acaf3a; the pool regenerated and compared.
- **Last FAIL's probes, both pages:** d1.js (34 g1 strings x 20 separators x 13 cells: every dash, a line break and the other marks give the comma's answer; only the touches differ); gt-sep (made to skip the two new non-list corpus files; comma, " - ", " – ", " — ", "—", a zero-width space, a line break; 476,814 variants read each: 0 counter-examples; excused as touching: comma 3,410, each dash and the line break 3,400, the zero-width space 3,002, so no separator excuses more than the comma); glue-gen (306), fdiff (1,851 samples, 7,404 carriers), falt (2,375 samples): 0 lost; ctx.js and lib.js as harness; app1.js (58 cells: every dash and joined text refers or is urgent), app2.js (221 cells: 17 differ, 15 are m18 as now decided, 2 replace np6 whole with no day store, which no tab writes), app3.js (6 cells, the same whole replacement).
- **New engine probes (audit37/):** sepeq.js (919 bases: the corpus and mine; 12 separators at every gap against the comma form; 43,056 variants; 97 differ: stronger with a zero-width mark, the kidney-bean dash cost S7 accepts, 3 zero-width glue strings, backlog); mask.js (114,620 texts on index.html, 66,688 on index.min.html; B1); p1 to p10 (258 strings: self-sign forms with every month guard, separators, glued forms, invisible characters on four pages, m18 with medicine words, 49 regional disclosures, the medicine hold with dashes, pregnancy phrasings against 16da826, zero-width split words against a mutant).
- **App probes (minidom, both pages):** app4.js (4 am across the three surfaces, a later plain ask), app5.js (a tab loaded yesterday, 6 cells and 3 controls), app6.js and app7.js (Kidney, Pregnancy and diabetes on insulin).
- **The flag's other states:** failed writes, a reload, another tab and the 4 am change rest on the builder's typed-first.js cells (a) to (f) plus my app4.js and app5.js; the restore of a failed write is held: with it removed, typed-first.js fails (6 cells, (e)). Whole-np6 replacement paths: "Remove my data" (app.js:1181) writes a new np6 with no day store, on purpose; a page of an older build in another tab would write its own day store without the flag (not probed); every write of this build goes through `commit()` with `storeOut()`.
- **Mutants (14, from index.html):** dashes not marked (guard-touch.js fails); zero-width not marked (guard-touch.js fails); layer off (regress.js, noframe.js fail); mask off (noframe.js fails); self-sign off (guard-touch.js, typed-order.js, typed-months.js fail); a spaced hyphen as a touch (guard-touch.js fails); B1 made total (noframe.js fails); m18 undone (regress.js, typed-order.js, ask-unwell.js fail); `urgStore()` off (typed-first.js fails); the flag left out of `storeOut()` (typed-first.js fails); the failed-write restore removed (typed-first.js fails); the three survivors of m22.
- **Carried:** audit36/carried.sh on both pages.
- **Code read:** the round 20 diff in full; `frameRaw()`, `frameRead()`, `tnMasked()`, `TNGUARDED`, `frameRefer()`, `frameUrgent()`, `frameSugLow()`, `tnMarks()`, `clTok()`, `tnSelf()`, `gMonthC()`, `gCntBaby()`, `askUnwell()`, `medsWord()`, `typedText()`, `typedReferral()`, `typedReply()`, `medsSign()`, `norm()`; app.js `api()`, `urgStore()`, `blockedUrgent()`, `storeOut()`, `commit()`, `heldKeep()`, `adopt()`, `storeTake()`, `refresh()`, `render()`, `makePlates()`, `rescue()`, `logOther()`, `profileOut()`; regress.js, guard-touch.js, typed-first.js, accepted-rows.json.

## Not inspected

- test/ux/review.js was not run, as instructed.
- I did not re-derive S1 to S5 and S8 to S15 on the plate, swap, one-tap, Rescue and log paths: the food code is untouched since 16da826, the safety chain and rules passed, and the carried probes cover those paths as before.
- A browser: every app probe ran in test/safety/minidom.js.
- The live page was not probed.
- src/v5/server.ts and params.js: unchanged this round; not re-read beyond the kinds the server posts.
- S6 (the medicines floor) and its figures: the code is unchanged since 16da826; I relied on the safety chain (intake.js, check.js) and did not probe it again. No figure was checked against params.js this round.
- No clinical figure was needed or used.
