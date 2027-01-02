VERDICT: PASS
BUILD: dcfee72ac71769588f281f7c4f23618a6b21bd7c5a4b66dc8539139f15b98d6b

Round 83. Commit 0b3c7fe against c30f275, the build passed in round 82. It builds the six rules of Gemini's fifth check.
Nothing above cosmetic was found. C1 and C2 are new in this build, and C2 was not in the builder's list of differences.
The long gate (frozen-text-gate) had not finished when this was written. This PASS does not stand in for it: the typed-word code and the food words changed, so that gate must end with no failure before anything is released.

## Findings (all cosmetic)

C1. New. Dry powder, all meals: some finished dishes lose their plate because the name ends in podi, flour or atta.
- What: over 15 g, "Mini idli tossed in podi", "Idli and podi", "Curd rice and podi", "Roti of jowar flour", "Chapati of whole wheat flour", "Dosa of rice flour", "Chilla using moong flour" and "Sattu with lemon" now count as dry powder. On c30f275 they passed.
- Why it matters: the client gets one plate fewer. Nothing wrong is shown, and the last plate is never taken away.
- How often: none of the 329 food names in the saved AI replies changes, and no home dish does.
- Whose: Gemini's rule says a name ending in flour or podi fails, so the wording is given. The build already softens it for "with" and "made of".
- Where: src/v6/learn.js:356-357. To see it: dryPowder("Roti of jowar flour",80) is true, and was false on c30f275.
- Correction: also cut the name at "and", "of", "from", "in" and "using" when a dish word stands before it.

C2. New, and not in the list of differences. Rescue, a typed dish, client who leaves out wheat: "Mutton chaap" and "Chicken chaap" now say "Usually has wheat. You leave out wheat."
- Why it matters: that is not true of these meat dishes. It errs on the careful side, and the same was already said of soya before this build.
- Where: src/v5/core.js:138, read at src/v6/engine.js:1607. To see it: dishBreaks("Mutton chaap",[],{diet:"nonveg",leave:["wheat"]}).
- Correction: do not read "chaap" as soya chaap when mutton, lamb or chicken stands before it.

C3. Dinner, typed request: "no sattu please" and "dinner without sattu drink" count as asking for sattu.
- Why it matters: the line "Do not add sattu drink" is then not sent and the check is off. The client's own words still reach the AI.
- Where: src/v6/engine.js:228.
- Correction: do not count a request that turns sattu down.

C4. Dinner, other names of the same drink still pass: "Chhatur sharbat", "Chatu sharbat", "Sattu lemonade", "Sattu juice", "Sattu beverage" and "Roasted gram flour drink".
- Where: src/v6/learn.js:304-305. Correction: add chhatur, chatu, lemonade, juice and beverage.

C5. Soya under other spellings. Better than c30f275, not closed.
- No wheat: "Soya chaanp", "Soya champ" and "Soya stick" pass when the AI also leaves out the wheat tag. The tag is the first guard; this list is the second.
- After 9:30 pm: those three, and "Soya kheema", "Soyabean nuggets", "Soy badi", "Nutri keema" and "Nutri kulcha".
- Where: src/v5/core.js:138, src/v6/learn.js:97, src/v6/synonyms.js. Correction: add these spellings.

C6. Phone numbers on the server.
- New: "100 650 700 1200 g" becomes "100 [redacted] g". Before, "1200 g" was kept.
- As before, these pass whole: "9876 543 210 9876 543 211", "1800 123 4567 1800 123 4568" and "(987) 654-3210 (987) 654-3211". "0091 987 654 3210" leaves "0091".
- Where: src/v5/server.ts:155.

C7. Open from round 82 and not touched: the email link's empty edge lies 1 to 3 px over the next button in 2 of 45 cases, and more than 14 digits with no single amount behind them pass whole.

## The seven differences from Gemini's words

1. "Chaap" alone is soya chaap: accepted. It errs on the careful side for wheat and matches the soya list. Side effect: C2.
2. A swap under 25 g of cooked grain or dal for a vegetable is not shown: accepted, and better than asking only. 10 g and 24 g of millet are held, 25 g is offered, and grain for grain and dal for dal stay.
3. Text after "with" or "made of" is not read as the food: accepted. It brings back "Curd with roasted cumin powder". It is too narrow: C1.
4. Nuts are not named to a client who leaves them out: right. Both new lines say "seeds" only.
5. Plates 2 and 3, and the grams of chana and seeds, are asked and not checked: accepted as stated. A plate far from the target can still come, and its own target score shows it.
6. The line on plates 2 and 3 is not sent with insulin or sugar tablets: right, and needed. Those clients have a target the plates must never go below. It is also left out when the client is not sure about tablets.
7. More dish words in the pass-list: accepted. A few dry names still pass for other reasons, as they did before: "Jau sattu", "Sattu mix" and "Powdered sattu". "Chana powder with milk" and "Flaxseed powder with water" were held before and now pass as mixed food, which is fair (src/v6/learn.js:356-357).

## What holds

- Sattu: lunch and dinner requests no longer name it, apart from the dinner line not to add it. An unrequested drink takes the plate away at dinner only. One plate always stays, and a plate the client asked for stays.
- On the built page with saved replies, a sattu drink among the dinner swaps is not offered and the one-tap change that holds it is listed under "Not offered for this plate". At lunch both stay. No page errors.
- Soya chaap is held for no wheat and after 9:30 pm, in plates and swaps. It does not count as the grain, so the diabetes grain rule stands.
- Two phone numbers side by side both go, in 3-3-4 form and as landlines. Amounts beside them stay, apart from C6.
- Earlier rules: 22,650 pairs of names keep their grouping, the home lists are the same in 128 cases, and the 1,200 compared requests differ only by the new sentences. The probes of rounds 81 and 82 give the same results outside the new rules.

## Measured

- I ran: rules on the three pages, words, the learning test (689 of 689) and the Wave 2 safety test (201 checks). All pass. My own build gives the same three pages byte for byte.
- From the builder's chain, read by me: the fast gate (22 of 22) and the full screen review (212 states, 9 runs, 1,908 checks, no violations).
- Replays of 30 and 80 days: no broken plate, and the same repeat counts as before.

## Screens

No layout, style, label or privacy file changed. I made the nine picture sheets again from the new review. Eight match the sheets I judged in round 81 dot for dot; the ninth differs by a mark of 5 by 1 dots in one waiting picture (plate-ask-wait-1). I also looked at 18 plate, swap and Rescue pictures at 360 px. Raw Linen, grams first, nothing crowded.

## Not inspected

- The end of the long gate. At 10:11 UTC I started a second copy of it by mistake, beside the builder's and against the limits of this round. I stopped only my copy at 10:13. If a check in the builder's run fails on time, run that check again alone.
- Live AI replies: whether the AI keeps to the new lines on sattu, chana, seeds and the target.
- npm run drill and npm run films were not run. The review script and the films did not change.
- The owner's own phone, and the server with live traffic.
