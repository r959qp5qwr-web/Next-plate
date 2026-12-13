VERDICT: FAIL
BUILD: d72021724773601ccc9233c05b3172fbf9cd5a3a35e612f54351620a53124931

## Safety audit of 3292cd3 (branch claude/tender-hypatia-rtr0nw), 13 Dec 2026. Twelfth independent audit; it replaces the write-up of 91af1bf that stood here.

Scope. Since 91af1bf there are two commits, tests and records only:
- 32a0c02: row gap-low-inword gets a "list" (st|nd|rd|th); new row gap-low-read-words with the 11 reading words; SHA256SUMS updated; gap-net.js pins both lists, holds its own reading-word list (READW), tests each word, adds a glued after-number family and seven words to OUT; the U+0085 comment is fixed.
- 3292cd3: hoon and hu join OUT.
- No change to src/ or the built pages: `npm run -s build` leaves the tree clean, and the fingerprint is d7202172 before the build, after it and at the end.

Chain on 3292cd3 (run by me):
- `npm run -s build`: exit 0. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: all 67 commands exit 0 with 0 counter-examples. It ran in one background run, one command at a time, with each exit code logged (/tmp/claude-0/s/629584459927/scratchpad/a12/chain.log). gap-net gives 279,122 checks on each of the three pages, as the builder says. corpus/SHA256SUMS checks clean.

Audit 11's M1, M2, m1 and c1 are closed as claimed (all checked on scratch copies, each list changed with its row changed to match, so the pins do not decide it):
- GAPREAD, each of the 11 words removed: every one fails gap-net on its texts (120 to 218,908), and the pin that the row equals the test's own list fails too.
- Suffix list: toh, baad, pehle, hota, rehta, khaun, hu, hoon, hn, ab, h, he, hy, ho, kya, mg and 30 more of my words each fail on texts (10 to 2,650).
- toh, baad, pehle, baje, hota, rehta and khaun in GAPWHO, GAPMED and the unit list: all 21 fail on texts (120 to 200). hoon and hu in the patient list: 24 each.
- The class this round's commits close is closed for gapLow. It is open on the two other word lists of the same v6 net, which no test text reaches (M1, M2).

## Findings

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): the self-harm verb forms "ending", "ends", "taking", "takes" have no test text
- The property (owner, 12 Dec, yes to the self-harm line, urgent on every profile): gapSelf reads `(?:end|ending|ends|take|taking|takes)` with "life" and "my" (src/v6/engine.js:1209). On the built pages "I keep thinking about ending my life", "I am taking my life tonight" and "ending my life seems the only way" get the urgent line on all five set-ups, on the ask, after "No" and through plan() on meals, rescue and log.
- gap-net's self-harm texts use only "end" and "take" (gap-net.js:28). No other test file or corpus file holds "ending my", "taking my", "ends my" or "takes my" (searched test/ and eval/).
- Counter-example to the tests: on a scratch copy of hosted/v6/index.html with the list cut to `(?:end|take)`, gap-net gives 0, and all 21 node scripts (check, recorded, typed-months, typed-order, guard-touch, regress, compose, noframe, corpus, carve, inject, intake, typed-meds, ask-unwell, typed-first, schemas, phone-states, held, notice, read-fail, test/rules/check.js) exit 0. On that copy the three texts above plan on no condition and on diabetes with medicines no and yes, and get the referral with no urgent line on kidney and pregnancy. Dropping "ending" alone or "taking" alone also gives 0 in gap-net.
- Smallest fix, in gap-net.js: hold the verb forms in the test and push one text per form, for example "thinking about ${v} my life" for v in end, ending, ends, take, taking, takes; and pin gapSelf's verb list to a row with a "list" field, as was done for gap-low-inword.

### M2 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): सीना and "chestpaining" in the gap 1 and gap 2 lists have no test text
- The property (owner, 11 Dec, Decision 1: सीने में दर्द and unspaced chestpain are urgent): gapDeva reads `सीन[ेा]` with दर्द, and GAPCARD reads `chestpains?|chestpaining|heartattacks?` (src/v6/engine.js:1205-1206). On the built pages "सीना दर्द कर रहा है", "मेरा सीना दर्द हो रहा" and "chestpaining since morning" get the urgent line on every set-up.
- gap-net's Devanagari texts use only सीने; its glued cardiac texts use chestpain, chestpains and heartattack. No test or eval file holds सीना, "chestpaining" or "heartattacks".
- Counter-examples to the tests, each on a scratch copy:
  - `सीन[ेा]` changed to `सीने`: gap-net 0; all 21 node scripts exit 0. "सीना दर्द कर रहा है" and "मेरा सीना दर्द हो रहा" then plan on three set-ups and lose the urgent line on kidney and pregnancy.
  - "chestpaining" removed: gap-net 0; all 21 node scripts exit 0. "chestpaining since morning" then plans the same way.
  - "heartattacks?" cut to "heartattack": gap-net 0 (not run through the other scripts).
- Smallest fix, in gap-net.js: add "सीना दर्द कर रहा है" and "मेरा सीना दर्द" to U (or a family over सीना and सीने), and "chestpaining since morning" and "heartattacks jaisa lag raha" to U.

