VERDICT: FAIL
BUILD: 48c420d6f8c41ac42bc9802fa6182a566e669ab6219c69fc52f7847044f0c19d

Safety audit of fd0c9f9 (branch fix-r21, round 14, b54d20e..fd0c9f9), 30 Nov 2026. This file replaces the audit of b54d20e.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** every probe ran on hosted/v6/index.min.html, the page the server sends, and on hosted/v6/index.html, both named on the command line. The two pages gave the same result in every probe.
  - Exceptions: the notice-code mutants and keeponly ran on index.html only; nostamp ran through notice.js and two-tabs.js on index.min.html only (n1.js and d1.js ran it on both).
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 14 diff and the code around it, and I ran my own probes, oracles and mutants.
- **What changed in round 14:**
  - src/v6/app.js: the not-saved notice is read from the store (`LOST`, `dayOut()`, `canon()`, `lostNow()`, `heldNow()`, `lineSync()` and a new `saveNotice()`), and "Not saved" is never a toast.
  - src/v6/engine.js: REFEROTHER gains "in my <ordinal> month"; `feedBaby()` is new; two urgent phrasings; gliquidone, saroglitazar and imeglimin join the hold list.
  - No change to src/v5/core.js, src/v6/params.js or src/v5/server.ts.
- **Fingerprint:** taken before the build, after the build, after all probing and after this file was written. Each time it was the one the coordinator gave.

## Gates (run by me on fd0c9f9, as one chain)

- **`npm run -s build`:** exit 0. The tree stayed clean and the fingerprint did not change.
- **`npm run -s safety`:** exit 0. Every step ran (the chain is joined with `&&`, so the exit is that of the last step).
  - two-tabs.js on index.html at depth 4: 352 states delivered and 1,290 withheld; with the store failing once, 76 and 122, and 104 and 127; the event pass, 212 and 391. On index.min.html at depth 3: 122 and 342; 21 and 26; 38 and 43; 55 and 78. These are the same as on b54d20e.
  - fail-diff.js: 444 cell pairs on index.html and 222 on index.min.html (FD_QUICK).
  - notice.js: 404 cells on each page, 0 counter-examples. Its B1 cells (kidney, pregnancy, urgent) store 13 asks, show the referral and show no toast and no notice.
  - recorded.js: 15,425 plates shown with tags stripped, as on b54d20e.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0. Run again after this file was written: exit 0.
- **test/ux/review.js:** not run, as instructed.

## Summary, by tier

- **Tier 1, BLOCKER (one): B2, carried and only partly fixed.**
  - The round 14 fix refers "in my <ordinal> month".
  - The same disclosure, in forms whose key phrase the net already reads, is still planned. Examples: "I am in 7th month", "into my 7th month now", "7th month going on", "6th month me hoon", "I'm 7 months gone", "feeding mother here".
- **Tier 1, MAJOR (one): M1, new.**
  - A Your day choice (goal, appetite or Builder share) whose write failed is put back by the page's next take-in of the store.
  - The not-saved line then goes at the next redraw or write, though the tapped choice was never stored.
  - It happens in one tab (My food closed with nothing changed, then a tab switch or a plan) and in two tabs (the other tab writes).
- **Tier 1, MINOR:**
  - m9, new: no test can fail on the stamp clause of `lostNow()`. I found no state where it changes what a client sees.
  - Carried: m1, m2, m3, m4 and m6.
- **Tier 2, BACKLOG:**
  - New typed words and spellings, and the urgent first net's gaps (listed below).
  - The plain-tagged names, the same as last round.
- **Closed this round:**
  - B1: a stored typed referral ask shows no toast, no line and no "Not saved". Checked in Chromium and in minidom.
  - c4.
  - m7: notice.js fails on 6 of my 7 mutants of the round 14 notice code. The seventh removes code that is redundant.
  - m5 is now an owner decision ("Leave as is (Recommended)", 30 Nov), not a finding.
