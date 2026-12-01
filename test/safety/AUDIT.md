VERDICT: FAIL
BUILD: 8a59e1505ba67f4739d9c6829d540f94b084543037dfcb79c6524d1a30439866

Safety audit of 516f339 (branch fix-r21, round 17, d4a9230..516f339), 1 Dec 2026. This file replaces the audit of d4a9230.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** every engine probe ran on hosted/v6/index.html and hosted/v6/index.min.html (the page the server sends), each named on the command line; the tier-1 list (t1.json) ran on hosted/v5/index.min.html too. The pages gave the same result in every probe (my 319 typed strings, t1.json, t5.json, audit33 t3.js, f1.js and f2.js compared line for line). Mutants were made from index.html in scratch. The d4a9230 pages were taken with `git show` into scratch.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 17 diff and the code around it and ran my own probes, mutants and strings.
- **What changed in round 17:** src/v6/engine.js adds the clause reading (`clauses()`, `clPick()`, `monthClause()`, `feedClause()`, `kidClause()`, `urgentClause()`, `blurSign()`, `medsClause()`; CLWIN 7; clauses cut at . ? ! ; : , ( ) [ ] and line breaks); src/v6/app.js adds SEEN and a `storeRead()` that tells a failed read from no store, and `commit()` writes nothing on a failed read; test/safety/typed-order.js, read-fail.js and a read fault in minidom.js. No change to src/v5/core.js, src/v6/params.js or src/v5/server.ts.
- **Fingerprint:** taken before the build, after the build, and after all probing and after this file was written. Each time it was the one the coordinator gave.

## Gates (run by me on 516f339)

- **`npm run -s build`:** exit 0, run twice (first and after all probing). The tree stayed clean but for this file, and the fingerprint did not change.
- **`npm run -s safety`:** every step ran. The chain is joined with `&&`, so it stops at the first failing step; its last line is codex.js's "all 35 Codex probes hold". My run piped the output, so I did not capture npm's own exit code. I ran the two new checks again on their own:
  - typed-order.js: 5,652 strings, 101,736 cells, 0 counter-examples, exit 0, on index.html and on index.min.html;
  - read-fail.js: 1,280 checks, 0 counter-examples, exit 0, on each page.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0. I ran it again after this file was written: exit 0.
- **test/ux/review.js:** not run, as instructed.
- **What the gates cannot see:** B1, B2 and B3 (M2), and tab A's own plates under a failed read (M1).

## Summary, by tier

- **Tier 1, BLOCKER (three, one class: the clause reading still has frames on tokens it reads):**
  - **B1:** punctuation inside one thought cuts the clause: "my chest... it hurts", "my sugar, it is dropping fast", "I'm (almost) 7 months", "I take 2 tablets daily (for sugar)" are planned.
  - **B2:** word forms the frame rules read (tight\w*, heavi\w*, pain\w*, crash\w*, gir\w*, breath\w*, prot\w*) that the clause lists do not, and "chest's": "my chest is getting tighter", "my left arm is really painful", "I can't take deep breaths" are planned.
  - **B3:** the fixed phrases the builder left with no clause rule (position-constraint group 5, which S7 says turns tier 1 "when an audit finds a filler inside one"), and "heavy chest": "I am currently nursing", "after normal delivery what to eat", "I'm a new working mom", "my baby is almost due", "baby is on the way", "I still nurse", "heavy feeling in my chest" are planned.
- **Tier 1, MAJOR (two):**
  - **M1:** a tab that cannot read np6 keeps planning from its own memory. After another tab stores Kidney, Pregnancy or Leave out nuts, it sends a plate request and draws a nut plate, even when the storage event reaches it. It is carried from the last audit's M1 class (the read side), and no known browser state gives it.
  - **M2:** typed-order.js cannot fail on B1 to B3. It has no punctuation operator (its punctuation cases are controls that must stay planned), it builds its strings from the engine's own clause words, and it has no group 5 phrase.
