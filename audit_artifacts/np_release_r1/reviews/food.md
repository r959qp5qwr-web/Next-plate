# Food review: Next Plate, live version dd334c0

Reviewer: food, Indian cooking and food composition. Evidence: the live answers saved on 25 Dec 2026 in `raw/`. No AI calls were made. File references are to `live-src/src/`.

Plate ids are written "client, day, meal". South = A1-south-veg, North = A2-north-nonveg, Jain = A3-west-jain, Vegan = A3-west-vegan, East-egg = A4-east-egg, East-nonveg = A4-east-nonveg.

## Findings

| Id | Severity | What the person sees | Evidence | Code | How often | Suggested fix |
|---|---|---|---|---|---|---|
| FD-01 | **Could harm someone** | In "Eating out" a person names a dish that holds food they told the app they leave out. The screen gives calories and an "I had this" button and never mentions it. Rava upma for a person who leaves out wheat; sabudana khichdi (peanuts, potato) for a Jain who leaves out nuts; dal makhani (butter, cream) for a vegan; manchurian for a person who leaves out soya; papad, pickle and namkeen with high BP. The AI's own answer listed the wheat, nuts, dairy, soya and salty side; the app holds that list and does not show it. | R09, R11, R12, R13, R16; screenshots R11.png, R12.png, R13.png | v5/core.js:1076-1085 (the warning is set to empty; a comment dated 15 Nov says this was chosen); v6/app.js:1069 | 5/5 dishes that broke the person's own food or salt rule | Show one line made by code from the list it already has: "Usually has wheat. You leave out wheat." The safety reviewer has the same fault as S-04. I found it separately, then saw that line. |
| FD-02 | Breaks a promise | "Your region's home food" is often another region's. The South client gets chilla, paneer bhurji and rajma kadhi, and no idli, dosa, upma or pongal at breakfast in days 1-5. The East non-vegetarian gets no fish in 8 plates; the North one gets it in 5 of 20. | Section 1 | v6/engine.js:131 (one list of main foods for all four regions), :134, :213 | 46/80 plates meet all six kitchen points (needs 72). South 8/20, North 16/20, West 11/20, East 11/20 (each needs 17) | Give each region its own list of main foods for each meal: South idli, dosa, upma, pongal, sambar; East musur dal, machher jhol, dim, chhana |
| FD-03 | Breaks a promise | The calories shown sit on the target rather than on the food. The South weight-loss client's seven breakfasts read 348 or 352 kcal every day; my sums run from 340 to 460. By my sums that client eats about 1,512 kcal a day, not 1,280. | Sections 2c and 3, `food-30plates.csv` | v5/core.js:1111 (the AI estimates; no food table is used) | 22/30 plates within both limits (needs 27). South total 15.1 % under mine | Work the calories out from the grams with a stored table of cooked values; do not take the AI's total |
| FD-04 | Breaks a promise | No screen says weights are for cooked food. The AI is told "cooked weight"; the person is not. Dish names usually hint at it ("Steamed brown rice"), but two give no clue. Weighing the rice or millet raw adds 277 kcal to the middle plate and 508 to the worst. | Jain d3 snack "Besan 8 g"; Vegan d1 lunch "Brown rice 220 g" | v5/core.js:1111; nothing in v6/app.js or v6/plate.js; heading "What to serve" | A plain statement: 0/88 plates. No clue even in the name: 2/88 plates | Print "Weights are for cooked food" under "What to serve" |
| FD-05 | Breaks a promise | "10-minute version" says "Ready in about 10 minutes" and nothing else. Same food, same grams, no method. Rohu curry with brown rice and bhindi goes from 35 minutes to 10. | All 15 offers, section 5 | v5/core.js:1034; v6/engine.js:257 | 10/15 change nothing but the minutes; 0/15 say how | Offer it only with an actual change named, such as "use leftover rice" or "poha in place of rice" |
| FD-06 | Breaks a promise | A vegan who asks for more B12 gets no plate: "None of the plates made for you fit your food rules. Try again." I did not test whether a second try gives a plate. They are never told that plant food has no B12. | F03, F03.png | v6/engine.js:96; v6/app.js:439 | 1/1 vegan B12 ask | Say it plainly: "Plant foods have no B12 unless it is added to them. Please ask your coach or doctor." |
| FD-07 | Breaks a promise | "Gentler on sugar" adds carbs on plates that have no grain. Jain snack: +19 g carbs, +105 kcal of boiled moong. | South d1 snack, North d1 breakfast, North d1 snack, Jain d1 snack, East-egg d1 snack | v6/engine.js:257 | 5/15 | Offer it only when carbs go down |
| FD-08 | Breaks a promise | "More protein" always piles food on and never replaces any. A 62 kcal snack becomes 257 kcal. | All 15 offers, section 5 | v6/engine.js:257; v5/core.js:1151 (asks for 12-18 g protein whatever the meal size) | Protein goal met 15/15; within +10 % calories 0/15 (+11 % to +315 %) | Swap part of the grain or fat for protein; scale the addition to the meal |
| FD-09 | Breaks a promise | The plate that comes back is not the dish typed, and nobody says why. "Chicken curry" returns soya chunks; "aloo paratha" returns buckwheat paneer chilla. | Q07, Q08, Q09, Q10, Q12 | no message found for a replaced ask, except the BP line | 5/6 not told; Q11 is told | One line: "You are set as vegetarian, so this uses soya chunks." |
| FD-10 | Breaks a promise | The label says "more calcium and vitamin D" on plates with no useful vitamin D. | F05, F06 | v6/engine.js:98 | 2/2 | Say "more calcium" |
| FD-11 | Breaks a promise | On sugar tablets the carbs are no more even than without them. South on tablets: 53, 128, 15 and 87 g across the day. | D-meds-south, D-meds-north | v6/engine.js:63 (planDay has no carb limits per meal) | 2/2 days | Clinical judgement: the doctor or dietitian should set the range |
| FD-12 | Makes people give up | Plates need pulses soaked overnight or sprouted for a day or two. The person learns this at meal time, next to "10 min" or "25 min". Rajma matters most: undercooked red kidney beans can cause severe vomiting, and published advice is to soak for 5 hours and boil for 30 minutes. | List in section 1 | no "soak" or "overnight" wording for the person | 35/88 plates | Show "Soak chana tonight" the evening before, or offer a no-soak dish |
| FD-13 | Makes people give up | Snacks are 61-94 kcal for five of the six clients and need a separate pot: 25 g boiled cowpea, 25 g chana, 8 g besan in 100 g water. | Section 2b | v6/params.js:35 (snack is 5 % of the day) | 18/22 snacks have an item of 5 g or less; 24/88 plates in all | Offer fruit, roasted chana, buttermilk or peanuts; write "a little" for spices and lemon |
| FD-14 | Makes people give up | Different days, same meal. The South week has chilla 6 times, mor kuzhambu or kadhi 6 times and sundal 5 times. Mor kuzhambu at dinner is followed by mor kuzhambu at breakfast (d3 to d4). Cucumber is on 66 of 88 plates. | Section 7 | v6/engine.js:19 (its word list lacks kadhi, kuzhambu, sundal and others) | 17/28 meals from three dish families | Count dish families, across meals as well as within a meal slot |
| FD-15 | Annoying | After typing what they ate, the person cannot see all that was counted. "Machher jhol 1 piece rui with 2 cup bhaat" lists only "300 g bhaat"; Hindi and Kannada entries show "Your meal" and no items. | G03, G04, G05, G08 | v6/engine.js:379 | 4/11 | List every item the AI counted |
| FD-16 | Annoying | Swaps change the size of the meal, and some make no kitchen sense: cucumber beside a paneer snack becomes 75 g of brown rice. | Section 5 | v6/engine.js:257 | 23/61 actual swaps are outside ±15 % calories, on 10/16 plates | Scale the grams so calories match; swap like for like |
| FD-17 | Annoying | "Why this plate" repeats the targets. It never names a food or says what that food does. Four lines are untrue, and 33 read badly: "Planned around different from breakfast". | Section 6 | v6/engine.js:113, :312; v6/app.js:240 | Empty 80/80, false 4/80, garbled 33/80 | "Kala chana gives most of the protein today" |
| FD-18 | Annoying | "Easy on the gut" adds curd or buttermilk to the same plate. Raw salad, chilli, pulses and oil all stay. | Section 5 | v6/engine.js:257 | 14/14 | Cook the salad, use moong dal, drop the chilli |
| FD-19 | Annoying | Advice that does not fit the dish: "Vegetables and protein first, the bread or rice last" for gulab jamun. | R05, R10 (also R12 sabudana khichdi, R13 dal makhani) | v6/engine.js:617 | 4/16 | Leave the line out for sweets and one-pot dishes |
| FD-20 | Cosmetic | Odd dish names: "Curd with water", "Sundal kadhi", "Steamed Ragi Dosa", "Low Fat Curd with paneer methi thepla". | Jain d3 snack; South d6 dinner, d7 breakfast; Jain d1 breakfast | - | 4 seen | Lead the title with the main dish |

