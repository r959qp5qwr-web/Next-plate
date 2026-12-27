# Next Plate promo film: one story, two features (Gate 3)

**Status:** dropped by the owner on 27 Dec 2026, after seeing the test clip: "I am not liking this concept. Just the whole story, style, everything." Kept as a record only. Later that day the owner locked a new direction: `HANDOFF_GEMINI_np_promo_r5.md` and `film-r5/`.
**Owner's direction, 27 Dec 2026:** the solution is the whole story, "the tech aspect". The two features, "what is cooked at home" and "how the app learns about you", "need to act as one story".
**The link between them:** telling the app what is cooked is also how it learns. One typed line gives today's plate, and it is kept, so later plates start from the food that home cooks.
**How it holds the viewer:** the result comes first and the cause second. The plate fills with nothing typed, the film asks how, then the week runs backwards and the food turns back into the words typed on Monday.
**Length:** 37 s, 1080 x 1920. Works with the sound off. No family scene and no acted lines.

| # | Time | Picture | Words on screen |
|---|---|---|---|
| 1 | 0 to 4 s | Sunday lunch. An empty plate, an empty typing box. Food rises from the cloth and lands on the plate. | It's lunch time. You haven't typed a word. |
| 2 | 4 to 7 s | The full plate, steam rising. | So how does it know what your home cooks? |
| 3 | 7 to 10 s | Everything runs backwards, Sunday to Monday. Grain by grain the food becomes three written words. | Go back to Monday. |
| 4 | 10 to 13 s | The three words go into the typing box: "rice, sambar, beans palya". Sent, they become food again. | You typed what was cooked. |
| 5 | 14 to 19 s | The plate, and the three amounts in grams. The heaps are drawn to match the grams. | It gave you a plate, with how much to take. |
| 6 | 19 to 21 s | The food and the grams go. The words stay, with one stroke each. | And it kept the words. |
| 7 | 22 to 27 s | Wednesday. The same words are typed and sent again. A second stroke: 2 days. The days pass to Sunday. | On Wednesday, you typed them again. / Typed on two days, so it knows this is your home's food. |
| 8 | 28 to 34 s | Sunday again. The box is empty and the kept words become the plate from the start. | So on Sunday, you type nothing. / It starts from what your home cooks. |
| 9 | 34 to 37 s | Linen paper, the name. | Next Plate. Made for you. Reply "plate" and I'll send you the link. |

Left out after an independent check: "Pass over a dish twice, and it stops offering it." It is true when the dish is passed over on two different days, but it brings in a dish the viewer has not seen and breaks the thread of the three words.

## Where each line stands in the app (`src/v6/usual.js`, `engine.js`; 59 of 59 checks pass)
- A typed list makes the plate, and the same list goes into the food log that the learning reads.
- A dish had or typed on two of the last seven days, at that kind of meal, is a usual dish. With two or more such dishes, plate 1 is built from them.
- A dish passed over or swapped away on two days is not offered at that meal until it is eaten again.
- A plate is planned when the app opens at a meal, with nothing typed. Its size counts what was entered earlier that day.

## What must be true before this is final
- Monday's grams in the test clip (110, 300 and 220 g) are a recorded answer from the test copy of the app, for a made-up person after a heavy breakfast. For the final they come from the live app. Sunday's plate is a drawing: no answer is recorded for it, so it shows no figures. The app builds that plate from two to four of the home's dishes and may add a protein food, so the final picture must be drawn from a recorded answer.
- Two of three made-up homes were clearly better on day 7. The film shows one home and does not say "always".
- The kept words and strokes in shots 6 and 7 are a drawing of what the app keeps, not one of its screens.
- No claim to beat any other AI. No condition named, no weight lost, no result.

## The cringe meter (owner, 27 Dec: "Stay away from cringe. Use a cringe meter.")
One point for each yes. A line with 2 or more is cut.
1. Would nobody say it aloud?
2. Is it trying to be clever, or to be a punchline?
3. Does it tell the viewer what to feel?
4. Does it sound like an advert?
5. Would a client feel awkward forwarding it?

## Dropped on 27 Dec, not to come back
The message you keep rewriting. "What do we cook today?", told as a week with a first-day miss. The two pots. "What will you eat?" and every other family scene with acted lines. The week that runs backwards, from Sunday's plate to the words typed on Monday (this page and `test-clip/`), with its story and its style: computer-drawn food from above on linen, with lines of text.
