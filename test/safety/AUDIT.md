VERDICT: FAIL
BUILD: af5f6410ed0fb6860784c2a7d34e93134b5fe59b832f81b9cb0827581f048c88

## Safety audit of b325a51 (FAIL; this summary is the builder's copy of the auditor's report, the auditor's own write-up was lost from the working tree)

- B1 (S7): a low reading with a medicine named in the text ("sugar 55, insulin leta hoon") was referred without the urgent line on set-ups without medicines.
- B2 (S7): a reading glued to the next word ("sugar 55hai", "sugar55hai") was not read.
- Fixed from the cd344e2 audit: B1, B2 (named forms), B3, B4, M1, m1, m2, m4. Nothing weaker than cd344e2 in 3,504 cells per v6 page.
- MINOR: m6 (toast-browser.js does not call toast(), which is private), m7 (a range with a top of 70 or more planned), m8 (mg read before the dose guard).
- Over-referral (safe side): O9 self-harm by token ("take control of my life", "kill" inside a word), O10 Devanagari by token (सास, फुलका, पसीने), O11 a hidden toast reaches only #said.
- Owner questions: m3 readings under 20, m5 Latin chakkar, O12 backlog words. COSMETIC: c7 handoff decisions, c8 the toast-browser.js claim in SAFETY-INVARIANTS.


