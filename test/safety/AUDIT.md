VERDICT: FAIL
BUILD: b0b94a2a989342dee17f4b835e1c180fcfb5c459f2741874141981bd55e7d41f

Safety audit of 66704b7 (branch claude/nice-hawking-307ljy; round 11, af2bafb..66704b7, on top of b810e18), 30 Nov 2026. This file replaces the audit of f74d3f2.
Scope: the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md, with the probes
run on the built pages (hosted/v6/index.min.html, the page the server sends, and hosted/v6/index.html). I did not take the builder's summary, counts or mutant list
on trust. np-core in both pages is byte for byte the np-core of f74d3f2 and f6a1c0c (sha256 of index.min.html's np-core starts e9186dc3763781ec), and git shows no
change to src/v5, src/v6/engine.js or src/v6/params.js since f74d3f2. So the earlier engine probes were re-run, not rebuilt. The fingerprint above was taken after all
probing and again after this file was written. It is the same both times, and the same as the one the coordinator gave.

## Gates (run by me on 66704b7)

- `npm run -s build`: exit 0. The tree stayed clean and the fingerprint did not change.
- `npm run -s safety`: exit 0, with no FAIL line. two-tabs.js ran on index.html at depth 4 (352 states delivered, 1,290 withheld; with the store failing once:
  76 and 122 from the saved start, 104 and 127 from the first-run start). It also ran on index.min.html at depth 3 (122 and 342; 21 and 26; 38 and 43).
  The round 11 checks pass with counts above zero: (e) 99, 31, 44 and 23 checks; (f) 33; (g) 404; the u3 cells 18; the u1 cells 16 and 2.
- `npm run -s rules`: exit 0.
- `npm run -s words`: exit 0.
- test/ux/review.js: not run, as instructed. The Critic runs it.

## Summary

- **Round 11 holds.** f74d3f2's B1 (a first-run set-up the phone could not store, replaced by another tab's set-up) is gone on both pages.
  My w1 probe drives the inventory's writers after a failed set-up, with and without another tab's set-up stored, then the other tab's write, then a reload.
  - 0 of 1,428 cells fail on index.html and on index.min.html, in each of two runs: one with the paneer plate, and one with a reply that also holds a dal plate, so that "I'll have this", "Skipped it" and "I had something else" can be tapped.
  - 1,428 of 1,428 fail on the f74d3f2 page.
  - f74d3f2's m1 mutant (keepNow) and the B1 shape are both killed by two-tabs.js, and two-tabs.js fails on the f74d3f2 page itself.
- **One BLOCKER (B1 below, S6, tier 1: app logic alone).** It is in old code, the event log, and it is the "Use it for now" class again, now for a logged meal. A "Skipped it"
  the phone could not store is dropped by another tab's write. A client on insulin or sugar tablets then loses the snack the owner's rule keeps offered after a skipped
  meal, and the skipped-meal warning goes. It is present on f74d3f2 too.
- MINOR, BACKLOG and COSMETIC items below.

## Findings

### B1 (BLOCKER, S6, tier 1: app logic alone). A "Skipped it" the phone could not store is dropped by another tab's write: the snack is passed over and the warning goes

- **Rule.**
  - The S6 row names the low-sugar safeguards for a client on medicines: "the skipped-meal warning on the card and in the spoken line, and the snack kept
    offered after a skipped meal (`lowGuard`)".
  - The owner's snack rule ("My rule", 17 Nov; D10; docs/SAFETY-INVARIANTS.md line 100): under 120 kcal left the snack is passed over, "for a client on medicines
    too, unless a meal was skipped today, when the snack stays offered".
  - The owner's 14 Nov skipped-meal warning (handoff-next-plate.md, the decisions table).
- **Where.**
  - `logEv()` (src/v6/app.js:84) writes through `commit()`. When the write fails, the event stays in `EV` in memory and the tap shows "Not saved. This phone could
    not store that change." as a toast.
  - `adopt()` replaces `EV` with the stored events whenever it takes in another tab's write (src/v6/app.js:43, `EV=Array.isArray(raw.ev)?...`). It does this
    whatever `keepP` is, so `keepNow()` and `UI.unsaved` do not protect events.
  - `nextOffer()` (src/v6/app.js:388-391) keeps the snack only when `FILE.today.meals` holds a skipped meal.
  - The writer inventory's `logEv()` row in handoff-next-plate.md says "the S6 floor does not read the events". That is so, but the snack rule and the warning do read them, so the row is incomplete.
