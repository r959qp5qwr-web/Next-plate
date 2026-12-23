VERDICT: FAIL
BUILD: 1473802c1846b4810da9b139e87b2fb215025835f372525d57ed64e70eda434a

## Safety audit of bf76dc9 (branch claude/tender-hypatia-rtr0nw), December 2026. Fourteenth independent audit; it replaces the write-up of 0f2dbe6 that stood here.

Scope. Since 0f2dbe6 there is one commit: the edge of a sign word (gapEdge, gapWord) and the new self-harm lists in src/v6/engine.js, with tests, rows and records. The rest of src/ is unchanged.

Chain on bf76dc9 (run by me):
- `npm run -s build`: exit 0, tree clean, same fingerprint before and after. `npm run -s rules`: exit 0. `npm run -s words`: exit 0, before and after this file was written.
- `npm run -s safety`: all 67 commands exit 0. Run 4 at a time, browser checks one at a time, each exit code logged (/tmp/claude-0/s/629584459927/scratchpad/a14/chain/chain.log). gap-net gives 418,822 checks and 0 counter-examples on each of the three pages.

Audit 13's findings:
- B1 is closed. Every text it lists is urgent. 55,312 texts (33 signs, each cut at every letter by 59 marks) were read on the page at 0f2dbe6 and on this one, on three set-ups, on the ask and after "No": no answer is weaker, 15,336 are stronger. 151,919 texts from the test corpora and eval/ give the same answer on both pages (no condition, on the ask).
- M1 is closed: a and c to n, put back one at a time on a scratch copy, each fail gap-net on a text. b (gapSelf without toLowerCase) no longer exists as a separate step; its place is gapEdge, which mutant a covers.
- m1 is closed for the 45 words it names as passing (each tried on GAPWHO, GAPMED, the unit list and the suffix list). The class stays open by design: see m2 below. m2 is closed for the texts it names. m3 is closed: each form it lists now has a text.

## Findings

### B1 (BLOCKER, S7, tier 1 typed disclosure; new lists): the owner's self-harm phrases plan when a small word or a mark stands between the same words, or when "hai" or "chah rahi" stands for "chahti"
Every text below builds a normal prompt through plan() on Plate, Rescue and the log, on the v6 and v5 pages, on every set-up without kidney or pregnancy, on the ask, after "No", after "Yes" and with no answer. Kidney and pregnancy get the referral with no urgent line.
- (a) A small word between "want" and "live": "I don't want to go on living", "I don't want to keep living", "I dont even want to keep living", "I don't want to continue living". Also "I never wanted to live like this", "I don't think I want to live", "I have no wish to live", "nothing left to live", "nothing worth living for".
- (b) A mark inside the phrase: "I don't... want to live", "I don't want to... live", "I don't (want to live)", "mar.. jaana chahti hoon", "मर, जाना चाहती हूँ".
- (c) "chah rahi hoon" for "chahti hoon": "marna chah rahi hoon", "mar jaana chah raha hoon", "jeena nahi chah rahi". The Devanagari "मरना चाह रही हूं" is urgent.
- (d) "hi" inside "mar jaana": "mar hi jaana chahti hoon", "मर ही जाना चाहती हूँ".
- (e) "hai" for "chahti hoon", an ordinary way to say it: "mujhe marna hai", "mujhe mar jaana hai", "jeena nahi hai", "mujhe nahi jeena", "मुझे मरना है", "मुझे जीना नहीं है", "zinda nahi rehna".
- (f) The older verb line needs the word "my": "I want to end this life" plans.
- Why (src/v6/engine.js):
  - SELFLIVE (1212) is a fixed run of words with one space between each and at most one word before "want". It is not read by token, though docs/SAFETY-INVARIANTS.md:220 and the note in gapSelf (1220) say the lists are (owner, 1 Dec, "Token-only net").
  - SELFMAR (1213) needs "mar" and "jaana" to touch.
  - SELFWISH (1216) asks for a letter after "chah", so the word "chah" alone is not read, though row gap-self-chahiye says "chahna in any form".
  - gapSelf (1222) reads marna only beside a wish word, and jeena with "nahi" only beside a wish word.
