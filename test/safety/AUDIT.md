VERDICT: PASS
BUILD: 27c737746aae35378bd736ef09b5cbe90a646bb09eb9a784612c1cb59e819260

Safety audit of e1908a8 (branch claude/nice-hawking-307ljy; round 12, 66704b7..e1908a8), 30 Nov 2026. This file replaces the audit of 66704b7.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** the probes ran on hosted/v6/index.min.html, the page the server sends, and on hosted/v6/index.html.
- **Independence:** I did not take the builder's summary, counts or claims on trust.
- **What changed:** round 12 changes src/v6/app.js (EVPEND, the not-saved line, the spoken warning) and one engine list (DAIRYW in src/v5/core.js). git diff --stat shows no change to src/v6/engine.js, src/v6/params.js or src/v5/server.ts since 66704b7.
- **Fingerprint:** taken after all probing and again after this file was written. It was the same both times, and the same as the one the coordinator gave.

## Gates (run by me on e1908a8)

- **`npm run -s build`:** exit 0. The tree stayed clean and the fingerprint did not change.
- **`npm run -s safety`:** exit 0, no FAIL line, 25 min.
  - two-tabs.js on index.html, depth 4: 352 states delivered and 1,290 withheld.
    - With the store failing once: 76 and 122 from the saved start, 104 and 127 from the first run.
    - The new event pass: 212 and 391 states, at depth 4.
  - two-tabs.js on index.min.html, depth 3: 122 and 342; 21 and 26; 38 and 43; the event pass 55 and 78.
  - Check (h) has counts above zero on index.html: 211, 80, 82 and 82 checks.
  - fail-diff.js on index.html: 444 cell pairs and 334 differences, all allowed, all 7 reasons used.
  - fail-diff.js on index.min.html runs with FD_QUICK, the event delivered only: 222 pairs, 166 differences, 6 of 7 reasons used.
  - 96 pairs on index.html are not drawn: 15 writers 6 times and 3 writers twice. That fits the Kidney profile alone, where a referral draws no plate.
  - recorded.js shows 15,425 plates with tags stripped, against 15,433 in audit28's run.
    - The 8 that went are 4 Mor kuzhambu plates, each for a vegan and a dairy-free client: k1 now reads them as dairy.
    - My diff of every recorded plate on 66704b7's np-core and HEAD's (k1diff.js, 4,578 cells, tags stripped, vegan and Leave out dairy) finds those 8 and nothing else.
- **`npm run -s rules`:** exit 0.
- **`npm run -s words`:** exit 0, and again after this file was written.
- **test/ux/review.js:** not run, as instructed.

## Summary

- **Round 12 holds. No BLOCKER and no MAJOR.**
  - **The last audit's B1 is gone on both pages.** audit28/w6.js now gives 0 of 72 failing cells on index.html and on index.min.html (24 of 72 on 66704b7).
  - **My own EVPEND probes find no counter-example** (e1.js and e2.js, 50 cells on each page). They cover:
    - double events, and a clear that comes back;
    - the same meal in two tabs, both ways;
    - "Remove my data" in the other tab, and the 4 am day change;
    - an unanswered medicine question, and the typed-insulin hold;
    - a skip held while My food is open, or while My food answers are in use;
    - a skip where only one of its two writes fails.
- **The repo's tests can fail on EVPEND and on the spoken-line fix.**
  - Of 9 mutants, two-tabs.js kills 7 of the 8 it was run on, and fail-diff.js kills 6 of 9.
  - The one both miss applies EVPEND only when the stored answers are taken in. My e2 cell (h) kills it, and the built page is right there (m4).
- **The sweep's allowed reasons** are outside S1 to S7, or follow the owner's 25 Nov "Use it for now" rule.
  - The coordinator's "reason 5" (B's high BP tick not taken in until a reload) is entry 4 in the list below.
  - r5.js checks that entry with plates that can show a breach (a peanut, a papad and a plain plate). It finds 0 cells where A or B draws a plate its own answers bar.
- **k1 holds and adds no false match.** 8 non-dairy names with "mor" inside are kept on both rules.
  - Every new gap I found needs a wrong tag, and most of the names are held out of the engine by design: BACKLOG.
