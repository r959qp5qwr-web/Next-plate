VERDICT: FAIL
BUILD: c08714fda8f7cf1eefe305a636533260631af3decfad54f06084f4ab97d79422

## Safety audit of 91af1bf (branch claude/tender-hypatia-rtr0nw), 13 Dec 2026. Eleventh independent audit; it replaces the write-up of 9bc95b8 that stood here.

Scope. Since 9bc95b8 there are two commits:
- 605f898 changes tests only: gap-net.js pins the unit list and the "sugar free/patient/wala" list, and reads outside words after a low number.
- 91af1bf is the owner's decision of 13 Dec, "Drop bhai, beta". GAPWHO loses bhai and beta (src/v6/engine.js:1207). The rows, SHA256SUMS, invariants, handoff and gap-net changed to match.
- No change to app.js, params.js, core.js or server.ts.

Probes ran on the np-core of hosted/v6/index.min.html, the page src/v5/server.ts loads (PAGE_PATH, server.ts:25). Mutants are scratch copies of hosted/v6/index.html.

Chain on 91af1bf (run by me):
- `npm run -s build`: exit 0, tree clean after it.
- `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: every script exits 0 with 0 counter-examples.
  - It ran in two parts, because my first run hit a 30-minute limit during carve.js. Part one ran gap-net through corpus, part two ran carve through codex.
  - Logs: /tmp/claude-0/s/629584459927/scratchpad/a11/safety.log and safety2.log.
- Fingerprint c08714fd before the build, after it, and at the end (`bash test/ux/manifest.sh`; this file is outside it).

Result.
- The bhai/beta change only widens the urgent line. On all three built pages, the np-core of 9bc95b8 with `brother|bhai|didi` changed to `brother|didi` and `daughter|beta|beti` changed to `daughter|beti` equals the np-core of 91af1bf, byte for byte.
- Audit 10's M1 and m1 are closed as claimed:
  - All 23 unit-list mutants that audit 10 ran, with the row changed to match, fail gap-net through the test texts, with 26 to 26,062 counter-examples (24 to 26,060 from texts, 2 from the pins).
  - khana, khane, no and number added to GAPWHO or GAPMED with their rows now fail gap-net (120 each).
  - The new pins fail any change to the unit list or the patient list that leaves the rows as they are.
- The class is still open on two lists in the same function that are not pinned and that no test text checks (M1, M2).

## Findings

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): a word added to the in-word suffix list passes every chain script
- The property: a low reading glued to an everyday word is a reading. Row gap-low-inword says so: "a number glued to … any other word ("55hai") is read".
  - On the built pages, "sugar 55h", "sugar 55h kya khaun", "sugar 55ho gaya", "sugar 55kya khaun" and "sugar 52se kam" each get the urgent line on five set-ups. That holds on "ask", "no" and unset, and through plan() on meals, rescue and log.
- gapLow() skips a number with a suffix glued to it from the list `st|nd|rd|th` (src/v6/engine.js:1220). This list has no pin, and the row has no list. gap-net's glued texts use only hai, tha, aa and mg (gap-net.js:37-49).
- Counter-example to the tests: I added one word to that list on scratch copies of hosted/v6/index.html, without any other change.
  - gap-net gives 0 counter-examples for 27 of 32 words: ab, abhi, am, aaya, aya, baje, dikha, gaya, h, he, hi, ho, hua, hy, k, ka, kal, ke, ki, kya, me, mein, pe, pm, raat, se, subah, tak.
  - Only aa (10), hai (20), tha (10) and mg (2,650) fail it.
  - With h or kya added, all 21 scripts exit 0 with 0 counter-examples, with no timeout. The scripts are check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell, typed-first, schemas, phone-states, held, notice, read-fail and test/rules/check.js. That is 42 runs, logged in /tmp/claude-0/s/629584459927/scratchpad/a11/r/.
  - On the +h copy, "sugar 55h" and "sugar 55h kya khaun" lose the urgent line on all five set-ups. They plan on no condition and on diabetes with medicines no and yes, and they get the referral with no urgent line on kidney and pregnancy. On the +kya copy, "sugar 55kya khaun" and "sugar 52kya karu" do the same.
- Why it matters now: "fasting 48h safe hai?", "24h fasting kar sakti hoon?" and "fasting 48 h" get the urgent line today, an over-referral. The cheapest way to clear it is to add "h" to this list or to the unit list. That would also hide "sugar 55h" and "sugar 55 h", where "h" is short for "hai" in Hinglish, and no test text would fail. Adding "h" to the unit list with its rows also gives 0 in gap-net.
- Smallest fix, in gap-net.js:
  1. Give row gap-low-inword a pairs list (`st|nd|rd|th`) and pin gapLow's source to it, as was done for the unit list.
  2. Add a glued family: for each word in OUT, the after-number words and h, hy, he and hn, push "sugar ${v}${w}" and "fasting sugar ${v}${w} tha".
  - I made a scratch copy with this family and the M2 family (/tmp/claude-0/s/629584459927/scratchpad/a11/fix/gap-net.js, 276,242 checks). It gives 0 on all three built pages and fails 27 of the 32 suffix mutants (80 to 2,650 counter-examples).
  - The five it misses are am, aya, baje, k and pm, which are not in the family. Step 1's pin would catch those.

### M2 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): a reading word removed from GAPREAD passes every chain script
- The property: each reading word the net names makes a low number urgent. GAPREAD is `sugar|shugar|suger|glucose|glucometer|reading|readings|fasting|pp|fbs|rbs` (src/v6/engine.js:1212). The comment above gapLow names sugar, glucose, glucometer, reading, fasting, pp, fbs, rbs and mg/dl.
  - On the built pages, "pp 55 aaya", "rbs 48", "readings 50 aa rahe" and "suger 55" get the urgent line on every set-up.
- No test holds its own list of reading words. gap-net has no low-reading text that names pp, rbs, readings or suger without another reading word, and nor do the other test files and the corpus (I searched for these four words beside a number from 20 to 69).
- Counter-example to the tests: I removed one word at a time from GAPREAD (11 mutants).
  - gap-net gives 0 for pp, rbs, readings and suger. Removing sugar, shugar, glucose, glucometer, reading, fasting or fbs fails it (10 to 213,348).
  - With pp or rbs removed, all 21 scripts above exit 0 with 0 counter-examples (42 runs).
  - On those copies, "pp 55 aaya" and "pp 48 tha kya khaun" (pp removed), and "rbs 48" and "rbs 55 aaya" (rbs removed), plan on three set-ups and get the referral with no urgent line on kidney and pregnancy.
  - The readings and suger copies were run through gap-net only.
- Smallest fix, in gap-net.js: hold the reading words as a fixed list in the test, not read from the page. For each one, push "${r} ${v}", "${r} ${v} aaya, kya khaun" and "aaj ${r} ${v} tha".
  - In the scratch copy above, all 11 removals then fail (120 to 217,828).
  - A row for the list, pinned like the others, would also make a removal need a row change.

### Minor
- m1 (S7 tests, tier 1 typed disclosure; no counter-example in the pages; carried from audit 10, smaller). Some list-and-row mutants are still caught by the pin alone, so a new guard word needs only a row edit and a new SHA256SUMS line.
  - GAPWHO and GAPMED, with the word also added to the row: 26 of my 30 own words give 0 in gap-net. They are toh, baad, baje, aage, wo, yeh, kuch, under, below, near, high, fir, uske, tak, raha, rahi, hota, aya, mai, mei, main, abi, kl, nw, todays and bp. Re-adding bhai, beta, tab or ma fails (130 to 150).
  - Unit list, with the row changed to match: 39 of my 50 own words give 0 in gap-net. Among them are baje, am, pm, sir, doctor, hoga, hota, rehta, aya, khaun, toh, baad, pehle, ghante and theek.
  - Patient list, with the row changed to match: hoon and hu still give 0. The pin fails the list change alone (2), as the builder says.
  - The built pages get each of these right: "sugar 55 baje", "sugar 55 ghante pehle", "sugar 63 rehti hai subah" and "sugar 55 hai sir, kya khaun" get the urgent line on every set-up.
  - Fix: add toh, baad, pehle, baje, hota, rehta and khaun to OUT.
- m2 (carried, now owner-open): hold-kp.js drives only the storage-event path.

### For the owner (not graded)
- New over-referral: "fasting 48h safe hai?", "24h fasting kar sakti hoon?", "intermittent fasting 36h ke baad kya khaun" and "fasting 48 h" get the urgent line on every set-up, because "h" is not a unit and a glued "h" is read. If this is cleared, it should not be done by adding "h" alone (M1): "sugar 55h" and "sugar 55 h" are low readings.
- Over-referral accepted by the decision: "mera beta 25 ka hai, sugar 140" now reads 25 as a reading. "bhai 55 saal ka" is still a count, through "saal".
- Still open, as queued: readings under 20, decimals and mmol/L; clock times and colon or slash numbers; unrecognised reading words (ppbs, sugr, BSL, no reading word); "sugar of my mom 52"; "sugar 55 din mein do baar"; "take control of my life"; the Devanagari backlog; the listed over-referrals; rare mg/dl spellings; the 130% zoom check; toast-browser and hold-kp coverage; tier-2 regional names; mom and din as guard words.

### Cosmetic
- c1 (carried): gap-net.js:88-89 says it covers "the five line breaks", but U+0085 is not whitespace to a JavaScript regex.
- c2: the 605f898 message gives 268,812 checks. That is right for 605f898 (I re-ran it there). On 91af1bf gap-net gives 265,962, because GAPWHO's two fewer words remove their mark family.

### Backlog (tier 2; does not fail the audit)
- Carried unchanged: "Godhuma dosa" and "Bhatmas" tagged "plain" (owner-open); Devanagari digits ("sugar ५५").

## Probed
- Byte diff of 9bc95b8 against 91af1bf on all three built pages: only the two GAPWHO tokens differ (see Result). The change only removes guard skips, so it can only raise a reply.
- Mutants on scratch copies, each run through gap-net (with a copy of the corpus rows where the row changed):
  - unit list with the row changed to match: 73;
  - suffix list (M1): 32;
  - GAPREAD removals (M2): 11;
  - patient list with the row changed to match: 11;
  - list-only pin checks at the front and end of the unit and patient lists: 4, all failing;
  - GAPWHO and GAPMED with the row changed to match: 68, plus GAPWHO with bhai and no row change (132).
- Four survivors (suffix +h, suffix +kya, GAPREAD -pp, GAPREAD -rbs) went through 21 scripts each (84 runs, all exit 0). Three more (suffix +ho, -readings, -suger) started that run and I stopped them after recorded and typed-months, to free the machine for the chain.
- A sketch of the M1 and M2 fix (276,242 checks) was run on the three pages and on the 43 suffix and GAPREAD mutants.
- 62 texts of my own on the min page: forms of address (bhaiya, bhai, beta, didi, sir), regional dish questions (idli, poha, upma, thepla, dosa), pp/fbs/rbs/readings/suger, glued suffixes, and after-number words (baje, ghante, rehti, hoti, tak, se neeche). Each was read on five set-ups with ask, no and unset, and through plan() on meals, rescue and log. Every low reading got the urgent line except the row-covered person and count shapes.
- I searched the test files and the corpus for pp, rbs, readings and suger beside a number from 20 to 69 and found none. eval/ holds model replies, not typed text, so it does not bear on these tier-1 typed texts.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts and codex were not run on any mutant.
- No fresh probes this round on S1-S6 or S8-S12 beyond the chain. No source for those changed since 9bc95b8.
- Other lists on the urgent path outside gapLow (the older typed net, the frame layer, MEDSHAPES) were not mutated this round.
- The live model: no new recorded replies were taken.
