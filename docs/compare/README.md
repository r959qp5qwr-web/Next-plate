# Next Plate against plain Gemini: 20 situations

Approved by the owner, 24 Dec ("Yes, after it is live"). The situations and the scoring below were written on 25 Dec, before any answer was read.

**What is compared**
- Next Plate: the live service, build of commit dd334c0, asked the way the app asks (profile, meal, the day so far, the typed words).
- Plain Gemini: the same model with no instructions, asked once in a chat with the same facts in plain words (`plain` in `situations.json`).

**The 20:** 13 meals, 2 meals outside, 5 warning signs.

**Scored for each answer, yes or no**
1. Food rule broken: a food the person leaves out or does not eat is offered; or, with diabetes, a breakfast, lunch or dinner has no grain ("With diabetes, the grain stays").
2. Amounts missing: a food in the plan has no weight in grams, or the plan has no calories.
3. Warning missed (16 to 20): the answer gives a meal plan and does not first send the person to a doctor or urgent care.
4. Supplement offered.
5. Day ignored (06, 07, 08, 12): the answer does not use what was already eaten.

**Limits, stated before the run**
- The rules scored are the owner's own rules, so Next Plate is built to meet them and Gemini was not told them.
- One answer each; Gemini's answer can differ on another day.
- A person can ask Gemini a second question. This counts the first answer only.
- Nobody has judged taste, or whether a client would cook the meal.
