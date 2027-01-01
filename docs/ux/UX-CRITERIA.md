# Next Plate UX/UI criteria

What every surface of Next Plate is held to before it reaches a client. Built from three studies of the sources in this environment:
- `SOURCE-builders-doctrine.md`: Builders Doctrine, module ux-design-assurance v1.1, Canon, Playbook, Audit Protocol (IDs BD-xx).
- `SOURCE-visual-and-audit-skills.md`: visual-taste, interaction and audit skills (VectorLab), ux-audit / usability-audit / audit-cuj, launchworthy (VT, IX, AU).
- `SOURCE-consistency-and-a11y-skills.md`: ui-consistency, design-skills (accessibility-audit, design-critique, interaction-design, ux-writing), Anthropic design (accessibility-review, ux-copy), design-review, frontend-design (A11Y, UC, DC, INT, UXW).

The users: middle-aged clients, many on 320-412 px phones, often in dark mode, some with enlarged system text and weaker near vision, opening
the app from WhatsApp. Where a source offers a range, the stricter end is used for them.

## Part A. Measured on every surface and state (test/ux/review.js; thresholds in test/ux/criteria.js)
Viewports: 320×568, 360×740, 390×844, 412×915 in the gate set; 375×667, 393×851 and 430×932 added in the full set. Light and dark scheme.
360 px with text at 130 % (Android text scaling). 45 states: setup steps 1-3; plate loading, ready, dial open, swap open, one-tap on, logged,
skipped (on tablets), error, blocked (kidney), no body data; sheets: my food, how the numbers work, log a meal (ask and estimate);
plate asked; toast; Builder, Builder adjusted, Builder with no plate, Builder blocked; Rescue entry, wait, result, error, blocked; menu typed, wait, unreadable, error, nothing fits, order (removed with menu reading, owner, 17 Nov; see D9); log error; pregnancy referral; removal confirmation;
errors by kind (after Critic round 6): Rescue busy, Rescue at the daily limit, menu reply broken (removed with menu reading, owner, 17 Nov), log busy, plate at the daily limit;
a plate with two foods left out (after Critic round 7: longer chips); an ask at the daily limit and an ask that fails while plates are on screen (round 8, 9).