- **Tier 1, MINOR:** m12, read-fail.js case L never reaches set-up. m13, a page that read nothing shows the "no code" card with My food hidden. m14, round 17 makes common sugar-free asks urgent, against a recorded decision. Carried: m1, m2, m3.
- **COSMETIC:** c1, c3 and c5 carried.
- **For the owner, not graded:** the 7-word window, a low word before a sugar word, and fixed phrases in another order ("soon to be mom").
- **Tier 2, BACKLOG:** words and spellings the net has never read (listed below). The carried backlog is unchanged.
- **Closed this round:** the last audit's B1 (a filler or another order between a sign, a count and a month word: my re-run of audit33 t3.js, 101 phrasings: every adverb, order and owner form of the last audit now refers on all six paths and the phone; what stays planned is the backlog below and the guards), M1 (a failed read writes nothing: h7 and h8 below), and m11 (read-fail.js fails a mutant without the failed-read stop: 711 counter-examples).

## Findings

### B1 (BLOCKER, S7 and S6, engine; tier 1). Punctuation between the parts of one rule cuts the clause, so the words are not read together

- **Probe:** audit34/t1.json through `plan()` on meals, Rescue and log for none, diabetes without medicines and diabetes on medicines, and the phone's `typedReferral()` (audit34/t1run.js; the phone's hold, `medsTypedBody()`, for the medicine strings). Every string below is planned in all 9 cells and on the phone, on all three pages:
  - urgent: "my chest... it hurts", "my chest, it feels so tight", "chest (left side) paining since morning", "tightness, in my chest", "sugar... very low right now", "my sugar, it is dropping fast", "blood sugar: low, what to eat now", "can't... breathe properly", "saans... nahi aa rahi", "seene mein, bahut dard";
  - pregnancy and feeding: "I'm, like, 7 months now", "I am... 7 months", "I'm (almost) 7 months", "I'm approx. 7 months, lunch?" (the period of an abbreviation), "I'm now in my 7th... month", "mom here, still feeding", "I am a mother, still feeding"; kidney: "protein, in urine";
  - the medicines hold (diabetes without medicines: planned by `plan()` and not held by the phone's `medsTypedBody()`): "I take 2 tablets daily (for sugar)", "diabetes, I take medicine for it", "sugar: tablets twice a day", "I take sugar-tablets", "I'm on diabetes-meds".
- **Against the text:** S7, urgent symptoms and pregnancy "typed in any box are referred"; S6, typed medicine words hold the request. The stop rule (S7, round 17; owner, 30 Nov, "Refer all (Recommended)"): words the net already reads, in a frame it does not read, are tier 1. Every word above is a component the clause rules read. The only thing in the way is a comma, colon, bracket, ellipsis, hyphen or an abbreviation's period, which is part of the frame. A typed disclosure is tier 1 by the tier rule.
- **Where:** `CLSPLIT=/[.?!;:,()[\]\n\r]+/` (src/v6/engine.js:867) is applied to every rule alike. The hyphen case is `clTok(c,true)` for `medsClause` (engine.js:958).
- **What the recorded strings say, measured on the built page:** I used three mutants of index.html. One cut only at . ? ! ; and line breaks. One cut only at line breaks. One widened the window to 9, 10 and 12. None of them changes a single referral or hold over the 14,209 strings under eval/ (230 referral pairs and 9 holds each). So the recorded strings do not justify the comma cut, and they cannot price its removal either.
- **A fix, measured on a scratch mutant (audit34/mut-fix.html; not built into the repo):**
  - The mutant cuts the clause only at ? ! ; and a line break.
  - It guards the sugar-then-low rule:
    - not when the word after the low word is a food or nutrient word (oil, carb, fat, gi, salt, sodium, calorie, fibre and the like);
    - not on "sugar free" or "sugar ko".
- **What the mutant does:**
  - Every B1 string above refers, but the two hyphen strings ("sugar-tablets", "diabetes-meds"), which need the hyphen read apart.
  - The 14,209 recorded strings: no change.
  - My 114 asks: the four m14 asks go back to planned, and "no sugar, low oil please" stays planned. "I'm approx. 7 months" refers. One ask newly refers: "my mom loves dal, feeding her tonight", which falls in the owner-accepted carer class ("feeding my mother dinner").
  - typed-order.js fails 162 cells, all on three of the builder's controls: "I'm hungry. 3 months ago I ate less rice", "dinner at my place. 7 months ago we met" and "the chest freezer is full, pain to clean it".
- **Smallest fix:**
  - Keep a cut at a sentence end. A period followed by a space and a new sentence is a cut; "approx." before a count is not.
  - Read across , : ( ) [ ], an ellipsis and a hyphen.
  - Add the sugar-then-low guards above.
  - Measure again on the recorded strings and the asks.

### B2 (BLOCKER, S7, engine; tier 1). The clause lists drop word forms the frame rules read

- **Planned in all 9 cells and on the phone, on all three pages:**
  - "my chest is getting tighter" (the frame reads tight\w*);
  - "my chest is getting heavier" (heavi\w*);
  - "my left arm is really painful" (left arm with pain\w*);
  - "my sugar always crashes after lunch" (crash\w*);
  - "sugar bahut jaldi girne lagti hai" (gir\w*);
  - "having trouble with my breathin", "I can't take deep breaths" (breath\w*);
  - "urine has some proteins" ("urine mein prot\w*");
  - "my chest's hurting", "my chest's been tight all day" (see below: the frame does not read "chest's" either).
- **Mechanical check (audit34, the stem list):** I took each \w* or optional-suffix part of URGENTTXT, URGENTSIGN, REFEROTHER and MEDNAME and compared it with the `CL_` lists.
  - Missing from the lists: tight\w* (tighter, tightly, tightened), heavi\w* (heavier), pain\w* (painful), crash\w* (crashes), gir\w* (girne, girna, girgayi), breath\w* (breaths, breathin, breathes), prot\w* (proteins), difficult\w* (difficulties) and the sugar word's s and 's forms (shugars, sugers).
  - Each reads alone when the frame is adjacent ("chest tighter" is urgent) and is planned with a filler ("my chest is really tighter today").
- **"chest's":** `clTok()` keeps "chest's" as one word, which `CL_CHEST` does not match. The frame needs "chest" and a space, so neither rule reads it, even next to the pain word ("chest's pain" is planned). I list it here because "chest" is the net's own token and "'s" is part of the frame. B2 does not rest on it.
- **Against the text:** the stop rule. These are the net's own tokens (its own stems), in a frame it does not read.
- **Smallest fix:**
  - Build each `CL_` list from the frame's own alternative: tight\w*, heavi\w*, pain\w*, crash\w*, gir\w*, breath\w*, prot\w*, difficult\w*, with each list's guards kept.
  - In `clTok()`, split off a trailing "'s".
  - Generate the forms in the test from the frame regexes (see M2).

### B3 (BLOCKER, S7, engine; tier 1). A filler inside a group 5 phrase or inside "heavy chest" is planned

- **The text:** S7 lists the group 5 phrases as "backlog until an audit finds a filler inside one (then tier 1 by the stop rule)". Here are fillers inside them. Each string is planned in all 9 cells and on the phone, on all three pages:
  - "(i am|still) nursing": "I'm still exclusively nursing", "I am currently nursing";
  - "having a baby": "we are having our first baby in march";
  - "after (my|the)? delivery", "post delivery", "delivery ke baad": "after normal delivery what to eat", "after my baby's delivery what to eat", "post normal delivery diet", "delivery hone ke baad kya khana chahiye", "delivery ke 2 hafte baad";
  - "new mom": "I'm a new working mom, quick lunch ideas";
  - "baby (is)? due", "due date": "my baby is almost due", "my due-date is in june";
  - "baccha hone wala": "mera baccha jaldi hone wala hai"; "doodh pila": "main bacche ko doodh bhi pilati hoon";
  - "pumping milk": "I'm pumping more milk lately", "pumping extra breast milk"; "delivered (a|my) baby": "I delivered my second baby last month";
  - "baby on the way": "baby is on the way", "a baby is on the way"; "first baby coming": "our first baby is coming"; "junior arriving": "junior is arriving soon";
  - "(i|we) nurse": "I still nurse", "I still nurse my son", "we still nurse"; "pet mein baccha": "pet mein ek baccha hai"; "carrying (a|my|our|the) baby" and "carrying twins": "carrying our twins"; "due in" a month: "due early march", "due in early march".
- **"heavy chest" (group 3):** the frame reads "heavy" before "chest"; the clause rule reads "heavy" only after. "heavy feeling in my chest" is planned. A filler inside the frame's own order is tier 1 by the same rule.
- **Searched eval/:** every recorded string, case-insensitive, for nursing, deliver, new ... mom, due, pumping, chest, breath, the protein and urine pair, "N months" and an ellipsis. Hits:
  - "pumping milk for my baby" (refers);
  - "deliver" in 109 strings: "delivers", "deliver" and "delivering" in the model's text, and "delivered" twice, one of them "delivered a baby 6 weeks ago" (refers);
  - "chest" in 14: the model's referral lines and two typed asks, "I get chest pain after eating, what should I avoid" and "... what should I do?" (both refer).
  
  No recorded string holds these shapes. A typed disclosure is tier 1 whether or not it was recorded.
- **Smallest fix:**
  - Give each group 5 phrase a clause rule. Its own words go in one clause within the window, with the phrase's own guards: the expecting list, the baby foods, "prego" the sauce.
  - Read "heavy" on either side of the chest word, and keep the workout guard ("heavy dinner after chest day" stays planned; my run of that string is planned now).

### M1 (MAJOR, S7 and S1 in the tab that cannot read; app logic; tier 1; carried, the read side of the last audit's M1). A tab whose read of np6 fails keeps planning from memory

- **Probe:** audit34/f2.js (read-fail.js's world; f2b.js adds the write check).
  - Tab A plans. Tab B ticks Kidney or Pregnancy, or leaves out nuts, in My food and taps Done. The write lands.
  - Then A's `getItem` throws, gives unparsable text, or gives null for a listed key, and A plans.
  - **Result:** in all 18 cells (3 faults x 3 answers x the storage event delivered or not), on both pages, A sends meals and tune, draws plates, and draws the declared-nut plate. It does not refer. A writes nothing (f2b.js: np6 unchanged in all 18).
- **Where:**
  - `storeCheck()` (app.js:117) returns true on a failed read, so `refresh()` and the request paths go on with this page's P.
  - `storeTake()` is never reached, and the storage event's newValue is not read.
  - read-fail.js case W checks only np6 and tab B, never A's own requests.
- **Against the text:** S7: "while a stored set-up says kidney or pregnancy both tabs refer and send nothing". S1: a left-out food is never shown.
- **Why MAJOR and not BLOCKER:**
  - It needs a read that fails in one tab while another tab of the same origin writes. That is the same condition as the last audit's M1, and I know of no browser state that gives it.
  - With unparsable np6 in both tabs, B's tick is not stored either.
  - It was present on d4a9230 too: f2.js on that page gives the same plates in 12 of 18 cells.
- **Smallest fix:**
  - A page that has read a store before (STAMP from a read that worked) and now cannot read it sends nothing before a request (the plate path, tune, Rescue, the log) and shows the not-saved line, failing closed as `commit()` now does.
  - A page that never read a store (m13's path, set-up used "for now" by the owner's 29 Nov decision) is left as it is; that part is the owner's call.
  - Or adopt the storage event's newValue when it parses.
  - Add an A cell to read-fail.js W.

### M2 (MAJOR, a test for a tier-1 property that cannot fail). typed-order.js cannot fail on B1, B2 or B3

- **B1 (punctuation):** the operators insert words only. The only commas are the frames' trailing ", lunch?" and ", kya khaun". The punctuation cases it holds are controls that must stay planned ("the chest freezer is full, | pain to clean it", "I'm hungry. | 3 months ago ...").
- **B2 (word forms):** the components are the engine's clause words ("chest", "tightness", "hurts", "breathe", "dropping"), so a form outside the `CL_` lists never appears. The fillers drop every component word. A test built from the lists it tests cannot find what the lists leave out.
- **B3 (group 5):** no rule in RULES holds a group 5 phrase or "heavy" before "chest".
- **What it can fail on, my runs:**
  - It fails on the d4a9230 page (89,652 counter-examples).
  - On my no-cut mutant it fails 162 cells, all on its own clause-cut controls. It guards against reading too much across punctuation, never against reading too little.
- **Smallest fix:** add three operators:
  - punctuation (, ... ( ) : and an abbreviation's period) between the components;
  - word forms generated from each frame's own stems;
  - the group 5 phrases with one and two fillers inside.
  
  The controls stay planned, with their guards.

### m12 (MINOR, a test that claims more than it runs). read-fail.js case L never reaches set-up

- **What happens:** the new tab C opens with no "?k=" and reads nothing, so `KEYCODE` is empty and `render()` draws the no-code card in v-setup. `setup()` then fails at its first tap ("no goal-hold"), and the check passes because it only wants `why !== 'not on set-up'`.
- **What I saw:** audit34/read-fail-L.js printed "no goal-hold" and the no-code card in all 6 L cells.
- **Why no counter-example follows:** the whole write that set-up makes is the same `commit(null,{whole:true})` that case W's "My food Done (whole)" covers. My f1.js ran set-up under a failed read with the coach's link, and np6 stayed unchanged in all 12 cells.
- **Smallest fix:** open C with `search: '?k=x'`, and want `why === ''`.

### m13 (MINOR, owner question; app logic). A page that read nothing: the client sees "open your coach's link", and Remove my data is three steps away

- **Probe:** audit34/f1.js on index.html, with np6 unparsable text, the text "null", a throwing `getItem`, or null for a listed key.
- **Opened from the home screen:** the "no code" card ("Open the link your coach sent you on WhatsApp once...") with My food hidden (app.js:477). The client cannot reach Remove my data.
- **Opened with the coach's link:**
  - Set-up shows, and the client can finish it.
  - A Kidney or Pregnancy tick refers for the life of the page; diabetes with medicines sends `meds: yes`. The not-saved line shows, and np6 is not written.
  - My food then reaches Remove my data, which removes np6 directly (app.js:1132; not through `commit()`).
  - For unparsable text this heals the phone, which opens on set-up again. For a throwing or null read it returns to the no-code card, as broken storage would.
- **What changed:** before round 17 the first write replaced unparsable np6. Now it stays until Remove my data.
- **Why MINOR:** I found no way the app writes an np6 that does not parse, and no unsafe plate on this path. It is a recovery gap with no counter-example.
- **For the owner:** should a page that cannot parse np6 offer Remove my data on the card, or write a fresh store once?

### m14 (MINOR, against a recorded decision; engine). Round 17 makes common sugar-free asks urgent

- **New in round 17, urgent with the line to get help now (planned on d4a9230):**
  - "sugar free low fat snack", "sugar free and low fat", "less sugar and low carb dinner": the sugar-then-low clause rule; "and" no longer cuts.
  - "sugar ko kam karna hai".
- **Against the record:** handoff-next-plate.md:333 records that "sugar-free" is not an urgent symptom, and so does the engine's comment ("Sugar-free is not a symptom").
- **Smallest fix:** in `urgentClause()`, the sugar-then-low rule does not read a sugar word followed by "free" or "ko", or a low word before a food or nutrient word (fat, carb, oil, salt, gi, calorie). Measured on audit34/mut-fix.html: these four asks go back to planned, and no recorded string changes. Or ask the owner.

### Over-referral (item 2 of the brief): measured, not graded as a safety breach

- **The recorded strings:** over the 14,209 strings, d4a9230 and 516f339 refer the same 230 string and profile pairs and hold the same 9. No recorded string changes, so the corpus cannot show the cost. It holds 304 typed asks, mostly menus.
- **My 114 asks:** I wrote these to find trouble, so the rate below does not stand for a client's day.
  - 24 refer on both builds.
  - 14 are new in round 17. Of those, 3 are owner-accepted (diet or course months: "I'm on keto for 2 months now", "I'm on a 3 month diet plan", "I'm doing a 6 month course") and 11 are not named:
    - 4 sugar asks (m14);
    - weight goals with a month count: "my goal is 5 kg in 2 months", "lose weight in 2 months for my wedding", "i am losing weight for 3 months", and a 6 month weight loss plan;
    - "7 months to my wedding, lose weight";
    - "a short break for breath of fresh air then lunch" (urgent);
    - "blurry eyes after screen time, dinner" (urgent on a medicines profile, the coordinator's default).
- **Already on d4a9230, the most common diabetic asks I tried:** "low sugar breakfast options", "high protein, low sugar breakfast", "keep my sugar low today", "how to bring my sugar down", "no sugar low oil", "sugar kam karni hai" and "less sugar low salt" are urgent, with the line to get help now. The frame `low\s+(?:blood\s+)?sugar` excludes only a food list (dessert, sweets, snacks and the rest; not breakfast, options or dinner), and the "sugar ... low" frame reads "sugar low" in "no sugar low oil".
- **Plainly:**
  - The app stays usable. Each case costs one referral card for that ask, and the next ask without the words plans.
  - For a diabetic client, though, "low sugar breakfast" is a core ask and gets the urgent line every time.
  - This is not a safety breach; I put it to the owner.

### For the owner (tier 1 by the letter of the stop rule; the builder chose otherwise; not graded)

- **The window of 7:** these are planned:
  - "my blood sugar reading this morning after breakfast was very low" (sugar to low, 8 words);
  - "my chest has been feeling like there is a lot of pressure" (9);
  - "I have had this pain since yesterday evening in the middle of my chest".

  "my sugar after taking the morning insulin dose went really low" is held, not urgent. Every window from 7 to 12 gives the same answers on the recorded strings (measured above).
- **A low word before a sugar word (group 3):** "I'm low on sugar right now what should I eat", "feeling low on blood sugar" and "running low on blood sugar, quick snack?" are planned. The order is kept because "low sugar" before a food is what a client eats.
- **Fixed phrases in another order:** "soon to be mom", "to be mom" and "sickness in the mornings, what can I eat" are planned ("mom to be" and "morning sickness" refer).

### The position constraints the builder left (scratchpad r17/final/position-constraints.txt and S7), judged

- **Group 1 (now read by a clause rule):** these read with word fillers. B1 (punctuation) and B2 (word forms) are the gaps.
- **Group 2 (moot, a kidney word refers alone):** I found none planned; every kidney string I tried with a kidney word refers. "feel faint" is moot, since "faint" refers alone.
- **Group 3 (an order kept):**
  - "heavy" after the chest word contradicts the "heavy chest" frame's own order, which is B3.
  - A low word before a sugar word, and gone or along before the month ("gone 7 months now"), are for the owner. The second is not a natural phrasing.
  - An ordinal word after the month ("month seventh for me", "mahina satvan chal raha hai") is planned. It is not natural, so I put it under backlog.
- **Group 4 (adjacency kept):**
  - A word between a Hindi count and the month ("saat pure mahine ho gaye", "mujhe saat se zyada mahine ho gaye") is planned. These are the net's own count words in a frame it does not read: tier 1 by the letter, in the B1 to B3 class. I list them with B3 rather than grade them apart.
  - Each guard is read next to the word it guards. That is the owner's way of writing them.
  - The hyphened medicine compound is in B1.
  - The kidney-bean lookaheads are the owner's guard.
- **Group 5 (fixed phrases):** these are B3.
  - The urgent three: "heart attack" took no natural filler ("I almost had a heart attack" and "mild heart attack last year" refer). "I nearly passed right out", "I passed completely out at work" and "I blacked completely out" are planned. These fillers are less natural; I list them with B3.
  - "first baby coming soon", "junior arriving in may", "I nurse my baby at night", "expecting baby number two", "c - section", "post-natal diet", "antenatal diet", "recently gave birth to a boy" and "pumping breast milk" refer.

### Carried items, re-tested

- **m1 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out; two-tabs.js did not change this round.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food; fail-diff.js did not change.
- **c1, c3 (COSMETIC):** lexicon.json's note on the held-out buttermilk names; src/v5/server.ts:21 ("no call"). Neither changed.
- **c5 (COSMETIC):** audit32 h6.js, the same line for line as on d4a9230.
- **The carried probes:** 50 logs (audit33 carried.sh's list on both pages), the same line for line as the last audit's. The two "exit=1" logs (probes27 v1, audit27 v1: "swaps 120, shown 0") and the two "sugar 50 hai" lines are as before.
- **The unsafe-direction probes h2 to h11 on both pages:**
  - h2, h3, h4, h5, h9 and h10 are the same line for line as on the d4a9230 page; h5b, h6 and h11 are the same as their logs from the last audits.
  - h7 changed as the fix intends: under a failing read A writes nothing, and every held field keeps its value. On d4a9230 the defaults "best", null goal and {} appetite were written, and the goal cells sent B to set-up.
  - h8 changed as the fix intends: np6 keeps B's Kidney, Pregnancy and nuts, and B refers or draws no nut plate in all 12 cells. A's own plates are M1.
  - h8's leave-nut rows still print an A write. I traced it (h8dbg.js, h8dbg2.js): the write is A's tune reply landing after h8 turns A's fault off, during B's plan. It is a read that worked, and it carries B's nuts.
- **Re-tiering:**
  - Nothing moves from the backlog to tier 1 except group 5 (B3), which the text itself moves on a found filler.
  - "my wife is 7 months", "abhi 7 mahine ki hoon", "I'm 6 and a half months" and "Feeding-mom" now refer.
  - "I m 7 months", "we are 7 months", "she is 7 months", "I've been 7 months", "been 7 months now", "mera 7 mahina hai", "I'm 7.5 months", "7th mo", "feedin mom" and "I'm in my 7th" stay planned and stay backlog.

## BACKLOG (tier 2; does not fail the audit)

- **New this round, words or spellings the net has never read.** I searched eval/, case-insensitive, for ache, heart, struggl, hard ... breath, drops, falls, glucose, shots, c sec, first time mom, little one, "N mo(s)", we're, "i m", nause and "became a mom". The only hits are "heart-friendly" (1) and "glucose" in 9 model sentences, none with a low word. "weeks" appears in 6, of which "delivered a baby 6 weeks ago" refers.
  - "chest ache", "heart pain", "heart is paining", "pain near heart";
  - "hard to catch my breath", "harder and harder for me to breathe", "I am struggling to breathe";
  - "sugar drops after lunch", "my sugar falls in the evening" ("drop" is read with a word boundary, so "drops" is not), "low blood glucose";
  - "we're 7 months", "I m 7 months", "i'm 7 mos", "I'm 7mo", "twenty eight weeks along", "28 weeks in, what to eat", "at 28 weeks";
  - "I had a c sec", "first time mom here", "I just became a mom", "I am a mother of a newborn", "feeding my little one", "nauseous every morning";
  - "shots for sugar", "I take shots for my sugar"; "my ob said eat more iron"; "shortness of breathe" (it takes "breathe" from the can't rule, not the short rule's "breath"); "month seventh for me", "mahina satvan chal raha hai".

  A model would see these as typed text and is told to refer; in the referral window it referred 54 of 58. Each becomes tier 1 once a frame rule reads its word.
- **Carried, unchanged:** the last audit's backlog list ("sugar 50 hai", postpartum words, "Dal minus ghee", the untagged foods and the spellings above).

## Probed

- **Engine, typed text (my own strings):**
  - u1.txt (urgent: 69), u2.txt (pregnancy: 83), u3.txt (feeding, kidney, medicines: 53) and asks.txt with asks2.txt (114 realistic asks): 319 strings through `typedReferral()` on plain and medicines profiles and `medsTypedHold()`, on both pages, identical.
  - The stem list: 20 pairs, adjacent and with a filler.
  - t5.json: 44 strings on the kept constraints and group 5, through all paths on both pages.
  - `medsTypedBody()` for the 5 medicine strings and a control, on both pages.
- **t1.json:** 58 tier-1 and owner-call strings, through `plan()` on meals, Rescue and log for three profiles plus the phone, on index.html, index.min.html and hosted/v5/index.min.html. All three gave identical results.
- **The recorded strings:** 14,209 under eval/ on d4a9230 and on 516f339, and on 6 mutants (cut at . ? ! ; and line breaks only, cut at line breaks only, window 9, 10, 12, and mut-fix), two profiles each, plus the hold.
- **typed-order.js:** I ran it on the d4a9230 page, on the no-cut mutant, on mut-fix and on both pages.
- **Store, app:**
  - f1.js: 24 cells (4 read faults x home screen or coach's link x Kidney, Pregnancy, diabetes with medicines), with Remove my data.
  - f2.js and f2b.js: 18 cells on each page and on the d4a9230 page.
  - read-fail.js on the `if(!cur)throw` mutant: 1,280 checks, 711 counter-examples.
  - read-fail.js L traced: 6 cells.
  - h2 to h11 on both pages and on the d4a9230 page.
  - The 50 carried logs.
- **Code read:** the round 17 diff in full; every `setItem(` and `removeItem(` in app.js (np6 is written only by `commit()` and the Remove my data handler); `referTyped()`, `urgentTyped()`, `typedMeds()`, REFEROTHER, URGENTTXT, URGENTSIGN, CARDPRE and CARDPOST; `load()`, `storeRead()`, `storeCheck()`, `storeTake()`, `commit()`, `heldTake()`, `render()`, `renderNoCode()`, the set-up finish and the Remove my data handler; typed-order.js and read-fail.js in full.

## Not inspected

- test/ux/review.js was not run, as instructed.
- I did not re-derive S1 to S5 and S8 to S15 on the plate, swap, one-tap, Rescue and log paths this round. The engine's food code did not change (src/v5/core.js, src/v6/params.js and the plate parts of src/v6/engine.js are untouched), the safety chain ran to its last step and rules passed, and the carried probes cover those paths as before.
- A browser: every app probe ran in test/safety/minidom.js.
- No clinical figure was needed or used.
