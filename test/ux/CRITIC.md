VERDICT: FAIL
BUILD: a6ac037fbc739a3d59d786a5104a66896d77853b8db3b37b5bd71196ee2f8de4

Round 84. Commit f3a8645 against 0b3c7fe, the build passed in round 83. It corrects C1 to C5 of that round.
Most of it holds. One correction goes too far: a person who types "no sugar sattu drink" at dinner now loses the drink they asked for (F1). Two smaller holes were opened by the same corrections (F2, F3).
This was written before the builder's full screen review ended, because its result cannot change this verdict and the build has to change. The screens of this commit are not judged here. The long gate is the builder's to confirm.

## Findings

F1. Above cosmetic. New. Dinner, all clients: a typed request for a sattu drink is read as a refusal.
- What: "no sugar sattu drink", "without sugar sattu sharbat", "no salt sattu drink", "no roti sattu drink", "not too sweet sattu drink" and "why not sattu drink" no longer count as asking.
- What the client gets: the request tells the AI both 'They wrote: "no sugar sattu drink"' and "Do not add sattu drink or sattu sharbat at dinner." When the AI still answers with the drink on plate 1, the app takes that plate away. With one sattu plate and two others, the two others are shown. On 0b3c7fe all three were shown.
- Why it matters: typing a dish is the main way in, and "no sugar" in front of a drink is a natural thing to write for clients with diabetes or a weight goal. They ask for one thing and get the others, with no word why.
- Criterion: nearest is B11 (the person can change the AI output), and the app's own instruction to the AI, "If it is a craving or a named dish, meal 1 is that food made to fit". The sattu rule of Gemini covers a drink nobody asked for only.
- Where: src/v6/engine.js:228. Any two words may stand between the "no" and the "sattu". To see it: sattuAsked({text:"no sugar sattu drink"},null,null) is false, and was true on 0b3c7fe.
- Correction: let only filler words stand between them (any, the, a, more, that, this, add, want, give, me, have, need, like), and leave "why not" out. I tried this on 13 phrases: the six refusals stay refusals and the seven requests stay requests.

F2. Small. New. A dry powder that now passes, all meals.
- "Rice and urad dal flour", "Rice and moong dal flour", "Brown rice and ragi flour", "Rice and wheat flour" at 40 g. These were dry on 0b3c7fe and on c30f275. Cause: "rice" before "and" counts as a dish even when the name ends in flour.
- "Idli and dosa flour", "Roti and paratha atta", "Ragi malt and almond powder" and "Malt mixed powder": dry on 0b3c7fe, food on c30f275. Same cause.
- "Sattu with lemon" at 30 g, "Besan with spices" at 40 g, "Roasted sattu with spices" at 30 g, "Sattu made of roasted chana" at 30 g: dry on 0b3c7fe, food on c30f275. Cause: besan and sattu count as bare only when they are the whole name, whatever the weight.
- Where: src/v6/learn.js:357. To see it: dryPowder("Rice and urad dal flour",40) is false. The same name is also offered as a swap.
- Correction: do not cut at "and" when the name ends in flour or atta; and read the name without its "with" part as bare when the weight is 60 g or less. I tried both on 20 names, with the C1 dishes among them, and all came out right.

F3. Small. New. A sattu drink at dinner that now passes.
- "Sattu with lemon" and "Sattu with onion and lemon" at 200 g, not asked for, are shown at dinner and offered as a swap. On 0b3c7fe the dry powder rule happened to stop them. Now neither rule does, because the name holds no drink word.
- Where: src/v6/learn.js:304-305. To see it: sattuDrink("Sattu with lemon") is false.
- Correction: at dinner, count a name that is bare sattu followed by "with" as the drink.

F4. Cosmetic. Rescue, typed dish: mock meat loses the line. "Soya chicken chaap" no longer says wheat; "Veg chicken chaap", "Veg mutton chaap" and "Mock mutton chaap" no longer say wheat or soya. The plain names all still do: "Soya chaap", "Chaap", "Tandoori chaap", "Malai chaap", "Afghani chaap", "Mutton chaap and soya chaap".
- "Goat chaap" and "Kolkata chaap" are still said to have wheat and soya.
- Where: src/v6/engine.js:1598. Correction: leave the name alone when veg, vegan, soya or mock stands before the meat, and add goat.

F5. Cosmetic, as before: "dont want sattu", "sattu nahi" and "sattu-free" still count as asking. "Soy kheema", "Soya bean nuggets", "Soya stick" and "Nutri kulcha" pass after 9:30 pm. C6 and C7 of round 83 are untouched, as stated.

## The five corrections

- C1: the named dishes are food again, and "Buttermilk and cumin powder" too, which was dry before. Opens F2 and F3.
- C2: holds for mutton, lamb, gosht, chicken and murgh. Small side effect: F4. Planned plates still hold every chaap back, as stated.
- C3: plain refusals are now read as refusals. Goes too far: F1.
- C4: holds. Chhatur, chatu, lemonade, juice, beverage and shikanji are taken out at dinner. Leaving "Roasted gram flour drink" is accepted.
- C5: holds for the names listed, including "Soya chaanp tikka". Leaving out "champ", "Soya stick" and "Nutri kulcha" is accepted.

## Measured by me

- Rules on the three pages, words, the learning test (704 of 704) and the Wave 2 safety test (201 checks) pass. My own build gives the same three pages byte for byte. The tests do not hold a phrase like "no sugar sattu drink".
- Against 0b3c7fe: none of the 329 food names in the saved AI replies changes, the home lists are the same in 128 cases, 22,650 pairs of names keep their grouping, the 1,200 compared requests are the same, and the probes of rounds 81 to 83 give the same results.

## Not inspected

- The full screen review, the fast gate and the replays of this commit: still running when this was written. No layout, style or label file changed in the diff.
- The long gate: the builder's to confirm. I started no gate and no full review.
- Live AI replies, the owner's own phone, and the server with live traffic.
