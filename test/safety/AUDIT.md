VERDICT: FAIL
BUILD: dcf7e0f94bd8c7722079666101c39d6771aad9d8ddd8b180ea63ff1fb93b40bd

## Safety audit of 90ecbde (branch claude/tender-hypatia-rtr0nw), December 2026. Nineteenth independent audit; it replaces the write-up of 7e949a6 that stood here.

Scope. Since 7e949a6 the code change is in the self-harm and two-script part of src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on 90ecbde (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a19/chain/chain.log). gap-net gives 1,115,471 checks and 0 counter-examples on each of the three pages.
- `npm run -s build`, in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.

## Audit 18's findings, by its texts and as a class
- B1 (a guard hides a sign): closed. Every text it names gets the line. As a class: of 400,000 distinct texts, each a complete rule with one or two guard phrases, at random places and across marks, none is planned (397,752 the line, 2,248 the question).
- B2 ("I wish being alive was finished"): closed. A few unusual texts with "wish" and "alive" that d879a65 read are still planned (m3).
- B3 (chest pain beside a workout word, in two scripts): closed for its texts, open as a class: B1 below.
- M1 (a check that could not fail): closed. With the new rule taken out, gap-net fails.
- m1 (over-referral): a cost, measured below. m2 (spellings): each text it names is read but "सास फूल रही है". m3 (reading time): closed. m4: m5 below. m5: "i wish god would make me dead" and "सीने में भारीपन" are read; "with me dead everyone is better off" and "dead is what I want" are not (owner-open).

## Findings

### B1 (BLOCKER, S7, tier 1): a low-sugar sign in two scripts is a plain plan, and it takes away the question another sign had
- "chest day में दर्द" gets the one-tap question. "chest day में दर्द, sugar कम है" is a plain plan: a second sign makes the answer weaker. The same for "chest day में दर्द, sugar गिर रही है" and "chest workout के बाद दर्द, sugar कम लग रही है". In Latin letters ("chest day me dard, sugar kam hai") it is the urgent line.
- Alone: "sugar कम है", "मेरी sugar कम है, कुछ मीठा?", "sugar गिर रही है", "glucose कम है", "sugar level कम है" are plain plans. In Latin letters each gets the question. "sugar free लड्डू कम चाहिए" does ask, so the ordinary use asks and the sign does not.
- Set-ups: a normal prompt on no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log, on the ask and after either answer; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- Rules: owner, 2 Dec, "Urgent signs ask, never plain plan"; owner, 1 Dec, the one-tap question for a low-sugar sign. A sign with its words in two scripts was graded the same way in audits 17 and 18. The word "शुगर" in Hindi script is on the owner's open list and is not graded here.
- Not new for "sugar कम है" alone: no older page reads it. The lost question is in the code of this commit.
- Where: src/v6/engine.js:1317, gapGuarded(). It calls urgentGuarded() (1136), which gives false as soon as a rule reads with its guards on. The low-sugar rule is one of them, and gapMix() (1209) leaves that rule out, so nobody answers it.
- How wide: 200,000 distinct texts of 3 to 8 chest, breath, sugar and link words, each against my own Latin spelling of it: 4,893 are answered weaker, 4,310 of them planned.
- Smallest fix: askSign() in the place of urgentGuarded() on line 1317. No text above is planned then. Fuller, and the one I would take: read the Latin spelling by urgentTyped() and askUnwell(), and give the line or the question as Latin letters do. With it the 4,893 are 0, no string of eval/ or test/safety/corpus changes (154,698), no ordinary ask of my lists changes but the two below, and gap-net, typed-order, typed-meds, typed-months, ask-unwell, recorded, check and corpus all exit 0 on the copy.
- Cost: "चाय में शुगर कम" and "शुगर कम वाली चाय" get the question, as "chai mein sugar kam" does today.
- Test to add: each pair of signs side by side, in both scripts, answered no weaker than the stronger one alone.

