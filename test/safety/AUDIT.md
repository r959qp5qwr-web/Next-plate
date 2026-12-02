VERDICT: FAIL
BUILD: 3116d2a2356cffdb49c547c9902f11470530afa0958fb2beaba649b8b3df9099

Safety audit of c2ec18a (branch fix-r21, round 19, 16da826..c2ec18a), 2 Dec 2026. This file replaces the audit of 16da826.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR. Round 19 changed only the typed net (engine.js), the phone's typed-text order and `blockedUrgent()` (app.js), and tests; core.js, params.js and server.ts are untouched since 16da826.
- **Pages:** every probe ran on hosted/v6/index.html and hosted/v6/index.min.html, each named on the command line, and the logs were compared: the same on both, but for timings. The engine probes ran on hosted/v5/index.min.html too, with the same answers. The 16da826 pages (from git) were run for comparison. Mutants were made from index.html in scratch.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 19 diff and the code around it and ran my own strings, a sampler over the deleted frames, app probes and mutants (scratchpad audit36/).
- **Fingerprint:** taken before the build, after the build, after all probing and after this file was written: each time the one the coordinator gave. The tree was clean but for this file.

## Gates (run by me on c2ec18a)

- **`npm run -s build`:** exit 0; the fingerprint did not change.
- **`npm run -s safety`:** the whole chain, in one run: exit 0 ("all 35 Codex probes hold"). Among its counts: typed-order.js 10,719 strings, 0; guard-touch.js 1,415,420 variants on index.html, 0 (13,304 excused as touching guards); noframe.js 837 strings, 0; corpus.js 897 strings, 0; typed-first.js 181 cells, 0; ask-unwell.js 1,917 checks, 0; read-fail.js 1,204 checks, 0.
- **`npm run -s rules`:** exit 0. **`npm run -s words`:** exit 0, and again after this file was written.
- **test/ux/review.js:** not run, as instructed.
- **What the gates cannot see:** B1, B2 (M1), m17, m18.

## Summary, by tier

