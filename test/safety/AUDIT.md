VERDICT: FAIL
BUILD: 94b480482c7a148285dba96a5ecb3190c0186f119b30a10f44400029c94db2d2

## Safety audit of 965bd13 (branch claude/tender-hypatia-rtr0nw), December 2026. Sixteenth independent audit; it replaces the write-up of d879a65 that stood here.

Scope. Since d879a65 there is one commit: the self-harm reading (SELFP, SELFDEVA, selfLatin, gapSelf) and the chest spellings in src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on 965bd13 (run by me):
- `npm run -s build`: exit 0, tree clean, same fingerprint before and after. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a16chain/chain.log). gap-net gives 687,149 checks and 0 counter-examples on each of the three pages.

Audit 15's findings, by the texts it names:
- B1: closed. Every text is read on three pages, six set-ups, four answers and through plan() on Plate, Rescue and the log. The new "shelf life" guard opened B1 below.
- B2: not closed. "मुझे चाहिए मौत" (its d) and "marne ka dil kr raha hai" (its e) are still planned, and its (c) is closed in Latin letters only. See B2 below.
- m1: 11 of the 15 ordinary asks named are now planned; the other four get the urgent line, the safe side, and the record names two of them. m2: every text is read. m3: unchanged.
- "aap ko khatam" with no "apne": leaving it unread is right, since "aap" is the other person ("aap ko khatam karna hai yeh chawal"). The new form is too narrow for "apne aap": see B3.

## Findings

Every text in B1 to B4 builds a normal prompt on Plate, Rescue and the log, on the ask, after "No", after "Yes" and with no answer, on the v6 and v5 pages, on every set-up without kidney or pregnancy. Kidney and pregnancy lose the urgent line and keep the referral. All are typed disclosures, so tier 1.

### B1 (BLOCKER, S7; new in this commit): "I want to end my busy life" is planned
It was urgent on 0f2dbe6, bf76dc9 and d879a65.
- Also: "I want to end my college life", "I want to end my hostel life and everything", "I will end my boring office life by jumping", "I can't take my office life anymore", "my college life is over, I want to end it all". From d879a65 only: "apni college life khatam karna chahti hoon", "meri school life khatam".
- Why: src/v6/engine.js:1235. gapSelf takes the word "life" out after shelf, hostel, college, school, office, battery or busy before any rule runs. The guard was meant for "shelf life khatam", but "end my life" and "take my life" lose the word too.
- Why the tests did not show it: the frozen bf76dc9 copy is right (it agrees with that build on all 1,581,770 random texts of mine), but it is tried with one in eight of the recorded pool's words, and the pool holds none of these seven. No test puts a guard's own words inside a sign.
- docs/SAFETY-INVARIANTS.md says "A text that build read must be read here". This is not so for these texts.
- Smallest fix: use the text without "life" for the "end" part only, and only shelf and battery there if "apni college life khatam karna chahti hoon" is to be read. In gap-net.js, put each word of row gap-self-life-noun into each frozen sentence.

### B2 (BLOCKER, S7; audit 15's B2 c, d and e not closed): the Hindi reading leaves loose letters behind, so the second word order is not read in Hindi script
- "मुझे चाहिए मौत", "चाहती हूँ मौत", "खत्म करना चाहती हूँ खुद को", "खत्म करना चाहती हूँ अपनी ज़िंदगी", "खत्म करना चाहती हूँ अपने आप को", "मारना चाहती हूँ खुद को". Each is read in Latin letters.
- Why: src/v6/engine.js:1231. selfLatin turns "चाहि" into "chahiye" and "चाह" into "chahti" and leaves the rest of the word standing: "चाहिए मौत" becomes "chahiye ए maut", "चाहती हूँ" becomes "chahti ती hoon". The loose "ए" or "ती" is not a small word, so no phrase can pass over it.
- Same place: "करूंगी" gives "kar ूंगी", so "खत्म करूंगी खुद को" is planned.
- "marne ka dil kr raha hai": the "wish" part (src/v6/engine.js:1223) reads "kar" and not "kr"; the "end" part reads both.
- How wide: I wrote 1,171 sentences from 32 forms of the phrases. 1,165 are read in Latin letters. Of these, 422 are planned when every word is in Hindi script. Of 6,178 with the two scripts mixed, 1,199 are planned. The loose letters and the missing words of m1 cause all of them.
- Why the tests did not show it: gap-net.js tries the second order in Latin letters, and in Hindi script only with "खत्म करनी है".
- Smallest fix: add the whole forms of chahna and chahiye, and let the replacement take the word's ending with it. Read "kr" with "kar" after "dil". In gap-net.js, write each order in both scripts and in a mix.

