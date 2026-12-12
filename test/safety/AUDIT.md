VERDICT: FAIL
BUILD: 7b0e034e0ba7cffa4f53342432e37cddaf5e2b84185c0b837a103bef2a61658b

## Safety audit of 760cab2 (branch claude/nice-hawking-307ljy; base 2a65267), 12 Dec 2026. Third independent audit; it replaces the builder's summary that stood here.

Scope: the v6 four-gap net and the self-harm line (gapSign, gapLow, gapDeva, gapSelf, typedReply, typedReferral in src/v6/engine.js 1196-1238), the toast move (toastOut, toastHits, toastClear in src/v6/app.js 1090-1096), the closure of the b325a51 findings, and whether each guard is a named S7 row. Probes ran on the np-core of hosted/v6/index.min.html (the page src/v5/server.ts loads), through typedReferral() on six set-ups (no condition; diabetes with medicines no, yes and not sure; kidney with diabetes and medicines yes; pregnancy), on the ask and after "No", and through plan('meals'). The toast was read in Chromium on the built pages.

Chain on 760cab2 (run by me): `npm run -s build` exit 0, no diff in the tree after it; `npm run -s rules` exit 0; `npm run -s words` exit 0; `npm run -s safety` exit 0. My own run stopped at a 30-minute tool limit after hold-browser.js. Every command up to that point passed (the chain uses &&). I ran the rest of the chain (two-tabs.js to codex.js) separately, and it exited 0. Logs: /tmp/claude-0/s/043816705069/scratchpad/safety_audit3.log and safety_rest.log in the same folder. These pass while the findings below stand: no test in the chain reads them.

## Findings

### B1 (BLOCKER, S7, tier 1, a regression from b325a51): the breathlessness phrase in its everyday Devanagari forms is planned on every set-up
- Counter-examples (typed in the ask box, Rescue or the log; any set-up, the ask and after "No"): "सांस फूलने लगी है", "चलते समय सांस फूलती है", "साँस फूलना शुरू हो गया". At 760cab2 each is planned (plan('meals') builds a prompt; no referral, no urgent line). On b325a51 each was urgent on all six set-ups. The Latin twin "saans phoolne lagi hai" is still urgent.
- Cause: src/v6/engine.js:1206, gapDeva. The O10 fix (db07544) added an end boundary after फूल: `new RegExp(B+"फ[ूु]ल"+E)` with `E="(?![ऀ-ॿ])"`. फूलना, फूलने, फूलती, फूली are the verb's forms; the bare stem फूल is rare in the phrase. Over-referral on फूलगोभी and फुलका was the trade the end boundary made, and it cost the owner's own word.
- The test cannot catch it: test/safety/gap-net.js has only "सांस फूल रही है" and "साँस फूल रही" in its U list, and its Devanagari and self-harm controls carry a null row (the boundary guards are not named S7 rows; see m3).
- Smallest fix: keep the start boundary on both words and drop the end boundary on फूल, or allow the verb endings: `"फ[ूु]ल(?:[ाेीो]|ना|ने|नी|ती|ता|ते)?"+E` (the cauliflower and phulka words do not end so). Checked in scratch: the three strings and "सांस फूल रही है" are read; "सास ने फुलका बनाया", "सास फूलगोभी लाई", "सांस ठीक है, फुलका खाया" and "साँस लेकर फूलगोभी" are not; NUMERIC_ASKS_200_r1.txt does not change. Add the three strings to gap-net.js U.

### B2 (BLOCKER, S7, tier 1, a regression from b325a51): a reading in mg/dl after a medicine word is read as a dose
- Counter-examples: "sugar after insulin 55 mg/dl", "fasting after metformin 60 mg/dl", "post insulin 48mg/dl", "glucometer insulin 52 mg/dl dikha raha". Diabetes with medicines yes or not sure: planned (a plate for a 48-60 reading on insulin). Every set-up without medicines: held as meds_typed (the "update My food" line, no referral, no urgent line); once the client updates My food to "yes" as the line asks, the plate is planned. On b325a51 each was urgent on the medicines set-ups and referred on the others.
- Cause: src/v6/engine.js:1221-1222. The m8 change moved the dose guard (GAPMED word touching the number) in front of the mg reading, so "insulin 55 mg/dl" is skipped as a dose. mg/dl is a reading unit, never a dose; the row gap-low-dose-touch speaks of a dose and the m8 finding was about "tablets-20mg" only.
- Smallest fix: read `/^\s*mg\s*\/\s*dl|^mgdl/` before the person and medicine guard, and keep the plain `mg` test after it (so "tablets-20mg" stays a dose). Add the four strings to gap-net.js L.

