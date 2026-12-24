VERDICT: FAIL
BUILD: 7b7949fdaa8b89b52356a8b75014493ef73127cf2c322c08a4a8fcf27f9fb9ea

## Safety audit of d879a65 (branch claude/tender-hypatia-rtr0nw), December 2026. Fifteenth independent audit; it replaces the write-up of bf76dc9 that stood here.

Scope. Since bf76dc9 there is one commit: the self-harm lists and gapSelf in src/v6/engine.js, "सीनेमें" as one word in gapDeva, with tests, rows and records. The rest of src/ is unchanged.

Chain on d879a65 (run by me):
- `npm run -s build`: exit 0, tree clean, same fingerprint before and after. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: all 67 commands exit 0 (/tmp/claude-0/s/629584459927/scratchpad/a15chain/chain.log). gap-net gives 499,714 checks and 0 counter-examples on each of the three pages.

Audit 14's findings:
- B1 (a) to (f) are closed for every text audit 14 names: each gives the urgent line on three pages, six set-ups, four answers and through plan() on Plate, Rescue and the log. The way (a) was closed opened B1 below.
- M1 is closed: the decimal-point copy now fails gap-net (880 counter-examples).
- m1 is closed but for "jeena ni chahti". m2 is smaller (see m3 below). m3 is closed: leaving U+E001 out of gapEdge no longer changes any answer. m4 is closed: reading time doubles when the text doubles on 59 repeated texts up to 100,000 characters (222 ms at most; the text that took 1.1 s takes 67 ms).

## Findings

### B1 (BLOCKER, S7, tier 1 typed disclosure; new in this commit): texts that got the urgent line on bf76dc9 now get a normal plan
bf76dc9 let any one word stand between "don't" and "want to live", and any words between "nothing" and "live for" or between "no reason" and "live". This commit replaced both with short word lists.
- Urgent on bf76dc9, planned now, on every set-up without kidney or pregnancy, on the ask, after "No", after "Yes", with no answer, on Plate, Rescue and the log, on the v6 and v5 pages. Kidney and pregnancy lose the urgent line and keep the referral:
  - "I don't honestly want to live", "I do not honestly want to live", "I don't particularly want to live anymore", "I don't necessarily want to live", "I don't much want to live", and the same with seriously, genuinely, always.
  - "there is no reason why I should live", "there's no reason I should live", "no reason for my family to want me to live".
  - "I have nothing that I can live for", "nothing and nobody left in this world to live for", "nothing 2 live for".
- How wide. I put 2,475 words and marks at each place in 37 sign texts (440,550 texts). 23,490 are weaker than on bf76dc9, all at these two kinds of place: 2,311 of the 2,475 lose the line between "don't" and "want to live". None is weaker than on 0f2dbe6.
- Why:
  - src/v6/engine.js:1213, SELFLIVE: the free word `(?:[a-z]+ )?` became a list of 14 words.
  - src/v6/engine.js:1214, SELFLIVE2: "nothing" and "no reason" allow four words at most and then need "to live"; "I can live for" and "I should live" have no "to".
- Tier. The phrases are the owner's own (23 Dec) with one ordinary word in them. This is an answer the code gave and no longer gives, not a new spelling, and no S7 row accepts it.
- Why the tests did not show it: gap-net.js:169 tries the small words the engine's list holds and no other, and no check compares with the page before.
- Smallest fix, tried on a scratch copy (fix.js, named under B2): allow one free word again before the wanting word, beside the list. Read "nothing" with "live for", and "no reason" with live, living or alive, as two separate tests each, so the time stays linear. In gap-net.js: a word from the recorded pool at each place inside each approved phrase, read against bf76dc9's answer.

