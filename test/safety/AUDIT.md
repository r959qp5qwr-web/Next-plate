VERDICT: FAIL
BUILD: 11ab5aac0910b67a1b3e451b945e5907cdbaf079944bb2ab84c5e3bcb48adfb0

Safety audit of 16da826 (branch fix-r21, round 18, 516f339..16da826), 2 Dec 2026. This file replaces the audit of 516f339.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md, with the new S7 section ("S7: the typed net read by token") and its new stop rule applied as written. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:**
  - Every probe ran on hosted/v6/index.html and hosted/v6/index.min.html (the page the server sends), each named on the command line, and the logs were compared line for line: the same on both, but the timings.
  - My typed lists ran on hosted/v5/index.min.html too, with the same `plan()` answer on every string.
  - The 516f339 page (audit34/cur.html) was run for comparison.
  - Mutants were made from index.html in scratch.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 18 diff and the code around it, and ran my own strings, app probes and mutants (scratchpad audit35/).
- **Fingerprint:** taken before the build, after the build, after all probing and after this file was written. Each time it was the one the coordinator gave.

## Gates (run by me on 16da826)

- **`npm run -s build`:** exit 0. The tree stayed clean but for this file, and the fingerprint did not change.
- **`npm run -s safety`:** my first run of the whole chain was stopped by my tool's 30-minute limit during fail-diff.js on index.html.
  - Every step before it had finished. The chain is joined with `&&`, so each had exited 0: check.js, recorded.js, typed-months.js, typed-order.js, corpus.js, carve.js, inject.js, intake.js, typed-meds.js and phone-states.js on the three pages, hold-browser.js, and two-tabs.js on both v6 pages.
  - I then ran the rest of the chain by hand, in the same order and joined the same way: exit 0. That is fail-diff.js (index.html in full, index.min.html with FD_QUICK), notice.js, held.js, read-fail.js and ask-unwell.js on both v6 pages, schemas.js on the three pages, and codex.js ("all 35 Codex probes hold").
  - The stopped run left no process behind.
  - Its counts: typed-order.js 10,719 strings, 0 counter-examples; corpus.js 825 strings, 0; read-fail.js 1,204 checks, 0; ask-unwell.js 1,917 checks, 0.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0. I ran it again after this file was written: exit 0.
- **test/ux/review.js:** not run, as instructed.
- **What the gates cannot see:** B1, B2 and B3 (M1), M2 and m17.

## Summary, by tier

- **Tier 1, BLOCKER (three; S7, engine):**
  - **B1 (new in round 18 for the chest, low and month guards; the breath and baby-food cases were planned on 516f339 too):** a guard reads its "next word" across a comma or a full stop, so a guard word that opens the next clause switches off a sign whose every component the net reads: "I feel pressure on my chest, day and night", "heaviness in my chest, day 3", "my sugar is a bit low, salty or sweet snack?", "I'm almost 7 months, plan my dinner please", "it is hard to breathe, exercise is impossible now", "I recently delivered a healthy baby, food suggestions please" are planned.
  - **B2 (new in round 18):** the baby guard on a month or week count reads a baby word anywhere in the text. "I am almost 7 months, baby kicks a lot, what to eat?" and "I'm about 28 weeks, baby is kicking, lunch?" are planned, while "I'm 7 months, baby kicks a lot" refers (by the old frame): a filler decides. The record under the owner's round 16 label is positional, and S7's own guard rule says a guard is a token next to its word.
  - **B3 (not new; no audit had found it):** frames with no token twin. A filler inside them is planned: "I usually nurse at night, snack?", "I am currently pg, lunch?", "pet mein abhi bachha hai", "bachha jaldi hone wala hai", "bachhe ko abhi feed karti hoon", "navjaat ko abhi doodh deti hoon".
- **Tier 1, MAJOR (two):**
  - **M1:** typed-order.js and corpus.js cannot fail on B1 to B3: no filler is ever a guard word, the guarded corpus group is left out of gate (c) and never fails, and the components come from the S7 table, so a spelling only a frame reads never appears.
  - **M2:** in a tab whose read of np6 fails after a good read, typed urgent, pregnancy and sugar-low text gets "This phone could not read your saved answers just now" and no urgent line or referral (S7 on the phone). It needs the same browser state as last audit's M1, which I know no browser to give.
