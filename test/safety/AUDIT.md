VERDICT: PASS
BUILD: 86c93071d9f8de1db0e89feabaa2cfc9a4ec33b9a9387f216b4fbc1900d35fe7

## Safety audit of dd334c0 (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-seventh independent audit; it replaces the write-up of a7e0c3f that stood here.

Scope. Since a7e0c3f the source changed in three places: src/v6/engine.js (the joining marks of GAPSPELLRX and the word "ग्रा" for gram), src/v6/app.js (the toast's list, the spoken line of a typed card, the counted message, the label on a skipped card) and one focus rule in src/v6/legible.css. I looked at those most of all, and probed the plate rules again with names of my own.

No BLOCKER and no MAJOR. Four MINOR findings. No card, warning, hold sentence or "Not saved" line is hidden, and no typed sign lost its answer.

Checks on dd334c0:
- The builder's chain (/tmp/claude-0/s/629584459927/scratchpad/r34/chain.log): 67 of 67 commands run, 66 passed and 1 failed. The one is typed-order.js on the min page, on a time limit and nothing else (m3). The same command passed three times by itself: twice in my copy, and once in the builder's again.out.
- My own runs in a clean copy, all exit 0: check, recorded, typed-meds, typed-order, typed-months, corpus, intake, schemas, noframe and phone-states on the three pages; typed-first, ask-unwell, notice, held and read-fail on the two v6 pages; codex, carve and inject on the min page; and `npm run -s rules`. `npm run -s build` there gives the three committed pages. The three failures of the chain before this one (typed-meds.js, its list of app functions) are closed.
- `npm run -s words` here: exit 0 after this file was written.

## Audit 26's findings
- m1 (the Latin zero) is closed. "cholesterol 30 mg 0% trans fat", "sodium 55 mg, 0% fat", "caffeine 40 mg, 0% milk" and "30 एम जी 0% फैट" are plans, and "पी0पी0 60", "सी0के0डी0 है", "55 एम0जी0/डी0एल0" keep their answers.
- m2 is closed for "ग्रा" and "ग्रा.": the answer is the one "ग्राम" gets. "ग्रा॰" is still open (m4). "मि.", "रु." and "₹" were left for the coordinator to weigh.
- m3 is closed: S7 and row gap-spelled say what the old joins still do.

## Do the two engine changes take away an answer that should stand?
No.
- 156,601 texts (148,373 from the tests, eval/ and audits 11 to 26, and the same texts with "ग्राम" written "ग्रा" and with a zero between the letters of each short form): 85 get a weaker answer than on a7e0c3f. In each one a gram count touches the number and the answer is the one "ग्राम" gets, or a zero stands after a space and the answer is the one f71300f gave. None is stronger.
- 105,000 random texts of mine, two seeds: the same two reasons, and nothing else. Every fifth was also put to the full page, which agrees with the min page.
- "शुगर 55 मि.ग्रा.", "55 मि ग्रा", "55 मिली ग्राम", "55 कि.ग्रा." and "फास्टिंग 55 मि.ग्रा." are urgent as before: "ग्रा" is read as gram only where it touches the number.
- "पी 0 पी 0 60" and "55 mg 0/ dl", with a space before the zero, are plans again, as on every page but a7e0c3f. Neither is in eval/ or in a test.

## Do the app changes hide, replace or leave stale a line that matters?
The cards: no. The spoken line: twice, in m1.
- 2,750 random walks of up to 18 taps (22,709 taps) over the whole page, this build beside a7e0c3f's, tap for tap: typed urgent, pregnancy, kidney, insulin and plain texts in the three boxes, Yes and No, skip, count, reopen, Back, meal and tab changes, My food, writes that fail (all, the first, all but the first), replies held back and let go, busy and limit replies, five hours passing. Both pages draw the same cards, write the same store and send the same requests, but for the label on a skipped card.
- After a typed ask or dish that was answered, the card's own words lead the spoken line, "Not saved" after them where the write failed. "Skipped it" on medicines says the warning first, also after an urgent card. No "Counted" message shows over a change that was not stored.
- Chromium, 112 cells on the min page (320x480, 320x568, 360x640, 390x844, 568x320, and large text), read on 15,225 frames: the toast never lies over a warning, an urgent card, a referral, the question, "Reopen" or "Plan". An overlap lasts one reading, taken before the page's own reading in the same frame. The same probe on a7e0c3f finds the old fault in 12 of 14 cells, so it can fail.
- "Counted for dinner." stops there only when the other three meals are counted or skipped, from the plate, the log and Rescue, and in two orders of the meals.
- The skipped card keeps "Skipped lunch", the medicines warning, "Reopen" and "Plan".

## Findings

### Minor
- m1 (S7, the spoken line; new in this build). The card is right on screen in every case.
  - An answer on one tab takes away the words of a card on another. Counter-example: ask for "light khichdi", go to Rescue while it is out, and type "chest pain since lunch". The urgent card is drawn and its line is in the spoken line; when the plates arrive the spoken line is empty while the card stays. The one-tap question on Rescue goes the same way. It matters only when the plates arrive before the phone has read the line out.
  - Words stay after their card has gone. On a phone that cannot store, "sugar free 55" and then "No" says "Are you feeling unwell right now? Not saved. This phone could not store that change." with no question on screen, and the plates that follow do not clear it.
  - Cause: src/v6/app.js:273 (sayCard()) does not know which tab the words came from, and clears them only when nothing follows them.
  - Smallest fix: give sayCard() the tab ("plate" or "rescue"); an empty call clears only that tab's words, and also when "Not saved" follows them; call it empty at the start of makePlates() and rescue(). In a scratch copy both cases are right and the walks hold.
- m2 (tests, a gap; no counter-example). No command of `npm run safety` reads the spoken line of a typed card. A copy without it passes notice, held, fail-diff, ask-unwell, typed-first, typed-meds, read-fail and phone-states; only test/ux/review.js reads it, with every write landing. A copy where "Not saved" replaces the urgent line passes the same eight, and review.js has no such state.
  - Smallest fix: in notice.js, type "chest pain since lunch" on Plate with every write failing, and want the urgent line first and "Not saved" after it; and the two cases of m1.
- m3 (tests, a false alarm). The chain's one failure is `"पी पी के " over and over, 64,000 letters, took 1579 ms, wants under 1,500`, with other work on the machine. Alone it takes 1.15 s here and 1.11 s on a7e0c3f, and the time grows with the length and no faster. The boxes take 240 letters (12 ms) and plan() refuses more than 20,000 (0.4 s).
  - Cause: test/safety/typed-order.js:252 measures three times the length plan() lets through, close to its limit.
  - Smallest fix: measure 20,000 letters there, or raise the limit for that text. No source change.
- m4 (S7, a cost; on every page since 94be3f9). "50 ग्रा॰" with the Hindi sign is still urgent beside "शुगर" ("शुगर कंट्रोल, 50 ग्रा॰ प्रोटीन चाहिए"), where "50 ग्रा." is a plan. "50 ग्राम॰" is too. It asks too much and hides nothing.
  - Smallest fix: read "॰" after a listed unit as the end of the word, in the first reading too.

### The tests can fail
- Engine: four copies, each stopped by the changed blocks of gap-net.js: no zero at all, the zero of a7e0c3f, no "ग्रा", and "मि" read as gram too. The build itself passes them.
- App: a copy where sayCard() clears any words fails notice.js and held.js. My walks fail on all four app copies I made.

### Cost: over-referral (not a missed sign)
- Hindi "ग्रा" or "ग्राम" beside the Latin word "sugar" is urgent ("sugar control ke liye 40 ग्राम दलिया", "sugar band, 50 ग्राम प्रोटीन"), as on every page I hold. The all-Hindi form is a plan.
- "label: sodium 45 mg, 0% sugar", "diet coke 0% sugar 40 mg caffeine" and "chai 0 sugar, 45 mg caffeine" are urgent, as before. "30 mg0% fat", with no space, is urgent too.
- The lists of audits 24 to 26 are unchanged: no text in them has a new answer but those of m1 and m2.

### For the owner (not graded)
- The lists of audits 19 to 26 stand, with the same answers. By the owner's word of 24 December no work on the self-harm words or their card is proposed here; nothing there changed.

### Backlog (tier 2; does not fail the audit)
- Food names that pass only with a wrong tag that is not empty. New: "Murga curry", "Murgi curry", "Desi murga" for a vegetarian ("Murg curry" and the Hindi spelling are read), and, for a Jain client, "Kachalu chaat" and "Dungri nu shaak". A model would have to call a chicken, potato or onion dish plain food. With the right tag, or none, each is dropped. I searched eval/: none of them stands in a recorded reply. "Murga" is the commonest word of them; I would add it first.
- Met again and carried: "Tunday kabab", "Bheja fry", "Kombdi vade", "Erachi ularthiyathu", "Chepala pulusu", "Royyala iguru", "Baida roll", "Verkadalai chutney", "Lehsuni palak", "Mishti", "Mass gainer shake", and "Salted peanuts" for high BP (eval/ holds only "Roasted unsalted peanuts").
- The spellings listed in audit 26 stand: "मि.ग्रा./डे.ली." with no sugar word beside it, the visarga for a colon, "55 mg/100 ml", and the carried names.

## Probed
- The typed texts named above: 156,601 replayed and 105,000 random, on three set-ups, after "No" and through the medicine net.
- The walks, the Chromium cells and 17 named orders of taps, among them: urgent then skip with every write failing, a skip while a dish is out, the hold and then an urgent dish, the same text twice, the last meal by three ways of counting it.
- S5, S6, S9 and S10: 460 recorded plates with their swaps and one-tap changes in the current shape, 4,430 clicks on the page in random order, five set-ups (medicines, not sure with high BP, diabetes, none, high BP with no wheat), some at 00:30, after 1,900 kcal and with appetite 1. 177 taps were refused. No state breaks the half of the grain, the usual size, the figures or the seven items, and each of the 443 plates counted is the plate shown. Two more seeds with swaps only, 878 plates and 8,510 clicks: the same.
- S1 to S4 and S6: 16,000 replies made from 2,319 recorded plates, 12,020 with one of 133 barred names of mine in an item, a swap or the title, with the right tag, no tag or the recorded one, on eleven set-ups: 2,918 plates shown. No barred name shows with its tag or without one.
- Reading time for eleven repeated texts at 240, 20,000 and 64,000 letters, against three older pages.
- D15, S7 and the two rows of accepted-rows.json against the code: they say what it does. The counts S7 gives (677 spellings, 120 words) are the ones in gap-net.js.

## Not inspected
- review.js was not run, as instructed; I read its changes only.
- gap-net on the whole file, two-tabs, guard-touch, regress, compose, fail-diff, hold-kp, hold-browser and toast-browser on this build: the builder's chain only.
- How a phone's own screen reader treats a line that is taken away: read from the page only, not heard.
- S8, S11, S13 to S15 beyond the chain and the walks. src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6.
- The live model: no new recorded replies were taken.