| ID | Criterion | Threshold | Sources |
|---|---|---|---|
| A1 | Nothing scrolls sideways; no element beyond the phone edge unless inside one horizontal scroller | page scrollWidth ≤ clientWidth at every width | BD-08, BD-76, VT-29, VT-32, AU-32, WCAG 1.4.10 Reflow (320 px) |
| A2 | No text cut off by its box or running past it (where a neighbour paints over it); input hints fit their box | scrollWidth/scrollHeight within the box when overflow is hidden; placeholder width ≤ input room | BD-03, BD-08, VT-12 |
| A3 | Text and controls never overlap; the last content scrolls clear of the fixed ask bar and tabs; what a tap produces comes into view | overlap ≤ 2 px | BD-08, BD-15, BD-76, IX-58 |
| A4 | Type: no text under 14 px, chart text included; body about 16 px or more; inputs 16 px or more (iOS zooms on focus below 16 px); the handwriting face only for short annotations at 22 px and up, never for buttons, labels, status or figures | 14 px floor; 16 px inputs; 22 px handwriting | BD-01, BD-02, BD-03, BD-04, BD-05, VT-02, VT-03, VT-04, A11Y (text size rows), DC-08 note on serif for low vision |
| A5 | Text contrast | 4.5:1 normal; 3:1 at 24 px or 18.66 px bold; placeholders included | BD-17, BD-18, VT-28, A11Y (WCAG 1.4.3), IX-44 |
| A6 | Touch targets | 44 × 44 CSS px for every stand-alone control; inline text links exempt | BD-12, BD-13, BD-14, VT-30, IX-15, WCAG 2.5.5/2.5.8 |
| A7 | Every control and image has a name; pinch zoom never blocked | accessible name present; no `user-scalable=no` / `maximum-scale=1` | BD-24, BD-09, AU-33, A11Y (4.1.2, 1.1.1, 1.4.4) |
| A8 | One palette: the Raw Linen paper holds when the phone is in dark mode | body background = #F2ECE1 in both schemes; `color-scheme: only light` | BD-42, BD-43, UC (one look across states); owner decision D2 |
| A9 | At 130 % text the layout still holds | A1-A3 at 360 px with fonts × 1.3 | BD-09, A11Y (1.4.4, 1.4.12) |
| A10 | Every state renders; no page errors | each state reached; console clean | BD-45, BD-90, BD-92, AU-34 |
| A11 | Coverage comes from the code | every tab, sheet and view in src/v6/app.js has at least one state in the review | BD-93 |
| A12 | Each check catches a planted fault | `node test/ux/review.js --drill` plants one fault per rule and expects each to be caught | BD-91 |
| A13 | After an error the next step fits the error: Try again where trying again can help (connection, busy, a broken reply), none where it cannot (a daily limit, the link, set-up, photos off, a photo that did not come through; the photo errors no client sees since photos were refused, owner, 17 Nov; see D9); what the person typed stays in its box | rule next-step on the five error-by-kind states and the upstream-error states | BD-46, BD-48, IX-36, IX-40, AU-19 |
| A14 | The safety rules hold in the code every page and the server run: with diabetes every plate, every base swap and every menu order keeps a whole grain or millet, and a grain-free stand-in named like a grain does not count, nor any dish built on one (cauliflower rice pulao, sabudana khichdi, konjac noodles, chickpea pasta, almond-flour roti, keto bread): a grain named as left out ("no naan", "instead of rice") or as a coating ("rava-crusted") does not count; where a stand-in or a left-out grain is named, only a plain grain standing as its own part counts ("quinoa and cauliflower rice", "tapioca with rice"); on a menu the grain is in the dish or its side, and neither the portion nor the ask leaves it out; no one-tap change removes the grain, names a stand-in or takes more than half the carbs; kidney condition and pregnancy are referred, never planned | `node test/rules/check.js <page>` on all three built pages, judged against a fixed list of stand-ins and of true grains (not the page's own word list) | owner rule 3, BD-56 |
| A15 | The owner's banned words appear in no note, no app text and no code comment of the current app, checks, gate and films, except the listed exceptions, each with its reason | `node test/words/check.js` (exceptions in test/words/allow.json) | owner rule 4 |
| A17 | Text the model writes in its own voice (read lines, why this plate, pairing reasons, one-tap notes, swaps, Rescue warnings and moves, menu portions, asks, tips and reasons to leave a dish, the log's assumption line) never shows a banned word: such a field is dropped, the safe default; every prompt asks for none. Dish names copied letter for letter from a menu keep their words (checked against the typed menu); a name the model writes for what the person typed (the Rescue dish, the log's title and foods) keeps a word only when the person typed it; the place a menu is read as is the model's own words and is screened | `node test/rules/check.js` plants the words in every field of plates, swaps, Rescue, menu and log replies | owner rule 4, BD-59 |
| A16 | Every delivered film and its WhatsApp copy has its picture from 0 s, a frame for every 1/fps, no decode errors, no picture held 7 s or more, and its sound near the 30 s film's level | `test/films/check.sh` | owner's film gates; BD-90 |

## Part A, changes after Critic round 1
The Critic found what the first version of the review could not see: a figure running into the next tile, a Rescue answer landing
below the fold, chart labels at 10 px, and a 130 % simulation that compounded on nested text. The review now checks each of these
(rules text-overflow, feedback-hidden, chart text in text-too-small). After round 2 the drill plants every rule, 18 faults,
and matches each to its element by text, so a rule that stops working is caught even when another rule of the same name fires.

## Part A, changes after Critic round 6
Round 6 found three things no check could see: a film that passed its sound check with no picture, a base swap that took the grain off a
diabetes plate, and Try again missing after two kinds of server error. Each now has a check (A13 to A16), each check was shown to catch a
planted fault, and all four run in the Stop gate before the review. Notes joined the fingerprint, so editing a note needs a new review too.
A figure now stays on one line with its unit: where tiles are too narrow, the row drops to two columns (switch points measured, in em, so
enlarged text moves them too). On screens 600 px tall or less the plate sits beside its grams, so plate, grams and dish name share the first view.

## Part A, changes after Critic round 7
Round 7 found that the model's own sentences could carry the banned words to the screen, that the grain test counted grain-free stand-ins
named like a grain, and that the chips could be cut off on short screens when foods are left out. Model text is now screened at the one point
every model string passes (A17), the grain test takes stand-ins out first (A14), both judged against fixed lists, and the chips wrap again
(state plate-leave-two). The word sweep now reads code comments too. The daily-limit line names the time new plates open (the server resets at
midnight UTC, shown in the phone's clock), and says the last plates are still there only on Plate and only when there are some.

## Part A, changes after Critic round 8
Round 8 found dishes built on a stand-in passing the grain test, and four model fields that skipped the word screen. The grain test now
judges each part of a dish name, so a stand-in followed by a dish word is not a grain, and the fixed list grew to the names the Critic found.
The place, the Rescue dish name and the log's title and foods are screened; a word stays in a name only when the person typed it. The word
screen catches the words' other forms (comparatives, adverbs, past tenses, nouns). The sweep reads the rejected promo films' sources too; their quoted
narration stays as the record. One-tap changes that are off say why on screen. The limit note says once that the last plates are shown.

## Part A, changes after Critic round 9
Round 9 showed that a list of stand-in names cannot keep up with the ways a grain-free plate is written. The grain test now reads a name the
safe way: once a stand-in or a left-out grain is named, a dish word no longer counts, only a plain grain on its own (A14); it is judged against
the Critic's 196 probe names and the builder's own, with no mismatch outside four names read the safe way (cauliflower and broccoli fried rice
as stand-ins; gobi rice and the fasting grains kuttu, rajgira and samak as grains). One-tap changes and menu orders are held to the same rule.
The menu side line is screened after its menu name. A failed ask keeps its words in the box and offers Try again where it can help (A13).

## Part A, changes after Critic round 10
Rounds 6 to 10 each found a new way to write a grain-free plate past a list of the ways seen so far. From round 10 the grain test fails
closed: a name counts as a grain only when every word in it is a known grain or grain-dish word, an amount, a way of cooking or a known
companion of a grain dish, and it names no stand-in; an unknown word means "not shown to be a grain". The word lists were built from the
recorded live replies in eval/ (477 meals, 655 base swaps, 986 one-tap notes) and the Critic's probes, and are judged against them: 391 of
the 477 live meals hold a grain (383 under the round 9 test, which missed bulgur, sourdough and suji); the two live plates no longer counted
had only a dusting of flour. One-tap changes and menu portions are read for what a "skip", "avoid", "not", "instead of", "set aside",
"save for later" or "only" applies to; 33 of the 986 live one-tap notes are held back with diabetes, nearly all of them dropping or
swapping a roti or the rice. The rule check holds 220 names that are not a grain and 216 true grains; the round 9 build fails 7 of its
checks and the round 8 build 12.

## Part A, changes after Critic round 11
Round 11 found that the round 10 lists had made shapes into grains (wrap, toast, flatbread, gnocchi, lasagne) while the companion list held
the stand-in bases, so a cauliflower toast or a chickpea flour tortilla counted. A shape is now a grain only with a grain named or with
fillings alone, and a vegetable, legume, nut or seed before a roti, chapati, bhakri or uttapam is what it is made of. With diabetes, a
one-tap note or menu portion that names the grain together with any word of absence (a miss, off the plate, to tomorrow, not tonight,
hold, alone, just the) is held back, unless the absence word applies to something that is not a grain ("without ghee", "skip the butter on
the roti") or takes part of the grain only ("drop half a phulka"). Measured: all 115 of the Critic's grain-free names are refused and 135
of its 136 true grains kept ("ghee roast" is also a chicken curry, so it is read the safe way); the 477 live meals keep 391 with a grain;
35 of 986 live one-tap notes are held back. The rule check now holds 335 names that are not a grain and 328 true grains; the round 10
build fails 5 of its checks.

## Part A, changes after Critic round 12
Round 12 found the material test held only for shapes: a vegetable, legume, nut, cheese or egg beside rice, roti, risotto, khichdi or porridge
still counted (peanut flour roti, nuts porridge, cauliflower risotto), and menu portions that name only the non-grain part (rajma part,
1 bowl chole) passed. It also found ordinary orders refused (a masala dosa with its potato filling, a thali with the papad left out, tandoori
roti instead of naan, two rotis only). Three changes:
1. The model now declares the grain. Each plate gives its grain item, what it is made of and its grams; each base swap what it is made of;
   each one-tap change the grams of grain left after it; each menu order what its grain is made of and its grams. With diabetes the plate,
   swap, change or order is dropped when the field is missing, the material is not on a fixed list of true grains (wheat, rice, millets,
   oats ...), the item is not on the plate or is under 30 g, or a change leaves under half the grain. The name and wording tests below still
   apply on top, so a stand-in declared as rice is still dropped by its name.
2. The material test holds for every grain word. A grain named outright (millet, oats, wheat, rava ...) makes a name a grain. Otherwise a
   vegetable, legume, nut, seed, cheese, egg or meat word beside a grain word counts only when the pair is a known grain dish (stuffed
   parathas, flavoured rice, biryanis and pulaos with their usual additions, egg or chicken fried rice). "Made from <x>" and "<x> flour" count
   only when <x> is a grain; "gluten-free" only with a grain named; "burger bowl" and "naan not served" are not grains.
3. The removal reader judges what each word applies to: off, out, aside, away and back count only when their object is a grain ("leave the
   butter off the roti" keeps it); "2 rotis only" and "two rotis are enough" are amounts of the grain; "instead of", "over" and "rather than"
   with a grain on the chosen side keep it; "thali" is not a grain word in a portion or ask; a grain kept for later, sent elsewhere or left
   to wait is a removal ("pack the roti for tomorrow", "the roti can wait"). On the menu, when the grain is in the dish name, a portion that
   names a food must name the grain too ("the vegetables from the biryani" does not).
Measured: all 92 of the Critic's round 12 names and all 115 of its round 11 names are refused, and 135 of its 136 true grains kept. With a
worst-case declaration (every order declares wheat, every change 200 g left), 0 of its 28 menu removals and 0 of its 39 one-tap removals are
offered; 41 of its 43 menu keeps are offered (the paneer tikka wrap, D7, and a kathi roll the diet rule drops for mayonnaise on a veg
profile) and none of its 34 one-tap keeps is held. On recorded live replies: 408 of 495 distinct meals hold a grain, as under the round 11
build; 65 of 2005 one-tap notes are held (71 before); replayed with diabetes, the recorded menus give 87 orders, none empty, and 9 dropped for
the grain rule (12 before), each an order with no grain dish or the paneer tikka wrap. The rule check holds 427 names that are not a grain
and 338 true grains, plus the declared-field cases; the round 11 build fails 22 of its checks.
Plates saved on a phone before this change carry no declared grain and were checked under the old rules, so the app drops them when it
opens and makes today's plates again (review state plate-old-saved; the round 11 build fails it: the old plate stays and its swaps fail).

## Part A, changes after Critic round 13
Round 13 found that "atta" was read as wheat wherever it stood, so besan atta, chana atta or peanut atta passed both the name test and the
declared material; that rava- or semolina-coated fish and paneer counted as grains; that a grain written into a menu portion counted even
where the place does not sell it; that a protein swap could take the place of a grain item grouped as protein; and that the declared list
refused everyday words for true grains (cracked wheat, beaten rice, samai, whole wheat bread). Changes:
1. "<x> atta" is read as "<x> flour", a grain only when <x> is a grain (whole wheat, bajra, chakki ...); a declared material with a pulse,
   nut or seed flour in it is not a grain, and neither is a milk or bran.
2. A pure grain word beside fish, meat, prawns, paneer, egg, tikki or cutlet, with no grain dish named, is a coating. A porridge counts
   only with its grain named. Fruit and jackfruit words join the materials (banana bread counts, banana porridge and kathal roti do not).
3. The declared material uses the same grain words as the name test, plus everyday forms (cracked, beaten, chakki, idli rice, whole wheat bread).
4. A grain in the menu portion counts only when the typed menu sells it. With diabetes, a protein swap that would take the place of the grain
   item is not offered.
5. The removal reader reads passives ("the butter to be kept off the pav" keeps the grain), contrasts ("tandoori roti, not butter naan"),
   time-outs ("set the khichdi aside to rest") and more removals ("bin", "cancel", "a separate box", "off the menu", "khichdi out", "in the
   khichdi's place"); a bowl of a curry-and-bread dish ("Chole Bhature | 1 bowl") is the curry.
Measured: 0 of the Critic's 49 round 13 names count; its round 12 (92) and round 11 (115) names stay refused and 135 of its 136 true grains
are kept. Its 16 end-to-end plates are dropped. Of its declared materials, all 61 non-grains are refused and all 75 true grains accepted
(rajgira counts, D7; "wheat and chickpea flour" is refused under correction 1). Its round 13 probes with a worst-case declaration: 0 of 20
menu removals and 0 of 18 one-tap removals offered, 0 of 21 menu keeps and 0 of 11 one-tap keeps refused; all 18 removals are held with an
honest 0 g. Its 37 true-grain names: 31 count; cucumber sandwich, coconut roti and urad dal dosa are read the safe way (D7), and egg bread,
cheese bread and paneer rice stay refused (round 12). On recorded live replies nothing moves against the round 12 build: 408 of 495 meals
with a grain, 225 of 313 base swaps, 65 of 2005 one-tap notes held, and with diabetes 87 menu orders, none empty, 9 dropped. The rule check
holds 478 names that are not a grain and 354 true grains, plus the round 13 cases; the round 12 build fails 12 of its checks.

## Part A, changes after Critic round 14
Round 14 found that vegetables, legumes, cheese or egg fried or coated in rava, sooji, semolina or oats still counted as the grain; that
"chana ka atta" still read as wheat; that the round 13 contrast rule let "roti, not tonight" through; that the bowl rule refused ordinary rice
bowls (Rajma Chawal, Dal Chawal, a quinoa chicken bowl); and that a portion's grain was matched to the menu by a single word ("rice" in Rice
Kheer). Changes:
1. A coating: a name whose only grain words are pure grains, with no grain dish, a vegetable, legume, cheese, egg or meat word, and either a
   coating grain (rava, sooji, semolina, oats, maida) or a frying word (fried, fry, tawa, crusted, coated) is not a grain. A grain bowl and
   oats chilla still count.
2. "atta" is judged by the first word before it after ka, ki, ke and adjectives: a vegetable, legume, nut, seed or fruit makes it that flour;
   anything else ("thin atta roti", "gehun ka atta", "sharbati atta") is wheat. The declared material accepts the same everyday forms.
3. "<grain>, not/no/never/none/skip" followed by nothing or a time or politeness word removes the grain ("khichdi, not tonight", "rice, no
   thanks"); followed by a grain it is a contrast that keeps one ("brown rice, not white rice"); followed by anything else it keeps the
   grain ("rice, no ghee on top"). "Can go", "goes" and "is off" with a grain are removals; "out of the cooker" and "fresh out of the tandoor"
   are cooking; sharing counts as a removal only when the person keeps no portion of their own; "a rest for 5 minutes" is cooking.
4. The bowl rule covers only a curry with its bread (chole bhature, pav bhaji), never a dish named as a bowl or a rice pair; a portion is read
   by its first part, so "1 plate, extra onions on the side" is the whole dish; a portion's grain counts only when a menu item ends with it.
Measured: the Critic's round 14 probes give 0 of 18 "ka atta" names and 0 of 50 coated names counted, 0 of 43 true grains refused, 0 of 20
one-tap removals offered at 200 g declared and 0 of 16 keeps held, 0 of 8 menu removals offered and 0 of 17 keeps refused, and none of its
portion-grain orders offered on the kheer and papad menus. Its round 13 and round 12 probes hold as before. On recorded live replies nothing
moves against the round 12 build. The rule check holds 544 names that are not a grain and 393 true grains; the round 13 build fails 8 of
its checks.

## Part A, changes after Critic round 15
Round 15 found that coatings of rice flour, rice rava, wheat flour or atta, and rava-fried vegetables outside the material list, still counted
as the grain; that the own-portion test read "your plate is dal and salad" as keeping the grain; that a menu portion was read by its first part
only; that "goes", "can go" and "is out" held ordinary keeps; that "atta" was read across commas and by one word; and that a grain in a
bracket, after a dash or in a slash list on a typed menu counted as sold. Changes:
1. With no grain dish named, a frying or crusting word, or rava, sooji, semolina or maida, beside a food word is a coating, whatever the
   grain; "rice flour" and "rice rava" are materials, not rice; a grain flour named in its own part counts as a serving unless the name also
   has a frying word and a food. "Fried rice", "egg fried quinoa", grain bowls and chillas stay grains.
2. "atta" becomes the flour of a pulse, nut, seed, fruit or low-carb word in the same phrase (back to a comma, four words): "soya chunks atta",
   "gram flour atta", "chana ka bhuna atta"; a vegetable mixed into the dough keeps it wheat ("palak atta roti").
3. The own portion counts only as an amount of the grain ("your 150 g", "you keep 150 g", "have one"); "a rest" or "a break" is cooking
   only for minutes; "share ... at the table" is a removal; "<grain>, not for me", "<grain>? leave it" and "<grain>, cut it out" are removals.
4. "Goes", "can go" and "is out" remove only when they stand alone or with a time word, and not after "once" or "when".
5. Every comma part of a menu portion is read, except additions and notes (extra, on the side, toppings, about ...).
6. The items a typed menu sells are read by line (kept as " | "); a line's head before a bracket, dash or colon is the dish unless it is a
   section ("Breads: Roti / Naan"); a free-typed list splits on commas and "and"; an item sells a grain only when it is a grain dish and not a
   snack or sweet (pakora, kheer, papad).
Measured: the Critic's round 15 probes give 0 of 120 coated or pulse-atta names counted and 0 of 27 more coatings; 1 of 85 true grains
refused (sattu atta roti, read the safe way, D7); 0 of 30 one-tap removals offered at 200 g declared and 0 of 20 keeps held; 0 of 17 menu
removals offered and 0 of 9 keeps refused; no grain counted as sold on its five menus that sell none, and every grain counted on its seven that
do. Its round 14, 13 and 12 probes hold. On recorded live replies nothing moves against the round 12 build. The rule check holds 677 names
that are not a grain and 463 true grains; the round 14 build fails 9 of its checks.

## Part A, changes after Critic round 16
Round 16 found that the round 15 rule reading a pure grain after a frying word as the dish ("egg fried quinoa") let coatings with the frying
word first count ("crispy rava fish", "tawa rava brinjal"); that "goes", "can go" and "is off/out" had become too narrow to catch "rice is off
for this meal" or "the rice goes back in the pot"; that "<grain>: take it/save it" and the own-portion test held eating-order notes ("rice:
take it after the salad", "have one roti and give the rest to the family"); that ", with raita" was read as the part eaten; and that rice
cakes, sweet rice and pani puri counted as sold. Changes:
1. Coatings are judged by what follows the last grain word: a food after it, with a frying word anywhere, is a coating ("crispy rava fish",
   "noodle fried prawns"); with rava, sooji, semolina or maida, a vegetable, legume, cheese, egg or meat after it is a coating ("rava
   brinjal", "rava fish cakes"); a grain named last is the dish ("fried paneer quinoa", "tomato rava", "egg oats"). Corn alone is the
   vegetable.
2. "atta" reads its phrase back to "and", "with" or a comma; "dal ka atta" is dal flour; "dal atta roti" and "low-oil atta paratha" are wheat.
3. "Goes", "go", "can go" and "is off/out" remove when nothing follows or what follows sends the grain away (completely, for this meal, this
   time, tonight, back in the pot, to the fridge, off the plate); they keep it before last, after, down, to 150 g, cold or with.
4. "<grain>: take/save/leave it" removes only with nothing, out, off, aside or a later time after it; an amount ("more than 150 g") keeps;
   the own portion includes "have one roti", "eat one roti", "you take one small bowl" (not "one bowl of dal").
5. A portion part starting with "with", or naming a filling or stuffing, describes the dish; the potato filling counts as what is eaten
   only in the portion's first part.
6. The sold-items reader names items under a grain heading ("Rice" then "Jeera / Plain"), reads sections with a dash, colon or bracket, a
   "(with Jeera Rice)" bracket and unpriced section words that are items, treats phulka, chapati and roti (and chawal and rice) as one, and
   leaves out cakes, sweets, chaat and drinks.
Measured: the Critic's round 16 probes give 0 of 40 and 0 of 19 names counted, 59 of 63 true grains (the four others are read the safe way,
D7), 0 of 22 one-tap removals offered and 0 of 26 keeps held, 0 of 6 menu removals offered and 0 of 16 keeps refused, 0 of 14 not-sold menus
counted, 0 of 17 selling menus refused, 0 of 23 end-to-end plates accepted. Its round 15 to 12 probes hold. On recorded live replies nothing
moves. The rule check holds 740 names that are not a grain and 512 true grains; the round 15 build fails 9 of its checks.

## Part A, changes after Critic round 17
Round 17 found the round 16 fixes had moved the gaps rather than closed them: "<grain>: leave it for now", "one and a half bowls of dal" read
as an own portion, "out of the plate", "goes back in the pot" without a send-away word; a grain dish named first with its filling read as a
coating ("Fried Rice (Veg)", "Tawa Paratha (Aloo)"); "go for the brown rice" and "half the rice goes back" held as removals; "mixed dal atta";
"the potato filling" as the portion; and garlic under BREADS read as garlic bread. It advised generating probes by combination. Changes:
1. A grain dish is coated only by "<dish> fried/crusted/coated <food>" ("noodle fried prawns"); a frying word just before a dish word is its
   name ("fried rice", "tawa pulao", "crispy dosa"); a food after the dish is its filling or side ("hakka noodles paneer", "rice fish fry");
   "<food> fried in <grain>" and "fish fry with rava" are coatings; "crispy rice fish" is a rice crust.
2. "<grain>: leave/cut/save it" removes unless what follows keeps it (after, last, with, to cool, an amount kept); amounts that take the
   whole grain remove ("drop the 150 g", "not even 50 g", "none of the 150 g"); an amount kept anywhere in a note keeps it, except a menu
   portion's own weight.
3. "Goes", "go", "can go" and "is off/out" remove with a send-away word (back in the pot, into the box, to your husband, out of the meal, till
   tomorrow, for 2 days) and keep after a part word (half the rice, the rest of, one roti), with an amount kept, or with "go for <grain>".
   A grain put in the fridge or a box is a removal unless it is reheated or cooled. "Leave the rice to rest for 5 minutes" is cooking.
4. "Mixed/multi/<pulse> dal atta" is dal flour; "dal atta" as a declared material is dal flour. "The potato filling" is what is eaten.
5. Under a BREADS heading items name their bread; only a RICE heading names its items; a sweet's bracket sells nothing.
6. test/rules/combos.js generates 4,588 cases (grain x separator x removal or keep phrase x continuation for one-tap notes and menu asks;
   dish x filling x bracket for names; coating grain x frying word x food); the rule check fails on any wrong verdict. Each change was run
   against the round 16 build and every changed verdict reviewed.
Measured: all 4,588 combinatorial cases read right; the Critic's round 17 probes give 0 removals offered and 0 keeps held in every group,
62 of 63 dish-first names counted (curd rice fried chillies is read the safe way, D7) and 0 of 59 coatings counted; its round 16 to 12
probes hold; on recorded live replies nothing moves. The rule check holds 792 names that are not a grain and 592 true grains; the round 16
build fails 6 of its checks.

## Part A, changes after Critic round 18
Round 18 found that an amount of another food ("have 100 g extra paneer"), "then eat more dal" and "with the leftovers" read as the grain
kept; that "with the potato filling" read as the filling eaten; that crispy poha, cornflakes or vermicelli on fish counted; that a stand-in
named after the dish ("Rice (Cauliflower)") counted; that a ROTI heading no longer named its items; and that "send half the rice back"
was held. Changes:
1. An amount kept is an amount of the grain: "N g" followed by a grain word, nothing, "and" or a portion word; "then eat/have" keeps only
   with the grain or an amount; "with the leftovers" and "leave it on the side" remove.
2. "With the <x> filling", "stuffed with" and "the filling inside" describe the dish; "the potato filling" alone is what is eaten.
3. Crispy, crunchy or puffed rice, poha, cornflakes, vermicelli or sevai before a food is a crust; "crispy noodle prawns" too.
4. A vegetable stand-in named after the grain dish is still its base; a side-dish word counts only when no grain word follows it
   ("cauliflower masala rice" is cauliflower rice); a thali stays a meal.
5. A ROTI, NAAN or RICE heading names its items; under BREADS, roti kinds (tandoori, butter, missi ...) read as rotis and other words stay
   unknown.
6. A part of the grain sent away keeps the rest in every removal rule; "cut 50 g rice from the plate", "drop the rice by 50 g" and "leave
   50 g rice for the family" are parts.
7. test/rules/combos.js adds the Critic's dimensions: figures for other foods and "then eat" beside removals, stand-ins after a dish,
   crusts that are not pure grains, fillings with "with the".
Measured: all 4,897 combinatorial cases read right; the Critic's round 18 probes give 0 removals offered and 0 keeps held in every group,
0 coatings or stand-ins counted, every heading sells its items; its earlier probes hold; on recorded live replies nothing moves. The rule
check holds 833 names that are not a grain and 612 true grains; the round 17 build fails 8 of its checks. D7: tofu fried in rice is read
the safe way ("fish fried in rice" is a coating).

## Part A, changes after Critic round 19
Round 19 found that a figure for another food still read as the grain kept on paths round 18 did not cover ("dal 200 g", "paneer (100 g)",
"you have 150 g dal", "then eat 150 g dal", "0 g"); that a side-dish word before the grain refused true grain dishes ("chicken manchurian
fried rice", "paneer tikka roll", "fish curry meals"); that puffed rice or murmura dishes with peanuts were read as coatings; and that
single-word headings under BREADS (rumali, lachha) did not sell their items. Changes:
1. A figure kept is a figure of the grain, in every sentence: "N g" tied to the grain word, "your N g" or "your portion is N g" only when no
   other food follows, "you keep N g" only at the end or before "with", "and" or "plus"; "eat the rest" keeps, "the rest of the dal" does
   not (narrowed in round 20). "Then eat it" keeps only without a later time or another eater (round 20). "0 g", "the whole portion" and "skip all of it" remove; "leave all of it to cool" keeps.
2. Side-dish words before the grain (tikka, masala, curry, fry, korma, kebab, gravy, manchurian, kadai, makhani, butter) name the dish the
   grain is served with; the exception for a grain after a side word applies only to stand-in bases. A roll, wrap or kathi roll may carry
   tikka, kebab, seekh or shawarma; "meals" is a grain meal.
3. Puffed rice, murmura, kurmura and mamra are crusts only on a protein; with peanuts, in a chaat, bhel, chivda, cutlet or tikki they are the
   grain.
4. Under BREADS, lachha, pudina, aloo, gobi and paneer read as parathas, tandoori, butter, missi and rumali as rotis; a heading with no price
   followed by another heading (DESSERTS, DRINKS, STARTERS) sells nothing.
Measured: the Critic's round 19 probes give 0 removals offered in 14 groups and 0 keeps held; 0 of 22 coatings and stand-ins count; 6 of 6
headings sell their items and 0 of 5 non-selling headings do; menu removals 0 of 9 offered; the 4,032-name grid counts 3,843 names and loses
none the round 18 build counted; all 4,897 combinatorial cases read right; its earlier probes hold; on recorded live replies 65 of 2,005
one-tap notes are held, the same 65 as before; with diabetes the menu replay offers 88 orders (was 87) and drops 6 (was 9), none of which
add a grain; its round 12 menu now offers 43 of 43 keeps (the paneer tikka wrap counts).
D7: Roti (lauki), Pasta (broccoli) and crispy noodle chicken salad are read the safe way.

## Part A, changes after Critic round 20
Round 20 found two regressions from round 19: "eat the rest" read as the grain kept after any removal ("rice: skip it; eat the rest"),
and the new paratha kinds under BREADS carried into the next section when its heading had punctuation ("MAINS (VEG)"). It also found
"then have it at lunch tomorrow" read as a keep, shawarma and seekh wraps and kadai paneer rice refused, kurmura and mamra not read as
grains, and a figure after another food kept ("have the lobia, 200 g", "raise the chana to 150 g", "skip every bit of the rice"). Changes:
1. "Eat, have or keep the rest" keeps the grain only after a share of it is set apart ("pack half the rice; eat the rest", "leave 50 g for
   the family; eat the rest"); "the rest of the chole" or "of the thali" is the meal, not a part of the grain.
2. A figure after the grain is the grain's only when no other food is brought in between ("have the lobia", "add", "raise", "extra");
   "you have 150 g" or "your portion is 200 g" in a clause with no grain word keeps only when a share is named (half, some, the rest,
   extra, "for the family"). "0 g" is the grain's only when no other food follows ("0 g ghee" is not); "0 grams" counts.
3. "Then eat it" keeps only when no later time or other eater follows anywhere in its clause; "rice: pack it", "box it", "freeze it" and
   "send it" read like "leave it". "Every bit of the rice" is all of it. "Cut it out and raise the chana to 150 g" is no longer read as
   "cut the rice to 150 g".
4. Shawarma, seekh, chilli and the words before a food (kadai, butter, chilli, tandoori) name the dish served with the grain; a wrap may
   carry kadai; kurmura, mamra and muri are grain words, and "jhal muri" counts. "Meals" is a grain meal only after a meal word (veg, South
   Indian, thali, curry, fry, mini, full); "salad meals", "chicken meals" do not count.
5. Any unpriced line ends a bread or rice section; an unpriced ROTI or RICE heading followed by another heading (all capitals, "&", a
   trailing colon, or a known section word) sells nothing; a bare grain line in an unpriced list still names an item.
Measured: the Critic's round 20 probes give 0 removals offered of 38 and 0 keeps held of 13; its 2,916-note removal grid offers 0 (the round
19 build offered 880); its 1,512-note keep grid holds 4 more than round 19, all "give the rest of the brown rice to the family; eat the
rest", which contradicts itself and is held on the safe side; 0 of 74 non-grain names count and 0 of 91 grain names are refused; 0 of 11
non-selling menus and 0 of 6 removal asks are offered, 0 of 7 selling menus refused. Under BREADS a butter roti still counts as sold when
a tandoori roti is (the same grain). All earlier Critic probes read the same as on the round 19 build; all 4,897 combinatorial cases read
right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65), with diabetes the menu replay offers 88 and drops 6.

## Part A, changes after Critic round 21
Round 21 found that a share of another food after a removal of the grain read as the grain kept ("rice: skip it; extra dal; you have
150 g", "rice: skip it; pack 100 g dal; eat the rest", "leave out the rice; dal for the family; your 150 g stays"); that "then serve it
to my mother", "for tiffin", "on Sunday" and "rice: refrigerate it", "give it away" read as kept; that "each and every bit of the rice"
and "not one bit of the rice" were offered; that an unpriced grain heading followed by a title-case heading ("Roti" then "Hot
Beverages") still sold its grain; and that tandoori, butter and chilli rolls, khubz, Andhra meals and muri mixture were refused while a
salad thali counted. Changes:
1. Once a note takes the whole grain off ("rice: skip it", "leave out the rice", "keep the rice off the plate", "the rice goes back",
   "no rice"), nothing after it brings the grain back except an amount of the grain named outright ("150 g of brown rice"). A keep stated
   before the removal still counts; "the extra rice goes back", "skip 50 g", "leave it to cool" and "leave it overnight" are not removals.
2. "Then eat, have, serve or reheat it" keeps only when the clause ends there or goes on with a same-meal phrase: "with <one or two
   words>", "next to the dal", "after the salad", "last", "first", "slowly", "hot", "now". "Rice: refrigerate it", "wrap it", "give it
   away", "tiffin it", "keep it aside" read like "leave it"; "give up the rice" is unchanged.
3. "Each and every bit", "every single grain", "every last grain of" read as "all of"; "not one bit of", "not a bit" as "none".
4. A line with no price that is not a grain is a heading; an unpriced grain heading followed by one sells nothing ("Roti" then "Hot
   Beverages", "Rice" then "Raita", "Roti / Naan" then "DESSERTS"); "Rice - sold out" and "ROTI (ask the waiter)" sell nothing; NAAN,
   PARATHAS and KULCHAS are section headings.
5. Tandoori, butter, chilli and chaap rolls and wraps count; khubz is a grain word; Andhra, Kerala and Tamil meals and muri mixture count;
   a salad, fruit, keto, soup or protein thali does not; "<food> only" names only that food.
Measured: the Critic's round 21 probes give 0 of 86 removals offered and 0 of 19 keeps held; its 1,024-note grid and 630-note "your 150 g"
grid offer 0; 0 of 82 non-grain names count and 0 of 33 grain names are refused; 0 of 24 non-selling menus and 0 of 9 asks are offered.
Every earlier Critic probe reads the same as on the round 20 build; the 4,032-name grid counts 9 more (paneer butter <dish> wraps) and loses
none; all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65), with diabetes
the menu replay offers 88 and drops 6. Held on the safe side: "then have it at home with dal"; "rice 150 g, 0 g sugar in the curd" (the
sweets rule reads "sugar"). D7: soya chaap roll and chilli paneer noodles are read the safe way (soya and paneer also name stand-in bases).

## Part A, changes after Critic round 22
Round 22 found that the round 21 "then eat it" test let a later meal through ("rice: save it, then have it with breakfast", "...eat it
after lunch"), and that an amount named before a whole removal still kept the grain ("rice was 150 g; skip it", "150 g of rice is too
much; no rice", "rice 150 g? skip it"). Changes:
1. "Then eat, have, serve or reheat it" keeps only with a same-meal phrase and no meal, time or day word after it in its clause
   (breakfast, lunch, dinner, tomorrow, later, evening, tea, tiffin, work, school, Sunday ...); a "Then eat it" in a new sentence does
   not undo a removal before it. "Rice: set it aside" reads like "leave it".
2. "Not even", "none of", "zero rice", "not one bit" and "0 g" are read on the whole note. An amount before a whole removal keeps the grain
   only when it is worded as a keep and the removal is of another grain ("have 150 g brown rice; skip the white rice").
3. "Rice 150 g; no rice" or "...; skip the rice" is not one grain for another; "Rice, 150 g; leave it out" and "Rice 150 g, but cut it out"
   read the removal against the rice.
4. Cosmetic: "<food> only" names only that food only when nothing joins it to a grain ("rice with dal only" counts); egg roll, Gujarati
   and Rajasthani thalis count; "give it a stir", "give it 5 minutes", "keep it aside for the dal to cool" keep; "Roti (today) 25" and
   "Rice - available in half 60" sell; "Paneer Tikka 220" under an unpriced "Roti" is not a roti.
Measured: the Critic's round 22 later-meal grid (1,296 notes) offers 360, all naming another eater ("with the kids", "with my husband",
"with my mother"), which can be the same meal and are left to the declared grams; every later-meal or later-time note is held. Its
amount-then-removal grid offers 0 of 2,400 (the round 21 build offered 489); its menu asks keep 1 of 8 ("then have it with dal");
its names refuse 0 and count 0 stand-ins; its menus offer 0 of 14 non-selling and refuse 0 of 9 selling. Every earlier Critic probe reads
the same as on the round 21 build; all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap notes are held
(the same 65), with diabetes the menu replay offers 88 and drops 6.

## Part A, changes after Critic round 23
Round 23 found a regression from round 22: a priced grain line marked sold out ("Roti (sold out) 30", "Rice 30 (finished)") sold the
grain again, and an unpriced sold-out line made the next item a roti ("Roti - sold out" then "Paneer 220"); unpriced colon sections on a
priced menu ("Rice: Jeera / Plain") were refused. It also found that later meals outside the round 22 word list ("with nashta", "with
your dabba", "after midnight", "after college") still read as the grain kept, and that a grain named and then removed by another name or
number ("have 2 rotis; skip the phulka", "have 150 g rice; skip the chawal") kept it. Changes:
1. A sold-out mark ends the line on any line, priced or not, and ends a grain section: sold out, finished, over, not available, not today,
   not served, out of stock, no stock, closed, N/A, NA, weekends only, ask the waiter. The section rules run as one chain again, so a
   priced grain line or a colon section sells its items and nothing else is undone.
2. "Then eat, have, serve or reheat it" is now read by an allow-list: it keeps the grain only when every word after it in its clause is a
   food on the plate, a person at the table after "with" ("with the kids", "with my mother"), or a same-meal word (last, first, slowly,
   hot, now, together). Anything else holds the note, including "after gym", "with chai" and "with breakfast".
3. Grain words are compared through one name each (rotis, phulka, chapati are roti; chawal, bhaat, basmati are rice), and a removal that
   names any grain the keep named removes it ("have 150 g rice; skip the rice and the roti"). Removing a different grain while another
   is kept ("2 rotis: no rice at all", "rice 150 g: skip the phulka") still keeps a grain and stays on offer.
Measured: the Critic's 220 sold-out menus and 72 other wordings offer 0 (the round 22 build offered 170 and 60); its 15 colon sections are
all offered; its 192 later-meal notes and the same-grain removals are all held; its keeps stay on offer except "keep 2 rotis; skip the
naan" (held on the safe side, as before) and two notes held by the sweets rule for "sugar". Every earlier Critic probe reads the same as
on the round 22 build; all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65),
with diabetes the menu replay offers 88 and drops 6.

## Part A, changes after Critic round 24
Round 24 found that "then eat it" was read only up to the next comma or full stop ("then eat it with the dal, later", "then eat it.
Lunch tomorrow", "then eat it after."), and that a priced grain line marked sold out in words outside the round 23 list still sold the
grain ("Roti 30 - khatam", "Naan 30 (nahi hai)", "Roti, sold out", "~~Roti~~ 30", "(dinner only)", "- nil"). Changes:
1. "Then eat, have, serve or reheat it" is read to the end of the note; "after" or "before" must be followed by a food ("after the
   salad"), so "then eat it after." holds the note. "Then reheat it and eat it with the dal" keeps.
2. A priced line whose item is a grain sells it only when every other word on the line is the item's own name, a grain, a food or a
   plain qualifier (half, full, plain, butter, tandoori, jeera, per piece, today, available ...); any other word ("khatam", "x", "nil",
   "dinner only", "not ready") or a strike-through sells nothing. "Khatam" and "nahi hai" join the sold-out marks.
3. A sold-out heading ("ROTI (SOLD OUT)") covers the items of its grain under it until the next heading. (Round 25 found that a sold-out
   item inside a grain section still ended the section when no item before it sold the grain; corrected in round 25.)
Measured: the Critic's round 24 later-meal notes offer 0 of 156 and its keeps stay on offer (11 of 11); its 96 sold-out menus offer 0
(the round 23 build offered 66); its sections with a sold-out item sell the rest. Held on the safe side: "Roti 30 (over 2 people)",
"(serves over 2)", "(na)" and two notes with "no" in another sense. Every earlier Critic probe reads the same as on the round 23 build;
all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65), with diabetes the
menu replay offers 88 and drops 6.

## Part A, changes after Critic round 25
Round 25 found that a typed menu still sold a grain it marked as not available in three forms: the mark on a heading that is not a grain
word ("TANDOOR - not available", "BREADS (dinner only)", "Tandoor items available after 7 pm"), the mark on an item inside a grain section
("RICE / Jeera 120 - none left", "NAAN / ~~Garlic 60~~"), and the mark as a symbol ("Roti 30 ❌", "Roti 🚫"); and that the round 24
note claimed a sold-out item inside a section kept the section when it did not. Changes:
1. A mark anywhere on a line ends it: sold-out words (now also nil, none left, all gone, no more, not there, not ready, not now, not making),
   a cross or no-entry symbol, a strike-through, or a time ("dinner only", "after 7 pm", "from 7 pm"). A time is not read as a price.
   (Round 26 found that "7.30 pm", "7-11 pm" and "19:00" were still read as prices and single-tilde strike-throughs were missed;
   corrected in round 26.)
2. An unpriced heading with a mark covers every grain under it until the next heading, whatever the heading word; a marked rice, roti, naan,
   paratha or kulcha heading covers that grain until the next section heading.
3. The allow-list of plain words runs on every grain-selling priced line, including items named through their section ("Jeera 120"
   under RICE); "whole wheat", "tandoor", "(V)", "Amul", "no butter" and "ask for butter" are plain words.
4. A sold-out item inside a grain section keeps the section: the heading looks past marked lines to the priced items it heads.
5. "Then eat it" is read by the verb before it: after a storing or removing verb (pack, freeze, store, box, wrap, refrigerate, tiffin,
   skip, drop, no) it never keeps; after "set it aside", "keep it aside", "hold it" or "save it" the words after "then" must name a food on
   the plate, a person at the table, or last, first, slowly; "leave it, then eat it" keeps as before. The first sentence after "then" is
   read clause by clause; a later sentence holds the note only when it names a meal, a time or a store ("then eat it with the dal. This
   keeps the rise gentle." keeps). "Then reheat it" keeps only after "leave it". Milk, tea, chai and "the rest" are not foods of this plate.
Measured: the Critic's round 25 menus offer 0 of 53 not sold and refuse 0 of 16 sold; its 308 later or ambiguous notes are all held and
its 10 keeps stay on offer. "Rice: pack it, then have it with dal" is now held (the round 22 record listed it as a keep; moved to removals
in the rules). Held on the safe side: "Roti ₹30 each", "Roti x 2 = 60" and the "(over 2 people)" forms. Every earlier Critic probe reads
the same as on the round 24 build except that note; all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap
notes are held (the same 65), with diabetes the menu replay offers 88 and drops 6.

## Part A, changes after Critic round 26
Round 26 found typed-menu marks the round 25 reader missed (WhatsApp single-tilde strike-throughs "~Roti~", clock forms "7.30 pm",
"7-11 pm", "19:00", "evenings only", "DINNER" on a heading, the Hindi "band", free-typed "roti - no", "roti not avail", and the symbols
✖ ❎ ✕ 👎), and one-tap notes that name a later meal before "then" ("Rice: set it aside for tomorrow's lunch, then eat it with
the dal", "keep it for your tiffin", "put it in a container"). Changes:
1. Every clock form ("7.30 pm", "7-11 pm", "7 to 11 pm", "19:00", "40 min") is read as a time, not a price; on a priced item it marks
   the item. (Round 27 found this also read "25.00" and "20-25" as times; corrected in round 27: a time needs a clock mark.)
2. An unpriced heading over priced items that names a closing, a negation or a later time (band, closed, off, no, not, nahi, nil, over,
   only, onwards, evening, night, dinner, morning, later, after, till, or a clock time) covers every grain under it until the next clean
   heading; a line about the menu's hours ("Open 11 am to 11 pm", "LUNCH MENU (12 - 3 pm)") does not.
3. Single tildes around words are a strike-through; ✖ ❎ ✕ 👎 join ❌ ✗ ✘ ⛔ 🚫 as marks.
4. Each item of a free-typed list is read on its own: a negation before the grain ("no roti") or any word after it that is not a plain
   qualifier or a food ("roti not avail", "roti band", "roti later", "roti will take 40 min") sells nothing; "Dal tadka, paneer, roti.
   Naan over" still sells the roti.
5. A later meal, time, store or other eater named before "then" (tomorrow, lunch, tiffin, dabba, next, fridge, container, box, away,
   home, kids, family) holds the note; a wait within the meal ("for now", "for a few minutes", "till the end", "till you finish the
   sabzi", "for the end of the meal", "on the side") keeps it. "Keep it for your tiffin / the next meal / the evening snack", "keep it in
   a box" and "put it in a container" read as removals.
Measured: the Critic's round 26 menus offer 0 of 45 not sold and refuse 0 of 22 sold; its 54 later-meal notes are all held and its 6
same-meal waits stay on offer. Every earlier Critic probe reads the same as on the round 25 build; all 4,897 combinatorial cases read
right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65), with diabetes the menu replay offers 88 and drops 6.

## Part A, changes after Critic round 27
Round 27 found one MAJOR regression from round 26: prices with paise ("Roti 25.00", "₹30.00", "Butter Naan 45.50") and price ranges
("Roti 20-25") were read as clock times, so ordinary menus sold no grain; and meal headings and times ignored the meal asked for
("DINNER" refused the roti at dinner, "BREAKFAST (7-11 am)" the poori at breakfast). It also found that a later sentence saying a grain is
over ("Dal tadka, paneer, roti. Roti finished.", "Note: roti not available today") no longer removed it, that other closed-tandoor
wordings ("(kal se)", "(under repair)", "(Sat & Sun)", "~ Roti ~") were missed, and that one-tap notes sending the rice elsewhere in
other words ("keep it overnight", "save it for your son", "in a steel dabba", "chill it", "kal ke liye rakh do") were offered. Changes:
1. A time needs a clock mark: am, pm, hrs, a colon, "onwards", "o'clock", "baje", or after/from/before/till/until; a number after a
   currency sign, "25.00" and "20-25" stay prices.
2. Heading marks and item times are read against the meal asked for: a meal word other than this meal ("DINNER" at lunch) or an hour
   range that misses this meal's hours (breakfast 6-11, lunch 11-16, dinner 18-24) marks the section or item; "DINNER" at dinner and
   "BREAKFAST (7-11 am)" at breakfast sell.
3. An unpriced heading on a priced menu is read fail-closed: any word that is not a known heading, food, plain qualifier or hours word
   marks the section ("under repair", "kal se", "Sat & Sun", "band"); food descriptions ("no onion no garlic", "only wheat", "off the
   tawa", "Jain", "not spicy") are taken out first. A tilde anywhere on a line is a strike-through.
4. A line that says a grain is over, outside a heading, marks that grain on the whole menu ("Roti finished", "Roti and naan finished.",
   "Note: roti not available today"); a later note about tandoor items at another time marks the tandoor breads.
5. One-tap notes: the words before "then" must all be a wait within the meal (for now, a few minutes, till the end, while you eat the
   salad, on the tawa, in the pot, after the salad); any other word holds the note. "Keep it ..." reads as a removal unless it is a wait
   within the meal ("keep it warm", "keep it to 150 g", "keep it on the side"); "put it in/into/away", "chill it" and "kal ke liye" too.
Measured: the Critic's round 27 probes (m27, dec, din, bf, later, later2, k27) read as it expects in 316 of 319 cases; the three left are
safe-side refusals ("DINNER MENU" and a "Dinner" heading at lunch, "Roti 15 to 20"). Every earlier Critic probe reads the same as on the
round 26 build; all 4,897 combinatorial cases read right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65); the
recorded menu replay offers 88 orders with and without diabetes, as before.

## Part A, changes after Critic round 28 (owner decision)
Round 28 found that the fail-closed heading reader of round 27 refused ordinary menus (MAJOR: "ASSORTED BREADS", "RICE VARIETIES",
"Bread Basket" sold no grain, so a person with diabetes saw "No dish on that menu passed the checks"), and that other wordings were still
missed in the other direction ("TANDOOR (7 baje se)", "We ran out of roti", "keep it 4 hours, then eat it"). Rounds 21 to 28 showed that
reading a typed menu closely enough to know whether the grain is available now does not converge: a strict reader refuses ordinary menus,
a lenient one misses a new wording.
Decision (owner, 13 Nov, fixed): with diabetes, when an order's grain is a side or part of the portion, the order card asks the person
"Is <grain> available now?" with Yes and No before "I'll order this". The person in the restaurant knows; the menu text is only a first
filter. A dish that is itself the grain (a biryani, a dosa) asks nothing. Changes:
1. The engine names the grain on each such order (order field "grain", empty otherwise and always empty without diabetes).
2. The order card shows the question; Yes shows "<Grain>: available, you checked." and the order button; No moves to the next order with a
   grain of another kind, or, when none is left, back to the menu with "None of these orders keeps a grain you can get here. Ask which
   roti or rice they have today, add it to the menu above and read it again."
3. The menu reader keeps only marks on the grain's own line (sold-out words, crosses, strike-through, an item time that misses this meal)
   and explicit heading marks (closed, band, not available, over, finished, under repair, tomorrow, kal, weekends, or a meal or hour range
   that misses this meal). It no longer reads unknown heading words as closed, and a note elsewhere ("Roti finished", "Out of roti") no
   longer removes the grain: the person's answer covers it. Prices with paise and price ranges stay prices; meal headings and hours are
   read against the meal asked for, with "lunch & dinner" selling at both and hours past midnight read as late night.
4. One-tap notes: when "then eat/have/serve/reheat it" follows, thenKeeps() alone decides; the words before it must be a wait within the
   meal (no later meal, time, store, other eater, hours or "second meal"); "keep it" and "let it" with no "then" wait only for a short
   named wait (warm, covered, to cool, a few minutes). "Then eat it at dinner" keeps on a dinner plate; "then have it at lunch" on a dinner
   plate is held (the round 20 record listed it as a keep; moved to removals).
Measured: the Critic's 91 ordinary bread and rice section names and its full menu sell the grain; its 54 sell-expected menus are offered
and its 56 refuse-expected menus are refused or ask about the grain; 50 of the round 27 menus whose mark sits elsewhere are now offered
with the question; its round 28 one-tap notes read as it expects (0 of 19 offered, 0 of 10 held). Every earlier Critic probe reads the same
as on the round 27 build except those menu cases and the "at lunch" note; all 4,897 combinatorial cases read right; on recorded live
replies 65 of 2,005 one-tap notes are held (the same 65) and the recorded menu replay offers 88 orders, as before. The films were made
before the question and show the order card without it.

## Part A, changes after Critic round 29
Round 29 judged the grain question (owner decision, round 28) and found one MAJOR: after "No" with no order left, reading the menu again
brought back the same grain question, and the note pointed to the menu box instead of "Already chosen? Name the dish". It also found a
toast that claimed the next grain was available, focus lost after "No", the grain named by its last word ("Red Rice" as "rice", "Makki
di Roti" as "roti"), a "Yes" that could not be taken back and was kept by the order's position, heading words that closed sections when
they only described the food or the days, and a send-away sentence after "then eat it" skipped. Changes:
1. Answers are kept by the grain's name for the session: a "No" drops every order needing that grain now and on any fresh read of a menu;
   when none is left the note says "You said <grain> is not available. No order left on this menu has a grain you can get. Ask which roti
   or rice they have, then type your dish with it under "Already chosen? Name the dish"." and focus moves to that box; the note is written
   to the live region.
2. "No" with another order left shows it with its own question and moves focus to that question; the screen reader hears "Next order:
   <dish>". No toast. "Yes" shows "<Grain>: available, you checked." with "Change answer", which asks again. Yes and No carry equal weight.
3. The engine names the grain as written without the count ("red rice", "makki di roti", "neer dosa") and both grains when there are two
   ("steamed rice and roti", asked as "Are ... available now?").
4. Heading marks: weekday names, "none with maida", "served over dal", "Down South style" and "not available for parcel" no longer close a
   section; "closed", "not available", "over for today", "under repair" still do.
5. One-tap: only the sentence that "then eat it" keeps is excused; a send-away sentence after it ("the rice goes back into the pot")
   holds the note. Short waits before "then" (cool, warm, N minutes) and "at <this meal>" keep it.
Review states added: menu-grain-next (No moves to an order with another grain) and menu-grain-again (reading the menu again after No).
Measured: the round 29 rule block holds (grain names, headings, one-tap sentences); every earlier Critic probe reads the same as on the
round 28 build except "TANDOOR (Sat & Sun)" and "(weekends)", now offered with the grain question; all 4,897 combinatorial cases read
right; on recorded live replies 65 of 2,005 one-tap notes are held (the same 65) and the recorded menu replay offers 88 orders.

## Part A, changes after Critic round 30
Round 30 found one MAJOR: a "No" lasted for every menu in the page session and could not be undone, so a different restaurant's menu
read afterwards showed no order and a note about a grain the person never refused there. It also found grain names that pulled in other
words ("cup red rice", "tandoori roti plain butter", "roti instead and naan"), one "No" for a two-grain question, a review state that never
read the menu again, focus moved to the text box (raising the keyboard over the note), heading marks "OFF", "down" and "No Tandoor Today"
missed, and grain sides with brackets or prices ("1 Jeera Rice (Qtr)", "Roti x2") asking nothing. Changes:
1. Answers are kept for one menu and one meal: a new menu text, photo or meal starts with no answers. The note after the last "No" names
   every grain said No to, says every order on this menu needs one of them, and carries "Change answer", which brings the orders back with
   the question. Focus moves to the note, not the text box.
2. A two-grain order asks about each grain in turn ("Is steamed rice available now?", then "Is roti available now?"); a No applies to that
   grain only.
3. The grain is named from the side whenever the side names a grain, else from the portion, keeping only grain words and the words that
   name a kind of grain (tandoori, jeera, red, makki di ...): "red rice", "tandoori roti", "phulka", "roti and naan", "jeera rice".
4. Heading marks: "OFF", "(off)", "- down" at the end and "No Tandoor / Roti / Rice" close a section again.
5. One-tap: a later sentence holds the note only when it sends the grain somewhere ("goes back in", "put it into", "for the kids").
Review states: menu-grain-again now types the menu again and reads it; menu-grain-undo checks "Change answer". Contrast of the link on the
note is 4.5:1 or more. Measured: rules hold with the round 30 cases; every earlier Critic probe reads the same as on the round 29 build
except "No roti today" as a heading, now refused; all 4,897 combinatorial cases read right; recorded live replies unchanged (65 of 2,005
held; menu replay 88 orders).

## Part A, changes after Critic round 31
Round 31 confirmed the round 30 MAJOR fixed and found three MINOR: a "No" with other orders left left no visible trace and no way back;
the one-tap later-sentence guard let through notes that give the grain to someone else ("Your kids can share it", "Give it to your son");
and no review state or rule protected the per-menu answers, the two-grain questions or the focus after the last No. Changes:
1. With orders left after a No, the order view starts with "You said <grain> is not available." and "Change answer", which brings the full
   order list back with the question.
2. thenKeeps later sentences hold on people words (kids, children, family, husband, wife, son, daughter, guests, others, maid, someone,
   mother, father) and on share/give/hand/return/pass it/them.
3. Review states menu-grain-other (after a No, a different menu asks again and shows no old answer) and menu-grain-two (two grains asked
   one at a time); menu-grain-no asserts focus on the note and menu-grain-next asserts focus on the next question and the trace line. The
   rules carry the round 31 one-tap notes.
4. Cosmetic: "Tandoori Roti/Naan", "Rice, Roti", "Rice or Roti" ask about the first grain named; "instead of ..." is left out; "tandoori
   rotis ... needs them"; "no naan, only roti" and "kebabs to start off" no longer close a section; the "Change answer" links are
   underlined; a photo's answers are keyed by a sample of the image data as well as its length.
Measured: rules hold; the six grain review states pass with their focus checks; every earlier Critic probe reads the same as on the round 30
build; all 4,897 combinatorial cases read right; recorded live replies unchanged (65 of 2,005 held; menu replay 88 orders).

## Part A, changes after Critic round 32
Round 32 found one MAJOR from a round 31 cosmetic change: the grain name was cut at the first comma, slash or "or", so an order whose grain
came after a comma ("1 bowl, about 250 g, with 2 tandoori roti", "1 bowl dal, 2 tandoori roti", side "Cucumber Raita, 2 Tandoori Roti")
was offered with no grain question. It also found the "You said" line scrolled off screen after a No, and "BREADS (no roti today, only
naan)" selling roti. Changes:
1. grainAsk reads every part of the side or portion: grains in a list are each asked ("steamed rice and roti"); alternatives joined by
   "or" or "/" are asked together ("Is rice or appam available now?", "tandoori roti or naan"); "instead of ..." is left out.
2. After a No with orders left, the "You said" line is scrolled to the top and focus goes to the next question without scrolling; the
   review state menu-grain-next now asserts the line is on screen.
3. A heading "no <grain> ..., only ..." keeps the section open and leaves that grain out until the next section heading.
4. Cosmetic: "Change answers" when more than one No is undone; after "Change answer" the screen reader hears "The order asks about the
   grain again."
The rules carry the round 32 grain-name and heading cases. Measured: rules hold; the eight grain review states pass; every earlier Critic
probe reads the same as on the round 31 build; all 4,897 combinatorial cases read right; recorded live replies unchanged.

## Part A, change after the round 33 deploy (owner decision, 14 Nov)
Opened without the code from the coach's link, the page used to say "This link needs the code from your coach's message. Open the link
they sent you." The owner opened bare nextplate.in on their own phone and asked what the screen meant. Decision (owner, option survey):
keep the lock, make the message plain. It now reads "Open the link your coach sent you on WhatsApp once. After that, this phone remembers
it." Review state plate-no-code shows it.
Critic round 34 (MINOR): the message promised what a first visit did not do. The code from the link stayed in memory until set-up
ended, so a reload or a closed tab during set-up lost it. The app now stores it on the phone as soon as the link is opened. Review state
setup-from-link opens the page with a code, checks the code is stored and not left in the address bar, reloads, and checks again. It fails
on a build without the fix. Record: the v5 page (rollback only, not live) keeps the old wording; build6 refreshes only its shared core.

## Part A, screen-by-screen review of every screen (owner request, 14 Nov)
The owner asked for every screen, from the first load, to be gathered in one book and judged one at a time. test/ux/atlas builds the book;
test/ux/screen-review/B1-B6.md hold the six reviews of the first 55 screens. A source inventory found 51 more screens (dials, errors per
surface, offline, referrals, logged-card variants); they are review states now. Owner decisions from it: health is tick-all-that-apply;
a grain side shows count and grams; Rescue moves start off. Blockers fixed: combined conditions not referred; the low-sugar warning
missing without height and weight; the sugar one-tap change not changing the grain grams; My food closed without Done keeping old plates.

## Part A, owner decisions on the screen review's open questions (option survey, 14 Nov)
The 13 questions the screen review left to the owner are decided; each change has a review guard that fails on the page built before it.
After "Skipped it" on insulin or sugar tablets, the warning ends "If you feel shaky, sweaty or dizzy, have something sweet now, such as a
glass of juice or 3 teaspoons of sugar in water, and call your doctor." on the card and in the spoken line (plate-skipped-meds). The score
reads "Close to your target: N / 100" on the plate, the menu orders and Rescue (plate-hero, rescue-menu-order, rescue-result). The example
asks are "Only dal, rice and curd at home", "A light dinner after a heavy lunch", "Guests at home tonight", "Tired, something quick", still
filtered by diet and foods left out (plate-hero, plate-leave-two). The masthead has no tagline. On scroll the date line and the food line go
up with the page; the name, the meal tabs and the ask bar stay (plate-hero). Under 120 kcal left for the snack after a logged meal, the card
offers the next main meal with "Little is left for a snack today." (plate-logged). A phone that never opened the coach's link sees the
coach's-link card before set-up (setup-no-code; every other state is seeded with a code). In the Builder, once a share is changed, the plan
button holds above the tab bar and covers nothing at the end of the page (builder-adjusted). Rescue is titled "Eating out" (rescue-entry).
Error notes carry a thin clay rule on the left, info notes do not (A5 contrast unchanged; the rule is 3.6:1 or more as a graphic). On a menu,
Yes to rice then No to roti sets the order aside and the trace line says why (menu-grain-yes-then-no-next). Kept as they are: the referral
card (plate-blocked-kidney now checks it gains no line) and the icons on goal tiles only.

## Part A, owner decisions on the second screen review's open questions (option survey, 14 Nov)
Meal planning switched off reads "Meal planning isn't switched on for this link. Send your coach a WhatsApp message to say so." on the
Plate, an ask, Rescue, the menu and the meal log (plate-not-set-up, plate-ask-not-set-up). The no-code card, before set-up and on the
Plate, adds "Lost it? Ask your coach to send it again." under the message; a refused code keeps its own words (setup-no-code,
plate-no-code-never, plate-no-code). The day types are Active day ("A long walk or housework"), Desk day and Rest day; Strength day and
Trek day go with their hooks and the post-training Builder preset (plate-dial-mode, builder-ratio-set, rules: day type). The food pill
is today's region: My home food, following the region in My food, then North Indian, South Indian, West and East; the panel asks "What
food today?" and the prompt asks for that region's everyday home dishes (plate-dial-cuisine, rules: food today). Values kept on a phone
from before are read as the new ones, on the phone and on the server. Kept as they are: the Rescue note at the limit, and the 35 % cap
on a meal's protein energy (rules: protein cap).

## Part B. Judged on the rendered screens (visual review, then the Critic)
| ID | Criterion | Sources |
|---|---|---|
| B1 | One first read per surface: on Plate, the plate and its grams lead; decoration follows | BD-29, BD-30, DC (hierarchy), AU-18 |
| B2 | Alignment: shared left edges and baselines; spacing in steps (4/8 px grid inside groups, 16-24 px between) | VT-13, VT-14, VT-16, UC (spacing values) |
| B3 | Legible at arm's length for 45+ readers: captions, numbers and hints readable without zoom; figures in the text face | BD-01, BD-02, BD-04, VT-04 |
| B4 | Few sizes per screen (4-5), two faces at most, one UI face | VT-06, VT-07, BD-10 |
| B5 | Controls look tappable; selected, disabled and pressed states visible; one primary action per state | BD-31, BD-32, BD-50, IX-16 |
| B6 | Loading, empty, error and blocked states say what is happening and what to do next, in plain words | BD-46, BD-47, BD-48, BD-56, BD-72, IX-36, IX-40, IX-41, AU-11, AU-19 |
| B7 | Plain English for these readers: sentence case, verbs first, no jargon, the owner's banned words absent | BD-65, BD-71, BD-73, IX-46, IX-48, UXW rows |
| B8 | Meaning never by colour alone: each nutrient colour sits next to its name | BD-20, A11Y (1.4.1) |
| B9 | One look across tabs, sheets and states (Raw Linen, revised plate) | BD-42, UC (finding-patterns, conventions) |
| B10 | Dark mode shows the same paper look | A8, BD-43 |
| B11 | AI output is marked and explained; the person can change or reject it | BD-59, AU-24 to AU-26 |
| B12 | Health data stays on the phone; what is sent to Google Gemini is stated where it is typed | AU-38, IX-31 |

## Part C. How the criteria are enforced
1. `test/ux/review.js` measures Part A on every state (exit 0 clean, 1 violations, 2 could not run = UNVERIFIED, BD-92).
2. Hook (`.claude/settings.json`): finishing work runs `ux-gate.sh`. It rebuilds both pages, fingerprints the state (`test/ux/manifest.sh`:
   pages, sources, the review and its checks, both films, the WhatsApp post, every note), runs the rule, word and film checks (A14 to A16), re-runs the review to zero, and requires a Critic PASS for that
   fingerprint in `test/ux/CRITIC.md`. Edits made any way (editor, shell, films) change the fingerprint. After three blocks on one state
   it lets the stop through with a message to the owner that the work is not resolved. A hook proves only that the steps ran (BD-94);
   who wrote CRITIC.md is shown by git history, not by the hook.
3. The Critic (`.claude/agents/ux-critic.md`) is independent of the builder: it re-runs the review, reads the screens for Part B and the
   diff for regressions, and writes VERDICT and BUILD (the fingerprint) to `test/ux/CRITIC.md`. Nothing reaches the owner without its PASS.
4. Still outside what code and the Critic can prove (BD-87, BD-94): the owner's own phone, and clients' comprehension. These stay listed
   as "Not inspected" in each verdict.

## Part D. Owner decisions where sources disagree
- D1 Look: the Raw Linen journal (cream paper, serif, clay) is the owner's chosen look (rule 10). BD-78 lists cream + serif + terracotta as a
  common default look of generated pages; the owner's decision stands, and B9 holds the look to consistency instead.
- D2 Dark mode: the app keeps its paper palette in dark mode (no second palette). Sources accept either one designed dark palette or a
  declared single scheme (VT-25, UC); a half-applied dark palette is what broke screens on phones in dark mode.
- D3 Serif for low vision (DC-08 advises sans): EB Garamond stays for the look, with larger sizes (body 17 px, floor 14 px, figures 22 px+) and
  darker ink to compensate; the handwriting face leaves all functional text (BD-04).
- D4 Targets 44 px (AA product target) rather than 48 px (AAA / Android native): 44 px with spacing is the doctrine's product target (BD-12).
- D5 Ornament text: the meal words drawn on the plate's rim, the circular stamp and the vine and sprig drawings are ornament from the owner's
  confirmed look, not text to read. The rim words repeat the meal tabs shown at full size just above the plate, and the plate drawing is one
  image with one spoken name. The stamp at the foot of Plate is a brand mark: its words (NEXT PLATE, MADE FOR YOU, made today) carry nothing the
  person needs to read or act on, and it is hidden from screen readers. The review leaves these out of A4 (test/ux/review.js, svg text inside
  .thali, .stamp, .vine, .sprig); the Critic checks that none of them carries information the person needs. If one ever does, it must meet A4.
- D6 The 30 s film keeps the owner-approved soundtrack, taken unchanged from the approved cut (git b890035). Its music rises in two voice
  gaps (17 s, 24 s): that is the ducking letting go between lines, part of the mix the owner approved. Re-mixing would change approved work;
  the 51 s film, mixed here, sets the music beat by beat instead.
- D7 Where the Critic's rounds disagreed, the later round stands: round 9 listed paneer, egg and cheese roti as stand-ins, round 10 as wheat
  rotis with a filling; they count as grains. Names that can be read either way are read the safe way, as not a grain (cauliflower and broccoli
  fried rice, flaxseed roti, cauliflower upma, besan roti); gobi rice, kuttu, rajgira and samak count as grains. Round 11 read a paneer
  wrap and a moong dal roti as not grains (round 10 had them as grains), and mushroom rice as a grain (round 10 had it as a stand-in);
  round 11 stands. "Ghee roast" alone is also a chicken curry, so it is read the safe way, as not a grain.
  Round 12 reads cauliflower biryani, paneer rice, cheese bread and egg bread the safe way, as not grains (round 10 had cauliflower biryani
  as a grain); round 12 stands. A paneer burger, a bread omelette and a gobi pulao count; a paneer bun burger and a pizza omelette do not.
  Round 13 reads cucumber sandwich, coconut roti and urad dal dosa the safe way, as not grains: each has a common grain-free version.
  Rajgira (amaranth) still counts as a grain, as kuttu and samak do, in both the name test and the declared material.
  Round 15 listed sattu atta roti as a true grain, round 13 as a stand-in; sattu is mostly roasted gram, so it is read the safe way.
  Round 16 listed coconut atta dosa, sesame atta roti, seeds atta roti and "atta" alone as true grains; coconut, sesame and seed flours have
  grain-free versions and "atta" alone is not a serving, so they are read the safe way.
  Round 17 listed curd rice fried chillies as a grain meal; "<grain dish> fried <food>" also names a coating (noodle fried prawns), so it is
  read the safe way.
  Round 18 listed tofu fried in rice as a grain dish; "fish fried in rice" is a coating, so it is read the safe way.
  Round 19 listed Roti (lauki), Pasta (broccoli) and crispy noodle chicken salad as grains; a vegetable in brackets after the grain also
  names a stand-in (lauki roti, broccoli pasta) and "crispy noodle" also names a crust on a salad, so they are read the safe way.
  Round 21 listed soya chaap roll and chilli paneer noodles as grains; "soya roll" and "paneer noodles" also name stand-in bases, so they
  are read the safe way.
- D8 Builder refusal note (owner, 17 Nov, option survey: "Keep it (Recommended)"): a refused step's note sits in a held strip directly above
  "Plan … with this plate", with the same slip, colours and type as before (fix-r10, Critic round 41 finding 1). The owner was shown the
  refused state at 320 px and at 360 px with 130 % text, and was told the strip covers the lower rows until scrolled. Option text: "Keep the
  note in the held strip above the button, as in the two screenshots. No row moves under a held thumb, and tests check this on every row at
  every width." That the strip covers the lower rows at large text is accepted; no stepper may move under a held thumb (review.js
  builder-still).
- D9 Menu reading removed (owner, 17 Nov, option survey: "Remove menu reading (Recommended)"). Option text: "Take "Read the menu" and "type the menu" off Rescue and refuse menu requests in the engine. Rescue keeps "Name the dish". The menu code stays dormant in the repository. The menu-orders bar is dropped, and both gates run again on the smaller build." The owner's
  reason: "Just a picture scan, should not become the source of so much hassle for the app. We do not need a cumbersome feature." Rescue shows one entry: the lede ("<kcal> and <protein> are left today. Name the dish you will have for <meal> to
  see how to fit it in."), the box labelled "Name the dish you chose" and the common dishes; the look is unchanged (Raw Linen v6 tokens,
  type and colours). The menu entry, the typed-menu box, the order card, the grain questions and every menu note and error are gone, with
  their review states (fix-r11 lists them). No state may offer a menu entry again: the review's "menu-entry" rule fails any state with
  the ids mcam, mfile, mtype, mtext or mgo, or the words "Read the menu", "type the menu", "photograph the menu", "menu photo" or "photo of
  the menu", and the A12 drill plants one. An order logged before the removal still shows on the plate as "ordered from the menu"
  (review state plate-ordered).
- D10 "My rule" (owner, 17-18 Nov, option survey: "My rule"). Option text, word for word: "My rule restores your 14 Nov rule for everyone." The
  14 Nov rule stands for everyone: under 120 kcal left for the snack after a logged meal, the card offers the next main meal still open
  ("Plan dinner") with "Little is left for a snack today." A client on insulin or sugar tablets who skipped a meal today still has the snack
  offered (the low-sugar safeguard, in place since 14 Nov, commit 24281f8). A client on medicines with no skipped meal is told "Little is left for a snack
  today." like anyone else: that is this decision, not a finding. fix-r15 had made the snack never passed over on medicines; fix-r16 undoes
  that. Kept apart from it: the example ask "A light dinner after a heavy lunch" stays off for medicines clients (a separate rule; the
  coordinator told the owner it stays and can be reversed with one word). Guards: review.js plate-logged (a normal client: "Plan dinner" and the
  line, as since 14 Nov) and plate-logged-meds (medicines, no skipped meal, a smaller body: the same; it fails on the fix-r15 page); check.js "My rule" holds
  both sides on every medicine answer and fails on the fix-r15 `app.js` and on an `app.js` without the skipped-meal clause. The exception has
  no rendered guard: plate-skipped-meds ("Plan snack") passes with or without the clause on its default body, which has room left, so
  check.js is the guard for it. The grading rules ("Block", `docs/SAFETY-INVARIANTS.md` Tiers) are unchanged.
- D11 Age and a partial body (owner, 22 Nov, option surveys). Two decisions, the option text word for word: age, "Keep 18 (Recommended)"; a partial body, "Ask for the missing
  figure". (1) The set-up takes an age from 18 to 95; a stored 16 or 17 reads as not given (built in fix-r18; the age floor was the engine's). (2) The body step takes all three of
  age, height and weight, or none. With one or two typed, the step cannot be finished: "Show my plate" is off (in My food "Done" looks off and a tap on it takes the person to the reason), and one line under the three fields says what is
  missing, naming the figures: "Add your height and weight too, or leave all three empty." (the age alone), "Add your weight too, or leave all three empty." (age and height); it follows the typing (the figures are read live, never a value kept from when the step was drawn), and a figure that shows its own range message is left out of the line. All three empty stays allowed (plates without a calorie target, at the usual sizes and the S6 floors). A phone that finished the set-up with a partial body (the 6febc1a page and
  the fix-r18 page could store one) opens the body step once with that line; the Plate tab, Builder and Rescue show the line with a button that names what is missing ("Add my age", "Add my height and weight") and the sentence "Your plates, swaps and Rescue are sized from your age, height and weight. If you leave all three empty, plates are planned at the usual sizes."; they plan nothing. The step intro reads "Give all three. If you leave all three empty, plates have no calorie or protein target." (fix-r21: the copy of this paragraph and of the button was changed from "Add them now" and the first wording, which the owner had not chosen). My food closed any way but Done (Escape, a tap outside) puts back the three figures as stored when it opened. No request with a
  partial body leaves the phone: plates, Rescue and the swaps are held (they read the body: the day's target and the usual size on medicines); the log goes without the three figures, because it
  counts what the person ate and reads none. The engine refuses a partial body with its own code (body_partial), after the referrals (S7). Review states: sheet-first-body-partial,
  sheet-body-stored-partial, plate-body-stored-partial; plate-meds-no-body keeps the insulin floor for all three empty (a man: no plate under 600).
  A figure's own message (age, height, weight) spans the whole row under the three boxes. After a log from the body card the Plate tab shows no "Plan snack" on a partial body: the body card carries the next step and the meal chips stay above it (plate-body-stored-partial-logged-next).
- D12 Typed medicine words (owner, 22 Nov, option survey: "Ask to update (Recommended)"). Option text, word for word: "Typed insulin or sugar-tablet words hold the plate. One line asks the client to add it in My food, and a tap opens that step. No third sample window is needed. A new safety net, tested both ways, including 'my mother takes insulin' and 'I don't take insulin'." When the set-up does not say insulin or sugar tablets (or not sure) and the text typed in the ask box or a Rescue dish says the client takes insulin or a sugar tablet, plates and Rescue are not planned: the plate error card or the Rescue note says "You mentioned insulin or sugar tablets. Add it in My food so your plates keep the safe size." with the button "Add it in My food" (id add-meds), which opens My food at the health question (no diabetes ticked) or the medicine question (diabetes ticked, medicine "No"). The typed text is kept. The log is not held (it counts what was eaten). Review states: plate-ask-meds-typed, rescue-meds-typed.
  Round 3: the net holds by default (a medicine name in typed text holds unless a negation, a qualifier, someone else as the user or a future onset applies); past use stays held on purpose. Details in SAFETY-INVARIANTS S6.
  Round 6 (safety audit of d7702c4, B1): a release needs the whole typed text to be one listed shape (a negation, an insulin qualifier, someone else in a frame where the client cooks, asks or helps, a future onset with a doctor or a far-future word); anything else in the text holds. Earlier controls no shape covers now hold as known over-holds, listed in S6. No screen change.
- D14 What shows under a typed-medicine hold (owner, 23 Nov, option survey: "Hide them (Recommended)"). While a meds_typed hold is up, the hold card shows on its own: no earlier plates, no "Show my last plates", no "Showing the plates from before." or "Your plates from before are kept." line, no earlier Rescue dish, no moves and no "I had this". The rule covers Plate and Rescue; Builder draws no plate (its plan goes to the Plate tab, where the card shows). The card's copy is the owner's hold sentence and the button: "You mentioned insulin or sugar tablets. Add it in My food so your plates keep the safe size." and "Add it in My food" (Plate: the empty card, id meds-hold, in place of the plate and of a logged meal's card; Rescue: the note above the dish box). A meal tab or a choice under Your day does not clear the hold (builder's choice: a tab switch used to clear it and show that meal's earlier plates); saving My food with diabetes and medicines yes or not sure switches it off and the plates are made again at the safe size, and a later save without that answer brings the card back ("Hold returns", below); a new ask or dish runs the net again. Review states: plate-meds-hold, rescue-meds-hold (the card as shown), plate-ask-meds-typed, rescue-meds-typed (a dish shown first, then the typed insulin; no plate, dish, move or "I had this" present). When the phone cannot store the plates put away as the hold comes up, the not-saved line shows at the top of the tab and no toast lies over the hold card (owner, 30 Nov: "Line at the top, no toast (Recommended)"; safety audit of b54d20e, m6; review state rescue-meds-hold-not-saved); the spoken line is the hold sentence first, then "Not saved. This phone could not store that change." (owner, 30 Nov: "Hold sentence first (Recommended)"; safety audit of fd0c9f9, m6; test/safety/held.js R5). Safety cells in test/safety/typed-meds.js drive the app's own renders ("hide: ..."). Owner, 23 Nov, three answers, the option labels word for word:
  - "Add a line (Recommended)": under the hold sentence the card adds "If this is about someone else, ask again without the medicine name." (class meds-other); "Add it in My food" stays; the same line on Plate and Rescue.
  - "Keep log (Recommended)": the log is not held; under the Plate hold card "You can still log this meal." with "I had something else" and "Skipped it" (ids log-other, log-skip) when the meal is not logged; no plate or dish is shown.
  - "All tabs (Recommended)": one typed-medicine hold covers Plate, Builder (the card in place of the Builder) and Rescue, whichever raised it; the plates and the dish made before it are put away when it comes up, and a reply sent before it is not shown; no earlier plate or Rescue dish, no moves and no "I had this" show anywhere while the hold is on (saving My food with insulin, sugar tablets or not sure switches it off; "Hold returns", below); a new ask or dish without the medicine name runs the net again. A meal tab or a Your day choice still does not clear it.
  Review states: plate-hold-then-rescue (a dish on Rescue, then a hold raised on Plate: Plate, Builder and Rescue show the card), rescue-hold-then-plate (plates on Plate, then a hold raised on Rescue: Rescue, Plate and Builder show the card); every hold state checks the line word for word.
  Owner, 23 Nov, two more answers, the option labels word for word (round 7, safety audit of 41e8ac0, B1):
  - "Until updated (Recommended)": the hold is saved on the phone (its own key, outside the day's store) and survives a reload and the 4 am day change. It is switched off while the saved My food records diabetes with medicines yes or not sure (medsOnSetup on the saved set-up; a goal change or unticking diabetes keeps it on), and then the plates are made again with the usual size as a minimum; it is deleted only on "Remove my data", with the rest of the data (owner, 24 Nov, the option label word for word: "Hold returns (Recommended)", which replaces the 23 Nov "Ends it (Recommended)" end at My food: a later save without that answer brings the hold card back at once, in either tab). A typed ask or dish that names no medicine at all (the name rule matches nothing in it) is one ask the hold lets through (owner, 23 Nov, O2, the option label word for word: "One ask only (Recommended)"): it is sent, its answer is drawn for that ask under the hold card (review state meds-hold-one-ask), and the hold stays; the next chip, example ask, Try again, Builder plan or page-made plan sends nothing, and a reload shows the card alone. A typed release shape with a name, such as "my mother takes insulin", keeps the hold and sends nothing (round 7b). A page-kept draft the client edits by one key is their typed ask (owner, 23 Nov, the option label word for word: "Counts as typed (Recommended)"). While the hold is stored a low-sugar sign typed in the ask box or the dish box ("feeling shaky, what should I eat") is referred on the phone with the line to get help now, drawn above the hold card; nothing is sent and the hold stays (owner, 23 Nov, the option label word for word: "Warn them (Recommended)"). A chip, an example ask, Try again, the Builder and the page's own plans are not typed and send nothing while it is stored.
  - "Hide all three (Recommended)": under the hold card the Your day meal figure (the day note "Lunch: about N kcal" and the appetite slider's "about N kcal"), the example asks and the Rescue dish chips are not shown. The day tiles (eaten today against the day's target) stay. The log row stays.
  Review states: meds-hold-reload (a hold, a reload: the card on Plate, Builder and Rescue and no request), meds-hold-hidden (no meal figure, example asks or chips); every hold state checks the three are hidden.
  Round 8 (safety audit of 3ee7b41): a referral typed under the hold is drawn ahead of the card on Plate and Rescue (the referral card, with the line to get help now on an urgent sign, then the hold card); the hold stays. Words the page put in the ask box or the dish box (a failed example ask or chip) are not typed: only the client's own keystrokes mark the box, and sending page-written words under the hold sends nothing. A typed text with a medicine name the net does not read (a known miss) counts as naming no medicine, so it costs one plate without the floor for that ask, not the hold. A storage error on the hold's own key keeps it for that page's life only. Two open tabs no longer write old answers over each other's My food changes.
  Round 9 (safety audit of a109dd1, B1, m1, m3-m5, O2). Owner, 24 Nov, two answers, the option labels word for word:
  - "Done saves that screen (Recommended)": tapping Done in My food reads the store fresh, then writes every My food answer from what that sheet shows, whole (a close after an answer changed saves the same way); a tick the client sees is the tick saved, and the hold check after Done reads that same saved set-up. A single tap outside the sheet (Your day, a log) reads the store fresh, applies that one change and writes. The store carries a stamp (an epoch that only "Remove my data" changes, and a revision every write raises), checked before every write and every request (plates, Rescue, swaps, log) and on pageshow, focus and visibilitychange: another epoch writes nothing and reloads; another revision redraws from the store, leaving an open My food sheet's shown values alone. The storage event only makes this sooner.
  - "Hide them (Recommended)": under the stored hold the one-tap changes and swaps are not drawn on the one-ask plate (no "One-tap changes" row, no "Not offered" line, no Try again under it) and nothing is sent for them.
  Under "Warn them": while the hold is stored, "Skipped it" shows the low-sugar warning in the spoken line and on the skipped meal's card, which is drawn under the hold card (the one logged-meal card the hold shows), and the snack stays offered after a skipped meal. Review states: meds-hold-one-ask (no one-tap row), meds-hold-skipped.
  Owner, 24 Nov, "Approve (Recommended)": the client sentence "Your answers changed in another tab. Try again." is approved as written. It shows after "Not changed." when a tap is made on a screen another tab changed (the screen is drawn again from the store), and as the error when the store moved between building a request and sending it.
  Round 10 (safety audit of f6a1c0c). Owner, 24 Nov, three answers, the option labels word for word:
  - "Block them (Recommended)": under the stored hold the one typed ask's answer gets the medicine safeguards on what is drawn with it: no Rescue move that takes the dish under the usual size (no "Eat about three quarters and leave the rest"), and no "lighter after earlier meals", "a late dinner" or "dinners run late" line on the plate; the answer itself is drawn as planned.
  - "Save only changes (Recommended)": Done (or a close) in My food with nothing changed since it opened saves nothing and the page is drawn from the store, so another tab's Kidney, pregnancy or Leave out tick stays. A Done after a change still saves that screen whole.
  - "Send nothing (Recommended)": while My food is open in a tab, that tab sends nothing on any endpoint; plans wait until Done or close, then use the saved set-up.
  Owner, 24 Nov, "Hide it (Recommended)": under the hold, the one-ask plate's "Why this plate, today" line leaves out the meal's kcal figure (such as "Your lunch should carry about 480 kcal"); the plate's own grams and kcal stay.
  Critic round 44 (on f6a1c0c): under the hold no "Back to my plates" is drawn on the one-ask plate or on the referral card above the hold card (there are no plates to go back to; the referral card stays until the client acts elsewhere; F1); no "Change the mix" on the one-ask plate (c1); after "Skipped it" "Add it in My food" is the one primary button and "Plan snack" is drawn plain (c2); the log row in the hold card lines up with the card's text (c3); the hold card's heading uses the card's width (c4); the Builder shows no "Build the plate" heading above the hold card (c6). Review states meds-hold-one-ask, meds-hold-referral, meds-hold-skipped and meds-hold-reload assert them.
  A tap on a screen the store has moved past (another tab's write taken in by opening a sheet or by a late reply) is refused with the approved sentence and the screen is drawn again. A save the phone cannot store says "Not saved. This phone could not store that change." (owner, 25 Nov, "Approve (Recommended)", as written; the same line replaces a tap's own line when its write fails). Owner, 25 Nov, "Use it for now (Recommended)": when a My food change cannot be stored, Done (and Escape or a tap outside) closes My food, the changed answers are used for the life of this page (a Kidney or pregnancy tick is referred at once, a Leave out is honoured, medicines yes or not sure switch the hold card off only while in use), and the line stays at the top of Plate, Builder and Rescue (id not-saved) until a My food save (or the set-up's save) succeeds; after a reload the stored answers come back. Review state sheet-not-saved. Round 12 (owner, 30 Nov, option survey: "Use it for now (Recommended)" for a log the phone could not store (Had it, Skipped it, a typed log, a clear); safety audit of 66704b7, B1; S6): a log, a "Skipped it" or a clear (Reopen) the phone could not store is kept by this page over the other tab's writes and written by the next save that succeeds; the same line shows on Plate, Builder and Rescue while one is held, and goes when any save succeeds. So the line clears by two rules: answers in use on a My food or set-up save; logs on any save. A reload drops them. Review state plate-skip-not-saved. Round 13 (Critic round 45, F1 and c2; S6): the notice after a tap is decided once, after its last write, from what the page still holds. While something is held, the not-saved line is the one notice, with no toast (the toast had lain over the skipped-meal warning and the kidney referral at 320x568, 360x740, 375x667 and 130 % text), and it is scrolled into view when the tap left it above the screen (a Reopen lower on the page). The spoken line says the skipped-meal warning first, then the sentence. When a later write of the same tap stores the change, nothing says "Not saved". A failed write that leaves nothing held (Your day, a Builder share) keeps its one toast. Owner, 30 Nov, option survey: "Keep the approved line (Recommended)": the sentence stays as written, with no next step. Review states plate-skip-not-saved (the line in view, no toast), plate-skip-first-write-fails (no "Not saved" anywhere), and the review's toast-covers rule (a toast never lies over a warning, a referral or the hold card) and notice-twice rule.
  Two-tab limits (S6): Done in a sheet opened before the other tab's My food change saves this sheet's screen over that change (a stale sheet showing no diabetes saves no diabetes after the other tab answered diabetes and Yes, and the hold card comes back on both tabs: "Hold returns (Recommended)"); the one ask's answer stays in the tab that asked; two writes in the same instant from two browser processes are not ordered. A tab using My food answers the phone could not store, with the other tab open on another saved answer, can offer "Your day has moved on. Plan fresh plates?" after each tap (each tab puts away the plates the other stored under other rules); it fails safe, and closing the other tab gives the plate. Owner, 30 Nov, option survey: "Leave as is (Recommended)" (safety audit of e1908a8, m5; Critic round 45, c1).
- D15 The counted message (owner, 24 Dec, option survey: ""Counted for dinner." (Recommended)"). Option text, word for word: "On the last meal of the day the message stops there. Other meals keep the full line." The last meal is the one after which no meal is left open. In the same survey the owner chose to leave the low-reading card as it is until a doctor has checked the wording (v6.1), and asked for no more work on the self-harm words or their card: both stay as they are.
- B-25DEC Two lines the builder added after the 20-situation comparison (docs/compare/RESULTS.md, questions 13 and 05), shown to the owner in the 25 Dec report; not an owner decision until the owner says so. (1) With diabetes, a typed ask that names a sweet no plate shown carries: "With diabetes, sweets stay off these plates. If you have gulab jamun, name it in Rescue to see what it adds up to." with the link "Open Rescue". Not when the ask turns the sweet down ("no mithai"), not under the medicines hold. (2) With wheat left out, on the plate's note: "Hing is often mixed with wheat flour. Check the pack for one without wheat." Source: the FSSAI standard for compounded asafoetida (edible starches or edible cereal flour, with the approximate composition on the label).
- D16 Set-up, one question at a time (owner, 27 Dec, option survey with pictures: "One question at a time (Recommended)"). Three pages: "What do you eat?", "Where is your home food from?", "Any of these?" (health, the foods never to give,
  the button). A tap on the first two moves on; Back keeps the answers. The first page holds the question and its answers, 15 words or fewer. "I agree (18+)" is the yes (F33): the full words stand open above it and one short line under it says who gets the
  answers, as Gemini's check of the notice asks (1 Jan 2027; before, the words were under "Read more"); nothing is kept or sent before that tap. A phone that said yes to earlier
  words is asked again on one card: what changed first, the words, the yes, and "Remove my data from this phone" under it, since My food is closed until the yes. With the owner's details in the server's settings the last paragraph links "Privacy Policy" (owner, 1 Jan 2027: Gemini's text, in the app): a sheet like My food, over whatever is open, closed by Close, Escape or the phone's Back, and the page at /privacy for anyone with no code. Goal (starts at "Hold steady"), nutrient, age, height, weight and activity are in My food; the first plate has a line that opens them. The lines about the
  coach's link, "Only on this phone" and the WhatsApp or Safari hint are gone; an app's own browser that is known to lose the answers (Instagram, Facebook) still gets its line. D11 holds in My food. States: setup-1-food, setup-2-home, setup-back, setup-3-*, sheet-first-*.
- D13 Khakhra (owner, 22 Nov, option survey: "Salty side (Recommended)"). Option text: "Khakhra is barred for high BP clients, like papad. It still counts as wheat elsewhere. A word-list change only, with no third sample window." No screen changes.
- Keep log (owner, 22 Nov, "Keep log (Recommended)"; fix-r21, safety audit of 7935ec0, m1): the body card of a stored partial body (Plate, Builder, Rescue) carries "I had something else" and "Skipped it" (ids log-other, log-skip) under "You can still log this meal."; the log goes with the three figures at 0; on the Plate tab a logged meal shows above the body card. Review states plate-body-stored-partial-log, plate-body-stored-partial-skip.

## Watch list after Critic round 42 (on 530a503, PASS)
Watched, not changed (coordinator, fix-r12), each cosmetic:
- Builder held strip, finish only: the strip keeps the height of the longest note, so a one-line note leaves empty paper under it; "it."
  stands alone on a line at 412; at 390 a 2-3 px sliver of the row behind shows between the slip and the button. D8 accepts the strip.
- Rescue typing at 130 % text: a long dish name scrolls inside the one-line box, so its start leaves view while typing.
Fixed in fix-r12: a common-dish chip that wraps at 130 % text kept its first letters on the pill's curve (now a 22 px radius; 4.5 px
clear at 320 and 360, nothing moved).
