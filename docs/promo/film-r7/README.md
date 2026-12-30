# Next Plate promo film, version 7 (30 December 2026)

50 seconds, 1080 x 1920, 30 frames a second. In place of version 6, which the owner found hard to follow and short on the app.
Approved on 30 December 2026: the direction "Cream, app-led", then the storyboard (`board.html`).

| Time | On screen | To be spoken |
|---|---|---|
| 0:00 | Lunch is ready. / How much is yours? | Lunch is ready at home. How much of it is yours? |
| 0:07 | Type what's cooked. / Get your share. | Type what's cooked. You get your share of each dish, in grams. |
| 0:15 | After two days, / nothing to type. | Have those dishes on two days, and the next lunch starts from them. Nothing to type. |
| 0:22 | Passed over on two days? / Lunch leaves it out. | Don't feel like a dish? Tap Next plate. Do that on two days, and lunch leaves it out for a while. |
| 0:30 | Five pooris? / Type it in. | Five pooris this morning? Type it in. It's counted. |
| 0:36 | Same dishes. / Smaller lunch. | Lunch changes with it. Same dishes, a smaller lunch: 322 calories, not 612. |
| 0:45 | NEXT PLATE / Made for you. / Reply 'plate' for the link. | Next Plate. Made for you. |

The voice is the owner's own recording and is not in yet. This cut has music and soft sounds only.

## Where each thing on screen comes from

- **612 and 322 kcal, and the grams:** the live app, 27 December 2026, one made-up person, one ask each (`../film-r6/figures.json`).
- **The lunch at 0:15 and 0:27:** the live app, 30 December 2026, one ask with nothing typed. The person had eaten sambar, beans palya and rice at lunch on two days. The app gave those three with paneer and curd, and wrote "dishes you have often" itself (`learned.js`). Shown as given; the line under those words is added by the film.
- **Potato palya with rice, 0:22:** the app's own card and button, with a sample dish. The three weekday names are added by the film.
- **The rule in both scenes** is in `src/v6/usual.js`: two different days out of the last seven, at the same kind of meal.
- **The rice getting smaller** is a picture of the change from 150 g to 80 g, not a measured serving.
- **Food clip:** the owner's own, sound taken off. Plates and clip are not in this repository.
- **Sound:** piano samples from the Salamander Grand Piano by Alexander Holm, CC BY 3.0. Everything else is made in `sound.py`.

Build: `bash build.sh`. Single frames: `CLIP=clip1_clearing.mp4 node stills.js 3 14 40`.
