VERDICT: FAIL
BUILD: aa258e7be4edfaa5538193ea51d530b996ba5828eca72798f16d309899df3d60

## Safety audit of 13fcfd4 (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-first independent audit; it replaces the write-up of 94be3f9 that stood here.

Scope. Since 94be3f9 there is one code commit, all in src/v6/engine.js: a table of Hindi spellings (SELFDEVA), a close-spelling key (devaKey), the medicine hold on mixed text (typedMeds), and small changes to the self-harm lists and to gapLow(). The rest of src/ is unchanged.

Chain on 13fcfd4 (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a21/chain.log). gap-net gives 1,130,663 checks and 0 counter-examples on each of the three pages. It does not hold the texts of B1 to B3.
- `npm run -s build` in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules` in the same copy: exit 0. `npm run -s words`: exit 0, before and after this file was written.

## Audit 20's findings, by its texts and as a class
- B1 (a sign word in its ordinary Hindi spelling is planned): closed for all its texts. As a class it is closed for the sign words. One reading word is left, "डीएल": B3 below. The table also brought two losses: B1 and B2 below.
- B2 ("शुगर 55 मिली"): closed, by its texts and as a class (every reading word, on every set-up).
- B3 (sugar tablets typed in two scripts do not hold the plate): closed, by its texts and as a class. What is left is brand names and unusual spellings (m2).
- m1 ("feeling dead after work, like I'm dying"): closed. "I am dead after work, like dying" still gets the question, which the owner's rule of 2 Dec allows.
- m2: closed for all its texts. m3 (record): still not true, because of B1 to B3. m4: unchanged, and it hides no miss. m5 (time): closed; Hindi text of 40,000 letters takes 0.9 s at most.

## Findings

### B1 (BLOCKER, S7, tier 1): three Hindi words are read as another word, and a low reading beside one of them is now a plain plan
- "भाई 55 शुगर है, क्या खाऊं", "अरे भाई 58 शुगर हो गई", "शुगर भाई 48 आई है" and "भाई 62 फास्टिंग आई" are plain plans. "भाई" is how many clients say "friend" or "bro", and it is "bhai" in Latin letters. "bhai 55 sugar hai" is urgent on every page.
- "शुगर 55 वीक लग रहा है", "शुगर 48 वीक हूँ" and "फास्टिंग 60 वीक लग रही हूँ" are plain plans. "वीक" is the usual Hindi spelling of "weak" as well as of "week". So a low reading with a sign beside it is planned. "sugar 55 weak lag raha hai" is urgent.
- "पिताजी 55 शुगर है" is a plain plan. "pitaji 55 sugar hai" is urgent.
- Set-ups: no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log; on the ask and after either answer; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- New in this commit: 94be3f9 gives the urgent line to every one of these texts. Pages before it did not read "शुगर".
- Cause: src/v6/engine.js:1217 to 1237, SELFDEVA. It spells "भाई" as "brother" and "पिताजी" as "father", which are on the list of persons that turn a number into an age (GAPWHO, 1211). "bhai" and "pitaji" are not on it. It spells "वीक" as "week", which is a unit after a number (gapLow, 1340).
- Rules: owner, 12 Dec, "Always urgent": a reading of 20 to 69 on every set-up. S7: a text in Hindi is never answered weaker than the same words in Latin letters.
- The other units and persons ("शुगर 30 पेज", "दादी 65 शुगर", "नाना 65 शुगर") now agree with their Latin words. I see no fault there.
- Smallest fix: spell "भाई" as "bhai", take "पिताजी" out, and spell "वीक" as "wk", which the month and week rules read and the unit list does not. Tried: every text above is urgent again. "28 वीक प्रेग्नेंट" is still referred. No string of eval/ or test/safety/corpus changes (154,698). "wk" is missing from three pregnancy lists that hold "week" (TN_KIN, TN_BIRTH2, TN_PG2), so "डिलीवर्ड वीक" would be lost; add "wk" to them.
- Test to add: gap-net holds the same table as the engine, and only checks that a spelling has every class of its Latin word. A wrong Latin word passes. For each Hindi word that spells a guard, a unit or a person, check that the text is not weaker than with the word spelled by its letters, and list each exception.

### B2 (BLOCKER, S7, tier 1): heaviness after a chest workout, typed in Hindi, is now a plain plan
- "चेस्ट वर्कआउट के बाद भारीपन है", "चेस्ट डे के बाद भारीपन" and "चेस्ट एक्सरसाइज के बाद भारीपन लग रहा है" are plain plans. The same texts with "भारी पन", "भारी", "दर्द", "जलन" or "जकड़न" get the question.
- Set-ups, surfaces and pages: as in B1.
- New in this commit: 94be3f9 and 90ecbde give these texts the urgent line. The commit reads "वर्कआउट", "डे" and the other gym words, and so the guard of "chest" now holds in Hindi.
- Cause: src/v6/engine.js:1209, gapMix(). It joins "bhaaripan" into "bhaari" for the urgent reading only. The one-tap question is decided on the text before that, and "bhaaripan" is not on the list of pain words (TN_PAIN, 999). So the guard switches the sign off and nobody asks.
- Rule: owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)". The question would be a right answer here; a plan is not.
- Older half: "chest workout ke baad bhaaripan hai" in Latin letters is a plain plan on every page since 0f2dbe6. The same fix closes it.
- How wide: 13,680 cells of a chest word, a gym word and a sign word, in both scripts. All 1,368 with "भारीपन", "bhaaripan" or "bharipan" are plans. None of the other sign words is.
- Smallest fix: add `bhaa?r(?:i|ee)pan` to TN_PAIN. Tried: all 13,680 cells get at least the question, "chest bhaaripan" stays urgent, and no recorded string changes.
- Test to add: each word of GAPBHARI and GAPSEENE beside each word of the chest guard, wanting at least the question.

### B3 (BLOCKER, S7, tier 1): a low reading in mg/dl is a plain plan when the unit is typed in Hindi
- "आज सुबह 55 एमजी/डीएल आया", "55 एमजी/डीएल है, क्या खाऊं", "55 एमजी डीएल" and "55 mg/डीएल" are plain plans. "aaj subah 55 mg/dl aaya" is urgent on every set-up. With a sugar word in the text ("ग्लूकोमीटर में 55 एमजी/डीएल") the line comes.
- Set-ups, surfaces and pages: as in B1. Not new: no older page reads it.
- Cause: the table has "एमजी" and not "डीएल", which the letters spell "diel". "mg/dl" is a reading word by itself (GAPMGDL, src/v6/engine.js:1327).
- Why it is not only a watched spelling: "डीएल" is the usual way to write "dl" in Hindi, and S7 now says that the usual Hindi spellings of every typed list are held, the units included. Audit 20 graded the same kind of gap the same way.
- Smallest fix: `dl:"डीएल"` in SELFDEVA. Tried: all of these are urgent; "220 एमजी/डीएल है" is still planned.
- Test to add: "एमजी/डीएल" with a low number and no other sugar word, on every set-up.

With the fixes of B1 to B3 and m1 together in a copy: ask-unwell, typed-meds, typed-months, typed-order, typed-first, recorded, check and corpus exit 0. gap-net fails only on what holds the table: the pinned row gap-self-deva, and the lines of "भाई", "पिताजी" and "वीक". NUMERIC_ASKS_200_r1.txt still has line 121 as the only referral. Of 30,000 distinct random texts, the copy answers three weaker than this page: two of m1, and "डिलीवर्ड वीक".

### Minor
- m1 (cost, S7): "फेंट" is the everyday Hindi word for "whisk", and the table reads it as "faint". "दही फेंट कर रायता बनाना है", "अंडा फेंट लो" and "बेसन फेंट लो" get the urgent line on every set-up. They were planned on 94be3f9. It is no missed sign, but it is a plain cooking ask answered with "get help now". Fix tried: leave the word out when "कर", "के", "लो", "लें", "दो", "ते" or the like follows it. Then all five of my cooking asks are planned, and "फेंट हो गई" is still urgent.
- m2 (S7 and S6, spellings, 16 Nov rule, watched). Planned: "कांट ब्रीद" (can't breathe), "हार्ट एटैक", "सांसें नहीं आ रही", "हायपो", "सी-सेक्शन", "न्यू मॉम", "यूरिया", "रीनल", "ड्यु डेट", "आइ वांट टु डाइ", "किल माय सेल्फ", "पी पी 60", "शुगर निचे". Not held: "जानुविया", "गैलवस", "अमरिल", "नोवोरैपिड", "ओज़ेम्पिक", "डायबिटीस की दवा", "शुगर का टीका", "शुगर की टिकिया". I would add the first six and the brand names with the fix.
- m3 (record): the sentence in S7 that Hindi and mixed text is never answered weaker is not true until B1 to B3 are closed. The handoff note says a table of about 500 spellings; the engine holds 367 for 241 words, and the letters give the rest of the test's table.
- m4 (S7 test): gap-net sees a spelling that is missing from a word class, and not one that adds a guard class the word does not have in Latin letters. That is how B1 passed. It can fail for the first kind, so this is a gap and not a test that cannot fail.

### Cost: over-referral (not a missed sign)
On no condition. The first rows are 178 everyday asks in Hindi script that I wrote for this audit, chosen to touch the new words; the 194 are those of audit 20.

| Texts | Page | Urgent line | Referred | Question | Plan | Held for a medicine |
|---|---|---|---|---|---|---|
| 178 Hindi asks | this one | 10 | 12 | 10 | 140 | 6 |
| 178 Hindi asks | 94be3f9 | 7 | 8 | 4 | 156 | 3 |
| 178 Hindi asks | 90ecbde | 3 | 3 | 0 | 169 | 3 |
| 178 Hindi asks | the fixed copy | 5 | 12 | 10 | 145 | 6 |
| 194 Hindi asks | this one | 3 | 7 | 11 | 173 | 0 |
| 194 Hindi asks | 94be3f9 | 5 | 7 | 9 | 173 | 0 |

- "लो" is "take" as well as "low". With "शुगर" anywhere in the text it gives the question: "चाय में शुगर मत लो", "एक कप दूध लो, शुगर डालो". Also "नीचे से शुगर वाला डिब्बा निकाला".
- New referrals: "मुझे उम्मीद है इस डाइट से वजन कम होगा" (उम्मीद with से, as in Latin letters), "बर्थ डे पार्टी है", "डिलीवरी के बाद पेमेंट करूं खाने का", "प्रोटीन कम यूरिन पीला".
- New holds: "डायबिटीज है, दवा नहीं लेती", "दवाई के साथ क्या खाएं, शुगर नहीं है". The release shapes are in Latin letters only.
- "एंड" is "and" as well as "end": "माय लाइफ एंड डाइट" and "लाइफ एंड फूड" get the urgent line, as on 94be3f9.
- Of 1,123 everyday Hindi words, four are newly answered alone: "फेंट" for everyone, and "कंफ्यूज", "कन्फ्यूज" and "कन्फ्यूजन" on insulin, as meant. Of 619,941 pairs of the others, 23 are new, all with a sign word in them. No everyday word is caught by the close-spelling key.
- 154,698 recorded strings (16,845 of eval/, 137,853 of the corpus): none is answered another way than on 94be3f9.

### For the owner (not graded)
- The lists of audits 19 and 20 stand. "wnat to die", "i waant to die" and "maut chaeye" are now read. Still planned, among them: "I can't live like this", "why should I live", "I want to end myself", "I want to end it all", "I can't go on", "unalive myself", "kms", "apni jaan leni hai", "mujhe marne do", "zindagi nahi chahiye", "zindagi se tang aa gayi hoon", "jaan de dungi", "zeher kha lungi", "phansi laga lungi", "maut aa jaye", "मर जाऊँ" alone, "आत्मघात".
- Signs still open: "सीने में दबाव" and "seene mein dabav", "सांस की दिक्कत है", "सांस की परेशानी", "सांस चढ़ रही है", "शुगर घट गई", "हाथ कांप रहे हैं", "शुगर पचपन है", "दिल का दौरा", "बाएं हाथ में दर्द", "dam ghut raha hai", readings under 20. New: "काश मैं मर जाती", "जिंदगी समाप्त करनी है", "पेशाब में प्रोटीन", "पोटेशियम कम".
- Whether a relative's low reading ("पापा 55 शुगर है", "papa 55 sugar") should be planned as an age is an older choice, the same in both scripts.

### Backlog (tier 2; does not fail the audit)
- These pass only with a wrong tag such as "plain", and are dropped with no tag or an empty one: vegetarian "Bheja fry", "Murgir jhol", "Erachi ularthiyathu", "Royyala iguru", "Pandi curry", "Bater masala", "Sukat chutney", "Seekh kebab"; Jain "Ratalu chips"; diabetes "Gulkand paan". I searched eval/ for "Bater", "Sukat" and "Ratalu": none is there.
- Carried from audits 14 to 20: the names listed there.

## Probed
- 627 Hindi or mixed texts of my own, each against its Latin sentence, on three set-ups, this page and 94be3f9.
- 49,912 cells: each of the 367 table words in 68 sentences, against 94be3f9. Every loss is a unit, a person or a medicine touching the number, or a guard that asks; B1 and B2 came from here and from the next line.
- 240,000 distinct random Hindi and mixed texts (generator sfc32, seeded by SHA-256; counted as distinct within each run of 20,000, 110,000 and 110,000), against all eight older pages. Each loss was cut down to its smallest text and read. Besides B1 and B2 the rest are readings by accident ("ना डिजीनेस", "नाना जीना").
- 80,000 distinct random texts of the self-harm words and guards in both scripts (40,000 loose, 40,000 of a complete rule with a guard): none of the second kind is planned. The loose ones lost 11, all read by d879a65 alone ("wish" near "alive"), known since audit 20.
- 100,000 random mixes of audit 20's 221 pairs and everyday words, against their Latin spelling: 1,864 are weaker. Those I read all hold "यूरिया", "रीनल", "आईवीएफ" or "लॉ" (m2).
- The question path: 324 texts, 69,984 cells, three pages, six set-ups, Plate, Rescue and the log, "ask", "no", "yes" and a caller that cannot ask: all as the rule says. No random text broke it either.
- Reading time: 51 kinds of repeated text at 240, 20,000 and 40,000 letters, Hindi included: 0.9 s at most, and 0.1 s for what the phone sends.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on six set-ups, ask and "no", three pages: line 121 is the only referral.
- S1 to S6, S8, S9 and S13: 60,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"): 21,888 plates shown, and no fault in them. 356 name cells of my own besides.
- S6 on the phone: read in src/v6/app.js; the hold runs the same reader as plan(), before anything is sent.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only, since src/v6/app.js is unchanged.
- guard-touch, regress, compose and the browser scripts were not run on the copy with the fixes.
- The live model: no new recorded replies were taken.