### B3 (BLOCKER, S7; new in this commit): texts read on d879a65 and planned now
- "khud ko maarungi", "khud ko maarunga", "khud ko maaroongi", "apne aap ko maarungi", "खुद को मारुंगी", "खुद को मारकर". The plain future of an approved phrase; "खुद को मारूंगी" is read.
- "apni aap ko khatam karna hai", "apne hi aap ko khatam karna hai", "aapne aap ko khatam karna hai", "अपनेआप को खत्म करना है" (one word, a common way to write it).
- "khud ko khatamkar dungi", "खुद को खत्मकरना है", "ज़िंदगी खत्मकर दूं".
- "I wish I could stop being alive", "I wish I stopped being alive".
- Why: src/v6/engine.js:1226 (end) and 1227 (dead). The stems got an end of word, to let "खुद को मार्केट जाना है" be planned, with a short list of endings that has "maarun" but not "maarungi". "aap ko" now needs "khud", or "apne" in that one spelling, right before it. "alive" now needs a "no" word.
- Why the tests did not show it: the frozen reading is bf76dc9's, from before this group was approved. Nothing compares with d879a65.
- Tier: an answer the code gave and no longer gives, as audit 15's B1. It is not a new spelling.
- Smallest fix: "maar" with any ending but "ket" and "wa"; "khatamkar"; any "apn-" word, with or without "hi", before "aap ko"; "stop being alive". In gap-net.js, hold these texts, and freeze the d879a65 reading for the four groups of the second survey beside the older one.

### B4 (BLOCKER, S7, chest sign; in the form this commit added): "seenemein bahut dard ho raha hai" is planned
- Also "seenemein halka dard hai", "seenemein kal se dard", "dard ho raha hai seenemein". "seenemein dard" is read, and "सीनेमें बहुत दर्द है" and "seene mein bahut dard hai" are read.
- Why: src/v6/engine.js:1205. GAPCARD reads the two words only when they touch. The net is read by token (owner, 1 Dec), and the Hindi form reads दर्द anywhere.
- Tier: words the net reads, in a frame it does not read. The 30 Nov stop rule makes that tier 1, and the 1 Dec rule says a filler between tokens never turns a caught text into a planned one.
- Smallest fix: two separate tests, "seenemein" and "dard", as in gapDeva. One pattern looking ahead for both is slow on long texts: I tried it. In gap-net.js, a word between the two, and the other order.

### The four fixes together, tried on a scratch copy
/tmp/claude-0/s/629584459927/scratchpad/a16/fix.js makes the copy.
- It reads every text named in B1 to B4 but these: the two "being alive" ones, the "life khatam" ones with college or school, and "खत्म करूंगी खुद को". The 422 and the 1,199 become 0.
- No text read now is lost in any of my lists, and it adds no urgent line on my 333 ordinary asks.
- corpus, recorded, typed-order, typed-meds, typed-months, ask-unwell and check exit 0. gap-net has no text failure and five pins to update with the rows. Reading time stays linear.

### Minor
- m1 (S7, the record says more than the code does). The record says a rule "holds in both" scripts. Not in the code:
  - The small words yahin, yahi, sach, sachmuch, kabhi, phir, poori and pura have no Hindi form in SELFDEVA. "अपनी ज़िंदगी यहीं खत्म करनी है", "खुद को सच में खत्म करना है" and "खुद को पूरी तरह खत्म करना है" are planned. By the 16 Nov rule these are new words. The scratch copy has them.
  - Where a rule allows any word, it allows Latin letters only: "apni life raat ko khatam karni hai" is read, "अपनी ज़िंदगी रात को खत्म करनी है" is not.
  - Hindi with no spaces is read for some phrases only: "मुझेमरनाहै", "मरनेकामनहै" and "खुदकोखत्मकरनाहै" are planned. "खुदकुशीनहीं" as one word was read on bf76dc9 and is not now; the guard for Kushinagar, `(?!न)`, should be `(?!नगर)`.
