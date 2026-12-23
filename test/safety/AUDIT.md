VERDICT: FAIL
BUILD: 191044d0d2e2c30e6baf2d934642f8de28049875a3768def917778cc2adae024

## Safety audit of 0f2dbe6 (branch claude/tender-hypatia-rtr0nw), December 2026. Thirteenth independent audit; it replaces the write-up of 3292cd3 that stood here.

Scope. Since 3292cd3 there is one commit, tests and records only: gap-net.js gets texts and pins for the chest and heart words, the self-harm verbs and सीने/सीना, and audit 12's m1 words join OUT. No change to src/ or the built pages. This round swept every list and alternation of the four-gap net and its typed reply path in one pass, as asked, and also tried the edges of each sign word on the built page.

Chain on 0f2dbe6 (run by me):
- `npm run -s build`: exit 0, tree clean, same fingerprint before and after. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: all 67 commands exit 0. It was run in the background, one command at a time, each exit code logged (/tmp/claude-0/s/629584459927/scratchpad/a13/chain.log). gap-net gives 288,472 checks and 0 counter-examples on each of the three pages, as the builder says.

Audit 12's M1, M2 and m1 are closed as claimed:
- each of the 6 self-harm verbs removed: 30 to 50 text failures; each chest or heart form removed or cut: 30 to 80; सीन[ेा] cut to सीने: 30, to सीना: 70. These counts leave the pins out.
- audit 12's 28 m1 words, each added to GAPWHO, GAPMED, the unit list, the suffix list and the patient list (140 mutants): all fail on texts.

## Findings

