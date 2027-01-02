VERDICT: PASS
BUILD: a556e6a3611f9d5ada926ae6a0f7a4f1ff83a45ff319ecc25b9cb1cb20482701

Round 85. Commit 6de1fcb against 0b3c7fe (PASS in round 83), with the findings of round 84 in hand.
The finding that failed round 84 is closed: "no sugar sattu drink" at dinner gets the drink again. Nothing above cosmetic is left. The corrections did open a few small gaps (C1 to C3), listed below.
The long gate (frozen-text-gate) is the builder's to confirm. It was still running when this was written, and this PASS does not stand in for it: it must end with no failure before anything is released.

## Findings (all cosmetic)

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

## The findings of round 84

- F1: closed. "no sugar", "without sugar", "no salt", "no roti" and "not too sweet" before a sattu drink, and "why not sattu drink", ask for it. In my test of one sattu plate and two others, all three are shown again, with and without diabetes. Plain refusals stay refusals. The builder's reason for no lookbehind is sound, and the page holds none.
- F2: closed for the names I gave, "Ragi malt and almond powder" among them. Side effect: C1.
- F3: closed. "Sattu with lemon" and "Sattu with onion and lemon" are taken out at dinner. On the built page with saved replies "Sattu with lemon" is not offered as a dinner swap and is offered at lunch. Side effect: C3.
- F4: closed. Mock meat names say wheat and soya again, and goat chaap no longer does.
- F5: the two spellings are added.

## Measured

- I ran: rules on the three pages, words, the learning test (712 of 712) and the Wave 2 safety test (201 checks). All pass. My own build gives the same three pages byte for byte.
- Against 0b3c7fe: none of the 329 saved food names changes, the home lists are the same in 128 cases, 22,650 pairs of names keep their grouping, the 1,200 compared requests are the same, and the older probes give the same results.
- From the builder's chain, read by me: the fast gate (22 of 22), the full screen review (212 states, 9 runs, 1,908 checks, no violations), and the replays of 30 and 80 days (no broken plate).

## Screens

No layout, style or label file changed. I made ten picture sheets again from the new review. Nine match the sheets I judged before dot for dot; the tenth differs by a mark of 6 by 1 dots in one waiting picture (rescue-wait-1). I also looked at nine plate, swap, Rescue and Builder pictures at 320 px dark. Raw Linen, grams first, nothing crowded.

## Not inspected

- The long gate: the builder's to confirm. I started no gate and no full review.
- Live AI replies, and how often the AI writes names like those in C1, C3 and C4.
- npm run drill and npm run films were not run. The review script and the films did not change.
- The owner's own phone, and the server with live traffic.