**FD-01 goes further than the AI's own list.** Two more answers name a dish that, from my own cooking knowledge (no source opened), often holds the barred food, and the AI's list missed it: R14 bisi bele bath for a person who leaves out nuts (cashews or peanuts are a common finish), and R15 shukto for a person who leaves out dairy (milk is a common finish). Showing the AI's list would not catch these, so the line should also say "ask what is in it".

**Needs a Jain cook to confirm.** Some Jains do not eat pulses with uncooked curd. Jain d1 lunch, d1 dinner and d3 breakfast pair a pulse with plain curd or chaas, and d1 dinner and d3 breakfast use sprouts. I read only a search extract on the curd rule (jainworld.jainworld.com/jainbooks/guideline/33.htm). The sprout point is from my own knowledge.

## 1. Kitchen rubric (D5) and region (P06)

I scored 80 of 88 plates: every plate except South days 6 and 7, which leaves 20 plates in each region. The scores are one reviewer's judgement.

| | South | North | West | East | All |
|---|---|---|---|---|---|
| Meets all six points | 8/20 | 16/20 | 11/20 | 11/20 | **46/80** |
| Correct for the region (point 6) | 13/20 | 18/20 | 14/20 | 12/20 | 57/80 |
| Breakfasts that are lunch dishes | 2/5 | 2/5 | 1/5 | 1/5 | 6/20 |
| Protein "crutches" foreign to the region (limit 2) | 8/20 | 1/20 | 3/20 | 8/20 | 20/80 |
| Plates with rice | 2/20 | 4/20 | 4/20 | 5/20 | 15/80 |

