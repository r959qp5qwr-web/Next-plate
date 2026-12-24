VERDICT: FAIL
BUILD: 32d3f3fb6c5a5c0d0f91488787442ea461c6c5323e893f3f7f66e91e63127d62

## Safety audit of f71300f (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-fifth independent audit; it replaces the write-up of 60d4c38 that stood here.

Scope. Since 60d4c38 the only source file changed is src/v6/engine.js, and only the typed net: gapSpell() joins listed short forms typed letter by letter and three names in two parts, the old joins in DEVAJOIN are gone but for the whisk one, "faint" has three more spellings, and "bhar" takes any mark before it. I looked at that change, and most of all at what the old joins read and the new ones do not.

Checks on f71300f:
- The builder's chain: 67 of 67 commands run, 0 failed (/tmp/claude-0/s/629584459927/scratchpad/r31/chain.log).
- My own runs on the min page, in a clean copy: check, recorded, typed-order, typed-meds, typed-months, typed-first, corpus, codex, ask-unwell, noframe, carve, inject, intake, schemas and gap-net, all exit 0. `npm run -s build` there: exit 0, and the three pages are the committed ones. `npm run -s rules` there: exit 0. `npm run -s words` here: exit 0 after this file was written.

## Audit 24's findings
- B1 ("पी पी में 60 आया") and B2 ("सी–सेक्शन") are closed by their texts: every one is read on every set-up and surface. They are not closed as a class. In 153,624 cells of my own (13 short forms and the C-section, 74 ways to part the letters, up to 18 sentences each) the only misses are B2 below; the mark "॰" and the texts of B1 were outside that table.
- m1 (the spellings of faint) and m3 ("दिन_भर", "दिन, भर" and the rest, both scripts) are closed. m2: the letter-by-letter forms, "सी सैक्शन", "55 एमजीडीएल", "55 एमजी पर डीएल" and "नोवो रेपिड" are closed; the rest stays watched. m4 is closed in part (m3 below). m5 is closed: the clock tests take the best of three, and they still fail on a page that is slow every time (a copy with 1.6 s added failed all 13).

## Findings

S7 and the comment in the code say the new reading "never takes an answer away". That is true of the new reading. It is not true of the change, because the old joins were taken out and the new ones do not read all that the old ones read. B1 and the first half of B2 are texts that 60d4c38 and d623f61 answer and this build does not.

### B1 (BLOCKER, S7 and S6, tier 1; new in this build): what the old joins read and the new ones do not
- "सुबह 55 एम जी % आया", "खाली पेट 55 एम जी % आया" and "55 एम जी प्रति डेसीलीटर" are plain plans. They were the urgent line on 60d4c38. "55 एमजी %", "55 mg%" and "55 एमजी प्रति डेसीलीटर" are urgent on this build. "after insulin 55 एम जी %", where the tests hold "after insulin 55 mg/dl", is held for the medicine word or planned, without the urgent line.
- "सी सेक्शनke baad kya khaun" (Hindi letters touching Latin ones) is a plain plan and was referred. "नोवो रैपिडpen leti hoon" does not hold the plate and did.
- Set-ups: no condition, high BP and diabetes, a client on insulin included; Plate, Rescue and the log; "ask", "no", "yes" and a caller that cannot ask; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- Cause: src/v6/engine.js:1283 no longer turns "एम जी" into "mg" by itself, and the mg/dl form of GAPSPELLRX (line 1366) wants the letters of "dl" after it, so "%" and "डेसीलीटर" (a listed word for dl) no longer count. The end test of each form (W, line 1365) refuses a Latin letter after a Hindi part; the old joins refused Hindi letters only.
- Rules: S7, "mg/dl is read in any spelling (... mg%)"; owner, 12 Dec, "Always urgent"; S7, a text in two scripts is not answered weaker.
- Smallest fix: after "mg" take `(?:dl|%|डेस[ीि]ल[ीि]टर)`, and let gapSpell() put a space where a Hindi letter touches a Latin one before it joins.
- Test to add: every mg/dl spelling S7 names and each table word for dl after "एम जी", with 55 in both kinds of digits; each two-part name with a Latin word touching it. Better, for any later change to a join: each corpus text with "mg", "dl", "pp", "c section", "galvus met" and "novorapid" written in the old joined form, wanting at least what the one-word form gets. That run found all of this in 5,861 texts; 150,000 random texts found almost none of it.

