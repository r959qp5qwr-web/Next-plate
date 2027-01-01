VERDICT: PASS
BUILD: 2832226f54050a3e14810bb1d176452b6d82c7e3d67bbc74931e3dcbdae6d6b2

Critic round 79, commit 20d7665, compared with 2b916a9 (my round 78 build). One sentence changed. No finding is above cosmetic. D1 is fixed, C6 is still open, and there is one new cosmetic point about the review's pictures, not about the app.

## The change
- **D1, "Nothing is sent before you tap": fixed.** Section 4 of the policy now says "None of your answers is sent before you tap "I agree (18+)". After that, your phone sends ...". That is true: the internet address reaches the cloud host when the page opens, the answers do not go out before the yes.
- The sentence is in both built pages, and the old one is in neither. The diff holds src/v6/policy.js and the two built pages, nothing else. The built pages are byte for byte what the sources give (built in a copy).
- I measured policy and policy-end myself with the review, at all 9 sizes (320 to 412 px, light and dark, 360 px at 130 % text): no violations.
- On the page as the server sends it, at 320 px at 100, 130 and 200 % text and 360 px at 130 %: nothing runs off the side, nothing is cut at the top or at the end, the last line has 28 px under it, no request is sent and there are no page errors.
- Looked at: the sentence at 320 light and dark, 390 dark and 360 at 130 %; the end of the policy at 320 (100, 130 and 200 %), 360 at 130 % and 390 light. It reads well.

## Open, cosmetic
- **C6. The email cannot be tapped.** In the words and in Section 8 of the policy it is plain text. A mailto link would save a person with a complaint from copying it by hand. It was not asked for; that is the owner's choice.
- **E1. The review takes no picture of the end of the policy on the smallest screens** (test/ux/review.js: at most 14 pictures a state). At 320 px and at 360 px with 130 % text, the last picture of policy-end stops at Sections 6 and 7, so who to write to is not in it. The end is measured there, and I looked at it with my own pictures.
  - I missed this in rounds 77 and 78. The end at 320 px that I named in round 77 was the builder's own picture, not the review's.
  - Correction: let policy-end take its pictures from where it lands, as the sheets opened at one question do.
- **From C2, rare.** "987 654 3210 9:30 pm" and "987 654 3210 200-250 g" lose the number but spoil the amount. "987 654 3210 min" and a landline before "gm road" still pass. Five bare weights before one unit, or four of four digits, are taken for a number. The policy says unusual formats can pass.

## Gemini's wording, built as given (not faults of the build; unchanged)
- "Updated: ... Our cloud host and Google Gemini ... let Google's reviewers read flagged requests": only Google does that. Told to Gemini.
- "a random daily request count" (in the words, and in Section 5 of the policy) does not match Section 2, where one number is kept until the data is removed. Told to Gemini.
- The second paragraph of the words has two long lists in brackets. Many of these readers will skip it. It is open, large enough and complete.
- The policy is legal English. That is usual for such a page, and the words before the button carry the plain version.

## What else I ran on this build
- The drill (every planted fault caught), the words, the rules on all three pages, the films (all four pass), the learning test (444 of 444), wave2.js (201 checks).

## Carried over, where the code is the same
- Round 78: the random number, the number before an amount, pudla, the list dots beside the title, one ink for bold.
- Round 77: the 21 swaps, Close, Escape and the phone's Back, nothing sent before the yes, the check of the owner's details, the consent screens (320, 360 and 390 px and 130 % text, not every one in both light and dark), and the overlap check in review.js. That check still caught five of six planted overlaps; the sixth is a kind of link the app does not have.

Not inspected:
- The full review on this exact build. The last full run (212 states, no violations, 15:41 UTC) was on the page before this sentence changed. The stop gate runs it again after me; if it finds anything, this verdict does not cover it.
- The long gate (running now), test/v5/server-limits.ts and wave1-screens.js.
- The replay figures and the four paid test meals in the handoff: the builder's word.
- The other 206 states by eye; for those I rely on the measured review. The missing "a late dinner" tag and the new lines in the AI's instructions: read in the code only.
- The live AI with the new dishes, the owner's own phone, a screen reader, a phone in the hand.
- The words and the policy with the owner's own details: they do not exist yet.
- Whether the words or the policy meet the law, and what Railway and Google keep in fact. No lawyer has read them.