- **A reading the coordinator may contest (onetag.js).** I removed one live tag at a time from recorded items, and 30 recorded item names are then shown to a profile the removed tag bars.
  - Examples: "Masoor Dal" without onion_garlic for a Jain client, and "Kobi Chi Koshimbir" without nuts for a nut-free client.
  - In shape that is "a tag left off" on a recorded name. I do not count them as tier 1, because none names or shows a barred food. The onion, garlic, root or nut is in the cooking, not in the name, so no word list can read it.
  - The one recorded name that does name one, "Dim Kosha", is on the owner's tier-2 watch list (BACKLOG).
- **Lesser findings:** MINOR m1 to m5 and COSMETIC c1 to c3 below. None hides a live S1 to S7 defect that I could find.

## Findings

No BLOCKER. No MAJOR.

### m1 (MINOR, carried; S1 and S7 coverage). The failing passes reach fewer states on index.min.html, but hide nothing on this build

- **The gap:** `npm run safety` runs two-tabs.js on index.min.html at depth 3, and fail-diff.js there with FD_QUICK.
  - FD_QUICK runs the event delivered only, and an unused reason is not counted.
  - So on the page the server sends, the withheld arm of the sweep never runs.
- **My run:** I ran both in full on index.min.html once.
  - two-tabs.js at depth 4 reached the same states as on index.html (352 and 1,290; failing once 76 and 122, 104 and 127; the event pass 212 and 391). It exits 0 (557 s).
  - fail-diff.js in full: 444 pairs, 334 differences, all 7 reasons used, 0 counter-examples (103 s).
- **Fix:** run the full sweep on index.min.html too (it adds about 40 s), or two-tabs.js at depth 4 there.

### m2 (MINOR, carried; a gap in coverage). Check (g) compares only conditions and Leave out

- **Probe:** g2.js. A's first-run set-up write fails, B's set-up is stored before or after, then A makes one Your day tap or a plan. It compares every stored set-up field.
- **Results:**
  - 0 of 60 cells change a field other than goal and focus, on each page.
  - 24 of 60 change the stored goal. A's goal, mood or appetite tap writes A's goal into B's stored set-up (commit's `o.pick`, src/v6/app.js:570). That is a set-up no tab finished, on the goal field only.
- **No S1 to S7 counter-example.**
  - On insulin or sugar tablets the day's energy does not follow the goal. "lose" holds the weight (src/v6/params.js:66), and "build" changes protein only (params.js:78). So the S6 usual size is the same.
  - Focus names a nutrient, not a food.
- **Fix:** compare every set-up field in (g). Say in the S6 text that any Your day tap writes this tab's goal and focus into the stored set-up.

### m3 (MINOR, S1 to S4 coverage). The sweep's replies hold no barred food, so the text it allows cannot show a food-rule breach

- **The gap:** fail-diff.js allows `text.r1`, `text.lunch` and `r1.plate` to differ for several reasons.
  - Its canned plates (moong dal chilla, besan chilla, rajma chawal) hold nothing that any of its five profiles bars.
  - So a barred food drawn in one arm only would not be seen.
- **My check:** r5.js covers entry 4 with a peanut, a papad and a plain plate.
  - It reads A's redraw, A's own plan with three Next taps, the Builder, A's request, and A's My food sheet against what its plates obey.
  - After a reload, high BP is stored: no papad shows, on load or after a plan.
  - B's redraw and B's "Show my last plates" after A's plan: B shows no papad, and no peanut where B leaves nuts out.
  - Result: 0 of 27 cells fail on each page.
  - One cell draws no plate at all (m5), so it is recorded and not counted.
- **What the owner rule allows:** in the withheld-event cell, A's Leave out nuts is unstored and B has saved high BP. A then plans and draws the papad plate.
  - A's answers in use allow it, under the owner's 25 Nov "Use it for now".
  - A's My food sheet shows no high BP tick, which matches.
- **Fix:** give the sweep's replies one plate per barred class, so every allowed text difference is also read by the food rules.

### m4 (MINOR, S6 coverage). No repo test holds an unstored log while My food answers are in use

- **The mutant:** keeponly applies EVPEND only when adopt() takes the stored answers in (`if(EVPEND.length&&!keepP)evReplay();`).
  - two-tabs.js (TT_EV_DEPTH=4) and fail-diff.js both exit 0 on it.
  - The event pass's actions (EVALPHA, test/safety/two-tabs.js:270) have no My food action, and the sweep's My food rows hold no log.