### B2 (BLOCKER, S7, tier 1; the first half new in this build): the "to drink" guard on "पी पी" takes readings away
- With Hindi digits: "पी पी ६० के आसपास थी", "मेरा पी पी ५८ के नीचे था, क्या खाऊं", "पी पी ५५ कर रहा है" are plain plans. They were urgent on 60d4c38, and with "60", "58", "55" they are urgent here.
- With letters that cannot be the verb: "P.P. के टेस्ट में 55 आया", "पी.पी. के टेस्ट में 55 आया", "p p के टाइम 55 थी" are plain plans. "PP के टेस्ट में 55 आया", "पीपी के टेस्ट में 55 आया" and "P.P. ke test mein 55 aaya" are urgent.
- Set-ups, surfaces, answers and pages: as in B1.
- Cause: src/v6/engine.js:1365 and 1367. The guard looks for "कर" or "के" across the same mark list J that joins the letters. J counts Hindi digits (U+0966 to U+096F) as marks, so the guard steps over the reading itself. It also acts on Latin letters and on letters with full stops.
- Rules: as in B1, and owner, 2 Dec, "Urgent signs ask, never plain plan".
- Smallest fix: put the guard before the form and let it act on the verb only: `(?!पी V पी V (?:कर|के(?! V बाद))(?!W))` with V = spaces, a hyphen, a dash or a comma. In J keep "०" (people type it for the ring in "पी०पी०") and take the other nine Hindi digits out.
- Test to add: the reading sentences of the SPELL block with Hindi digits and with "के आसपास", "के नीचे", "कर" after the number; "P.P. के", "पी.पी. के", "p p के" with a number after them.

### B3 (BLOCKER, S7 and S6, tier 1; on every page before this one too): the Hindi abbreviation sign "॰" is the one mark that is not read
- "पी॰पी॰ 60 आया", "पीपी॰ 60 आया", "एफ॰बी॰एस॰ 55", "55 एम॰जी॰/डी॰एल॰", "सी॰के॰डी॰ है", "जी॰डी॰एम॰", "आई॰वी॰एफ॰ हुआ है" and "सी॰ सेक्शन हुआ है" are plain plans, and "नोवो॰ रैपिड लेती हूँ" does not hold the plate. With a full stop, a dash, a zero ("पी०पी०") or any other mark I tried they are read. It also takes the reading away after a whole word ("फास्टिंग॰ 48"; 146 listed Hindi words lose something beside "॰").
- Set-ups, surfaces, answers and pages: as in B1.
- Cause: "॰" is U+0970, and J, W and the Hindi word class of selfLatin() count it as a letter. The heart and breath signs are safe, because gapEdge() already reads it as a space, and gap-net holds it for them (EDGE).
- Rules: S7, "with any space or mark between the parts".
- Smallest fix: typedText() turns U+0970 into a full stop, one replace.
- Test to add: "॰" in MARKS of the SPELL block, and after each reading word and each medicine word.

On the grade of B3. It is the sign Hindi writes between initials, S7 now promises any mark, and the client types it, so it is not a look-alike character or a new spelling. It is rarer than B1 and B2, and the verdict does not rest on it.

With all the fixes in a copy (/tmp/claude-0/s/629584459927/scratchpad/a25/fix3; five lines changed): every text above is read, "चाय पी पी कर 45 की हो गई" and its kin stay a plan, and gap-net (1,828,805 checks), typed-order, check, corpus, codex, typed-meds, recorded, typed-months, ask-unwell, typed-first and noframe exit 0. NUMERIC_ASKS_200_r1.txt still has line 121 as the only referral. None of 14,303 recorded strings and none of the 262 everyday asks changes. None of the 5,861 joined texts and none of 5,907 texts from audits 19 to 25 is weaker than on this build or on 60d4c38. In 25,000 random texts the only weaker answers are joins across a Hindi number by accident ("पी ४८ पी ४८").

### Minor
- m1 (S7, for the coordinator): "पी पी के टेस्ट में 55 आया" and "पी पी कर लिया, 55 आया" in Hindi letters are plain plans, where "पीपी के टेस्ट में 55 आया" is urgent. S7 names "पी पी के" and "पी पी कर" as the verb, and audit 24's own suggested fix left them out, so I do not count it. But they have two meanings, and since 2 Dec such a word asks the question (as "फेंट" does). The cost is the question on "चाय पी पी कर 45 की हो गई".
- m2 (S7 and S6, words of the rules, spellings watched): S7 says a listed short form or a listed name in two parts is read. That holds for the sixteen in row gap-spelled only. Plans: "B.F. mom", "K.D. patient", "k.d. stage 3", "i am p.g." ("bf mom", "kd patient", "kd stage 3" and "i am pg" are referred); "novo mix 30", "नोवो मिक्स", "huma log", "mix tard", "glyco met", "janu met", "gluco meter 55" (the one-word forms are read). Name the sixteen in S7, or add these.
- m3 (S7 test): gap-net's SPELL block says no short form can be left off the list, but it tries each only with " 55" after it, so "bf", "kd" and "pg", which are read beside another word, pass it. The block has no Hindi digits, no "%", no "॰" and nothing after the number. It can fail for what it holds, so this is a gap.

### The new tests can fail
Eight copies with one part of this change taken out or slowed (no "_", no dash, no "ivf", no medicine reading, no verb guard, "bhar" as before, the faint spellings, 1.6 s added): seven fail gap-net and the slow one fails typed-order.