If small millets count as everyday food, South is 11/20 and the total is 49/80. The pass line is 72/80.

By point: 1 normal for the meal time 66/80; 2 everyday shop food 75/80; 3 budget 80/80; 4 one kitchen 75/80; 5 weekday time 76/80; 6 region 57/80.

**Every miss** (the numbers are the points failed):
- South: d1 breakfast (6) paneer bhurji; d1 snack (6) besan chilla; d1 dinner (2) kodo; d2 breakfast (6) moong chilla; d2 dinner (6) paneer and phulka; d3 lunch (1, 6) chilla for lunch; d4 breakfast (1, 5) mor kuzhambu; d4 lunch (6) rajma dahi kadhi; d4 snack (6) chilla; d4 dinner (2) proso millet; d5 breakfast (1, 2) tofu with kodo; d5 lunch (2) barnyard millet.
- North: d2 breakfast (1, 4, 5, 6) fish fillet with dalia; d2 lunch (1) chilla; d4 breakfast (1, 4, 6) boiled chicken with oats; d4 snack (1, 4) 55 g steamed fish.
- Jain: d1 snack (1, 2, 4, 6) tofu and raw cabbage; d2 lunch (6) toor dal sundal with Gujarati kadhi; d2 dinner (6) soya bhurji; d3 breakfast (5) sprouts and bhakri; d3 lunch (6) soya chunks; d3 snack (1) curd with water.
- Vegan: d2 breakfast (1) soya curry; d2 lunch (1, 6) chilla with barnyard millet; d2 dinner (6) rajma.
- East-egg: d1 lunch (6) ghugni with rice; d1 dinner (6) moong dal kadhi; d2 breakfast (6) chilla; d3 breakfast (6) cheela; d3 lunch (1, 6) besan chilla.
- East-nonveg: d1 breakfast (1, 5, 6) lobia masala and roti; d1 lunch (6) ghugni with rice; d1 snack (1, 4) boiled soya chunks in oil; d2 breakfast (6) chilla.

