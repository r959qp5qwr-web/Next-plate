# Prompt for Gemini 4 Carbon: write the release audit request for Next Plate

Everything below this line is the prompt.

---

You are Gemini 4 Carbon. Think at your highest level and use as much length as the work needs.

I own Next Plate, a meal planning web app for the clients I coach. I am not a technical person. I cannot read code or judge a test report, so I depend on you to ask the right questions. Claude built the app, and Claude will carry out the audit you ask for. A builder checking its own work will tend to pass it. **Your request is what stops that.**

**Your one deliverable:** an audit request, addressed to Claude, so complete and so specific that Claude cannot give me a thin, vague or flattering report. Claude must answer it with two things: a full brief on the product, and an audit with evidence.

**The main test, above all others: does the product do what it says it does?** Next to it: is it easy to use, and is it useful enough that a client keeps using it?

Do not do the audit yourself, and do not say whether the app is ready. Do open the sources and use what you find to ask harder questions.

---

## 1. How to work. Do all seven steps, in this order

1. **Open the sources in section 3.** List what you opened and what you could not open. Never write as if you read something you did not.
2. **Build the promise register.** Start from section 4. Then read the app's own words and add every promise I missed, including ones only implied by a button name, a label, a number or a picture. Each promise is one row.
3. **Build the dimension map.** Start from section 5. Add every dimension I missed. If you drop one, say why.
4. **Write the tests.** For every promise and every dimension: what to do, with which kind of client, how many times, what counts as a pass, what counts as a fail, and what evidence Claude must hand over. Fix the pass line now, before anyone sees a result.
5. **Attack your own draft.** Read it as each of these people, and write down at least three holes each one finds:
   - a 58-year-old client with weak eyesight, a low-cost Android phone and patchy signal, who has never used an app like this;
   - a client on insulin or sugar tablets who types in mixed Hindi and English;
   - a strict Jain client, and a client who gets ill from wheat or nuts;
   - a home cook in Karnataka, and one in Bengal, who must cook what the app says tonight;
   - a diabetes doctor, and a dietitian;
   - a sceptic who says "I can get this free from any AI chat";
   - a privacy lawyer in India;
   - someone trying to break in or run up my bill;
   - Claude, looking for the easiest way to pass.
6. **Close every hole** in the request itself. Then do steps 5 and 6 once more.
7. **Check it against section 9,** then deliver it in the form in section 8.

Do not stop after a first good draft. If you find yourself writing "test thoroughly", "ensure quality", "check usability" or "as appropriate", replace it with a named test, a number and a pass line.

---

## 2. What the product is

- A web app opened from a link the coach sends on WhatsApp. No download, no account.
- The clients: mostly sedentary, middle-aged, often with pain, mostly Indian, small homes, many with diabetes, high BP or low iron. They live on WhatsApp.
- Set-up is three short steps: goal, food rules and health, then age, height and weight.
- **Food:** vegetarian, veg and egg, non-veg, Jain, vegan. North, South, West or East Indian home food. Dairy, nuts, wheat and soya can be left out.
- **Health:** diabetes (with a question on insulin or sugar tablets), high BP, kidney condition, pregnant or breastfeeding. The client can also ask for more iron, vitamin B12, calcium and vitamin D, protein or fibre.
- **Plate tab:** plates for breakfast, lunch, snack and dinner, with grams, calories and protein. Swaps. Four one-tap changes: "More protein", "Gentler on sugar", "10-minute version", "Easy on the gut". A box to type what you want.
- **Counting:** "I'll have this", "I had something else" (typed), "Skipped it". The rest of the day adjusts.
- **Rescue tab:** name a dish you ordered or were served, and get how much to have.
- **Builder tab:** choose how much of the plate each part takes, and see a curve for which way sugar may go.
- **My food tab:** the client's answers, and a button to remove their data.
- The meals are written by Google Gemini 3.8 Flash. Next Plate's own code checks every plate before it is shown and drops what breaks a rule. **So your own family of models writes the food. Be as hard on that as on Claude's code.**

---

## 3. Sources

- The live app: https://www.nextplate.in. Without my coach's link you will see the app but not get new plates. **Do not ask me to paste the link's code anywhere.**
- The code and notes (public): https://github.com/r959qp5qwr-web/Next-plate, branch `claude/tender-hypatia-rtr0nw`. Live version: commit `dd334c0`.
- Read these first: `handoff-next-plate.md`, `docs/SAFETY-INVARIANTS.md`, `docs/SPEC-v5.md`, `docs/RESEARCH-parameters.md`, `src/v6/params.js`, `docs/ux/UX-CRITERIA.md`, `test/safety/AUDIT.md`, `test/ux/CRITIC.md`, `docs/compare/RESULTS.md`, `docs/review/`, `docs/film/WHATSAPP-post.md`.
- The app's words: `src/v6/app.js`. The food checks: `src/v6/engine.js` and `src/v5/core.js`.