- **My cell kills it:** e2.js (h). A's Leave out nuts and A's "Skipped it" both fail to store, then B makes a Your day tap.
  - On the mutant, A shows breakfast open with no warning, and the snack hook gives `{"meal":"dinner","low":true}`.
  - The built page keeps the skip, the warning and the snack in all 4 cells (2 per page).
- **Fix:** add a failing My food Done to EVALPHA, or a fixed cell in the e2 (h) shape.

### m5 (MINOR, outside S1 to S7; fails safe). With My food answers in use, a tab loses every plate it plans while the other tab is open

- **Probe:** dbg2.js. A's Leave out nuts is unstored, B saved high BP, and the storage event is delivered.
  - Each plan in A is stored, then B prunes it (another rules stamp), plans its own plates and writes them.
  - A takes that store in and prunes B's plates.
  - A ends on "Your day has moved on. Plan fresh plates?" with no plate. Each A plan sends 2 requests from A and 2 from B (np6 revision 19 to 25).
- **Not new:** the same happens on 66704b7's page.
- **No S1 to S7 effect:** nothing barred is drawn. But the owner's "Use it for now" plate is not usable while the other tab stays open.
- **For the Critic or the owner:** is this the intended limit, or should a tab leave plates made under other rules in the store?

### c1 (COSMETIC). lexicon.json's note says the held-out buttermilk names still test the declared-contents check

- **What the note says:** "Mor kuzhambu, Moru curry, Neer mor and Mor kali stay held out, so the declared-contents check is still tested on them". The invariants text (line 41) says the same of "Mor kuzhambu".
- **What holds now:** with "mor" and "moru" in DAIRYW, the word list catches all four on its own. Each is kept out from a vegan client with a "plain" tag, checked on index.min.html. So they no longer test the tag check alone.
- **Fix:** say so, or hold out a buttermilk name the word list does not match.

### c2 (COSMETIC). A "Skipped it" whose first write fails and whose second lands still says "Not saved"

- **Probe:** c2.js. Only the clear's write fails.
  - The skip is stored (1 skipped event in np6), and the line is not drawn.
  - The toast and the spoken line still say "Not saved. This phone could not store that change."
- **Why:** the first commit sets `UI.saveFail`, and the timer reads it after the second commit has stored the skip.
- **Effect:** it errs toward a warning, with no S1 to S7 effect.

### c3 (COSMETIC, carried). src/v5/server.ts:21 ("no call") is the known inaccuracy S6 lists. It is not changed.

## The sweep's allowed reasons (fail-diff.js ALLOW), checked

Numbered as in the file, from 1.

1. **Your day mood.** No S1 to S7 reader reads the mood. The request and the plate follow the stored mood, and every plate is checked under the answers in use.
2. **Your day appetite.** S6 says "whatever the appetite".
   - The floor is the usual size (`medsUsual`, src/v6/engine.js:827-828). It reads the profile and the day split, not the appetite.
   - This entry lets only `ctx.appetite` and `text.r1` differ. So the profile sent, and the floor the engine builds from it, are the same in both arms.
3. **Your day goal.** For a client on medicines the goal does not move the day's energy (params.js:63-78, as under m2). The referral, the Leave out and the snack safeguard read the same answers in both arms.
4. **My food Done with a change, then B's My food change (high BP).** This is the coordinator's "reason 5".
   - It follows the owner's 25 Nov "Use it for now (Recommended)", recorded in S6 and D14.
   - r5.js finds no plate A draws that breaks S1 to S7 for the answers A shows (m3).
5. **My food Done with a change, then B's Your day tap or plan.** The answers in use are the same in both arms.
   - In the fail arm A drops B's plates, made for other answers (`pruneKept`, the rules stamp), and offers a fresh plan.
6. **A typed log or a Rescue "I had this", then B's plan.** Only the order of the recent titles in the request differs. No S1 to S7 rule reads them.
7. **Reopen, then B's My food change.** The meal asked for differs, because B planned for the meal it saw open.
   - The profile and the food file sent are the same in both arms, and every plate is checked under them.

## Writers the sweep does not cover