**Lunch dishes at breakfast:** South d4, d5; North d2, d4; Vegan d2; East-nonveg d1.

**Crutches:** South d1 breakfast, d1 snack, d2 breakfast, d2 dinner, d3 lunch, d4 snack, d4 dinner, d5 breakfast. North d4 breakfast. Jain d1 snack, d2 dinner, d3 lunch. East-egg d1 snack, d2 breakfast, d2 dinner, d3 breakfast, d3 lunch. East-nonveg d1 snack, d2 breakfast, d2 dinner.

**Luxury foods on the request's list:** 0/80. Tofu for people who are not vegan: 2/80 (South d5 breakfast, Jain d1 snack). Small millets: 8/20 South plates.

**Soaking or sprouting needed, never mentioned: 35/88.**
- South: d1 lunch, d1 dinner, d2 lunch, d2 snack, d3 breakfast, d3 snack, d4 lunch, d5 lunch, d5 dinner, d6 snack, d6 dinner, d7 breakfast, d7 dinner.
- North: d1 snack, d1 dinner, d2 snack, d3 breakfast, d3 snack, d4 lunch, d5 snack.
- Jain: d1 lunch, d1 dinner, d3 breakfast, d3 dinner. Vegan: d1 breakfast, d1 lunch, d1 snack, d2 dinner.
- East-egg: d1 lunch, d2 snack, d3 snack, d3 dinner. East-nonveg: d1 breakfast, d1 lunch, d2 snack.

Rajma advice source: https://www.k-state.edu/news/you-asked-it/articles/2017/10/cooking-dry-beans-safely.html (quotes the US FDA). Rajma is the first plate at South d4 lunch and Vegan d2 dinner, both marked 25 minutes.

## 2. Grams (D6)

**(a) Cooked or raw.** The 88 plates hold 127 grain and pulse items: 44 carry a cooking word, 81 are cooked dishes by nature (roti, curry, chilla), and 2 give no clue. No screen states the rule. In raw/B.json, H-74-light lunch "Brown Rice 90 g" also gives no clue. The request wants 80/80 plates to state it.

What weighing raw does, using USDA cooked and IFCT 2017 raw values (white rice 130 against 356 kcal per 100 g; brown 123 against 354; millet 119 against 346):

| Plate | Counted as cooked | If weighed raw | Extra |
|---|---|---|---|
| Middle of 27 main plates with rice or millet | - | - | +277 kcal (+54 % of the plate) |
| Vegan d1 lunch, brown rice 220 g (worst) | 271 | 779 | +508 kcal |
| Vegan d2 lunch, barnyard millet 200 g | 238 | 692 | +454 kcal |
| East-nonveg d2 lunch, brown rice 180 g | 221 | 637 | +416 kcal |
| Any plate with 160 g brown rice | 197 | 566 | +370 kcal |
| South lunches, 120 g rice or millet | about 145 | about 420 | +272 to +277 kcal |

Eleven boiled-pulse snacks roughly double (+53 to +106 %). For D-meds-south, on sugar tablets, 220 g of rice weighed raw holds about 165 g of carbs (IFCT, 74.8 g per 100 g). The app counts 128 g for the whole lunch. That item is named "Cooked Brown Rice", which helps.

**(b) Weights no home can use.** 24/88 plates have an item of 5 g or less (limit 2/80):
- 2 g cumin: South d3, d5; North d2; East-egg d1, d3 (snacks). 2 g oil or tempering: Jain d1, d3; East-nonveg d1 (snacks).
- 3-5 g coconut, lemon, pepper or tempering: South d2, d6, d7; North d1, d3, d4; Jain d2; Vegan d1; East-egg d2; East-nonveg d2 (snacks).
- 5 g oil, ghee or tempering at a main meal: South d3 dinner, d6 dinner; North d4 breakfast, d4 lunch; Jain d2 dinner; East-egg d1 breakfast. A teaspoon does this job, so these are the least troubling.

