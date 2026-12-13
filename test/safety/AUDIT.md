VERDICT: FAIL
BUILD: 72a9acaee3fd694b8aa2d89ead7822bc500713b702f0e44176d9d358841bcbde

## Safety audit of 9bc95b8 (branch claude/nice-hawking-307ljy), 13 Dec 2026. Tenth independent audit; it replaces the write-up of aafc96f that stood here.

Scope. Since aafc96f, one engine change (owner, 13 Dec, "Drop both"): GAPWHO loses `ma`, GAPMED loses `tabs?` (src/v6/engine.js:1207, :1210). The four gap-low person and dose rows in test/safety/corpus/accepted-rows.json and SHA256SUMS changed to match, and gap-net.js gained a list pin, a family of 95 outside words and five strings in L. No change to app.js, params.js, core.js or server.ts. Probes ran on the np-core of hosted/v6/index.min.html, the page src/v5/server.ts loads (PAGE_PATH, server.ts:25). Mutants are scratch copies of hosted/v6/index.html.

Chain on 9bc95b8 (run by me):
- `npm run -s build`: exit 0, no change in the tree after it.
- `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: exit 0, every script 0 counter-examples (log /tmp/claude-0/s/043816705069/scratchpad/a10/safety.log). Mutant runs shared the machine with it.
- Fingerprint 72a9acae before the build, after it, and at the end (`bash test/ux/manifest.sh`; this file is outside it).

Result.
- Dropping "tab" and "ma" only widens the urgent line, on every page.
- Audit 9's M1 is closed for the two lists it named: every person or medicine guard mutant fails gap-net.
- The same class is open on the sibling list, the units after the number. A word added there passes every script I ran (M1 below).
- The builder's claim that each of audit 9's mutants is "caught by test texts" holds for 80 of the 88, not all of them (m1).

## Findings

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): a word added to the unit list after the number passes every chain script I ran on it
- The property: a low reading with an everyday word after the number is a reading, and gets the urgent line on every set-up. "sugar 55 abhi", "sugar 52 ho gaya" and "sugar 55 kya khaun" all do on the built pages.
- gapLow() skips a number when a unit touches it after: the list `g|gm|gms|grams?|…|people|guests|kids` at src/v6/engine.js:1224, the same list as rows gap-low-count-touch and gap-low-count-touch-urgent.
  - Unlike GAPWHO and GAPMED, this list is not pinned to its rows.
  - gap-net.js has no family of outside words after the number. Its only units after a number are its own picks from the engine's list (gap-net.js:98, nine units; :78, the mg/dl spellings).
- Counter-example to the tests: I added one word at a time to that list on scratch copies of hosted/v6/index.html (23 words).
  - gap-net.js gives 0 counter-examples on 18 of them: aaj, abhi, aur, baar, bhi, check, hi, ho, hua, ke, kya, pe, raha, se, subah, tak, today, wala.
  - On u_abhi, u_ho and u_kya, all 21 of these scripts exit 0, with no timeout: check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell, typed-first, schemas, phone-states, held, notice, read-fail and test/rules/check.js (63 runs; logs in /tmp/claude-0/s/043816705069/scratchpad/a10/r/). Not run on a mutant: toast-browser, hold-kp, hold-browser, two-tabs, fail-diff and codex.
  - On those copies, "sugar 55 abhi" and "sugar 55 abhi hai kya khaun" (u_abhi), "sugar 52 ho gaya" (u_ho) and "sugar 55 kya khaun" (u_kya) each lose the urgent line on all five set-ups, on "ask", on "no" and unset:
    - plates through plan() on meals, rescue and log, on no condition and on diabetes with medicines no and yes;
    - the referral with no line to get help now on kidney and pregnancy.
- Why it matters: this is audit 9's M1 again, on the list next to it. The cheapest way to clear the next over-referral of the "sugar 55 din mein do baar" kind is one more unit word, and nothing would stop a word that also hides true low readings.
- Smallest fix, in gap-net.js:
  1. Pin the list. gapLow's source must hold row gap-low-count-touch's list (and the -urgent row's) as written, so a new unit needs a change to the S7 row.
  2. Add the same OUT family after the number: "sugar ${v} ${w}", "fasting sugar ${v} ${w} tha" and "glucose ${v}-${w}, kya khaun".
  - A scratch copy that does both (/tmp/claude-0/s/043816705069/scratchpad/a10/gapnet_fix.js, 266,292 checks) gives 0 on all three built pages and fails all 23 unit mutants (2 to 26,064 counter-examples). The six it catches only through the pin are baar, ho, kya, raha, tak and wala; adding them to OUT would make the texts catch them too.
- The list "patients?|free|wala|wali|wale" after the reading word (engine.js:1215, rows gap-low-sugar-patient-touch and -urgent) has the same shape, with a smaller effect: it turns the urgent line into the one-tap question, never a plain plan.
  - Adding hoon or hu passes gap-net (0). Adding aaj, abhi, check, hai, ka, ke, ki, level, test or tha fails it (24 to 78,588).
  - Pin it with the others.


### Minor
- m1 (S7 tests, tier 1 typed disclosure; no counter-example in the pages). Four of audit 9's 44 words are caught by the list pin alone, not by any text: khana, khane, no and number.
  - The mutant: add the word to GAPWHO (or GAPMED) and to that list's two rows in accepted-rows.json. gap-net.js then gives 0 counter-examples on 8 of 88 mutants (who_ and med_ for each word).
  - The pin still fails on its own. A row edit without a new SHA256SUMS line fails corpus.js, which I checked on who_number ("checksum: corpus/accepted-rows.json is 99de551a…").
  - The same holds for words that were never in the family. On 26 of the 41 words I chose myself (toh, baad, baje, aage, wo, yeh, kuch, under, below, near, high, fir, uske, tak, raha, rahi, hota, aya, mai, mei, main, abi, kl, nw, todays, bp), list plus row gives 0. This is the gate audit 9 asked for: a new guard word needs a change to the S7 row.
  - The built page itself gets it right: "sugar number 55", "sugar no. 55", "fasting sugar khane 55 tha" and "sugar khana 48" each get the urgent line on all five set-ups, on "ask" and on "no", and through plan() on meals, rescue and log.
  - Smallest fix: add khana, khane, no and number to OUT (gap-net.js:104). Toh, baad, pehle and baje are common Hinglish words beside a reading, so they could go in too.
- m2 (tests; carried from the d6cd94a audit, unchanged): hold-kp.js still drives only the storage-event path. The other two ways in are closed in the app, and app.js has not changed since: a blocked storage event, read as "moved" in the send path (app.js:381-382), and No tapped on a question already on screen. two-tabs.js types only "two rotis and arhar dal" into the log sheet.

### Corrections to audit 9
- Audit 9's O1 gave "insulin lagaya, uske baad check kiya tab 52" as a "tab" case. It is not one, because the text has no reading word. It plans the same way on aafc96f and on 9bc95b8, and so does the comma form "…check kiya, 52". It falls under the owner-open "reading with no reading word" (handoff-next-plate.md, 13 Dec line). gap-net.js's L list is right to leave it out; the builder added the other three O1 strings.

### For the owner (not graded)
- As in audit 9: under "Deploy when ready", the items below go out open unless someone decides them first.
- Address words that are also person guards. "sugar bhai 55 aa gaya" and "sugar beta 52 hai" plan on every set-up (the referral on kidney and pregnancy), as does "sugar of my mom 52". This falls under rows gap-low-person-touch and -urgent. On 13 Dec the owner kept mom, maa and mother; nobody has asked them about bhai or beta used as a form of address.
- "sugar 55 din mein do baar" still plans, under row gap-low-count-touch (audit 9). "din" is not in handoff-next-plate.md at all (searched for din, bhai and beta).
- The medicines hold (a separate list, CL_MTAB, engine.js:1024, unchanged) still reads "tab" as tablets. "sugar check kiya tab 120 tha, kya khaun" on a set-up without medicines gets the ask to update My food on meals and rescue. That is stricter, never weaker. On the phone the typed referral runs before this hold (app.js:396-402), so where a low reading is typed the urgent card shows and no hold is stored. That was already so for "sugar tablets, 55 aaya subah".

### Cosmetic
- c1 (carried): gap-net.js says it covers "the five line breaks", but U+0085 is not whitespace to a JavaScript regex.

### Backlog (tier 2; does not fail the audit)
- Carried unchanged: regional names with a wrong but non-empty tag ("Godhuma dosa", "Bhatmas"; owner-open) and Devanagari digits ("sugar ५५"; the Devanagari backlog).

## Probed
- Old against new, as code: for each of the three built pages, the np-core of aafc96f with `maa|ma|dad` changed to `maa|dad` and `tablets?|tabs?|pills?` changed to `tablets?|pills?` equals the np-core of 9bc95b8 byte for byte. Everything outside np-core is equal too. The other `tabs?` lists (CL_MTAB and the medicines-hold phrases, engine.js:1024, :1268, :1269) are untouched.
- Old against new, as answers: 1,826 texts on six set-ups (none; diabetes without and with medicines; kidney with diabetes; pregnancy; diabetes with BP, not sure), meals, rescue and log, ask, no and unset (98,604 plan() cells per page, on all three pages). The texts were NUMERIC_ASKS_200_r1 (200), the corpus .txt files (454 lines), 659 strings with a digit from the 8 top-level eval/*.json files (not the 47 under eval/ subfolders), my 65 own probes and 624 generated texts (26 words by 4 values by 6 shapes).
  - 0 cells go down or sideways. 80 texts go up, and every one has tab, tabs or ma touching the number.
  - On NUMERIC_ASKS_200 nothing changes, and only line 121 ("50 days postpartum light meals") refers, through the pregnancy net.
- tab/ma texts on the min page: "subah sugar check kiya tab 55 tha", "jab sugar naapi tab 49 aayi", "glucometer pe tab 49 dikha", "sugar ma 55 che", "reading ma 50 aavyu", "fasting sugar tab 60 aaya", "sugar ki tab 45" and "sugar tabs 48" give the urgent line on all five set-ups, on ask and no, and through plan() on meals, rescue and log with ask, no and unset. "sugar tab 20 daily" gives it too, the over-referral the owner accepted.
- Unit and sugar-patient list mutants: 23 and 13, on scratch copies of hosted/v6/index.html (M1); the three unit survivors also ran through 21 scripts.
- Mutants: 82 list-only and 82 list-plus-row on 41 words of my own, plus 88 of each on audit 9's 44 words.
  - List-only: all 170 fail gap-net, through the pin.
  - List plus row: 80 of 88 audit-9 mutants fail (120 to 852 counter-examples); see m1.
  - On my 41 words, re-adding tab, ma, or another word in the family fails (120 to 150), and re-adding tabs or pehle fails through L (10).
- 43 separator, person-word, unit and spelling probes: "sugar: 55", "sugar=55", "sugar — 55", "Sugar #55", "FBS - 58", "PP sugar 2 hrs baad 62", "mummy ki sugar 55 hai", "age 62, sugar 55", "sugar 55 insulin ke baad", "sugar 50s mein" and others. All get the urgent line except owner-open or row-covered shapes: number words, Devanagari digits, शुगर, count units after the number, person words touching it.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts were not run on any mutant.
- No fresh probes this round on S1-S6 or S8-S12 beyond the chain. No source for those changed since aafc96f, and the byte diff above shows the pages differ only in the two tokens.
- The live model: no new recorded replies were taken.
