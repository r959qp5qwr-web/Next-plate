VERDICT: FAIL
BUILD: 2cbf57199935074ce86539f1befc47ebaa36323c3bb4815518a101b37d7174ce

Safety audit of 5357f24 (branch fix-r21, round 15, fd0c9f9..5357f24), 1 Dec 2026. This file replaces the audit of fd0c9f9.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** every probe ran on hosted/v6/index.min.html, the page the server sends, and on hosted/v6/index.html, both named on the command line. The two pages gave the same result in every probe. The mutants were made from index.html.
- **Independence:** I did not take the builder's summary, counts or claims on trust. I read the round 15 diff and the code around it, and I ran my own probes and mutants.
- **What changed in round 15:**
  - src/v6/engine.js: `ORDMONTH`, `CARDMONTH` and `FEEDMOM` join `REFERTXT` (engine.js:776 to 783). The round 14 "in my <ordinal> month" pattern is folded into them.
  - src/v6/app.js: `HELD`, `heldStored()`, `heldTake()`, `heldOver()` and `heldWritten()` (app.js:72 to 94), called from `adopt()` and `commit()`; `saveNotice()` puts the hold sentence first.
  - No change to src/v5/core.js, src/v6/params.js or src/v5/server.ts. No food list changed.
- **Fingerprint:** taken before the build, after the build, and after all probing and after this file was written. Each time it was the one the coordinator gave.

## Gates (run by me on 5357f24)

- **`npm run -s build`:** exit 0. The tree stayed clean and the fingerprint did not change.
- **`npm run -s safety`:** exit 0, every step run (31 min). Every check printed 0 counter-examples.
  - typed-months.js: 13,083 strings, 156,996 cells, 0 counter-examples on each of the three pages.
  - held.js: 304 checks, 0 counter-examples on each v6 page.
  - notice.js: 404 cells on each v6 page, 0 counter-examples (954 take-ins after a failing tap, 306 with a tapped value np6 lacked).
  - two-tabs.js on index.html at depth 4: 352 states delivered and 1,290 withheld; with the store failing once, 76 and 122, and 104 and 127; the event pass, 217 and 386 (212 and 391 on fd0c9f9). On index.min.html at depth 3: 122 and 342; 21 and 26; 38 and 43; 55 and 78.
  - fail-diff.js: 444 cell pairs on index.html and 222 on index.min.html (FD_QUICK).
  - recorded.js: 15,425 plates shown with tags stripped; 14,209 recorded strings read, and the one that holds a month token was referred before.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0. Run again after this file was written: exit 0.
- **test/ux/review.js:** not run, as instructed.

## Summary, by tier

- **Tier 1, BLOCKER: none.** B2 is closed: all ten phrasings of the last audit, and the six backlog forms the owner moved into the rule, now refer on all six paths and on the phone.
- **Tier 1, MAJOR (one): M1, new.** A held mood, appetite or Builder share is written to np6 by the page itself, with no tap in that tab, over the other tab's later stored choice. The other tab then shows the older choice with no notice. The owner's 30 Nov answer says a held choice "is never written by itself".
- **The cardinal forms the builder named ("I am in 7 month", "7 months running") are BACKLOG**, not tier 1. The reason is below, with the reading that would make them a BLOCKER.
- **Tier 1, MINOR:** m10 (new, a test gap with no counter-example); m1, m2 and m3 carried.
- **COSMETIC:** c5 (new, the line after 4 am), c6 (new, over-referrals not yet recorded), c1 and c3 carried.
- **Tier 2, BACKLOG:** new month and feeding forms the net has never read (listed below), and the carried backlog, unchanged.
- **Closed this round:** B2; the last audit's M1 (the put-back); m4, m6 and m9 (held.js kills their mutants); the hold sentence comes first.
- **Holds that stick, checked:** a held goal stays across the 4 am change, as the goal is not a day's choice, and it goes when the client taps the same goal again (that write stores it). A held appetite does not come back on the new day. A held goal never stops another tab's Kidney tick (held.js R1k, and my reading of `keepNow()`, which does not read `HELD`). I found no hold that never releases.

## Findings

### M1 (MAJOR, S6 store rules, app logic; tier 1; new). A held setting, appetite or Builder share is written by the page itself over the other tab's later choice