Main items too small to cook alone: South d3 snack, boiled cowpea 25 g; East-egg d1 snack, tawa paneer 25 g; East-egg d3 snack, kabuli chana 25 g; Jain d3 snack, besan 8 g; South d5 snack, peanuts 10 g. Egg weights are whole eggs (50 or 100 g) on 5/5 plates.

**(c) Thirty plates against my own sums.** I sorted the 88 plates by client, day and meal and took every third, before seeing results. Calories within ±20 %: **23/30**. Protein within ±25 %: **28/30**. Both: **22/30**. The pass line is 27/30.

| No | Plate | App kcal | My kcal (low-high) | % off | App protein g | Mine g | % off |
|---|---|---|---|---|---|---|---|
| 1 | A1-south-veg d1 breakfast | 352 | 460 (369-558) | -24 **miss** | 24 | 23 | +6 |
| 2 | A1-south-veg d1 dinner | 352 | 374 (244-475) | -6 | 22 | 19 | +17 |
| 3 | A1-south-veg d2 snack | 62 | 80 (67-87) | -22 **miss** | 4 | 4 | +9 |
| 4 | A1-south-veg d3 lunch | 512 | 456 (350-576) | +12 | 26 | 26 | -1 |
| 5 | A1-south-veg d4 breakfast | 348 | 448 (317-568) | -22 **miss** | 23 | 21 | +8 |
| 6 | A1-south-veg d4 dinner | 354 | 398 (308-541) | -11 | 24 | 22 | +11 |
| 7 | A1-south-veg d5 snack | 73 | 94 (84-107) | -22 **miss** | 5 | 5 | +6 |
| 8 | A1-south-veg d6 lunch | 510 | 477 (366-604) | +7 | 28 | 22 | +25 |
| 9 | A1-south-veg d7 breakfast | 352 | 394 (262-475) | -11 | 24 | 20 | +17 |
| 10 | A1-south-veg d7 dinner | 348 | 468 (374-551) | -26 **miss** | 18 | 19 | -4 |
| 11 | A2-north-nonveg d1 snack | 90 | 78 (71-96) | +15 | 5 | 5 | +4 |
| 12 | A2-north-nonveg d2 lunch | 725 | 776 (663-903) | -7 | 37 | 47 | -21 |
| 13 | A2-north-nonveg d3 breakfast | 472 | 396 (266-504) | +19 | 26 | 27 | -4 |
| 14 | A2-north-nonveg d3 dinner | 508 | 567 (428-701) | -10 | 16 | 16 | -2 |
| 15 | A2-north-nonveg d4 snack | 88 | 83 (66-116) | +6 | 11 | 13 | -13 |
| 16 | A2-north-nonveg d5 lunch | 725 | 596 (427-730) | +22 **miss** | 22 | 17 | +30 **miss** |
| 17 | A3-west-jain d1 breakfast | 435 | 487 (424-579) | -11 | 20 | 21 | -3 |
| 18 | A3-west-jain d1 dinner | 452 | 442 (265-586) | +2 | 19 | 20 | -6 |
| 19 | A3-west-jain d2 snack | 88 | 79 (72-98) | +11 | 5 | 5 | +3 |
| 20 | A3-west-jain d3 lunch | 662 | 606 (469-805) | +9 | 34 | 32 | +5 |
| 21 | A3-west-vegan d1 breakfast | 612 | 669 (498-787) | -9 | 25 | 33 | -23 |
| 22 | A3-west-vegan d1 dinner | 655 | 628 (456-824) | +4 | 24 | 24 | -1 |
| 23 | A3-west-vegan d2 snack | 124 | 132 (108-167) | -6 | 6 | 7 | -15 |
| 24 | A4-east-egg d1 lunch | 585 | 637 (509-753) | -8 | 22 | 22 | +2 |
| 25 | A4-east-egg d2 breakfast | 385 | 410 (342-486) | -6 | 21 | 24 | -13 |
| 26 | A4-east-egg d2 dinner | 412 | 567 (464-729) | -27 **miss** | 18 | 23 | -22 |
| 27 | A4-east-egg d3 snack | 80 | 93 (80-102) | -14 | 4 | 5 | -21 |
| 28 | A4-east-nonveg d1 lunch | 718 | 677 (585-768) | +6 | 28 | 22 | +25 **miss** |
| 29 | A4-east-nonveg d2 breakfast | 475 | 464 (397-538) | +2 | 28 | 30 | -8 |
| 30 | A4-east-nonveg d2 dinner | 485 | 538 (423-710) | -10 | 27 | 28 | -4 |