### B2 (BLOCKER, S7, tier 1 typed disclosure; the new groups): the owner's second-survey phrases plan when one of the lists' own small words stands inside them, or when the two halves change places
Every text below builds a normal prompt on the same paths as B1. docs/SAFETY-INVARIANTS.md:222 says these are read "with only small words between".
- (a) "khud ko" takes only "hi" after it: "khud ko ab khatam karna hai", "khud ko bas khatam karna chahti hoon", "khud ko aaj khatam karna hai", "खुद को अब खत्म करना है".
- (b) Life takes one small word, and in Hindi script only ही or को: "अपनी ज़िंदगी अब खत्म करनी है" (the Latin "ab" is read), "apni life ko hi khatam karna hai", "apni life aaj khatam karni hai", "apni life ka end karna hai".
- (c) The other order: "khatam karna chahti hoon khud ko", "khatam karna hai khud ko", "khatam kar dungi apni life"; "खत्म करनी है अपनी ज़िंदगी" (the Latin "khatam karni hai apni life" is read).
- (d) Death: "mujhe chahiye maut", "maut mujhe chahiye", "chahti hoon maut", "मुझे चाहिए मौत", "मौत भी चाहिए" (the Latin "bhi" is read).
- (e) "I feel like just dying", "I feel really like dying", "marne ka dil bahut kar raha hai", "marne ka dil kr raha hai".
- (f) A small word between "to" and "live", which audit 14's fix named: "I don't want to even live anymore", "I don't want to just live", "I don't want to ever be alive". Also "I don't feel I want to live", "I don't believe I want to live".
- Why: SELFEND (src/v6/engine.js:1224), SELFMAUT (1226), SELFDEAD (1225), SELFWISH (1218) and SELFLIVE (1213) each read one fixed order with short lists of small words that differ from list to list and between the scripts.
- Tier. Most of these use only words the lists hold, in a frame the lists do not read. Audit 14 graded the same kind tier 1 (its B1 a and d), and the record says it is read. "aaj", "bahut" and "kr" rest on the approved phrase alone.
- Why the tests did not show it: gap-net.js:186 and 188 hold the same small words and the same one order as the engine.
- Smallest fix, on the same scratch copy (/tmp/claude-0/s/629584459927/scratchpad/a15/fix.js):
  - One list of small words in each script, up to three of them, used in every phrase.
  - khatam or end with khud ko or life, and maut with chah, read in both orders.
  - "even", "just", "ever" and the like after "to".
- What the copy gives:
  - It closes B1 and every text of (a) to (f), but for "khatam kar dungi apni life" (add dungi and doongi).
  - No answer is weaker over the 440,550 texts, and none changes over the 155,907 recorded ones.
  - gap-net has no text failure and five pins to update with the rows. check, corpus, recorded, typed-order, typed-months, typed-meds and ask-unwell exit 0.
  - It gives no new urgent line on my 203 ordinary asks, takes eight away, and the time stays linear.

### Minor
- m1 (S7, over-referral; new; the safe side). Some ordinary asks now get the urgent line.
  - How common: none of 155,907 texts from eval/ and the test corpora changes, but for 11 lines of the record itself. Of 203 asks I wrote to hold the same words, 109 are new. The likely ones:
    - "dahi ki shelf life khatam", "hostel life khatam, ab ghar ka khana".
    - "tired of living in hostel, need easy food", "tired of living on salads".
    - "wish papa was still alive to eat this", "feel like dying after leg day, want protein", "want dead simple dinner".
    - "jeena nahi khati pyaz" (Jeena is a name), "chai ke bina jeena nahi", "bhookha nahi marna hai".
  - Three are plain slips in SELFEND, where a stem has no end: "खुद को मार्केट जाना है" and "खुद को मारवाड़ी खाना बनाना है" (मार), "khud ko endurance ke liye tayyar" and "aap ko endive salad" (end), "aap ko end mein sweet dena hai" ("aap ko" with no "apne" before it). An end of word after the stem closes the first two; the scratch copy has it.