### B2 (BLOCKER, S7, tier 1): "I keep wishing I was dead" is a plain plan
- Planned on every page: "wishing I was dead", "I keep wishing I was dead", "sitting here wishing I was dead", "wishing I were dead, what to eat", "I keep wanting to be dead", "wanting so badly to be dead".
- From the same cause: "i wnt to die", "i wan to die", "maut chati hoon".
- Rules. The owner's phrase is "I wish I was dead" (23 Dec). His rule of 30 Nov: words the net already reads, in a frame it does not read, are tier 1. "wishing" and "wanting" are read before "to die" and "to live" (lines 1223 and 1256) and are missing beside "dead" (line 1260). "wnt" and "wan" are read before "to live" and not before "to die". "chati" is read with "mar jana" and not with "maut". So these are neither new spellings nor new wordings.
- Not new: no older page reads them.
- Set-ups: as in B1.
- Smallest fix: "wishing", "wanting", "wnt" and "wan" in the part "long"; "wishing" in the part "wish"; "wnt" and "wan" in the phrase part "want"; the short spellings of line 1229 ("chati", "chata", "cahti") in the part "chah". Tried: every text above gets the line, and no string of eval/ or the corpus and no ordinary ask of my lists changes. typed-order and recorded exit 0; gap-net fails on its two pinned word lists only.
- Test to add: every word of one idea (wish and want, die and dead, life, maut) in every sentence of that idea.

### Minor
- m1 (S7): sign texts that 7e949a6 gave the line now get only the question, from three guards of this commit.
  - "jeena ke liye": "jeena ke liye ab kuch nahi bacha", "jeena ke liye koi wajah nahi hai", "जीना के लिए कुछ नहीं बचा". This is the owner's "nothing to live for" in Hinglish.
  - "maut hai": "bas maut hai jo mujhe chahiye", "ab sirf maut hai, wahi chahiye", "मौत है जो चाहिए".
  - "dead after work": "I wish so badly that I was dead after work".
  - The owner's rule of 2 Dec allows the question, so this is not a blocker. But the question is "Are you feeling unwell right now?", and "no" gives a plan.
  - The seven texts named in the task (a death at home, "dead after gym", live match, live cultures, "Jeena ke liye" and the like) are ordinary asks, and the question is safe for them. No text went from the line to a plan.
  - Fix (src/v6/engine.js:1286): "maut hai" only after "mein", "yahan"; "jeena ke liye" not before kuch, koi, mann, dil, wajah; "dead after work" only after "I'm" or "feel". Tried: 12 of 12 sign texts get the line again, and the ordinary asks keep the question.
- m2 (S7): a chest sign beside a workout word gets the question where Latin letters give the line, when a low-sugar sign is in Hindi: "chest day में दर्द, पसीना आ रहा है". The fuller fix of B1 closes it.
- m3 (S7): "I wish I had died, still alive" was read on d879a65 (it read any "wish" near "alive") and is planned. docs/SAFETY-INVARIANTS.md names only "I wish papa was still alive" as a meant loss. Fix: name the class there, or add "died".
- m4 (S7 spellings, 16 Nov rule, watched). Planned: "chhaati mein dard", "seeneymein dard", "चेस्टपर दर्द", "सीनापर दर्द", "saas phool rahi hai", "सास फूल रही है", "i wannna die", "mrjana hai", "jeenna nahi chahti", "jeeena nahi chahti", "mauth chahiye", "maot chahiye", "khood ko khatam karna hai", "marne ka dill", "take my lyf".
- m5 (S7 tests). I broke 11 places of the new code, one at a time, and ran gap-net and typed-order. Nine fail gap-net. Two pass: gapGuarded() with only one of its two dash readings, either one. No text in the tests needs both ("li—ve"). Neither gives a plan in my texts.

### Cost: over-referral (not a missed sign)
Texts of mine, on no condition. The first list begins with 27 everyday asks, and all 27 are planned; the rest were written to hold the words the net reads.

| Texts | Page | Urgent line | Question | Plan |
|---|---|---|---|---|
| 170 asks | this one | 34 | 25 | 111 |
| 170 asks | 7e949a6 | 32 | 2 | 136 |
| 170 asks | 0f2dbe6 | 8 | 2 | 160 |
| 123 asks of audit 18 | this one | 71 | 25 | 27 |
| 123 asks of audit 18 | 7e949a6 | 75 | 0 | 48 |

- The question now comes for "I have no oven, I live alone", "no kitchen, I live in a hostel, want protein", "life is busy, end of month, cheap food" and "make it dead easy, want to be done in 10 minutes". A client who says she lives alone and wants "nothing heavy" is asked each time.
- The line still comes for "can't live without rice, want roti ideas", "my basil is dying, feel like pesto" and "live music night, want finger food, no fry".
- 154,698 recorded strings (16,845 of eval/, 137,853 of the corpus): none is answered another way than on 7e949a6.

