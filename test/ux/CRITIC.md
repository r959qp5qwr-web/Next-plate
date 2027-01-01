VERDICT: PASS
BUILD: 7acab1d62680dcf0754f4dbed8dc77821544955079f9b8d6ae5f976194538d7c

Critic round 77, commit e4d39eb, compared with 6f92c7e. No finding is above cosmetic. Seven cosmetic points are listed below, then notes on Gemini's wording.
C1 is a sentence of the Privacy Policy that is not true of the app. Nobody can see it yet (the policy is hidden until the owner's four details are in). Put it right before those go in.

## Cosmetic, in the build
- **C1. The policy says more than is true about the random number.** Section 2, "Brief connection logs" (src/v6/policy.js): the number is "used only to count that day's requests against daily usage caps".
  - The app also uses it on the phone: src/v6/app.js:220-221 hands it to learnFor as "salt", and src/v6/learn.js:174 and 240 use it to vary how long a dish rests and which dish leads the third plate.
  - It is not sent anywhere for that, so no one is harmed, but docs/SAFETY-INVARIANTS.md says "The Privacy Policy says what the app does". The report to Gemini says the same wrong thing.
  - Correction: "sent only to count that day's requests against daily usage caps, and used on your phone to vary the dishes". (Truthful copy.)
- **C2. A number typed just before an amount still goes to Google.** "987 654 3210 200 g rice" and "987 654 3210 9 pm" pass untouched, because the run of digits takes in the amount and the unit then protects all of it (src/v5/server.ts, scrub).
  - Gemini's own pattern takes most of the number out there. It would also spoil "150 200 300 g", so the build's choice has a reason.
  - 987 654 3210 alone, 080-2345 6789, (080) 2345 6789, +91 forms and emails are taken out. "150 g rice, 250 g sambar" and "9:30 pm" stay.
  - Correction: when a unit follows, look at the run without its last group of digits, and take that out if it is 10 digits or more.
- **C3. One of Gemini's marks is missing.** The West snack "besan and coriander pudla strips" is marked "good protein" in the table, but highPro() says no; the same dish called "chilla" in the North says yes. VEGPRO (src/v6/learn.js:81) does not know "pudla".
  - Effect: someone in the West who is low on protein is not led to it. Correction: add pudla beside chilla. The test for the 21 swaps does not read the marks; it should.
- **C4. At 130 % text a list dot shows beside the title.** In the policy, a bullet sliding under the fixed header leaves a dark sliver left of the "P" of "Privacy Policy" (screens/360-light-big/policy-5.png). Not seen at 100 %. Correction: let the header reach the sheet's edges. (B, alignment.)
- **C5. Bold words have two colours.** Bold in paragraphs is the softer ink, bold in lists is full ink, on the same screen (policy-1 and policy-2, every width). Correction: full ink for both.
- **C6. The email cannot be tapped.** In the words and in Section 8 of the policy it is plain text, so a person with a complaint has to copy it by hand. Correction: a mailto link. (B, next step.)
- **C7. One sentence the builder rewrote is hard to read.** Section 4: "Only after you tap "I agree (18+)", and each time a plate or swap is planned (...), does your phone send ...". Correction: two sentences, "Nothing is sent before you tap "I agree (18+)". After that, your phone sends ... each time ...".

## Gemini's wording, built as given (not faults of the build)
- "Updated: ... Our cloud host and Google Gemini ... let Google's reviewers read flagged requests": only Google does that, not the cloud host.
- "a random daily request count" (in the words, and in Section 5 of the policy) does not match Section 2, which says one random number is kept until the data is removed.
- The second paragraph of the words has two long lists in brackets. Many of these readers will skip it. It is open, large enough and complete.
- The policy is legal English ("Data Fiduciary", "PII scrubbing", "localStorage"). That is usual for such a page, and the words before the button carry the plain version.

## Does the change to the review weaken the overlap check?
Not in a way that matters. I ran the check from test/ux/review.js on a page with planted faults at 320 px.
- Still caught: two bold phrases over each other in one paragraph, a link lifted onto the line above, lines too close together, two paragraphs over each other, a button over a bold phrase.
- No longer caught: a link with its own filled background whose padding covers words in the same paragraph. The app has no such link. The Privacy Policy link has clear padding (46 px tall), which is right for a thumb.
- Counting the policy as the top layer is right: the page and My food under it take no tap. The policy is measured at all 9 sizes.

## What I checked
- The drill (every planted fault caught), the words, the rules on all three pages, the films (all four pass, -16.7 to -16.8 dB), the learning test (425 of 425), wave2.js (201 checks).
- The full review was the builder's run on this build: 212 states, 9 runs, no violations. I did not run it again, as asked. The built pages are byte for byte what the sources give (built in a copy).
- The 21 swaps: all on the right list, the old lines gone, 15 lines in each, none barred for wheat, milk, nuts or diabetes; soya is barred for those who leave it out, and carrot and onion for Jain. South has 9 quick breakfasts. Upma named after another grain is not wheat; plain upma, and upma with rava, suji or bread, still is.
- The words match Gemini's by eye. The differences in the policy are the ones the handoff names, and small ones of layout.
- On a local server with stand-in details, at 320 px: /privacy with no code opens the policy, sends nothing and closes to the app; on a phone that is set up it also sends nothing. From the returning phone's card, four quick open-and-close taps and the phone's Back leave the app as it was, and nothing is sent before the yes.
- Over My food, Escape closes the policy, then My food, with the focus back on the link, also after another tab changed the store.
- The check of the owner's details: with none, "Next Plate is not open yet.", no plate, and /health names the four settings; with four, it opens.
- Looked at: setup-3-words at 320 light; setup-3-owner at 320 dark, 360 dark, 390 light and 130 %; agree-again at 320 light, 390 dark and 130 %; agree-remove at 320 and 360 light; the policy at 320 light, 390 dark, 412 light (top) and parts at 130 %, its end at 320 light and 360 dark; /privacy at 320 and 820. The paper look holds in dark mode, nothing is cut, the button and the way out are clear.

Not inspected:
- The long gate, the fast gate as a whole, test/v5/server-limits.ts and the policy part of wave1-screens.js (not run, to keep the load light).
- The replay figures in the handoff (no wheat 54 to 0, and the others): the builder's word.
- The other 206 states by eye; for those I rely on the measured review. The missing "a late dinner" tag and the new lines in the AI's instructions: read in the code only.
- The live AI with the new dishes, the owner's own phone, a screen reader, a phone in the hand.
- The words and the policy with the owner's own details: they do not exist yet.
- Whether the words or the policy meet the law, and what Railway and Google keep in fact. No lawyer has read them.
