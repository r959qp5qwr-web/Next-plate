# Next Plate promo film, version 9 (30 December 2026)

**Not the film that goes out.** On 30 December the owner turned down the new middle part. The original 31.5 s film (`demo/reel/film4`) is the final one, unchanged. This folder is a record.

45.5 seconds, 1080 x 1920, 60 frames a second. The approved 31.5 s film (`demo/reel/film4`), word for word, with one new part. In place of version 8, whose new part the owner turned down: the app does not plan around time, and a skipped dish "is not bringing out what is special about this one".

| Time | On screen | Spoken |
|---|---|---|
| 0:00 | the Today page | Next Plate plans your meals for your goal and your health. |
| 0:05 | Your daily targets, worked out. | Tell it your age, height, weight, and goal. It works out what you need each day and shows you how. |
| 0:11 | One plate. In grams. | Then, at every meal, it gives you one plate, what to eat and how much in grams. |
| 0:18 new | Low on iron. Lose weight. Poha with peanuts. Three meals of the week. They move together and become one lunch. | Your health. Your goal. What you ate this morning. What you ate this week. One plate, worked out from all of it. |
| 0:32 | Planned around your health. | Losing weight, low on iron, or managing diabetes, each plate is planned around it. |
| 0:39 | NEXT PLATE / Made for you. | Next Plate. Made for you. |

The owner chose the idea ("Everything in one plate"), approved the lines and the picture, and allowed one lunch request and one more use of ElevenLabs (voice "Mine") for these five lines only.

## Where each thing in the new part comes from

- **The lunch:** the live app, 30 December 2026, one ask with nothing typed, one made-up person (`lunch.js`): more iron, lose weight, poha with peanuts at breakfast (330 kcal, 9 g protein), six meals in the week. Answer: paneer bhurji with roti, spinach salad and cucumber curd, 574 kcal, 33 g protein. The plate says "Planned around: protein to catch up, more iron, gentle weight loss".
- **The three meals of the week** are the last three before that day. The person also had paneer bhurji with roti four days earlier, along with chole and kadhi; the film does not show those three.
- **"Low on iron"** is the first film's own wording. In the app it is the "more iron" setting.
- **What the app is sent for the week** is in `src/v6/engine.js`: the last three days' plates, dish families eaten twice, usual dishes and protein by meal.
- **The page** is drawn again from the saved answer (`shots.js`), with the hand-written notes beside the plate left off.
- **Voice, piano and chimes** are the first film's own, laid out again by `sound.sh`, with the piano turned down 2.7 dB from 0:18 to 0:32. Only the new lines were made new (`plate.mp3`, placed by `plate.py`).

## Build

`node lunch.js` shows what would be asked and sends nothing. `node shots.js`, then `sound.sh`, then the motion-reel `render.mjs --film film-r9 --format 9x16 --video-only` from `docs/promo`. The saved answer and the mixed sound are not in this repository; the new take, `plate.mp3`, is.