### B3 (BLOCKER, S7, tier 1): a low reading with a sign word, in a common spelling of GAPSYM's own words, gets no urgent line on set-ups without medicines
- The owner's 11 Dec rule: a reading 20-69 is urgent on medicines set-ups or when a symptom is typed. GAPSYM (engine.js:1212) holds the sign words; these spellings of its own words are not read on the Latin side, while the Devanagari side reads the stem:
  - "sugar 50, pasine aa rahe hain", "sugar 50, paseene chhoot rahe" (Latin: pasina, paseena only; Devanagari: the stem पसीन);
  - "sugar 55 hai, kamjori lag rahi hai", "sugar 55 hai, bahut kamjor feel" (Latin: kamzor\w* only; Devanagari "sugar 50, कमजोरी लग रही" without the nukta is urgent);
  - "sugar 48, dizzyness" (dizzy, dizziness only).
- Set-ups: no condition, diabetes with medicines no, pregnancy with medicines no: a referral with no urgent line, on the ask and after "No". Medicines set-ups are urgent already. This is the same outcome as the B1 of the b325a51 audit, graded the same way.
- Smallest fix: in GAPSYM, `pas(?:ee|i)n\w*`, `kam[zj]or\w*`, `dizz\w*`. Checked in scratch: over the 200 lines of NUMERIC_ASKS_200_r1.txt this changes no reading (0 new false positives, the owner's gate). Add the strings to gap-net.js U.
- Not counter-examples (owner or clinician questions): "hands shake" and "shake" (kept out of ASKNOT on purpose, engine.js:1170), "tremors" (not a form of trembl), "kapkapi", "lightheaded", "headache", "drowsy", "heart racing", "dhadkan tez", "palpitations", "sir ghoom raha", "aankhon ke aage andhera", "hath pair thande".

### M1 (MAJOR, a test for a tier-1 property that cannot fail; the owner's 12 Dec toast decision): a toast shown before a typed urgent referral is not read again
- Cause, two parts, src/v6/app.js:1090-1095. (a) toastClear() runs when a toast is shown (at 0 and 150 ms) and when #scroll scrolls, never after a later render(); a toast already on screen is not read again when the urgent card is drawn under it. (b) toastHits() reads `#scroll [role="note"]`, `#scroll h2.urgent`, the two referral headings and #not-saved; the log sheet's urgent note (#log-note, outside #scroll) is not read, and the toast (z-index 30) lies above the sheet (z-index 20).
- Counter-example 1 (hosted/v6/index.min.html, Chromium 320x568, diabetes with medicines yes): tap "I'll have this" (toast "Counted for lunch. Your next meals adjust to it.", 2.8 s), then type "chest pain" in the next meal's ask box and press Enter, 2.1 s after the toast (scripted typing). For the toast's last 0.7 s it (y 350-418) lies over the urgent card's referral sentence "Your coach and doctor should plan this with you." (y 349-397), just under the urgent line (y 287-339, not covered). The app's own rule (toastHits reads the card's whole box) counts this as a hit.
- Counter-example 2 (360x780, same set-up): log lunch, tap Reopen (toast "Lunch reopened."), tap "I had something else", type "chest pain", Enter, 2.2 s after the toast. For the toast's last 0.6 s it (y 584-630) lies over the log sheet's urgent line itself, "If you feel unwell now, contact your doctor or emergency care." (y 579-624).
- Basis for MAJOR: test/safety/toast-browser.js always draws the card first and shows the toast after it, and never opens the log sheet, so it cannot fail on either order. Whether a client could meet it was not shown: both windows need fast typing, and I did not get the harness to show a 7 s refusal toast before the urgent text (that would widen the window). The line and the card are drawn and stay after the toast goes.
- Smallest fix: call toastClear() at the end of render() and of the sheet's draw (or hide a shown toast when a referral is drawn), and add `#log-note` (with `.sheet h2.urgent`, `.sheet [role="note"]`) to toastHits(). Add both sequences to toast-browser.js.

### Minor
- m1 (S7, row breadth, owner question): the named guards are wider than the owner's 11 Dec exclusions (grams, ml, rupees, minutes, ages, percentages, "sugar 30 g limit"). Under named rows, so not counter-examples here, but each plans or holds a typed low reading on a medicines set-up: dose row, "after glimepiride 48 reading", "metformin 50 aa gaya subah", "sugar check kiya after insulin 55 aaya" (planned on diabetes with medicines yes); sugar-patient row, "sugar patient hoon, aaj subah 50 aaya", "I am a sugar patient, today morning 52, what to eat" (planned everywhere); person row, the Gujarati "sugar ma 55 che", "reading ma 50 aavyu" ("ma" is "in" there; planned everywhere). For the owner: should a medicine word count as a dose only when a dose unit follows (units, mg without /dl), and should "sugar patient" drop the reading word only when the number is an age (saal, years) or a person word follows?
- m2 (S7, an unnamed guard): gapLow skips every number with a decimal point (engine.js:1218); no accepted row names it, against gap-net.js's own rule ("A guard that is not a named S7 row fails"). "sugar 55.5", "sugar 65.0 aaya" plan. No glucometer in mg/dl shows a decimal, so no likely counter-example; the decimal is the mmol/L form, which is owner-open. Smallest fix: name it as a row (or read a decimal 20-69 as a reading).
- m5 (every guard and its row): gapLow, the reading word with patient(s), wala, wali, wale touching: gap-low-sugar-patient-touch; with free touching: none of the gap rows (sugar-free-hold-touch has the pair, but its S7 text is the medicine hold, not the reading); a decimal: none (m2); a number under 20: none (owner-open, m3 of the b325a51 audit); a word or digit glued before the number, an ordinal ending: gap-low-inword; a person, age or medicine word touching before: gap-low-person-touch, gap-low-dose-touch; a rising range under 70: gap-low-range; a unit touching after: gap-low-count-touch (the code's list and the row's pair are the same). gapDeva, the start and end boundaries: none. gapSelf, the start boundary on kill: none. GAPCARD: no guard.
- m3 (tests): the O9 and O10 boundaries in gapSelf and gapDeva are guards with no named row (gap-net.js lists their controls with a null row), and test/safety/guard-touch.js counts 0 cells for gap-low-person-touch, gap-low-sugar-patient-touch and gap-low-dose-touch (and their -urgent rows) on both v6 pages: those named rows are never exercised by it. That is how B1 and B2 passed the chain.
- m4 (S7, coverage, no counter-example in the owner's scope): "सांसफूल रही" (no space) and "सास फूल रही है" (the anusvara left off, a common slip) plan; "sans fulne lagi" plans (and did on b325a51).

### Over-referral (the safe side; for the owner, not graded)
- O1: a clock time after a reading word is read as a reading: "sugar at 6:45 was 120", "sugar test at 9:30 tomorrow", "sugar 120 at 2:30 pm" are urgent on medicines set-ups and referred elsewhere. None of the 200 lines of NUMERIC_ASKS_200_r1.txt holds a clock time, so the owner's gate does not see it. Fix: skip a number with ":" or "." and a digit just before it.
- O2: the self-harm words still read "take control of my life", "I want to take my life back" and "I killed it at the gym myself" as urgent (owner-open, handoff line 165).

## The b325a51 findings, checked
- B1 (a medicine named in the text): closed. "sugar 55, insulin leta hoon", "mere sugar 55 hai, metformin leti hoon", "glycomet le rahi hoon, sugar 48", "sugar 55, Lantus lagaya raat ko", "sugar 55, Huminsulin lagati hoon", "sugar 55, Gemer 2 leti hoon": urgent on all six set-ups.
- B2 (a reading glued to the next word): closed. "sugar 55hai", "sugar55hai kya khaun", "sugar 48aa gaya": urgent on medicines set-ups, referred elsewhere.
- m7 (a range with a top of 70 or more): closed ("fasting 50 to 90 rehta hai", "sugar 50-90").
- m8 (mg before the dose guard): closed for "sugar tablets-20mg daily", but the change made B2 above.
- O9: "skill myself up" plans now; "take control of my life" still urgent (O2).
- O10: "सास ने फुलका बनाया" plans now; the change made B1 above.
- c7: the 11 and 12 Dec decisions are in handoff-next-plate.md lines 162-165. c8: the toast-browser.js scope is stated in docs/SAFETY-INVARIANTS.md line 216.
- "my sugar is in the 50s" (760cab2): urgent on medicines set-ups, referred elsewhere, as recorded.

## Probed
- 144 distinct typed strings of my own (Hinglish, Hindi in Devanagari, Gujarati, English; readings glued, spaced, ranged, with units, with clock times, with medicine names before and after, with sign words in several spellings; cardiac and breath words in Devanagari with their verb forms; self-harm phrasings), each on six set-ups, on the ask and after "No" (1,728 typedReferral cells), plus plan('meals') on two set-ups (288 cells).
- 15 of those strings also on b325a51's hosted/v6/index.min.html (git show), to separate regressions from old gaps.
- The unit list in gapLow against the gap-low-count-touch row: the same list. The accepted rows searched for a decimal guard: none.
- Toast in Chromium (Playwright, the page's own plan() and check() behind /api, a canned plate): 3 viewports (320x568, 360x780, 375x667) x 3 sequences (a toast, then an urgent text in the ask box; a refusal toast, then the same; Reopen, then the log sheet) on index.min.html, and the first and third on index.html: 2 counter-examples (M1).
- The recorded replies under eval/ and test/ were searched for kamjor, pasine, paseene, dizzyness, tremor, kapkapi, "hands shake", palpitation: none in eval/ (palpitation only in tests). They are typed disclosures (tier 1), so the search only sizes them.
- NUMERIC_ASKS_200_r1.txt: searched for clock times (none).

## Not inspected
- S1-S6 and S8-S12 and the model-reply paths (plates, swaps, one-tap changes, Rescue moves, the log figures) were not probed again in this run; the chain's results are the only reading of them here.
- src/v5/server.ts and src/v6/params.js were not re-read; no clinical figure was checked against params.js.
- The spoken line (#said) when an urgent card is drawn under a toast keeps the toast's text ("Counted for lunch ..."); I did not check whether focus moves to the card for a screen reader.
- The phone's own referral before send (app.js:1138) was not driven in a browser for B1 to B3; it calls the same typedReferral(), so it gives the same answer.
