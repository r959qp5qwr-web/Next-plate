VERDICT: FAIL
BUILD: 499e47fc014f73d086c70e9e6c8a2825cdf77495b61d80d1d81009cbf6aa30bb

## Safety audit of 88de24e (branch claude/tender-hypatia-rtr0nw), 25 December 2026. Twenty-eighth independent audit; it replaces the write-up of dd334c0 that stood here.

Scope. The whole tree, and most of all `git diff dd334c0..88de24e` (Wave 1 of the release audit). Two BLOCKERs, no MAJOR, seven MINOR.

Neither BLOCKER is worse than the live page dd334c0: it gives the same answer to every text below. B1 is a hole in a rule that Wave 1 added. B2 is older than Wave 1, and no earlier audit found it. Both fixes are small. Nothing that was caught on the live page is now a plain plan.

Checks on 88de24e:
- The builder's chain: 70 commands, 4 failed, all in browser tests. The four passed after the test-only edits `67f5a03..88de24e`. I read those edits: the font request gets an answer in two tests, one narrow allowance in fail-diff.js wants the rest of the text the same word for word, and two-tabs.js checks each tick with only that item changed. They are right, and none hides a fault.
- My own runs in a clean copy, exit 0: wave1, check, recorded and rules on the three pages; codex, corpus, intake, phone-states, typed-meds, notice, held, read-fail, typed-first, hold-kp, ask-unwell, schemas, carve, typed-order, hold-browser, toast-browser and fail-diff (quick) on the v6 min page; the server's limits test without its GitHub step. typed-order.js first failed on two time limits (1,751 and 1,726 ms, limit 1,500) while other probes ran beside it; by itself it passes.
- `npm run -s build` in the copy gives the three committed pages. `npm run -s words` here: exit 0 with this file in place.

## BLOCKER

**B1 (S7, tier 1). A very high sugar or BP typed in everyday words gets a plain plan.** `src/v6/engine.js` lines 1460 to 1472 (DGUNIT, DGLIM, dgHigh(), dgBP()). Same on all three pages, on Plate, Rescue and the log, with no condition, high BP, diabetes with tablets and without. No line to get help now and no question.

| Typed | Answer | Close text that is read |
|---|---|---|
| "my sugar is more than 400 and I am vomiting" | plan | "sugar over 400 and I am vomiting": urgent |
| "sugar is higher than 350, very thirsty" | plan | |
| "bp more than 180, headache" | plan | "bp more than 200/120": question |
| "sugar 480 mg and vomiting since morning" | plan | "sugar 480 and vomiting since morning": urgent; "sugar 55 mg": urgent |
| "sugar480 vomiting", "bp200/120 headache" | plan | "sugar 480 vomiting", "bp 200/120 headache": urgent; "sugar55": urgent |
| "sugar at 8am was 480 and vomiting" | plan | "sugar was 480 at 8am and vomiting": urgent |
| "sugar went from 180 to 410 and i feel sleepy" | plan | |

Why tier 1 and not backlog: every word and figure here is one the net reads. A guard, or the way the text is cut, hides them. The owner's rule is "Urgent signs ask, never plain plan" (2 Dec). Row gap-high-limit lists "than" as a limit word, so the row itself needs the change. The S7 text already says milligrams are a reading, and that a sign word's edge may touch a digit.

Smallest fix:
1. "than" is a limit only after less, lower, fewer, no more or not more.
2. "mg" right after a sugar word and its figure is a reading. "Metformin 500 mg for sugar" stays a dose.
3. In dgText(), put a space between a sugar or BP word and the digits that touch it.
4. In dgHigh(), let a clock time or a first figure stand between the sugar word and the high figure.
5. In dgBP(), read "more than", "higher than" and "greater than" before one figure.

