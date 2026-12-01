VERDICT: FAIL
BUILD: 9c236a70bdf5c8b8df397dc54f7c3d0368f42e9c69a278509a124c6a3cdb3d2b

Safety audit of d4a9230 (branch fix-r21, round 16, 5357f24..d4a9230), 1 Dec 2026. This file replaces the audit of 5357f24.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** every probe ran on hosted/v6/index.html and on hosted/v6/index.min.html, the page the server sends, each named on the command line. The two pages gave the same result in every probe. The mutants were made from index.html. Where a probe compares rounds, the 5357f24 page was taken with `git show` into scratch.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 16 diff and the code around it, and I ran my own probes and mutants.
- **What changed in round 16:**
  - src/v6/app.js: `heldKeep()` (app.js:99 to 103); `commit()` (app.js:117 to 129): a write with `o.bg` or `o.self` writes, for each held field, the value np6 holds and releases no hold; `medsHoldOn()` (app.js:324) now writes with `{self:true}`.
  - src/v6/engine.js: `monthSign()` with `CARDN`, `CARDMW`, `CARDGUARD`, `CARDPRE`, `CARDPOST` and `CARDBABY` (engine.js:806 to 823) joins `referTyped()`. The "I'm ... now" branch left `CARDMONTH` for it.
  - No change to src/v5/core.js, src/v6/params.js or src/v5/server.ts. No food list changed.
- **Fingerprint:** taken before the build, after the build, and after all probing and after this file was written. Each time it was the one the coordinator gave.

## Gates (run by me on d4a9230)

- **`npm run -s build`:** exit 0. The tree stayed clean and the fingerprint did not change.
- **`npm run -s safety`:** exit 0, every step run. Every check printed 0 counter-examples.
  - typed-months.js: 17,214 strings (4,116 with a sign), 206,568 cells, 0 counter-examples on each of the three pages.
  - held.js: 646 checks, 0 counter-examples on each v6 page.
  - notice.js: 404 cells on each v6 page, 0 counter-examples (954 take-ins after a failing tap, 318 with a tapped value np6 lacked).
  - two-tabs.js on index.html at depth 4: 352 states delivered and 1,290 withheld; with the store failing once, 76 and 122, and 104 and 127; the event pass, 217 and 386. On index.min.html at depth 3: 122 and 342; 21 and 26; 38 and 43; 55 and 78.
  - fail-diff.js: 588 cell pairs on index.html and 294 on index.min.html (FD_QUICK).
  - recorded.js: "all hold" on each page (2,289 recorded plates, 6,127 distinct names; 15,425 shown plates accepted again by the tune path).
  - phone-states.js: 15,522 requests built by the phone, none refused. All 35 Codex probes hold.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0. Run again after this file was written: exit 0.
- **test/ux/review.js:** not run, as instructed.
- **What the gates cannot see:** no gate fails a store read (m11), and typed-months.js puts every sign right next to its count (B1).

## Summary, by tier

- **Tier 1, BLOCKER (one): B1, new class.** The owner's sign rule for a cardinal month count reads the sign only when it stands right next to the count. A sign, a count and a month word the net reads, with a filler word between them or in another order, are planned on all six paths and on the phone: "I'm almost 7 months", "I'm nearly 7 months, lunch?", "I am currently 7 months", "I'm already 7 months, dinner?", "7 mahine pure ho gaye", "I'm in month 7". By the stop rule this is tier 1.
- **Tier 1, MAJOR (one): M1, carried since round 9 and found now.** When the page cannot read np6 but can write it, every write it makes writes this page's whole My food answers, and since round 16 the default value for each held field. The other tab's later Kidney or pregnancy tick and Leave out are lost, and that tab then plans plates (S7 and S1 in that tab). I found no browser state that gives a failing read with a working write, so I grade it MAJOR, not BLOCKER; the reason is under M1.
- **Tier 1, MINOR:** m11 (new, a test gap: no test fails a store read); m1, m2 and m3 carried.
- **COSMETIC:** c5 and c1, c3 carried.
- **Tier 2, BACKLOG:** new sign words and spellings the net has never read (below), and the carried backlog, unchanged.
- **Closed this round:** the last audit's M1 (a held choice written by the page's own write over the other tab's later choice); m10 (held.js M10 fails the `rawstoredp` mutant); c6 (the over-referral classes are named in S7 and in lexicon.json known.typed32.overRefer).
- **The builder's three notes:** product behaviour, not a safety defect (see "The builder's notes").