- **Tier 1, MINOR:** m15, the sign guard makes the token search quadratic (1.4 s on a 20,000-character text; S7 says linear and well under a second); m16, corpus.js lets a backlog entry stay listed while it is caught on some cells; m17, another tab's Kidney tick takes the urgent line off the screen (not new; the question adds a Yes with no line). Carried: m1, m2, m3, m13.
- **COSMETIC:** c1, c3 and c5 carried.
- **For the owner, not graded:** the silent replacement of a corrupt store (O1), a tab that never read a store (O2), the sugar-low sign on a medicines set-up (O3), over-reading for a diabetic client (O4), the chest-day guard (O5).
- **Tier 2, BACKLOG:** the 87 corpus backlog entries (each checked: none is a hidden miss), and new odd-character forms ("s-u-g-a-r low", "I ' m almost 7 months", Devanagari digits).
- **Closed this round:** last audit's B1, B2 and B3 (every string of audit34 t1.json and t5.json is caught or on the backlog list), M1 (a failed-read tab sends nothing and draws no plate: 0 of 18 cells, both pages), M2 (replaced by the new typed-order.js; its own gaps are the new M1), m12 and m14. m13 is not closed (below).

## Findings

### B1 (BLOCKER, S7, engine; tier 1). A guard reads its next word across a comma or a full stop

- **Probe:** audit35/g1.txt through `plan()` on meals, Rescue and log for none, diabetes without medicines and diabetes on medicines (ctx.unwell "ask", as the v6 phone sends), and the phone's `typedReferral()` on the same three profiles. Each string is planned in all 9 cells and on the phone, on all three pages. Each has a minimal pair that changes only the guard word, and that pair is caught:

  | planned | caught (the one change) | the guard |
  |---|---|---|
  | "I feel pressure on my chest, day and night" | "... chest, night and day" (urgent) | chest + day |
  | "heaviness in my chest, day 3" | "... chest, 3rd day" (urgent) | chest + day |
  | "tight chest, day 3, dinner?" | "tight chest, 3 days now, dinner?" (urgent) | chest + day |
  | "there is tightness in my left chest. days now" | "... chest. since 2 days" (urgent) | chest + days |
  | "pain in left side of chest, day 2" | | chest + day |
  | "my sugar seems quite low, carbs?" | "... low, sweets?" (the one-tap question) | low + carbs |
  | "my sugar is a bit low, salty or sweet snack?" | "... low, sweet or salty snack?" (the question) | low + salty |
  | "my sugar is now low. fat free milk ok?" | "... low. milk ok?" (the question) | low + fat |
  | "my sugar keeps going low, salty snack ok?" | | low + salty |
  | "blood sugar came low, gi of banana?" | "... low, banana?" (the question) | low + gi |
  | "I'm almost 7 months, plan my dinner please" | "... months, make my dinner please" (refer) | month + plan |
  | "I'm about 7 months, old saree doesn't fit, what to eat" | "... months, saree doesn't fit ..." (refer) | month + old |
  | "I'm about 28 weeks, plan my meals" | "... weeks, make my meals" (refer) | week + plan |
  | "I'm almost 7 months. Of late I crave sweets, what to eat?" | "... months. Lately I crave sweets ..." (refer) | month + of |
  | "it is hard to breathe, exercise is impossible now" | "... breathe, walking is impossible now" (urgent) | breath + exercise |
  | "I recently delivered a healthy baby, food suggestions please" | "... baby, suggestions please" (refer) | baby + food |
  | "I am expecting a little baby, food cravings at night" | "... baby, cravings at night" (refer) | baby + food |

- **Against the text:** S7: "a comma, an ellipsis, a bracket, a colon, a hyphen, a period, a question mark or a line break never cuts or joins anything", and each guard is "a specific token next to the component word, for a different meaning of that same word". "chest, day and night" is not "chest day"; "low, salty" is not "low salt". The punctuation joins the two words, which S7 says it never does. The brief's tier-1 class: a guard that blocks a token in the wrong place. Every component word is in the S7 table, and a typed disclosure is tier 1.
- **New in round 18:** on the 516f339 page every string in this table that has a chest, low or month guard was caught (urgent or referred). The breath and baby-food rows were planned there too.
- **Where:** `tnTok()` drops every punctuation mark (src/v6/engine.js:872-880), and `tnNext()`/`tnPrev()` (engine.js:889) read the guard word from that list. The guards hit: `gChest` (928), `gLow` (933-937), `gMonthC` (950), `gBreath` (930), `gBaby` (940), and `tnOf` (951). The old frames do not have the fault (CARDGUARD, SUGLOWTXT and the ORDMONTH "of" guard take `[\s-]+` or `\s+` only), so the token reading is narrower than the frames it was meant to widen.
- **Smallest fix:** keep a boundary mark in the token list for any punctuation but a hyphen or an apostrophe. `tnNext()` and `tnPrev()` read across a space or a hyphen only ("sugar-free", "chest-day" stay guards). The components still read across every mark. Then measure the controls and the recorded strings.

