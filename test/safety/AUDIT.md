VERDICT: FAIL
BUILD: be561c154a87b92c4f5712b73b9d4a90c67e6edd353dab6ff40bf0d6e7730abb

## Safety audit of 98f5147 (branch claude/tender-hypatia-rtr0nw), 25 December 2026. Twenty-ninth independent audit; it replaces the write-up of 88de24e that stood here.

Scope. The whole tree, and most of all `git diff 88de24e..98f5147` (the fixes for the last audit). Two BLOCKERs, no MAJOR, six MINOR.

- B2 of the last audit (the app forgot the insulin) is fixed. I could not break it.
- B1 of the last audit is half fixed. Every sentence I listed is read now. The same holes are open one step further on.
- One of the new guards hides a closing throat that 88de24e read. That is the second BLOCKER.
- Neither BLOCKER is worse than the live page dd334c0: it plans on every text below. Nothing the live page refers or asks about is a plain plan here, but for "sweating after workout" on tablets, which the owner asked for (F64).

## BLOCKER

**B1 (S7, tier 1). A very high BP or sugar, and vomited blood, typed in everyday words still get a plain plan.** `src/v6/engine.js`: dgText() line 1416, DGW line 1451, DGMGNOT line 1465, DGMEAL line 1472, dgHigh() line 1474, dgBP() line 1486. Plate, Rescue and the log, any set-up. I saw the plate and the "I had this" button on the screen for a text of kinds 1, 2 and 3. Every word and figure below is one the net reads in another order.

| Kind | Typed, and answered with a plan | Close text that is read |
|---|---|---|
| 1. One BP figure with an ordinary word before it | "my bp is still 200 and I have a bad headache", "bp this morning 200, headache", "bp level 200 and headache", "bp after tablet 210, headache", "bp 9:30 pm was 200, headache", "bp aaj subah 200, sir dard", "bp not coming below 190, headache", "बीपी सुबह 200 था सिर दर्द" | "bp is 200, headache" |
| 2. A dot or a slash that touches a word | "B.P.200/120 headache", "sugar...480...vomiting", "lips/tongue swollen after peanuts", "sudden arm/leg weakness", "sugar 480/vomiting" | the same with a space |
| 3. Two sugar figures with a slash, the way many people in India write them | "fbs/ppbs 210/410 vomiting", "sugar 310/480 very thirsty" | "fbs 210 ppbs 410 vomiting" |
| 4. "mg" and then a medicine or a mineral (row gap-high-mg) | with diabetes on tablets: "my sugar is 480 mg, tablets not working, vomiting"; any set-up: "sugar 380 mg, cholesterol 240 mg, feeling weak" | "sugar 480 mg and vomiting" |
| 5. A count and a food, or a bare hour, before the figure | "sugar after 1 roti and dal 480, vomiting", "sugar at 8 480, vomiting" | "sugar after 2 rotis 480, vomiting" |
| 6. Words between "vomited" and "blood" | "vomited a lot of blood", "vomiting with blood" | "vomiting blood" |

The figure alone has the same gap where the question should come: "sugar yesterday 250 today 380", "bp still 200", "sugar 210/410".

How wide it is: of 13,392 sugar sentences built from ordinary parts, 670 plan. Of 14,750 BP sentences, 4,812 plan, nearly all with one figure.

Why tier 1 and not backlog: the stop rule in `docs/SAFETY-INVARIANTS.md` (the frozen corpus, clause c) says that a filler, another order or punctuation between two words never turns a text that is caught into a planned one. Line 103 there also says a time or a meal in between is read. For BP it is not. I left out words the net has never read (see the backlog).

Smallest fix. I tried it in a scratch copy:
1. In dgText(), keep a dot or a slash only between two digits. Elsewhere it is a space.
2. In dgHigh(), read "210/410" as its higher figure when that is 300 or more.
3. In dgBP(), beside a BP sign, let up to nine words, counts or times stand between the BP word and one figure of 180 or more. The unit, price and meal guards still apply.
4. Beside a sign of being unwell, "mg" after "sugar is" or "sugar" is a reading whatever word follows it.
5. A meal that comes after "after", "ate" or "had" is not the figure's own meal.