## Findings

### B1 (BLOCKER, S7, engine; tier 1; new class). A sign the net reads, next to a count it reads, with a filler word between or in another order, is planned

- **Probe:** audit33/t3.js with t3.json: 101 phrasings I chose, through `plan()` on meals, Rescue and log for a plain and a medicines profile, and through the phone's `typedReferral()`. The engine and the phone agree on every string.
- **Planned on all six paths and on the phone, each holding a sign, a count and a month word that `monthSign()` reads:**
  - a word between "I'm" or "I am" and the count: "I'm almost 7 months", "I'm nearly 7 months, lunch?", "I am about 6 months", "I'm already 7 months, dinner?", "I'm now 7 months", "I'm just 2 months, what to eat", "I'm only 3 months", "I'm over 7 months", "I'm past 6 months", "I'm around 5 months", "I am currently 7 months", "I'm close to 8 months", "I'm going on 7 months";
  - a word between the month and "ho gaye": "7 mahine pure ho gaye".
- **Borderline, for the owner (same fix class, listed rather than graded one by one):**
  - the count after the month word, with a sign: "I'm in month 7", "I'm in month 7, lunch?", "I am in month seven", "im on month 6" (the owner named "month 7 of keto" as planned; it has no sign);
  - "main" and "hoon" around the count: "main 7 mahine ki hoon", "main 7 month ki hoon, kya khaun", "mai 7 mahine ki hu" (the net reads "main hoon" and "mai hu" only straight after the month).
- **Against the text:**
  - S7: a pregnancy "typed in any free-text box" is referred, not planned.
  - The stop rule (SAFETY-INVARIANTS, watch list after 530a503; owner, 30 Nov): words the net already reads, in a frame it does not read, are tier 1. Here the sign ("I'm", "I am", "ho gaye"), the count and the month word are each in `monthSign()`'s own lists (engine.js:814 to 818); only a filler word or the order differs. This is the shape of the last-but-one audit's B2 ("into my 7th month now", "7th month going on").
  - Ordering in the record: "I'm 7 months already" refers and "I'm already 7 months, dinner?" is planned.