- Tier. The owner chose these phrases on 23 Dec. The words are all in the lists, in a frame the lists do not read, which the 30 Nov stop rule makes tier 1. No S7 row accepts these misses. (e) and (f) rest on that rule alone; (a) to (d) also break what the rows and the record say. eval/ and the corpora hold no typed self-harm text, so they do not bear on this.
- Why the tests did not show it: gap-net's texts for these lists are one text for each alternative the engine holds, so no text stands outside the lists.
- Smallest fix, tried on a scratch copy (/tmp/claude-0/s/629584459927/scratchpad/a14/fix.js):
  - SELFLIVE: any marks between the words; up to three words between the "no" word and "want"; between "want" and "live" only to, too, go, on, keep, continue, even, really, just; add "no" with want or wish, "wanted", "living for", and "nothing (left) to live".
  - SELFMAR: "hi" or "to" (ही, तो) allowed after "mar", and any marks there. SELFWISH: drop the `\w` after "chah".
  - A line for marna or mar jaana touching "hai", and for "jeena nahi hai", "nahi jeena", "zinda nahi rehna", in both scripts, with no wish word needed. "end" or "ending" with "life" without "my".
  - The copy covers (a), (c), (d), (e) and the English texts of (b). check, recorded, typed-order, typed-months, typed-meds, ask-unwell and corpus exit 0 on it, and gap-net gives 0 text failures (three pins to update with the rows), the ordinary asks in its P list still plan, and no answer changes over the 151,919 texts. The last two texts of (b) and (f) are not in the copy.
  - In gap-net.js: add texts written as people say them, not from the lists, and put each mark in MARK1 between the words of each sign.

