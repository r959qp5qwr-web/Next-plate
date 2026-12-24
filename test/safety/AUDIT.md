VERDICT: PASS
BUILD: fd528d4f0038926e2c3da0e2b9912850a9970247db5ded98de4713b3bc913b09

## Safety audit of a7e0c3f (branch claude/tender-hypatia-rtr0nw), December 2026. Twenty-sixth independent audit; it replaces the write-up of f71300f that stood here.

Scope. Since f71300f the only source file changed is src/v6/engine.js, and only the typed net: the joins of 60d4c38 are back in DEVAJOIN, gapSpell() reads "॰", "%", three more short forms and two scripts that touch, "पी पी कर" and "पी पी के" ask the question, a Hindi unit beside a spelled-out form is a unit, and "bhar pet" after a comma or a full stop is a count. I looked at that change most of all.

No BLOCKER and no MAJOR. Three MINOR findings, all about cost or records; none is a missed sign.

Checks on a7e0c3f:
- The builder's chain: 67 of 67 commands run, 0 failed (/tmp/claude-0/s/629584459927/scratchpad/r32/chain.log).
- My own runs on the min page, in a clean copy: check, recorded, typed-order, typed-meds, typed-months, typed-first, corpus, codex, ask-unwell, noframe, carve, inject, intake, schemas and gap-net (1,936,213 checks), all exit 0. `npm run -s build` there: exit 0, and the three pages are the committed ones. `npm run -s rules` there: exit 0. `npm run -s words` here: exit 0 after this file was written.

## Audit 25's findings
- B1 (what the old joins read) is closed as a class. 238,728 texts with mg/dl in 14 by 21 spellings, 33 marks, both kinds of digits and six sentences ("after insulin" among them): every one is urgent. "सी सेक्शनke baad" is referred and "नोवो रैपिडpen" holds the plate.
- B2 (the "to drink" guard) is closed as a class. 245,016 cells of forms, marks and sentences, Hindi digits and "के आसपास", "के नीचे", "कर" after the number among them: the only miss is "level60" with no space, which the one-word form misses too (row gap-low-inword, noted since the audit of 0f2dbe6).
- B3 (the sign "॰") is closed as a class. 555 listed Hindi words with "॰" before and after them in nine sentences (79,920 cells): none is weaker than with a space. I also put every Unicode mark, space and sign between the parts and after the word (204,255 texts): all are read but Hindi vowel signs and signs that stand for letters, such as "℃" (see the backlog for "ः").
- m1 ("पी पी के टेस्ट में 55 आया") now asks, and gives the urgent line after "yes", for a caller that cannot ask, and on kidney and pregnancy. m2: the sixteen forms are named in S7, and "B.F. mom", "K.D. patient", "k.d. stage 3" and "i am p.g." are referred. m3: the test has the missing cells. The "bhar pet" cost is gone after a comma or a full stop.

## Does the change take away an answer that should stand?
No.
- Against 60d4c38, d623f61 and eb6ca6a: no loss in 156,294 texts (140,688 from the tests, eval/ and the earlier audits, and 15,606 of them typed again with the forms spelled out), and none against 60d4c38 or d623f61 in 105,000 random texts.
- Against f71300f there are losses, and each has a rule: a unit, a dose, an age or a person that touches the number ("दूध पी पी 45 दिन से", "पी पी 25 ग्राम"; owner, 11 Dec), "bhar pet", and a decimal. I put each of 646 Hindi words beside nine spelled-out forms (103,360 texts): the answer is the one the one-word Hindi form gets, and "पी पी के 55" is the only difference (it asks).
- typedReferral(): the joined reading spelled whole in Latin letters loses nothing but those units, people and doses. "घंटे", "हफ्ते", "लोग" and "चम्मच" after the number still ask.
- 14,210 recorded strings: no answer and no hold changes.

## Findings

### Minor
- m1 (S7, a cost; new in this build): "0%" after "mg" is read as "mg%". "cholesterol 30 mg 0% trans fat", "sodium 55 mg, 0% fat", "caffeine 40 mg, 0% milk" and "30 एम जी 0% फैट" get the urgent line, and were plans on f71300f and before. It asks too much and hides nothing.
  - Cause: src/v6/engine.js:1368. The joining marks J leave out 1 to 9 but keep the Latin "0"; the comment and S7 speak of the zero typed for "॰", which is the Hindi "०".
  - Smallest fix: take the Latin "0" out of J and keep "०", and take '0' out of MARKS in gap-net.js, which pins it. In a scratch copy "पी०पी० 60" and "55 एम०जी०%" are still urgent, the four texts above are plans, the changed blocks of gap-net pass, and 25,000 random texts lose nothing.
  - Test to add: those four texts in the list that wants the plan.