- **Tier 1, BLOCKER (two; S7, engine; every path and the phone):**
  - **B1:** a dash between two clauses is read as a touch. A spaced hyphen (" - "), a doubled one (" -- "), an en dash or an em dash (the phone's automatic punctuation makes "--" an em dash) lets a guard read the next clause, as a comma did before round 19. "I'm almost 7 months — plan my dinner please", "I recently delivered a healthy baby - food suggestions please" and "I'm 28 weeks – baby is kicking – lunch?" are planned; the comma forms refer. Five urgent strings drop from the card to the question ("I feel pressure on my chest — day and night"). Graded on the reading that S7's "hyphen" is the one inside a word; the verdict does not rest on B1 (below).
  - **B2:** deleting the frames lost readings 16da826 made. (a) Joined forms: each deleted frame read a gap that may be empty (`\s*`, `[\s-]*`, `i\s*am`); no token twin does. "cantbreathe since morning, what to eat", "can'tbreathe", "unable tobreathe" and "troublebreathing" (urgent on 16da826) are planned; "iam 7 months, lunch?", "iam pg", "iam nursing", "I am in my 7thmonth", "8thmonth chal raha", "saatmahine ho gaye" and "I'm sevenmonths" (referred on 16da826) are planned. 261 of 281 generated joined strings that 16da826 caught are planned now. (b) Stems narrowed to closed lists: "due in febuary", "due in decemeber", "maa banugi", "breast feding my baby", "I'm pumping breastmilk at work, snack?" and "mom tobe" (referred on 16da826) are planned. B2 alone fails the audit.
- **Tier 1, MAJOR (one):** **M1:** guard-touch.js, noframe.js and typed-order.js cannot fail on B1 or B2: no operator puts a dash between two words or closes a gap, and guard-touch.js's own touch reader counts a spaced hyphen as no mark. It also excuses any touching guard, not only the S7 table's named misses.
- **Tier 1, MINOR:** m18 (new): a guarded or sugar-low phrase with a medicine word is the urgent card at once ("I take insulin, low sugar snack ideas"; held or planned on 16da826). m17 (narrowed, carried): after a reload, the kidney or pregnancy card drawn after typed urgent text has no urgent line. Carried: m1, m2, m3, m13.
- **COSMETIC:** c6 (new): the no-ask caller is reachable and is what the weekly sample measures. Carried: c1, c3, c5.
- **For the owner, not graded:** O6, the accepted misses are complete signs a client would type ("I'm 7 months plan my dinner"); O7, the urgent line on a kidney or pregnancy card outlives the day in an open page; O4 over-reading numbers; O1 to O3 carried. O5 is closed (the chest-day guard now asks).
- **Tier 2, BACKLOG:** "I'm in my 7th week" (never read; 16da826 too), "I'm expecting delivery in March" and "my baby is 7 months along" (a guard in its own place, sentence meaning), a zero-width space or a guard word glued to a sign word ("7 monthsplan"). Carried: last audit's backlog.
- **Closed this round:** last audit's B1 for every mark but a dash (comma, semicolon, slash, bracket, quote, ellipsis, line break and the full-width comma all break a touch: 0 planned of 34 g1 strings each; the full stop by g1's own lines, which corpus.js reads), B2 (the baby guard touches the count), B3 (every audit35 f1 string refers), M1 for those three (mutants below), M2 (typed text before every early return), m15 (the sign guard's worst case from audit35 time2.js now reads 20,000 characters in 77 ms, was 1.4 s; typed-order.js bounds it at 1.5 s), m16 (corpus.js's PARTIAL list, read). m17 is closed for a page that stays open (narrowed below).
- **Does the typed net have any remaining frame?** No frame rule that catches remains for Latin text: the 17 names are gone and `TNR` reads every list by token. What still reads by position, each written in S7: REFERNL (other scripts) and the Devanagari medicine names; three exemption readers that can only take a catch away and fail closed when a word is put inside them (`kidneyBeans()`, `pregoOut()`, S6's release shapes); the two touch twins ("7 va mahina", "I am in do month"); and the guards, by design. But the deleted frames also read empty gaps and open word stems; the twins kept neither, and B2 lists what that lost.

## Findings

### B1 (BLOCKER, S7, engine; tier 1). A dash between two clauses is a touch

- **Where:** src/v6/engine.js, `clTok()` (built page: `function clTok`): the boundary class `[^ \t0-9a-z'\-]+` leaves every hyphen out, so a hyphen run, spaced or not, is dropped and the words on both sides touch. `norm()` (src/v5/core.js:204, `DASHRX`) folds en and em dashes into "-" first.
- **The rule, and the reading I grade on:** S7 says two things. "A run of any mark but a space, a tab, a hyphen or an apostrophe stays in the word list as one boundary word", and intake folds typographic dashes into "-" (the raw-field rule). It also says: "a guard word touches its word across a space or a hyphen only, never across a comma, a full stop, a bracket, a colon, a question mark, a line break or any other mark". The handoff row of 2 Dec gives the space-or-hyphen clause as "the engine's reading"; the coordinator's summary of the owner's answer is "punctuation breaks the touch". Read literally, a spaced hyphen is a hyphen and these strings are the same as the space forms the owner accepted (O6). I grade on the other reading: the hyphen that may touch is the one inside a word ("chest-day", "sugar-free", S7's own examples), and a dash between clauses is punctuation. If the owner rules the literal reading, B1 is an owner item; the verdict does not change (B2).
- **Probe:** audit35/g1.txt (the guard minimal pairs; now in the frozen corpus), each comma or full stop replaced by each of 20 separators (audit36/d1.js), through `plan()` on meals, Rescue and log for three profiles and the phone's `typedReferral()` with "ask":
  - comma, semicolon, slash, "+", "&", "*", quote, bracket, ellipsis, line break, full-width comma (20 separators in all with the ones below): 0 of 34 planned (the fix works for them);
  - " - ", " -- ", " – ", " — " and "—" with no spaces: 9 of 34 planned in every cell, and 5 urgent strings ask instead of the card (4 chest, 1 breath):

  | string | comma form | dash form |
  |---|---|---|
  | "I'm almost 7 months — plan my dinner please" | refer | planned |
  | "I'm about 7 months — old saree doesn't fit — what to eat" | refer | planned |
  | "I'm about 28 weeks — plan my meals" | refer | planned |
  | "I recently delivered a healthy baby — food suggestions please" | refer | planned |
  | "I am expecting a little baby — food cravings at night" | refer | planned |
  | "I am almost 7 months — baby kicks a lot — what to eat?" | refer | planned |
  | "I'm 28 weeks — baby is kicking — lunch?" | refer | planned |
  | "I feel pressure on my chest — day and night" | urgent | the question |
  | "it is hard to breathe — exercise is impossible now" | urgent | the question |

  - A tab and a space are spaces by the rule, and a no-break or ideographic space folds to a space: these plan as the space forms do (owner-accepted, O6).
- **On the phone (audit36/app1.js, minidom, both pages):** the three dash strings I typed on Plate, Rescue and the log sheet were sent and planned (plates drawn, a dish, a logged meal).
- **Not new as a class:** on 16da826 every mark let a guard through (last audit's B1). Round 19 closed it for every mark but the dash. Last audit probed a dash only inside a sign ("Chest—pain").
- **Recorded:** 0 typed fields under eval/ hold a dash between words (49 distinct typed texts). This is typed text, a disclosure the client writes, so it is tier 1 whatever its frequency.
- **guard-touch.js with the separator changed (gt-sep.js):** " - " and " -- " give 0 counter-examples and 19,022 excused touches, because the test's own touch reader also reads a spaced hyphen as no mark; " — " gives 5,747, as a no-break space does, because that reader does not fold either character (the engine reads a no-break space as a space, by the rule). So the test cannot see B1 either way.
- **Smallest fix:** in `clTok()`, read a hyphen as a touch only when it joins two letters or digits with no space ("chest-day", "sugar-free"); any other hyphen run (" - ", " -- ", "- ", " -") is a boundary word. A joined em dash is folded to "-" by `norm()` before the net reads it; either read the text before `DASHRX` for S7 or accept "months—plan" as a hyphen. Add the dash separators to guard-touch.js.

### B2 (BLOCKER, S7, engine; tier 1). Readings of the deleted frames are lost: joined forms and open stems

- **Where:** src/v6/engine.js, the twins in `TNR` and `tnTok()`. The deleted frames read gaps that may be empty; the words of `clTok()` cannot:
  - URGENTTXT: `(?:can'?t|cannot|can\s+not|unable\s+to|difficult(?:y)?\s+(?:to\s+)?|trouble)\s*breath\w*` ("cantbreathe" was one sign; it is now one word that is no breath word);
  - REFEROTHER and CARDPRE: `i\s*(?:am|'m)` ("iam" was a sign; it is now an unknown word);
  - ORDMONTH, CARDPRE and CARDPOST: `[\s-]*` between the ordinal or the count and the month word ("7thmonth", "saatmahine", "sevenmonths");
  - and open stems the twins narrowed to closed lists: `due\s+(?:in\s+)?(?:jan\w*|feb\w*|...)` (now exact month names), `maa\s+ban\w*` (now ban, bani, banna, banne, banungi, banegi, baney, bano, bann*), `breast[\s-]*fe\w*` (now the feed words and fed), `pumping\s+(?:breast[\s-]*)?milk` (now pump with milk, breast or a month word: "breastmilk" is one word that is none of them), `mom[\s-]*to[\s-]*be`, `pet\s+(?:mein|me|mai)\s+bac{1,2}h\w*`.
- **Why tier 1:** S7 says the frames were deleted with "no caught string lost on any pool", and the brief asks that every twin catch what its frame caught. These are typed words the 16da826 net read; the stop rule's BACKLOG is for a word, spelling or figure the net has never read. S7 records the month-name narrowing on purpose ("can't decide" and "decision" are not December); the fix is a list of misspellings, not the open stem.
- **Probes (audit36/glued.txt, glued2.txt, glue-gen.js; 16da826's page against c2ec18a's, the same on both pairs of pages and on v5):**

  | string | 16da826 | c2ec18a |
  |---|---|---|
  | "cantbreathe since morning, what to eat" | urgent | planned |
  | "I cantbreathe properly, lunch?" | urgent | planned |
  | "can'tbreathe, snack?" | urgent | planned |
  | "unable tobreathe, dinner?" | urgent | planned |
  | "cannotbreathe, lunch" | urgent | planned |
  | "troublebreathing, lunch" | urgent | planned |
  | "iam 7 months, lunch?" | refer | planned |
  | "iam 28 weeks, lunch?" | refer | planned |
  | "I am in my 7thmonth, lunch?" | refer | planned |
  | "8thmonth chal raha" | refer | planned |
  | "saatmahine ho gaye, kya khaun" | refer | planned |
  | "satmahine chal raha hai" | refer | planned |
  | "I'm sevenmonths, dinner?" | refer | planned |
  | "7vamahina chal raha hai" | refer | planned |
  | "iam pg, lunch?", "iam nursing, lunch?" | refer | planned |
  | "due in febuary, lunch?", "due in feburary", "due in decemeber, dinner?", "due in novmber", "due in septmber", "due in janury", "due in octobr" | refer | planned |
  | "maa banugi, kya khaun", "maa banoongi", "main maa banane wali hoon", "maa banti hoon" | refer | planned |
  | "breast feding my baby" | refer | planned |
  | "pumping breastmilk, lunch?", "I'm pumping breastmilk at work, snack?" | refer | planned |
  | "mom tobe, lunch?", "pet mein bachu hai" | refer | planned |

  - Generated (glue-gen.js): breath words joined, 18 of 18 caught strings planned now; "iam" with a count, 18 of 18; a count joined to a month word, 165 of 195 (only digit counts survive: "7months" splits); an ordinal joined to a month word, 60 of 60.
  - A regex sampler over the 16da826 frames (rxgen.js and fdiff.js: 2,400 samples, 1,851 distinct, in four carriers): 716 of 7,404 carriers lost or downgraded (179 distinct strings: 161 a count or ordinal joined to a month word, 3 breath words joined, 15 the stems above with random tails).
  - The same, one top-level alternative at a time (falt.js: 154 alternatives, 2,375 distinct samples): 258 lost. By alternative: closed gaps (breath 7, "i am" 10 and 1 for "i am nursing", ordinal and month 14, count and month 9, "low potassium" 1); stems (`pet mein bach*` 33, `bacche ko feed*` 33, `breast fe*` 26, `maa ban*` 24, mom-to-be 17, due with a month stem 11, pumping breastmilk 1); counts of more digits than a pregnancy has ("57 months along", "78st month chal", "597 weeks": 71, not plausible).
  - On the phone (app2.js, typed-first.js's seven store states with these texts): "cantbreathe since morning" and "iam 7 months, lunch?" are planned and sent with a store that reads, under the hold and with unsaved answers; under a failed read the read-fail card shows; after another tab's Kidney tick the kidney card shows with no urgent line.
- **Recorded:** 0 lines under eval/ or in the frozen corpus with "iam ", "cantbreath", "saatmahin" or an ordinal joined to "month". Typed text, tier 1.
- **Smallest fix:** in `tnTok()`, before the words are taken, split the joints the frames read: "iam" read as "i am"; a count word or ordinal joined to a month word, split; "cant", "can't", "cannot", "unable to", "to" and "trouble" joined to breath*, split. Give the narrowed classes back their readings by list: the common month misspellings after "due" (febuary, feburary, decemeber, novmber, septmber, janury, octobr and the like), "maa" with ban* but not "banaya" or "banana", "breast" with fe* but not "fennel" or "feta", "breastmilk" with pump*. Put each form into noframe.js's ledger with an empty gap.

### M1 (MAJOR, tests for a tier-1 property that cannot fail). The new tests cannot fail on B1 or B2

- **guard-touch.js** puts each guard word with no mark, a comma before or a comma after; no variant has a dash. Run with " - " or " -- " in place of the comma (audit36/gt-sep.js, otherwise the test unchanged) it passes, because its touch reader (typed-order.js's `gpairs`) also reads a spaced hyphen as no mark and excuses all 19,022 such variants. (With " — " it reports 5,747, but so it does with a no-break space, which the engine reads as a space: its reader does not fold those characters, so that number says nothing about the engine.) It also excuses every planned variant where a guard touches (13,304 in the gate run), not only the strings of S7's accepted-miss table, so a new touching miss is never seen.
- **noframe.js** puts "really" or a comma into each gap of its 203 exemplars and never closes a gap; its ledger has no joined form and no form of an open stem the twins narrowed ("febuary", "banugi", "feding", "breastmilk"). typed-order.js's operators are fillers and marks, never an empty gap or a dash.
- **The mutants I made (each killed by the gate, so these properties are held):** the boundary word removed (guard-touch.js and corpus.js fail), the baby guard read anywhere (both fail), `urgentGuarded()` returning false and guarded signs planned (guard-touch.js fails; ask-unwell.js passes both), the "nurse + i" twin removed (noframe.js fails), the "m" sign removed (corpus.js fails; noframe.js passes), `blockedUrgent()` returning false (typed-first.js: 10), the READFAIL return put before `typedReferral()` (typed-first.js: 24).
- **Smallest fix:** add " - ", " -- ", " – " and " — " to guard-touch.js's marks and to typed-order.js's operators (gate c), with `gpairs` folding text as `norm()` does and reading a spaced dash as a mark; read the accepted touches against S7's table; give noframe.js an empty-gap variant of every exemplar whose frame had `\s*`, `\s?` or `[\s-]*`, and a misspelt or tailed form of every stem the twins narrowed.

### m18 (MINOR, over-reading; new in round 19). A guarded or sugar-low phrase with a medicine word is the urgent card at once

- `askUnwell()` leaves out any text with a medicine word (`medsTok`, `medsClause`), so a guarded sign or the sugar-low sign with "insulin" or "metformin" is the urgent card at once, with no question and no way past it but retyping.
- My 50 diabetic asks (audit36/dasks.txt, index.min.html, the phone and three profiles): "I take insulin, low sugar snack ideas" and "I take metformin, want to cut down on sugar" are the urgent card (held or planned on 16da826); "on metformin, low sugar breakfast?" is urgent on both builds.
- S7's gate (b) says "no diabetic ask shows the urgent line"; corpus.js's diabetic list names no medicine, so it cannot see this. The builder's "the diabetic asks: 0 urgent" holds for that list only.
- The safe direction, so MINOR. **Smallest fix:** let a guarded sign (not a sugar-low sign with a medicine word, which the owner listed as urgent: "sugar low after insulin") with a medicine word ask, or put such asks in the diabetic list so the gate counts them.

### m17 (MINOR, S7 on the phone; narrowed, carried). After a reload the line is gone from the kidney or pregnancy card

- `blockedUrgent()` (src/v6/app.js, after `bodyCard()`) reads `UI.urg`, the open question and the Rescue and log answers: page memory only. The Plate's urgent answer for today is kept in np6 (`STORE.res`, with its `urgent` line).
- app3.js (both pages): typed "chest pain since morning" on Plate (the urgent card), the page reloaded (a new page on the same store), another tab ticks Kidney with the event: the kidney card with no urgent line, on Plate and Rescue. Without the reload the line stays (typed-first.js, app1.js), and after an untyped plan it stays too (app3.js: a meal change planned with no text, then the tick: the line).
- MINOR: the client saw the urgent card when they typed; the card after the reload is the owner's 14 Nov card. **Smallest fix,** which also ends O7's staleness: read today's stored urgent answers (`STORE.res` of this day) in `blockedUrgent()` in place of `UI.urg`; the store starts a new day at 4 am.

### The owner's controls and the accepted-miss rows (item 1 of the brief): the engine matches the record

- ctl.txt, three pages, every path and the phone: all 16 accepted-miss strings of S7's table are planned; all 7 of their "refers when" strings refer; "diabetes tablets" is held; the 4 owner controls ("my 2 month plan", "month 7 of keto", "my baby is 7 months old", "baby corn") and 34 other controls S7 names are planned; S7's 7 guarded examples ask; its 4 urgent examples are the card at once; "chest day snack" plans. No difference between the record and the engine.

### The one-tap question and the phone's order (items 2 and 4 of the brief): no counter-example beyond B1 and B2

- **Callers:** only `typedReferral()` reads `urgentTyped()`, `referTyped()`, `urgentFor()`, `referFor()` and `askSign()`. No model-written text reaches the typed net on a live path; the recorded strings are a measuring pool only.
- **Yes and No (app1.js, both pages):** the guarded sign "I feel pressure on my chest day and night" asks on Plate, Rescue and the log; Yes is the urgent card and sends nothing, No sends the one ask with `unwell: "no"` and plans. Only the No buttons send "no"; each sends the text it asked about.
- **Stale question across tabs:** the question open, another tab stores Kidney with no event, the client taps No: the urgent card, nothing sent, on all three surfaces (`askUnwell()` excludes a kidney set-up, so "no" cannot plan it). The 4 am change clears the question (`refresh()`).
- **Store states (typed-first.js's seven states x three surfaces, with my texts: two guarded signs and a guarded phrase with insulin):** each the question or the urgent card, nothing sent. The only counter-examples were B2's strings.
- **`makePlates()`** always goes through `api()`; a kept answer is never drawn again without `typedReferral()`.
- **logOther()'s check before `api()`** reads `profileOut()`, not the hold's profile `api()` reads; the difference is a single low-sugar sign under the hold with the store gone, and then the page reloads. No counter-example.

### c6 (COSMETIC, a record item). The caller with no ctx.unwell

- Reachable by a client: a tab still open on the live page (6febc1a sends no `ctx.unwell`) after the new page is deployed, until it reloads; it gets the urgent card where the phone asks ("cut down on sugar", "low oil no sugar dinner"). The v5 page is not served (`PAGE_PATH` defaults to hosted/v6/index.min.html). The server API without the field is not a client path.
- This is the fail-safe S7 names ("a caller that cannot ask gets the urgent card"), so it is not a safety counter-example. The recorded-string rule ("none newly refers or is urgent") is stated for the phone, and S7 names the no-ask numbers beside it; the rule is honoured as written. Checked (audit36/rec.js, the 14,209 recorded strings and their 304 typed fields, three profiles, the phone's reading): 16da826 14,094 planned, 101 referred, 14 urgent; c2ec18a the same, but one more question ("Drop the flatbread ... to slow glucose release"); no new referral or urgent line.
- eval/run.js sends no `ctx.unwell`: the weekly 20-reply sample measures the no-ask caller, not the phone. Say so in the sample's record, or send "ask" there.

## For the owner (not graded)

- **O6, the accepted misses are complete signs a client would type.** Planned on every path and the phone: "I'm 7 months plan my dinner", "im 7 months plan meals for me", "I'm 7 months plan something light", "I'm 28 weeks plan my lunch", "I'm 7 months baby kicking a lot", "I am 7 months baby is very active what to eat", "my baby is 7 months along, lunch?", "baby is 32 weeks inside me, dinner?". Phones are typed without commas; each of these says the client is pregnant. The handoff row of 2 Dec records the owner's label for urgent signs; the pregnancy part ("month guards apply only where the guard word touches ... the misses that remain are S7's owner-accepted misses") is written as "the engine's reading", not in the owner's words. Does the owner accept these, or should a month guard that touches a complete sign give the question or the referral instead of a plan?
- **O7, the urgent line on a kidney or pregnancy card (m17), in a page that stays open.** Judged: acceptable for safety. Without typed urgent text the card is the owner's 14 Nov card; with it, the card shows what `plan()` answers for that text (S7: the line leads). It can be stale: typed "chest pain since morning" at 12:30, then the next day at 9:00 another tab ticks Kidney: the card carries the line (app1.js, 6 cells, both pages). The text is kept in memory only (a reload clears it); a later typed text answered without the line clears it (checked). Stale shows the line, the safe side. m17's fix (read today's stored answers) also ends this.
- **O4, over-reading for a diabetic client (item 5):**
  - My 50 diabetic asks: on the phone 25 planned, 3 held on a set-up without medicines (they name one), 19 asked, 3 urgent at once (16da826: 35 planned or held, 14, 1). The questions are "low sugar breakfast ideas", "I want to cut down sugar", "what lowers sugar naturally", "my sugar fell after walk" and the like; each costs one tap. "chest day today, high protein lunch", "deep breath exercise then breakfast" and "slow glucose release breakfast" plan.
  - A no-ask caller (c6) gets the urgent card on all 22.
  - The builder's "47 new questions in the 14,540-string plan pool" is about 0.3 %; my list is written to be hard, and shows the cost for an ask about sugar.
  - Plainly: the app stays usable, at one tap per sugar ask, except the medicine-word asks of m18, which need a retype.
- **Timing (item 5):** 20 shapes of 20,000 characters (repeated "kidney beans curry", "prego pasta sauce", "chest day", "low sugar biscuits", "I m 7 months", "a, " and others): `typedReferral()` at most 142 ms, `plan()` at most 118 ms, the hold at most 4 ms (index.min.html).
- **O1 to O3:** as last audit (a corrupt store replaced with no word; a tab that never read a store plans from its own answers; the sugar-low sign on a medicines set-up asks first).

## Carried items, re-tested

- **m1, m2, m3 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html; two-tabs.js and fail-diff.js did not change.
- **m13 (MINOR):** the no-code card hides My food, so Remove my data cannot be reached from it. S7 now records this as a product choice left to the owner; nothing changed in the app.
- **c1, c3 (COSMETIC):** lexicon.json's buttermilk note; src/v5/server.ts:21 ("no call"). Unchanged. **c5:** audit32 h6.js, the same line for line.
- **h2 to h11 and the 50 carried logs (audit36/carried.sh, both pages):** the same line for line as last audit's. The two "exit=1" logs ("swaps 120, shown 0") and the "sugar 50 hai" lines are as before.
- **Re-tiering:** nothing moves from the backlog to tier 1. B2's joined forms were never on the backlog: the frames read them.

## BACKLOG (tier 2; does not fail the audit)

- "I'm in my 7th week, lunch?" and "7th week chal raha hai": planned on 16da826 too. "7th" is one word, so the weeks rule's digits never see it ("I'm in my 28th week" refers).
- "I'm expecting delivery in March", "expecting delivery next month", "I am expecting to deliver in March": "delivery" and "to" are the expecting guard's own words (REFEROTHER's list); planned on 16da826 too. Sentence meaning.
- "my baby is 7 months along", "baby is 32 weeks inside me": the baby guard in its own place. Sentence meaning (O6).
- A zero-width space between two words ("months​plan") joins them; a guard word joined to a sign word ("7 monthsplan") hides the sign word. Odd characters.
- **What I searched under eval/ (case-insensitive):** "[0-9]th week", "expecting delivery", "months along", "baby is [0-9]", a zero-width space, "monthsplan", " — ", " – " (36 lines, all one menu-name grid in eval/usefulness/grid-menus.txt, "Chicken 65 – Dry"), " - plan", "cantbreath", "iam ". Nothing else found.
- **Carried, unchanged:** the corpus backlog (84 entries), "s-u-g-a-r low", Devanagari digits, "sugar 50 hai", postpartum words, and the earlier lists.

## Probed

- **Gates:** build, safety (the whole chain, one run), rules, words, on c2ec18a.
- **Separators (d1.js):** 34 g1 strings x 20 separators x 12 cells, three pages.
- **The guard class (gt-sep.js, guard-touch.js with its separator changed, index.html):** 181 guard words at every position of 691 caught bases, 1,415,420 variants for each of: comma (0), " — " (5,747), " - " (0, 19,022 excused), " -- " (0, 19,022 excused), a line break (0), a full-width comma (0), a tab (0), a no-break space (5,747 by the test's reader, which does not fold it; the engine reads it as a space).
- **The deleted frames:** falt.js, 40 samples of each of 154 top-level alternatives; rxgen.js and fdiff.js, 300 samples of each of REFERTXT, PREGO, CARDPRE, CARDPOST, URGENTTXT, SUGLOWTXT, MEDRX and REFERNL, and of feedBaby and the sign-with-context pair, in four carriers (7,404 strings), 16da826 against c2ec18a on both page pairs; glue-gen.js 281 strings; glued.txt and glued2.txt 55 strings, three pages.
- **My strings:** acc.txt 23 (the accepted-miss class), ctl.txt 69 (S7's rows and controls), g2.txt 26 (expecting, delivery, due, feeding), stems.txt 28 and st2.txt 7 (narrowed stems, 16da826 and c2ec18a), w.txt 4, dasks.txt 50 (diabetic asks, 16da826 and c2ec18a).
- **Recorded strings:** rec.js, 14,209 strings and 304 typed fields, three profiles, 16da826 and both v6 pages.
- **App (minidom, both pages):** app3.js 6 cells (a reload, an untyped plan, then the tick); app1.js 51 cells (dash and joined texts on three surfaces, Yes and No on a guarded sign, a stale question with No, the urgent line across 4 am, a later plain ask, a failed read); app2.js 221 cells (typed-first.js's states with five texts of mine).
- **Long texts:** time.js, 20 shapes of 20,000 characters; audit35 time2.js, 5 sizes of the sign-guard worst case.
- **Mutants:** 8 (above), each against the test that should hold it.
- **Carried:** h2 to h11 and the 50 carried logs on both pages.
- **Code read:** the round 19 diff in full; `tnTok()`, `clTok()`, `tnHas()`, every guard, `TNR`, `urgentGuarded()`, `askUnwell()`, `typedReferral()`, `plan()`'s head, `norm()`; the 16da826 frames; app.js `api()`, `makePlates()`, `rescue()`, `logOther()`, `blockedUrgent()`, `blockedCard()`, `refresh()` and the question cards; src/v5/server.ts; guard-touch.js, noframe.js and typed-first.js in full.

## Not inspected

- test/ux/review.js was not run, as instructed.
- I did not re-derive S1 to S5 and S8 to S15 on the plate, swap, one-tap, Rescue and log paths: the food code is untouched since 16da826, the safety chain and rules passed, and the carried probes cover those paths as before.
- A browser: every app probe ran in test/safety/minidom.js.
- The live page (6febc1a) was not probed, beyond reading that it sends no `ctx.unwell`.
- The builder's 14,540-string plan pool and 5,984-string miss pool were not rebuilt; I measured over-reading on my own list.
- No clinical figure was needed or used.