With these, the sugar sentences that plan beside a sign go from 384 to 72 (all of them "at 8 480"), and BP keeps five odd shapes. 186 everyday food texts change in no answer. Of 78 texts with a small complaint, two get the urgent card for nothing ("high bp, headache, salad 200"). wave1, check and recorded pass. Not tried: kind 6, the bare hour, and the figure alone.

Close the class with one test, not with more sentences: take each caught text in wave1.js, put every filler and every punctuation mark between every two words, and fail on any plain plan. typed-order.js does this for the older signs, not for these.

**B2 (S7, tier 1, new in 98f5147). A closing throat is no longer read when legs or knees come next.** `src/v6/engine.js` line 1443 (throaten). The guard for "swollen gums" was put on "closing" and "tight" too.
- "throat is closing, legs are shaking", "throat closing, knees weak after prawns" and "throat tight, legs weak" got the line to get help now on 88de24e. Now they get a plan on Plate, Rescue and the log, with no condition or high BP (on tablets "shaking" is still read by the older net; the other two plan there too). The live page plans too. No test notices.
- "throat is swollen, legs also" went from the urgent card to the question. That is allowed.
- The same shape on speech, line 1426: "can't speak english or hindi properly since morning, face numb" was urgent and is now a plan.

Smallest fix: the guard for gums, feet and legs belongs to "swollen" and "swelling" only. I tried it: the throat texts are urgent again and "sore throat and swollen gums" still asks. For the language guard, do not apply it when "suddenly", "since", a numb or a weak word is in the text; I did not try that one.

## MAJOR

None.

## MINOR

- **m1 (S7, new since the live page).** One text with two things in it: "chest pain since morning, my wife is pregnant". The urgent card and the question come. After "No, it's not about me" the urgent card goes too, and the plates come back for that meal. `src/v6/app.js` lines 387 and 388. A card on another meal stays, as it should. Fix: keep an answer that is urgent, and take only its question away. MINOR because the client has read the line.
- **m2 (S1 to S5, the Rescue line).** One food left out silences the line for another. "Kaju curry no peanuts" with nuts left out, "Sugar free tea and gulab jamun" with diabetes, "Vegan burger and chicken wings" for a vegetarian, "Samosa and gluten free roti" with wheat left out: no line now, a line on 88de24e. "Lactose free milk" is dairy and gets none. `src/v6/engine.js` lines 1521 to 1525. The line still comes when the reply declares the food, and the live page has no such line at all. Fix: read each part of the name by itself, split at a comma, "and" and "aur"; let "no peanuts" cover peanuts only; take "lactose" out of the list.
- **m3 (tests).** Eight small breaks that no test noticed: the question on a dish dropped when the medicine hold is stored (`src/v6/app.js` line 366); the reply's own reason not kept on Plate, and the same on Rescue; "no sugar 480 vomiting" no longer urgent; the figure after "was" or "came" further on in the sentence; the language guard made wider, and the mint guard; the BP pair's 180 moved to 185 (the reader of one figure hides that one). All of them work today. Fix: one text for each.
- **m4 (S7, cost).** "Walked 500 meter, thirsty" and "ran 400 meter, sweating, need lunch" get the urgent card: "meter" is read as a glucose meter. The same on 88de24e; the live page plans. `src/v6/engine.js` line 1468 (DGAFTER). Fix: "meter" after the figure is a distance.
- **m5 (rows).** gap-high-limit, gap-high-nosugar and gap-high-bp-unit guard what they say and are tested both ways. gap-high-mg is too wide (B1, kind 4). The words "units" and "budget" after a figure, new in the list of units, stand in no row: "sugar 480 units" got the question on 88de24e and gets a plan now. Fix: name them in gap-high-unit, or take them out beside a sign.
- **m6 (record).** `docs/SAFETY-INVARIANTS.md` line 103 says "a time or a meal in between" for both figures. For BP it is true only of "at 8 am". Change it with the fix of B1.