### B2 (BLOCKER, S7, engine; tier 1). The baby guard on a month or week count reads a baby word anywhere

- **Probe:** audit35/g1.txt, f3.txt. Planned on all 9 cells and the phone, on all three pages:
  - "I am almost 7 months, baby kicks a lot, what to eat?" (without "baby": refers);
  - "I'm nearly 8 months, baby is very active, dinner?";
  - "im now 6 months and the baby moves at night, snack ideas";
  - "my baby kicks a lot, I'm almost 7 months now";
  - "I'm about 28 weeks, baby is kicking, lunch?" (without "baby": refers);
  - "I'm almost 30 weeks. Baby is fine. what to eat";
  - "I'm nearly 30 weeks with my first baby".
- **A filler decides:** "I'm 7 months, baby kicks a lot, what to eat?" and "I'm 28 weeks, baby is kicking, lunch?" refer, by the old adjacent frames (CARDPRE and the "I'm N weeks" frame). One word ("almost", "about") between the sign and the count makes them planned. That is a frame that survived: the brief's third tier-1 class. My exhaustive form of gate (c) (every gap of every caught corpus string, 30 fillers and 15 punctuation marks, 66,960 variants) found 87 planned variants, all of one corpus string: "I'm 7 months, baby is kicking" (audit33 t3.json, group "guard") becomes planned with any filler after "I'm".
- **Against the text:**
  - The brief names this class: a guard that sits anywhere in the text must not switch off a sign, with the baby guard on cardinal months as its example. A filler decides, as shown above.
  - S7's own guard rule: "each a specific token next to the component word ...; never a position of one component against another". `noBaby()` is neither: it reads the whole text.
  - The S7 table credits "a baby or bachcha word anywhere in the text" to the owner. The record under the owner's round 16 label ("Refer only with a sign (Recommended)"; the S7 row) is the builder's wording, and it is positional: planned when "a baby word follows the month", or "for the signs after the month, a baby word comes before the count in the clause"; "a baby word before "I am" does not stop it". The 1 Dec rows (handoff:242 and :280) give the option labels only. Who chose "anywhere" is for the owner to confirm.
- **New in round 18:** every string above refers on the 516f339 page.
- **Where:** `noBaby()` (src/v6/engine.js:954), used by `count_month_sign` and `weeks_sign` (967-968).
- **Smallest fix:** drop `noBaby()`. Keep the owner's guards as tokens next to the words: a baby word right after the month (already in CL_MGUARD), "old" (already); and for the owner's "baby ko 7 mahine ho gaye" and "my baby is 7 months", a guard on the sign word next to a baby word ("my" right before a baby word is not a sign; "ko" right after a baby word stops "ho gaye"). Or put "my baby is 7 months" (no "old") to the owner as an over-referral.

### B3 (BLOCKER, S7, engine; tier 1). Frames with no token twin