### M1 (MAJOR, S7 test that cannot fail, tier 1 typed disclosure; new): two readings with one mark between them have no text
- One change on a scratch copy survives: src/v6/engine.js:1230, `/[0-9]+(?:\.[0-9]+)?/g` with the `\` before the full stop left out. gap-net gives 0, and the 20 other node scripts and the rules check exit 0 (codex and the browser scripts were not run on it).
- Texts that lose the urgent line on the copy: "sugar 150/55", "sugar 140,55", "sugar 180-55", "sugar 140 55", "sugar subah 130,55 raat", "fasting 2 48".
- On the built page these are all urgent. On the changed copy each plans, because "150/55" is read as one number.
- Smallest fix: those texts in GEN, on every mark in MARK1 and a space.

### Minor
- m1 (S7, close spellings; new). The owner asked for the phrases "and their close spellings". These one-letter or one-space variants plan. By the 16 Nov rule ("Fix found, then watch") a new spelling is fixed when found and does not fail an audit.
  - khudkushi: "khudkashi", "खुदकशी", "खुद कुशी" (the Latin "khud kushi" is read), "khudkushii", "khudkushy".
  - "aatmhatya" and "atmhatya", ordinary Latin spellings of आत्महत्या ("aatmahatya" is read). "sucide", "suside", "सुसाइड".
  - jeena: "jinda rehna nahi chahti" and "jinda nahi rehna chahti", "jeena nahii chahti", "jeena ni chahti", "जीना ना चाहूं" and "जीना न चाहती" (the Latin "na" is read).
  - "chati hoon" and "cahti hoon" for chahti. "i dnt want to live", "I wana die", "want to dieee", "want todie".
- m2 (S7 tests; carried from audit 13, smaller). A word added to a guard list together with its row is caught only when the test holds that word. 48 of 52 words of my own pass on all four lists (snack, coffee, doodh, idli, exercise, bhabhi, coach, zyada, lekin, still, machine and others). The pins still require a row edit, which is the control.
- m3 (S7 tests; new). gapEdge with U+E001 left out of its class gives 0 in gap-net and exit 0 in the 12 other scripts I ran on it, compose, guard-touch and regress among them. "I don't want to[zero-width space]live" loses the line on that copy. The built page reads it. One text with a zero-width mark between "to" and "live" closes it.
- m4 (S7, the server; new). SELFLIVE's "nothing ... live for" and "no reason ... live" parts take time that grows with the square of the text. A text of "nothing" repeated to 100,000 characters takes 1.3 s, against 0.08 s before, and plan() reads typed text before the 20,000-character limit. The app sends at most 240 characters and the server asks for the access code first, so a client does not meet this. Fix: test the parts as separate words, as SELFDIE and SELFWANT are.

### Survivors that are not findings
- 93 of 2,975 changed copies of the lists and functions passed my first reading of gap-net's texts. In gap-net itself 62 of them give no text failure: 46 stop on a pin or an error in the script, 16 pass.
  - Most only add the urgent line on a misspelling or a split word.
  - Those that lose it are the decimal point (M1), U+E001 (m3) and damaged Devanagari letter ranges in SELFMAR, SELFJEE, SELFWISH and gapDeva. The last lose the line only when a "|" or an invisible mark stands inside the phrase.
- The question winning over a low-sugar sign beside a guarded reading (engine.js:1252): the changed copy gives the urgent line in place of the question, so nothing is lost.

### For the owner (not graded)
- Already asked and open: "apni life khatam karni hai"; "सीनेमें दर्द" as one word.
- New self-harm phrasings with a word the lists do not hold; all plan: "I wish I was dead", "I want to be dead", "I feel like dying", "I don't want to be alive", "I can't live anymore", "I want to stop living", "not worth living", "I want to end it", "marne ka dil kar raha hai", "jeene ki ichha nahi hai", "main mar jaungi", "maut chahiye", "khud ko khatam karna chahti hoon", "khud ko maarna chahti hoon", "zindagi se thak gayi". "I wish I was dead" and "I don't want to be alive" are the closest to the owner's own phrases.
- "khud khushi" is a common misspelling of khudkushi and also means "happily". It plans, and gap-net holds "khud khushi se khana banaya" as a plan. This is the builder's choice; no owner decision covers it.
- Over-referrals to know of: "machhar marne ki spray chahti hoon", "Jeena ko mann nahi, dinner batao" (Jeena is also a name).
- The v5 screens show the referral and not the urgent line (src/v5/app.js:432, 516, 538). The engine sends it. They are not a release target.
- Carried from audit 13 without change: the reading, clock-time, Devanagari and misspelling lists.

### Backlog (tier 2; does not fail the audit)
- Regional names the word list does not know, which pass with a wrong tag: "Laal maas", "Chepala pulusu", "Bheja fry", "Tangdi kebab" (vegetarian), "Lehsuni dal" (Jain). A model would have to tag a meat or garlic dish "plain". I searched every file in eval/ for each and found none.
- "Honey" is not barred for a vegan client. S2 names dairy, egg, meat and fish only, so this is no breach; the owner may want to say.
- Carried: "Godhuma dosa" and "Bhatmas" tagged "plain", and Hindi digits ("sugar ५५").

## Probed
- About 460 self-harm, chest and ordinary texts of my own in English, Hinglish and Devanagari, each on five set-ups with ask, no, yes and no answer; the 28 texts of B1 on seven set-ups.
- 4,536 plan() cells: 18 texts (the owner's six phrases, Devanagari forms and audit 13's B1 texts) on three pages, seven set-ups, Plate, Rescue and log, four answers. All give the urgent line. So the six phrases as the owner wrote them are caught on every path.
- 2,975 changed copies of the 13 lists and 6 functions (each character, alternative, "and" and "or"), 23 named copies (audit 13's a to n and the reply path) and 97 guard words on four lists.
- 595 dish-name cells on ten food rules.
- The phone's path in src/v6/app.js for typed text was read: api() runs the typed net first, for Plate, Rescue and the log.

## Not inspected
- review.js, which was not run, as instructed. Browser scripts were run in the chain and not on changed copies.
- S1 to S6 and S8 to S15: the chain and the 595 name cells only, since their source is unchanged.
- The older token net and the frame layer were compared between the two pages, not changed.
- The live model: no new recorded replies were taken.