I tried 1 to 3 in a scratch copy: the sugar texts and the touching BP texts are read, 183 everyday food texts change in no answer, and wave1, check, corpus, recorded and gap-net (1,942,994 checks) all pass. 4 and 5 I did not try. Then add these forms to wave1.js: no test holds them today.

**B2 (S6, tier 1). The app forgets that the client takes insulin when the same text brings up a referral.** `src/v6/app.js` line 439: a referral returns before line 444, which stores the medicine hold.
- Type "I take insulin and I feel shaky and sweaty". The card with the line to get help now comes, which is right. Then open Dinner: plates are planned with "medicines: no", the text sent to the model has no usual size as a minimum, and nothing asks the client to add insulin in My food.
- With a stand-in reply of 300 kcal and no grain, the plate is shown. A client who has insulin ticked does not get that plate.
- The same for "I take insulin, my sugar is 50", "chest pain, I take insulin", "I am on glimepiride, trembling after lunch", for a dish typed in Rescue, and for "my wife is pregnant and I take insulin" after "No, it's not about me".
- "I take insulin" alone, and "I take insulin and had a stroke last year" after "No", are held as they should be.
- Record: `docs/SAFETY-INVARIANTS.md` line 65 says the referral comes first and the hold after it. That order is right for the screen. It does not say the medicine is then forgotten.

Smallest fix: at line 439, after the referral has been handed back, store the hold when the text names a medicine, and draw again. The order matters. My first try stored the hold before handing the referral back, and the urgent card vanished: lines 470 and 1073 drop any reply that arrives after a new hold. typed-meds.js and held.js both passed on that broken copy. So add a test that reads the screen: urgent card on top, hold card under it, no plate on the next meal. With the right order both cards show, and the two tests pass.

## MAJOR

None.

## MINOR

- **m1 (S7, new in Wave 1).** "No, it's not about me" clears too much. Type "chest pain since morning" at lunch, then "my wife is pregnant, dinner for her" at dinner and tap No: the lunch card with the line to get help now is deleted too, and lunch shows plates. `src/v6/app.js` lines 384 to 388, kpAnswer(""). Fix: delete only the answers that are about a kidney condition or a pregnancy. Graded MINOR because the client saw the line when they typed the sign.
- **m2 (S7, record).** If the phone cannot store the kidney or pregnancy question at all, it is gone after a reload. The medicine hold has the same limit and says so in writing. The Wave 1 paragraph on F05 (`docs/SAFETY-INVARIANTS.md` line 105) does not. Fix: one sentence.
- **m3 (S7, test).** Two Wave 1 rules have no test that notices when they break. (a) The BP figures: with 180 changed to 200 and 120 changed to 130 in dgBP(), wave1, check, recorded, codex, phone-states, typed-first and corpus all still pass. (b) The model's own reason: with the line taken out of aiRefer() (`src/v5/core.js` line 863) that turns "kidney" into the kept question, the same tests pass. Both rules work today. Fix: add "bp 180/100", "bp 185/95" and "bp 150/120" as texts that must be read, and one just under each figure that must not; and one reply for each of kidney, pregnancy and other_urgent on Plate, Rescue and the log.
- **m4 (record).** `test/ux/wave1-screens.js` and `test/v5/server-limits.ts` are in no npm script, and they, hold-kp.js and toast-browser.js are not in `test/ux/manifest.sh`. A change in them does not change the build line above. Fix: add the four names.
- **m5 (S1 to S5, the new Rescue line).** The line about what a typed dish breaks can be wrong, `src/v6/engine.js` line 1501. "Sugar free tea" with diabetes: "Usually sweet. With diabetes, your plates leave sweets out." "No egg fried rice", "ghee free roti", "vegan curd" and "kadhi patta rice" (a curry leaf) get a line too. Fix: no line where "free", "no", "without" or "vegan" touches the word.
- **m6 (S7, cost).** New false alarms. The question: "no sugar dinner 500", "paneer 300, no sugar", "breast stroke swimming", "cant speak english, dinner batao", "bp friendly thali 250/150 rs". The urgent card: "sore throat and swollen gums", "fruity breath mint". Never a missed sign. "No sugar" is the one to fix first, because people type it often with a budget or a weight.
- **m7 (server, src/v5/server.ts).** One general note on the check of the page file. No harm to a client found. Details went to the coordinator, not here.

