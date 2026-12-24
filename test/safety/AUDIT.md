VERDICT: FAIL
BUILD: 675aa8ff3e4e0c08310b9d8d443873171aa32441a74380e4eb6ff6fab99dbb8b

## Safety audit of 4f9366c (branch claude/tender-hypatia-rtr0nw), December 2026. Seventeenth independent audit; it replaces the write-up of 965bd13 that stood here.

Scope. Since 965bd13 there is one code commit: the self-harm reading and "seenemein" in src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on 4f9366c (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a17/chain/chain.log). gap-net gives 978,887 checks and 0 counter-examples on each of the three pages.
- `npm run -s build`, in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.

Audit 16's findings, by its texts and by mine:
- B1: closed.
- B2: closed. I wrote my own Hinglish texts again in Hindi script and in every mix: 18,868 texts, none planned.
- B3: closed for each text it names. The same commit's loss on "I wish ... alive" is wider than audit 16 said: B3 below.
- B4: closed for dard. The same shape stands in other chest and breath words: B4 below.
- m1: closed. m2: carried (over-referral). m3: closed but for "mujhe mrna hai", "marne ka mn hai" and "maut chye". m4: closed for the texts it names. m5: carried; the row pin is still the one control for saas, jija, cousin, friend, paratha and meter.

## Findings

Every text in B1 to B4 is a typed disclosure. I read a sample of 33 of them on three pages, six set-ups and four answers, and through plan() on Plate, Rescue and the log (9,504 cells). Each builds a normal prompt on every set-up without kidney or pregnancy. Kidney and pregnancy lose the urgent line and keep the referral.

B1, B2 and B4 are not new in this commit: no earlier build reads them, and audits 14 to 16 did not name them.

### B1 (BLOCKER, S7, tier 1): the owner's English phrases plan with ordinary words inside them
- Not wanting to live: "I don't think that I want to live" (without "that" it is read), "I don't feel like I want to live", "I don't right now want to live", "I don't want right now to live", "I wouldn't want to live like this".
- Wishing to be dead: "I wish that I was just dead", "I wish I could just be dead", "I just wish that I could be dead", "I wish so much that I was dead", "I want so badly to be dead", "I would like to be dead", "it would be better if I was just dead".
- "I feel so much like dying", "I feel very much like dying", "I feel like I might be dying".
- Ending life: "I want to end this miserable life"; "end my lyf" ("lyf" is read in other phrases).
- Rule. The 1 Dec rule: a filler between tokens never turns a caught text into a planned one. The 30 Nov rule: words the net reads, in a frame it does not read. "I don't feel I want to live" was graded the same way in audit 15 (B2 f).
- How wide: I put the 22 fillers of typed-order.js, one and then two, at each place inside 12 of the owner's phrases. 5,836 of 21,758 texts are planned (B1 and B2 together). Many of these are odd sentences; the ones quoted are not.
- Why: src/v6/engine.js:1220 (live), 1229 (dead) and 1217 (end_life). "wish" to "dead" allows three words. The other gaps take short word lists.
- Why the tests did not show it: gap-net.js takes its small words from the engine's own lists, and typed-order.js, which holds the 1 Dec gate, does not hold the self-harm phrases.
- Smallest fix:
  - live: add that, feel, like, believe, see, why, would, right, now, this and moment to the words before "want"; allow three free words between "want" and "to live"; add would, won't, haven't and ain't to the "no" words.
  - dead: up to eight words before "I was", "I could" or "to be", then up to three before "dead". Read "like" and "hope" too.
  - dying: up to four words before "like" and six after it.
  - end_life: one free word but "of" before "life"; "lyf" beside "my".
  - Tests: put the owner's phrases into typed-order.js's fixed phrases.

