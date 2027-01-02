VERDICT: PASS
BUILD: 469d19e9fe821c13aaf34f3ec08bcc2399e13e2ab6053a7d0c64bf4d0593df53

Critic round 82, commit c30f275 compared with 3d1188c (my round 81 build, FAIL). It corrects what I found there. F1 and F2, the two findings above cosmetic, are gone. What is left is cosmetic.

## Corrected since round 81
- **F1, sprouted moong.** "Green moong sprouts" and "Sprouted green moong" now rest as sprouted moong. I gave the page the same written replies again: one, three and five days after "Sprouted moong chaat" a plate under either name is taken out, in both directions, and the swap list holds them back. Green moong is still whole moong and green moong dal is still moong dal.
- **F2, soya granules after 9:30 pm.** Soy granules, soya keema, soya mince, soya nuggets, soy nuggets and soya vadi are held back on a plate and as a swap. Before 9:30 pm they are still offered.
- **"Mug usal"** is whole moong usal again and is held back after 9:30 pm. "A mug of buttermilk", "Mug of soup" and "Mug of usal" are no moong.
- **F3, flour dishes.** Ragi flour malt, rice flour sevai, adai, kozhukattai, halwa, sheera and ladoo keep their plate.
- **F4, the phone number before a long amount.** "987 654 3210 12345 kcal" becomes "[redacted] 12345 kcal". Of 56 forms tried on both builds, that is the only one that changed.

## New wrong matches I looked for
- I compared which of 151 dish names rest together before and after: 22,650 pairs. 9 came apart and 49 came together, all of them sprouts, mug usal or the soya names, and all as they should. No dish moved to another rest group.
- Soya mince and keema do not touch mutton keema, chicken mince, mooli wadi, dal vadi, tofu or soya milk.
- Who may eat what did not change: the rule for a client who leaves out soya still knows every one of these names.

## Findings, all cosmetic
- **C1. New. A powder named after a dish now passes as food.** "Ragi malt powder", "Malt powder", "Sevai flour" and "Halwa powder" over 15 g were dropped on 3d1188c and are shown now (DRYMADE, src/v6/learn.js:350). "Ragi porridge powder" and "Dosa powder" passed before too. The AI is told not to list dry powder. Smallest correction, when this line is next touched: a name that ends in "powder" or "flour" is dry, whatever stands before it.
- **C2. A few spellings of soya chunks still get through after 9:30 pm:** "Soy keema", "Soy mince", "Soya kheema", "Soyabean chunks", "Soybean chunks", "Soy wadi", "Nutri nuggets", and "Soya chaap", which the builder leaves to Gemini. The AI is told not to use soya chunks at that hour. Smallest correction: read "soy" and "soyabean" as "soya", as is done for "channa" and "chana".
- **C3. Some dishes with "flour" in the name still lose their plate over 15 g:** tortilla, puri, naan, cake, paniyaram, pakora, omelette, and "laddu" spelled with a u. The last plate is never taken.
- **C4. The email link's empty edge**, as in round 81 (F5): 3 px over "Remove my data from this phone" and 1 px over "I agree" in 2 of 45 cases, both with an address of 48 letters. Left as it is.
- **C5. Rare, and not new.** More than 14 digits in a row with no single amount behind them still go through: "987 654 3210 987 654 3211", or a number followed by "47 158 72". The policy says unusual formats can pass.

## What I rely on for the screens
- app.js, all styles, the dish lists and the request sentences are the same files as in 3d1188c. I checked that with git.
- The full review was run again on this build (ended 07:27 UTC, by the builder, report read by me): 212 states, 1,908 checks, no violations.
- I made the picture sheets of round 81 again from the new pictures and compared them dot by dot: the first picture of all 212 states at 320 px light, the "I agree" and policy screens, and the main states at 390 px dark and 360 px with 130 % text. None differs. So what I judged by eye in round 81 stands: the look is Raw Linen, nothing is cut or crowded.
- The 45 measurements of the email link are from round 81. Its code and its style did not change.

## Run by me on this build
- Words, rules on all three pages, learning 612 of 612, wave2.js 201 checks: all passed.
- 640 meals for 160 made-up clients: no dish against a food rule, one place without a dish, as before.
- The three live requests are still the same, word for word, and the saved replies pass the check with nothing taken out.
- 1,200 requests without a learning summary: no difference from 3d1188c.
- The built pages are byte for byte what the sources give (built in my own copy).
- Fast gate 22 of 22, run by the builder, result read by me.

## The draft report to Gemini
- My corrections from round 81 are in: the 70 kcal target, 3.2, 3.3, 3.8 and 3.10. I counted the new replay files again, and the tables in Section 5 and open facts 1 and 5 still hold.
- **One word in 3.8:** "Mug usal" and "Mugachi usal" do not both "stay" whole moong. "Mugachi usal" was never known before; it is added now.
- **Section 6** names round 81 for this review. It is round 82.
- C1, C2 and C5 can go in as open facts, with soya chaap.

Not inspected:
- The long gate: it was running when I wrote this. The drill and server-limits.ts I did not run myself.
- The live AI. No request was made on this build.
- Every state by eye in every size. For the rest I rely on the measured review.
- The films: not changed, not measured again.
- The owner's own phone, a screen reader, a phone in the hand.
- The words with the owner's own details: they do not exist yet.
- Whether the words or the policy meet the law. No lawyer has read them.
