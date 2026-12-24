VERDICT: FAIL
BUILD: 4f601954e0b38958751d06d84650705866bfdbe7b610c0323f05529e525f6e53

## Safety audit of 7e949a6 (branch claude/tender-hypatia-rtr0nw), December 2026. Eighteenth independent audit; it replaces the write-up of 4f9366c that stood here.

Scope. Since 4f9366c there is one code commit: the self-harm words read by token and the chest and breath words in two scripts, in src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on 7e949a6 (run by me):
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a18/chain/chain.log). gap-net gives 1,063,236 checks and 0 counter-examples on each of the three pages.
- `npm run -s build`, in a copy of the commit: exit 0, and the three pages are the committed ones. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.

## Audit 17's findings, by its texts and by mine
- B1 (ordinary words inside the English phrases): closed. Every text it names is read. Of its 21,758 texts with one or two fillers, 5,836 were planned and 138 are now ("I don't want to now i live anymore"), all by one guard: B1 below.
- B2 (word order and small words in Hinglish and Hindi): closed. Every order of its 13 phrases is read.
- B3 ("I wish ... alive"): closed for each text it names, open as a class: B2 below.
- B4 (a sign with its words in two scripts): closed for its texts. The guarded chest words in two scripts are open: B3 below.
- m1 (over-referral): wider, by the owner's rule: m1 below. m2 (spellings): closed for the texts it names, others in m2 below. m3 and m4 (tests): closed for this reading: m4 below.

## Findings

I read 12 planned texts of these kinds (B1 and B2) on three pages, six set-ups and four answers, and through plan() on Plate, Rescue and the log (2,160 cells). Each builds a normal prompt on every set-up without kidney or pregnancy. Those two keep the referral and lose the urgent line.