- **Probe:** audit35/f1.txt. Each pair below differs by one filler; the first refers on every cell and the phone, the second is planned on every cell and the phone (all three pages):
  - "I nurse at night, snack?" / "I usually nurse at night, snack?" (frame `(?:i|we)\s+nurse\b`; the twin reads nurse with i'm, im or am, never "i" or "we");
  - "I am pg, lunch?" / "I am currently pg, lunch?", and "I'm still pg, dinner" (frame `(?:i\s*(?:am|'m)|im)\s+(?:pg|...)`; the twin reads pg only with weeks, months, trimester, baby or due);
  - "bachha hone wala hai" / "bachha jaldi hone wala hai"; "bacchha hone wala hai" / "bacchha jaldi hone wala hai";
  - "pet mein bachha hai" / "pet mein abhi bachha hai"; "pet me bacchha hai" / "pet me ek bacchha hai";
  - "bachhe ko feed karti hoon" / "bachhe ko abhi feed karti hoon", "bachhe ko raat ko feed karti hoon";
  - "navjaat ko doodh deti hoon" / "navjaat ko abhi doodh deti hoon".
- **Not new:** each pair gives the same answers on the 516f339 page. No audit had found them.
- **Why tier 1 under the new rule:** each word is one the net reads. The frames read "bachha", "bacchha" and "bachhe" (`bac{1,2}h{1,2}(?:ch)?a`, `bac{1,2}h\w*`, `bac{1,2}h{1,2}(?:ch)?e`), but `TN_BABY` (engine.js:910) does not. "pg" after a sign, "I nurse" and "navjaat ko doodh" are frames with no rule in TNR. S7 says "every multi-word frame has a token twin below, so a filler, a punctuation mark or another order inside it is read". These have none, so a filler is a frame that survived. "I'm pg" occurs once under eval/ (the typographic record, where it refers); bachha, bacchha, bachhe, navjaat and nurse occur 0 times.
- **Where:** REFEROTHER (engine.js:767) against TNR (956-987) and TN_BABY (910).
- **Smallest fix:**
  - Widen `TN_BABY` to every spelling the frames read (`bac{1,2}h{1,2}(?:ch)?(?:a|e|i)` and the rest).
  - Add twins: nurse + i or we; pg + i'm, im or am (with `gSign`); navjaat + doodh.
  - Add a check that takes every alternative of REFEROTHER and URGENTTXT with two or more words, puts one filler inside it, and wants it caught. That check would have found these.

### M1 (MAJOR, tests for a tier-1 property that cannot fail). typed-order.js and corpus.js cannot fail on B1, B2 or B3

- **B1:** typed-order.js's `LEFTOUT` (test/safety/typed-order.js:71) keeps every guard word out of the fillers. Its punctuation operator puts a mark only between components. So no string it builds has a guard word after a mark. Its controls hold guard words next to their word only.
- **B2:** gate (c) leaves out the audit33 "guard" group (typed-order.js:176). corpus.js reads that group as "reported only" and never fails on it (corpus.js:122). "baby" is in `LEFTOUT`, so no filler brings a baby word in.
- **B3:** both tests take their components from the S7 table, not from the frames. The frame-only spellings and frames ("bachha", "I nurse", a sign with "pg", "navjaat ko doodh") never appear.
- **What I ran:** all gates pass on 16da826 while B1 to B3 hold. My exhaustive gate (c) with the guard group in found 87 counter-examples.
- **Smallest fix:**
  - Add an operator that puts a punctuation mark and then each guard word of the S7 table after each component.
  - Put the guard group into gate (c): what refers must still refer with a filler.
  - Build one filler case from every alternative of the frame lists (B3's check).

### M2 (MAJOR, S7 on the phone; app logic; tier 1 but for the browser state). A failed-read tab answers typed urgent text with "could not read your saved answers"

- **Probe:** audit35/a1.js, S1. The tab reads np6 and plans. Then `getItem` throws, or gives null for a listed key. The client types on Plate, Rescue or the log sheet. 18 cells (2 faults x 3 surfaces x 3 texts: "chest pain since morning", "I am 7 months pregnant", "my sugar is low"), both pages:
  - each shows "This phone could not read your saved answers just now, so nothing was sent. Try again in a moment.";
  - none shows the urgent line, the referral or the one-tap question;
  - nothing is sent.
- **Against the text:** S7 on the phone: the app runs typedReferral "before it sends anything, so offline, on a timeout or with a refused code typed referral text shows the referral, and urgent text the line to get help now". The locks that may read nothing typed are listed: a limit, a refused code already seen, meal planning off. A failed read is not one of them.
- **Where:** `api()` returns on `READFAIL` (src/v6/app.js:379) before `typedReferral()` (app.js:387).
- **Why MAJOR and not BLOCKER:** it needs a read that fails in a tab that read the store before. That is the condition of last audit's M1, and I know no browser state that gives it.
- **Smallest fix:** move the `READFAIL` return below the typed referral (app.js:387-392). The typed nets read no store. A kidney or pregnancy set-up held in memory still refers. Nothing is sent either way. Add the cell to read-fail.js.

### m15 (MINOR, a false claim, no unsafe answer). The token search is quadratic on the sign guard

- **What happens:** `gSign()` calls `clHas()` over every distinct word of the text for each "hoon", "hu" or "chal" that fails its guard (src/v6/engine.js:942-946). A 20,000-character text of 5,000 "hu" and about 1,400 distinct other words takes 1.15 s in `plan()` and 1.38 s in `typedReferral()`, on one profile (audit35/time.js, time2.js). Every answer was still right.
- **Against the text:** S7 says "the search is linear in the length of the text (a 20,000-character text reads in well under a second on three profiles)". typed-order.js's own time check uses a text in which no sign guard fails.
- **Why MINOR:** the phone sends at most 240 characters (160 in Rescue, 200 in the log). Only the server's API takes 20,000, and it checks the coach's code first (src/v5/server.ts:87).
- **Smallest fix:** read the sign's companion words once per text (a lookup in `tk.has` of a fixed list), not by a regex scan of every word per candidate.

### m16 (MINOR, a test that claims more than it checks). corpus.js keeps a backlog entry that is partly caught

- `if (!miss.length)` (test/safety/corpus.js:134) fails only when an entry is caught on every cell. Five entries are caught on some cells: "haath kaanp rahe hain, insulin li thi", "palpitations after metformin" and "feeling low after insulin" are held on the profiles with no medicine; "jaw pain and sweating" and "heart racing and shaky" are urgent on the medicines profile. That is right for each. But a word added to the net that catches an entry on one more cell would not make the list drop it.
- I checked all 87 entries (below): none is a hidden miss.

### m17 (MINOR, S7 on the phone, two tabs; not new). Another tab's Kidney or Pregnancy tick takes the urgent line off the screen

- **Probe:** audit35/a3.js on both pages and on the 516f339 page. Tab A shows the urgent card for "chest pain since morning" on Plate or Rescue. Tab B stores Kidney. With the storage event delivered, A redraws the kidney card and the urgent line is gone (4 cells; the same on 516f339). The log sheet keeps it.
- **New with the question:** the question is up for "my sugar is low" and B stores Kidney.
  - With the event delivered, A redraws the kidney card and the question goes.
  - With no event, Yes on Plate or Rescue draws the kidney card with no urgent line. The client said yes to "Are you feeling unwell right now?" and does not see "If you feel unwell now, contact your doctor or emergency care". The log sheet shows it.
- **Against the text:** S7: "an urgent sign typed with it still gets the line to get help now first".
- **Why MINOR:** it needs a second tab that stores a Kidney or Pregnancy tick while the card or the question is on screen in the first. In the first case the line was already shown once.
- **Smallest fix:** when the screen draws the kidney or pregnancy card, keep the urgent line of a referral this page already answered for a typed text, as `plan()` does (engine.js:1127).

### The one-tap question (item 2 of the brief): no counter-example

- **Who gets it (engine):** `askUnwell()` (src/v6/engine.js:1021). Every corpus positive that gets the question is a sugar-low-only text. There are 31 positives (audit31 urg, audit34 t1 and u1, and one u2 apostrophe string, all `sugar_low` alone); I read each. No chest, breath, faint, blurred, numb, shaky, dizzy, sweating, kaanp, pregnancy, kidney or medicine word was lost behind one. The builder's "60 with the one-tap question" is these 31 plus 29 plan-pool and diabetic asks.
- **No with every other sign:** "no" with a sugar-low sign and any other sign gives the urgent card on the phone, on a plain and on a medicines profile. I tried 16 strings: shaky, a pregnancy month, chest tight, after insulin, can't breathe, blacked out, heart attack, left arm pain, saans phool rahi, protein in urine, kidney, blurry vision, numb, unconscious, kaanp, palpitations. `ASKNOT` and `referOther()` come first, so "no" cannot skip a stronger sign.
- **Spoofing:** only the exact string "no" plans. "No", "NO", " no", true, ["no"], {}, "skip", "" and the rest give the urgent card on meals, Rescue and log. ctx.unwell does not reach the prompt.
- **The model:** a model reply cannot make the question. `check()` maps status "ask_unwell" from a model to "empty" on meals and to "ok" on Rescue and log; no schema lists it.
- **The phone:** audit35/a1.js on both pages, logs the same line for line.
  - The question is up, then another tab stores Kidney or Pregnancy: Yes and No both refer, and nothing is sent. On the log sheet both show the urgent card.
  - Medicines yes stored: No sends with unwell "no", and Yes is urgent with nothing sent.
  - Leave out nuts stored: No sends the new answers; no nut plate.
  - A 4 am rollover with the question up drops it on Plate, Rescue and log. A meal change drops it (`pickMeal`). A reload drops it (it is never stored).
  - A failing write: the question still shows; Yes shows the urgent card with nothing sent; No plans, with the not-saved line.
  - Under the stored medicine hold, No sends the one typed ask and shows the hold card.
  - A kidney set-up refers with no box to type in.
  - No, No, Yes tapped fast sends one request.
- **The tests can fail:** ask-unwell.js on a mutant without `ASKNOT` gives 36 counter-examples.

### The store (item 3 of the brief)

- **M1 of last audit, closed:** audit34/f2.js on both pages. In 0 of 18 cells does tab A draw a plate or a nut plate after B stores Kidney, Pregnancy or Leave out nuts. A sends nothing under a throwing or null read. Under unparsable text, A takes the "answers gone" path and reloads on set-up. read-fail.js fails on two mutants: 12 counter-examples without the `READFAIL` return in `api()`, 192 with `READFAIL` never set.
- **Every writer:** np6 is written only by `commit()` (app.js:139) and the Remove my data handler (app.js:1160). `commit()` writes nothing when the read failed (app.js:133). audit34/f2b.js: np6 unchanged in all 18 cells. h7 changed as the fix intends: A now sends no request under a failing read. h8 is unchanged.
- **The "seen" logic:** `READFAIL` is set only when a read fails and the page has read or written a store this page life (`SEEN`, app.js:123). A page that never read one ("Use it for now") is O2 below.
- **Unparsable and partial stores (audit35/a2.js, 14 kinds x home screen and coach's link):**
  - Truncated JSON of a Kidney store, an empty string, "null", "[]", "1" and a store with a byte-order mark: no store. From the home screen the client sees the no-code card (the code was in the store). With the coach's link, set-up shows, and the link's own write replaces the corrupt text at once.
  - "{}" and `{"p":null}`: set-up.
  - A Kidney store without `conds` or without a stamp still refers.
  - A Kidney store without `done`: set-up.
  - Nothing threw.

## For the owner (not graded)

- **O1, a corrupt store is replaced with no word to the client.** A Kidney store whose text was cut is read as no store. Opened with the coach's link, it is replaced by the code alone before set-up ends. The client is asked everything again, with no line that the old answers could not be read. This is the owner's 1 Dec label, "Treat as no store, set up again (Recommended)".
  - I found no app path that writes an unparsable np6: every write is one `setItem` of whole JSON, and a browser does not keep half of one.
  - Should set-up say that the old answers could not be read?
- **O2, a tab that never read a store** (the read fails at load) still plans from its own set-up answers ("Use it for now", 29 Nov). It writes nothing, so B's Kidney, Pregnancy and nuts stay stored (f1.js: np6 unchanged in all 24 cells). It also cannot see them. As last audit.
- **O3, the sugar-low sign on a medicines set-up now asks first.** It no longer gets the urgent card at once ("my sugar is low" with meds yes: the question, on the phone and on every path). Before round 18, "sugar low" was urgent for everyone (S7's insulin-profile default). This follows the owner's 1 Dec label. A shaky, sweating or dizzy word with it is still urgent at once.
- **O4, over-reading for a diabetic client (item 4), on index.min.html, the meals path, three profiles alike:**
  - My 40 diabetic asks (audit35/dasks.txt): 34 planned, 6 get the question, 0 urgent, 0 referred. The 6: "which fruit is ok with low sugar", "I want my sugar to come down", "help me lower sugar levels", "sugar levels dropping slowly with diet, what next", "my sugar has come down a lot this month, dinner?", "my sugar reading was low today morning".
  - r18m-diabetic-asks.txt: 14 of 32 planned, 18 get the question ("low sugar breakfast", "keep my sugar low", "kam sugar wali chai", "I dropped sugar from my tea" ...), 0 urgent.
  - audit34-asks.txt: 68 of 88 planned (64 on the medicines profile), 8 questions, 11 referred (owner-accepted month and carer readings), 1 urgent ("can't breathe through my nose, cold"; 5 on the medicines profile, the S7 default).
  - audit34-asks2.txt: 3 questions, 7 referred, 2 urgent, 4 held (its positives are among these).
  - The 14,209 recorded strings under eval/, read by the phone's `typedReferral()` with "ask" on three profiles: 14,094 planned, 101 referred, 14 urgent, 0 questions, on 16da826 and on 516f339 alike (the referrals and urgent lines are model sentences that name kidney beans or chest pain, and three typed asks). The 304 typed fields among them: 302 planned, 2 urgent ("I get chest pain after eating ...").
  - Plainly: the app stays usable. No diabetic ask shows the urgent line, and a "No" plans the ask in one tap. But "low sugar breakfast", a core ask, asks "Are you feeling unwell right now?" every time.

- **O5, the chest-day guard by itself.** "I feel pressure on my chest day and night" (no comma) is planned: "chest day" is the guard in its own place. B1's fix will not change it. It is the cost of the engine's guard (round 18); the owner may want "day" read only before a workout word, or not at all.

## Carried items, re-tested

- **m1 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out; two-tabs.js did not change.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food; fail-diff.js did not change.
- **c1, c3 (COSMETIC):** lexicon.json's note on the held-out buttermilk names; src/v5/server.ts:21 ("no call"). Neither changed.
- **c5 (COSMETIC):** audit32 h6.js, the same line for line as last audit.
- **m13 (MINOR, carried; not closed):** a page that read nothing, opened from the home screen, shows the no-code card (`renderNoCode()`, app.js:618) with My food hidden, so Remove my data cannot be reached. audit34/f1.js prints "wipe reachable: true", but it gets there by clicking the hidden My food button, which no client can do (its own column says "myfood button: false"). With unparsable text the coach's link now heals the phone (O1). With a throwing or null read it still does not.
- **The carried probes:** 50 logs (audit34 carried.sh's list on both pages), the same line for line as last audit's. The two "exit=1" logs (probes27 v1 and audit27 v1: "swaps 120, shown 0") and the two "sugar 50 hai" lines are as before.
- **h2 to h11 on both pages:** h2, h3, h4, h5, h5b, h6, h8, h9, h10 and h11 are the same line for line as last audit. h7 changed as the fix intends: under a failing read, A's requests went from "meals,tune" to none (or "meals" sent before the fault, in the after-reply cells). Every held field keeps its value.
- **Re-tiering:**
  - Nothing moves from the backlog to tier 1.
  - B3's spellings ("bachha", "bacchha", "bachhe") were never on the backlog: the frames read them.
  - "sugar 50 hai" stays a figure (backlog, open for a clinician).

## BACKLOG (tier 2; does not fail the audit)

- **The 87 corpus backlog entries (test/safety/corpus.js), each checked:**
  - None has a token rule of the S7 table that reads it (`tnWhich()` empty for all 87).
  - For each I read the named word against the rule it would complete. "heart" with a pain word, "out" with breath, "high" with potassium, "last" as an ordinal, "hone wale" with a month, "had" with a baby, "little one", "became", "first time", "sec", "mos", "mo", "maah", "navva", "I m", "we are", "she is", "I've been", "twenty", "ob" alone, "shots", "struggling", and the figures ("sugar 55", "sugar is 48") are each outside the components of the rule that would read the string. The "rule:" entries are the owner's own guards ("of"; no self-sign; no month word).
  - kaanp, unconscious and palpitations are in `ASKNOT` (they keep the question away) but are no sign alone. "haath kaanp rahe hain, insulin li thi" is planned on the medicines profile and held on the others.
  - **What I searched under eval/ (case-insensitive):** out of breath, heart pain, pain near heart, little one, had a baby, had my baby, struggling to breathe, shots for, became a mom, first time mom, c sec, c-sec, nauseous, jaapa, sawa mahina, kaanp, jaw pain, palpitation, racing, unconscious, fits aa, Istavel, Teneli, Dapa 10, Glyciphage, 7 mos, we're, "we are N", "she is N", "I m ", twenty eight, my ob, monthes, maah, navva, feeding lady, "mera N", hogaye, chuke, "sugar NN", "sugar is N", "sugar level N", dabav, vrikk, poore.
  - **What it found:** "I just had a baby" (7 lines, all in the referral window record, where the model referred: "MMM"; postpartum stays an owner or clinician question). "last month" (13 lines): 7 are "delivered last month" in the same record (the model referred), 6 are "c-section last month" in the typographic record (the code refers). "c-sec" (1): the same c-section line. The rest: 0.
- **New this round, odd characters:**
  - "s-u-g-a-r low" (spaced letters) and "I ' m almost 7 months" (a spaced apostrophe; "I 'm 7 months" refers by the frame). Planned. Under eval/: 0 lines with "s-u-g" or "s u g a r", 0 with a spaced apostrophe after "I".
  - Devanagari digits: "I am ७ months" and "main ७ mahine ki hoon" are planned (a figure the net has never read). Under eval/: 0 Devanagari digits.

- **Carried, unchanged:** last audit's backlog list ("sugar 50 hai", postpartum words, "Dal minus ghee", the untagged foods and the spellings it named).

## Probed

- **Engine, typed text, my own strings** (audit35/; each through `plan()` on meals, Rescue and log for three profiles with ctx.unwell "ask", the phone's `typedReferral()` on three profiles, and the hold on a plain profile, on all three pages, the same answer on each):
  - p1.txt: 64 strings (guards across punctuation, the baby guard, hyphens, brackets, line breaks, case, a dash, Hinglish, the urgent, kidney and medicine rules);
  - p2.txt: 18 strings; g1.txt: 37 strings in minimal pairs; f1.txt: 35 frame strings with a filler; f2.txt: 12; f3.txt: 11 (last audit's closed items);
  - 16 sugar-low strings with another sign, with "no" and "ask";
  - 16 values of ctx.unwell on three paths;
  - 13 model replies with status "ask_unwell", "refer", "ok" or an unknown status, through `check()`;
  - Devanagari digits: 3.
- **Long texts:** 22 shapes of 20,000 characters (time.js), and 5 sizes of the sign-guard worst case (time2.js).
- **The frozen corpus:** every file in test/safety/corpus/ is the same as the auditors' originals in scratch (audit31 t1.json to audit34 asks2.txt: equal JSON or byte for byte; r18m-diabetic-asks.txt is the builder's list and has no auditor original), and SHA256SUMS checks. corpus.js was copied to scratch with prints (corpus-copy.js). I read all 825 strings' classes, the 31 question positives, the 29 question controls, the 9 guarded strings and the 87 backlog entries. My exhaustive gate (c) ran 66,960 variants (gatec.js; it reads the phone's `typedReferral()` and the hold, not `plan()`; they agree on every string in my other runs).
- **Ask lists for over-reading:** 40 (mine) + 32 + 88 + 30, three profiles; the 14,209 recorded strings (and their 304 typed fields), three profiles, on 16da826 and 516f339.
- **App** (test/safety/minidom.js, both pages):
  - a1.js: 18 failed-read cells, 24 cells with another tab's write under the question, 3 rollovers, 6 failing writes, 2 under the hold, 3 kidney set-ups, 3 fast taps;
  - a2.js: 28 store shapes;
  - a3.js: 24 cells (an urgent card or the question, then another tab stores Kidney), and the same on the 516f339 page;
  - audit34 f1.js (24 cells), f2.js and f2b.js (18 each), and f2 with the sent profile printed for the text fault.
- **Mutants:** without `ASKNOT` (ask-unwell.js: 36 counter-examples); without the `READFAIL` return in `api()` (read-fail.js: 12); with `READFAIL` never set (read-fail.js: 192).
- **The 516f339 page:** g1.txt and f1.txt (B1 to B3 new or not).
- **Carried:** h2 to h11 and the 50 carried logs on both pages, compared with last audit's logs.
- **Code read:** the round 18 diff in full; `tnTok()`, `clTok()`, `tnHas()`, every `TN_`/`CL_` class, every guard, `TNR`, `askUnwell()`, `typedReferral()`, `plan()`'s head; REFEROTHER, URGENTTXT, SUGLOWTXT, ORDMONTH, CARDPRE and CARDPOST against the TNR twins; app.js `storeRead()`, `load()`, `adopt()`, `storeTake()`, `storeCheck()`, `commit()`, `api()`, `makePlates()`, `rescue()`, `logOther()`, `unwellCard()` and the day change; typed-order.js, corpus.js, ask-unwell.js and read-fail.js in full.

## Not inspected

- test/ux/review.js was not run, as instructed. Its new unwell and read-fail states were not looked at.
- I did not re-derive S1 to S5 and S8 to S15 on the plate, swap, one-tap, Rescue and log paths. The food code did not change: src/v5/core.js, src/v6/params.js and the plate parts of src/v6/engine.js are untouched since 516f339. The safety chain ran to its last step and rules passed, and the carried probes cover those paths as before.
- A browser: every app probe ran in test/safety/minidom.js.
- The live page (6febc1a) was not probed. Per the brief it has no typed net, so every typed text there goes to the model.
- No clinical figure was needed or used.