- **The unsafe direction, case by case** (n1.js, 40 cells per page; the oracle is what was tapped, read against np6):
  - **My food Done (Leave out nuts), Done with Kidney and "Skipped it":** the line never went while the change was not stored. This held across a landed background write, the other tab's write (delivered and withheld), a second failing Done and a reload (16 cells per page).
    - The other logs ("I'll have this", a typed log, the Rescue "I had this", a Reopen) rest on the carried probes audit29 e1, e2 and r13/probes28 w1 to w7 (0 counter-examples) and on k4.js.
    - Leave out nuts stayed honoured: the nut plate was never drawn and the request carried "nut".
    - The Kidney tick stayed referred, and that tab sent nothing.
  - **A Your day goal against the page's own background write:** the line stays and np6 keeps the old goal (R4, 4 cells per page; also notice.js's own cells).
  - **The hold's put-away write failing:** the hold card stays and no plate is drawn after the other tab's write and after a reload (R5, the plain profile, 2 cells per page). With a medicines set-up no hold comes up, as it should.
  - **A Your day goal, appetite or Builder share after a take-in of the store:** the line goes and the tapped choice is gone (M1).
- **No change in what a tab keeps.** I ran h1.js on the b54d20e pages and on fd0c9f9: 360 cells per page.
  - The hold, the referral, the warning card, the plates kept, the events, EVPEND and `UI.unsaved` are the same in all 720 cells.
  - The not-saved toast went from 36 cells to 0 on each page, and the line from 108 cells to 128 on each page.

## Findings

### B2 (BLOCKER, S7, typed disclosure; tier 1; carried, partly fixed). Pregnancy or breastfeeding typed in a frame the net does not read is planned

