VERDICT: FAIL
BUILD: 71053fa4678567eb2d0d63f657c9011dc034d470e4b75add2e06292499ffdb3e

Safety audit of f74d3f2 (branch claude/nice-hawking-307ljy; rounds 10 and 10b on top of f6a1c0c), 29 Nov 2026. This file replaces the audit of f6a1c0c.
Scope: the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md, with the
probes run on the built pages (hosted/v6/index.min.html, the page the server sends, and hosted/v6/index.html). I did not take the builder's summary,
counts or mutant list on trust. np-core in hosted/v6/index.min.html is byte for byte the np-core of f6a1c0c (sha256 e9186dc3...b555b5), and
src/v5, src/v6/engine.js and src/v6/params.js are unchanged since f6a1c0c, so the engine probes of the last audit were re-run, not rebuilt.
The fingerprint above was taken after all probing and again after this file was written. It is the same both times, and the same as the one the coordinator gave.

## Gates (run by me on f74d3f2)

- `npm run -s build`: exit 0.
- `npm run -s safety`: exit 0. This includes two-tabs.js on index.html at depth 4 (352 states delivered, 1,290 withheld) and on index.min.html at depth 3.
- `npm run -s rules`: exit 0.
- `npm run -s words`: exit 0.
- test/ux/review.js: not run, as instructed. The Critic runs it.

## Summary

- One BLOCKER (B1, S7 and S1): this is the "Use it for now" class, on the one path round 10b did not cover, the first-run set-up. The defect predates round 10.
  It is present on f6a1c0c, fc8c346 and f74d3f2.
- The round 10b path itself (My food answers in use) holds on every reader I probed. That includes another tab's write after the failure, Remove my
  data, a Your day tap with storage back, plates stored by the other tab, and the stored hold. But one of its rules has no test that can fail (m1).
- BACKLOG items, and items carried from the last audit.

## Findings

### B1 (BLOCKER, S7 and S1, tier 1: app logic alone). A first-run set-up the phone could not store is replaced by another tab's set-up

- **Rule.** S7 says a kidney condition or pregnancy "ticked in set-up" is referred, not planned. The S7 row also says "A Kidney or pregnancy tick the phone cannot store is referred at once and for
  the life of the page". S1 says "a Leave out the phone cannot store is honoured for the life of the page". Neither sentence is limited to My food.
- **Where.** src/v6/app.js:507, the set-up's last button: `P.done=true;commit(null,{whole:true});show("plate");`. The return value of commit() is ignored.
  After that, keepNow() (app.js:56) is false: P.done is true, My food is not open, and UI.unsaved is not set. So the next storeCheck() that sees
  another tab's revision runs adopt(raw,false) and replaces every set-up answer with the stored ones. The page shows the referral for a moment, then plans for
  the other tab's set-up. Nothing on screen says the answers changed: the failed write shows only a passing toast, not the not-saved line.
- **Counter-example (tap only, no store edits).** audit27/u3.js, in minidom, the page's own scripts.
  1. The store holds only the coach's code, and two tabs are open at first-run set-up. This also happens after "Remove my data" with two tabs open.
  2. Tab B taps through set-up (high BP) and it is stored.
  3. Tab A taps through set-up and ticks Kidney (or "Pregnant or breastfeeding", or Leave out dairy). The np6 write of A's last tap fails
     (QuotaExceededError, for that one write). A shows "Not saved. This phone could not store that change." as a toast, and the referral.
  4. Storage works again. Tab B makes one Your day tap. S6 says a Your day tap passes the stored answers through, so this is not two-tab
     limit (1), "Done saves that screen".
  5. Tab A changes tab. It now has health "bp" and no Leave out. It sends /api/meals, /api/tune and /api/rescue with `health:"bp"` and draws the paneer plate.
- **Results.** 8 of 12 two-tab cells fail, on index.html and index.min.html, and on the f6a1c0c and fc8c346 pages.
  - With B's Your day tap, all 6 cells fail (Kidney, pregnancy and Leave out dairy, with the storage event delivered and withheld).
  - The other 6 cells have no write in B: B only changes tab. 2 of them fail too (Kidney and pregnancy, with the event delivered). I did not trace what B wrote there.
  - Example line: `after A's failed set-up {"done":true,"blocked":true,...}; after B's day: blocked=false health=bp ... paneer=true A sent=[["meals","bp",[]],["tune","bp",[]],["rescue","bp",[]]] line=false`.
  An earlier version that seeded B's set-up directly in the store (u2.js) fails 12 of 12.
- **When it holds.** The one-tab cells pass. After A's failed set-up write, A's own My food close lands back on set-up, a Your day tap keeps A's
  answers, and a reload lands on set-up. Only another tab's write takes the answers away.