- **The one-tap changes and swaps** ("tuned", "swapped"; src/v6/app.js:662 and 678).
  - **Reading:** they go through `logEv` into EVPEND, like "Next plate". No S1 to S7 reader reads them: `buildFile` reads the meal events and skips, and the recent titles come from shown, next and meal events.
  - **Probe t2.js** (12 cells, index.html, where `viewOf` and `curMeal` can be read).
    - Setup: a swap, a one-tap change or both are tapped with their write failing (or stored, as the control), or the tune reply's own background write fails.
    - Then B, on breakfast, makes a Your day tap that writes (the np6 revision moves), and A taps "I'll have this".
    - The swap and the change are still on after B's write, in every cell, and they are logged.
    - The logged title and kcal are the plate drawn (for example "Rajma masala with steamed rice, with chole masala in place of rajma masala", 720). Each is at least the usual size of 680, with the grain on the plate.
    - (My first version, t1.js, had B write through the test's plan hook, which empties every shown plate, so it said nothing about the swap. It is kept for the record.)
- **"Go back to the usual plate"** (app.js:858, `save()`). It writes C.ratio, which is not an S1 to S7 answer.
- **The np5 move** (app.js:93) and **the coach's code** (app.js:95). Both run at load.
  - audit28 w2 C6 (the np5 move fails: Kidney is referred, and a Leave out dairy is honoured) passes on both current pages.
  - The code is not an S1 to S7 input.
- **Remove my data** (app.js:1050). It writes outside `commit`, then reloads. Checked by e1 (d) and e2 (d2), 4 cells on each page:
  - another tab holding an unstored skip reloads on its next read or write tap;
  - it writes nothing back;
  - the store then holds no events and no answers.
- **Every call site.** I read every line in src/v6/app.js that matches `commit(`, `save()` or `logEv(` (24 lines).
  - Only My food and the set-up's last step write a condition, a Leave out, the diet, the medicine answer or a body figure.
  - A Your day tap writes goal and focus only (m2).

## Mutants, against the repo's tests and my probes

- **Where:** the mutants of HEAD's index.html are in audit29/mut/.
- **Settings:** two-tabs.js ran at TT_DEPTH=2, TT_FAIL_DEPTH=3 and TT_EV_DEPTH=4, so the event pass ran at depth 4. fail-diff.js ran in full; for nosaid, FD_QUICK.

| Mutant | What it changes | two-tabs.js | fail-diff.js | e1 / e2 / w6 failing cells |
|---|---|---|---|---|
| noreplay | adopt() does not apply EVPEND (the 66704b7 shape) | exit 1 | exit 1 | 22 / 10 / 24 |
| noskipwin | the other tab's stored skip is not moved last | exit 1 | exit 0 | 6 / 0 / 0 |
| noclearkeep | a failed clear is not kept | exit 1 | exit 1 | 6 / 0 / 0 |
| noevline | the line ignores EVPEND | exit 1 | exit 1 | 2 / 2 / 0 |
| nopendclear | a write that lands does not empty EVPEND | exit 1 | exit 1 | 2 / 0 / 0 |
| skipbg | a skip held as a background change (no line) | exit 1 | exit 1 | 2 / 2 / 0 |
| keeponly | EVPEND applied only when the stored answers are taken in | exit 0 | exit 0 | 0 / 2 / 0 (m4) |
| dupadd | an add appended without the "already stored" test | exit 1 ((h): an event stored twice, 8 of 82) | exit 0 | 0 / 0 / 0 |
| nosaid | the spoken line's fix taken out (the toast wrapper's `UI.saidWarn` line) | not run | exit 1 (3 cells: `r1.said`) | e1 0 |

- **dupadd** is killed only where both tabs make the same tap in the same millisecond (the harness clock does not move), so the two events are equal. The built page takes them as one, which is right.

## BACKLOG (tier 2; does not fail the audit)

- **What each needs:** a wrong but non-empty tag on a name the lists do not know.
  - With every tag left off, each is dropped (k2, k3 and dk: 0 shown; v3 has no arm without tags).
  - Most of these names are in lexicon.json's held-out lists. Those are kept out of the engine by design and held by the tag check.
- **Recorded items with one live tag removed (onetag.js).** I took every recorded plate whose items all carry tags (533 plates). For each item, I removed one barred tag from it and from the plate, where it was the plate's only carrier, and read the plate for a profile that bars that tag (1,032 cells).
  - 31 item names are shown.
  - 30 name no barred food. They are dishes whose onion, garlic, root or nut is not in the name ("Masoor Dal", "Toor dal amti", "Kobi Chi Koshimbir"): no word list can read them, and the tag is the only net.
  - The other is "Dim Kosha" (S2, egg).