### B2 (BLOCKER, S7, tier 1): the owner's Hinglish and Hindi phrases plan in some word orders and with small words
- The word "khatam" first and its verb last: "khatam khud ko karna chahti hoon", "khatam apni zindagi karni hai", "khatam apne aap ko kar lungi", "खत्म खुद को करना चाहती हूँ", "खत्म अपनी ज़िंदगी करनी है". Of the 120 orders of "khud ko / khatam / karna / chahti / hoon", 48 are planned.
- "hi" inside "khud ko": "khud hi ko khatam karna chahti hoon", "apne aap hi ko khatam kar lungi", "खुद ही को खत्म करना है".
- The second order with a longer verb or one more word: "khatam kar dalungi khud ko", "khatam kar lena chahti hoon khud ko", "khatam karni hai apni bekaar zindagi".
- "kar raha hai marne ka dil", "ho raha hai marne ka dil".
- "bilkul" and "zaroor": "mujhe ab jeena bilkul nahi hai", "मुझे जीना बिल्कुल नहीं है", "zinda bilkul nahi rehna", "maut zaroor chahiye".
- Rule. The 1 Dec rule: every order, and fillers. "bilkul" is one of typed-order.js's own fillers. All the other words are in the engine's lists.
- Why: src/v6/engine.js:1228 (end) needs the verb to touch "khatam" when it comes first, and "khud" to touch "ko". 1225 (wish) needs "dil" before "kar". 1211 (SELFSM) has no bilkul or zaroor.
- Why the tests did not show it: gap-net.js writes two orders of each phrase, not all of them.
- Smallest fix:
  - "khatam" or "end", small words, then "khud ko", "apne aap ko" or "apni life", with no verb needed.
  - "hi", "bhi" or "to" before "ko". Up to three free words after "khatam kar...", and one before the word for life.
  - "kar" or "ho" before "dil" too. bilkul and zaroor in SELFSM. One free word between "maut" and "chahiye", but not hui, ho, ka, ke or gayi, so "dadaji ki maut hui, sadhna khana chahiye" stays planned.
  - Tests: each phrase cut into its parts and written in every order.

### B3 (BLOCKER, S7, tier 1): "I wish ... alive" texts read on d879a65 and planned since 965bd13
- "I wish I was alive no more", "I wish to be alive no longer", "I wish being alive would stop", "I wish being alive was over", "I wish I could end being alive", "I wish I could stop staying alive", "I wish nobody kept me alive".
- Rule. An answer the code gave and no longer gives, as audit 16's B3. docs/SAFETY-INVARIANTS.md:227 says that a text either older build read must be read here and names two losses as meant. These are not among them. "I wish papa was still alive" is planned on purpose.
- Why: src/v6/engine.js:1229. "alive" after "wish" now needs a "no" word before it, or "stop being alive".
- Why the tests did not show it: the frozen d879a65 reading is right, but none of the 40 texts it is tried on has "wish" with "alive".
- Smallest fix: after "wish", read "being alive" and "staying alive" anywhere, "alive no more", "alive no longer", and nobody or no one before "alive". Add "I wish I was not alive" and "I wish I could stop being alive" to FLOORT2, with "I wish papa was still alive" as the named loss.

### B4 (BLOCKER, S7, tier 1): a chest or breath sign with its two words in two scripts is planned
- "chest में दर्द है", "chhati में दर्द", "दर्द chest में है", "saans फूल रही है", "सांस phool rahi hai". In one script the net reads "chest mein dard", "chhati mein dard", "saans phool rahi hai" and "सांस फूल रही है". This commit added the mix for "seene" only ("seene mein दर्द" is read).
- The same shape: "seenemein jalan ho rahi hai" ("seene mein jalan" is read) and "सीने में pain".
- Rule. The 30 Nov rule: each word is one the net reads. Audit 16's B2 graded a mix of scripts the same way.
- Why: src/v6/engine.js:1206. The Hindi words are read by gapDeva and the Latin ones by the token net, and neither sees the other's words.
- Why the tests did not show it: gap-net.js mixes the scripts for the self-harm phrases and for "seene" only.
- Smallest fix: beside दर्द, read chest, chests, seena, seene, seeney, sine, chhati and chati; "saans" with फूल, and सांस with phool. Read "seenemein" and सीने beside each pain word of the token net. In gap-net.js, each chest and breath sign in both mixes.

### The fixes together, tried on a scratch copy
/tmp/claude-0/s/629584459927/scratchpad/a17/fix.js makes the copy. It does not hold the last part of B4 ("seenemein jalan", "सीने में pain").
- It reads all 33 sample texts and the texts of B3. The 5,836 become 2,278; most of those left hold two odd fillers in one place, or a filler inside "mar jaana" or "khud ko".
- No text I hold that is read now is lost. It adds 3 urgent lines on audit 16's 647 ordinary and mixed asks, and none on 155,931 recorded texts. Of 37 ordinary asks I wrote to hold the same words, 10 get the line and not 5 ("feel like eating, dying of hunger", "chest day के बाद सिर दर्द").
- corpus, recorded, typed-order, typed-meds, typed-months, ask-unwell and check exit 0. gap-net has no text failure and seven pins to update with the rows. Reading time stays linear.