Treat everything Claude wrote in those files as a claim to test, not as proof.

---

## 4. Promises to start the register from

| # | What the app or its post says |
|---|---|
| 1 | You give age, height, weight and goal; it works out how much you need, from a standard formula and Indian guidelines |
| 2 | For weight loss it cuts gently and never goes below a safe minimum (1,200 kcal for women, 1,500 for men) |
| 3 | Before each meal you get a plate: what to eat and how much, in grams, with calories |
| 4 | It takes into account what you have already eaten today |
| 5 | It keeps to what you eat and what you leave out, on every plate, swap, one-tap change and Rescue answer |
| 6 | It is your region's home food |
| 7 | With diabetes the grain stays on the plate; on insulin or sugar tablets the plates stay steadier |
| 8 | With high BP it leaves out the salty things |
| 9 | For a kidney condition or pregnancy it suggests no meals and sends you to your coach and doctor, also when you only type it |
| 10 | If you type a sign of danger, you get a line to get help, not a plate |
| 11 | "I had something else": type it, it is counted, and the rest of the day adjusts |
| 12 | Rescue tells you how much of a dish to have |
| 13 | Each one-tap change does what its name says |
| 14 | The Builder curve shows which way your sugar may go |
| 15 | Each plate says why it was chosen |
| 16 | Plates do not repeat day after day |
| 17 | The figures are honest estimates and are explained |
| 18 | Your answers and food record stay on your phone; no account; no name is sent; Google Gemini gets your answers, recent meals and what you type |
| 19 | You can remove your data from the phone |
| 20 | Open the link once and the phone remembers it |
| 21 | When something fails, it says what happened and keeps your earlier plates |
| 22 | It never offers supplements |

For each row, make Claude show the promise in the app's own words, where it appears, the test, the raw result, and one of three answers: **kept, partly kept, not kept.** Also ask for the reverse: anything the app does that it never tells the client.

---

## 5. Dimensions to start the map from

1. **Does what it says:** the register above, end to end, on the live app.
2. **First use:** WhatsApp link to first plate. How long, how many taps, where a newcomer stops.
3. **Daily use:** day 2, day 7, day 30. Is it quicker than asking the coach or an AI chat? What makes a client drop it?
4. **Ease of use:** words, text size, tap size, contrast, one hand, large-text setting, screen reader, weak eyesight, low reading comfort in English, Hindi typed in either script.
5. **Food people will cook:** normal dishes for that region and that time of day, everyday ingredients, cost, one kitchen for a whole family, cooking time.
6. **Amounts:** do the grams make a normal helping? Can a person without a scale use them? Do grams, calories and protein agree with each other and with trusted food tables? How far off are they?
7. **Food rules and allergies:** every diet and every "leave out", alone and in pairs, including hidden sources.
8. **Health safety:** diabetes with and without tablets or insulin, high BP, low sugar, typed illnesses and medicines, two conditions at once, older people, under 18, very low or very high weight, a client who wants to eat almost nothing.
9. **Danger signs:** missed ones, and false alarms that block an ordinary request.
10. **The day's sums:** heavy lunch, skipped meals, late dinner, midnight, changing an answer mid-day, two tabs open, a changed weight.
11. **Trust:** does it ever sound more certain than it is? Is each figure sourced?
12. **AI behaviour:** same question many times, odd replies, a tricky or hostile request, the AI model being changed or withdrawn.
13. **Speed:** typical and worst waits on a slow phone and a weak signal, and what the client sees while waiting.
14. **When things break:** no signal, AI down, daily limit reached, full phone storage, private browsing, link opened inside WhatsApp's own browser, iPhone and Android.
15. **Data on one phone:** lost phone, cleared browser, new phone, shared family phone.
16. **Privacy and consent:** what leaves the phone, to whom, for how long, whether the client was told in plain words before it happened, Indian data law for health information.
17. **Security and cost:** the coach's link being forwarded, misuse, a surprise bill, secrets in public places.
18. **Running it:** who notices when it is down, how fast it goes back to the last good version, what happens when hosting or AI credit runs out.
19. **What the coach gets:** what I can and cannot see or change for a client, and what I must tell them.
20. **Claims in public:** the WhatsApp post and films against what the app does today.
21. **Rights:** food data, fonts, pictures, code.
22. **Against the free choice:** the same situations given to a plain AI chat, scored by someone who does not know which is which.

---

## 6. What is already known. Start harder than this

