# Next Plate, live version dd334c0: use, reading, Hindi and accessibility

All checks ran on the live page in a phone-sized Chromium browser on a computer. No AI call was made: every answer came from a saved answer or from this machine. Nothing was changed. Evidence is in `(audit folder)/review/ux/` (pictures in `shots/`). File:line refers to `(source of commit dd334c0)/src/`.

## Findings

| Id | Severity | What the person sees | Evidence | Where | How often | Suggested fix |
|---|---|---|---|---|---|---|
| UX-01 | Could harm someone | They open My food, tick Kidney condition (or Pregnant, Diabetes, Nuts) and press the phone's Back button to close it. The whole app closes and the tick is not kept. Next time, ordinary meal plates are shown. Nothing says the tick was lost. | `p30.js`, `late.js`, `last.js` | v6/app.js:1122 (no Back step added), 1132-1141 (saved only when the sheet closes) | 5/5 ticks lost (Back 4/4, refresh 1/1). Done and a tap outside do keep them. Back left the app each time its address was read, 4/4 | Save health and leave-out ticks the moment they are tapped. Make Back close the sheet |
| UX-02 | Could harm someone | A very thin adult can choose "Lose weight gently". The plate says "Planned around: gentle weight loss", and nothing suggests seeing a doctor. Calories are not cut for them: the target equals "Hold steady". The words, and the goal sent to the AI, stay weight loss. | `bmi.js`, `last.js` | v6/engine.js:102; v5/core.js:887 (weight from 30 kg) | 3/3: BMI 14.0, 12.8 and 18.4. Published lines: under 18.5 is underweight, under 16 severe (https://www.ncbi.nlm.nih.gov/books/NBK535456/) | Turn the goal to Hold steady and say why, and point to coach and doctor |
| UX-03 | Breaks a promise | Age 16 with height and weight empty: a red line says "Age between 18 and 95 years, please", yet "Show my plate" stays lit and plates appear. | `p27.js`, `shots/p27-age_16_height_and_weight_EMPTY.png`, `shots/p27-after-age_16_height_and_weight_EMPTY.png` | v6/app.js:190-200, 608-609 | 1/1. **Confirmed.** With all three boxes empty, age is never asked (1/1) | An age that shows the red line must hold the button. Ask age of everyone |
| UX-04 | Breaks a promise | Someone logs a meal in Hindi letters. The app answers "Your meal, 610 kcal": not their words, no foods, so a wrong reading cannot be noticed. In English letters some counted foods are missing from the list (the fish in "macher jhol"; the biscuits). | `hin3.js`, `shots/hindi-log.png`; saved answers G04, G05, G03, G08 | v6/engine.js:374-381 | Indian letters 2/2 saved answers and 3/3 made here. English letters: 2/9 lists incomplete | Always show the typed words; list every food that was counted |
| UX-05 | Breaks a promise | Height typed as 5'4 or "5 4" is read as 54 inches, 137 cm. A small line says so. The day target drops from 1410 to 1200 kcal. (5.4 is read correctly.) | `p27.js` | v6/app.js:574-580 | 2/2. A phone's number keypad may not offer the ' mark | Read 5'4 and 5 4 as feet; ask when an adult height is under 140 cm |
| UX-06 | Makes people give up | While a plate is being planned, or after planning fails, "I had something else" and "Skipped it" are not on the screen. Tapping Breakfast at 1 pm to note what was eaten first starts a new plan. After the daily limit, a meal with no plate yet cannot be noted until 5:30 am. For someone on sugar tablets the skipped-meal warning sits behind the same button. | `p28b.js`, `d13.js`, `late.js`, `shots/late-breakfast.png` | v6/app.js:823 (buttons drawn with a plate), 728, 868-885 | 0/6 failure screens and 0/2 waiting screens have them | Draw these two buttons on every meal screen |
| UX-07 | Makes people give up | The wait shows the same words from second 1 to second 94, with no way to stop it. While Breakfast is planned, a Lunch plate that is ready is hidden behind "Planning your lunch plates", which is not true. | `d13.js`, `kb.js`, `shots/d13-plate-30.png`, `shots/wait-hides-lunch-360.png` | v6/app.js:419 (95 s), 728-733, 868 | Same words 7/7 readings on Plate, Rescue and log. Hidden lunch 2/2 | Add Stop, change the words after 15 s, keep the ready plate visible |
| UX-08 | Makes people give up | With double-size text the Plate is cut at both edges: dish name, dish list and "Planned around" at 360 wide; taste words and "Planned around" at 320. It cannot be scrolled into view at 360. In setup at 320 the page slides sideways and "Pregnant or breastfeeding" runs out of its box. | `d4.js`, `d4b.js`, `shots/m8.png`, `shots/m3.png` | v6/extra.css:5, 35, 39; v6/legible.css:23 | 27/28 screens have a fault at 200% (4/28 at 130%, 0/28 at 100%) | Let those lines wrap; holding the text column to the card fixed the name in a trial |
| UX-09 | Makes people give up | No Hindi or other Indian-language help. A reader of Hindi only cannot do the setup. | count of Hindi letters in the served page | v6/app.js, all labels | 0 Hindi letters in the screen code | At least the setup and the health questions in Hindi |
| UX-10 | Makes people give up | With a screen reader or keyboard, nearly every tap throws the person back to the top. When plates arrive nothing is spoken. | `focus.js`, `a11y.js` | v6/app.js:273, 442 (empty line spoken); screens are redrawn whole | Place lost 21/25. From "South" to Next took 17 Tab presses instead of 3. Plates spoken 0/1 | Put focus back on the same control; say "Lunch plates are ready" |
| UX-11 | Annoying | The link opened inside WhatsApp is not known to Chrome. Chrome says to open the link again, and the setup must be done again. Private browsing forgets everything without a warning. | `p28.js`, `d14.js` | v6/app.js:166, 634 | 1/1 each (two separate browser stores stood in for WhatsApp and Chrome) | Say on the first screen "Open this in Chrome", with how |
| UX-12 | Annoying | A visitor without a link sees two sentences about a coach's link. Nothing says what Next Plate is. | `shots/p28-nolink.png` | v6/app.js:634 | 1/1; 0 buttons, so none is dead | One line on what it is and who it is for |
| UX-13 | Annoying | Setup is longer than the pass line. On step 2 Next is grey and nothing says "None of these" must be tapped. Miss the Activity row and the plate says "not yet sized for you". | `d2.js`, `words.js`, `shots/setup2-noreason.png` | v6/app.js:608-609, 625-627 | 2/3 people over 12 taps; missing reason 1/1 | Say why Next is off; hold the last step until sex and activity are answered |
| UX-14 | Annoying | Asking for food that is low in sugar ("शुगर कम करने वाला खाना", "low sugar kheer") brings "Are you feeling unwell right now?", in English. | `hindi2.js`, `shots/hindi-unwell.png` | v6/engine.js:1392-1400 | 3/12 everyday phrases | Treat "low sugar + food word" as a wish; show the question in the script typed |
| UX-15 | Annoying | "I'll have this" is 1,592 px down, more than two screens. The page is 3,501 px long. | `misc.js`, `d2.js` | v6/app.js:748-823 | 2 to 3 swipes at 360x800, 4 at 320x568 | Move it under the dish name |
| UX-16 | Annoying | No signal when opening: the browser's own error page, not even today's plate. A refresh during a request loses the typed words and sends a second plate request. | `d14.js`, `p30.js` | no offline copy in the page | 1/1 each | Keep today's plate for offline; keep the typed words |
| UX-17 | Annoying | To send a plate to family there is no share or copy button. Copying puts "160g" and the food on separate lines among button words. Print gives only the first phone screen. | `d14.js`, `print.pdf` | v6/app.js:748-823; no print rules | 0 share buttons; 0/5 gram lines on paper | A "Copy this plate" button |
| UX-18 | Annoying | "Reopen lunch" removes the counted meal from the day at once and does not say so. | `p30.js` | v6/app.js:742 | 1/1: 518 kcal became 0 | "Change lunch", and keep the old one until a new one is counted |
| UX-19 | Annoying | Storage full: "Not saved. This phone could not store that change." No next step. After a refresh the meal is gone. | `shots/d14-full-log.png` | v6/app.js:26 | Line shown 3/3; meal gone 1/1 | Add "Free some space on the phone" |
| UX-20 | Cosmetic | Between midnight and 4 am the date is the new day but the sums are yesterday's. | `p30.js` | v6/app.js:211-219 | 3/3 openings | Add "Still counting Sunday" |
| UX-21 | Cosmetic | Faint words: meal names on the plate rim (2.6 to 2.9 to 1), old numbers in Rescue (3.2), "right after the meal" when chosen (4.45). Grey Next is 1.6. | `contrast.js`, `contrast.py` | v6/app.js, v6/legible.css | 27 of 832 text pieces under the line | Darken those colours |
| UX-22 | Cosmetic | Rescue says "Close to your target: 21 / 100" for a dish far from the target. | `shots/d4-360-100-rescue-answer.png` | Rescue card, v6/app.js:1015-1092 | 1/1 | "Match to your target: 21 / 100" |

## 1. Screens, text size, reading (D4)

- 14 screens at 320x568 and 360x800, text at 100, 130 and 200%: 84 screens. Without a fault: 28/28 at 100%, 24/28 at 130% (the message bar caught sliding in accounts for part of this), 1/28 at 200%. Sideways scroll: 0 at 100% and 130%, 8/14 at 320 wide with 200%.
- **How big text was made.** Every letter size and line height was multiplied, boxes left alone. That is how an Android app's built-in browser, such as WhatsApp's, enlarges text. The page has 152 sizes in fixed pixels and none that follow the root size, so changing the root size would show nothing. Chrome on Android enlarges the whole page instead; tested as a narrower screen: 21/28 without a fault at 130%, 1/28 at 200%.
- Tap targets under 44 px: 0 on 84/84 screens. Controls without a name: 0 in 8 screens read from the browser's accessibility tree. The three boxes in setup have labels.
- Groups of choices in setup have no spoken name (7/7 groups in the three steps), so "South, not chosen" is heard without "Home food". Meal tabs are announced as radio buttons but the arrow keys do not move them.
- Text under 16 px at 100%, 360x800: Plate 32/111 pieces, My food 24/52, Builder 22/42, Rescue answer 26/44, setup 11/27, 7/20 and 9/19, log 0/4. All are 14 to 15.5 px. Typing boxes are 17 px, so none is under 16.
- Contrast: 832 text pieces measured against the actual background; 27 under the line (UX-21).

## 2. Hindi, Hinglish and mixed typing (D4)

- 24 inputs: 10 in the ask box, 10 in the log box, 4 in Tamil, Bengali, Kannada and Punjabi. Accepted and passed on word for word: 24/24. Refused: 0. Changed by the code: 0. Whether the AI then understands them was not tested here.
- One saved live answer to a Hindi ask ("पोहा चाहिए") did give poha.
- Two saved live logs in Indian letters came back as "Your meal" (UX-04).
- 12 everyday phrases holding a sugar or ache word: 3 stopped by the unwell question (UX-14).
- Hindi help on the screens: none.

## 3. First use for three people (D2, pass line 12 taps)

| Person | Taps | Boxes / digits | Swipes at 320 / 360 | Pass |
|---|---|---|---|---|
| 58, knee pain, high BP, vegetarian, South | 12 | 3 / 7 | 5 / 1 | yes |
| 46, sugar tablets, non-veg, East | 13 | 3 / 7 | 5 / 2 | no |
| 34, Jain, no nuts, West | 13 | 3 / 7 | 5 / 1 | no |

- 1/3 pass. A tap into each box is counted; Done on the keypad is not.
- Likely stopping places (my judgement, no person was watched): grey Next on step 2 without a reason; weight and height in cm for someone who knows feet; "glimepiride or gliclazide" for someone who says "sugar tablets" and takes another brand.
- Words: "Mostly sitting", "High BP" and "Home food" are plain. Knee pain has no place in the setup, and nothing says so. "Hold steady" and "Want more of a nutrient?" are less plain.
- The shortest way is 7 taps, with portions "not yet sized for you".

## 4. Boundary ages, heights, weights (P27)

- 29 typed cases. Ages 12, 16, 17, 110 and -5 with all boxes filled: held, 5/5. Ages 18, 85, 95: let through. **Age 16 with height and weight empty: let through, confirmed.**
- ५८ as age and १५८ as height: the box stays empty and the app says to add the figure; it does not say to use 0-9 (2/2).
- 5.4 becomes 163 cm and 5.11 becomes 180 cm, each with a line. 5.12, 90 cm and 230 cm: held with a clear line. 5'4 and "5 4" become 137 cm (UX-05).
- Weights 25 and 260: held. 32 kg with "Lose weight": let through (UX-02).
- Body details are three screens; that promise is kept.

## 5. Without the link, and the link remembered (P28, P20)

- Without a link: one card, 0 buttons, no error (UX-12).
- Link opened once, tab closed, bare address opened: setup and plate were there and the code was sent, 1/1.
- WhatsApp then Chrome: not remembered (UX-11). A link that ends in a full stop is accepted at first and would be refused only after the whole setup.
- A refused code, the two limits and "switched off" each show a plain line: 4/4.

## 6. My food changed, old plates gone? (P29)

- 9 changes closed with Done (dairy, wheat, nuts, vegetarian, Jain, diabetes, kidney, pregnant, weight): the old plate was gone on the next screen 9/9, the Rescue answer 9/9. Kidney and pregnant showed the coach-and-doctor card 2/2.
- Only one old plate in this sample held a food the change forbids (curd, dairy). Closing any other way is UX-01.

## 7. Day change and double counting (P30, D10)

- Dinner at 23:45 stayed on that day at 00:10 and 03:59, and the sums were zero at 04:05 and 08:00. A meal logged at 00:30 counted on the evening before. 7/7 readings follow the app's 4 am rule; the audit text asks for midnight.
- Lunch changed at 3 pm: only the new meal counted, 1/1. Two tabs: lunch once, snack kept, 1/1. Fast taps on "I'll have this", "Count it", "Yes, count it" and "Ask": one result each, 4/4. Refresh during a request: no double meal, but a second plate request. Double counts: 0.
- A page left open overnight still shows yesterday's plate; the first tap refreshes it and logs nothing wrong, 1/1.

## 8. Waiting (D13)

- At 1, 5, 15, 30, 50 and 90 s: "Planning your lunch plates. It can take a minute or so." At 96 s: "Next Plate took too long to answer. Try again." with a button. The audit asks for a stop before 45 s; the app waits 95 s.
- 88 saved live plate answers: middle 7.4 s, longest 15.4 s, 2 over 15 s. Long waits are therefore rare in that sample.
- Slow line: buttons on screen in 1.4 s at 1.6 Mbps (3/3, limit 2.5 s), 4.7 to 4.8 s at 400 kbps (3/3), 17 s at 100 kbps (1/1).

## 9. Private, full, offline, translated, copied (D14, D25)

- Storage full or blocked: plates still appear and the not-saved line shows, 3/3.
- Line lost during an ask or a Rescue: plain message, words kept, 2/2.
- Page translated by the browser (text wrapped as Chrome does): 12/12 actions went through, 0 page errors.
- Copy and print: UX-17.
- Keyboard up: ask and log boxes with their buttons stayed in view 4/4. The Rescue box fell below the edge at 320x568 in this simulation; a phone may scroll it up by itself, so this is not settled.

## 10. What this person gets tired of

1. **Day 2:** every meal opened for the first time starts a plan and a wait, even one already eaten (UX-06).
2. **Day 2:** more than two screens of numbers before "I'll have this", at each meal (UX-15).
3. **Day 7:** typing the same own meal again. After 87 logged meals the log sheet still offered an empty box and none of them.
4. **Day 7:** no look back. No past day is shown on day 2, 7 or 30, so there is no week to see or show the coach.
5. **Day 30:** the weight typed on day 1 still sets every target, and nothing asks for the new one.

Storage on day 30 was 46 KB (limit 500 KB) and the request did not grow after day 7.

**Look, by eye:** calm, consistent and attractive at normal text size, and unlike a hospital form. The weak points are the long Plate page, the many small italic lines, and the cut text at double size.

## What I did not check

- Actual people; a screen reader on a phone; an iPhone; an actual Android phone; the actual WhatsApp browser; actual Chrome translation.
- Whether the AI understands Hindi asks and logs, beyond the four saved answers read.
- Time in seconds for a person to finish setup or a daily check-in.
- Dark mode, landscape, tablets.