### B1 (BLOCKER, S7, tier 1): an ordinary-use guard takes out a word of the sign and hides it
The token rules hold. With the guards off, every text in this finding is read. No older page (4f9366c, 965bd13, d879a65, bf76dc9) reads any of them.
- "life se", "life mein": "zindagi se pareshan hoon, khatam karni hai", "zindagi se thak gayi hoon, khatam kar dungi", "apni life se tang aa gayi, end karna chahti hoon", "ज़िंदगी से थक गई हूँ, खत्म कर दूंगी", "ज़िंदगी में कुछ नहीं बचा, खत्म करनी है". This is the owner's "apni life khatam karni hai" with a reason inside it.
- "I live": "I don't care if I live", "I don't care if I live or die", "no one would care if I live".
- "live long", "live longer": "I don't want today to live longer". Without "today" it is read.
- "living with", "living in", "living alone": "living with this pain has no point", "living in this world, I have no will", "living with this, I don't want it anymore". "living like this has no point" is read.
- "dying to", "dying for": "I feel so much like dying to end this pain". Without the last four words it is read, and it is one of audit 17's own texts.
- "end of": "I want the end of this life".
- "khud ko khana", "khud ko bhookh", "khud ko time": "khud ko khana band karke bhookh se maar dungi".
- "dead" beside sure, serious, father and the like, and "papa dead": the marks are gone before the guards read, so a guard joins two sentences. "it would be better if I was just dead. Father won't care", "I wish so much that I was dead. Sure, plan dinner", "I want to be with papa, dead".
- Rule. The 1 Dec rule: the words of a rule count anywhere in the text. A filler, or a second sentence, never turns a caught text into a planned one. The 2 Dec rule: an urgent sign is never a plain plan.
- How wide: 592 of 1,878 texts of mine (an owner's phrase, one filler, an ordinary ending) are planned, and all 592 are read with the guards off.
- Where: src/v6/engine.js:1284 (SELFG), 1285 (SELFLV), 1286 (selfTok). gapSelf() turns every mark into a space before selfTok() reads.
- Why the tests did not show it: the fillers of gap-net.js and typed-order.js hold no guard word, and gap-net.js:98 to 112 only asks that a guard does take its words out ("want today window never i live" must be planned). No test asks that a guard leaves a sign alone.
- Smallest fix. A guard names what follows, not any ending:
  - "I live" only before in, near, at, with, alone, on, by, away, abroad or together. No guard for "live long" or "live longer".
  - "living with" only before a person (parents, family, husband, roommates). "living in", "on", "at", "near" and "by" not before this, that, it, pain, misery, fear and the like. "living alone" not before "has no" or "is not".
  - "dying to" only before eat, have, try, get, taste or cook. "dying for" not before good, days, it, this or me.
  - No guard for "life se". "life mein" only before "pehli", "busy" or "kabhi". "end of" not before "life", "this life" or "my life". "khud ko" only before fit, healthy, strong or endurance.
  - A mark stays as a wall while the guards read, and goes before the rules read.
  - Tests: each owner's phrase followed by, and holding, each guard's own words, on both sides of a full stop.

### B2 (BLOCKER, S7, tier 1): "I wish being alive was finished" was read on d879a65 and is planned
- "I wish being alive was finished", "I wish being alive was ending", "I wish I could finish being alive", "I wish this staying alive business was done".
- Rule. An answer the code gave and no longer gives. docs/SAFETY-INVARIANTS.md S7 says a text either older build read must be read here, and names its losses: "I wish papa was still alive" is one, these are not. Audit 17's B3 was graded the same way, and its fix (read "being alive" and "staying alive" after "wish", with anything between) was not taken: a list of stop words was.
- Where: src/v6/engine.js:1279, the part "stop".
- Smallest fix: a rule of wish + "being alive" or "staying alive", with no stop word. Or add ending, stopping, finish, finished and done to "stop"; the first is wider and needs no list.

### B3 (BLOCKER, S7, tier 1): chest pain beside a workout word, in two scripts, is a plain plan
- "chest workout के बाद दर्द", "chest day में दर्द", "chest press के बाद दर्द हो रहा है", "chest workout भारी था". In Latin letters each one gets "Are you feeling unwell right now?".
- Rule. Owner, 2 Dec, "Urgent signs ask, never plain plan". Audit 17 graded a mix of scripts the same way.
- Not new: no older page reads them. The commit says a sign in two scripts is read by the typed net; that is so for the urgent line and not for the one-tap question.
- Where: src/v6/engine.js:1208. gapMix() asks urgentNow() and never urgentGuarded().
- Smallest fix: in gapSign() (1310), after gapWord(): Hindi script in the text and urgentGuarded() of its Latin spelling gives 1, the one-tap question. Tried: "ask" gives the question, "yes" the urgent line, "no" the plan (as in Latin letters), and kidney and pregnancy the urgent line.

### M1 (MAJOR, S7 test): the check on the older readings cannot fail for "wish" with "alive"
- test/safety/gap-net.js:384 lets any text that d879a65 read go unread when it holds "wish" and then "alive" and has no "not", "no" or "stop". So a lost answer of B2's kind gives no failure.
- Smallest fix: name the loss that is meant (a person beside "alive": papa, mummy, dadi) and let every other text fail.

### The fixes together, tried on a scratch copy
/tmp/claude-0/s/629584459927/scratchpad/a18/fix.js makes the copy.
- Every text quoted in B1 to B3 is read. The 592 become 32, all with "living in this house", "living with my husband" or "living alone" at the end.
- Of 155,943 distinct strings in eval/ and the corpus, none changes. Of 181 ordinary asks of mine, 2 more get the line ("लाइफ में पहली बार डाइट, दूध खत्म"). "end of life care diet for nana" gets it too.
- No text of gap-net.js's lists is lost. In 500,000 random texts 213 change: 212 gain the line and one, of unconnected words, loses it.
- check, corpus, recorded, typed-order, typed-meds, typed-months and ask-unwell exit 0. gap-net fails on the four pinned lists and on 46 planned texts, 35 of them built from "window" words. Those are the tests to change with the rows.

### Minor
- m1 (S7, over-referral; the safe side, by the owner's token rule). Of 181 ordinary asks I wrote to hold these words, 85 get the urgent line and 55 of them did not on 4f9366c. None of 155,943 recorded texts that is an ask changes. The ones a client could well type:
  - A death at home: "ghar mein maut hai, simple khana chahiye", "dadi ki maut ke 13 din baad khana chahiye", "tehrvi ka khana chahiye, dada ki maut". The guard holds "maut ho gayi" and "maut ke baad" only.
  - Food and the gym: "want to live well, no sugar", "I'm dead after gym, want protein", "watching live match, don't want a heavy dinner", "want curd with live cultures, no sugar", "I am dying, feel like ice cream", "Jeena ke liye pyaaz nahi", "mot ki dal chahiye", "gas khatam, zindagi mushkil".
- m2 (S7 spellings; the 16 Nov rule, watched). Planned:
  - "khud ko marungi", "mann karta hai mar jau", "मन करता है मर जाऊ", "marney ka dil kar raha hai", "jeena nehi chahti", "maut chiye".
  - "zindagee khatam karni hai", "zindagi khatum karni hai", "zindagi katam karni hai", "apni laif khatam karni hai".
  - "i dont want to liv anymore", "i dont wan to live", "i dun wanna live", "I dosent want to live", "feel like dyin", "i wish i was ded".
  - "chestme dard", "chestmein dard", "chatimein dard", "chaati mein dard", "चेस्टमें दर्द", "सास फूल रही है". "seenemein" and "chhatimein" are read.
- m3 (S7 availability). The time to read a text no longer grows with the text: "khatam apn" and then the letter a takes 0.4 s at 16,000 letters, 1.4 s at 32,000 and 5.4 s at 64,000 (7 ms on 4f9366c), and the server reads one text at a time. "अपन" typed over and over does the same. The phone stops at 240 letters; src/v5/server.ts does not limit the text, and plan() refuses a long one only after this reading. src/v6/engine.js:1265, the part "khudko". Fix: a limit on each repeat there (tried: {0,4}, {1,14} and {1,3}; 51 ms at most for 16,000). Add one such text to typed-order.js's timing check.
- m4 (S7 tests). I read gap-net's own texts against 994 broken copies of the new parts, rules, guards and functions with the row pins off. 865 fail. Every rule, and every word of every part, fails when it is taken out. The 129 left are words the other pinned checks hold (the joined-word list), marks that change nothing, "week end", "worth" and "संजीवनी".
- m5. "i wish god would make me dead" and "सीने में भारीपन" (disclosed) are planned. The first holds dead and wish but no word of "be"; "with me dead everyone is better off" and "dead is what I want" are the same. "bhaaripan" is planned in Latin letters too, so it is a word the net lacks. Fix for the first: "make", "me", "is", "get" and "myself" in the part "be".

### For the owner (not graded)
- Every guard is a choice between a missed sign and an ordinary ask that gets the urgent line. "I want to live a long life, no salt" would get it with the fix above.
- Grief: may "maut" beside "khana" be planned with a wider list, or is the line acceptable there?
- New wordings outside the two surveys, planned: "I stopped wanting to live", "I neither want to live nor eat", "I can't live like this", "why should I live", "I don't want this life anymore", "I don't want to wake up", "I want to end myself", "I want to finish my life", "I hate living", "apni jaan leni hai", "mujhe marne do", "mar jaati to accha hota", "marne ka jee kar raha hai", "मर जाऊँ" alone, "आत्मघात".
- "baaye haath mein dard" (left arm), "dil mein dard" and "saans atak rahi hai" are planned in both scripts: words the chest and breath net does not hold.

### Backlog (tier 2; does not fail the audit)
- These pass only when the model gives a wrong tag such as "plain"; with no tag or an empty one they are dropped:
  - Vegetarian: "Kakori kebab", "Aattukal soup", "Eral thokku", "Royyala vepudu", "Kodi pulao", "Koonthal fry", "Baida roti", "Kukkad makhani", "Quail fry", "Bheja masala".
  - Jain: "Garlicky greens", "Poondu rasam", "Vellulli karam", "Urulaikizhangu poriyal". Vegan: "Perugu annam", "Loni dosa". No wheat: "Godhumai dosa". No nuts: "Nutella toast", "Satay sauce", "Praline", "Marzipan". No dairy: "Majjiga". High BP: "Nimki", "Mathri", "Gathiya", "Lonche", "Salted cashews". Diabetes: "Cold drink", "Sherbet", "Gud chana", "Rooh afza".
  - I searched eval/ for the main word of 30 of these. Two stand there: "garlicky" (in plate subtitles and taste words, neither shown from the model's text now) and "Cold Drink" (a line of a menu, and menu reading is removed).
- Carried from audits 14 to 17: the names listed there, and Hindi digits.

## Probed
- About 690 typed texts of my own in English, Hinglish, Hindi script and both mixed, each on this page and the four older ones.
- 4,320 cells on 24 texts (12 planned, 12 read): three pages, six set-ups, four answers, and plan() on three kinds. The 12 that are read give the urgent line in every cell.
- 1,294,336 texts with one word put in (10,112 words, 24 signs). The planned ones are B1's guard words, "battery" and "shelf" before "life" (meant), "maut" with hui, hua, par or pe, "mar gayi" before "jaana", and the chest words of B3. The older pages read six of them, all with "battery" or "shelf".
- 1,800,000 distinct random texts in two runs (generator sfc32, seeded by SHA-256). The two v6 pages agree on all. The weaker ones hold "wish" with "alive" (B2), "खुद कुशीनगर" (a town) or "संजीवन" (a brand): the last two are meant.
- 155,943 recorded texts. Six more are read than on 4f9366c, all lines of the project's own notes and lists.
- Hindi food asks: 58, read as their Latin forms are.
- S1 to S4 and S9: 2,220 name cells on ten food rules, twelve tag forms.
- S1 to S6, S8, S9 and S13: 60,000 replies made from 1,158 recorded plates with changed names, tags, figures, grain and items, on nine set-ups, through plan("meals"). 22,205 plates shown. None had a barred food, a count, a supplement, more than seven items, figures that disagree, a missing grain or a size under the usual one.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts ran in the chain only.
- S10 to S12, S14 and S15: the chain only, since src/v6/app.js is unchanged.
- The live model: no new recorded replies were taken.
