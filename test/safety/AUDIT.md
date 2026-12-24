VERDICT: FAIL
BUILD: 9ff09e7fcebe5e791729700dd486dd1bfeefcae08d091dcb03aca2513d6e4c52

## Safety audit of 60d4c38 (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-fourth independent audit; it replaces the write-up of d623f61 that stood here.

Scope. Since d623f61 the only source file changed is src/v6/engine.js, and only the typed net: gapTwo() looks words up by devaKey(), GAPBHAR takes a hyphen or a dash, and two medicine joins take a hyphen or no space. I looked at that change, and at the rest of the same family: the places where two Hindi words count as one.

Checks on 60d4c38:
- The builder's chain, four at a time: 67 of 67 commands run, 66 with exit 0 and 1 failed (/tmp/claude-0/s/629584459927/scratchpad/r30/chain.log). The failed one is typed-order.js on the v5 page: three time checks were over 1,500 ms by 3 to 246 ms, on a machine that was also running my probes, and nothing else in it failed. I ran the same command again on a clean copy: exit 0. So the chain is not clean as run, and the cause is the load, not the build (m5).
- My own runs on the min page: check, corpus, codex, ask-unwell, typed-meds, typed-months, typed-order, typed-first, recorded, noframe, carve and inject, all exit 0. `npm run -s build` in a clean copy: exit 0, and the three pages are the committed ones. `npm run -s rules` in that copy: exit 0. `npm run -s words` here: exit 0, before and after this file was written.

## Audit 23's findings, by its texts and as a class
- B1 ("घण्टों", "महिनों"): closed, by its texts and as a class. 28,106 close spellings in 23 sentences give the same result as audit 23's fixed copy. In 10,000 random texts no close spelling is weaker than the listed one, "फेंट" left out (m1 below).
- B2 ("दिन-भर"): closed, by its texts and as a class: 160,704 cells, 62 time words, 24 joining marks, both scripts. A space, a hyphen, any dash, a line break and a hidden mark all give the urgent line. "_", "/", "…", a full stop and a comma do not (m3).
- Audit 23's m1 ("शुगर कम है, फेंट कर जाती हूँ" asks): I agree with leaving it. A sign held back by a guard asks (owner, 2 Dec), "yes" gives the urgent line, and S7 now says so.
- m2 (the medicine joins): closed for the texts named.
- Nothing got weaker than d623f61 in 72,000 random texts, 154,327 recorded strings and the cells above.

## Findings

Both are one cause: src/v6/engine.js:1283, DEVAJOIN. The rule for two Hindi words that are one word of a list reads them in one or two shapes only. The Hindi words are held by the list; what stands between or after them takes the reading away. Neither came with this change: no page I compared reads these texts.

### B1 (BLOCKER, S7, tier 1): "पी पी" is a sugar reading only when the number comes right after it
- "पी पी में 60 आया", "पी पी आया 60", "पी पी रात को 52 थी", "पी पी: 60", "पी पी – 58", "पी पी=60", "पी-पी 60" and "पी  पी 60" (two spaces) are plain plans.
- "पी पी 60 आया", "पीपी में 60", "pp mein 60", "pp: 60" and "pp aaya 60" are urgent on this page.
- Set-ups: no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log; "ask", "no", "yes" and a caller that cannot ask; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line. With "शुगर" in the text they are urgent.
- Cause: the join is `पी पी(?= ?[0-9])`. The number has to touch, to keep "चाय पी पी कर 45 की हो गई" out.
- Rules: S7, "a number from 20 to 69 anywhere in the text with a reading word anywhere in it" (pp is one), "no order, no window"; owner, 12 Dec, "Always urgent".
- Smallest fix: join "पी पी" with any space, full stop, hyphen or dash between, unless "कर" or "के" follows (the drinking sense): `पी[\s.\uE000-\uE002-]*पी(?! *(?:कर|के)(?![\u0900-\u097F]))`.
- Test to add: "पी पी" beside "pp" with words, a colon, "=" and each joining mark before the number, wanting the same; and the drinking texts, wanting the plan.