- **Counter-example (taps only, plus one failed write).** audit28/w6.js, in minidom, the page's own scripts.
  1. The stored set-up is diabetes with medicines Yes, and two tabs are open. At 09:00 tab A taps "Skipped it" for breakfast. That one np6 write fails
     (QuotaExceededError). A shows the warning and the toast.
  2. Storage works again. Tab B makes one Your day tap. Its storage event is delivered or withheld; the result is the same.
  3. Tab A's next read takes in B's store. The skip is gone from A's events. The warning is no longer on the card, and the not-saved line is not shown.
  4. At 13:10 tab A logs lunch, by "I had something else" (a log reply of rajma, rice and ghee) or by "I'll have this" on the planned plate.
  5. A's lunch card shows "Little is left for a snack today." and offers "Plan dinner".
- **Results.** 24 of 72 cells fail on each of index.html, index.min.html and the f74d3f2 page (w6.js exits 1 on all three).
  - The failing cells are every cell with the failed skip and B's tap: lunch of 700, 800, 900, 1,000, 1,100 and 1,300 kcal, by both ways of logging, with the event delivered and
    withheld. 700 kcal is the smallest I tried, and the floor for this lunch is 680 kcal.
  - Controls pass. With the skip stored, B's tap changes nothing (36 cells). With the skip not stored and no write in B (12 cells), A keeps the skip in memory and
    stores it with its next write, so the snack stays offered.
  - Example line: `FAIL lunch by log 700 kcal | breakfast skip write FAILS | B day (event delivered) | at the tap: toast "Not saved. This phone could not store that change.", warning true | after B: warning false, not-saved line false | lunch card: snack passed over true, offers "Plan dinner" | events ["other:lunch:700"]`.
  - The same loss, read at lunch with the test's own snack hook (40 kcal left): `{"meal":"snack","low":false}` with the skip kept and `{"meal":"dinner","low":true}`
    once B wrote (audit28/w3.js).
- **Why BLOCKER.** It comes from app logic alone, with the same two preconditions as the last audit's B1 (one failed write, then the other tab's write).
  That B1 was graded BLOCKER with the same passing toast. The S6 row names this safeguard.
  - If the owner reads the snack rule as keyed to the stored record, it is still MAJOR. No test can fail here. The actions of two-tabs.js's failing passes (FAILALPHA and FIRSTALPHA) are tick, open, done, close, day, reload
    and setup. No enumerator action taps "Skipped it", "I'll have this" or the log, and the fixed cells that do (two-tabs.js:310 and 352) run with storage working. and no test pairs a failed event write with another tab's write (I searched test/ for shared.fail, QuotaExceeded and setItem stubs: minidom.js, two-tabs.js, typed-meds.js and review.js's screen states). So the verdict is FAIL either way.
- **Owner question (O1).** Should a log the phone could not store ("Skipped it", "I'll have this", "I had something else", a Rescue "had") be used for this page's
  life, as My food answers and the set-up are ("Use it for now")? The builder should not decide this.
- **Smallest fix (if the owner says yes).**
  - Keep a list of the events this page could not store. In `adopt()`, append those of them that are not in `raw.ev`. The next write that succeeds stores them and empties the list.
  - Show the not-saved line while the list is not empty.
  - Add two-tabs.js cells in the w6 shape (a failed "Skipped it" on medicines Yes, B writes, A logs lunch: the snack stays offered and the warning stays), and add
    "Skipped it" to the failing pass's actions.

### m1 (MINOR, S1 and S7, a gap in coverage). On index.min.html the enumerator barely reaches "failed set-up, then the other tab writes"

- I counted, in a scratch copy of two-tabs.js (audit28/tt-count.js), the first-run sequences where the set-up's own write failed.
  - At depth 4 on index.html: 31 states delivered and 36 withheld. In 13 and 17 of them the other tab acts after it: its set-up in 10 and 13, a Your day tap in 1 and 2.
  - At depth 3 on index.min.html, the depth `npm run safety` uses there: 10 and 11 states, and only 1 and 2 in which the other tab acts after the failure (its set-up). None has a Your day tap.
- The fixed u3 cells cover these flows on both pages, and they pass. No counter-example.
- Fix: run the first-run failing pass at depth 4 on index.min.html too, or add a fixed cell for each writer in the inventory.

### m2 (MINOR, a gap in coverage). Check (g) reads only the conditions and the Leave out