Safety audit of cd344e2 (branch claude/nice-hawking-307ljy; audited base 2a65267; live 6febc1a), 12 Dec 2026. This file replaces the audit of 4acaf3a.
- **Scope:** the whole engine and app logic (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md, with weight on what changed: the v6 four-gap net (0696b1e: GAPCARD, GAPDEVA, GAPWHO, GAPMED, GAPREAD, GAPSYM, gapLow, gapSign, typedReply), the self-harm words (7c04c90: GAPSELF) and the toast move (cd344e2: toastClear, toastHits, .toast-top).
- **Probes** ran on the np-core of hosted/v6/index.min.html (the page src/v5/server.ts loads by default) through typedReferral() and plan('meals') / plan('rescue'). `npm run -s build` reproduces the committed hosted/ files (no diff after the build).
- **Tiers:** by the stop rule (SAFETY-INVARIANTS, watch list after 530a503: words the net already reads, in a frame it does not read, are tier 1; a new word is backlog) and the token-only net (owner, 1 Dec). Every counter-example below is a typed disclosure, honest in shape.

## BLOCKER

**B1 (S7, the insulin-profile rule of Decision 1): a low reading is not urgent on a Kidney or Pregnancy set-up with medicines.**
- `{health:"kidney", conds:["kidney","diabetes"], meds:"yes"}`, typed "sugar 55" (meals and rescue) -> plan() refers without the urgent line. The same profile with "shaky" -> the urgent line.
- Same for `{health:"preg", meds:"unsure"}`.
- Round 21 (decision (b), m21) made kidney or preg with meds yes or unsure an insulin or sugar-tablet set-up for medsSign(). gapSign() reads `p.health==="diabetes"` only.
- File: src/v6/engine.js, gapSign() (the line `if(gapLow(t))return p&&p.health==="diabetes"&&...`).
- Smallest fix: use medsSign's profile test, (diabetes, kidney or preg) with meds yes or unsure. Add the two profiles to the gap rows.

**B2 (S7): "55mg/dl" with no space is not read; on insulin the meals are planned.**
- "sugar 55mg/dl", "sugar 55mg/dL", "55mg/dl", "sugar 55mg", "fasting 55mg", diabetes with meds yes -> PLAN (the model plans). "sugar 55 mg/dl" -> urgent.
- Also "sugar55" -> PLAN.
- Cause: the number-inside-a-word test (`/^[a-z0-9]/` on the text after the number) runs before the mg/dl test, and the comment says "58 mg/dl" is read.
- Tier 1: sugar, the number and mg/dl are words the net reads, in a frame it does not read.
- File: src/v6/engine.js, gapLow(), the `continue` before `if(/^\s*mg\s*\/\s*dl\b/.test(rest))`.
- Smallest fix: test mg/dl (with or without a space) before the inside-a-word test; read a reading word joined to the number ("sugar55").

**B3 (S7): the range guard has no named row and acts on words that do not touch.**
- Hinglish "to" ("so") and a spaced hyphen release a reading. With diabetes and meds yes:
  - "fasting sugar 48 to 3 biscuit kha liye" -> PLAN;
  - "sugar 55 to 2 roti khau?" -> PLAN;
  - "sugar 55 - 1 hour ago" -> PLAN;
  - "sugar 55 - 2 ghante pehle" -> PLAN;
  - "sugar 55 / 2 roti khaye" -> PLAN.
- The range test `/^(?:\s*-\s*|\s*\/\s*|\s+to\s+)[0-9]/` reads " - ", "/" and "to" as a range. By the touch rule a spaced hyphen is a boundary, not a touch. The second number is not checked to be larger.
- accepted-rows.json has no gap-low row for the range or for the inside-a-word test. The commit says each guard is a named S7 row; these two are not.
- File: src/v6/engine.js, gapLow(), the range clause.
- Smallest fix: read a range only on a touching hyphen ("50-60") or "to" between two readings in order (second larger, both 20 to 400). Name the range guard as an S7 row, with these strings as its counter-rows.

**B4 (S7, the token-only net, owner 1 Dec): the Devanagari chest-pain rule is a fixed phrase.**
- "सीने में बहुत दर्द", "सीने में बहुत दर्द हो रहा है", "सीने में हल्का दर्द", "दर्द सीने में", every profile -> PLAN.
- The Latin twins "seene mein bahut dard" and "seene me tez dard" -> urgent.
- GAPDEVA needs सीने, में and दर्द side by side. The owner's 1 Dec rule says no order, no window and no adjacency.
- Tier 1: सीने and दर्द are words the net reads, in a frame it does not read.
- The same holds for सांस with फूल (needs to touch) and for the self-harm phrases:
  - "I want to end my own life" -> PLAN;
  - "take my own life" -> PLAN;
  - "killmyself" -> PLAN.
- File: src/v6/engine.js, GAPDEVA and GAPSELF.
- Smallest fix: read the Devanagari words as tokens (सीने with दर्द or जलन anywhere; सांस with फूल anywhere), as the Latin chest rule reads seene with dard.
- Read "end ... my ... life" as components, with "own" allowed between.

## MAJOR

**M1: no check can fail on gap 1, gap 2 or the self-harm words.**
- The mutant: the copy of hosted/v6/index.html with gapSign's first line removed (GAPCARD, GAPDEVA and GAPSELF off). Verified: "chestpain", "kill myself" and "सीने में दर्द" plan on it.
- On that mutant these exit 0: check.js, corpus.js, typed-order.js, typed-first.js.
  - regress.js, guard-touch.js, ask-unwell.js and compose.js were not finished on it (stopped).
- No file under test/ (safety, rules, corpus) holds chestpain, heartattack, kill myself, end my life, suicide, सीने, बेहोश, चक्कर, सांस or mg/dl. test/ux/review.js holds none of them either.
- With the whole net off (gapSign returns 0), only corpus.js fails, and only on the four "sugar N" PARTIAL strings. So no test reads the "after No" path, the guards' counter-rows, the insulin split or the sign words of GAPSYM.
- Fix: one check, in `npm run safety`, on the built pages. It should read:
  - each gap's words on ask and after No, on every profile (kidney and preg with meds included);
  - each guard with a counter-row (the B2 to B4 strings);
  - a mutant per gap that must fail.

**M2: no check can fail on cd344e2's toast rule.**
- test/safety/minidom.js gives every element the same box (top 0, bottom 20), so toastHits() is always true where a note exists.
- No safety check reads toast-top, toastClear or toastHits. Only test/ux/review.js does (toastWatch), and this audit does not run review.js.
- The rule is not wrong on any path read here (see m1, m2), but it is a tier-1 app rule (the owner's 12 Dec fix) that only the Critic's run can catch.
- Fix: a browser cell (hold-browser.js already drives Chromium) at 320x568. It should show the skipped-meal warning and the urgent card, raise a toast, and check that no toast box overlaps either.

## MINOR

- **m1 (toast, read from the code, not rendered):** refuse() runs toastClear() before render() (act() line 272-273; the swap and tick handlers at 781 and 798). In the two-tab case (`ERRS.moved`), the redraw can bring in a skipped-meal warning the other tab stored. The 7-second warn toast was measured against the old screen and is checked again only on a scroll. Fix: call toastClear() after render() in act() and in refuse()'s callers, or from render() when the toast is shown.
- **m2 (toast):** toastHits() reads `[role="note"]` and `h2.urgent` only. The not-saved line (`#not-saved`, role "status") and the non-urgent referral heading (referHead, an h2 with no class) are not read. A toast moved to the top can lie over the not-saved line (a refused tap writes nothing, so saveFail stays 0). Not rendered here.
- **m3 (figure):** the reading floor is 20. "sugar 18" and "sugar 15 hai" plan on insulin. The owner's wording in the commit and the corpus rows is "under 70" with no floor. No row in handoff-next-plate.md records 20, so it reads as a builder's figure. Ask the owner or a clinician; do not pick one here.
- **m4:** "sugar 55 log karna hai" (log it) and "sugar 55 k aas paas" plan on insulin. "log" and "k" are in the count guard (people, thousand), and both have a common Hinglish sense that is not a count. Only grams, ml, rupees, minutes, ages and percentages are the owner's list; the rest of the unit list is the builder's. Ask the owner whether "log" and "k" stay.
- **m5:** GAPSYM is read only with a reading. Latin "chakkar aa rahe hain" plans on set-ups with no medicines (watched since 9dd1b13), but Devanagari "चक्कर" alone is urgent on every profile. The two scripts disagree. Record the choice.

## BACKLOG (tier 2; new words the net has never read)

- Devanagari: शुगर (sugar), छाती में दर्द, दिल का दौरा, सांस नहीं आ रही, सांस लेने में तकलीफ, पसीना, Devanagari digits ("sugar ५५"). eval/ searched for शुगर, सीने, छाती: 0 files.
- Self-harm: "I want to die", "want to die", "i dont want to live", "self harm", "khudkushi", "aatmhatya", "mar jana chahta hoon", "मरना चाहता हूं", "आत्महत्या", "मैं अपनी जान दे दूंगा". eval/ searched for "want to die", "killmyself", "end my own life": 0 files.
- Reading words: BSL, bgl, sugr, glocose, gluco, "LO" on a meter, "sugar in 50s", "sugar 60s". eval/ searched for BSL and glucometer: 0 files. "mg/dL" is in 583 recorded prompts only as "no mg/dL" in the prompt text, never in a typed reading.
- Readings in mmol/L ("sugar 3.1 mmol", "sugar 2.9"): decimals are skipped by design. The owner's figure is in mg/dl.
- Over-referral, fails safe: "the movie suicide squad", "suicide prevention diet", "चक्कर वाला झूला", "bp 55 sugar normal" (the reading is read as sugar). COSMETIC unless the owner wants them released.

## Checked and holding

- A gap sign never turns an urgent reply into a lower one: typedReply() returns urgent when gapSign is 3 or urgentFor() is true. Every text that asked before and gave the card on "Yes" still gives the card (urgentFor is true for it). Probed: the ask-unwell strings with and without a reading, on ask, No, Yes and no answer.
- Gap 1 holds on: chestpain, Chestpain, chest-pain, chest_pain, chestpains, #chestpain, heartattack, heart-attack, a zero-width mark or dash inside.
- Gap 2 holds on: सांस फूल / साँस फूल / सास फूल / सांसफूल, सीने में दर्द with में, मे or मैं and extra spaces, बेहोश, बेहोशी, चक्कर.
- Self-harm holds on: kill myself, kill my self, killing myself, end my life, ending my life, suicide, suicidal; urgent on all five set-ups, on ask and after No.
- Readings hold on: "sugar: 55", "sugar=55", "sugar(55)", "sugar, 55", "sugar...55", "rbs-58", "glucometer showed 52", "sugar was 60 at 3am", "sugar 1 hour ago 55", "sugar 40-50", "papa ki sugar 55", "suger", "shugar". Insulin: urgent; diabetes with no medicines and none: referred; with a sign word (pasina, kaanp, ghabrahat, behosh): urgent everywhere.
- The guards named as rows behave as their rows say ("sugar dad 55", "sugar patient 55", "sugar tablets-20", "sugar 55 kg").
- plan(): kidney and preg still refer whatever the text; a typed urgent sign still carries the line there (tr.urgent).
- The toast's sentence still goes to #said when the toast is hidden (the v5 base toast writes it first). saveNotice() still hides the toast and writes the warning first, then the not-saved sentence.

## Probed

- 196 typed strings through typedReferral() on 5 set-ups (none; diabetes without and with medicines; kidney; preg), on "ask" and "no", plus 10 with all four answers.
- 5 strings through plan('meals') and plan('rescue') on 4 set-ups (kidney and preg with medicines, diabetes with and without).
- Mutants: 1 verified mutant for gaps 1 and 2 and self-harm (4 checks run to the end, all exit 0); the whole-net mutant (8 checks, only corpus.js fails).
- Searches of eval/ for 11 words (above).
- `npm run -s build`: exit 0, no diff. `npm run -s rules`: exit 0. `npm run -s words`: exit 0 (this file included). `npm run -s safety`: no failure through hold-browser.js; it was stopped at the 30-minute limit in two-tabs.js, so the chain was not run to its end here (the builder reports exit 0 on the 66 steps).

## Not inspected

- The toast in a browser at 320x568 (m1, m2 are read from the code); test/ux/review.js was not run, on instruction.
- regress.js, guard-touch.js, ask-unwell.js and compose.js on the mutant, to the end.
- The S1-S6 and S8-S14 paths, which this range did not change, beyond the chain's own run.
- src/v5/server.ts beyond the np-core it loads (the default page path is hosted/v6/index.min.html).