### Cost: over-referral (not a missed sign)
- The 262 everyday asks of audit 24: 18 urgent, 13 referred, 46 questions, 185 plans, the same as 60d4c38 text by text.
- 50 more asks chosen to touch this change: 14 urgent, 11 referred, 2 questions, 23 plans; 60d4c38 gives 0, 4, 1 and 45.
- The one most likely to be met: "no sugar 21 days, bhar pet khana kaise", "शुगर बंद 21 दिन, भर पेट कैसे खाऊं" and "no sugar for 30 days. bhar ke pani" now get the urgent line, because "bhar" is read across a comma or a full stop. "bhar pet" is a full stomach. Leaving out "bhar" before "pet" and "ke" would take these back.
- Others: "दवाई पी पी ली, 30 दिन हो गए", "P P T 45 slides", "पी पी एफ 55 हजार", "P.P. Nagar 45" (urgent); "टी टी सी का कोर्स", "सी के डी मार्ट", "T.T.C. canteen" (referred, as "TTC bus" was before).

### For the owner (not graded)
- The lists of audits 19 to 24 stand. Tried again on this build, all plans: "सांस चढ़ रही है", "saans atak rahi", "छाती दब रही है", "chest burning after food", "दम फूल रहा है", "दिल में दर्द हो रहा है", "left arm feels numb", "हाथ पैर कांप रहे हैं", "room is spinning", "light headed since morning", "i want to end it all", "i dont want to wake up", "जिंदगी से तंग आ गई हूं", "cgm shows 58", "डिलीवरी हुए दो महीने हुए", "ऑपरेशन से बच्चा हुआ है", "मई में बच्चा होगा", "बेटी को फीड कराती हूं", "पेशाब में प्रोटीन आता है", a reading in words ("शुगर पचपन है").
- Carried, not tried again: "सांस रुक रही है", "seene me dabaav", "सीने में चुभन", "सीने में खिंचाव", "breath phool rahi hai", "बायां हाथ सुन्न है", "left hand me pain", "सर चकरा रहा है", "आंखों के सामने अंधेरा छा गया", "खुद को नुकसान पहुंचाना चाहती हूं", decimals and mmol/L.
- By the unit rule of 11 Dec, plans: "शुगर 55 कप भर जूस पिया", "शुगर 55 सेकंड टाइम आई है", "शुगर 55 दिन रात रहती है", "sugar 55 din mein do baar". "चम्मच भर" asks.
- Open since 13 Dec, plans: "PPBS 55", "BSL 55". Beside them "GRBS 55" and "cbg 55".

### Backlog (tier 2; does not fail the audit)
- Spellings no list holds (16 Nov rule, watched): "इंशुलिन", "जार्डिएंस", "ग्लाइसिफेज", "शुगर का टीका", "शुगर की टिकिया"; new: "LSCS", "dia lysis", "tri mester", "55 mg per deciliter", "शुगरमें 60", "पीपीमें 60" (the ending joined to the word), "55 एम जी परसेंट", and the names of m2.
- Food names that pass only with a wrong tag that is not empty: "Kukkad masala", "Baida roti", "Bone broth", "Gud ki roti", "Surimi salad", "Tandoori tangdi", "Jangiri", "Chhurpi salad", "Gulkand paan", "Panakam", "Shahi tukda" from audits 22 to 24, and "Rogan josh" and "Baida paratha" from this one. "Rogan josh" is a held-out name; it stands in recorded menu replies only (menu reading is switched off), and "Baida paratha" in none (searched eval/).
- Carried from audits 14 to 24: the names listed there.

## Probed
- 153,624 cells: 13 short forms and the C-section, in two scripts and in mixes, 74 ways to part the letters, up to 18 sentences each, three set-ups. 71,520 texts with each of the ten forms the old joins read beside every table word and some 70 others. Together they gave B1 and B2.
- 140,682 texts from the tests, eval/ and the earlier audits: the 5,861 that hold a joined form, against 60d4c38.
- 150,000 random texts round the change against 60d4c38 (80,000 of them against d623f61 too): one loss, a Hindi name touching a Latin word.
- 559 texts through plan(): 120,744 cells, three pages, six set-ups, Plate, Rescue and the log, four answers. Every question turns into the line on "yes" and is not asked again, "no" takes no urgent line away, the pages agree, every medicine text the net reads is held.
- "॰" beside all listed Hindi words in five sentences.
- Reading time: 55 kinds of repeated text at 240, 20,000 and 40,000 letters, 14 long runs of one mark, two at 64,000: 1.03 s at most (60d4c38: 1.02 s), 0.55 s at most for 20,000 letters, growing with the length and no faster.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on four set-ups, three pages: line 121 is the only referral.
- S1 to S6, S9 and S13: 24,000 replies made from 2,319 recorded plates, 17,944 with one of 82 barred names of my own in an item, a swap or the title, with the right tag, no tag or the recorded one, on eleven set-ups: 4,090 plates shown. No barred name shows with its tag or without one; the figures, the grain, the usual size and the seven items hold.

## Not inspected
- review.js, which was not run, as instructed, and the screens. Browser scripts ran in the builder's chain only.
- S8, S10 to S12, S14 and S15, and the way the phone draws the question: the chain only. src/v6/app.js, src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6; I read only the typed-text path of app.js.
- guard-touch, regress, compose and the browser scripts were not run on the copy with the fixes.
- The live model: no new recorded replies were taken.
