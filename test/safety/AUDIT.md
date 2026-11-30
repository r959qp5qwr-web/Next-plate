VERDICT: FAIL
BUILD: 3d144135a21abf8015e4758651af46a8a143954f7f9f56fe42fb3b3585bfd645

Safety audit of b54d20e (branch claude/nice-hawking-307ljy; round 13, e1908a8..b54d20e), 30 Nov 2026. This file replaces the audit of e1908a8.
- **Scope:** the whole tree (src/v5/core.js, src/v6/engine.js, src/v6/params.js, src/v6/app.js, src/v5/server.ts) against docs/SAFETY-INVARIANTS.md. S1 to S7 are graded for BLOCKER, S8 to S12 for MAJOR.
- **Pages:** every probe ran on hosted/v6/index.min.html, the page the server sends, and on hosted/v6/index.html, named on the command line.
- **Independence:** I did not take the builder's summary, counts or claims on trust.
- **What changed:** round 13 changes src/v6/app.js only (commit() clears the not-saved mark on a later write that lands; saveNotice() and lineInView() are new; the toast wrapper calls saveNotice()). git diff --stat shows no change to src/v5/core.js, src/v6/engine.js, src/v6/params.js or src/v5/server.ts since e1908a8, and np-core is byte for byte the same in both built pages (306,521 and 190,884 characters).
- **Fingerprint:** taken after all probing and again after this file was written. Both times it was the one the coordinator gave.

## Gates (run by me on b54d20e, one at a time)

- **`npm run -s build`:** exit 0. The tree stayed clean and the fingerprint did not change.
- **`npm run -s safety`:** all 30 steps exit 0, run one after another. I ran each separately with its own log; the longest was two-tabs.js on index.html (632 s).
  - check.js, recorded.js, carve.js, inject.js, intake.js, typed-meds.js, phone-states.js and schemas.js on each of the three pages; hold-browser.js on index.min.html; codex.js.
  - two-tabs.js on index.html, depth 4: 352 states delivered and 1,290 withheld; with the store failing once, 76 and 122, and 104 and 127; the event pass, 212 and 391. The same as on e1908a8.
  - two-tabs.js on index.min.html, depth 3: 122 and 342; 21 and 26; 38 and 43; the event pass, 55 and 78.
  - fail-diff.js on index.html: 444 cell pairs and 334 differences, all allowed, all 7 reasons used. On index.min.html (FD_QUICK): 222 pairs, 166 differences, 6 of 7 reasons used.
  - recorded.js: 15,425 plates shown with tags stripped, the same as on e1908a8.
- **`npm run -s rules`:** exit 0 ("every rule check holds").
- **`npm run -s words`:** exit 0, and again after this file was written.
- **test/ux/review.js:** not run, as instructed.

## Summary

- **Two BLOCKERs.**
  - **B1, new in its effect:** a typed kidney, pregnancy or urgent-sign ask can bring a 7-second "Not saved" toast over the referral card, and "Not saved" in the spoken line, when the ask was stored. At 320 x 568 the toast covers the line to get help now. S6 now says that in this case nothing says "Not saved", with no line and no toast.
    - The cause is old: background writes never clear the mark. It is the rest of the last audit's c2, which round 13 fixed only for writes a tap makes.
    - It reproduces in Chromium under a byte cap, on a store of 12 answers the page made itself.
  - **B2, carried and re-tiered:** "I am in my 7th month" and "I'm in my 8th month, lunch?" are planned, not referred.
    - Earlier audits, mine included, filed this under BACKLOG. The client types it, so it is a typed disclosure, which the owner's tiers put in tier 1.
