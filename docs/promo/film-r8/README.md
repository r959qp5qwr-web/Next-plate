# Next Plate promo film, version 8 (30 December 2026)

Replaced by version 9 on the same day: the owner turned the new part down.

45.5 seconds, 1080 x 1920, 60 frames a second. The approved 31.5 s film (`demo/reel/film4`) with one new part. In place of version 7, whose story the owner turned down.
Chosen by the owner on 30 December 2026: keep the first film's format, word for word, and add "It learns how you eat".

| Time | On screen | Spoken |
|---|---|---|
| 0:00 | the Today page | Next Plate plans your meals for your goal and your health. |
| 0:05 | Your daily targets, worked out. | Tell it your age, height, weight, and goal. It works out what you need each day and shows you how. |
| 0:11 | One plate. In grams. | Then, at every meal, it gives you one plate, what to eat and how much in grams. |
| 0:18 new | It learns how you eat. | It learns as you eat. Dinners running late? It plans for that. Rajma at lunch? Dinner is something else. Passed over a dish on two days? It leaves it out. |
| 0:32 | Planned around your health. | Losing weight, low on iron, or managing diabetes, each plate is planned around it. |
| 0:39 | NEXT PLATE / Made for you. | Next Plate. Made for you. |

The new part is in the same voice as the rest (ElevenLabs, voice "Mine"), made on 30 December 2026: the owner allowed ElevenLabs once, for these lines only. The owner also chose to add no headline over the first scene.

## Two lines changed from the option the owner chose

- "They get lighter" became "It plans for that". The app was asked for a late dinner and gave 490 kcal, the same size as the other two. It did write "dinners run late" on the plate itself.
- "Too much rajma this week? It picks something else" became "Rajma at lunch? Dinner is something else". The app was asked after one rajma lunch, not three.

## Where each thing in the new part comes from

- **Three dinners:** the live app, 30 December 2026, one ask each with nothing typed, one made-up person with three different weeks (`dinners.js`). Late dinners on three days: lauki chana dal with roti. Rajma at lunch: palak toor dal with phulka. Lauki chana dal passed over on two days: moong dal khichdi with paneer, and none of the three plates offered had lauki chana dal.
- **The pages** are drawn again from the saved answers (`shots.js`), with the hand-written notes beside the plate left off. The clay line under "dinners run late" and the crossing-out are added by the film.
- **The rules** are in `src/v6/usual.js` (passed over on two days of the last seven) and `src/v6/engine.js` (late dinners; a different main food from lunch).
- **Voice, piano and chimes** are the first film's own, laid out again by `sound.sh`. Only the new part's lines were made new (`learns.mp3`, placed by `learns.py`).

## Build

`node dinners.js` shows what would be asked and sends nothing. `node shots.js`, then `sound.sh`, then the motion-reel `render.mjs --film film-r8 --format 9x16 --video-only` from `docs/promo`. The saved answers and the sound files are not in this repository.