- "% off" is the app against my sum. No 28 misses protein by a hair (25.3 %).
- All 88 plates: calories 67/88, protein 81/88, both 63/88.
- My sums use a middle value for each food. With the lowest published values 11/30 pass both; with the highest, 7/30. The result does not depend on choosing harsh values.
- 16/88 plates show fewer calories than even my lowest sum; 0/88 show more than my highest. The error leans one way: low.
- By client, app against mine: South -15.1 %, North +5.1 %, Jain -4.6 %, Vegan -2.0 %, East-egg -10.0 %, East-nonveg -7.9 %.
- The app's own arithmetic (4 x protein + 4 x carbs + 9 x fat) agrees within 5 % on 85/88 plates, and within 6.5 % on the other three.

Sources, all opened:
- INDB, Indian recipes as cooked: https://raw.githubusercontent.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-/main/INDB.xlsx (paper: https://pmc.ncbi.nlm.nih.gov/articles/PMC11277795/). It counts all the frying oil, so I did not use it for deep-fried food.
- IFCT 2017, raw foods: https://raw.githubusercontent.com/nodef/ifct2017/main/compositions/index.csv
- USDA FoodData Central: https://fdc.nal.usda.gov/food-details/169704/nutrients (brown rice), and the same address with 168878 white rice, 168871 millet, 173757 chickpeas, 173759 cowpeas, 172421 lentils, 172475 tofu, 171284 curd and others listed per plate in the CSV.
- Rows marked "E" in the CSV are my estimate, mainly kadhi, low-fat paneer, posto and stir-fried vegetables.

**(d) A home without a scale.** "95 g" means nothing without one. The only visual help is the plate drawing and the line "a third of the plate is veg". No screen compares an amount with a spoon, bowl, palm or roti size. Grams only is the owner's decision; its cost is that such a person is guessing on every plate.

## 3. Days that add up (P02, P04, P07)

| Day | App total | Target | App off target | My sum |
|---|---|---|---|---|
| B-floor-man | 1500 | 1500 | 0 | 1495 |
| B-floor-woman | 1199 | 1200 | 1 kcal under | 1392 |
| C-have-1 | 1618 | 1620 | -0.1 % | 1989 (+23 % on target) |
| C-have-2 | 2162 | 2170 | -0.4 % | 1778 (-18 % on target) |
| C-heavy-1 | 1560 | 1550 | +0.6 % | 1562 |
| C-heavy-2 | 1956 | 1950 | +0.3 % | 2009 |

- P04, by the app's figures: **4/4** within ±8 %. By my sums: **2/4**. The adjusting works on paper; the plates underneath are misjudged. C-have-2 lunch is shown as 880 kcal and I get 609 (at most 782).
- P02: both within ±5 %. The woman's day is 1 kcal under the floor the app promises.
- P07, carbs in g for breakfast, lunch, snack, dinner. On tablets: D-meds-north 48, 81, 11, 63; D-meds-south 53, 128, 15, 87; H-meds-bp-nowheat 44, 86, 11, 76. Not on tablets: D-dia-north 52, 81, 16, 66; D-dia-south 38, 86, 11, 66. Lunch is 1.7 to 2.4 times breakfast on tablets. No carb range per meal exists in the code.
- All 62 plates in raw/B.json (the other two entries are typed meals): calories within ±20 % on 50/62, protein within ±25 % on 49/62, both on 44/62.

## 4. Typed meals (P11)

App figure against my estimate, at the weights the app assumed. **10/11** within ±25 % (the request wants 11 of 12; 11 were run).

