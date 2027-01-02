VERDICT: FAIL
BUILD: d02b2a2d885b9f1671b3fa190f9f1525897c4bf425f4785bbdb56b9e0eb44d20

Critic round 81, commit 3d1188c compared with e5766e7 (my round 80 build). It builds the ten rules of Gemini's fourth check. Nothing is wrong on the screens. One dish-resting rule got worse with the last name added, and one late-evening rule has a gap. Both are one edit in src/v6/synonyms.js, which I tried in my own copy.

## Findings, most serious first
- **F1. Minor, and new in this build. Sprouted moong can come back while it rests, under the name "green moong sprouts".** (src/v6/synonyms.js:14-15, commit 0cbafd1)
  - "Green moong" was added to the names of whole moong. So "Green moong sprouts" is now read as whole moong, and no longer as sprouted moong. ("Sprouted green moong" was not matched before either.)
  - Measured with written replies, snack, vegetarian, North. The client had "Sprouted moong chaat" and it rests. Three and five days later a plate "Green moong sprouts chaat" is shown. On e5766e7 and 9d7520f it is taken out. The swap list has the same fault (measured on day five).
  - It works the other way too: after "Green moong sprouts chaat", "Moong sprouts chaat" is shown again from day three.
  - Why it matters: sprouted moong is on the snack lists of the North, the West and the East, and the live AI writes "green moong" (that is why the name was added). The client sees the same dish again inside its rest, which is what this work is meant to stop.
  - After 9:30 pm sprouts are still held back under every name I tried.
  - Smallest correction: add "green moong sprouts|sprouted green moong" to the sprouted moong row, and a test for it.
- **F2. Minor. After 9:30 pm soya granules still get through under other common names.** (src/v6/synonyms.js:28, LATEDISH in src/v6/learn.js:97)
  - "Soya chunks", "Soya wadi", "Soya granules" and "Nutrela" are held back. "Soy granules", "Soya keema", "Soya mince", "Soya nuggets", "Soya chaap" and "Soya vadi" are shown on a plate and offered as a swap.
  - Soya keema and soya mince are granules, and Gemini's rule names granules. Before this build none of these names was held, so it is a gap and not a step back.
  - Smallest correction: add "soy granules|soya keema|soya mince" to the same row. Nuggets, chaap and vadi are for Gemini to decide.
- **Both corrections tried in my own copy:** F1 is gone in all cases above, the three names of F2 are held, the learning test is 603 of 603, 640 meals for made-up clients show no dish against a food rule, and the three live requests stay word for word the same.
- **F3. Cosmetic. A dish with "flour" in its name can lose its plate.** Over 15 g, "Ragi flour malt", "Rice flour sevai", "Rice flour adai", "Ragi flour kozhukattai" and "Ragi flour halwa" count as dry flour (DRYMADE, src/v6/learn.js:350). The other way round, "Sattu", "Besan", "Ground roasted chana" and "Powdered roasted chana" at 30 g pass. A plate is never taken when it is the last one.
- **F4. Cosmetic, rare. A phone number before a five-digit amount now goes through whole.** "987 654 3210 12345 kcal" is 15 digits, so it is no longer seen as a number; e5766e7 took it out. Nobody writes 12345 kcal, and the policy says unusual formats can pass.
- **F5. Cosmetic. The email link's empty edge can lie over the next button.** In 2 of 45 cases, both with an address of 48 letters: 3 px over "Remove my data from this phone" (My food, 320 px) and 1 px over "I agree" (returning card, 390 px). The words do not touch, and "Remove my data" asks first. It happens when a long address ends on the last line of the words.

## The email link in "I agree" (the only change a client can see)
- Measured by me on set-up, the returning card and My food, at 320, 360 (set-up only) and 390 px, at 100, 130 and 200 % text, with a short and a long address: 45 cases. The link is 45 px high or more, wraps with the sentence, stays inside the screen, and never meets the Privacy Policy link. Nothing is cut. It opens the mail app.
- The review's own pictures show it on set-up only. On the returning card and in My food I made my own.

## What holds
- **Snacks:** the sentence on varying added protein goes only from 160 kcal, for small and large clients at six appetites. Onion is left out for a Jain client. With no known target it counts as small.
- **Poha:** every rice-flake name I tried rests together. Jowar, ragi, bajra and matki poha, chivda, chilla and cutlet keep their own rest.
- **Snack salads:** held for five days after the meal, back from the sixth or seventh. Beside another snack and at lunch they start no rest.
- **Eggs after 9:30 pm:** egg whites, poached egg, "Anda boiled" and "Egg boiled" become 100 g and the figures go down by the right amounts. Both rows are the USDA file's own.
- **West breakfast:** 15 lines, both new ones fit for no wheat, no milk, no nuts and diabetes. Idli on a weekday comes with the words on batter kept in the fridge.
- **Requests without a learning summary:** only the dry powder sentence and the West lines changed, as the commit says.
- **Built pages:** byte for byte what the sources give (built in my own copy). The list of exceptions for the screens is empty, the one for words is unchanged.
- **Run by me on this build:** words, rules on all three pages, learning 603 of 603, wave2.js 201 checks, and the "I agree" and policy parts of wave1-screens.js. All passed.
- **The full review** (ended 06:55 UTC, run by the builder, report read by me): 212 states, 1,908 checks, no violations, every planted fault caught. Fast gate 22 of 22.
- **Pictures:** I saw the first picture of all 212 states at 320 px light, the changed screens at 320 px light and dark and at 360 px with 130 % text, and eight main states at 390 px dark and 360 px with 130 % text. The look is unchanged, nothing is cut or crowded.

## Faults in the draft report to Gemini
- **The snack target is wrong.** Section 4 and open fact 3 say "about 80 kcal". The request that was sent, and the line on the plate, say about 70 kcal and 5 g protein. So plate 2 is 106 kcal against 70.
- **3.8** should say what the new name does to sprouts, or that it is corrected (F1).
- **1.3 in Section 2, and 3.3:** "no soya chunks, wadi or granules" is true for those three names only (F2).
- **3.10:** "8 to 14 digits never pass with a unit" is too strong. "2345 6789 g" and "2345 6789 pm" pass as two amounts, and see F4. Lists of amounts are cut more widely than the two examples: "300 500 200 kcal", "20 30 40 50 g", "100-150-200 g".
- **3.2:** "Sattu" alone also passes, like "besan", and "similar dishes" has the gaps in F3.
- **One more fact for Gemini:** without the bare "mug", "Mug usal" (whole moong in Marathi homes) is no longer known as moong. After 9:30 pm it is now let through; before, it was held. This comes from Gemini's wording and is no fault of the build.
- **Right as far as I could test:** all nine plates with their grams, totals, kcal and protein against the saved replies; nothing removed or cut; the same three requests on 9d7520f and 3d1188c; every figure in Section 5 and in open facts 1 and 5, counted again from the replay files; the USDA numbers in 3.7; 79 new learning checks.

Not inspected:
- The long gate: it was running when I wrote this. The drill and server-limits.ts I did not run myself.
- The live AI: I read the three saved replies and made no request.
- The replays: I counted their output again and did not run them again.
- Every state by eye in every size. For the rest I rely on the measured review.
- The films: not changed in this round, not measured again.
- The owner's own phone, a screen reader, a phone in the hand.
- The words with the owner's own details: they do not exist yet.
- Whether the words or the policy meet the law. No lawyer has read them.
