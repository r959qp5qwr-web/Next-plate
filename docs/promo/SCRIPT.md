# Next Plate promo film: one story, two features (Gate 3)

**Status:** draft, waiting for the owner. Nothing has been produced.
**Owner's direction, 27 Dec 2026:** the solution is the whole story, "the tech aspect". The two features, "what is cooked at home" and "how the app learns about you", "need to act as one story".
**The link between them:** telling the app what is cooked is also how it learns. One typed line gives today's plate, and it is kept, so later plates start from the food that home cooks.
**Length:** about 40 s, 1080 x 1920. Works with the sound off. No family scene and no acted lines.

| # | Time | Picture | Voice |
|---|---|---|---|
| 1 | 0 to 5 s | Three home dishes from above. Beside them a printed diet plan with other food on it. | Lunch at home is already cooked, and your diet plan doesn't know what it is. |
| 2 | 5 to 14 s | "rice, sambar, beans palya" is typed. Each word becomes its dish on the plate, with its grams: [ ] g, [ ] g, [ ] g. | Type it into Next Plate: rice, sambar, beans palya. It works out how much of each to take, for your goal. |
| 3 | 14 to 25 s | The same three words lift off the plate and stay at the side. The days turn. A second "sambar" lands on the first: 2 days. A dish passed over twice is crossed out. | It also remembers. Cook sambar twice in a week, and it knows sambar is food your home makes. Pass over a dish twice, and it stops offering it. |
| 4 | 25 to 34 s | The app is opened at lunch and the box is empty. The kept dishes move onto the plate, with grams. | After a week, you open it at lunch and type nothing. The plate starts from your home's food, sized for your day. |
| 5 | 34 to 40 s | Linen paper, the name. | Reply "plate", and I'll send you the link. Next Plate. Made for you. |

## Where each line stands in the app (`src/v6/usual.js`, `engine.js`; 59 of 59 checks pass)
- A typed list makes the plate, and the same list goes into the food log that the learning reads.
- A dish had or typed on two of the last seven days, at that kind of meal, is a usual dish. With two or more such dishes, plate 1 is built from them.
- A dish passed over or swapped away on two days is not offered at that meal until it is eaten again.
- A plate is planned when the app opens at a meal, with nothing typed. Its size counts what was entered earlier that day.

## What must be true before this is final
- The grams and both plates come from the live app, never made up. They stay empty until then.
- Two of three made-up homes were clearly better on day 7. The film shows one home and does not say "always".
- The words at the side in shot 3 are a drawing of what the app keeps, not one of its screens.
- No claim to beat any other AI. No condition named, no weight lost, no result.

## The cringe meter (owner, 27 Dec: "Stay away from cringe. Use a cringe meter.")
One point for each yes. A line with 2 or more is cut.
1. Would nobody say it aloud?
2. Is it trying to be clever, or to be a punchline?
3. Does it tell the viewer what to feel?
4. Does it sound like an advert?
5. Would a client feel awkward forwarding it?

## Dropped on 27 Dec, not to come back
The message you keep rewriting. "What do we cook today?", told as a week with a first-day miss. The two pots. "What will you eat?" and every other family scene with acted lines.