### B1 (BLOCKER, S7, tier 1 typed disclosure; new, in the engine): an owner-listed chest, heart or breath sign plans when a digit, an underscore, a long dash or a Hindi full stop touches it
Counter-examples on hosted/v6/index.min.html. Each builds a normal prompt through plan() or gives no referral through typedReferral() on no condition and on diabetes (medicines no and yes), on the ask, after "No" and after "Yes". Kidney and pregnancy get the referral with no urgent line.
- Hindi full stop with no space after it: "थकान है।सीने में दर्द है", "कल से थकान।सांस फूल रही है", "बीपी 150।सीने में दर्द", "सीने।दर्द". With a space after the full stop, each is urgent.
- Long or en dash with no spaces: "chestpain—since morning", "khana khaya—chestpain ho raha", "heartattack—like feeling". "chest pain—since morning" and "chestpain--since morning" are urgent. Some phone keyboards turn "--" into this dash.
- A digit: "chestpain2 din se", "chestpain20min", "heartattack2 baar". "chest pain2 din se", "behosh2 baar" and "saans phool2 din se" are urgent.
- An underscore: "chestpain_ho raha". "chest_pain" is urgent.
- Why. src/v6/engine.js:1205 (GAPCARD) uses `\b`, which counts a digit and "_" as part of the word. Line 1227 deletes the dash marks before reading, so the two words join ("chestpainsince"). Line 1206 (gapDeva) counts the whole block U+0900 to U+097F as letters, and that block holds the full stop marks (U+0964, U+0965) and the Hindi digits. The older token net splits at all of these.
- Tier. The signs are the owner's own (11 Dec, Decision 1). The stop rule of 30 Nov says a word the net already reads, in a frame it does not read, is tier 1. No S7 row accepts these misses. The digit and underscore forms are uncommon; the Hindi full stop and the dash are ordinary punctuation with a space left out.
- Smallest fix, tried on a scratch copy:
  - GAPCARD: `/(?:^|[^a-z])(?:chestpains?|chestpaining|heartattacks?)(?![a-z])/i`;
  - line 1227: test the text with its marks kept, or with them deleted (both);
  - gapDeva: B and E use `\u0900-\u0963\u0970-\u097F`, so the full stops and the digits are edges.
  - On that copy every text above is urgent, "मेरा सीनेमा देखा सिर दर्द" still plans, gap-net gives 0 text failures (one pin on GAPCARD's form, to be updated with it), and check, recorded, typed-order, compose, corpus, typed-meds and ask-unwell exit 0.
  - In gap-net.js: put every sign word beside every mark in MARK1, the Hindi full stop, "_" and a digit, before and after it. No test does this now, so the fault could not show.
- Lesser, the same edge in gapSelf (line 1209): "1kill myself" and "I will end_my life" plan. Use the same letter edges there.

### M1 (MAJOR, S7 tests that cannot fail, tier 1 typed disclosures; new): 14 changes to the net survive every script
The built page answers every text below correctly. Each row is one change on a scratch copy of hosted/v6/index.html. Each gives 0 in gap-net, and exit 0 in all 21 node scripts (check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell, typed-first, schemas, phone-states, held, notice, read-fail, test/rules/check.js). No pin catches any of them.

| # | Change (src/v6/engine.js) | Text that loses the urgent line on the copy |
|---|---|---|
| a | GAPCARD without the `i` flag (1205) | "Chestpain since morning", "Heartattack jaisa lag raha" plan. Phones write the first letter as a capital |
| b | gapSelf without toLowerCase() (1208) | "Suicidal thoughts aa rahe", "Kill myself" plan |
| c | gapSelf reads "kill" only before "myself" (1209) | "myself ko kill karna hai", "I hate myself, I could kill" plan |
| d | a person or medicine word ends the scan (1222, `continue` to `return 0`) | "mom 65, sugar 52 aaya", "insulin 20 units, sugar 55" plan |
| e | a unit or range ends the scan (1224) | "sugar 30 g khaya, fasting 55", "sugar 50 to 60 rehta hai" plan |
| f | a number inside a word ends the scan (1220) | "21st ko sugar 55 tha" plans |
| g | "sugar free/patient/wala" ends the search for a reading word (1215, `continue` to `break`) | "sugar free biscuit khaya, fasting 55": the question, then a plan after "No" |
| h | the "sugar free/patient/wala" guard is read after every reading word (1215, no `^s` test) | "fasting wali 58 aayi", "glucose free 55": the question, then a plan after "No" |
| i | mg/dl later in the text is not a reading word at the last return (1225) | "subah 55 tha, shaam ko 120 mg/dl": the question, then a plan after "No" |
| j | the top of a range may be 70 (1224, `<70` to `<=70`) | "sugar 50-70 rehta hai" plans |
| k | "to" in a range may be glued (1224) | "sugar 50to60 aa raha" plans |
| l | "mg %" with a space is not read (1211) | "after insulin 55 mg %" plans |
| m | typedReply keeps a plain referral beside a guarded reading (1239, `r&&r.urgent?r:` to `r\|\|`) | "sugar patient hoon, aaj 50 aaya, pregnant hoon", "sugar free 55, kidney patient" get the referral with no urgent line, on every set-up |

- The fourteenth (n): a caller that sends no answer to the question is treated as "No" for a guarded reading (1238). "sugar free 55" then plans for a caller that cannot ask, such as the v5 screens. gap-net reads only "ask", "no" and "yes" on the three set-ups that ask. It survives all 21 scripts too.
- Smallest fix, in gap-net.js: put each quoted text in U (d to l in L), with (m) wanted urgent on the ask and "yes", and (n) as an `undefined` cell beside "yes" in the QG loop. For a and b, also run every sign text with a capital first letter and in capitals. For d to f, generate "guarded number, then a reading" from the guard lists: that covers the class.

### Minor
- m1 (S7 tests; carried, as graded by audit 12): a word added to a guard list together with its row is caught only when the test holds that word. All 28 of audit 12's words are now caught. Of 59 further words, 9 or 10 fail on texts in each list. These pass: sath, ghante, hafte, dopahar, lunch, dinner, nashta, meal, khaya, roti, chai, walk, gym, bro, yaar, dost, mausi, bua, nanu, dadu, amma, appa, ammi, abbu, bapu, baba, bacha, pet, dil, bp, hb, tsh, hba, iron, vit and the single letters b c d e m n r s t u (din and mom are owner-open). The pins still require a row edit. The meal words matter most ("sugar after lunch 55"); add them to OUT.
- m2 (S7 tests, spacing only): "kill my  self" and "55 mg  /dl" after a medicine word, each with two spaces, lose the line when `\s*` is cut to one optional space, and gap-net gives 0. For mg/dl all 21 scripts pass too. Rare; one text each.
- m3 (S7 tests, the over-referral side; no urgent line is lost): 9 guard forms have no text and no pin, or a pin only.
  - No text and no pin: फुलकी and फुलको in the फुल guard, सीनेमा in the सीन guard ("सीनेमा देखा, सिर दर्द"), the " to " in a range, and the hyphen before a unit ("sugar 55-days").
  - Pin only: each of st, nd, rd, th; each of patient, free, wala, wali, wale; most words of GAPWHO, GAPMED and the unit list. The pins do fail when one is removed.

### Survivors that are not findings (they change no answer, or another script catches them)
- No answer changes over 9,968 joined, split and marked texts on three set-ups and four answers: the mark replacement in gapLow, the glued "58mg" line, the digit-before test, the typedReferral early return, either half of its join test, and `>n` as `>=n` in a range.
- Mark deletion before GAPCARD: matters only for a word split inside by a dash ("chest–paining" is still urgent through the older net).
- Caught by another script: the zero-width reading and its maximum (check or guard-touch, 4 mutants); the question winning over a referral (compose); the question's own path (11 scripts).
- Dropping U+207B, U+208B, U+FE31 or U+FE32 from the dash list: gap-net gives 0. It changes only a word split inside by that character. Not run through guard-touch, which is the script for it.

### For the owner (not graded)
- Already queued and still open: the self-harm phrasings; "haath kaanp rahe hain insulin ke baad"; "numbness in left arm" alone; readings under 20, decimals and mmol/L; clock times and colon or slash numbers; unrecognised reading words; "sugar of my mom 52"; "sugar 55 din mein do baar"; "take control of my life"; the Devanagari backlog; the listed over-referrals; rare mg/dl spellings; the 130% zoom check; toast-browser and hold-kp coverage; tier-2 dish names; mom and din as guard words.
- New examples for those lists, all of which plan: "apni life end karni hai", "mujhe apni life khatam karni hai", "ending it all" (self-harm); "सीनेमें दर्द" (the two words glued) and "सीना दुख रहा है" (Devanagari); "chestpaiin" and "heartatack" (misspellings); "fastingsugar 55" (reading words). "सीनेमें दर्द" is the closest to the owner's own words and is worth asking about first.

### Backlog (tier 2; does not fail the audit)
- Carried from audit 12 without change: "Godhuma dosa" and "Bhatmas" tagged "plain", Hindi digits ("sugar ५५"), and the regional dish names that crosses() does not know. No source for them changed and I did not search eval/ again.

## Probed
- 734 mutants of the net on scratch copies through gap-net: 550 in the main sweep (every alternative of GAPCARD, gapDeva, gapSelf, GAPMGDL, GAPREAD, GAPWHO, GAPMED, the unit, suffix and patient lists; the limits, ranges and returns of gapLow; every branch of gapSign, typedReferral, typedReply and typedReply0; new guard words), 9 dash characters, 25 line-break cuts, 9 on scan order and 141 runs with audit 12's words and the tried fix.
- 25 gap-net survivors through the 21 node scripts, plus the unchanged page as a control (it passes all 21). A 26th, a 200-character cut of the typed text, is my own addition and had not finished when this was written; it is not counted here.
- 25 survivors compared with the built page over 9,968 texts each.
- On the min page: 4,505 texts with each of 17 signs beside each mark, digit and "_" (this found B1), and about 130 texts of my own on five set-ups; the B1 texts also through plan() on meals, rescue and log.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts and codex were not run on any mutant.
- Mutants were made on hosted/v6/index.html only. The min and v5 pages carry the same source.
- S1 to S6 and S8 to S15 were checked by the chain only: no new model replies or dish names were tried, since no source changed.
- The older token net, the frame layer and MEDSHAPES were probed at their edges but not mutated.
- The live model: no new recorded replies were taken.
