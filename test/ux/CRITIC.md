VERDICT: FAIL
BUILD: 3d8d969e3b303e6046c1da71f7e01840d8e173ec45e6c962594c85f79c52b77c

Critic round 52 on HEAD dd7767b (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: a08157b..HEAD for src/v6, test/usual and the handoff note. The owner's choice (learn from use, no new questions, buttons or screens) is taken as settled.
- The layout holds and nothing else on screen moved. What fails is the new sentence "You did not name X": it can say something untrue, and then tell the person to leave that food out.

## Findings, most serious first

F1. Plate, typed list: cooking oil and ghee are called out as a dish the person did not name. Every width and scheme. B copy, "plain and true"; major.
  - Tapping the app's own example "Only dal, rice and curd at home", with 5 g of ghee on the plate, gives: "You did not name ghee. Leave it out if you do not have it." With "rice, rasam, beans palya" it is
    "You did not name groundnut oil. ..." With diabetes: "You did not name steamed rice and ghee. With diabetes the grain stays, so it is on the plate."
  - Why it matters: nobody lists oil when they say what is cooked. It reads as a telling-off, over an answer that did what they asked.
  - How likely: in the repo's recorded AI plates oil or ghee stands as its own item on 157 of 216 (results-live-6febc1a), 46 of 218 (atrisk window 72758ac) and 4 of 39 (v6 window 72758ac).
    Those are ordinary plates from before this prompt; I have no recorded typed-list replies, so the rate for a typed list is not known.
  - Evidence: src/v6/usual.js, SEASON and isNamed(). SEASON holds lemon, coriander, curry leaves, salt, water and tempering, but no oil, ghee or "for tempering". It also counts against a good plate in the sort.
  - Correction: treat oil, ghee, butter for cooking and "... for tempering / in cooking / tadka" as seasoning in isNamed(). Add those cases to test/usual/check.js.

F2. Plate, typed list: a dish the person did type is said not to be named when the plate calls it by another name. Every width. B copy; major.
  - On screen: "rajma, rice, salad" gives "You did not name kidney bean curry and cucumber and tomato. Leave them out if you do not have them." Both were typed, and it tells them to leave out the main protein.
  - Same in the page's own code for chole / chickpea curry, bhakri / jowar roti, pitla / besan curry, fish curry / sardine curry, raita / curd with cucumber, pulao / vegetable rice,
    pongal / cooked rice and moong dal, soppu saaru / greens curry.
  - Evidence: src/v6/usual.js, DISHSAME and isNamed(). These plate names are mine, not live replies. The prompt does not tell the AI to keep the person's own names for the dishes.
  - Correction: ask for the typed name as each item's name, add the common pairs above, and say the line only when every typed dish is matched on the plate. If one typed dish has no match, the "extra" may be that dish: say nothing.

Cosmetic
c1. Waiting screen after a typed ask: "Planning plates for "rajma and roti only"" stands over "Planned around: gentle weight loss · dishes you have often". A typed ask turns the usual dishes off, so the line is not
  true. Evidence: refresh() calls hooksFor() without the text (src/v6/app.js:228), read by waitCard() at 848. Correction: leave home_usual out of the waiting line for an ask.
c2. Usual dishes: oil eaten twice counts as a dish. Two logged plates with wheat roti and mustard oil give the usual list "wheat roti, mustard oil", which is enough for "dishes you have often" and goes to the AI as two dishes.
  Correction: the F1 rule, also in learnHome(). Fix together with F1.
c3. Several long extras: four long names make the line 130 px tall at 360, 156 px at 320, and 237 and 270 px at 130 % text. At 320x568 the plate starts under the first screen. It wraps cleanly, with nothing cut or
  overlapping. Correction: past two extras, say "This plate has 4 dishes you did not name." The names are under What to serve.
c4. Diabetes with a grain and another extra: "You did not name steamed rice, toor dal ... With diabetes the grain stays, so it is on the plate." "It" has no clear owner, and nothing is said about the other foods.
  Correction: "With diabetes the grain stays, so the rice is on the plate."
c5. Insulin or sugar tablets: "You did not name toor dal and curd." stands alone, with no reason. Never saying "leave it out" here is right for safety. Correction: a second sentence such as
  "They keep this meal at your usual size."
c6. A typed dish that is not on the plate is not mentioned ("rice, rasam, chicken curry" for a vegetarian, or beans palya missing from the plate shown). It was silent before too, but one plate now claims to be the answer.
c7. The button beside "I'll have this" says "New plates" on a typed list. It drops the list, uses one more ask and brings ordinary plates. The words are true and the list cannot be tried again without retyping. Left to the owner.

## What holds
- One plate for a typed list; no "Also for lunch"; the button reads "New plates", not "1 of 1". The best plate is chosen: the one made only of the list came second and was shown first, with no line.
- Back to my plates brings back the first plate, "Next plate (1 of 3)" and "Also for lunch"; Next then works. After a reload the typed answer and its line are still there. "I'll have this" logs it as before.
- "Planned around: dishes you have often" fits at 320, 360, 390 and at 130 % text, and the reason line repeats it correctly.
- On tablets, and with no height or weight given, the line never says "leave it out". The grain sentence shows with diabetes.
- The line is 19 px (24.7 at 130 %), ink on paper. No sideways scroll or text past the edge in any state measured. No page error seen.
- Nothing else moved: with no history, and for "something light", every box and word on Plate, Builder, Rescue and My food is the same as on the live page a08157b, at 320 light, 360 dark and 390 light (0 differences).
- "something light" and "paneer or egg" still give three plates.
- Look: Raw Linen, grams and kcal only, no banned word, no supplement.

## Measured (run by me, this round)
- Own scripts on hosted/v6/index.html with the page's own engine checking made-up AI replies: six typed-list cases at 320, 360 and 390 light and 360 dark; 130 % text for the longest case at 320 dark and 360; the
  usual-dishes plate at 320, 360, 390 dark and 360 at 130 %; tablets at 360; and the flows above.
- Rules: exit 0. Words: no banned word. test/usual/check.js: 53 of 53. test/ux/allow.json is empty.

## Not inspected
- The drill, the whole screen review and films: not run (the review runs separately after this; no film changed).
- Live AI text: every reply here was made up by me, so how often F1 and F2 happen is not measured.
- Dark at 320 and 390 for most typed-list cases, 130 % for the shorter lines, and dinner, snack and breakfast.
- A phone in the hand, a screen reader by ear, the on-screen keyboard. Larger text is simulated.
- The carried cosmetic points of round 51 (set-up and My food) were not measured again.