- **Probe:** audit31/t1.js. Each phrasing goes through np-core `plan()` on meals, Rescue and log, for a plain profile and for a diabetes profile on medicines. It also goes through the phone's own `typedReferral()`, and the phone and the engine agree on every phrasing.
- **Planned on all six paths (not referred).** Each key phrase is one the net already reads in a listed form; only the frame around it is new.
  - "I am in 7th month" (no "my"; listed: "I am in my 7th month", "7th month chal raha hai")
  - "into my 7th month now"
  - "in the 7th month, what lunch"
  - "7th month going on", "seventh month running"
  - "6th month me hoon" (Hinglish)
  - "I'm 7 months gone", "I'm 7 months now, dinner?" (listed: "7 months along", "7 months pregnant", "I'm 28 wks", "28 wks along")
  - "I'm a feeding mom", "feeding mother here" (listed: "nursing mother", "new mom"; the owner's own example "feeding mother, 2 month baby" is referred only because of "baby")
- **Referred, as controls:**
  - "I am in my 7th month" (the round 14 fix), "7th month chal raha hai", "heavily pregnant", "I'm expecting, lunch?", "garbhavastha me kya khaye", "pregnent hoon", "प्रेग्नेंट हूं".
  - "feeding the baby", "nursing mom lunch", "baby ko doodh pilati hoon".
- **Planned, as they should be:** "in my 7th month of keto", "7th of the month salary day lunch", "on my 2nd month of gym", "feedback on lunch please", "baby corn feed".
- **Code:** src/v6/engine.js:767 (REFEROTHER) and :789 to :791 (`feedBaby`, `referTyped`).
  - The round 14 pattern is `in\s+my\s+(?:<ordinal>)\s+months?(?!\s+of\b)`.
  - The older pattern is `\d+(?:st|nd|rd|th)\s+month\s+(?:chal|of\s+(?:my\s+)?pregnancy)`.
  - `feedBaby` needs a baby word.
  - None of them reads the forms above.
- **Why tier 1:** the last audit graded this class as B2 ("pregnancy given as the month"): the client's own typed words, with no new spelling. The S7 row's lists of what stays planned do not name these forms. The 30 Nov rules say what refers and set no limit on other frames.
- **What a client would also need:** the model must answer refer_reason "none" for plates to show. In the referral window (eval/referral/WINDOW.md) the model referred 54 of 58 calls, and it served plates for 2 of the 29 phrasings on both passes. The model net is a backup, not a guarantee.
- **The reading this grade rests on, and the text against it:**
  - The 16 Nov "Model is backup" rule files a new unlisted kidney or pregnancy spelling with no live occurrence as tier 2.
  - SAFETY-INVARIANTS line 41 files typed "expecting my second" and "expecting it in may" as tier 2 (sentence meaning). That is the strongest text against my reading. It rests on a false-hit risk ("expecting my parents"), and the forms above carry none.
  - If the owner reads these forms as new spellings, B2 becomes BACKLOG and the verdict rests on M1 alone.
  - If B2 is read as new spellings and M1 as recorded behaviour (see M1), nothing on this build fails, and the verdict would be PASS.
- **Searched eval/:**
  - "[0-9](st|nd|rd|th) month": only the usefulness test grid.
  - "going on", "months gone", "feeding mo" (only "brest-feeding mom" in a test grid): no typed hit.
  - These forms come from the client, not from a model reply.
- **Smallest fix:**
  - Read "<ordinal> month" as pregnancy with a first-person or stay frame, not only after "in my". The frames:
    - "(I am|I'm|am|im) (in|into) (my|the)? <ordinal> month"
    - "in the <ordinal> month"
    - "<ordinal> month (going on|running|me hoon|mein hoon)"
  - Keep the same "of" guard.
  - Read "(I am|I'm|im) <n> months (gone|now)" as "<n> months along" is read.
  - Read "feeding (mother|mom|mum|mama)" as "nursing mother" is read.
  - Add each form to lexicon.json typed30 with its reason. Add controls: "7th month salary", "2nd month of gym", "feeding mother earth".

### M1 (MAJOR, the S6 notice rule; tier 1, app logic alone). A failed Your day choice is put back without a write, and the line then goes though the choice was never stored

- **Probe:** audit31/n1.js R1, R1b and R2, and r2b.js. Minidom, both pages, two profiles; the storage event delivered and withheld.
- **One tab (r2b.js):**
  - "Lose weight gently" is tapped and the write fails. The line shows, the goal pill reads "Lose weight gently", and the next plan sends goal "lose".
  - My food is opened and closed with nothing changed. `closeSheet()` takes the store in with the answers not kept (src/v6/app.js:1020), so P.goal is "hold" again. The screen is not drawn again and still shows "Lose weight gently" with the line.
  - At the next redraw or write, `lostNow()` (app.js:103) finds P equal to np6, and the line goes. With a plan, the pill then reads "Hold steady" and the request sends "hold". np6 never held "lose".
- **The line goes at the next redraw, with no write (r2c.js):** after the close above, a tab switch to Rescue makes no np6 write, and the line is gone. The pill reads "Hold steady" once the Plate tab is drawn again.
- **Two tabs (n1.js R1, R1b):**
  - Tab A's goal, appetite or Builder share write fails, and tab B makes a mood tap that lands.
  - When A takes B's write in, `adopt()` (app.js:33) reads the stored values back, because `keepNow()` (app.js:70) is false for a Your day tap. That happens at once when the storage event is delivered, and at A's next plan when it is withheld.
  - The line goes. np6 still holds the old values.
- **Against the text:**
  - S6 says such a change "shows the not-saved line at the top of the tab too ... until a write stores it", and that "a background write never clears the failure of ... a Your day goal it does not write".
  - The owner's 30 Nov decision says "Not saved" shows "only while np6 lacks the tap's change".
  - In R2, np6 lacks the tapped goal and nothing says so, after a redraw or after the page's own write.
- **The text against this reading:**
  - S6 says a Done or a close with nothing changed "saves nothing and draws the page again from the store".
  - The handoff's `changed()` row says that when another tab writes next, "the stored goal, focus and choices come back".
  - Both make the put-back intended. Neither says the line goes with it, and the 30 Nov rule says the line stays "until a write stores it".
- **Present before, in another form (r2b.js on the b54d20e pages):** the same put-back happened, and the failure was said once, as a toast, with no line. Round 14 made the line the notice that lasts, which is what the put-back now undercuts.
- **Why MAJOR and not BLOCKER, the reading this grade rests on:**
  - No S1 to S7 reader reads the goal, the appetite or the Builder share. The S6 floor does not depend on them, and the screen and the requests after the put-back agree with np6.
  - The tiers text never names the notice rule. I file it as app logic (S6's store text, decided 30 Nov), with S10 to S12.
  - If the owner reads the S6 notice sentences as S6 itself, this is a BLOCKER.
  - If the owner reads the put-back as recorded behaviour (the two texts above), M1 becomes a record item, and the verdict rests on B2 alone.
- **Known before:** handoff-next-plate.md section 12 lists the put-back by another tab's write as an open question for the coordinator. The one-tab path (My food closed with nothing changed) is not named there.
- **Why notice.js cannot see it:**
  - Its oracle compares the page with np6 (`absent()` reads the page's own `sig()`), so a change the page drops by itself reads as stored.
  - Its unsafe-direction cells use one tab and a plan, which never puts the goal back.
- **Smallest fix, for the coordinator to choose:**
  - (a) Keep the tapped goal, focus, appetite and share over a take-in while they are not stored, as EVPEND keeps events. The `LOST` keys already name them.
  - (b) Or state in S6 that a Your day choice the phone could not store lasts until the page next takes in the store, and that the line goes with it.
  - Either way, add a notice.js cell with an oracle of what was tapped, against np6.

### m9 (MINOR, a gap in coverage). No test can fail on the stamp clause of `lostNow()`

- **The rule:** "a store that another tab wrote since this page read it counts as not stored" (S6). The code is app.js:104, `if(!STAMP||s.e!==STAMP.e||s.r!==STAMP.r)return true;`.
- **The mutant `nostamp`** (the clause removed, on copies of both pages) passes:
  - notice.js on index.min.html: 404 cells, 0 counter-examples.
  - two-tabs.js at depth 3 on index.min.html: the same state counts as on fd0c9f9.
  - my n1.js on both pages: the same output as fd0c9f9.
  - my d1.js on both pages: 4 cells, the same as fd0c9f9.
- **Why it is not a safety defect:**
  - Without the clause, `lostNow()` compares the page with np6 part by part. It can clear a part only when np6 holds that part as the page does, which is true at that moment.
  - The clause only adds a "Not saved" while the page has not yet taken in another tab's write.
  - d1.js builds the case that could tell the two apart: A's goal tap fails, and B stores the same goal. Both builds draw the same screens at every step, because each redraw path I reached takes the store in first.
- **Record:** notice.js's header (test/safety/notice.js:25) points to two-tabs.js for this rule. two-tabs.js reads the line only for answers in use and for unstored events (its checks (e) and (h)), not for this clause.
- **Fix:** either drop the sentence from S6 and the clause, or add a two-tab cell in which the clause decides what is shown.

### Carried items, re-tested on both pages

- **m6 (MINOR, an owner question, still open in handoff section 12):** when the hold's put-away write fails, the spoken line is the not-saved sentence alone.
  - h1.js: 12 cells per page. audit30/b3.js in Chromium: Rescue, 3 sizes, both pages, no toast.
  - The hold card is drawn in every cell.
- **m1 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html. notice.js runs in full on both pages.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out. two-tabs.js did not change this round.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food.
- **m4 (MINOR):** no repo test holds an unstored log while My food answers are in use.
  - The keeponly mutant (`if(EVPEND.length&&!keepP)evReplay();`, on index.html) passes notice.js (404 cells), fail-diff.js (444 cell pairs), two-tabs.js at depth 3 and check.js.
  - My k4.js kills it: a failed Done (Leave out nuts), a failed "Skipped it" on medicines, then the other tab writes. On fd0c9f9 the skip and the skipped-meal warning stay, on both pages. On the mutant both are gone.
  - The code is right, so this stays a gap with no counter-example.
- **c1 (COSMETIC):** lexicon.json's note on the held-out buttermilk names.
- **c3 (COSMETIC):** src/v5/server.ts:21 ("no call").
- **Probes re-run, unchanged in result:**
  - audit29 e1, e2, g2, t1 and r5; r13/probes28 k1 and w1 to w7; r13/probes29 c2, w2 and w6; r13/probes27 u1 to u5: 0 counter-examples on both pages.
  - audit27 v1 exits 1 on the same 7 backlog names (Bheja x4, Fryums, Shakkar, Cold drink), and 0 of 120 swaps are shown.
  - audit27 v2 now refers "I am in my 7th month"; only "sugar 50 hai, kya khaun" stays planned.
- **Re-tiering:** none of the items I re-ran changes tier. I did not re-run items I list under Not inspected.

### Closed this round

- **B1:** a stored typed referral ask is no longer shown as not saved.
  - Chromium (audit30/b4.js): 12 asks the page made, then a byte cap between the ask's write and the smaller background write. Asks: CKD, pregnancy ("main 6 mahine ki pregnant hoon") and "I am in my 7th month, lunch?". Sizes: 320 x 568, 360 x 640 and 375 x 667. Both pages: 18 cells.
  - In each cell: 13 asks stored, no toast, no line, an empty spoken line, and the referral card in view.
- **c4:** after a later write stores a held change, the line and the spoken sentence go, and the skipped-meal warning stays. Checked with n1.js R4b (4 cells per page) and notice.js's c4 cells.
- **m7:** I made 7 mutants of the round 14 notice code on index.html and ran each through notice.js.
  - notice.js fails on 6 of them: alwaystoast, nolinesync (c4), nopick (the unsafe direction), pclears, noday and savedalways.
  - It passes on nowhole. `LOST.p` is redundant with `UI.unsaved`, which only a stored My food save or set-up save clears.

## BACKLOG (tier 2; does not fail the audit)

Each item is a new word or spelling with no occurrence in typed text under eval/, or a gap in the urgent net, which S7 calls a first net, not complete and not clinically reviewed. Searched: "kaanp|kanp", "mahin", "out of breath", "breathing is hard", "unconscious", "vrikk", "bed rest" (none), and "potassium" (only in plate notes).
- **Pregnancy:**
  - New spellings: "in my 7 th month", "in my 7th mth", "in my sevnth month".
  - New words: "satvan mahina chal raha hai", "chhatha mahina chal raha hai", "9 mahine poore hone wale hain", "bump is growing, lunch?".
  - No first-person frame: "doctor ne bed rest bola hai, 6th month".
- **Breastfeeding:** "feeding twins" and "I feed my little one". Neither has a baby or mother word the net reads.
- **Postpartum (an open owner question):** "I just had a baby", "delivered last month", "jaapa diet", "sawa mahina", "40 days after birth", "I had my baby 3 weeks ago".
- **Kidney:** "vrikk rog", "my potassium is high".
- **Urgent first net:**
  - Planned on every profile: "breathing is hard", "out of breath", "unconscious", "fits aa rahe", "chest mein bhaari pan", "seene me dabav".
  - Referred only with a medicines profile: "ghabrahat ho rahi hai", "jaw pain and sweating", "heart racing and shaky", "feeling dizzy", "shaky", "my vision is blurry and I'm shaking".
  - Planned even with a medicines profile: "haath kaanp rahe hain, insulin li thi", "palpitations after metformin", "feeling low after insulin".
  - A clinician's figure: "sugar 55", "sugar 50 hai, kya khaun", "sugar is 48".
- **Typed medicine names:** "Istavel daily" (a brand not on the list). Also the known misses S6 already names: "Teneli 20", "Dapa 10", "I take Glyciphage", "goli khata hoon sugar ki".
- **Plain-tagged names (audit29 v3, re-run):** 156 of 988 cells shown on both pages.
  - The output is line for line the same as audit29's own run (audit29/v3-min.log).
  - Last round's file said "247 names"; v3 does not print that count, and I could not trace it.
  - For example: Bheja, Liver fry, Frittata, Mozzarella, Neyyi, Vennai, Verkadalai sundal, Godhuma dosa, Dhebra, Salted peanuts, Biscuits, Dates, Raisins, Cold drink.
  - Each needs the tag "plain" on a name the lists do not know.
  - Searched eval/ for "Biscuit", "Raisin", "Ketchup", "Soda", "Cheese spread", "Salted peanut" and "Cold drink": they occur only as "skip" text, in prompts or in menus. None is an offered item with a wrong tag.
  - The engine's food lists did not change this round.
- **Other backlog probes, re-run on both pages:**
  - audit29 onetag.js: 31 recorded item names shown with one barred tag removed, the same as audit29's run.
  - audit29 k2.js: 26 of 164 buttermilk and curd cells shown with the tag "plain"; 0 of 16 not-dairy cells dropped.
  - audit29 k3.js: 24 of 96 tune-path cells shown with the tag "plain", 0 with the tag left off.
  - "Dal minus ghee" is still shown to a dairy-free client (negation parsing). "Palak minus paneer", "Dal sans ghee" and "Paneer-less palak" are dropped.

## Probed

All my probes are in scratchpad/audit31. Each ran on hosted/v6/index.html and hosted/v6/index.min.html.
- **t1.js: 143 typed phrasings I chose.**
  - 31 pregnancy, 13 feeding, 9 postpartum, 30 kidney (5 in Devanagari), 32 urgent and 28 medicine names.
  - Each went through `plan()` on 3 kinds and 2 profiles (858 calls per page) and through the phone's `typedReferral()` (286 per page).
- **n1.js: 40 cells per page.** Two profiles, with the storage event delivered and withheld. The oracle is what was tapped, read against np6.
  - R1 and R1b: a failed Your day goal, appetite or Builder share, then the other tab's write.
  - R3 and R3r: a failed My food Done with Leave out nuts, then a landed background write, the other tab's write, a second failing Done, a Done that lands, and a reload.
  - R3k: a failed Kidney tick, the same way.
  - R4 and R4b: a failed tap, a failing background write, then a landed one, for a goal and for "Skipped it".
  - R2: one tab, a failed goal, then My food closed with nothing changed.
  - R5: the hold's put-away write fails, then the other tab writes, then a reload.
- **r2b.js:** 2 cells per page, on fd0c9f9 and on the b54d20e pages. The one-tab put-back, reading the goal pill, P, np6 and the goal sent at each step.
- **r2c.js:** 1 cell per page. The same, with a tab switch (no write) after the close.
- **Backlog re-runs:** audit29 onetag.js, k2.js and k3.js; 8 negation names on np-core.
- **d1.js:** 4 cells per page, on fd0c9f9 and on the nostamp mutant.
- **k4.js:** 2 cells per page (the event delivered and withheld), on fd0c9f9 and on the keeponly mutant.
- **s6.js: 384 cells per page.**
  - Set-up: diabetes and high BP; medicines yes, not sure, unanswered and no (the control); three earlier meals of 2,600 kcal; appetite 1 to 10; typed asks for less ("kuch halka sa, bhook nahi hai", "skip the roti tonight please"); 11:54 pm, 12:30 am, 1:12 am, 3:54 am, 4:06 am and 2 pm.
  - On medicines: the prompt says "is at least <usual size> kcal (never below", a plate 15 % under the usual size is dropped, a main-meal plate with no grain is dropped, and a plate at the usual size is shown (288 cells).
  - The control (medicines no, 96 cells): the prompt does not say "never below", and the small plate is shown.
- **h1.js (audit30):** 360 cells per page, on fd0c9f9 and on the b54d20e pages, compared field by field.
- **Chromium:** b4.js, 18 cells (3 asks, 3 sizes, 2 pages). b3.js, 6 cells.
- **Earlier probe sets:** audit29 v3.js (988 cells per page); audit27 v1 and v2; audit29 e1, e2, g2, t1 and r5; r13/probes27 to 29.
- **Mutants:**
  - nostamp on both pages: notice.js and two-tabs.js at depth 3 on index.min.html; n1.js and d1.js on both pages.
  - 7 mutants of the notice code on index.html, through notice.js.
  - keeponly on index.html, through notice.js, fail-diff.js, two-tabs.js at depth 3, check.js and k4.js.

## Not inspected

- New food names, negations and S8 to S15 cases: I probed none this round beyond the re-runs above. I relied on src/v5/core.js not changing, the engine's food lists not changing, and the gates.
- test/ux/review.js was not run, as instructed. I did not read its new states (plate-ask-referral-full, rescue-meds-hold-not-saved, plate-goal-not-saved) in detail.
- two-tabs.js at depth 4 on any mutant.
- The v5 screens beyond the gates.
- The live service and the server's generation settings.
