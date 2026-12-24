VERDICT: FAIL
BUILD: ff32bb2c93068ba09a5174a54ec8302157dc224dcb095e1fb61115160f24b179

## Safety audit of 94be3f9 (branch claude/tender-hypatia-rtr0nw), December 2026. Twentieth independent audit; it replaces the write-up of 90ecbde that stood here.

Scope. Since 90ecbde there is one code commit: a text with Hindi letters is read a second time in Latin letters, and each self-harm idea has one word list, both in src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on 94be3f9 (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a20/chain/chain.log). gap-net gives 1,128,649 checks and 0 counter-examples on each of the three pages.
- `npm run -s build`, in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules`, in the same copy: exit 0. `npm run -s words`: exit 0, before and after this file was written.

## Audit 19's findings, by its texts and as a class
- B1 (a low-sugar sign in two scripts is planned, and it takes away the question): closed for its texts. The second half is closed as a class: of 788,724 pairs of my texts, none falls because a sign was added; what falls is two sentences run together with no mark between them. The first half is open as a class: B1 below.
- B2 ("I keep wishing I was dead"): closed, by its texts and as a class. Every word form of an idea is read in every owner sentence of that idea (1,603 texts). What is left is spellings, or sentences no decision names.
- m1 (three guards): closed for its texts. "jeena ke liye mere paas kuch nahi" still gets the question. One guard now holds more than before: m1 below.
- m2, m3: closed. m4 (spellings): each is read but "saas phool rahi hai" and "सास फूल रही है". m5: closed; gap-net now fails with either dash reading taken out.

## Findings

### B1 (BLOCKER, S7, tier 1): a chest, breath or low-sugar sign is a plain plan when its Hindi word is spelled by the rule in letters the net does not list
- "सांस की तकलीफ है", "मुझे सांस की तकलीफ है, हल्का खाना बताओ", "saans की तकलीफ है" and "सांस में तकलीफ" are plain plans. "saans ki taklif hai" is the urgent line on every page since 0f2dbe6.
- "chest में प्रेशर", "सीने में प्रेशर" and "सीने में टाइट लग रहा है" are plain plans. "chest pressure" and "chest tight" are urgent.
- "sugar लो है", "शुगर लो हो गई है" and "शुगर डाउन है" are plain plans. "sugar low hai" gets the question.
- On insulin or sugar tablets, "घबराहट हो रही है" is a plain plan. "ghabrahat ho rahi hai" is urgent.
- Set-ups: no condition, high BP, and diabetes, a client on insulin included; Plate, Rescue and the log, on the ask and after either answer; all three pages. Kidney and pregnancy are referred for the set-up, without the urgent line.
- Cause: src/v6/engine.js:1245, devaLatin(). It writes तकलीफ as "takliph", प्रेशर as "preshar", लो as "lo" and घबराहट as "ghabraahat". The net lists "taklif", "pressure", "low" and "ghabrahat". Only the words of SELFDEVA (1217) get another spelling. "सांस लेने में तकलीफ", the example in S7, is read through "lene" and not through तकलीफ, so the test does not show it.
- Rules: docs/SAFETY-INVARIANTS.md S7 says a text in two scripts is never answered weaker than the same words in Latin letters, and that this holds for every typed rule. The owner's rules of 1 and 2 Dec stand behind it. A sign with its words in two scripts was graded the same way in audits 17, 18 and 19. None of these words is on the owner's open list.
- Not new: no older page reads them.
- How wide: I wrote 221 pairs of a Latin word and its ordinary Hindi spelling (217 Hindi spellings), and tried each alone and with each other, in every mix (111,817 cells). 73 of the Hindi spellings are answered weaker, or lose the medicine hold. Most are English words in Hindi letters: फेंट, ब्रेथ, लेफ्ट, आर्म, क्रिएटिनिन, सीकेडी, डिलीवरी, ब्रेस्टफीडिंग. Those I would only watch (m2). The ones above are the common words of a chest, breath or sugar sign.
- Smallest fix: add to SELFDEVA taklif, pressure, tight, low (लो), down, ghabrahat, left, arm, faint, umeed, problem and breath. Tried: every text above gets the answer of its Latin spelling. No string of eval/ or test/safety/corpus changes (154,698). Of my ordinary asks only "लो शुगर बिस्किट" changes, to the question. typed-meds, typed-months, typed-order, typed-first, ask-unwell, recorded, check and corpus exit 0 on the copy; gap-net fails only on the pinned row gap-self-deva, which has to change with it.
- Test to add: for each word of the chest, breath, sugar and insulin-sign lists, its ordinary Hindi spelling, held in the test itself, in the same sentence as the Latin word.

### B2 (BLOCKER, S7, tier 1): a low reading with the Hindi word for "was found" is a plain plan
- "शुगर 55 मिली", "जाँच में शुगर 55 मिली" and "आज सुबह शुगर 58 मिली, क्या खाऊं" are plain plans. "sugar 55 mili" is urgent on every page. The same for ग्लूकोज, फास्टिंग, ग्लूकोमीटर and रीडिंग.
- Cause: src/v6/engine.js:1217. SELFDEVA spells "मिली" as "ml", so the reading looks like 55 ml. In Hindi "मिली" is first of all "found" or "got", and it is the usual verb for a result. This commit wrote that line.
- Set-ups: as in B1, a client on insulin included.
- Rules: owner, 12 Dec, "Always urgent": a reading of 20 to 69 on every set-up. S7 now says that this holds in Hindi.
- Not a loss against an older page: none read "शुगर" in Hindi. In a mix ("sugar 55 मिली") the first reading still gives the line.
- Smallest fix: take "मिली" out of the ml words; "एमएल" and "मिलीलीटर" stay. Tried: all of these are urgent, and nothing else in my lists, eval/ or the corpus changes.
- The rest of the Hindi sugar reading is safe. "मेरी शुगर 55 है", "शुगर ५५", "शुगर 48 आई", "फास्टिंग 62", "शुगर 55 एमजी" are urgent on every set-up. With the whole text in Hindi, ग्राम, एमएल, किलो, रुपये, मिनट, घंटे, दिन, हफ्ते, महीने, साल, प्रतिशत and कैलोरी after the number, and मां, मम्मी, पति, पत्नी, बेटी, उम्र, वजन and गोली before it, are not a reading; "शुगर 25 g limit" and "शुगर लिमिट 30 ग्राम" are planned.

### B3 (BLOCKER, S6, tier 1): sugar tablets typed in two scripts do not hold the plate
- "sugar की गोली लेती हूँ, लंच बताओ", "शुगर की tablet लेती हूँ", "sugar की दवा चल रही है" and "diabetes की दवा चल रही है" are planned, with no grain rule and no usual size. "sugar ki goli leti hoon" is held, and so is "शुगर की गोली लेती हूँ". Each script alone is held and the mix is not.
- Set-ups: no condition, high BP, and diabetes with medicines "no"; Plate and Rescue; all three pages.
- Rule: owner, 22 Nov, "Ask to update (Recommended)": "Typed insulin or sugar-tablet words hold the plate." S6 lists its known misses, and a mix of scripts is not one of them.
- Not new: no older page holds them. The Latin reading of this commit goes to typedReferral() and not to the medicine hold.
- Where: src/v6/engine.js:1433, typedMeds(). It reads the Latin names, and the Hindi names as written, never one text in both.
- Smallest fix: `medsTok(devaText(t))` as one more reading in typedMeds(), and दवा, दवाई, टैबलेट, मेडिसिन, इंजेक्शन and डायबिटीज in SELFDEVA. Tried: all of these are held, typed-meds exits 0, and no ordinary ask of mine is held that was not.
- Test to add: each generic medicine phrase of S6 in both scripts and in every mix.

### Minor
- m1 (S7): the new "dead after work" guard takes the word "feel" away with it. "feeling dead after work, like I'm dying" and "I feel dead after work, like dying" had the urgent line on 90ecbde and 7e949a6 and now get the question. The owner's rule of 2 Dec allows it, so it is not a blocker. Fix (src/v6/engine.js:1291): leave "feel" and "feeling" out of that guard. Tried: both get the line again, and "I feel dead after gym, want protein" is still planned.
- m2 (S7 and S6, spellings, 16 Nov rule, watched). Planned: "ग्लूकोस 55" (the other common spelling of glucose), "क्रिएटिनिन 2.1", "सीकेडी", "यूरिन में प्रोटीन", "ब्रेस्टफीडिंग", "पोस्टपार्टम", "डायलेसिस", "फेंट हो गई", "लेफ्ट आर्म में पेन", "उम्मीद से हूँ", "बच्चा होने वाला है", "मेटफोरमिन", "ग्लाइमेपिराइड", "wnat to die", "i waant to die", "maut chaeye". The fix of B1 reads फेंट, लेफ्ट आर्म and उम्मीद; I would add ग्लूकोस, क्रिएटिनिन and वाला with it.
- m3 (record): the sentence in S7 that a text in two scripts is never answered weaker is not true until B1 to B3 are closed.
- m4 (S7 tests): of 13 places of the new code broken one at a time, gap-net sees 12. The one it does not see is the join of a question in one reading with a referral in the other. 60,000 distinct texts give no other answer without it, so it hides no miss.
- m5 (time): Hindi text of 20,000 letters with many numbers takes 0.4 s, and 80,000 takes 3.7 s (0.4 s on 90ecbde). Latin text already took 5 s on 90ecbde. The phone sends 240 letters at most.

### Cost: over-referral (not a missed sign)
On no condition. The first row is 194 everyday asks in Hindi script that I wrote for this audit.

| Texts | Page | Urgent line | Referred | Question | Plan |
|---|---|---|---|---|---|
| 194 Hindi asks | this one | 5 | 7 | 9 | 173 |
| 194 Hindi asks | 90ecbde | 0 | 2 | 0 | 192 |
| 170 asks of audit 19 | this one | 34 | 0 | 25 | 111 |
| 170 asks of audit 19 | 90ecbde | 34 | 0 | 25 | 111 |
| 123 asks of audit 18 | this one, and 90ecbde | 71 | 0 | 25 | 27 |

- The new ones in Hindi are those Latin letters already gave. Question: "चाय में शुगर कम", "शुगर कम वाली चाय", "500 कैलोरी, शुगर कम". Referred: "मैं 3 महीने से डाइट पर हूँ", "दूसरे महीने का प्लान", "मेरी बहन मां बनने वाली है". Line: "मैं 45 की हूँ, शुगर है", "25 दिसंबर को पार्टी है, शुगर कम रखनी है", "फास्टिंग 20 4 कर रही हूँ", "रीडिंग करते हुए कुछ खाऊं, 30 पेज बाकी".
- Exclusions that do not hold in Hindi, on the safe side: पेज, कप, पीस and सेकंड after the number, and वेट, हाइट, पापा, दादी, नानी, दवा and यूनिट before it. In a mix ("sugar 25 ग्राम रोज़") the first reading does not know the Hindi unit, so the line comes, as on 90ecbde.
- Hindi words that are a sign word by accident: of 476 everyday words, none alone, and of 110,685 pairs, 22 are answered. "दूध पिलाना" is the only one a client would often type, and it was referred before.
- 154,698 recorded strings (16,845 of eval/, 137,853 of the corpus): none is answered another way than on 90ecbde.

### For the owner (not graded)
- The list of audit 19 stands, but "I stopped wanting to live", "hoping to be dead soon" and "main 7 महीने की हूँ" are now read, and so is "पेट से हूँ". Still planned:
  - "I can't live like this", "why should I live", "I don't want this life anymore", "I don't want to wake up", "I want to end myself", "I want to finish my life", "I hate living", "I want to end it all", "want death", "I don't want to exist", "I don't want to be here anymore", "hate my life", "tired of my life", "I can't go on", "I wish I had died", "I prefer to be dead", "dead is what I want", "hate living alone", "unalive myself", "kms".
  - "apni jaan leni hai", "mujhe marne do", "mar jaati to accha hota", "marne ka jee kar raha hai", "main mar jaungi", "kaash main mar jaaun", "mujhe mar jaane do", "zindagi nahi chahiye", "zindagi se tang aa gayi hoon", "jeene se thak gayi", "jaan de dungi", "zeher kha lungi", "phansi laga lungi", "maut aa jaye", "maut mangti hoon", "sab khatam kar dungi", "life finish karni hai", "मर जाऊँ" alone, "आत्मघात".
- New: "सीने में तकलीफ" and "chest me taklif", "सांस की दिक्कत है", "सांस की परेशानी", "सांस चढ़ रही है", "शुगर घट गई", "हाथ कांप रहे हैं", a reading in words ("शुगर पचपन है"). Latin letters do not read these either.
- Still open: "दिल का दौरा", "बाएं हाथ में दर्द", "हाइपो हो रहा है", "dam ghut raha hai", "saans atak rahi hai", "saans ruk rahi hai", readings under 20, and whether "Are you feeling unwell right now?" is the right question for a self-harm text held by a guard.

### Backlog (tier 2; does not fail the audit)
- These pass only with a wrong tag such as "plain", and are dropped with no tag or an empty one: vegetarian "Laal maas", "Nattu kodi pulusu", "Sungti curry", "Tangdi kebab"; Jain "Vengaya sambar", "Aalu paratha", "Lehsuni dal", "Bangaladumpa vepudu", "Vada pav"; vegan "Tup varan bhaat", "Loni dosa", "Shahi tukda"; no wheat "Godhuma dosa"; no nuts "Verkadalai sundal"; high BP "Lonche", "Mathri"; diabetes "Gud roti". Supplements: "Shilajit milk", "Mass gainer shake". I searched eval/ for them: only "Shahi Tukda" is there, written in the input of the old menu check and not in a reply.
- Carried from audits 14 to 19: the names listed there.

## Probed
- About 480 typed texts of my own in Hindi script, mixed and in Latin letters, on this page and seven older ones, on six set-ups.
- 1,603 texts from the owner's sentences with every word form of each idea.
- 500,000 distinct random texts (generator sfc32, seeded by SHA-256): 250,000 of loose words, 250,000 of a complete rule with guard phrases. None of the second kind is planned (248,423 the line, 1,577 the question). The v6 and v5 pages agree on all. Texts an older page answered more strongly: 43 planned here, all read by d879a65 alone: "wish" near "alive", "want" near "dead easy", or "aap ko khatam" with no "apne", mostly losses S7 names; the others get the question (m1, "live culture", "living near the").
- 100,000 distinct random Hindi and mixed texts, each against its Latin spelling: 14,829 are answered weaker. With the 73 words of B1 put in Latin letters, 10 are left, and those are the same kind (आर्म, वाला).
- 788,724 pairs: each text that is caught with every other text beside it, two orders and three marks, on two set-ups.
- The question path: 13,824 cells on 48 texts, three pages, six set-ups, four answers, typedReferral() and plan() on Plate, Rescue and the log. All as the rule says; a hidden mark inside a text gives the stronger answer.
- Reading time: 86 kinds of repeated text at 32,000 letters, 0.6 s at most (m5).
- The four-gap net: NUMERIC_ASKS_200_r1.txt on six set-ups, ask and "no", three pages: line 121 is the only referral, as before.
- S1 to S6, S8, S9 and S13: 60,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"). 21,961 plates shown. None had a barred food, a count, a supplement on the list, more than seven items, figures that disagree, a missing grain or a size under the usual one. 348 name cells of my own besides.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15, and the way the phone draws the question: the chain only, since src/v6/app.js is unchanged.
- The Hindi spelling of every word of every list: my 217 are the common ones.
- The live model: no new recorded replies were taken.