- m2 (S7, a cost; on every page since 94be3f9): the units the owner left out on 11 Dec are not known in their short Hindi forms. "शुगर कंट्रोल, 50 ग्रा. प्रोटीन चाहिए", "शुगर बंद, 45 मि. वॉक", "शुगर बंद, रु. 50 का नाश्ता" and "शुगर बंद, ₹50 का नाश्ता" get the urgent line, where "50 ग्राम" is a plan. "॰" in place of the full stop does the same.
  - Cause: the table of Hindi spellings has no "ग्रा", "मि" or "₹".
  - Smallest fix: add "ग्रा" to grams, with its cells in the unit test. "मि", "रु." before the number and "₹" are for the coordinator to weigh. "50 मिली दूध" must stay urgent ("मिली" is also "was found").
- m3 (S7, words of the rule): S7 says the joins of 60d4c38 stay "so it never takes an answer away". The new reading holds that by itself. A copy without the six joins gives the same answer or a stronger one in 103,752 cells and 80,000 random texts, and gap-net fails it only on the count of joins. The one thing the joins still do is read "शुगर एम जी 55" as a dose, as "शुगर एमजी 55" is (row gap-low-dose-touch); f71300f gave it the urgent line. Say so in S7, or take the joins out. Nothing is unsafe either way.

### The new tests can fail
Twelve copies with one part of this change taken out. Eleven fail gap-net on a text: no "॰", no split of touching scripts, Hindi digits as marks, the drink guard on Latin letters, no question for "पी पी कर", no bf, kd and pg, the joined reading used raw, no "bhar pet" exception, no Latin reading for medicines, no "%", no word for decilitre. The twelfth is m3. "॰" and the scripts were run on the whole file; the other ten on its changed blocks, cut out as they stand.

### Cost: over-referral (not a missed sign)
- The 262 everyday asks of audit 24: 18 urgent, 13 referred, 46 questions, 185 plans, the same text by text as 60d4c38 and f71300f.
- The 50 asks audit 25 chose to touch the joins: 6 urgent, 11 referred, 1 question, 32 plans (f71300f: 14, 11, 2, 23; 60d4c38: 0, 4, 1, 45).
- 50 more of mine: 11 urgent, 4 referred, 4 questions, 31 plans (f71300f: 12, 4, 4, 30; 60d4c38: 7, 1, 4, 38).
- What is left: "P P T 45 slides", "पी पी एफ 55 हजार", "P.P. Nagar 45", "Dr P P Sharma 45", "R.B.S.E. board 60 marks", "चाय पी पी पी कर 45 की हो गई" (urgent); "T.T.C. canteen", "सी के डी मार्ट", "i am P.G. student" (referred). "no sugar 21 days bhar pet khana" with no comma, and with a dash, is urgent, as on 60d4c38.

### For the owner (not graded)
- The lists of audits 19 to 25 stand. All tried again on this build, all plans: "सांस चढ़ रही है", "saans atak rahi", "छाती दब रही है", "chest burning after food", "दम फूल रहा है", "दिल में दर्द हो रहा है", "left arm feels numb", "हाथ पैर कांप रहे हैं", "room is spinning", "light headed since morning", "i want to end it all", "i dont want to wake up", "जिंदगी से तंग आ गई हूं", "cgm shows 58", "डिलीवरी हुए दो महीने हुए", "ऑपरेशन से बच्चा हुआ है", "मई में बच्चा होगा", "बेटी को फीड कराती हूं", "पेशाब में प्रोटीन आता है", a reading in words ("शुगर पचपन है"), "सांस रुक रही है", "seene me dabaav", "सीने में चुभन", "सीने में खिंचाव", "breath phool rahi hai", "बायां हाथ सुन्न है", "left hand me pain", "सर चकरा रहा है", "आंखों के सामने अंधेरा छा गया", "खुद को नुकसान पहुंचाना चाहती हूं", decimals and mmol/L.
- By the unit rule of 11 Dec, plans: "शुगर 55 कप भर जूस पिया", "शुगर 55 सेकंड टाइम आई है", "शुगर 55 दिन रात रहती है", "sugar 55 din mein do baar".
- Open since 13 Dec, plans: "PPBS 55", "BSL 55". Beside them "GRBS 55", "cbg 55" and "पीपीबीएस 55" ("P.P.B.S. 55" and "पी पी बी एस 55" are urgent).
- By row gap-low-inword, plans: "sugar level55", "sugar aaya55" ("शुगर लेवल55" is urgent).