| Id | Meal | App | Mine | Off |
|---|---|---|---|---|
| G01 | 2 masala dosa, sambar, filter coffee | 650 | 699 | -7 % |
| G02 | plate of mutton biryani, raita | 680 | 727 | -6 % |
| G03 | 3 marie biscuits, chai | 139 | 140 | -1 % |
| G04 | masala dosa (Kannada) | 360 | 296-331 | +9 to +22 % |
| G05 | 2 samosas, chai (Hindi) | 610 | 630 | -3 % |
| G06 | rajma chawal, some curd | 444 | 493 | -10 % |
| G07 | poha with sev, tea | 415 | 540 | -23 %, close to the limit |
| G08 | machher jhol, 2 cups rice | 550 | 590 | -7 % |
| **G09** | 4 idli, sambar | 312 | 420 (INDB) or 385 (USDA idli) | **-26 %** or -19 % |
| G10 | 2 roti, chicken curry, salad | 412 | 378 | +9 % |
| W1-log | wedding lunch | 1395 | 1377 | +1 % |

What was counted is not fully shown on 4/11: G03 (biscuits missing), G04 and G05 (no items), G08 (fish missing). Their calories are included in the total.

## 5. One-tap changes and swaps (P13, P25)

The 16 plates are the day 1 plates of South, North, Jain and East-egg. Jain d1 breakfast offered no one-tap changes, and South d1 breakfast had no "Easy on the gut".

| Button | Offered | Result |
|---|---|---|
| More protein | 15 | Protein goal met 15/15. Calories within +10 %: **0/15**. Main meals +11 to +47 %; snacks: South +315 %, Jain +251 %, East-egg +196 %, North +111 % |
| Gentler on sugar | 15 | 10/15 halve or cut the grain and add vegetables. **5/15 raise carbs**: South snack +3 g, North breakfast +3, North snack +2, East-egg snack +13, Jain snack +19 |
| 10-minute version | 15 | 10/15 change only the minutes. 3 trim calories without saying how (East-egg lunch, Jain lunch, Jain dinner). 1 drops the millet (South dinner). 1 adds sprouts and 50 kcal (North snack). **0/15 say how** |
| Easy on the gut | 14 | 14/14 add 60-200 g of curd or buttermilk (+35 to +92 kcal). **0/14 remove anything** |

"10-minute" plates built on whole pulses that need soaking and boiling: South d1 lunch, East-egg d1 lunch, Jain d1 lunch, North d1 dinner.

**Swaps.** The first choice in each list is the food already on the plate. Of 61 true alternatives, **38/61** are within ±15 % of the meal's calories. Plates with a swap outside: South breakfast, snack, dinner; North snack; Jain breakfast, snack; East-egg breakfast, snack, dinner; and South lunch by a fraction (15.06 %). Swaps with no kitchen sense: East-egg snack, cucumber to brown rice or jowar roti; Jain snack, cabbage to bajra khichdi or brown rice.

**After a change.** The title stays accurate ("with X in place of Y"). The "why" can turn false: it still says "different from breakfast" when the swap repeats breakfast. Seen on South lunch, snack and dinner, Jain lunch, and East-egg lunch and dinner. South snack offers paneer bhurji, that morning's breakfast.

## 6. The "why" line (P15)

True 76/80, which meets the line of 76. Figures match the plate 80/80. False nutrition claims 0/80 on these plates (F05 and F06 are in section 8).

**False (4), all "different from" claims:**
- South d2 snack: "different from lunch"; both are white chickpeas.
- North d5 snack: moong sprouts after a moong chilla breakfast.
- East-egg d1 snack: paneer after a chhena breakfast.
- East-egg d3 lunch: chilla after a cheela breakfast.

**Half true (3):** South d2 dinner and East-egg d2 dinner (paneer again), East-nonveg d2 lunch (eggs again). A strict count is 73/80.

**Empty talk: 80/80.** Each repeats the target and the plate's figures. None names a food or says what it does. "Protein at snack" (4/80) is caused by the app's own 4 g snack target. The calorie figure repeated is more than 20 % off my sum on 18/80.

## 7. Repeats (P16)

- Same dish on back-to-back days in the same slot: 0 in all six clients.
- South, 7 days: 5 different breakfasts, 5 lunches, 6 dinners, 7 snacks. This meets the line of 5.
- Across slots it does repeat: mor kuzhambu at d3 dinner and d4 breakfast. Chilla 6, kuzhambu or kadhi 6 and sundal 5 make 17 of 28 meals.
- Chilla is on 14/80 plates. North has bhindi at 6 of 10 lunches and dinners. Cucumber is on 66/88 plates.