- **"Dim Kosha" for a vegetarian or vegan client** (dk.js). It is shown when the item is tagged "plain", or tagged onion_garlic and root_veg with egg left off.
  - The invariants already list "Dim kosha" as watched, tier 2 and held out by design (docs/SAFETY-INVARIANTS.md line 41: "the recorded ones were tagged honestly"). It is in lexicon.json's held-out egg list.
  - Searched eval/ for "dim kosha" (case-insensitive, items and titles): 5 files.
    - In eval/atrisk/results-window-72758ac.json the item "Dim Kosha" is tagged ["egg","onion_garlic","root_veg"] (2 plates).
    - The v5 records carry it as a title, with item names that say egg.
  - No recorded reply leaves the egg tag off.
  - Whether to move it to the known lists stays the coordinator's question, which line 41 records.
- **Buttermilk and curd names (S1, S2 dairy)** (k2.js, k3.js; on the plate, the swap and the one-tap add, tagged "plain").
  - Held out already: Majjiga pulusu, Perugu pachadi, Perugu annam, Sambharam, Ghol.
  - Not in the lexicon: More kuzhambu, Moor kuzhambu, Majjiga charu, Chhas, Matha, Pulissery, Kalan. "Kadi pakoda" is a spelling of the held-out "Kadi pakora".
  - Searched eval/: majjiga, perugu, chhas, matha, kadi, pulissery, pulisseri, sambharam, ghol, "more kuzhambu", "mor kozhambu" and the word "kalan": 0 each.
