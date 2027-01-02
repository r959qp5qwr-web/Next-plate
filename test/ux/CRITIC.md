VERDICT: PASS
BUILD: 287f5619bce52495ccb9af66f7b2a82b3dabfdffab53b9f7c420ba6d76154587

Round 86. Papers only: commit d31f5bd against b35a8b2, whose page passed in round 85 and is live since today.
The papers say what is so, as far as it can be read from outside. The live page is byte for byte the page I passed. None of the owner's details were added. One cosmetic point is new (C8); C1 to C7 of round 85 stay open.

## Checked for this round

- The diff holds two files: handoff-next-plate.md and hosted/v6/README.md. The three built pages are the same bytes as in round 85.
- www.nextplate.in, read only: /health says owner true, gate true and page b35a8b2. test/deploy/verify-live.sh ends with "same page", 650,391 bytes on both sides, with the owner's details in the page. /privacy and /sw.js answer 200.
- The owner's details: a search of the added lines for the name, each part of the address, the PIN code and the email finds nothing. The postal address and the email stand in no file of this commit.
- The figures in the "Live now" row are right: learning tests 712 of 712, fast gate 22 of 22, frozen text gate 61 of 61 (read in the builder's gate log, which ended with exit 0), 212 screens, round 85 PASS. The open condition of round 85, the long gate, is met.
- The way back: 16ed865 is the last server change before 667aeea, as the row says. I ran the new server code on this machine with the page of 667aeea and made-up details: it opens, /health is 200, and the page is the same bytes once the details are taken out.
- Words check: no banned words outside the 68 listed exceptions.

## Findings (all cosmetic)

C8. New. Two older lines of the handoff now disagree with the new ones.
- What: handoff-next-plate.md:336 says "Wave 1 is built on this branch and not live", while line 212 now says its settings are live since 27 Dec. handoff-next-plate.md:287 says the Phase 1 screens are "built, not live" and "wait for Deploy".
- Why it matters: no client sees it, but this file is what the next chat starts from.
- Correction: mark both lines as live, with the date.

Open from round 85, in its words. "New" there means new in round 85:

C1. New. All meals: dry powder "with lemon" now passes as food.
- What: "Roasted chana powder with lemon", "Ragi flour with lemon", "Peanut powder with lemon", "Flaxseed powder with lemon juice", "Sattu powder with lemon", "Gram flour with lime", "Besan with lemon" and "Idli podi with lemon rice" at 30 to 40 g. All were dry on 0b3c7fe.
- Why it matters: a plate could list a spoon of raw flour as food. None of the 329 food names in the saved AI replies is like this, and the request asks the AI not to list dry powder.
- Where: src/v6/learn.js:356, the words lemon, nimbu and lime in DRYMIXED. To see it: dryPowder("Roasted chana powder with lemon",40) is false.
- Correction: let lemon count as a mix only when the food before "with" is sattu.
- "Sattu with lemon" at 30 g at breakfast, which the builder asked about: cosmetic. 30 g can well be the dry weight of the drink that is allowed there.

C2. New. Dinner, typed request: three odd ways of asking for sattu are read as a refusal.
- What: "don't skip sattu drink", "cant do without sattu drink" and "no give me sattu drink" (no comma) counted as asking on 0b3c7fe and do not now. The effect is the one of F1 in round 84, but these are rare wordings. With a comma, "no, give me sattu drink" asks for it.
- Where: src/v6/engine.js:228. Correction: take "give" off the list of filler words, and do not read skip, avoid or without as a refusal after don't or can't.

C3. New. Dinner: a cooked sattu dish served with lemon is taken for the drink.
- What: "Sattu cutlet with lemon wedge", "Sattu chokha with lemon" and "Sattu balls with lemon", when nobody asked for sattu, take their plate away. On 0b3c7fe they were shown. The client gets one plate fewer; the last plate always stays, and a typed or usual sattu dish is kept.
- Where: src/v6/learn.js:304. Correction: add cutlet, tikki, balls, chokha and upma to SATTUDISH.

C4. Left from round 83, not worse. Two flours behind a dish: "Roti of jowar and bajra flour", "Chilla of moong and besan flour" and "Dosa of rice and urad flour" still count as dry. "Buttermilk and cumin powder" does too, as on every passed build.
- Where: src/v6/learn.js:357. Correction: apply the new "and" test only when "and" is the word the name is cut at.

C5. Rescue, typed dish: "Chicken chaap and veg salad" and "Mutton chaap with soy sauce" still say wheat and soya, because of the "veg" and the "soy". For soy sauce that is fair. "Kolkata chaap" also still says both. Same as 0b3c7fe.
- Where: src/v6/engine.js:1598.

C6. Left as stated: "sattu nahi" and "sattu-free" count as asking. So does "don't want sattu" typed with a curly apostrophe, which iPhones put in by themselves. Correction: accept both apostrophes at src/v6/engine.js:228.

C7. Open from round 83 and untouched: the phone number forms of its C6, the email link's edge 1 to 3 px over the next button in 2 of 45 cases, and more than 14 digits with no single amount behind them.

## Not inspected

- The release steps themselves: the Railway settings, the server code as it runs there, the refusal of a request without the code (401), and the phone-sized browser visit. I read only what the site shows.
- A live plate, a phone in the hand, and WhatsApp's own browser. The release record says the same.
- No screen review, no gate and no plate request in this round. No page, source, test or film changed.
