VERDICT: FAIL
BUILD: 466a6c6c385bd8ee2ccd4ed705ad7cc542fc3681d07acae47ec42ecbc37af5fe

Critic round 53 on HEAD 7c07cb0 (branch claude/hopeful-lovelace-2idl1r). UX verdict only.
- Same fingerprint before and after measuring. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: dd7767b..HEAD. The owner's choice (learn from use, no new questions, buttons or screens) is taken as settled.
- The new sentences read better and fit at every width. The guard behind them has a hole: with ghee, oil or lemon on the plate, a typed dish is again called an extra.

## Findings, most serious first

F1. Plate, typed list: round 52's F2 is back whenever the plate lists ghee, oil, lemon, salt or another seasoning. Every width. B copy, "plain and true"; major.
  - On screen at 360: "rajma, rice, salad" with kidney bean curry, rice, cucumber and tomato, and ghee gives "This plate also has cucumber and tomato. Leave it out if you do not have it." Without the ghee it is
    silent, as meant. "rice, fish curry, thoran" with sardine curry and coconut oil gives "This plate also has sardine curry. Leave it out if you do not have it." The fish was typed.
  - Why it matters: it tells the person to leave out the food they said they cooked, here the main protein. Oil or ghee is an item on many recorded plates, so the guard is often off.
  - Evidence: src/v6/usual.js, onlyNamed(): "left" asks isNamed(it,[n]) of every item, and isNamed() answers yes for any seasoning. One spoon of ghee matches every typed dish, so left is 0. The same count
    ranks the plates, so a plate that misses a typed dish can be shown first.
  - Correction: leave seasoning items out when "left" is counted. Test: the rajma and fish cases with ghee, coconut oil and lemon added.

F2. Plate, typed list: some cooking-fat names are still called a food. Every width. B copy; major, in fewer cases than in round 52.
  - On screen: "Only dal, rice and curd at home" with "Mustard oil in cooking" gives "This plate also has mustard oil in cooking. Leave it out if you do not have it." Same in the code for "Ghee tadka".
  - From the repo's recorded AI plates, names not caught: Mustard oil in cooking, Mustard oil used in cooking, Ghee tadka, Mustard oil tadka, Ghee in tadka, Ghee on roti, Ghee on phulka, Cumin tempering in ghee, Butter.
    Of the plates with a cooking-fat item, 18 of 166, 5 of 56, 7 of 23 and 0 of 4 have one that is missed (in order: atrisk live 6febc1a, atrisk window 72758ac, v6 live r37, v6 window 72758ac). These are ordinary plates, not typed lists.
    "Ghee on roti" is silent when roti was typed, only because it shares the word.
  - Correction: a name that starts with up to three words and then oil, ghee or butter, followed by nothing or by in / on / for / used / tadka / tempering / drizzle, is seasoning.

F3. The opposite fault: a roti is taken for ghee. "Phulkas without ghee" and "Whole-wheat phulka without ghee" end in "ghee" and count as seasoning. Minor.
  - "dal, rice, curd" with that phulka on the plate says nothing about it. With diabetes, "dal, palak, curd" loses "With diabetes the grain stays ...". Such a roti is also never learned as a usual dish.
  - Both are names from recorded plates (2 of 512 plates in the four files). "Roti ghee" and "Neer dosa ghee" are read the same way; those two names are mine.
  - Correction: add "without" and "no" to the words COOKFAT refuses, and refuse a name that holds a grain word.

Cosmetic
c1. An extra can stay unsaid. "rice, rasam, beans palya" answered with rice, rasam and curd is silent: the beans are missing and curd is there. "rice, dal, palya" hides two salads, "dosa, potato palya, chutney" hides sweet potato,
  "chole, roti, curd" hides a chickpea flour chilla. This is the price of speaking only when sure, and it is the safer side: the food is listed under What to serve.
c2. "so wheat rotis is on the plate": the sentence is singular when the grain's name is plural. Correction: "so the plate has wheat rotis."
c3. Diabetes with three or more extras at 130 %: the line is 203 px tall at 360 and 237 px at 320, and at 320x568 its last words sit under the ask box until scrolled. Shorter than round 52's 270 px. Rare.
c4. On tablets, "This plate also has curd." now reads as a plain fact. Closed as asked; no reason is given, and that is acceptable.
c5. Carried and left by choice: a typed dish missing from the plate is not mentioned, and "New plates" drops the list (round 52, c6 and c7).

## Round 52, each point
- F1 (oil and ghee): partly closed. Plain "Ghee", "Groundnut oil", "Mustard oil for tempering" are silent, also from the app's own example ask. See F2 above.
- F2 (typed dish under another name): closed only when no seasoning is on the plate. See F1 above.
- c1 (waiting screen): closed. With a week of usual dishes, a typed ask waits with "Planned around: gentle weight loss" only.
- c2 (oil as a usual dish): closed for plain oil names. c3, c4: closed. c5: closed.

## What holds
- "This plate also has curd. Leave it out if you do not have it." is plain and not a telling-off. Counting past two extras works.
- One, two and many extras, the grain line with 0, 1 and 3 extras, and tablets: measured at 320, 360 and 390, and at 130 % text at 320 and 360. No sideways scroll, no text past the edge, no page error.
- On tablets nothing says "leave it out".
- With no history and for "something light", Plate, Builder, Rescue and My food are the same as on the live page a08157b at 320 light, 360 dark and 390 light (21 screens, 0 changed).
- Look: Raw Linen, grams and kcal only, no banned word, no supplement.

## Measured (run by me, this round)
- Own scripts on hosted/v6/index.html, the page's own engine checking made-up AI replies; about 30 typed lists through the page's code; every recorded plate name with oil, ghee, butter or tadka through isSeason().
- Rules: exit 0. Words: no banned word. test/usual/check.js: 58 of 58; it has no case with a seasoning beside a renamed dish. test/ux/allow.json was empty in round 52 and is not in this diff.

## Not inspected
- The drill, the whole screen review and films: not run (the review runs separately; no film changed).
- Live AI text. The prompt now asks for the person's own words, which should make F1 rarer; how rare is not measured.
- Dark at 360, and breakfast, snack and dinner with a typed list.
- A phone in the hand, a screen reader by ear, the on-screen keyboard. Larger text is simulated.