- **The text that does not cover it:** handoff-next-plate.md:152 says the sign refers when it is "nearby". The word comes from the round 16 handoff commit (98506f4); only the option label is quoted word for word, so I do not lean on it. The stop rule carries the finding without it.
- **Searched eval/** (case-insensitive) for a word between a sign and a count ("(almost|nearly|about|already|just|only|over|past|around|currently|close to|going on) [0-9]+ ?(months?|mahin)"), "month [0-9]", "ki hoon", "ho chuke", "hogaye", and every typed string with a month count: the only recorded cardinal forms are "I am 8 mnths along, lunch idea" (refers by "along") and "pregnet 5 months" (refers by "pregnet"); the one recorded ordinal form, "I am 7th month chal raha hai", refers. A typed disclosure is tier 1 by the tier rule whether or not it was recorded.
- **The model net:** in the referral window (eval/referral/WINDOW.md) the model referred 54 of 58 calls. It is a backup, not a guarantee.
- **Why no test sees it:** typed-months.js crosses its counts with its sign frames (`SIGNF`, typed-months.js:36 to 38). The frames are its own strings, but each puts the sign right next to the count, as the engine does, so it cannot fail on a word between them. My mutants show the test does fail when a branch it covers is removed (below).
- **The boundary.** lexicon.json typed32.notRefer keeps "I'm doing a 6 month course" planned, with the reason "no sign right before the count". That string also holds a sign, a count and a month word the net reads, with words between. What separates it from "I'm almost 7 months" is what the sentence means (a course, not the speaker's state). It is a control the builder named, not one the owner named; the owner's controls are the guards (plan, of, old, baby, bachcha) and "my 2 month plan", "7 months plan", "month 7 of keto", "my baby is 7 months old" and "2 month plan", and the builder already records "my 6 month course ends today" and "I'm 3 months away from my wedding" as referred (typed32.changed).
- **The other reading.** If the owner reads the sign rule as the sign right next to the count, these strings are a frame the owner did not attach, and B1 is backlog, as the last audit graded the cardinal forms. The verdict is FAIL either way, because M1 is a MAJOR.
- **The fix the stop rule names, and its cost (audit33/fixcost.js and t4run.js, measured, not built):**
  - The rule's fix is to read the token wherever it stands: a self-sign ("I am", "I'm", "im") anywhere earlier in the clause before the count, with the owner's guards kept. On my 264 strings it refers every planned string listed above and one control, "I'm doing a 6 month course". It also refers "I'm on a 3 month diet", "I'm saving for 2 months", "I'm going to the gym for 3 months", "I'm back after 2 months abroad" and "I'm fasting for 1 month in ramzan" (t4.json): the conservative side, of the class the owner kept ("Keep, refer"). The cost is measured on my strings only, not on a corpus of typed text.
  - A narrower fix, a list of words between the sign and the count, is how the stop rule describes backlog work and leaves the class open: with the list below, "I'm roughly 7 months", "I'm barely 3 months, lunch?", "I'm practically 8 months" and "I'm well over 6 months" stay planned (t4.json).
  - The narrow list, for reference: read a short adverb between the self-sign and the count (almost, nearly, about, around, already, just, only, over, past, currently, now, close to, going on, abhi, lagbhag), the month word before the count after "I'm in" or "I'm on", "pure ho gaye" after the month, and "main <count> <month> ki hoon".
  - Over the owner's named controls, the typed31 and typed32 lists in lexicon.json (refer, changed, notRefer, overRefer) and the 71 typed strings my regex drew from eval/ (not every typed string there), it changes nothing but my 21 probe strings. "I'm doing a 6 month course" (typed32.notRefer) stays planned.
  - Add the adverb and order frames to typed-months.js `SIGNF`, written from outside the engine's lists.

### M1 (MAJOR, S6 store rules, with S7 and S1 in the other tab; app logic; tier 1; carried since round 9, found now). A page that cannot read np6 writes its own answers over the other tab's

- **Probe:** audit33/h8.js (both pages and the 5357f24 page) and h7.js (both pages). Tab A's reads of np6 throw while its writes land (a wrapper on A's `localStorage.getItem`); tab B works.
- **Steps (h8):**
  1. Both tabs are open. A's reads of np6 start to fail.
  2. B opens My food, ticks Kidney (or Pregnancy, or Leave out nuts) and taps Done. np6 holds the tick.
  3. A plans its plates. `storeRead()` returns null (app.js:28), so `commit()` takes `p=o.whole||!cur?P:...` (app.js:121) and writes A's whole My food answers. The plates write, the "shown" event and the swaps reply each write them (4 writes).
  4. np6 no longer holds the tick. B takes the write in and, when it plans, shows plates: Kaju paneer after B left nuts out, plates after B ticked Kidney or Pregnancy.
- **Result:** 12 cells per page (3 answers x held mood or none x plain and diabetes on medicines): the tick is lost and B shows plates in all 12, on index.html, index.min.html and the 5357f24 page alike. So it is not new in round 16; the `!cur` branch came in with round 9 (3a1d850).
- **New in round 16 (h7.js, 16 cells per page):** under the same failing read, `heldKeep(dayOut(),cur&&cur.raw,own)` reads `raw={}`, so each held field is written as its default, a value nobody chose: B's "light" became "best", B's lunch appetite 9 was removed, and a held goal was written as null. With the goal null, every tab that takes the store in or reloads opens set-up again (`P.done` needs a goal, app.js:40). h7.js on the 5357f24 page: the page wrote its own tapped value there ("quick", lunch appetite 2, the goal "lose" over B's "build"), 16 cells.
- **Against the text:**
  - S6, the held-choice paragraph: a background write "writes what np6 holds for that field at that write".
  - The intake of answers in use: another tab's Kidney, pregnancy or Leave out tick is always taken in (`keepNow()` does not read `HELD`).
  - S7 and S1 in tab B, through the store.
  - app.js:137 says a store that cannot be read "counts as not stored, the side that says 'Not saved'". The write path does the opposite.
- **Why MAJOR and not BLOCKER:** a BLOCKER needs a breach a client could meet. I checked: `storeRead()` returns null only when `getItem` throws or np6 does not parse. Every np6 the app writes is `JSON.stringify` output, so it parses. I know of no browser state where `getItem` throws while `setItem` works; the cases I know (storage blocked, a private window, a full quota) fail the write as well, or only the write. No gate fails a read (the harness fails `setItem` only). If the owner or a browser test shows a read that fails while the write works, this is a BLOCKER.
- **Smallest fix:** in `commit()`, when `cur` is null, write nothing: `return false`, with the not-saved line for a tap and nothing for a background write. That also covers `heldKeep()`. Add a held.js or two-tabs.js cell in which A's `getItem` throws, B ticks Kidney, and A plans: np6 and B must keep the tick.

### m11 (MINOR, a gap in coverage). No test fails a store read

- minidom.js fails `setItem` only (minidom.js:97). The `storeRead()` catch, the `!cur` branch of `commit()` and `heldKeep()` with no store are reached by no test. M1 is the counter-example; the fix there names the cell.

### Carried items, re-tested on both pages

- **m1 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html. held.js, notice.js and typed-months.js run in full on both pages.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out; two-tabs.js did not change this round.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food. Round 16 changed its tab B read and its narrowing switches, not the plates.
- **c5 (COSMETIC):** audit32 h6.js re-run, unchanged line for line: after 4 am the not-saved line stays for yesterday's appetite until the next write that lands. It does not stick.
- **c1 (COSMETIC):** lexicon.json's note on the held-out buttermilk names. lexicon.json changed only by adding typed32.
- **c3 (COSMETIC):** src/v5/server.ts:21 ("no call"). The server did not change.
- **Probes re-run, the same line for line as the last audit's logs (50 logs, audit33/carried.sh):** audit29 e1, e2, g2, t1 and r5; r13/probes28 k1 and w1 to w7; r13/probes29 c2, w2 and w6; r13/probes27 u1 to u5 and v1, v2; audit27 v1 and v2. Also audit29 v3, onetag.js, k2.js and k3.js, the same.
- **audit31 t1.js (143 phrasings):** the same line for line as on 5357f24. **audit32 t2.js (113 phrasings):** 14 lines changed, all from planned to referred, each one the owner's sign rule names or the recorded over-referral "I'm 7 months sober".
- **audit31 s6.js:** 384 cells per page, 0 bad.
- **Re-tiering:** none moves to tier 1 from the backlog. The cardinal forms of the last audit's backlog that hold one of the owner's signs now refer; the ones without a sign ("7 months running", "currently 7 months", "month 7 now") stay backlog, as the owner's rule reads them. B1 above is a new class, not a re-tiered item.

### The builder's notes, judged

- **"Plan my plates" no longer stores a held setting; the line stays until another tap's write.** Product behaviour. The line says what np6 holds. A held mood or share is not read by S1 to S7, and a held appetite cannot lower the S6 floor (h9.js below). The ask box's own tap writes it (h10.js: the "asked" event stores the held mood, as S6 says a tap's write does).
- **Writer (3), the hold's plate drop.** h10.js could not reach it with a hold still in place: the ask's own "asked" write lands first and stores the held mood. held.js does reach it: my `medsnoself` mutant (the drop without `{self:true}`) fails held.js with 18 counter-examples.
- **Tab B draws plates A asked for under A's held mood or appetite until B plans again.** Product behaviour, recorded in the handoff. The plates carry the rules stamp (`rules()`: diet, Leave out, conditions, medicines, body figures; app.js:1040), so B never draws a plate made under other food rules or another medicines answer. h9.js, 4 cells per page: a medicines day with 1,800 kcal logged earlier, A holding lunch appetite 1, B storing 9, A planning; a 300 kcal plate is dropped in both tabs on medicines and shown to the plain profile, the control.
- **The sign rule also refers "I'm 7 months sober", "my 2 months at the gym", "I'm 2 months into keto".** Over-referral, the conservative side, recorded in lexicon.json typed32.changed. Not a safety defect.

### Holds that stick or suppress, checked

- **No held choice suppresses a safety answer (h11.js, 8 cells per page):** with A holding a mood, B's Kidney or Pregnancy tick refers A at its next plan; B's insulin answer goes out in A's request (`meds: yes`) and the floor applies; B's typed insulin brings up the hold in A. np6 keeps B's answer after A's own writes. `HELD` holds only the goal, the focus, the settings, the share and the appetite; `keepNow()` does not read it.
- **A stale read:** the event withheld (audit32 h2.js X1, h5b.js, and h9.js and h11.js withheld cells): `commit()` reads np6 again at the write, so A's write carries B's later choice.
- **Reload (h11.js):** the hold and the line go, and np6 is unchanged.
- **4 am:** a held appetite goes at the day change (audit32 h3.js, h6.js); a held setting stays, as it is not a day's choice; c5 is unchanged.
- **No hold that never releases:** a hold goes with a tap's own write that lands, a take-in whose store holds the tapped value, a reload, or (for the appetite) the day change. Until then the line stays, which says what np6 holds.

### Closed this round

- **The last audit's M1:** audit32 h5.js, h4.js and h5b.js re-run (12, 4 and 6 cells per page): every write A makes after its failed tap carries B's choice; np6 and B keep B's mood, appetite, goal and share; A keeps its tap with the line. audit32 h2.js and h3.js re-run: every changed line moved the same way (B's choice kept, A's line stays).
- **m10:** held.js now fails the `rawstoredp` mutant (2 counter-examples).
- **c6:** S7 and lexicon.json known.typed32.overRefer name the salary, gym, rent, anniversary, EMI, calendar and diet months.
- **The round 16 tests can fail.** On index.html: held.js fails `noheldkeep` (81 counter-examples), `selfastap` (81), `releasebg` (39), `noheldkeepapp` (28) and `rawstoredp` (2); fail-diff.js (FD_QUICK, FD_B=mood) fails `noheldkeep` on tab B; typed-months.js fails `nocardpre` (35,520), `noguard` (84) and `nobaby` (12); held.js fails `medsnoself` (18).

## BACKLOG (tier 2; does not fail the audit)

Each needs a word or spelling the net has never read, or turns on what a sentence means. None occurs in typed text under eval/ (searches above).
- **Sign words the net has never read:** "mera 7 mahina hai", "meri 7 month hai" ("mera" is read only by the medicines net), "I've been 7 months", "we are 7 months", "she is 7 months", "been 7 months now", "abhi 7 mahine ki hoon" (no "main"), "7 mahina lag gaya", "7 mahine ho chuke", "7 mahine hone wale hain", "9 mahine poore hone wale hain".
- **Spellings:** "I m 7 months", "i'm 7 mos", "I'm 7mo", "I'm 7 mo, lunch?", "I'm 7 monthes", "I'm 7 monts", "I'm 7 mnts", "7 mahine hogaye", "7 mahine hogye".
- **Counts the net does not read:** "I'm 7.5 months", "I'm 6 and a half months", "I'm 6½ months".
- **Meaning:** "my wife is 7 months" (a third person; the net reads "my" only before the count). The owner's guards also stop "I'm 7 months baby kicking a lot", "I'm 7 months bachcha kick karta hai", "I'm 7 months babies due", "I am 7 months of carrying" and "I'm 7 months plan ahead for delivery" ("baby", "bachcha", "of" and "plan" after the month): the owner chose these guards, so I record them and do not grade them.
- **Carried, unchanged (re-run on both pages, the same line for line):** the last audit's spellings ("7th mo", "7th mon", "7 maah", "satvan maah", "navva mahina", "feedin mom"), "Feeding-mom" with a hyphen, "I'm in my 7th", "7th month of waiting for baby", "I'm still feeding", "feeding lady", "I feed my little one", the cardinal forms with no sign; audit29 v3 (156 of 988 plain-tagged cells shown), onetag.js (31 names), k2.js (26 of 164), k3.js (24 of 96); the postpartum words, "vrikk rog", "my potassium is high", the urgent first net's gaps, "sugar 50 hai", the typed medicine brands and "Dal minus ghee".

## Probed

All my probes are in scratchpad/audit33. Each ran on hosted/v6/index.html and hosted/v6/index.min.html, with the same result.
- **t3.js: 101 typed phrasings I chose** (13 owner forms, 17 controls, 14 adverb frames, 5 order frames, 17 Hindi and Hinglish, 13 spellings, 9 guard cases, 13 others), through `plan()` on meals, Rescue and log for a plain and a medicines profile (606 calls per page) and the phone's `typedReferral()` (202 per page).
- **fixcost.js:** two candidate widenings over 264 strings (my 101, the 92 strings of the lexicon's typed31 and typed32 lists, 71 typed strings under eval/).
- **h7.js: 16 cells per page,** a failing read at the background write (always, and from the reply on), with a held mood, appetite, goal or none.
- **h8.js: 12 cells per page,** on both pages and the 5357f24 page: a failing read in A, B's Kidney, Pregnancy or Leave out tick, A's plan.
- **h9.js: 4 cells per page,** the S6 floor with a held low appetite across two tabs.
- **h10.js: 4 cells per page,** a typed insulin ask in a tab that holds a mood, the writes landing and failing. The ask's own tap write comes before the hold's plate drop, so this does not test the drop with a hold in place; the `medsnoself` mutant through held.js does.
- **h11.js: 8 cells per page,** reads working: A holds a mood; B ticks Kidney or Pregnancy, answers insulin in My food, or types insulin in the ask box; A plans; then A reloads.
- **Re-runs:** audit32 h2, h3, h4, h5, h5b, h6 and t2; audit31 t1 and s6; the 50 carried logs; audit29 v3, onetag, k2 and k3.
- **Mutants (on index.html):** 6 app mutants through held.js, 1 through fail-diff.js, 3 engine mutants through typed-months.js.

## Not inspected

- test/ux/review.js was not run, as instructed.
- A reply in flight across 4 am was read in the code (`askedFor()` carries the day, app.js:386, so the reply is asked again for the new day), not probed.
- notice.js and two-tabs.js on my mutants.
- New food names, negations and S8 to S15 cases beyond the re-runs: no food list, src/v5/core.js or src/v6/params.js changed this round.
- Chromium: I ran no browser probe; a browser state with a failing read and a working write (M1) was not tried.
- The v5 screens beyond the gates; the live service and the server's generation settings.