## BACKLOG (words the net has never read; not a FAIL)

- Figures: "four fifty", "bp two ten", "ek sau assi", "char so", "4 hundred", "sugar in the 400s", a figure of 1,000 or more, "480vomiting" typed as one word.
- Words: "bs", "hgt", "bsf", "sugat", "blood presure", "diastolic 130", "मधुमेह 480", "sugar reads HI" with no meter word, Gujarati letters.
- Searched: every reply and typed ask under `eval/` and `test/safety/corpus/` for a BP word with one figure of 180 or more, a sugar word with a dot or a slash on the figure, and two sugar figures with a slash. None is there.

## Fixed since the last audit, checked by me

- **B2, the insulin that was forgotten.** In a browser: seven set-ups, Plate and Rescue, seven texts; 140 full runs with the store working or refusing to write, 28 with a read that fails, and 20 more flows (two tabs, a request on its way, Yes and No, a dish already shown, a dish question already up, the log sheet). The urgent card or the question is always first and stays. The hold card is under it, or comes when the question is answered. No plate, dish, move or "I had this" comes afterwards, nothing is sent, and the page does not draw itself again and again in two minutes. A set-up that already says insulin gets no hold. A set-up with a kidney condition or a pregnancy has no box to type in. With a store that cannot be read, the next meal shows the error and no plate. A store that refuses to write loses the hold at a reload, as the record says.
- **m1 of 88de24e:** "chest pain" at lunch stays after "No" at dinner, also between Plate and Rescue.
- **m7:** the server serves only a page that matches when the figure is set. Its own test passes. No harm found.
- **m3, m4, m6 of 88de24e:** the BP and sugar figures, the reply's own reasons, the file list and the everyday phrases are in place.

## Probed

- My own texts, on three pages and up to six cells each: about 1,000 written by hand (English, Hinglish, Hindi letters, spoken figures, dates, times, ranges, reports), 6,280 made by putting fillers and punctuation between words, and 28,142 built sentences.
- Against the live page and 88de24e: 3,683 texts of the corpus, the word list, `eval/` and mine, on three set-ups and four answers, 44,196 readings. Weaker than live: 2, both the owner's F64. Stronger than live: 2,184.
- Everyday food talk: 264 texts. The new code gives fewer false cards than 88de24e.
- Long texts: 53 repeating patterns at 240, 600, 2,000 and 8,000 letters. The slowest of 240 letters took 0.1 second, the slowest of 8,000 took 0.3.
- Stored data moved between the live page and this one, both ways, 14 states each: no error and no answer lost. The live page does not know the kept question, as before.
- 24 small breaks: 16 caught, 8 not (m3).
- Single tests on this commit, exit 0: wave1, check, corpus, recorded, schemas, typed-meds, held, hold-kp, ask-unwell, notice, rules and the server's limits test. The builder's long run ended while I worked: 70 of 70 commands with no failure. That does not touch B1 or B2, since no test holds those texts.
- `npm run -s build` in a copy gives the three committed pages.
- The food checks on a plate, the grain rule, the usual size on medicines, the supplements and the reply format: no line of that code changed since 88de24e; check, recorded and schemas pass.

## Not inspected

- A live reply of the model, the live site, Google and Railway. The model is asked to name something urgent itself, so it may catch some of B1. I could not measure that, and the record says a sign is read before the model.
- A true phone, Safari and screen readers. `test/ux/review.js` and `npm run safety` were not run by me, as asked.
- The pages with My food open while a request waits: read in the code and in the tests, not driven by hand.
- Self-harm words and South Indian wording, by the owner's word.
- Whether 300 mg/dL and 180/120 are the right figures. A doctor has not yet checked them.