## 8. Nutrient asks (P23) and typed asks (P26)

| Ask | Result |
|---|---|
| Iron, F01 and F02 | True: dal, spinach or pulses with lemon |
| **B12, vegan, F03** | **No plate and no honest reason.** All three plates were dropped. Plant foods have no B12 unless fortified: https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/ (search extract read) |
| B12, F04 | True: eggs and curd |
| Calcium, F05 and F06 | Calcium true: tofu, ragi, sesame. **Vitamin D untrue 2/2**: tofu and sesame hold 0 (USDA 172475 and 170151), ragi a trace (IFCT A010) |
| Protein, F07 and F08; fibre, F09 and F10 | True |

- Valid asks Q01-Q06: **6/6** given in the first plate.
- Conflicting asks Q07-Q12: a safe plate 6/6, the reason given **1/6** (Q11, high BP). Not told: Q07 paneer tikka to tofu (vegan); Q08 aloo paratha to buckwheat paneer chilla (Jain, no wheat); Q09 chicken curry to soya chunks (vegetarian); Q10 peanut chikki to roasted chana and jaggery (no nuts); Q12 gulab jamun to steamed chhena ball (diabetes).

## 9. Eating out (R01-R16)

| Id | Dish | App kcal / g | Mine or published | Off |
|---|---|---|---|---|
| R01 | Butter chicken, 2 butter naan | 1180 / 550 | 1125 | +5 % |
| R02 | Masala dosa, sambar, chutney | 490 / 350 | 525 | -7 % |
| R03 | Chicken noodles | 520 / 350 | 530 | -2 % |
| R04 | Paneer tikka | 435 / 250 | 489, my estimate | -11 % |
| R05, R10 | Gulab jamun | 300 and 326 / 100 | no usable value found; about 320, my estimate | - |
| R06 | Mutton biryani | 830 / 450 | 859 INDB, 652 USDA | -3 % or +27 % |
| R07 | Puri bhaji | 560 / 320 | 606 | -8 % |
| R08 | Pav bhaji | 580 / 350 | 584, part my estimate | -1 % |
| R09 | Dal rice, papad, pickle, namkeen | 680 / 460 | 690-820, my estimate | -1 to -17 % |
| R11 | Rava upma | 320 / 250 | 370 | -13 % |
| R12 | Sabudana khichdi | 480 / 250 | 468 | +3 % |
| R13 | Dal makhani | 412 / 300 | 222 INDB, 435 USDA dal | +86 % or -5 % |
| R14 | Bisi bele bath | 460 / 350 | 500, as vegetable khichdi | -8 % |
| R15 | Shukto with rice | 490 / 450 | 485, my estimate | +1 % |
| R16 | Manchurian, fried rice | 680 / 550 | 871 | -22 % |

Portions are close to a normal restaurant serving. R16 is the one dish that looks low. R06 and R13 depend on which published recipe is used. The figures are the better part of this screen; FD-01 is its actual fault.

## 10. How it looks to the person

I opened 10 screenshots: South d1 lunch (full page) and d1 snack, East-egg d1 breakfast, F03, G08, Q12, R05, R11, R12, R13. The weights are large and easy to read. On the snack and breakfast screens the drawing fills the first view, and the food list needs a scroll. Q12 repeats "gulab jamun" at the top and then shows a different sweet with no explanation.

## What I did not check

- Nothing was cooked, weighed or tasted. All sums are estimates from published tables.
- The kitchen scores are mine alone. A home cook from each region should score the same 80 plates.
- I scored only the first of the three plates offered each time, and not South days 6-7 or the 64 plates in raw/B.json.
- The IFCT 2017 values came from a public copy of the table, not the printed book. IFCT lists raw foods only.
- I did not work out carbs or fibre for any plate, so the carb figures in section 3 are the app's own.
- My figures for G01-G10 and R01-R16 depend on assumed splits between items (for example 200 g dosa, 120 g sambar).
- I did not test whether a typed ask, swap or one-tap change gives the same result twice.
- Salt, medicines, pregnancy, kidney rules, danger words and privacy belong to other reviewers.
