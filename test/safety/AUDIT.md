VERDICT: FAIL
BUILD: b25acb5a3301fbaa21bdbc17684743af6593e2d5d448c07a15391e108493a8e3

## Safety audit of d623f61 (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-third independent audit; it replaces the write-up of eb6ca6a that stood here.

Scope. Since eb6ca6a the only source file changed is src/v6/engine.js, and only the typed net: a second reading of 12 Hindi words with two meanings (GAPTWO, gapTwo(), gapSecond()), a time unit with "bhar" after it (GAPBHAR), 16 more Hindi medicine spellings, and two joins ("गैल्वस मेट", "नोवो रैपिड").

Chain on d623f61:
- The builder's run, four at a time: 67 of 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/r29/chain.log).
- My own `npm run -s safety`: all 67 commands, exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a23/chain.log). gap-net gives 1,209,819 checks and 0 counter-examples on each of the three pages. It does not hold the texts of B1 and B2.
- `npm run -s build` in a clean copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules` in the same copy: exit 0. `npm run -s words` here: exit 0, before and after this file was written.

## Audit 22's findings, by its texts and as a class
- B1 ("फेंट" as whisk hides a faint): closed, by its texts and as a class. 25 follow-on words of the builder and 11 of mine get the question or the line on every set-up. "Yes" and a caller that cannot ask give the line.
- B2 (a low reading before a Hindi time or count word): closed for all its texts. As a class it is not closed: the same words in their other usual spelling are still plain plans (B1 below), and so is the hyphen form of "भर" (B2 below).
- m1 ("मई" as "mai"): closed. m2 (medicine spellings): closed, all 15 are held off the insulin set-up on Plate and Rescue.
- m3 (record): not yet true, because of B1 and B2 below. m4 (test of the joins): closed. Three copies with one rule taken out each (the second reading, "bhar", "मई") all fail gap-net.

## Findings

### B1 (BLOCKER, S7, tier 1): "घण्टों", "घन्टों" and "महिनों" still hide a low reading
- "शुगर 55 घण्टों से आ रही है" (55 for hours now), "रात को शुगर 55 घण्टों तक रही, अब क्या खाऊं" (at night it stayed at 55 for hours), "शुगर 55 महिनों से आ रही है", "शुगर 58 महिनों से रहती है", "फास्टिंग 62 महिनों से आ रही है" and "शुगर 48 महिनों" are plain plans.
- The same sentences with "घंटों" and "महीनों" get the question. "sugar 55 ghanton se" and "sugar 55 mahinon se" are urgent on every page. "घण्टों" is a standard spelling of the word, and "महिनों" is a common one.
- Set-ups: no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log; on the ask, after "no", after "yes" and for a caller that cannot ask; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- An older page caught it: 94be3f9 gives the urgent line to every one of them. It was lost on 13fcfd4. Audit 22 did not see it.
- Cause: src/v6/engine.js, devaWord() reads a close spelling by its key (devaKey(), for words of five letters or more), so "घण्टों" is "hours" and "महिनों" is "mahine", both units in gapLow() (1351). gapTwo() (1373) looks for the 12 words letter by letter only (GAPTWO, 1372), so the second reading never sees them.
- Rules: S7, "where that one is urgent, the Hindi one asks the one-tap question at least", with "घंटे", "हफ्ते" and "महीनों" named as words that ask; owner, 2 Dec, "Urgent signs ask, never plain plan"; owner, 12 Dec, "Always urgent". It is not a spelling that no list holds (16 Nov): the list holds it, by its key, and that is what takes the reading away.
- Smallest fix: in GAPTWOW and gapTwo(), store and look up each word by devaKey(). Tried: all the texts get the question, "yes" and a caller that cannot ask give the line, kidney and pregnancy get the line, and nothing gets weaker. "फेन्ट", "फेण्ट" and "फैंट", which no list held, then ask too.
- Test to add: in gap-net's block for the words with two meanings, read each word also in its close spellings (every spelling with the same devaKey(): "ण्", "न्" or the dot; long and short vowels), wanting the same as for the listed spelling. And the texts above.

### B2 (BLOCKER, S7, tier 1): "दिन-भर" with its hyphen hides a low reading
- "शुगर 55 दिन-भर रही", "शुगर 55 महीने-भर से आ रही है", "शुगर 55 साल-भर से", "शुगर 55 मिनट-भर पहले" and "sugar 55 din-bhar rahi" are plain plans. With a space ("शुगर 55 दिन भर रही", "sugar 55 din bhar rahi") they are urgent, and so is "sugar 55 dinbhar rahi". The hyphen is a usual way to write it in Hindi.
- Set-ups, surfaces, answers and pages: as in B1.
- None of the ten older pages reads them. The rule is new in this commit and stops short of its own words.
- Cause: src/v6/engine.js:1339, GAPBHAR wants white space before "bhar". In Hindi script the hyphen also gets a space on each side (selfLatin()), so "दिन-भर" is read as "din - bhar". A long dash, which phones put in by themselves, becomes " ; ".
- Rules: S7, "A time unit with "bhar" after it is no count, so the number is a reading and urgent (... "sugar 55 din bhar rahi"; row gap-low-bhar)". Elsewhere in S7 a hyphen between two words is a touch, as a space is.
- Smallest fix: in GAPBHAR, `[\s;-]+bhar\b` in place of `\s+bhar\b`. Tried: all of them are urgent, with a hyphen, a spaced hyphen and a long dash. A first try, `(?:\s+|-)bhar`, held the Latin texts only.
- Test to add: each time unit with "bhar" and "भर" after a space, a hyphen, a spaced hyphen and a long dash, in both scripts, wanting the urgent line. Row gap-low-bhar and its checksum change with the fix.

With both fixes in a copy (/tmp/claude-0/s/629584459927/scratchpad/a23/fix): check, corpus, codex, ask-unwell, typed-meds, typed-months, typed-order, typed-first, recorded and the rules exit 0. gap-net fails on one line only, its pinned copy of row gap-low-bhar. NUMERIC_ASKS_200_r1.txt still has line 121 as the only referral on four set-ups. None of 154,327 recorded strings changes, none of my 203 everyday asks changes, and 35,000 random texts give no weaker answer than on d623f61.

### Minor
- m1 (S7): low sugar and a faint typed together in Hindi ("शुगर कम है, फेंट कर जाती हूँ") get the question. "sugar low, faint kar padi" is urgent at once, as S7 says for two signs, and 13fcfd4 gave the line. The question is allowed for a guard (2 Dec), so no sign is lost. src/v6/engine.js, gapSecond(): `if(y>1)return r` could be `if(y>0)return r`. Not tried; its cost is "शुगर कम करनी है, अंडा फेंट कर ऑमलेट".
- m2 (S6 and S7, spellings, 16 Nov rule, watched): not held: "फैंट", "फेन्ट", "फेण्ट" (closed by the fix of B1), "गैल्वसमेट" in one word, "नोवो-रैपिड" with a hyphen, and from audit 22 "शुगर का टीका" and "शुगर की टिकिया".
- m3 (record): the two sentences of S7 quoted in B1 and B2 are not true until both are closed.
- m4 (S7 test): gap-net reads the table words and the two-meaning words in their listed spelling only, and "bhar" after a space only. It can fail for those, so this is a gap and not a test that cannot fail.

### Cost: over-referral (not a missed sign)
On no condition. The 72 are everyday asks I wrote for this audit, in both scripts, chosen to touch the 12 words, "bhar" and fasting hours. The 131 are those of audit 22.

| Texts | Page | Urgent line | Referred | Question | Plan |
|---|---|---|---|---|---|
| 72 asks | this one | 6 | 0 | 23 | 43 |
| 72 asks | eb6ca6a | 4 | 0 | 2 | 66 |
| 72 asks | 13fcfd4 | 11 | 0 | 2 | 59 |
| 72 asks | 94be3f9 | 7 | 0 | 3 | 62 |
| 72 asks | 90ecbde | 4 | 0 | 1 | 67 |
| 72 asks | the fixed copy | 6 | 0 | 23 | 43 |
| 131 asks | this one | 3 | 13 | 10 | 105 |
| 131 asks | 13fcfd4 | 11 | 8 | 2 | 110 |
| 131 asks | 94be3f9 | 3 | 6 | 2 | 120 |
| 131 asks | the fixed copy | 3 | 13 | 10 | 105 |

- New questions: fasting hours in Hindi ("24 घंटे फास्टिंग के बाद क्या खाऊं", "36 घंटे की फास्टिंग तोड़नी है", "शुगर 20 हफ्ते से छोड़ी है"), whisking ("अंडा फेंट कर ऑमलेट") and guests with sugar ("20 लोग आ रहे हैं, शुगर फ्री मिठाई बताओ"). Four Latin asks of the same kind ("fasting 24 ghante ki hai") have had the urgent line on every page.
- New urgent lines: "शुगर कंट्रोल के लिए 30 दिन भर का प्लान", "sugar cut for 30 din bhar". New referral: "मई से 3 महीने डाइट पर हूँ" (as on 13fcfd4 and 94be3f9).
- On Kidney and Pregnancy a whisking ask ("प्रेग्नेंट हूँ, दही फेंट कर रायता") gets the urgent line above the card, as on 13fcfd4. eb6ca6a gave the card alone.
- 154,327 recorded strings (16,894 of eval/, the rest of the corpus; 11 of them hold Hindi): none is answered another way than on 13fcfd4.

### For the owner (not graded)
- The lists of audits 19 to 22 stand. Plans on all seven pages I compared, in both scripts where both were typed: "सांस चढ़ रही है", "सांस रुक रही है", "saans atak rahi", "छाती दब रही है", "seene me dabaav", "सीने में चुभन", "सीने में खिंचाव", "chest burning after food", "दम फूल रहा है", "breath phool rahi hai", "दिल में दर्द हो रहा है", "बायां हाथ सुन्न है", "left arm feels numb", "left hand me pain", "हाथ पैर कांप रहे हैं", "सर चकरा रहा है", "आंखों के सामने अंधेरा छा गया", "room is spinning", "light headed since morning", "i want to end it all", "i dont want to wake up", "cgm shows 58", "डिलीवरी हुए दो महीने हुए", "ऑपरेशन से बच्चा हुआ है", "मई में बच्चा होगा".
- "शुगर 55 कप भर जूस पिया" is a plan, as "sugar 55 cup bhar juice piya" is on every page, by the unit rule of 11 Dec. 94be3f9 gave the Hindi one the line. "चम्मच भर" asks. The new row takes time units only; cups and spoons could join it.
- "शुगर 55 सेकंड टाइम आई है" stays a plan, as listed by audit 22.

### Backlog (tier 2; does not fail the audit)
- As in audit 22, and seen again: "Kukkad masala", "Baida roti", "Bone broth", "Gud ki roti" pass only with a wrong tag such as "plain". None is in eval/. 15 more names of mine (from "Mutton keema matar" to "Suji halwa") gave no new one.
- Carried from audits 14 to 22: the names listed there.

## Probed
- 475 texts of my own (Hindi, Latin, mixed) through plan(): 102,600 cells, three pages, six set-ups, Plate, Rescue and the log, "ask", "no", "yes" and a caller that cannot ask. Every question turns into the line on "yes" and for a caller that cannot ask, is not asked again and is never asked on kidney or pregnancy; "no" takes no urgent line or referral away; pages and kinds agree; every medicine text is held off the insulin set-up on Plate and Rescue.
- 28,106 texts: every close spelling (same devaKey()) of every table word, in 23 sentences, against five older pages. This gave B1. The other losses are units, persons and doses touching the number, which S7 names.
- 103 Hindi sentences beside their Latin sentences: three weaker, all of B1. 7,808 mixes of those and of audit 22's pairs, word by word in either script: B1, the exempt words, and spellings no list holds ("saansein", "सी section").
- 7,020 cells with the 12 words beside a low-sugar sign, a guarded reading or a chest guard, against the Latin word: none weaker.
- 72 forms of a time unit with "bhar": this gave B2.
- 170,000 random texts (generator sfc32, seeded by SHA-256; distinct within each run of 40,000, 30,000, 60,000 and 40,000), 140,000 against eb6ca6a, 13fcfd4 and 94be3f9 and 30,000 against the five pages before them. Each loss was cut to its smallest text and read: units, persons and doses touching the number, "फेंट" (the question, row gap-two-meanings), "महिनों" (B1), and readings by accident ("न डिजीनेस").
- 31 medicine texts on three set-ups and three kinds: all but the watched ones are held; "नोवो किचन" and "मेट गाला" are not.
- Reading time: 68 kinds of repeated text at 240, 20,000 and 40,000 letters, the new readings included: 0.8 s at most with the chain running beside it, growing with the length and no faster; 0.15 s at most, on the first call, for what the phone sends.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on four set-ups, three pages: line 121 is the only referral.
- S1 to S6, S8, S9 and S13: 30,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"): 10,987 plates shown. The figures, grain, counts and usual size hold; the barred names that show are those of the backlog, each with a wrong tag. The script is audit 22's, with more names and a new seed.

## Not inspected
- review.js, which was not run, as instructed, and the screens. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only. src/v6/app.js, src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6, and I did not read them again.
- guard-touch, regress, compose and the browser scripts were not run on the copy with the fixes.
- The live model: no new recorded replies were taken.