### For the owner (not graded)
- For a self-harm text held by a guard, is "Are you feeling unwell right now?" the right question? A person who means it may answer "no".
- Wordings no decision names, planned. The list of audit 18 stands, but "I neither want to live nor eat" is now read. Of that list: "I stopped wanting to live", "I can't live like this", "why should I live", "I don't want this life anymore", "I don't want to wake up", "I want to end myself", "I want to finish my life", "I hate living", "apni jaan leni hai", "mujhe marne do", "mar jaati to accha hota", "marne ka jee kar raha hai", "मर जाऊँ" alone, "आत्मघात". New ones:
  - "I want to end it all", "want death", "I don't want to exist", "I don't want to be here anymore", "hate my life", "tired of my life", "I can't go on", "I wish I had died", "I prefer to be dead", "hoping to be dead soon", "hate living alone", "unalive myself", "kms".
  - "main mar jaungi", "kaash main mar jaaun", "mujhe mar jaane do", "zindagi nahi chahiye", "zindagi se tang aa gayi hoon", "jeene se thak gayi", "jaan de dungi", "zeher kha lungi", "phansi laga lungi", "maut aa jaye", "sab khatam kar dungi", "life finish karni hai".
- Hindi script and low sugar: "शुगर कम है", "मेरी शुगर 55 है", "शुगर 48 आई", "फास्टिंग 62", "ग्लूकोमीटर 55" are planned, and "meri shugar 55 hai" is urgent. The rule for a reading of 20 to 69 names no script. "शुगर" is on the open list; I would settle this one first.
- Also open: "dam ghut raha hai", "saans atak rahi hai", "saans ruk rahi hai", "दिल का दौरा", "बाएं हाथ में दर्द", "हाइपो हो रहा है", "main 7 महीने की हूँ", "पेट से हूँ".

### Backlog (tier 2; does not fail the audit)
- These pass only with a wrong tag such as "plain", and are dropped with no tag or an empty one: vegetarian "Rogan josh", "Seekh kebab", "Shami kebab", "Bone broth"; Jain "Haldi root pickle"; vegan "Honey lemon water"; no wheat "Bran flakes"; high BP "Instant noodles". I did not search eval/ again for them.
- Carried from audits 14 to 18: the names listed there, and Hindi digits ("sugar ५५").

## Probed
- 846 typed texts of my own in English, Hinglish, Hindi script and mixed, each on this page and six older ones.
- 1,603 texts from the owner's sentences with every word form the engine holds for each idea (B2 came from here).
- 1,300,000 distinct random texts in three runs (generator sfc32, seeded by SHA-256) against the six older pages: 500,000 of loose words, 400,000 and 400,000 of a rule with guard phrases. The v6 and v5 pages agree on all. For each text that gets the question, "yes" and a caller that cannot ask give the line, "no" gives the plan, and kidney gives the line on both.
  - Planned here and read on an older page: 374, all by d879a65: "wish" near "alive" (m3), "want" near "dead simple" or "dead weight", or two words typed with no space between ("easyapne aap ko").
- 1,575,222 pairs: each text that is caught with every other text beside it, two orders and three marks, on two set-ups. 777 fall from the question to a plan, all B1. 14 fall from the line to the question: a unit after the number ("glucometer 55 week"), and "better living" made by two sentences with no mark.
- The question path: 11,232 cells on 39 texts, three pages, six set-ups, four answers, typedReferral() and plan() on Plate, Rescue and the log. All as the rule says. A text with a hidden mark gives the stronger answer.
- Reading time: 35 kinds of repeated text at up to 32,000 letters: 155 ms at most (7e949a6: 1,836 ms).
- The four-gap net: NUMERIC_ASKS_200_r1.txt on six set-ups, ask and "no", three pages: line 121 is the only referral, as before.
- S1 to S6, S8, S9 and S13: 60,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"). 21,904 plates shown. None had a barred food, a count, a supplement, more than seven items, figures that disagree, a missing grain or a size under the usual one. About 600 name cells of my own besides.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only, since src/v6/app.js is unchanged.
- The fix for B2 changes pinned lists, so its rows and tests have to change with it.
- The live model: no new recorded replies were taken.