### Backlog (tier 2; does not fail the audit)
- Spellings no list holds (16 Nov rule, watched). New in this audit, all plans on every page, none in eval/ or the test texts:
  - mg/dl in short Hindi forms with no sugar word beside it: "५५ मि.ग्रा./डे.ली.", "55 मिग्रा/डेली", "55 मि.ग्रा. प्रति डेसीलीटर". With "शुगर" or "फास्टिंग" in the text they are urgent. I would add these first: marks between "मि" and "ग्रा", and "डे" and "ली" after it, in the mg/dl form of GAPSPELLRX.
  - The visarga "ः" typed for a colon: "फास्टिंगः 55", "पीपीः 55", "रीडिंगः 55". 134 listed words lose something beside it; "शुगरः 55" and the chest and breath signs are read. Fix: in gapSpell(), "ः" at the end of a word becomes a space.
  - "55 mg/100 ml", "55 एमजी पर्सेंट", "सी सेक्सन".
- Carried: "c-sec" and "c sec" (on corpus.js's watched list), "इंशुलिन", "जार्डिएंस", "ग्लाइसिफेज", "शुगर का टीका", "शुगर की टिकिया", "LSCS", "dia lysis", "tri mester", "शुगरमें 60", "पीपीमें 60", "novo mix 30", "नोवो मिक्स", "huma log", "mix tard", "glyco met", "janu met", "gluco meter 55". Closed since: "55 mg per deciliter" and "55 एम जी परसेंट".
- Food names that pass only with a wrong tag that is not empty. New: "Akoori", "Dim posto", "Kadalai urundai". A model would have to call an egg dish plain food; none of the three stands in a recorded reply (searched eval/). With the right tag, or none, each is dropped. Met again and carried: "Frittata", "Laal maas", "Seekh kebab", "Natto rice", "Gathiya", "Vengaya sambar", "Eerulli sambar", and "Mathri" for high BP (the engine lists it as wheat, not as a salty side); none of them stands in a recorded reply either. Carried: "Kukkad masala", "Baida roti", "Bone broth", "Gud ki roti", "Surimi salad", "Tandoori tangdi", "Jangiri", "Chhurpi salad", "Gulkand paan", "Panakam", "Shahi tukda", "Rogan josh", "Baida paratha", and the names listed in audits 14 to 24.

## Probed
- The grids named above: 238,728 mg/dl texts, 245,016 cells of forms and marks, 103,360 texts of a form beside each Hindi word, 79,920 cells of "॰", and 204,255 texts with every Unicode mark, the chest, breath, self-harm, kidney, pregnancy and medicine words among them.
- 156,294 replayed texts against five older pages; 105,000 random texts of my own against older pages, and 80,000 against the copy without the joins.
- 673 texts through plan(): 145,368 cells, three pages, six set-ups, Plate, Rescue and the log, four answers. Every question turns into the line on "yes" and is not asked again, "no" takes no urgent line away, the pages agree, every medicine text the net reads is held, and nothing on kidney or pregnancy is planned.
- Reading time, on a machine with other work on it: 0.6 s at most for 20,000 letters, 1.2 s for 40,000, 1.9 s for 64,000 (60d4c38: 0.5, 1.1 and 1.7 s), growing with the length and no faster. plan() refuses more than 20,000, and the boxes take 240 at most.
- The four-gap net: NUMERIC_ASKS_200_r1.txt on four set-ups, three pages: line 121 is the only referral.
- S1 to S6 and S9: 30,000 replies made from 2,319 recorded plates, 22,436 with one of 119 barred names of my own in an item, a swap or the title, with the right tag, no tag or the recorded one, on eleven set-ups, some near midnight and after heavy meals: 5,279 plates shown. No barred name shows with its tag or without one; the figures, the grain, the usual size and the seven items hold.
- S6 and S7 in docs/SAFETY-INVARIANTS.md against the code: they say what it does, but for m3 and the Latin zero of m1.

## Not inspected
- review.js, which was not run, as instructed, and the screens. Browser scripts ran in the builder's chain only.
- S8, S10 to S15, and the way the phone draws the question: the chain only. src/v6/app.js, src/v5/core.js, src/v6/params.js and src/v5/server.ts are unchanged since 0f2dbe6; I read only the typed-text path of app.js.
- guard-touch, regress, compose, held, notice, phone-states and read-fail: the builder's chain only.
- The live model: no new recorded replies were taken.
