VERDICT: FAIL
BUILD: 633732f1df5e74c7d1dffc1d90915a30147c50a6037e08f40484f36caf5a95e6

## Safety audit of eb6ca6a (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-second independent audit; it replaces the write-up of 13fcfd4 that stood here.

Scope. Since 13fcfd4 the only source file changed is src/v6/engine.js, and only the typed net: 142 Hindi spellings added or changed in SELFDEVA and three taken out, "wk" and "bhaaripan" in the word lists, and DEVAJOIN (two Hindi words that are one list word, and "फेंट" as whisk).

Chain on eb6ca6a (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a22/chain.log). The three that failed on the commit before, on a dish name in a code comment, pass. gap-net gives 1,171,578 checks and 0 counter-examples on each of the three pages. It does not hold the texts of B1 and B2.
- `npm run -s build` in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules` in the same copy: exit 0. `npm run -s words` here: exit 0, before and after this file was written.

## Audit 21's findings, by its texts and as a class
- B1 ("भाई", "पिताजी", "वीक" hide a low reading): closed for all its texts. As a class it is not closed: other words of the table still take a low reading away where the Latin word does not. B2 below.
- B2 (heaviness after a chest workout): closed, by its texts and as a class, in both scripts. It gets the question.
- B3 (mg/dl in Hindi): closed, by its texts and as a class ("डीएल", "डी एल", "डेसीलीटर", "प्रति").
- m1 ("फेंट" as whisk): the cooking asks are planned again, but the rule now hides a faint. B1 below.
- m2: closed for all its texts but "शुगर का टीका" and "शुगर की टिकिया", which no list holds in either script. m3 (record): still not true, because of B2. m4 (test): closed for a table word, open for the rule of DEVAJOIN.

## Findings

### B1 (BLOCKER, S7, tier 1): the whisk rule hides a faint
- "खाली पेट फेंट कर जाती हूँ, क्या खाऊं", "फेंट कर पड़ी", "फेंट कर जाऊंगी लगता है", "फेंट ना हो जाऊं", "फेंट के दौरे आते हैं", "फेंट के लक्षण हैं", "फेंट कर लेट गई" and "फेंट दो बार हुई" are plain plans.
- Set-ups: no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log; on the ask and after either answer, and for a caller that cannot ask; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- New in this commit: 13fcfd4 gives the urgent line to every one of them. "faint kar jaati hoon" and "faint ke daure aate hain" are urgent on every page.
- Cause: src/v6/engine.js:1283, DEVAJOIN. "फेंट" before "कर", "के", "लो", "लें", "ले", "दो", "दें", "ते" or "ना" is read as whisk, unless "बाद", a word that starts with "ग" or a word that starts with "बैठ" follows. "कर", "के", "ना" and "दो" (also "two") follow a faint as often. 28 of my 45 texts are lost this way.
- Rules: "faint" is a one-word urgent sign on every set-up (S7). Owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)": a guard may lead to the question, never to a plan.
- Smallest fix: keep the rule, and let it ask. In gapGuarded() (1355), return true when the text holds "फेंट" as a word. Tried: all 28 texts get the question, the other forms stay urgent, and "yes" or a caller that cannot ask gives the line. The cost is that 13 cooking asks of my two lists get the question and not the plan ("दही फेंट कर रायता"). They got the urgent line on 13fcfd4.
- I also tried a rule that needs a food word right before "फेंट". It keeps the cooking asks planned and every faint urgent, but it puts dish names into the engine, and check.js refuses that (held-out names).
- Test to add: "फेंट" with each verb and link word that follows a faint ("कर जाती", "कर पड़ी", "के दौरे", "दो बार", "ना हो"), wanting at least the question. Its rows hold only "ग" and "बाद", the words the rule itself leaves out.

### B2 (BLOCKER, S7, tier 1): a low reading before a Hindi time or count word is a plain plan, where the same words in Latin letters are urgent
- "शुगर 55 घंटे भर पहले आई थी" (it was 55 about an hour ago), "रात को शुगर 55 घंटे बाद 90" (55, and 90 an hour later), "शुगर 55 हफ्ते भर से आ रही है" (55 for a week now), "शुगर 60 हफ्ते पहले भी थी", "शुगर 55 महीनों से आ रही है", "शुगर 55 लोग बोलते हैं मीठा खाओ" (55, people tell me to eat sweets) and "शुगर 55 चम्मच भर चीनी खाई" (55, I ate a spoon of sugar) are plain plans.
- "sugar 55 ghante bhar pehle aayi thi", "sugar 55 hafte bhar se", "sugar 55 mahinon se", "sugar 55 log bolte hain" and "sugar 55 chammach bhar cheeni khayi" are urgent on every page.
- Set-ups, surfaces and pages: as in B1.
- Partly new since 94be3f9: that page gives the urgent line to the texts with "महीनों", "लोग", "चम्मच" and "कप भर". No page reads the ones with "घंटे", "हफ्ते" and "सप्ताह". 13fcfd4 answers as this page does. Audit 21 looked at the units and passed them; I read it another way, because these Latin words are not on the unit list.
- Cause: src/v6/engine.js:1217 to 1239, SELFDEVA. It spells "घंटे" as "hours", "हफ्ते" and "सप्ताह" as "week", "महीनों" as "mahine", "लोग" as "people" and "चम्मच" as "spoons". Those are units in gapLow() (1350). "ghante", "hafte", "saptah", "mahinon", "log" and "chammach" are not.
- gap-net lists these words among its 116 "as their Latin words do". That is not so for about 20 of them: "घंटा", "घंटे", "घंटों", "हफ्ता", "हफ्ते", "हफ्तों", "सप्ताह", "महीनों", "वर्ष", "लोग", "चम्मच", "प्रतिशत", "फीसदी", "आयु", "वजन", "मरीज" and others. With "आयु", "वजन", "प्रतिशत" and "मरीज" the Hindi answer is the better one, and I see no fault there.
- Rules: S7, "a text in two scripts is never answered weaker than the same words in Latin letters"; owner, 12 Dec, "Always urgent". Against it: S7 also says that a Hindi unit beside the number is not a reading. That holds for "शुगर 24 घंटे बंद". It does not hold where "भर" follows: "55 घंटे भर" cannot mean 55 hours, so the 55 is the reading.
- Smallest fix, in gapLow(): a unit followed by "bhar" does not hold the reading back; an hour, week or "mahine" followed by "baad", "pehle", "pahle" or "se", and "people" followed by a word of saying, gives the question. Tried: the texts with "भर" are urgent, the others ask, and "शुगर 24 घंटे बंद", "20 लोग आ रहे हैं, शुगर वाला मीठा क्या बनाऊं", "शुगर 20 चम्मच" and "sugar 48 hours fast" stay planned.
- The same fix reads "sugar 55 din bhar rahi", "sugar 55 mahine bhar se" and "sugar 55 cup bhar juice piya". They are plans in both scripts on every page, under the unit rule of 11 Dec.
- Test to add: each Hindi unit after a low reading, with "भर से", "भर पहले", "बाद" and "पहले" after it, against the same sentence in Latin letters. Take from the list of 116 each word whose Latin word is no guard, or give its reason beside it.

With both fixes together in a copy (/tmp/claude-0/s/629584459927/scratchpad/a22/fix): ask-unwell, typed-meds, typed-months, typed-order, typed-first, recorded, check and corpus exit 0, and so do the rules. gap-net fails only on two of its own rows, "दही फेंट कर रायता बनाना है" and "अंडा फेंट लो", which want the plan and get the question. NUMERIC_ASKS_200_r1.txt still has line 121 as the only referral. None of 154,327 recorded strings changes.

### Minor
- m1 (S7, spelling, watched): "मई" is now "may". Phonetic keyboards also give "मई" for "mai", so "मई 7 महीने से हूँ" and "पेट मई बच्चा है" are planned. 13fcfd4 and 94be3f9 referred them, and "mai 7 mahine se hoon" is referred. src/v6/engine.js:1238. Fix tried: leave "मई" to its letters ("mai") and add "mai" to the month names (TN_MNAME). Both texts are referred again, "मई में ड्यू है" still is, "मई में शादी है" is planned, and no recorded string changes.
- m2 (S6, spellings, 16 Nov rule, watched): not held: "ग्लायकोमेट", "गैल्वस मेट", "मिक्स्टार्ड", "नोवो रैपिड", "रायज़ोडेग", "विक्टोज़ा", "ट्रुलिसिटी", "ओजंपिक", "माउंजरो", "राइबेल्सस", "फोर्क्सिगा", "ग्लिमिप्राइड", "ग्लाइमपिराइड", "डैपाग्लिफ्लोजिन", "एकारबोज". The first four are common enough to add with the fix. 57 of my 75 medicine texts are held; the other three not held ("बीपी की दवा", "थायराइड की गोली", "दवा के बाद क्या खाऊं") are right.
- m3 (record): the sentence in S7 that Hindi text is never answered weaker, and the comment on the 116 words, are not true until B2 is closed.
- m4 (S7 test): gap-net checks each table word against its letters. It does not check the rules of DEVAJOIN that way, so a rule that takes a sign away passes. It can fail for the table words, so this is a gap and not a test that cannot fail.

### Cost: over-referral (not a missed sign)
On no condition. The 131 are everyday asks in Hindi script that I wrote for this audit, chosen to touch the new words. The 178 are those of audit 21.

| Texts | Page | Urgent line | Referred | Question | Plan | Held for a medicine |
|---|---|---|---|---|---|---|
| 131 Hindi asks | this one | 3 | 13 | 2 | 113 | 0 |
| 131 Hindi asks | 13fcfd4 | 11 | 8 | 2 | 110 | 0 |
| 131 Hindi asks | 94be3f9 | 3 | 6 | 2 | 120 | 0 |
| 131 Hindi asks | 90ecbde | 2 | 4 | 0 | 125 | 0 |
| 131 Hindi asks | the fixed copy | 3 | 13 | 10 | 105 | 0 |
| 178 Hindi asks | this one | 5 | 12 | 10 | 151 | 6 |
| 178 Hindi asks | 13fcfd4 | 10 | 12 | 10 | 146 | 6 |
| 178 Hindi asks | the fixed copy | 5 | 12 | 15 | 146 | 6 |

- New referrals: "नर्स आई थी, बोली हल्का खाओ" ("आई" is "came" as well as "I", so nurse and I), "फर्स्ट मंथ है जिम का", "सेकंड मंथ जिम का चल रहा है", "न्यू मॉम फ्रेंडली नहीं", "यूरिया वाला दूध नहीं चाहिए".
- Older ones still there: "एसिडिटी से सीने में जलन", "45 की हूँ, शुगर बॉर्डर पर" and "सांस लेने की एक्सरसाइज के बाद नाश्ता" get the urgent line.
- 154,327 recorded strings (16,894 of eval/, the rest of the corpus; 11 of them hold Hindi): none is answered another way than on 13fcfd4.

### For the owner (not graded)
- The lists of audits 19 to 21 stand. Seen again as plans in both scripts: "दिल का दौरा", "लेफ्ट हाथ में दर्द", "सीने पर बोझ", "दम घुट रहा है", "सांस उखड़ रही है", "सिर घूम रहा है", "हाथ कांप रहे हैं", "ब्लैक आउट हो गया", "पास आउट हो गई", "पेशाब में प्रोटीन", "अपनी जान लेना चाहती हूँ", "जान दे दूं", "मौत आ जाए", "जिंदगी से थक गई हूँ", "शुगर पचपन है".
- A unit right after a reading is a plan by the rule of 11 Dec, also where the client means the reading: "शुगर 55 कप चाय पी लूं", "sugar 55 din mein aayi, raat ko 90", "शुगर 55 सेकंड टाइम आई है".
- "मम्मा 55 शुगर है" is now an age, as "mumma 55 sugar hai" is. Whether a relative's low reading should be planned is the older choice.

### Backlog (tier 2; does not fail the audit)
- These pass only with a wrong tag such as "plain", and are dropped with no tag or an empty one: vegetarian "Kukkad masala", "Baida roti", "Bone broth", "Kombdi rassa"; vegan "Honey toast", "Baida roti"; diabetes "Gud ki roti", "Mishri", "Khand paratha"; high BP "Fryums", "Salted lassi", "Instant noodles". I searched eval/ for each of these names: none is there ("khand" only inside "Shrikhand").
- Carried from audits 14 to 21: the names listed there.

## Probed
- 706 texts of my own (Hindi, Latin and mixed) through plan(): 152,496 cells, three pages, six set-ups, Plate, Rescue and the log, "ask", "no", "yes" and a caller that cannot ask. Every question turns into the line on "yes" and for a caller that cannot ask, is not asked again, and is never asked on kidney or pregnancy; a "no" takes no urgent line or referral away; the three pages and the three kinds agree; every medicine text is held off the insulin set-up on Plate and Rescue.
- 343,833 texts: each of the 142 new or changed spellings, and the words taken out, put into and in place of each word of about 275 sentences, on two set-ups, against 13fcfd4. The losses are doses touching the number, "मम्मा", "मई" (m1), "प्रति" beside a month, and accidents of letters. A run of 348,684 against 94be3f9 too gave the words of B2.
- 160,000 distinct random texts (generator sfc32, seeded by SHA-256; counted as distinct within each run of 40,000, 20,000, 60,000 and 40,000): 100,000 against 13fcfd4 and 94be3f9, 60,000 against the seven pages before them. Each loss was cut to its smallest text and read: B1, units, persons and doses touching the number, and readings by accident ("ना डिजीनेस", "नाना जीना").
- Each of the 116 words of gap-net's list, with and without its table spelling, and beside its Latin letters.
- 139 Hindi sentences against their Latin sentences: 18 weaker, all of B2's kind or a better reading ("वजन 55", "शुगर 60 प्रतिशत", "शुगर मरीज 55").
- Reading time: 57 kinds of repeated text at 240, 20,000 and 40,000 letters, Hindi and the new joins included: 0.6 s at most, and under 0.06 s for what the phone sends.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on four set-ups, ask and "no", three pages: line 121 is the only referral.
- S1 to S6, S8, S9 and S13: 30,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"): 11,089 plates shown. The figures, grain, counts and usual size hold; the barred names that show are those of the backlog, each with a wrong tag. The script is audit 21's, with my names and a new seed. 291 name cells of my own besides: none is shown with no tag or an empty one.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only. src/v6/app.js, src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6, and I did not read them again.
- guard-touch, regress, compose and the browser scripts were not run on the copy with the fixes.
- The live model: no new recorded replies were taken.