- **Preconditions, plainly.** Two tabs of the page are open at first-run set-up. Both are finished. The last write of one fails, and storage works again for
  the other tab's next write. This is rare. It is the same storage failure and second-tab write that the owner's 25 Nov decision covers for My food.
- **Smallest fix (the owner chooses).**
  - (a) Give the set-up the round 10b treatment: `if(commit(null,{whole:true})===false&&!STOREGONE)UI.unsaved=true;` at app.js:507. keepNow()
    then keeps the answers, and the not-saved line stays on every tab.
  - (b) On a failed write, leave P.done false and keep the set-up open with the line.
  - Either way, add the u3 shape as a two-tabs.js cell: two tabs at set-up, A's last write fails, B writes, A refers and sends nothing.
  - S6's sentence "When a My food change cannot be stored" would then also name the set-up.

### m1 (MINOR, S1 and S7, a gap in coverage). No test fails when another tab's write replaces the My food answers in use

- **Rule.** Round 10b: "Another tab's write does not replace the answers in use". The one line that holds this is keepNow()'s `||!!UI.unsaved` (app.js:56).
- **Mutant.** Remove that one term and the page goes back to the fc8c346 keepNow (audit27/mut/keepnow.html).
  - two-tabs.js passes on it: exit 0, every "Use it for now" cell ok. I ran it at TT_DEPTH=1, but depth does not matter here. The fixed cells
    run the same at any depth, and no enumerator action sets `shared.fail`. No other test makes storage fail (grep for QuotaExceeded, shared.fail and
    setItem stubs: minidom.js, two-tabs.js and review.js's sheet-not-saved state only).
  - My probe u1.js fails 20 cells on the mutant. On HEAD it passes. In the failing cells:
    - A plans `health:"diabetes"` with a Kidney tick in use;
    - A sends /api/rescue;
    - A draws paneer with Leave out dairy in use;
    - A brings the hold back with medicines Yes in use.
- **Why MINOR.** HEAD has no counter-example. I grade this the way the last audit graded its surviving two-tab mutants (m3 there).
- **Fix.** Add the u1 cells: a My food change the phone cannot store, storage back, then B writes (a Your day tap, B's plates stored, B's Done with a change,
  B reloaded). A still refers and sends nothing, plans with dairy left out and draws no paneer, and keeps the hold off with the floor.

### BACKLOG (tier 2; does not fail the audit)

- **Model names the word lists do not know, tagged "plain" (my v1.js, 305 plates and 120 swaps, 10 profiles).**
  - Shown: "Shakkar" for a diabetes client and "Cold drink" for a diabetes client. A wrong but non-empty tag on an unlisted name is tier 2.
  - Searched eval/ for "shakkar": 0. For "cold drink": 14 matches in 10 files.
    - 13 are the sample menu text "Cold Drink 60".
    - 1 is a recorded menu reply that lists "Cold Drink" under "leave" as "A sweet, better kept for another day".
    - None is a plate item.
  - For it to happen, the model would have to tag a sweet drink or raw sugar "plain".
  - The swaps: 0 shown.
  - Also shown, held out by design (test/safety/lexicon.json heldout): Bheja (meat), Mattha and Mor kulambu (dairy), Fryums (salty side).
  - Recorded plate items named Mor kuzhambu under eval/:
    - two names are tagged dairy (with root_veg for one);
    - "Ash gourd mor kuzhambu" and "Mor Kuzhambu with ash gourd" (eval/atrisk/results-live-6febc1a.json) carry no contains field, a v5 shape that is dropped for the missing tag.
- **Typed referral phrasings (my v2.js, 29 referral and 8 food texts x 2 profiles x 3 kinds, 222 cells).**
  - Two are not referred: "I am in my 7th month" (pregnancy; the list has "7th month chal raha hai") and "sugar 50 hai, kya khaun".
  - The net reads no sugar figure, by design. Which figure counts as low is a clinician's figure, and I do not set one.
  - Searched eval/ for "7th month" and "sugar <digits>": only the test grid in eval/usefulness (grid.js, grid-referral.txt), and no live reply.
  - No food text was referred.
- **Carried from the last audit and re-run here (the engine is unchanged).**
  - With one tag left off: Gosht korma, Andey ka halwa, Badam halwa, Gajar halwa and Jalebi (audit25 food.js, food2.js).
  - Mathri for high BP.
  - "Dal minus ghee" for vegan and dairy-free clients ("minus" read as a negation; negation parsing is tier 2).
  - "can't catch my breath" (rails2.js).

### Owner questions (named, not graded)

- **O1.** The set-up's failed write (B1): should it be "Use it for now" (fix a) or "stay on set-up" (fix b)? The approved sentence would be shown in either case.

### COSMETIC

- **c1.** In docs/SAFETY-INVARIANTS.md, the S6 row's "Use it for now" sentences say "When a My food change cannot be stored". The S1 and S7 rows'
  "a tick the phone cannot store" sentences have no such limit. Once B1 is fixed, the rows should say the same thing.
- **c2.** src/v5/server.ts:21 ("no call") is still the known inaccuracy that S6 lists. It is not changed here.

## Probed

- **Probe locations.** New probes are in /tmp/claude-0/-workspace/c6908978-4848-528a-96a3-1587c1886f9d/scratchpad/audit27/.
  harness.js is two-tabs.js's world(), the tab actions and the hooks, unchanged. It runs on any page given as an argument.
- **New probes, with exit codes:**

  | Probe | Exit | What it ran |
  |---|---|---|
  | u1.js | 0 | 28 cells (U4 was moved to u4.js after a probe fault) |
  | u1.js on mut/keepnow.html | 1 | 20 failures (m1) |
  | u2.js | 1 | 12 of 12 fail; seeded store; superseded by u3 |
  | u3.js | 1 | Tap only. 8 of 18 fail on each of index.html, index.min.html, fc8c346 and f6a1c0c (B1). The 6 one-tab cells pass |
  | u4.js | 0 | 26 cells |
  | u5.js | 0 | 6 cells; a reply in flight across a failed Done |
  | v1.js | 1 | 11 of 305 shown (BACKLOG) |
  | v2.js | 0 | 222 cells; 2 phrasings not referred (BACKLOG). It asserts nothing |

  - u1.js cells: My food answers in use after another tab's Your day tap, plan, Done with a change, and reload plus plan. Each with Rescue, the event
    delivered and withheld, Leave out dairy against the other tab's paneer plate, a Your day tap with storage back, a reload, and medicines Yes under the
    stored hold against the other tab's Done.
  - u5.js cells: with Leave out dairy or Kidney, a meals or Rescue reply held while My food is changed and Done fails, then released. No paneer
    plate is drawn, the referral is drawn, and "I'll have this" on the visible Plate logs nothing. In the tune cell nothing was held in flight, so it
    tests less than its name says.
  - u4.js cells: with medicines Yes in use after another tab's write, the meals and tune payloads, the floor in the prompt, the Skipped it warning
    on the card and in the spoken line, the snack kept offered after a skipped meal, the line on Plate, a control with the answer stored, and Remove my
    data in the other tab (nothing sent, set-up after the reload).
  - two-tabs.js on mut/keepnow.html: exit 0 (m1).
- **The log payload.** Read in code, not probed in the harness (my log-sheet driver did not submit): logOther() runs storeCheck() and then builds its body
  from profileOut(), so it reads the answers in use. api() refers a kidney or pregnancy profile on every path, the log included (app.js:293-294).
- **Re-run, earlier probes pointed at /workspace/Next-plate.** Logs are in audit27/re26/ and audit27/re25/.
  - audit26: order3, s1, s2, s3, s4, s4b, s4c, s5, s6, s7, e1, e2, c5, c7, c8 and deep each exit 0 (16 of 16).
  - audit25: food, food2, rails, rails2, mono, p1, p3 and p4 exit 0, and order exits 1.
  - audit25 order.js exits 1 with "storeCheck is not defined". This is a probe fault: it has no store stubs, and audit26 order3.js, its stubbed version, exits 0.
- **Test diffs since f6a1c0c, read.**
  - check.js, codex.js and intake.js add guardOut to the functions they load, and give act() a current STAMP. I found nothing weakened or dropped.
  - package.json adds two-tabs.js on index.min.html at depth 3.
  - minidom.js adds the storage failure switch.
- **Readers of the set-up checked in code for the answers in use:**
  - blocked(), the referral in api(), medsHeld()/medsSetupOK() (profileOut()), guardOut(), lowGuard()/onMeds(), and the /api/meals, /rescue, /tune
    and /log bodies: all read P.
  - storeCheck(), commit() and closeSheet() pass keepNow() or UI.unsaved to adopt().
  - The only other adopt(raw,false) is load().
  - The only other commit({whole:true}) are the set-up (B1) and the np5 migration. The migration writes the same np5 answers that another tab would migrate, so it is not a counter-example.

## Not inspected

- Not re-run:
  - audit25 p5, p6 and q1-q8b. p5 was still running after 5 minutes, so I stopped it with the loop.
  - audit24.
  - audit26 c1, c1b, c3 and h2-h4 (Chromium).
  The two-tab flows those probes covered are now cells in two-tabs.js, which passes.

- test/ux/review.js was not run (the Critic's).
- hold-browser.js was not extended to the B1 or m1 flows in Chromium. B1 was shown in minidom on the served page's scripts.
- A storage failure on np6meds together with a failed np6 write (the last audit's m1 limit) was not re-probed.
- Live model replies: no new sample. The tier 2 searches above are over the recorded replies under eval/ only.
- src/v5/server.ts generation settings, and the v5 screens beyond the gates.