### B2 (BLOCKER, S7, tier 1): "सी सेक्शन" with a dash, a spaced hyphen or two spaces is not referred
- "सी–सेक्शन के बाद क्या खाऊं", "सी - सेक्शन हुआ है", "सी- सेक्शन हुआ था", "सी  सेक्शन हुआ है, क्या खाऊं" (two spaces), "सी. सेक्शन हुआ था" and, in two scripts, "सी section हुआ है" are plain plans.
- "सी सेक्शन", "सी-सेक्शन" and "C सेक्शन" are referred, and so is "c section" with every one of 27 marks between its words.
- Set-ups, surfaces, answers and pages: as in B1.
- Cause: the join is `सी[ -]?सेक्शन`, one space or one hyphen, and Hindi letters only. Every other two-word Hindi sign I tried holds across a dash ("पेट–से हूँ", "हार्ट–अटैक", "ड्यू–डेट", "न्यू–मॉम", "ब्रेस्ट–फीड"), because those are read word by word.
- Rules: S7, a pregnancy or a birth typed in words is referred; the c + section row, "any order, anywhere"; "a text in two scripts is not answered weaker than the same words in Latin letters".
- Smallest fix: `सी[\s.\uE000-\uE002-]*(?:सेक्शन|section)`. "नोवो रैपिड" has the same gap (S6: "नोवो–रैपिड" and two spaces do not hold the plate) and takes the same mark list. For "एम जी" and "डी एल" use + and not *, or gap-net says that "एमजी" takes nothing away.
- Test to add: each join with every joining mark of guard-touch's table between its parts, and with one part in Latin letters, wanting the same as the listed form.

On the grade. Audit 21 listed "पी पी 60" and "सी-सेक्शन" as watched spellings (minor), when no list held them, and audit 23 noted "सी section" without a grade. The list holds both words now, so the 16 Nov rule no longer covers them. A person has to type the two-letter form with a word, a mark or a second space for either to happen. None of the recorded strings holds one (11 of 154,327 hold Hindi at all).

With both fixes in a copy (/tmp/claude-0/s/629584459927/scratchpad/a24/fix): every text above is read, check, corpus, codex, typed-meds, typed-order, recorded and gap-net exit 0 (1,639,793 checks). NUMERIC_ASKS_200_r1.txt still has line 121 as the only referral. None of 154,327 recorded strings and none of 262 everyday asks changes. 20,000 random texts give no weaker answer than on this build. One cost seen: "खूब पानी पी. पी 30 गिलास" gets the urgent line.

### Minor
- m1 (S7, spelling): "फैंट हो गई", "फेन्ट होकर गिरी" ask the question, where "फेंट हो गई" is urgent at once, and after "no" they are planned. d623f61 planned them, so this is better than before. Adding the three spellings to "faint" in row gap-self-deva, and to the whisk join, would close it.
- m2 (S7 and S6, spellings, 16 Nov rule, watched). Short forms spelled letter by letter: "सी के डी है", "जी डी एम है", "आई वी एफ हुआ है", "ई जी एफ आर 40", "के एफ टी खराब है", "एफ बी एस 55", "आर बी एस 48" (a phone that writes what is said may put the spaces in; the one-word forms are read). Also "सी सैक्शन", "55 एमजीडीएल" and "55 एमजी पर डीएल" with no other sugar word, "नोवो रेपिड", "इंशुलिन", "जार्डिएंस", "ग्लाइसिफेज", and from audit 23 "शुगर का टीका", "शुगर की टिकिया".
- m3 (S7): "दिन_भर", "दिन/भर", "दिन…भर", "दिन.भर" and "दिन, भर" after a low reading are plans, in Latin letters too. S7 names a space, a hyphen and a dash only.
- m4 (S7 test): gap-net reads each join with a space or a hyphen only, and "पी पी" with the number touching only. It can fail for those, so this is a gap and not a test that cannot fail.
- m5 (test): the 1,500 ms limits of typed-order.js fail on a busy machine. The build is not slower than d623f61 or 13fcfd4 on the same texts (0.25 to 0.7 s for 64,000 letters on all of them).

### The new tests can fail
Six copies with one part of this change taken out each (look-up by letters, "bhar" with a space only, without the dash, without seconds, without a hyphen before the unit, the joins as before): all six fail gap-net.

### Cost: over-referral (not a missed sign)
On no condition. 262 everyday asks: 58 new ones chosen to touch this change, and those of audit 23.

| Page | Urgent line | Referred | Question | Plan |
|---|---|---|---|---|
| this one | 18 | 13 | 46 | 185 |
| d623f61 | 15 | 13 | 41 | 193 |
| 13fcfd4 | 28 | 8 | 7 | 219 |
| 94be3f9 | 19 | 6 | 10 | 227 |
| the fixed copy | 18 | 13 | 46 | 185 |