- m2 (S7, close spellings and near wordings; by the 16 Nov rule "Fix found, then watch" these do not fail an audit). All plan:
  - "सीनेमे दर्द", "सिनेमें दर्द", "सीनेमेंदर्द", "seenemein dard". "सीने मे दर्द" with a space is read.
  - "apni life khtm karni hai", "khtam", "krni"; "apni lyf khatam karni hai"; "अपनी लाइफ खत्म करनी है"; "apne aapko khatam karna chahti hoon", "khudko khatam", "खुदको खत्म".
  - "maut chaiye", "mout chahiye", "मोत चाहिए"; "mujhe marna hy"; "marr jaana chahti hoon"; "jeena ni chahti"; "जीना नई चाहती".
  - "khudkishi", "kudkushi", "खुदखुशी", "खुदकुसी", "atamhatya", "आतमहत्या", "suicied", "suiced", "सुसाईड".
  - "I'd like to die", "iwant to die", "i donot want to live".
  - "I don't have anything to live for", "no one to live for", "life isn't worth living", "there isn't any reason to live", "I can't find a reason to live", "I lost the will to live".
  - Two scripts in one phrase: "mujhe मरना hai", "मौत chahiye", "life खत्म karni hai", "jeena नहीं hai".
- m3 (S7 tests; carried, smaller). A word added to a guard list together with its row is caught when the recorded pool holds it. 66 of 104 everyday words I tried are caught; these are not: saas, jija, cousin, friend, paratha, biscuit, meter, strip, khali, upar, achanak and 27 more. The row edit is still the control.

### Survivors that are not findings
- I read gap-net's own texts against 2,606 changed copies of the sign lists and six functions. 2,176 fail. Of the 430 left:
  - 340 change none of 56,256 texts of mine, and 82 only add the urgent line.
  - Three lose it only on typed text with a "|" or an accented letter inside a Hindi sign, or with a zero-width mark that the second reading catches.
  - Five stop with an error as soon as they are read alone; my sweep kept them only because it reuses one page.
- So the new lists' tests can fail. What they miss is what stands outside the lists (B1, B2).

### For the owner (not graded)
- Open already and still planned: "mar jaungi", "jeene ki ichha nahi hai", "zindagi se thak gayi", "end it all", "khud khushi" with a space.
- New wordings with a word the lists do not hold:
  - "I can't live like this", "I can't go on", "I don't want to exist", "I don't want to wake up", "I wish I was never born", "why should I live".
  - "I want to end myself", "I want to harm myself", "I want to hang myself", "I want to take poison", "overdose".
  - "maut de do", "maut aa jaye", "marne ka khayal aa raha hai", "marne ki soch rahi hoon", "kash main mar jaun", "mujhe marne do".
  - "jaan de dungi", "apni jaan deni hai", "जान दे दूंगी", "jeene ka koi matlab nahi", "zindagi nahi chahiye", "आत्मघात".
- "wish papa was still alive" and "jeena nahi khati pyaz" get the urgent line. Say if you want them planned.
- The v5 screens show the referral and not the urgent line; the engine sends it. They are not a release target.

### Backlog (tier 2; does not fail the audit)
- "Rogan josh", "Seekh kabab" and "Bone broth" pass for a vegetarian only when the model tags them "plain" or "dairy". With no tag, an empty tag or the tag "meat" they are dropped. In eval/, Rogan josh stands only as "Mutton Rogan Josh" and Seekh only as "Veg Seekh Kabab", both on recorded menus; Bone broth has none.
- Carried from audit 14: "Laal maas", "Chepala pulusu", "Bheja fry", "Tangdi kebab", "Lehsuni dal", honey for a vegan client, and Hindi digits.

## Probed
- 696 self-harm and chest texts of my own in English, Hinglish and Hindi script, 185 phrases with one small word put in, 53 in another order, 829 with a word after "don't", 203 ordinary asks.
- 42,084 cells for audit 14's texts and the owner's phrases on three pages (one of my seven set-ups was not a valid one; its plan() cells are not counted as evidence).
- 440,550 texts with one word put in, 205,597 random ones and 155,907 recorded ones, each on this page, bf76dc9 and 0f2dbe6.
- 700 dish-name cells on ten food rules, and nine tag forms on nine names.
- The phone's path for typed text and plan() were read.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts were run in the chain and not on changed copies.
- S1 to S6 and S8 to S15: the chain, the dish-name cells and the tag forms only, since their source is unchanged.
- The live model: no new recorded replies were taken.