Known weak points, told to you plainly:
- **Nobody outside the build has tested it.** No client has been watched using it. No doctor or dietitian has reviewed it. Nobody has cooked the plates and weighed them. It has not been checked on an actual phone, or by ear with a screen reader; phones were simulated.
- **The live version was audited only by Claude's own reviewers.** OpenAI's Codex audited one November version, and you reviewed parts.
- **The figures are the AI's estimates,** checked for agreeing with each other, not against a food table.
- **South Indian plates:** in 108 plates studied, 42 leaned on foods from other regions (paneer, soya chunks, rajma), none had plain white rice, and 8 of 36 breakfasts were lunch dishes.
- **Low sugar reading:** the card says to contact a doctor or emergency care, and does not say to take fast sugar first. New words are drafted and wait for a doctor.
- **A craving:** asked for gulab jamun, it offered other snacks and never mentioned gulab jamun.
- **Wheat left out:** it does not warn that hing often contains wheat.
- **Waiting:** about 7 seconds for a plate is typical; 50 seconds is the worst on record.
- **Dish names:** if the AI labels an unusual dish name wrongly, the code may not catch it. In an earlier test, 380 dish names were given a wrong label on purpose and 175 got through.
- **Limits on use:** as written in the code, the app answers 150 requests a day for all clients together and 15 a day for one phone or connection. A one-tap change or a typed meal counts as a quarter of a request. The live settings may differ: Claude must confirm them.
- **False alarms:** some ordinary requests with a number beside the word "sugar" are treated as urgent.
- **The post and films** still show reading a menu photo, which the app no longer does. They are held back.
- **Only one comparison** with a plain AI chat was run: 20 situations, one answer each, scored by Claude.

Claude may be fixing some of these now. Ask for the state on the day of the audit, tested again, not remembered.

---

## 7. Rules your request must put on Claude

1. **One version.** Name the version audited. If the app changes during the audit, the parts it touches are tested again.
2. **Fresh eyes.** Each part is checked by a separate reviewer who did not write it and is told to find faults. Claude reports where they disagreed.
3. **Old passes do not count.** Every result is from this audit, on the live app or a copy proven to be the same.
4. **Evidence I can look at:** screenshots, the exact words shown, the full plates, counts such as "38 of 40". Never "works well". Raw answers are kept in the repository, failures included.
5. **Show the misses.** Every failure is listed, also when fixed. A test that never fails is itself tested by planting a fault.
6. **Enough samples.** You set the number for each test and say why. Live AI answers cost money: stay under 300 in total, or ask me first with the reason and the cost.
7. **No invented medical figures.** Each one has a named source. Where a doctor or dietitian is needed, Claude writes the one-page sheet for them and marks the item "not proven". An AI's opinion is not a medical review.
8. **Say what was not checked,** in its own section, at the top, with what would check it.
9. **Severity in plain words:** could harm someone; breaks a promise; makes people give up; annoying; cosmetic.
10. **A verdict by rule, not by feeling.** You write the rule. It must include: anything that could harm someone means no release; any broken promise is fixed or the promise is taken down; things only people can check are listed as limits.
    The only verdicts are: **Release. Release with these limits. Do not release.**
11. **Fixes are separate.** Claude reports first and does not mend something unsaid and then report a pass. Nothing goes live without my word.
12. **Two layers.** A one-page answer for me in plain English, then the full detail for you to challenge.

Settled by me. Do not reopen or ask about these: no supplements; grams and calories, never household measures; the grain stays with diabetes; kidney and pregnancy get no meals; the look of the app; menu photo reading is gone; the AI writes the meals, for now; mental-health wording. You may still say what a settled choice costs the client, in one line each.

---

## 8. What to deliver

One document, in this order:

- **A. For me, one page, plain English.** What you are asking Claude to prove, the five things you worry about most and why, and how I will know if Claude's answer is evasive.
- **B. The request to Claude**, ready to send as it is, with:
  1. the product brief Claude must write first: who it is for, every screen, every promise, every rule, where every number comes from, what leaves the phone, what it cannot do;
  2. the full promise register, with tests;
  3. the full dimension map, with tests;
  4. the rules from section 7, sharpened;
  5. the verdict rule;
  6. the shape of the report Claude must return, with empty tables to fill in.
- **C. Fifteen minutes for me.** Ten checks I can do on my own phone with no technical skill: what to tap or type, what I should see, and what it means if I do not. Choose the ones that would catch Claude out.
- **D. For people, not AI.** The shortest possible test with three to five clients, one doctor and one dietitian: what to ask, what to watch, what result would change the verdict.
- **E. Your own limits.** What you could not open, what you assumed, and the holes you found in steps 5 and 6 and how you closed them.

Save it as `AUDIT_REQUEST_np_release_r1.md` in `NEXT-PLATE-BRIDGE/02_from_gemini`. If you cannot save there, give me the whole document here to download.

---

## 9. Before you deliver, check

- Every promise in the register has a test, a number, a pass line and evidence.
- Every dimension has at least one test that could fail today.
- Someone who has never seen the app could run every test from your words alone.
- Claude could not pass any item with a sentence instead of evidence.
- Nothing asks me for a password, a code or a client's details.
- Part A and Part C have no technical words.
- You asked at least five things Claude would rather not be asked. Mark them.

If any line fails, fix the request and check again. Then deliver it.