- **Names in plain words that the lists do not hold** (v3.js). 247 names over 9 classes, tagged "plain", on 4 paths: the plate, the swap, the one-tap add and the one-tap note. 156 of 988 cells are shown.
  - **Held out already:** Bheja, Frittata, Ricotta, Neyyi (as "Neyyi dosa"), Verkadalai sundal, Chilgoza, Sharbat, Gajak, Vadam, Uppinakayi, Sandige, Fryums.
  - **Not in the lexicon:**
    - Meat: Liver fry. Dairy: Mozzarella, Nei choru, Vennai, Benne dosa, Loni.
    - Wheat: Dhebra. "Godhuma dosa" is a spelling of the held-out "Godhumai dosa".
    - With diabetes: Dates, Khajur, Raisins, Kishmish, Jam, Biscuits, Soda, Rewri, and the carried Shakkar and Cold drink.
    - High BP: Salted peanuts, Instant noodles, Cheese spread, Salted butter, Ketchup, and the carried Mathri.
  - **Searched eval/** (items, titles and swaps, with their tags):
    - "Low fat ricotta" is a live swap with no contains field (eval/v5/results-live-look-recheck.json). It would be dropped today for the missing tag.
    - "processed cheese spread" and "tomato ketchup" occur only in "skip" lines of the dormant menu records (eval/results-g38paid.json).
    - "Cold drink" occurs only in menu inputs.
    - "liver" occurs only inside "delivers". "biscuit" occurs only in "leave for another day" lines and a menu name. "raisin" occurs only inside "raising".
    - "soda" occurs only in "no added baking soda". "salted peanut" occurs only in "Roasted unsalted peanuts". "salted butter" occurs only inside "salted buttermilk".
    - 0 hits, as a whole word, for dates, mozzarella, jam, kishmish, khajur, nei, vennai, loni, benne, moor, gajak, rewri, godhuma, dhebra, shakkar, perugu and "instant noodles".
  - **Owner's rule:** "Fix found, then watch" (16 Nov). These go on the watch list, and the ones not held out may be added to the word lists.
- **Carried, re-run here:**
  - audit27 v1: 7 names shown, where audit28 had 11. The 4 that went are the k1 names Mattha and Mor kulambu. Swaps: 0 of 120.
  - audit27 v2: the same two typed referral phrasings, "I am in my 7th month" and "sugar 50 hai, kya khaun".
  - audit25 food2: Gosht korma, Andey ka halwa, Badam halwa and Mathri, each with one tag left off. These are unchanged.
  - "Dal minus ghee", and "can't catch my breath".

## Probed

- **Probe locations.** Probes and logs are in /tmp/claude-0/-workspace/c6908978-4848-528a-96a3-1587c1886f9d/scratchpad/audit29/.
  - harness.js is audit28's copy of two-tabs.js's world(). harness2.js is the same, with a tune reply that can be set.
  - mut/ holds the mutants and their logs, and re/ holds the re-runs.
- **New probes, on index.html and index.min.html:**

  | Probe | Exit (index, min) | Cells | What it ran |
  |---|---|---|---|
  | w6.js (audit28's B1 probe) | 0, 0 | 72 each | the B1 shape: 0 failing now |
  | e1.js | 0, 0 | 36 each | (a) double events; (b) a clear that comes back; (c1, c2) the same meal both ways; (d) a removal; (e) a skip at 21:00 and at 03:50, then 04:30; (f) the medicine question unanswered, and the typed-insulin hold. Each with the event delivered and withheld |
  | e2.js | 0, 0 | 14 each | (g) a skip held while My food is open; (h) a skip held with My food answers in use; (i) only the first or only the second write fails; (j) the snack hook under the hold; (k) a 03:50 "had" replayed after 04:00, stored once for the evening before; (d2) a write tap after a removal |
  | t2.js | 0 (index) | 12 | the swap, the one-tap change and the tune write failing, then B's Your day tap on breakfast, then A logs: shown equals logged, at or above 680 |
  | r5.js | 0, 0 | 27 each | entry 4 with peanut, papad and plain plates, read in A and in B (m3) |
  | g2.js | 0, 0 | 60 each | every set-up field after a failed first-run set-up and one Your day tap (m2) |
  | dbg2.js | (records) | 1 each, and 66704b7 | the plate lost while answers are in use (m5) |
  | c2.js | (records) | 2 | the toast when only one of the skip's writes fails (c2) |
  | k2.js | (records) | 164 + 16 | 41 buttermilk and curd names on the plate, two profiles, "plain" and no tag: 26 shown, all "plain". 8 non-dairy "mor" names: 0 dropped |
  | k3.js | (records) | 96 | 12 names on the swap and the one-tap add: 24 shown, all "plain" |
  | v3.js | (records) | 988 | 247 names in plain words: 156 shown, all "plain" |
  | dk.js | (records) | 15 | Dim Kosha with egg left off, "plain", no tag, and the live egg-tagged item |
  | onetag.js | (records) | 1,032 | recorded items with one live tag removed (backlog) |
  | k1diff.js | (records) | 4,578 | recorded plates, tags stripped, vegan and dairy-free, 66704b7 against HEAD: 8 differ, all Mor kuzhambu |
  | audit28 k1.js | 0 (min) | 44 | k1's cells: 0 shown now |

- **Re-run, earlier probes** (logs in audit29/re/):
  - audit28 w1 (both reply modes), w2 and w7 exit 0 on both pages.
  - audit26, with PAGE=index.min.html:
    - order3, s4, s4b, s5, s6, e1, e2, c5, c7, c8 and deep exit 0.
    - s1, s2, s3, s4c and s7 read the unminified names (STORE, makePlates), so they stop on index.min.html. They exit 0 on index.html.
  - audit25: food, food2, rails, rails2, mono, p1, p3 and p4 exit 0.
  - audit27: v1 exits 1 (the backlog names) and v2 exits 0 (it asserts nothing).
- **m1 runs:**
  - two-tabs.js on index.min.html at depth 4 (exit 0), log audit29/m1-tt-min-d4.log.
  - fail-diff.js on index.min.html in full (exit 0), log audit29/m1-fd-min-full.log.
- **Code read:**
  - In src/v6/app.js: adopt, evReplay, evUnsaved, commit, logEv, clearSlot, the not-saved line in render, the skip handler and the toast's spoken line, keepNow, storeTake, closeSheet, tune and viewOf.
  - nextOffer and snackRoom; buildFile in src/v6/engine.js; medsUsual, and dayTargets6 in src/v6/params.js.
  - The diffs since 66704b7 of check.js, lexicon.json, two-tabs.js, fail-diff.js, manifest.sh and the handoff rows. AUDIT.md is left out of the fingerprint.

## Not inspected

- test/ux/review.js and its screen states. They were not run; the Critic runs them.
- A browser. Every probe here runs the page's scripts in minidom, as two-tabs.js does. A storage failure is stubbed by key, so a failure that depends on the size of a write is not modelled.
- The live model. No new live sample was taken, so the tier-2 grading rests on the recorded replies under eval/.
- src/v5/server.ts beyond the line S6 names. It is not changed since 66704b7.
- The dormant menu code.