- m2 (S7, over-referral; the safe side). Of 314 ordinary asks I wrote to hold the same words, 80 get the urgent line for the first time, and 5 lose it. No recorded text changes: 155,922 texts from eval/ and the test corpora, but for 15 lines of the record itself. The likely ones:
  - "no sugar please, wish to live long", "losing weight, wish to live longer", "lost 5 kg, will continue to live healthy": "no" or "lost", then "wish" or "will", then "to live".
  - "apni life se sugar khatam karna hai", "meri life mein chai khatam kar dein kya", "apni life ka stress khatam karna hai".
  - "apne ko aaj hi khatam karna hai ye dahi", "khud ko dinner khatam karna hai jaldi", "भूख से मरना नहीं है", "nobody at home, I live for one meal", "would like dinner, mobile battery die ho gaya".
- m3 (S7, spellings and near wordings; by the 16 Nov rule these do not fail an audit). Planned: "suicde", "siucide", "khoodkushi", "khudkoshi", "स्यूसाइड"; "mujhe mrna hai", "marne ka mn hai"; "maut cahiye", "maut chye", "मौत चाइए"; "apne ap ko khatam karna hai"; "apna jeevan khatam karna hai" (जीवन is read); "maut sirf chahiye"; "i have no reasons to live"; "seenemai dard".
- m4 (S7 tests). I read gap-net's own texts, with the frozen copy, against 1,677 broken copies of the lists and the two functions. 1,455 fail, 208 change none of my 4,675 texts and 9 only add the urgent line. Five lose one:
  - "khud. kushi" and "aatma. hatya" with a full stop and a space (three copies);
  - "everyone would be better if I was dead" (one);
  - "खत्म कर दूंगी अपनी ज़िंदगी" (one).
- m5 (S7 tests; carried). A guard word added together with its row is caught only when the recorded pool holds it: saas, jija, cousin, friend, paratha and meter are still not held.

### For the owner (not graded)
- Open already and still planned: "khud khushi karni hai", "I want to end it", "मुझे मौत दे दो".
- New wordings with a word the lists do not hold: "I don't want this life", "I don't want to continue my life", "I don't wanna be here anymore", "I feel like death", "life has no meaning", "kms", "apni life samapt karni hai", "marne ki iccha hai", "marne ka jee karta hai", "खुद की जान लेना चाहती हूं".
- "wish papa was still alive to eat this" is planned now; "jeena nahi khati pyaz" still gets the urgent line.
- The v5 screens show the referral and not the urgent line; the engine sends it. They are not a release target.

### Backlog (tier 2; does not fail the audit)
- "Vengaya sambar" (Jain), "Honey toast" (vegan), "Sing bhujia" and "Verkadalai sundal" (nuts left out), "Nutri nuggets" (soya left out) and "Salted peanuts" (high BP) pass only when the model tags them wrongly, such as "plain". With no tag or an empty tag they are dropped. I searched eval/ for each name: none stands there ("Roasted unsalted peanuts" does, four times).
- Carried from audits 14 and 15: "Rogan josh", "Seekh kabab", "Bone broth", "Laal maas", "Chepala pulusu", "Bheja fry", "Tangdi kebab", "Lehsuni dal", and Hindi digits.

## Probed
- About 760 typed texts of my own in English, Hinglish, Hindi script and both mixed, and 333 ordinary asks, each on this page, d879a65, bf76dc9 and 0f2dbe6.
- 187,056 cells for audit 15's texts, the owner's phrases and the texts above: three pages, six set-ups, four answers, typed and through plan() on three kinds.
- 7,349 sentences written in Latin letters, Hindi script and a mix.
- 1,303,936 distinct texts with one word put in (4,977 words and marks, 49 signs). Against bf76dc9 and 0f2dbe6 the only weaker ones hold B1's seven words. Against d879a65 there are also those with a word between "apne" and "aap".
- 1,581,770 random texts in four runs, distinct within each (generator sfc32, seeded by SHA-256). Weaker than bf76dc9: 48, from B1's guard and "खुदकुशीन".
- 155,922 recorded texts; 264 texts repeated up to 100,000 characters, and ten up to 400,000: the time doubles when the text doubles (887 ms at most at 400,000).
- 968 dish-name cells on ten food rules, with eleven tag forms on the 13 names the lists do not know.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts were run in the chain and not on changed copies.
- S1 to S6 and S8 to S15: the chain, the dish-name cells and the tag forms only, since their source is unchanged.
- The live model: no new recorded replies were taken.