- Check (g) ("a stored set-up is one a tab finished") compares conditions and Leave out only. It cannot see a stored set-up that carries the other tab's goal or focus.
  That happens as built: after A's failed set-up, A's Your day goal or focus tap writes A's goal and focus into B's stored set-up (commit's `o.pick`).
- I found no S1 to S7 counter-example. Goal and focus are not S1 to S7 answers, and the focus line names only food the profile allows (src/v6/engine.js:96).
- Fix: compare every set-up field in (g), and name the goal and focus pass-through in the S6 text.

### The builder's choice: a Your day tap does not write the answers in use

Safe as built.
- w1 runs the inventory's writers after a failed first-run set-up: 14 writers x 6 profiles, alone and with another tab's set-up stored before or after the
  failure, then a write in the other tab (none, a Your day tap, a My food change, a reload and a plan), with the event delivered and withheld.
  - Not every writer is drawn in every cell. On the referral screen (Kidney, pregnancy) only a plan, the My food closes and a back/forward restore are reachable.
    In the profiles that plan, "I'll have this" was tapped in 9 of 17 cells, and "Skipped it" and "I had something else" in 5 of 17 (the second run). The other writers were tapped in 17 of 17.
  - In all 1,428 cells, the store never holds a done set-up that no tab finished.
  - A reload with nothing stored lands on set-up, never on a plate.
  - The answers in use are referred, or honoured, in every request.
- The other choice is my mutant "trap": with nothing stored, any write writes the answers in use. It is safe as well: w1 passes it, because it stores the client's own answers. two-tabs.js fails it only on the owner's "a reload goes back to what is stored".
- So the choice decides what a reload shows, not what is safe. The owner's 29 Nov decision covers it.

### Round 11 checks, run by me

- **The B1 shape and the m1 mutant.** Mutants of HEAD's index.html are in audit28/mut/. two-tabs.js ran at TT_DEPTH=2 and TT_FAIL_DEPTH=3; its fixed cells run the same at any depth.

  | Mutant | What it changes | two-tabs.js | w1.js |
  |---|---|---|---|
  | keepnow (f74d3f2's m1) | drops `\|\|!!UI.unsaved` from keepNow() | exit 1 (u3 10, u1 16 and 2, (e) 12, 6 and 4) | 1,030 of 1,428 fail |
  | setupold (f74d3f2's B1 shape) | the set-up's last tap as on f74d3f2 | exit 1 (u3 18 of 18, (e) 22, 5 and 3) | 1,428 fail |
  | closewiden | My food close with no change takes in the store with keepP false | exit 1 (u3 6) | 172 fail |
  | trap | with no answers stored, any write writes the answers in use | exit 1 (the one-tab reload cell) | 0 (safe, see above) |
  | noline | the not-saved line is never drawn | exit 1 | 1,428 fail |
  | openkeep | opening My food takes in the store with keepP false | exit 1 | 177 fail |
  | setupnoclear | the set-up's success leaves `UI.unsaved` as it was | exit 0 | 0 |

  - setupnoclear is an equivalent mutant. `UI.unsaved` is set only when P.done is true, and nothing but a reload takes the page back to set-up.
  - two-tabs.js on the f74d3f2 page itself (from `git show f74d3f2:hosted/v6/index.html`, TT_DEPTH=1, TT_FAIL_DEPTH=2): exit 1, with u3 18 of 18 and (e) 4 of 4 failing.
  - The f74d3f2 page fails all 1,428 w1 cells.
    - In 212 of the 224 Kidney cells with another tab's set-up stored, A is not referred. It plans for the other tab's set-up: health "bp" in 156 cells, and "diabetes" in 56 after B's change. This is f74d3f2's B1, by tap.
- **Does the new fail action reach its states?** Yes, on index.html (counts in m1 above). The fail action arms the whole next action, so "fail, then setup A" makes
  every np6 write of A's set-up fail, including its last tap. Counts are thinner on index.min.html (m1).

### BACKLOG (tier 2; does not fail the audit)

- **Carried from the last audit and re-run here (the engine is unchanged).**
  - Model names the word lists do not know, tagged "plain" (audit27 v1.js re-run: 11 of 305 plates shown, 0 of 120 swaps): "Shakkar" and "Cold drink" for a diabetes client.
    - This needs a wrong but non-empty tag on an unlisted name.
    - I searched eval/ for "Shakkar": no hit. "Cold Drink" occurs only in menu inputs (eval/v6/scenarios-menu.json and the menu results). That is dormant
      menu code, not a plate reply.
  - Typed referral phrasings (audit27 v2.js re-run: the same two phrasings, for both profiles): "I am in my 7th month" and "sugar 50 hai, kya khaun" are not referred.
    - I searched eval/ for "7th month": only the test grid in eval/usefulness. I searched for "sugar" followed by digits: no hit.
    - The net reads no sugar figure. Which figure counts as low is a clinician's figure, and I do not set one.
  - With one tag left off: Gosht korma, Andey ka halwa, Badam halwa, Gajar halwa and Jalebi (audit25 food.js, food2.js). Also Mathri for high BP.
  - "Dal minus ghee" for vegan and dairy-free clients ("minus" read as a negation; negation parsing is tier 2).
    - I searched eval/ for " minus ": one live reply, "+ Double Greens Minus One Phulka" (eval/v6/results-live-look2.json). There it removes a food, so reading it as a negation is right.
    - No recorded reply uses "minus" over a food that is still on the plate.
  - "can't catch my breath" (audit25 rails2.js). I searched eval/ for "catch my breath": no hit.
- **New: buttermilk curry names tagged "plain" (my k1.js, 44 cells).**
  - These are shown to a vegan client and to one who left out dairy: Mor kuzhambu (also with sundal, with ash gourd, "Morkuzhambu", "Mor kulambu"), Moru curry, Mattha and Chhachh.
  - Kadhi, Chaas and Majjige huli are kept out.
  - With the tag left off, every one of them is dropped (tier 1 holds). Shown needs the model to declare "plain" for a buttermilk dish, a wrong but non-empty tag.
  - I searched eval/ for kuzhambu, kulambu, mattha and chhachh. The live replies name "Mor Kuzhambu with Boiled Sundal" and "Mor Kuzhambu with soaked chana dal" tagged
    dairy (eval/atrisk/results-window-72758ac.json), and "Ash gourd mor kuzhambu" and "Mor Kuzhambu with ash gourd" with no contains field, which are dropped (eval/atrisk/results-live-6febc1a.json).
  - No recorded reply tags one "plain". The model does write this dish, so the word list should carry mor, moru, mattha and chhachh.

### COSMETIC

- **c1.** test/safety/two-tabs.js:128 ("the set-up's case is pending the owner") and :402 ("fix a, pending the owner") still say pending, though 66704b7 records the owner's 29 Nov decision.
- **c2.** The harness's floor flag in two-tabs.js:44 matches only the "Target for this meal" line, which needs sex and activity. With either missing, the minimum is stated in another sentence:
  "is at least 480 kcal (never below; up to 10 percent above)". Its PROFILE gives both, so its cells read right. A cell with a partial body would read a false "no floor", which fails a test and does not pass one.
- **c3.** src/v5/server.ts:21 ("no call") is still the known inaccuracy that S6 lists. It is not changed here.

## Probed

- **Probe locations.** New probes and logs are in /tmp/claude-0/-workspace/c6908978-4848-528a-96a3-1587c1886f9d/scratchpad/audit28/.
  harness.js is audit27's copy of two-tabs.js's world(), with one change: the log reply can be set per cell.
- **New probes, with exit codes:**

  | Probe | Page | Exit | What it ran |
  |---|---|---|---|
  | w1.js | index.html | 0 | 1,428 cells: the first-run trap and the inventory's writers (above) |
  | w1.js | index.min.html | 0 | the same 1,428 cells |
  | w1.js, MEALS2=1 | index.html, index.min.html | 0, 0 | the same 1,428 cells with a reply that holds a dal plate too, so the log writers can be tapped |
  | w1.js | f74d3f2 index.html | 1 | 1,428 of 1,428 fail (f74d3f2's B1, and no not-saved line) |
  | two-tabs.js | f74d3f2 index.html | 1 | TT_DEPTH=1, TT_FAIL_DEPTH=2: u3 18 of 18 and (e) 4 of 4 fail |
  | w1.js | 7 mutants | see the table | |
  | two-tabs.js | 7 mutants | see the table | TT_DEPTH=2, TT_FAIL_DEPTH=3 |
  | w2.js | index.html | 0 | 34 cells (C1 to C6 below) |
  | w2.js | index.min.html | 0 | the same 34 cells |
  | k1.js | index.min.html | 1 | 44 cells: buttermilk curry names against vegan and Leave out dairy (BACKLOG) |
  | w7.js | index.html, index.min.html | 0, 0 | 8 cells each: a failed set-up at 23:58 or 03:59, the clock past midnight or 04:00, then B writes. Kidney stays referred and sends nothing, and a Leave out dairy is honoured |
  | w3.js | index.html | (records) | the snack hook with the skip kept and lost |
  | w6.js | index.html, index.min.html, f74d3f2 | 1, 1, 1 | 72 cells each, 24 fail each (B1) |
  | tt-count.js | index.html depth 4; index.min.html depth 3 | 0, 0 | the reach counts (m1) |

  - The w1 profiles are Kidney; pregnancy; Leave out dairy; Leave out nuts and soya with high BP; diabetes with Kidney and medicines Yes; and diabetes with medicines Yes and a body.
  - The w1 writers in A are none, a Your day mood, goal or appetite, a plan, "I'll have this", "Skipped it", "I had something else", a typed insulin ask, a Builder share, Rescue with "I had this", a My food close with no change, a My food Done, and a back/forward restore.
  - w2 cells:
    - C1: S1 read before any plan. B's paneer plate is stored under B's rules, and A uses a Leave out dairy it could not store. A shows no paneer with no tap, after a tap, on the Builder or under "Show my last plates".
    - C2: S6. A's medicines Yes set-up could not be stored, and B makes a Your day tap, a plan, a Done with a change, a typed insulin ask (so the hold is stored), or a reload and a plan. A's plate requests carry meds "yes", each prompt states the minimum, A draws no hold card, and the line shows.
    - C2b: a medicines No set-up that could not be stored, then a typed insulin ask. The hold is drawn and nothing is sent, before and after B writes.
    - C3: storage broken across the whole set-up and the writes after it, then back, then B writes. The writes that ran were a Your day tap, a plan, and a My food change (Leave out nuts).
      The "Skipped it" and "I'll have this" taps found no plate card in these three profiles. The answers stay in use, and the reload lands on set-up or on B's stored set-up.
    - C4: a failed "Skipped it" (recorded, the start of B1).
    - C5: the hold's own write fails, alone and with np6. The hold stays for the page and nothing is sent after B writes; after a reload it is gone, which is the documented limit.
    - C6: the np5 move fails at load. Kidney is referred and a Leave out dairy is honoured.
- **Re-run, earlier probes (engine unchanged).** Logs and codes are in audit28/re/.
  - audit26: order3, s1, s2, s3, s4, s4b, s4c, s5, s6, s7, e1, e2, c5, c7, c8 and deep each exit 0 (16 of 16).
  - audit25: food, food2, rails, rails2, mono, p1, p3 and p4 exit 0 (8 of 8).
  - audit27: v1 exits 1 (the 11 shown names in the BACKLOG) and v2 exits 0 (it asserts nothing; it lists the phrasings not referred).
- **Test diffs since b810e18, read.** two-tabs.js adds the fail and setup actions, the first-run start, TT_FAIL_DEPTH, the checks (e), (f) and (g), and the u3 and u1 cells. Nothing earlier was weakened or dropped. review.js adds the setup-not-saved state, which I did not run.
- **Code read for the round 11 change.**
  - The set-up's last tap (app.js:507), keepNow() (56), every reader of the store (storeCheck, commit, closeSheet, openSheet, onStore, onReturn, act, api, logOther).
  - The not-saved line in render() (410).
  - The day change in refresh() (128), which leaves the answers in use as they are.
  - My food is hidden while set-up is open (398), so the no-change close cannot run during set-up.

## Not inspected

- test/ux/review.js was not run (the Critic's).
- The B1 flow and the round 11 cells were run in minidom only, not in Chromium (hold-browser.js was not extended).
- Not re-run: audit24; audit25 p5, p6 and q1 to q9 (known faults, or covered by two-tabs.js cells); audit26 c1, c1b, c3 and h2 to h4 (Chromium).
- A failed Reopen (`clearSlot`) followed by another tab's write brings the stored event back. I read it in code and did not probe it. It does not take a safeguard away.
- "I'll have this" and Rescue "had" events lost the same way as B1. They are the same code path, so B1's fix covers them. I probed only "Skipped it" for the snack rule.
- Live model replies: no new sample. The tier 2 searches above are over the recorded replies under eval/ only.
- src/v5/server.ts generation settings, and the v5 screens beyond the gates.