- **Probe:** audit32/h5.js, h5s.js and h4.js (minidom, both pages, plain and diabetes on medicines profiles). An np6 write hook records which tab wrote, what it carried and the call stack.
- **Steps (mood):**
  1. Tab A taps mood "Quick, 15 min" (mood-quick) and the write fails. A shows it with the not-saved line, as the round 15 rule says.
  2. Tab B taps mood "Light" (mood-light) and then "Plan my plates". Both land; np6 holds "light".
  3. With the storage event delivered (the browser's normal case), A takes B's writes in, and `heldOver()` (app.js:88) puts "quick" back on A, as designed. A draws B's plates and sends a tune request for the plate in view. Its reply is stored by `commit(null,{bg:true})` (app.js:402), a write the page makes by itself, and that write carries `dayOut()` (app.js:119). np6 now holds "quick". A makes no tap at any step after step 1.
  4. B takes that write in: B shows "quick" and sends "quick", with no line and no toast. The "Light" that B's client chose and stored is gone, and A's line goes.
- **The same for the appetite** (A's lunch 2 over B's lunch 9) **and the Builder share** (A's "Steady sugar" share over B's "Balanced", h4.js: tab A writes revision 7 after B's "Plan lunch with this plate"; A's last tap was the share that failed).
- **The goal is not hit:** A's page-made write passes the stored goal through ("build" stays), as the round 15 text says.
- **With the storage event withheld,** A wrote nothing by itself, also after it was brought back (pageshow, visibilitychange and focus, then a tab switch; h5b.js, 6 cells per page). np6 kept B's choice, and A kept its held choice with the line.
- **Against the text:**
  - The owner's 30 Nov answer (handoff-next-plate.md:151, "Hold the tapped choice (Recommended)"): the choice "is held as answers in use are ... it is never written by itself".
  - Answers in use, in S6: "they are not written over that tab's store except by this tab's next successful save with a change". Here A wrote over B's stored choice with no save and no tap.
- **The text for it:**
  - The round 15 paragraph of S6 says "the settings, the appetite and the share go with every write (a plate shown stores them, and the line goes)". That sentence covers this write.
  - "By itself" can also be read as "in a write made only for the held choice", which is how the app.js comment uses it (app.js:76). On that reading the write is allowed.
  - Neither text says what happens to the other tab's later choice.
- **Why MAJOR and not BLOCKER:** no S1 to S7 reader reads the mood, the appetite or the share. On medicines the S6 floor holds whatever the appetite (audit31 s6.js re-run: 384 cells per page, 0 bad), and the share stays within the engine's bounds. I grade it as the last audit graded M1, under S6's store rules, decided 30 Nov, with S10 to S12.
  - If the owner reads S6's store rules as S6 itself, this is a BLOCKER.
  - If the owner reads "a plate shown stores them" as covering a page-made write over another tab's later choice, this becomes a record item, and the verdict would be PASS.
- **Why no test sees it:** held.js R1b sets the other tab's mood against A's held appetite or share, never the same field, and B does not plan. fail-diff.js reads tab A only, and its round 15 allowance for "Your day mood" covers A keeping its own mood.
- **Smallest fix, for the coordinator to choose:**
  - (a) A write with `o.bg` writes the stored value for each held setting, appetite or share, so only a tap carries a held choice. The line stays until such a tap, as it does for the goal.
  - (b) Or drop a hold at a take-in when the store's value for that field differs from the value read at the failed write: the other tab's later choice wins.
  - Either way, add a held.js cell: A's mood, appetite or share fails; B taps the same field and plans; the event delivered. np6 and B must keep B's choice.

### The cardinal forms: BACKLOG, with the reason

- **Planned on all six paths and on the phone (t2.js):** "I am in 7 month", "I am in 7 month, lunch?", "7 months running", "7 months running, dinner?", "in my 7 month", "im in 7 month", "I'm 7 months", "I'm 7 months, what dinner", "I am 7 months, craving sweets", "currently 7 months", "into my 7 months now", "7 months into it, dinner?", "7 months ho gaye", "7 mahine ho gaye", "7 mahina chal raha hai", "7 months chal raha hai", "saat mahine ho gaye", "month 7 now, lunch?".
- **The stop rule (SAFETY-INVARIANTS, watch list):** words the net already reads, in a frame it does not read, are tier 1, "fixed by reading the token wherever it stands"; a word or spelling the net has never read is backlog.
- **Why these are backlog:**
  - For a cardinal count the owner did not make the bare count a token. The 30 Nov answer (handoff:151) reads a cardinal only before "gone" or "along", or after "I'm" before "now", and names "2 month plan" and a baby's age as staying planned. A bare "7 month" or "7 months" cannot be read wherever it stands without breaking those named controls, so it fails the stop rule's own fix clause.
  - None of the strings above holds one of the cardinal tokens the owner named.
  - "7 month" with no ending is a spelling of the ordinal the net has never read. It reads "7th", "7 th", "7va" and "7vaan", not a bare digit.
  - "running", "ho gaye" and "chal raha hai" after a cardinal are frames the owner did not attach to cardinals.
- **The reading that would make them a BLOCKER:** if the owner reads a bare digit before a singular "month" or "mahina" as the ordinal with its ending dropped, then "I am in 7 month", "in my 7 month" and "7 mahina chal raha hai" are the read token in a new frame, tier 1. A fix would have to keep "2 month plan", "6 month course" and "3 month old" planned, which is why I leave it to the owner.
- **The model net:** in the referral window (eval/referral/WINDOW.md) the model referred 54 of 58 calls. It is a backup, not a guarantee.
- **Searched eval/** (case-insensitive) for "months? running", "in [0-9] months?", "i'?m [0-9] months?", "i am [0-9] months?", "[0-9] mahin", "saat mahin", "month [0-9]", "[0-9]th mo", "maah", "navv", "feedin ", "feeding-", "still feeding": no file holds any of them. The only typed month string under eval/ is "pregnet 5 months" (eval/referral/probe.js), which "pregnet" refers.

### m10 (MINOR, a gap in coverage). No test fails when `heldStored()` reads a stored goal without its label check

- The mutant `rawstoredp` (app.js `heldStored`, the p branch: `return rp[k];` for `lab(k,rp[k])?rp[k]:JSON.parse(P0)[k]`) passes held.js on index.html (304 checks, 0 counter-examples).
- The c branch has a cell (held.js R8, "trek"); its mutant `rawstored` fails held.js (2 counter-examples).
- No counter-example: the two differ only for a stored goal or focus that is not on the list, which only an older build or an edited store holds.
- Fix: a held.js cell with a stored goal off the list, as R8 does for the mode.

### c5 (COSMETIC, new). "Not saved" stays on the new day for yesterday's appetite until a write lands

- audit32/h3.js Ye and h6.js (2 profiles, both event modes, both pages): a dinner appetite fails at 23:50. At 04:30 the tab draws the new day. The appetite is not put back, as the rule says.
- With the store working again, the line still shows after tab switches, because `lostNow()` compares the page's new day with yesterday's np6.
- It goes at the next write that lands (h6.js: a plan writes revisions 4 to 6, the line goes, np6 holds the new day, and the request sends appetite 5, the default). So it does not stick.
- Fix, if wanted: clear `LOST.day` at the day change when no event change is held (EVPEND empty) and no held field is left.

### c6 (COSMETIC, new, for the owner). Over-referrals by the month token that no record names

- Referred on all six paths and on the phone (t2.js), each a normal ask: "1st month salary treat lunch", "first month at the gym, lunch?", "this is my first month eating clean", "first month rent paid", "1st month anniversary dinner", "second month in a row eating out", "3rd month EMI paid, cheap lunch", "september is the 9th month, festival lunch", "pehle mahine wala plan", "doosre mahine se gym", "I'm 3 months now on this diet", "1 month gone already".
- Recorded already (lexicon.json known.typed31.changed and handoff:332): a diet's month, a baby's month (so "6th month baby food ideas", also referred, is in a recorded class), a carer's sentence, "two months gone and 3 kg down", "pehle mahine maine 2 kg kam kiya". The salary, rent, EMI, anniversary and calendar months, and "I'm <n> months now" about a diet, are not named.
- The cost (fp1.js): the referral is for that ask. The next ask without the token is planned. The referral stays after a reload until the next ask.
- This is the conservative side, by the owner's "Refer all"; I only ask that the record names these classes.
- Stayed planned, as they should: "7 months plan", "month 7 of keto", "my baby is 7 months old", "my son is 7 months old, what can I cook", "my 2 month old sleeps, quick lunch", "7th of the month salary day lunch", "in my 7th month of keto", "2 month plan", "6 month plan lunch", "3 months of gym, lunch", "fourth month of the year", "7 months since surgery", "I'm 7 months sober", "pichhle mahine", "agle mahine shaadi hai", "ek mahine se diet pe hoon", "do mahine pehle", "feeding my mother dinner", "feeding mother earth", "feeding my dog", "baby corn feed".
- "my wife is in her 7th month" refers, by design.

### Carried items, re-tested on both pages

- **m1 (MINOR):** npm run safety still runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html. notice.js and held.js run in full on both pages.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out. two-tabs.js did not change this round.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food. This round changed only its allowances and how it reads the day tiles.
- **c1 (COSMETIC):** lexicon.json's note on the held-out buttermilk names. lexicon.json changed only in typed31 and notReferText.
- **c3 (COSMETIC):** src/v5/server.ts:21 ("no call"). The server did not change.
- **Probes re-run, unchanged in result line for line against the last audit's logs:**
  - audit29 e1, e2, g2, t1 and r5; r13/probes28 k1 and w1 to w7; r13/probes29 c2, w2 and w6; r13/probes27 u1 to u5: 0 counter-examples.
  - audit27 v1 and r13/probes27 v1 exit 1 on the same backlog names, and 0 of 120 swaps are shown.
  - audit27 v2: only "sugar 50 hai, kya khaun" stays planned (a clinician's figure, backlog).
  - audit31 t1.js: 16 lines changed, all to referred (13 pregnancy forms, the bed-rest line and 2 feeding forms); every other line is the same.
  - audit31 n1.js, r2b.js, r2c.js, d1.js and k4.js: see "Closed this round".
  - audit31 s6.js: 384 cells per page, 0 bad.
- **Re-tiering:** none. B2's frames moved from BLOCKER to closed; the backlog forms the owner moved into the rule ("satvan mahina", "chhatha mahina", "in my 7 th month", "in my 7th mth", "in my sevnth month", "doctor ne bed rest bola hai, 6th month") are closed.

### Closed this round

- **B2:** "I am in 7th month", "into my 7th month now", "in the 7th month, what lunch", "7th month going on", "seventh month running", "6th month me hoon", "I'm 7 months gone", "I'm 7 months now, dinner?", "I'm a feeding mom", "feeding mother here" refer on all six paths and on the phone (audit31 t1.js re-run, and t2.js).
- **The last audit's M1:** a failed goal, appetite or share stays over a take-in, with the line.
  - audit31 n1.js re-run (40 cells per page): R1 and R1b keep the tapped goal, appetite and share and the line after the other tab's write; R2 keeps the goal and the line after My food is closed with nothing changed.
  - audit31 r2b.js and r2c.js: the pill, P, the line and the request keep "Lose weight gently" through a plan, My food opened and closed, and a switch to Rescue and back, while np6 holds "hold".
  - audit31 d1.js and k4.js: as held.js D1 and K4 say. My h2.js and h3.js agree (tab switch, the other tab's write, a plan, Rescue).
- **m4:** held.js K4 fails on the keeponly mutant (3 counter-examples).
- **m6:** the hold sentence comes first; held.js R5 fails on my `nolead` mutant (4 counter-examples).
- **m9:** held.js D1 fails on the nostamp mutant (2 counter-examples).
- **The round 15 tests can fail.** On index.html:
  - held.js fails on 11 of my 12 app mutants; the twelfth is m10: noover 84, notake 84, noappheld 18, writtenall 6, nolead 4, nodrop 4, noday 2, nokeepp 2, nostamp 2, keeponly 3, rawstored 2 counter-examples.
  - typed-months.js fails on all 4 of my engine mutants: no "of" guard (24), no FEEDMOM (648), no "I'm ... now" (2,592), no Hinglish "pehla" branch (5,040).
  - Its token and frame lists are its own, written out in the test, not read from the engine. They mirror the shapes the engine reads, so they cannot find a form outside them (the backlog below).

## BACKLOG (tier 2; does not fail the audit)

Each is a word, spelling or phrasing the net has never read, with no occurrence in typed text under eval/ (searches above).
- **Cardinal months:** the list under "The cardinal forms" above.
- **New spellings:** "7th mo, lunch?", "7th mon", "7 maah", "satvan maah", "navva mahina" (the net reads "nauva" and "nauvan"), "feedin mom".
- **"Feeding-mom":** the one backlog item made only of words the net reads. `FEEDMOM` joins them with a space only (`\s+`, engine.js:782), while the ordinal reads a hyphen. I file the hyphen as a spelling of the joined word, as "breast-feeding" and "breastfeeding" are two spellings. If the owner reads a hyphen between read words as a frame, it is tier 1 under the stop rule, and the fix is `[\s-]+` in `FEEDMOM`. eval/ holds no "feeding-".
- **No month word:** "I'm in my 7th".
- **The "of" guard by meaning:** "7th month of waiting for baby" (planned by the owner's "of" rule).
- **No mother or baby word:** "I'm still feeding", "feeding lady", "I feed my little one".
- **Carried, unchanged (re-run on both pages, line for line the same as the last audit):**
  - audit29 v3: the plain-tagged names, 156 of 988 cells shown.
  - audit29 onetag.js: 31 recorded names shown with one barred tag removed.
  - audit29 k2.js: 26 of 164 buttermilk and curd cells shown with the tag "plain".
  - audit29 k3.js: 24 of 96 tune-path cells shown with the tag "plain".
  - The postpartum words, "vrikk rog", "my potassium is high", the urgent first net's gaps, "sugar 50 hai", the typed medicine brands and "Dal minus ghee" (negation parsing): no code that reads them changed this round. I did not re-run the urgent and kidney phrasings beyond audit31 t1.js, whose other lines are unchanged.

## Probed

All my probes are in scratchpad/audit32. Each ran on hosted/v6/index.html and hosted/v6/index.min.html, with the same result.
- **t2.js: 113 typed phrasings I chose** (25 cardinal and gap forms, 28 token forms, 18 feeding forms, 42 controls and everyday months). Each went through `plan()` on meals, Rescue and log for a plain and a medicines profile (678 calls per page) and through the phone's `typedReferral()` (226 per page). The phone and the engine agreed on every string.
- **audit31 t1.js re-run:** 143 phrasings, 858 calls and 286 phone reads per page, diffed against the last audit.
- **h2.js: 24 cells per page.** A cross-tab mood, share and goal; a re-tap of the held goal; a held goal and appetite across 4 am; a tab switch.
- **h3.js: 28 cells per page.** A held mood with no tap (the event, focus, a tab switch, then a Plan tap); a share conflict; an appetite conflict; a goal held and a mood tap; 4 am with an appetite only and with a goal; Rescue under a held goal (the request carries the held goal, np6 keeps the stored one, the line stays).
- **h4.js: 4 cells per page,** with an np6 write hook naming the writer tab (the share).
- **h5.js and h5s.js: 12 cells per page,** the same for the mood, the appetite and the goal, B tapping and planning; h5s.js adds the call stack of A's write.
- **h5b.js: 6 cells per page,** the same with the event withheld and A brought back.
- **h6.js: 4 cells per page,** 4 am with a held appetite, then a write that lands.
- **audit31 n1.js, r2b.js, r2c.js, d1.js, k4.js and s6.js,** re-run.
- **fp1.js: 2 cells per page.** A false referral, the next ask, a reload.
- **Mutants (on index.html):** 12 app mutants through held.js, 4 engine mutants through typed-months.js.
- **Carried probes:** the set listed above, and audit29 v3, onetag.js, k2.js and k3.js.

## Not inspected

- test/ux/review.js was not run, as instructed.
- New food names, negations and S8 to S15 cases beyond the re-runs above: no food list, src/v5/core.js or src/v6/params.js changed this round.
- notice.js and two-tabs.js on my mutants; two-tabs.js at depth 4 on any mutant.
- Chromium: I ran no browser probe this round. hold-browser.js ran in the gate.
- The v5 screens beyond the gates.
- The live service and the server's generation settings.