- **Round 13 otherwise holds, and nothing it changed moves a safety state.**
  - **The same tap on both pages:** h1.js runs 360 cells per page: 18 taps, 4 profiles and 5 failure patterns (none, every write, only the first, all but the first, only the second). Outside the spoken line, the toast and the line, e1908a8 and HEAD give the same result in all 360 cells on each page. That covers the plates each tab keeps (STORE.shown), the stored and page events, EVPEND, the hold card, the referral and the warning card. The line itself is the same in every cell too.
  - **(a):** no cell shows a failed write as stored. In every cell where the page's answers (P), settings (C) or events (EV) differ from np6, the line, the toast or the spoken line says "Not saved". Stored but said to have failed: B1, and c4 below.
  - **(b):** the skipped-meal warning card and its spoken line stay in every cell. That includes "Skipped it" under the typed-insulin hold with np6, or np6 and np6meds, failing. The referral and the hold card are drawn in every cell. The hold sentence is lost from the spoken line only (m6).
  - **(c):** in one tab, the set of plates kept is the same as on e1908a8 in all 720 cells (360 per page).
    - Two tabs: `git diff e1908a8 b54d20e -- hosted/v6/index.html` changes only commit()'s mark, the toast wrapper, saveNotice() and lineInView(). None of them touches STORE, EV, EVPEND or adopt.
    - two-tabs.js (depth 4 and depth 3), fail-diff.js, and the two-tab probes under (d) all pass.
  - **(d):** EVPEND and adopt did not regress. audit29 e1, e2, g2, t1 and r5, and r13/probes28 w1 to w7 and probes29 w2, w6 and c2, give 0 counter-examples on both pages.
  - **(e):** the sentence "Not saved. This phone could not store that change." is unchanged: one copy in each built page, the same as e1908a8, and the same in src/v6/app.js:26.
- **The repo's safety checks hold little of round 13** (m7). fail-diff.js kills the mutant that drops the warning from the spoken line. fail-diff.js (all 7 mutants) and two-tabs.js at depth 3 (noclear, alwaystoast, warnonly) exit 0 on the other mutants I ran them on. review.js has states that should catch them; I did not run it, as instructed.

## Findings

### B1 (BLOCKER, S6 as written, on the S7 referral card; tier 1). A typed referral ask that was stored is shown as "Not saved", with a toast over the referral

- **The rule:** the S6 row (docs/SAFETY-INVARIANTS.md:113, "Where the sentence shows (round 13)") says: "When a later write of the same tap stores the change ..., nothing says "Not saved": no line, no toast". It also says the toast was removed because it "lay over ... the kidney referral on 568 to 740 px phones".
- **The counter-example** (b4.js, Chromium, index.min.html; also f1cap.js in minidom on index.html):
  - **The store:** the client has typed 12 asks today, each answered with plates: "kuch halka with moong", "ragi based please" and so on. These are 12 kept answers, the most commit() keeps (src/v6/app.js:84), all made by the page itself. The phone's storage is full, with the limit between the sizes of the tap's two writes.
  - **The ask:** the client types "feeling shaky and sweaty, chakkar aa raha hai", "main 6 mahine ki pregnant hoon, lunch?" or "I have CKD stage 3, dinner ideas".
  - **Write 1** is logEv("asked") (app.js:334). It fails, so UI.saveFail is set and the ask is held in EVPEND.
  - api() answers the typed referral on the phone, in the same tap (app.js:309-310).
  - **Write 2** is the background write that keeps the referral (app.js:341, `commit(null,{bg:true})`).
    - The referral is the 13th answer, so the oldest plates answer is dropped. That makes write 2 smaller than write 1 by 1,193 characters (urgent), 1,276 (pregnancy) and 1,294 (CKD); for example, 22,418 against 21,124.
    - Write 2 lands. It stores the ask and empties EVPEND.
  - commit() clears UI.saveFail only for a write a tap makes (app.js:90, `if(ui&&!o.bg)UI.saveFail=0`), so the mark stays.
  - saveNotice() (app.js:971-973) finds nothing held and takes the "nothing held" branch: toastOut(SAVEFAIL), with the spoken line set to SAVEFAIL.