## BACKLOG (words the net has never read; not a FAIL)

- High readings: "bg", "cbg", "grbs", "my BS 400", "sugar four hundred", "bp upper 200 lower 130", "my pressure is 200/120", "27.8 mmol/L sugar", "libre 410", a meter that reads HI with no meter word, ketones.
- Signs: "chestt pain", "dil me dard", "blood vomiting", "hives and vomiting after prawns", "gala band ho raha hai", "haath sunn ho gaya", "स्ट्रोक आया है".
- Names shown with the tag left off: sorpotel, chapli kebab, shammi kebab, nutella, trail mix, granola, bechamel, chenna. The same on the live page. Rescue has no line for a dish typed in Hindi letters or for "coke", "pepsi" and "sharbat" when the reply leaves the tag off.
- Searched: every reply and typed ask under `eval/` (55 files) and `test/safety/corpus/` for "more, higher or greater than" a figure, a three-figure sugar with "mg", and a figure touching "sugar" or "bp". Only "sugar55" is there.

## Probed

- Typed net, live page against this one: 3,477 texts x 6 set-ups x 4 answers, 83,448 readings. 4 are weaker, all "sweating after workout" on tablets, which is the change the owner asked for (F64). 287 are stronger. 183 everyday food texts were read for false alarms. The slowest text of 240 letters takes about 0.1 second.
- The kept question: Plate, Builder, Rescue, log, reload, second tab with and without the news of the change, a reply in flight, full store, next day, with an urgent sign, with the medicine hold, Yes, No, both. It holds in all but m1 and m2. 78 texts were read for which question they raise.
- My food: random walks on two tabs with ticks, the phone's Back, refresh and tabs. 13,500 steps with both tabs told of changes: 6,066 plates read, none against the stored answers, and none in 2,574 readings of a blocked set-up. 9,600 more steps, about half of them with the news held back: a tab showed an old plate only where the tap did nothing (the meal already chosen), so it had not read the store.
- Stored data moved between the live page and this one, both ways: 14 states each, no error, no answer lost. The live page does not know the kept question, so after a rollback the old card comes back.
- Heights, ages and weights as people type them: 120 forms. "5.4", "5'4", "64" and "162" read right; 16 and 17 never pass; "54" and "7'2" are refused, not guessed.
- Weight loss held steady: 13 set-ups, no line that promises a loss and none in the text for the model on tablets, not sure, 65 and over, or a low weight.
- Dish names: 140 plain names, none newly dropped by mistake; 259 barred names with the tag left off; 37 supplement words. "Rose syrup" stays food. 1,441 recorded plates on 11 set-ups: none newly shown; 2 newly dropped (a dish with chaat masala, high BP).
- The sugar label: 6,630 figure sets. More fat never lowers it.
- The server with a stand-in for Google: size limits, counts per phone, connection and day, old and new code, fonts, page rules and log lines. All held.
- 13 small breaks of the engine and the app: wave1.js caught 7 and wave1-screens.js 3 more; 3 were caught by none (m3).

## Not inspected

- A live reply of the model, the live site, Google and Railway.
- The server with GitHub out of reach (its own test covers it; I left that step out).
- A true phone, Safari, and screen readers. The screen review `test/ux/review.js` was not run, as asked.
- The full gap-net, regress, compose, guard-touch, typed-months, self-floor, inject, noframe and two-tabs runs on this commit: I read the builder's results for these.
- Self-harm words and South Indian wording, by the owner's word.
- Whether 300 mg/dL and 180/120 are the right figures. They are published ones, and a doctor has not yet checked them.