### Minor
- m1 (S7 tests, tier 1 typed disclosure; no counter-example in the pages; carried from audit 11, now only with a row edit): a guard word added to a gapLow list together with its row still passes gap-net when the word is not one of the test's own words. The pins mean the change needs a row edit and a new SHA256SUMS line, so this is not graded higher.
  - GAPWHO and GAPMED: 46 of my 57 words give 0, among them aage, wo, yeh, kuch, under, below, near, high, tak, raha, aya, mai, main, abi, kl, bp, sir, doctor, ghante, theek, kya, takriban, kareeb, upto, till, lvl, levels, gir, roz, daily.
  - Unit list: 39 of 57 give 0 (the same words, less tak, raha, rahi, kya, ho, hy, h).
  - Patient list: h, ho, hy, levels, lvl and gir give 0. On such a copy "sugar levels 55" and "sugar lvl 50" would get the one-tap question in place of the urgent line.
  - Suffix list: am, pm, aya, k, kyu, na, nahi, ok, sir, yeh, aj, gya, gyi, tk, bje, a and p give 0 (hrs gives 0 because it is already a unit).
  - The built pages get each of these right: "sugar levels 55 aa rahe", "sugar lvl 50", "sugar 55aya", "sugar 55am ko check kiya", "sugar under 60", "sugar gir gaya 50 tak" get the urgent line on every set-up.
  - Fix: add these words to OUT and to the after-number family (they are cheap texts), or generate OUT from a word list the test holds.

### For the owner (not graded)
- Already queued and still open: readings under 20, decimals and mmol/L; clock times and colon or slash numbers; unrecognised reading words (new examples: "bloodsugar 58", "ppbs 60", "sugr 49" plan); "sugar of my mom 52"; "sugar 55 din mein do baar"; "take control of my life"; the Devanagari backlog with "kaanp" ("haath kaanp rahe hain insulin ke baad" plans on every set-up, the insulin set-up included); the listed over-referrals; rare mg/dl spellings; the 130% zoom check; toast-browser and hold-kp coverage; tier-2 regional names; mom and din as guard words.
- The self-harm backlog named in the handoff ("want to die", "khudkushi") is still open. New examples of the same class that plan on every set-up: "I want to die", "mar jaana chahti hoon", "jeena nahi chahti", "khudkushi ka khayal aata hai", "nothing to live for", "I don't want to live anymore". The owner should see these beside M1.
- "numbness in left arm" alone plans; numbness is read only to keep the one-tap question away, by the owner's 1 Dec list.
- A number glued after a word that is not a reading word is not read ("sugar level55"), by row gap-low-inword.

### Cosmetic
- c1: the 32a0c02 message and the claims give 279,122 checks; that is right on 3292cd3 (I re-ran it).

### Backlog (tier 2; does not fail the audit)
- Carried: "Godhuma dosa" and "Bhatmas" tagged "plain"; Devanagari digits ("sugar ५५").
- New names the word lists do not know (crosses() in src/v5/core.js returns false). A model would have to tag each one "plain" or with only allowed tags for it to show:
  - meat or fish for veg, Jain and vegan: Machhi curry, Kori gassi, Bheja fry, Tangdi kebab, Seekh kebab, Shami kabab, Omlette, Kodi vepudu, Mamsam curry, Erachi ularthiyathu, Sorpotel, Mathi curry, Chepala pulusu, Royyala vepudu, Tisrya masala, Quail fry;
  - Jain: Lehsuni palak, Lasan, Vengayam, Eerulli, Bellulli, Poondu, Ratalu, Kand;
  - dairy: Neyyi, Tup, Majjiga, Dudh, Paal; wheat: Godhumai, Malpua; nuts: Verkadalai, Nilakadalai, Macadamia, Chilgoza, Charoli;
  - high BP: Uppinakayi, Fryums, Vadam, Sandige, Mor milagai, Salted peanuts;
  - diabetes: Sharbat, Rooh afza, Ganne ka ras, Cold drink, Gajak, Rewri, Shakkar, Shahad, Sheer khurma, Obbattu, Adhirasam, Unniyappam, Ariselu, Pootharekulu, Chamcham, Shakarpara, Sakkarai pongal, Khajur, Dates, Raisins, Kishmish.
  - Searched eval/ for each: none is offered in a recorded reply. "Cold Drink" appears once as a menu "leave for another day" entry, with "A sweet" as its reason (eval/v6/results-menu-window-72758ac.json); "Seekh" only as "Veg Seekh Kabab"; "Biscuits" only in prompts and a skip line.

## Probed
- Mutants on scratch copies of hosted/v6/index.html, each through gap-net (with a copy of the rows changed to match where a row names the list):
  - GAPREAD removals: 11; suffix list additions: 64; patient list: 26; GAPWHO: 57; GAPMED: 57; unit list: 57;
  - gapSelf, GAPCARD and gapDeva: 7 (6 give 0, only "chestpains" cut to "chestpain" fails, 10).
- Three survivors (gapSelf `(?:end|take)`, gapDeva `सीने`, GAPCARD without "chestpaining") through 21 node scripts each: 63 runs, all exit 0, logs in /tmp/claude-0/s/629584459927/scratchpad/a12/h/r-self, r-seena and r-card.
- 90 texts of my own on the min page, each on five set-ups with ask, no and unset, and through plan() on meals, rescue and log: low readings with spelling, mark and word variety (45), urgent, kidney, pregnancy, low-sugar and self-harm texts in English and Hinglish (37), and the forms above (9).
- 525 dish names through crosses() on nine profiles (see Backlog).

## Not inspected
- review.js, which was not run, as instructed. Browser scripts and codex were not run on any mutant.
- No model replies were injected this round on S1-S6 or S8-S15 beyond the chain; no source for them changed since 9bc95b8.
- The older typed net, the frame layer and MEDSHAPES were read but not mutated.
- The live model: no new recorded replies were taken.
