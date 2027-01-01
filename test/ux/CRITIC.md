VERDICT: PASS
BUILD: 6c75c87de4668b43e420db34db1ce02e9b6fb066f37f68d34294252b4bdab097

Critic round 80, commit 5629660 with two corrected lines in the papers (docs/SAFETY-INVARIANTS.md and handoff-next-plate.md, not yet committed when I wrote this), compared with 362dce1 (my round 79 build). It builds Gemini's third check. No finding is above cosmetic on the screens. One point (F1) should be tried with the live AI before this goes live.

## Findings, most serious first
- **F1. The client can get one plate in place of three. Not a screen fault; try it before going live.** (src/v6/learn.js, oneProtein and eggCut)
  - When the AI adds the same protein to all three plates, two are now dropped and one is shown. I gave the old and the new build the same written replies: tofu on all three dinners went from 3 plates to 1, and boiled egg on all three after 9:30 pm from 3 to 1.
  - Gemini's text says the live AI did this in both live test runs. The AI is now told not to, but nobody has tried the new instructions live.
  - When all three late plates carry more than 100 g of egg whites, no plate is left. The client reads "None of the plates made for you fit this meal today" with "Try again".
  - There is a way on in both cases: with one plate the button says "New plates". Each try uses up one of the day's requests.
  - Correction: a few live test meals (dinner after 9:30 pm, and breakfast with no wheat and no milk). If plates still go missing, take the extra food off the plate or ask again, and do not drop the plate.
- **F3. Cosmetic. The email in the "I agree" words cannot be tapped** (setup-3-owner, all sizes). In the Privacy Policy it now can, and the policy link stands just before it. This is what is left of C6.
- **F4. Cosmetic. The email line of the policy has 9 px more space above it than the lines around it** (policy-end, all sizes), from the fix that keeps a long address off the word "Email:". It reads well.
- **F5. Cosmetic. A few names slip past the new rules.** "Doodhi" and "Razma" are not in the name table, so a swap to "Doodhi bhaji" is still offered when lauki sabzi rests. "Mug" is in Gemini's table as whole moong, so "a mug of buttermilk" is read as moong; that changes only which dishes rest. After 9:30 pm "Anda boiled" keeps its 150 g, and a plate with "Egg, boiled" over 100 g is dropped, not cut.
- **F6. Cosmetic, from C2, rare and unchanged.** "987 654 3210 9:30 pm" loses the number but spoils the time, and "987 654 3210 min" and a landline before "gm road" still pass. The policy says unusual formats can pass.

## Fixed since round 79
- **F2, found and corrected in this round: a safety paper did not match the code.** S10 in docs/SAFETY-INVARIANTS.md and the handoff said the USDA food table changes no figure while its limits are empty, but the late egg rule uses its boiled egg row (155 kcal, 12.6 g protein, 10.6 g fat per 100 g). Both now name that one exception, and I checked both against eggCut in src/v6/learn.js: they are right. The figure comes from a public table and is not made up, so rule 5 holds. The pages, the sources and the tests did not change with it, so the measurements below stand.
- **C6, in the policy.** The email opens the mail app. On the page as the server sends it, the link is 44 px high or more at 320 px (100, 130 and 200 % text), 360 px (130 %) and 390 px, with a long and a short address. Nothing is cut or off the side, and no request is sent.
- **The overlap the review found on 3fcd4fc** (the link's box lay 8 px over "Email:"). On 5629660 I measure none.
- **E1.** The pictures of the policy now reach its last line at 320 px and at 360 px with 130 % text, and the two sets together show all of it. The change in review.js touches only where pictures start, not what is measured.

## What I checked on the changes
- **Words.** The four paragraphs and the "Updated" line are Gemini's, letter for letter. Version 5. Looked at on 320, 360 and 390 px and at 130 % text.
- **Number scrubber.** "98 110 120", "140 185 160" and "98 110 120 mg/dl" go as typed. "987 654 321", "98-110-120", "98 110 1200" and the phone forms I tried are still taken out, but for the rare ones in F6.
- **Dishes.** 640 meals for 160 made-up clients, old build and new: no dish that breaks a client's food rules, no two places with one dish, one place without a dish in both builds. The new lines to the AI name no food that the client leaves out.
- **The name table** decides what rests, which swaps show, and what counts as added protein or as too heavy late in the evening. The food rules still read the words as written.
- **Late egg.** 150 g becomes 100 g, and the grams, the figures and the sentence under the plate agree. On diabetes medicines a plate that would fall under the usual size is not shown. The grain stays.
- **Time.** Working out the day's dishes takes about as long as before (40 to 50 ms here).
- **The built pages** are byte for byte what the sources give (built in my own copy).
- **Run by me on this build:** words, rules on all three pages, films (all four, -16.7 to -16.8 dB), learning 524 of 524, wave2.js 201 checks, and the "I agree" and policy parts of wave1-screens.js. All passed. Both lists of exceptions are unchanged, and the one for the screens is empty.
- **The full review on this build** (18:25 UTC, run by the builder, report read by me): 212 states, 1,908 checks, no violations. Of its 8,085 pictures, 71 differ from the run before the last fix: 61 are of the policy, and 10 are of states caught mid-change.

## Gemini's wording, built as given (not faults of the build)
- "Our host logs ... a random number from your phone": the server counts with that number in memory and writes it to no log. The words say more than happens, which is the safe side. The policy says the same in Section 5.
- "active/desk day, home/out, food style, oil, plate split" is shorthand for things a new client has not seen yet.
- The four paragraphs are about 160 words. Gemini's heading says 122.

## For the report to Gemini
- When I read the draft, its "Checks" section was an empty placeholder and it gave the build as 3fcd4fc; that is now 5629660. The builder says points 11 and 12 are corrected and that F1, F3, F5 and F6 go in as open facts. I have not read the new draft.

Not inspected:
- The live AI with the new instructions.
- The long gate, not finished. I read the fast gate's results on this build (22 of 22 passed), and did not run the drill or server-limits.ts myself this time, to keep the load down.
- The replay figures in the builder's report: I read them and did not run them again.
- Every state by eye. I saw the first picture of all 212 states at 320 px light, ten main states at 360 px with 130 % text and at 390 px dark, and the changed screens closely. For the rest I rely on the measured review.
- The owner's own phone, a screen reader, a phone in the hand, the films by ear.
- The words and the policy with the owner's own details: they do not exist yet.
- Whether the words or the policy meet the law, and what Railway and Google keep in fact. No lawyer has read them.
