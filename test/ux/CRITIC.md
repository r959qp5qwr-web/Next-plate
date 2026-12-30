VERDICT: PASS
BUILD: 047c9a06bc46bfe8ed83d25cfeb30717918fb6bcc3e70a70be6472b514192c49

Critic round 66 on HEAD bf3346d (branch claude/quirky-cerf-36q4gr). Promo film r9, 45.5 s, new part "Everything in one plate" (18 to 32 s): PASS. The sound is measured and machine-transcribed, not heard.

## Must fix
None.

## Tell the owner when the film is handed over (choices the film cannot show)
o1. The lunch in the film, paneer bhurji with roti, is a dish the made-up person also ate four days earlier. The film shows three of the week's six meals and that one is not among them. This does not make the film false: it says what the plate is worked out from, never that the dish is new; the three shown are the last three, and are the same three dish names the app was sent as recent (saved answer, file.recent). But a viewer may assume the lunch is something they had not eaten that week, and only the README says otherwise.
o2. The approved picture said "a few of the week's dinners". Two are dinners; Rajma with rice was a lunch (lunch.js). The screen says "What you ate this week", which is true, and the README says "meals". The owner has not been asked about the change.

## Cosmetic
c1. 27.1 s, all sizes: the cards do not finish coming together. The plate appears at full strength in one frame, over cards still spread out: "Poha", "khichdi", "Palak dal" and "Rajma" are still readable the frame before, and card edges stick out from behind the plate for a frame. It reads as a snap, not as the cards becoming the plate (criterion: motion; evidence: scratch check66/pop.png; film.js GATHER 26.6 with 0.85 s and 0.05 s stagger, lift at 27.1). Smallest correction: gather from 26.3 s, or fade the plate in over about 0.25 s. This is the one worth doing, as it is the idea of the scene.
c2. 28.6 s: the "Planned around" strip also appears in one frame before it grows. It sits over its own faded copy, so it is mild, and the approved scenes use the same move.
c3. The plate's own line says "protein to catch up, more iron, gentle weight loss". That shows health, goal and, through protein, breakfast. Nothing on the plate shows what the week changed; the voice alone carries that. True to the app (the week is sent), but the least proven of the four lines.
c4. The four plate items and 574 kcal are not in the lifted card; it shows grams by food group (310, 120, 80 g). This meets "in grams". 310 g of protein foods is paneer bhurji 160 g and curd 150 g.
c5. At 31.9 to 32.3 s the lunch page fades into the approved film's masoor dal page, so the plate changes with no word about it. Same as round 64.

## Checked and good
- Words on screen and spoken match the approved lines. A speech recogniser read all five phrases in the take and in the finished film, none missing, repeated or clipped.
- Figures against live/lunch.json: paneer bhurji 160 + curd 150 = 310 g; spinach salad 120 g; roti 80 g; taste words, title, 25 min and "Planned around" agree. Low on iron = focus iron; lose weight = goal lose; poha 330 kcal, 9 g protein.
- Reading: labels 60 px and cards 62 px on a 1080 px frame, about 20 px on a 360 px phone. The last card (Rajma) is fully up near 25.8 s and moves near 26.9 s, about 1 s; the first ones hold 6 s or more. The plate holds from 28.1 to 31.2 s, the "Planned around" strip from 29.6 to 31.2 s.
- Placement (measured voice start against row): 18.67 / 18.6, 20.36 / 20.3, 22.09 / 22.0, 24.06 / 24.0, 27.24 / 27.2 s. The last phrase runs to 29.36 s.
- Phrase edges: cuts fall at or below -40 dBFS with 20 ms fades; largest step at an edge 0.002, against 0.2 within speech: no click measured.
- Voice over the rest of the mix: 5.3 to 11.7 dB in the new part, 7.4 to 10.9 dB before it; in the speech range 7.3 to 11.3 dB against 4.3 to 9.6 dB. Lowest over the whole range is the last phrase, 5.3 to 5.7 dB.
- Both files decode with no errors, 45.5 s; -16.0 LUFS, peak -3.2 dBFS; the large file carries the current sound.wav.
- Outside 18 to 32.3 s the picture matches r8 (compared at 360 px, 10 frames a second).
- The return to the phone at 31.2 to 31.8 s is smooth.
- README, film-r8 README and handoff notes agree with the script, saved answer, code and the owner's answers. Words check and films check pass (the films check covers the older films, not this one).

Not inspected: sound by ear (tone, stress, whether the new lines match the old); that the take came from voice "Mine" (the notes say so); drill, review and rules (no app file changed in this commit) and the app screens; the live app itself; a phone in the hand.