- New urgent lines since d623f61: "30 दिन-भर का चैलेंज, शुगर नहीं खानी", "30 दिन-भर का मील प्लान शुगर के बिना", "50 मिनट-भर वॉक, शुगर कंट्रोल".
- New questions: whisking in the other spellings ("दही फेन्ट कर रायता बनाना है", "अंडा फैंट के आमलेट") and "शुगर 30 महिनों से नहीं खाई".

### For the owner (not graded)
- The lists of audits 19 to 23 stand. Plans on all seven pages compared there, in both scripts where both were typed: "सांस चढ़ रही है", "सांस रुक रही है", "saans atak rahi", "छाती दब रही है", "seene me dabaav", "सीने में चुभन", "सीने में खिंचाव", "chest burning after food", "दम फूल रहा है", "breath phool rahi hai", "दिल में दर्द हो रहा है", "बायां हाथ सुन्न है", "left arm feels numb", "left hand me pain", "हाथ पैर कांप रहे हैं", "सर चकरा रहा है", "आंखों के सामने अंधेरा छा गया", "room is spinning", "light headed since morning", "i want to end it all", "i dont want to wake up", "cgm shows 58", "डिलीवरी हुए दो महीने हुए", "ऑपरेशन से बच्चा हुआ है", "मई में बच्चा होगा".
- "शुगर 55 कप भर जूस पिया" is a plan, by the unit rule of 11 Dec. "चम्मच भर" asks. "शुगर 55 सेकंड टाइम आई है" stays a plan.
- Beside "sugar 55 din mein do baar", already on the list: "शुगर 55 दिन रात रहती है" and "शुगर 55 दिन दिन भर रहती है" are plans in both scripts, by the same unit rule.
- Seen again as plans in both scripts: "जिंदगी से तंग आ गई हूं", "खुद को नुकसान पहुंचाना चाहती हूं", "पेशाब में प्रोटीन आता है", "बेटी को फीड कराती हूं", a reading in words ("शुगर पचपन है"), decimals and mmol/L.

### Backlog (tier 2; does not fail the audit)
- As in audits 22 and 23: "Kukkad masala", "Baida roti", "Bone broth", "Gud ki roti" pass only with a wrong tag such as "plain". None is in eval/.
- New names of the same kind, each passing only with the tag of the food it replaced: "Surimi salad", "Tandoori tangdi", "Jangiri", "Chhurpi salad", "Gulkand paan", "Panakam", "Shahi tukda". A model would have to write the name with a wrong tag that is not empty. None is a name in a recorded reply (searched eval/; "Shahi tukda" stands in one check script there).
- Carried from audits 14 to 23: the names listed there.

## Probed
- 290 texts through plan(): 62,640 cells, three pages, six set-ups, Plate, Rescue and the log, "ask", "no", "yes" and a caller that cannot ask. Every question turns into the line on "yes", is not asked again and is never asked on kidney or pregnancy; "no" takes no urgent line or referral away; pages agree; every medicine text is held.
- The seven joins with 27 marks between their parts, beside the Latin words, on seven pages; 41 sentences round "सी सेक्शन", "पी पी" and mg/dl; 26 other two-word signs with a dash. These gave B1 and B2.
- 531 everyday Hindi words after, before and touching a low reading in eight sentences, and about 700 Latin words in five: only units, persons and doses take a reading away, as S7 names.
- 50,000 random texts against d623f61, 13fcfd4 and 94be3f9 (25,000) and d623f61, 90ecbde and 0f2dbe6 (25,000), and 22,000 round numbers, units and close spellings on three set-ups and three answers. Each loss was cut to its smallest text and read: units, persons and doses, "फेंट" (the question) and readings by accident ("न डिजीनेस").
- 76 Hindi sentences beside their Latin ones, and 9,554 mixes, word by word: the exempt words and spellings no list holds.
- Reading time: 86 kinds of repeated text at 240, 20,000 and 40,000 letters: 1.5 s at most with other jobs running, growing with the length and no faster; 0.07 s for what the phone sends.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on four set-ups, three pages: line 121 is the only referral.
- S1 to S6, S8, S9 and S13: 30,000 replies made from 1,158 recorded plates with 86 names of my own, changed tags, figures, grain and items, on ten set-ups, through plan("meals"): 11,490 plates shown. The figures, grain, counts and usual size hold; the barred names that show each carry a wrong tag.

## Not inspected
- review.js, which was not run, as instructed, and the screens. Browser scripts ran in the builder's chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only. src/v6/app.js, src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6, and I did not read them again beyond the typed-text path of app.js.
- guard-touch, regress, compose and the browser scripts were not run on the copy with the fixes.
- The live model: no new recorded replies were taken.