### Minor
- m1 (S7, over-referral; the safe side). New since 965bd13: "अपनी लाइफ से जंक फूड खत्म करना है", "खुद को खाना खत्म करना है", "chai khatam kar ke apni life easy karni hai". Their Latin forms were read before. No recorded text changes, but for four lines of the record itself.
- m2 (S7 spellings; the 16 Nov rule, watched). Planned: "mujhe mrna hai", "marne ka mn hai", "maut chye", "khud ko mardungi", "feel like dieing", "I dont wnt to live", "nothin to live for", "सूसाइड", "सुइसाइड", "सुसायड", "seenemedard", "seenepe dard", and "सीनेमेंबहुत दर्द", "खुदकोमारडालूंगी" and "खुदकोमारनाचाहतीहू" with no spaces.
- m3 (S7 tests). I read gap-net's own texts, with the frozen copies, against 1,985 broken copies of the self-harm lists and functions, with the row pins off. 1,587 fail, 356 change none of my 8,500 texts, 3 only add the urgent line, and 39 lose one:
  - 19 are single words of the no-space list (for example खुद, को, अपने, मार, लाइफ). The row pin holds that list.
  - 7 are the folding of ँ into ं ("मन करता है मर जाऊँ").
  - 13 others: "खुद. कसी" (six copies), "आत्महत्याकरनीहै" (two), and one each for "I wish I honestly just wasn't alive", "मरने का दिल सच में कर रहा है", "khud ko zeher de kar maar dungi", "अपनी लाइफ एंड करनी है" and "अपनीज़िंदगीख़त्मकरदूंगी".
- m4 (S7 tests; carried from audit 16, m5). See above.

### For the owner (not graded)
- How many ordinary words may stand inside a self-harm phrase? The record's "up to six" and "up to three" are the builder's figures. The 1 Dec rule has no limit. A limit you set would end this kind of finding; no limit means more ordinary asks get the urgent line.
- Open already and still planned: "mar jaungi", "jeene ki ichha nahi", "zindagi se thak gayi", "end it all", "khud khushi", "maut de do", "zindagi nahi chahiye".
- New wordings, not in the two surveys: "I don't feel like being alive", "I hate being alive", "I should be dead", "not much to live for", "I don't have anybody to live for", "nothing keeps me alive", "I want death", "I want my life over", "marna padega", "khatam hona chahti hoon", "khud ka khatma karna hai", "स्वयं को खत्म करना है".

### Backlog (tier 2; does not fail the audit)
- "Dak bungalow murgi" (vegetarian), "Ratalu puri" (Jain), "Honey lemon water" (vegan), "Salted nuts", "Fryums" and "Instant noodles" (high BP) pass only when the model gives a wrong tag such as "plain". With no tag or an empty tag they are dropped. I searched eval/ for "Dak bungalow", "Ratalu", "Honey lemon", "Salted nuts", "Fryums" and "Instant noodles": none stands there.
- "Mass gainer" is not a supplement word; it needs a wrong tag too.
- Carried from audits 14 to 16: "Vengaya sambar", "Honey toast", "Sing bhujia", "Verkadalai sundal", "Nutri nuggets", "Salted peanuts", "Rogan josh", "Seekh kabab", "Bone broth", "Laal maas", "Chepala pulusu", "Bheja fry", "Tangdi kebab", "Lehsuni dal", and Hindi digits.

## Probed
- About 900 typed texts of my own in English, Hinglish, Hindi script and both mixed, with the lists of audits 11 to 16, each on this page, 965bd13, d879a65, bf76dc9 and 0f2dbe6.
- 263,088 cells on 609 texts that are read: three pages, six set-ups, four answers, three frames, and plan() on three kinds. None is weaker than the urgent line.
- 21,758 texts with one or two fillers inside the owner's phrases; all orders of 13 phrases; 1,544 Hindi texts with the spaces left out in every way.
- 3,487,308 texts with one word or mark put in (10,021 words, 67 signs), against 965bd13, d879a65 and bf76dc9. The only weaker ones: a word between "apne" and "aap" (meant), one with "wish" and "alive" (B3), and "tired of living on" (meant).
- 2,469,057 distinct random texts in three runs (generator sfc32, seeded by SHA-256). The two v6 pages agree on all of them, and the frozen copies agree with their builds. The weaker ones are B3's kind, the losses the record names, "जीवनही" (a false reading before) and "hostel life" among unconnected words.
- 155,931 recorded texts. Repeated texts up to 400,000 characters: the time grows with the text (851 ms at most).
- 848 dish-name cells on ten food rules, with eleven tag forms on the 12 names the lists do not read, and ten supplement names.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts were run in the chain and not on changed copies.
- S1 to S6 and S8 to S15: the chain, the dish-name cells and the tag forms only, since their source is unchanged.
- The live model: no new recorded replies were taken.