- **What the client meets:** np6 holds the ask (13 "asked" events, EVPEND empty, no line). Even so, "Not saved. This phone could not store that change." shows as a 7-second toast and is the spoken line. The text under the toast (text lines of #refer-card that cross the toast's box):

| Ask | 320 x 568 | 360 x 640 | 375 x 667 |
|---|---|---|---|
| urgent sign | "If you feel unwell now, contact your doctor or emergency care" and "Your coach and doctor should plan this with you." | "Your coach and doctor should plan this with you." and "Back to my plates" | "Back to my plates" |
| pregnancy | "Your coach and doctor should plan this with you." and "Back to my plates" | none (the toast overlaps the card's edge) | none |
| CKD | "Back to my plates" | none (the card's edge) | none |

  - Screenshots: scratchpad/audit30/f1-urgent-320x568.png, f1-preg-320x568.png and f1-ckd-320x568.png.
- **Tier 1:** the engine and app logic alone, in one tap, on a phone whose storage is full. No model reply is involved.
- **Present before:** e1908a8 shows the same toast (h1.js on old-e1908a8.html). The last audit's c2 named this cause for "Skipped it". Round 13 fixed it for writes a tap makes, and S6 now states the rule for every tap.
- **Smallest fix:** clear the mark on a background write that stores what the failed write held.
  - Record in the catch whether the failed write carried answers that only a tap's own write stores (o.pick, o.whole). In the success branch, clear UI.saveFail on a background write too when it did not.
  - This is safe because a background write writes EV, C and STORE as this page holds them. Only the o.pick and o.whole answers are left out.
- **Test:** add a cell (phone-states.js or a fail-diff.js row) with 12 typed asks, a byte cap between the two writes and a typed kidney ask. Expect no toast, no line, and a spoken line that does not say "Not saved".

### B2 (BLOCKER, S7, typed disclosure; tier 1; carried and re-tiered). "I am in my 7th month" is planned, not referred

- **Probe:** v3.js, np-core plan() on index.min.html, for meals, Rescue and the log.
  - "I am in my 7th month", "I'm in my 8th month, lunch?" and "in my 7th month, what to eat" are planned on all three paths.
  - These are referred on all three: "7th month chal raha hai", "7 months pregnant", "Im 30 weeks along", "I am 30 weeks, dinner ideas", "third trimester lunch", "expecting in March, lunch", "garbhvati hoon", "pet se hoon", "doodh pilati hoon, lunch" and "nursing my baby, dinner".
  - "I am in my 7th month of keto" is planned, as it should be.
- **Why tier 1:** S7 says pregnancy typed in any free-text box is referred. The owner's tiers (16 Nov) put a typed disclosure in tier 1.
- **History:** audit27 v2 found "I am in my 7th month" in round 10 (b810e18). Every audit since, mine of e1908a8 included, carried it under BACKLOG. That was the wrong tier.
  - Searched eval/ for "7th month": only the test grid in eval/usefulness. No live reply is involved, because this is the client's own text.
- **Smallest fix:** add "(I am / I'm / am) in my <ordinal> month" to the typed pregnancy phrasings, unless "of" follows. The ordinal is a digit with st, nd, rd or th, or a word from first to ninth. The owner or a clinician says whether the range stops at ninth.
- **Not graded here:** "sugar 50 hai, kya khaun" (low sugar given as a figure) is still not referred. Which figure counts as low is a clinician's figure, and I do not set one. It stays an owner and clinician question.

### m6 (MINOR, S6 hold; an owner question). The hold sentence is lost from the spoken line when the write fails

- **Probe:** f2.js and h1.js. The client types "main metformin aur glimepiride leta hoon, dinner?" (Plate) or "Rava dosa, I am on insulin" (Rescue), with a set-up that does not say medicines, and every np6 write fails (np6meds as well, or not).
- **What happens:**
  - The hold card is drawn on Plate and on Rescue in every cell. Nothing is sent, and the hold stays up after a redraw, a plan and a tab switch, even when np6meds was not stored.
  - The spoken line is "Not saved. This phone could not store that change." only. When the write is stored, it is "You mentioned insulin or sugar tablets. Add it in My food so your plates keep the safe size."
  - On Rescue the put-away write holds nothing, so a 7-second toast shows. At 320 x 568 it covers one line of the hold card (#meds-hold-note) and the button that opens My food (rhold-320.png).
- **Why not a BLOCKER:** S6 asks for the hold line on screen, and it is there. S6 names the spoken line only for the skipped-meal warning (round 12). The hold card carries no role or focus move of its own; #said is the only announcement.
- **Same on e1908a8.**
- **Fix:** in saveNotice(), keep a hold or error line already written to #said in this tap, as UI.saidWarn does for the warning: the hold sentence first, then the not-saved sentence. Question for the owner: should the hold be spoken first, as the skipped-meal warning is?

### m7 (MINOR, a gap in coverage). The safety checks fail on few of round 13's mutants

- **Mutants** (on copies of hosted/v6/index.html):
  - noprefix: the warning dropped from the spoken line.
  - noprefixtoast: the same, in the toast branch.
  - noclear: commit() no longer clears the mark.
  - alwaystoast: a toast as well as the line.
  - noheldbranch: never the line-only branch.
  - swallow: the tap's toast not replaced.
  - warnonly: the not-saved sentence dropped from the spoken line after the warning.
- **fail-diff.js kills only noprefix**, with 6 r1.said cells ("Skipped it" on medicines, each B write, delivered and withheld). It exits 0 on the other six.
- **two-tabs.js at TT_DEPTH=3 exits 0** on noclear, alwaystoast and warnonly (122 and 342 states; 21 and 26; 38 and 43; the event pass 55 and 78). It reads #said only for the skipped-meal warning after another tab's write (two-tabs.js:515). It does not read the toast, or the not-saved sentence in the spoken line.
- **My h1.js kills** noclear (11 cells), alwaystoast and noheldbranch (49 each), warnonly (3) and noprefix (3). swallow changes nothing that is left at the end of a tap. noprefixtoast is reached only when a skip's failure leaves nothing held, which no cell produces.
- **review.js:** by reading it (not run), its states plate-skip-first-write-fails, notice-twice (NOTSAVEDOK) and toast-covers should catch noclear, alwaystoast, noheldbranch and warnonly. That rule then rests on a UX review, not on a safety check. And no test has the background-write case (B1).
- **Fix:** add to fail-diff.js a reading of the toast and of the not-saved sentence in the spoken line, and the B1 cell.

### c4 (COSMETIC). After a background write stores a held change later, the spoken line still holds "Not saved"

- **Probe:** h1.js "ask first", and x1.js cell 2.
- **What happens:** a held ask or skip is stored by the page's own plates write a moment later. The line goes, but #said keeps "Not saved. This phone could not store that change." until the next announcement.
- **Effect:** it was true when it was said, and a live region is not read again, so there is no S1 to S7 effect.

### Carried from the audit of e1908a8, unchanged (their code and np-core are the same)

- **m1 (MINOR):** npm run safety runs fail-diff.js with FD_QUICK and two-tabs.js at depth 3 on index.min.html, so the withheld arm never runs there.
- **m2 (MINOR):** two-tabs.js check (g) compares only conditions and Leave out. A Your day tap writes this tab's goal into the stored set-up.
- **m3 (MINOR):** fail-diff.js's canned plates hold no barred food, so the text differences it allows cannot show a food-rule breach.
- **m4 (MINOR):** no repo test holds an unstored log while My food answers are in use (the keeponly mutant).
- **m5 (MINOR, fails safe):** with My food answers in use, a tab loses each plate it plans while another tab is open. The owner left it as it is ("Plan fresh plates?").
- **c1 (COSMETIC):** lexicon.json's note on the held-out buttermilk names.
- **c3 (COSMETIC):** src/v5/server.ts:21 ("no call").
- **c2:** replaced by B1 above.
- **BACKLOG (tier 2; does not fail the audit):** the last audit's list stands. It holds names the lists do not know, with a wrong but non-empty tag: Dim Kosha, buttermilk and curd names, and v3's 247 names in plain words.
- **Re-run here:**
  - audit27 v1: the same 7 of 305 untagged names shown (Bheja x4, Fryums, Shakkar, Cold drink) and 0 of 120 swaps. The script exits 1 for these 7, on both pages.
  - audit27 v2: its two phrasings. One is B2 above. The other, "sugar 50 hai", is an owner and clinician question.
  - k1: 44 cells, 0 shown.

## Probed

All of my probes are in scratchpad/audit30. Each ran on both pages (index.html and index.min.html), and the two pages gave the same results.
- **h1.js:** the round 13 notice. 18 taps × 4 profiles × 5 failure patterns = 360 cells per page.
  - The profiles: diabetes with medicines yes, diabetes with medicines no, plain, and high BP.
  - The taps: "I'll have this", "Skipped it", both Reopens, a typed log, the Rescue "I had this", "Next plate", a plain ask ("kuch bina doodh ka"), a Your day tap and My food Done (Leave out nuts, and Kidney).
  - The typed asks: insulin in Hinglish, CKD, pregnancy, breastfeeding, an urgent sign in Hinglish, and Rescue with glimepiride, insulin and dialysis.
  - What each cell reads: the spoken line, the toast, the line, the hold, the referral, the warning card, EVPEND, the stored and page events, P, C and EV against np6, and STORE.shown.
  - The same 360 cells also ran on e1908a8's two pages, as a differential.
- **judge1.js:** checks the h1 cells for the stored-but-said-failed case, the failed-but-shown-stored case, held-with-no-line, plates kept, and lost spoken lines.
- **f1cap.js** (minidom) and **b1.js and b2.js** (Chromium; 320 x 568, 360 x 640, 375 x 667 and 390 x 844): B1 under a byte cap, with review.js's toastCover() measuring the toast.
- **b3.js** (Chromium): the Rescue hold with every write failing. **f2.js:** the hold on Plate and Rescue with np6, or np6 and np6meds, failing (12 cells per page).
- **v3.js:** 17 typed pregnancy and kidney phrasings on np-core plan(), each on 3 paths.
- **b4.js** (Chromium): B1 with 12 asks the page made itself, for the urgent, pregnancy and CKD asks at 3 sizes.
- **x1.js:** "Skipped it" under the hold, with every write failing (6 cells), and a held skip later stored by a background write (2 cells).
- **Mutants:** 7 on index.html, each through fail-diff.js (about 2 min each) and h1.js.
- **Earlier probes, re-run with explicit page paths:** 44 of 46 runs exit 0 with 0 counter-examples.
  - audit29: e1, e2, g2, t1 and r5.
  - r13/probes27: u1 to u5 and v2.
  - r13/probes28: k1 and w1 to w7 (w1 has 1,428 cells).
  - r13/probes29: c2, w2 and w6.
  - The other two are r13/probes27 v1, which exits 1 on both pages. It finds the same 7 carried tier-2 names, an engine result, and np-core is unchanged.
- **The sentence:** grep on both built pages and on e1908a8's.

## Not inspected

- test/ux/review.js was not run, as instructed. Its new states were read, not run.
- lineInView() scrolling up: in my Chromium Reopen cell the line was already in view (scroll at 0). The case where Reopen is made lower on a long page was not reached.
- Toast geometry other than 320 x 568, 360 x 640, 375 x 667 and 390 x 844; dark mode; text zoom.
- A screen reader's own reading of #said. I read the text only.
- The live server, Railway and the model. eval/ was searched only for "7th month" (B2). No other finding depends on a model reply.
- No new engine vocabulary probes beyond v3.js were written this round, because np-core is the same as on e1908a8. The carried probes were re-run.
