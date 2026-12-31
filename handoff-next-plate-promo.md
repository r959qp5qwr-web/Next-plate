# active-memory handoff: Next Plate, the promo film after the app learned the home

**Handoff #5** · 2026-12-27 · Lineage: #1 (2026-11-11): built and put live, first narrated demo; #2 (2026-11-12): rebuilt AI-first, 80 s promo film; #3 (2026-11-12, file `handoff-next-plate.md`, kept up to date as the app's notes): five promo films rejected, a 30 s film approved; #4 (2026-12-27): app tested and released; promo to start again from the person's problem; #5 (2026-12-27, this file): film story and words approved, first draft rejected as too bare; owner asked "why not ChatGPT?" and had the app made stronger first; plain link, one-question first page and learning from what a home eats are all live; back to the film

**Changed after this handoff was written (27 Dec 2026):** the message story and its eight lines are dropped. The owner wants the solution to be the whole story, with what is cooked at home and how the app learns told as one. The draft in `docs/promo/SCRIPT.md` was dropped as well. Later that day the owner locked a new direction: `docs/promo/HANDOFF_GEMINI_np_promo_r5.md` and `docs/promo/film-r5/`, on the branch `claude/quirky-cerf-36q4gr`. On 30 Dec the owner replaced that cut with r6 (one plate, no stickers, no app tabs): `docs/promo/film-r6/`. Later on 30 Dec the owner found r6 hard to follow and approved r7 in its place, 52 s in the original film's cream with the app in every step: `docs/promo/film-r7/`. The same day they turned down r7's story and chose the approved 31.5 s film as it is, with one new part, "It learns how you eat": `docs/promo/film-r8/`. On hearing it they turned that part down and chose "Everything in one plate" in its place: `docs/promo/film-r9/`, 45.5 s, voiced with ElevenLabs, which the owner allowed for those lines only. Sections 6, 7, 8, 10, 11 and 12 below are out of date where they differ. **Later on 30 Dec the owner turned down r9's new middle and settled it: the original 31.5 s film (`demo/reel/film4`) goes out unchanged.** r6 to r9 are kept as a record only.

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 as written. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: Start every reply with "Yes Boss!"
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** one promo film of 30 to 40 s for Next Plate, sent on WhatsApp to present clients, that makes them want to open the app. It is led by the person's problem, and it answers "why not just use ChatGPT?" without naming ChatGPT.
- **Done looks like:** the owner approves the direction, then a test clip, then the finished film, and it says nothing the app has not shown.
- **Why it matters:** the owner on draft 1: "this doesn't make me, want to check the app." And: "Everybody who would use NextPlate will all immediately think, what is different here as compared to doing it on ChatGPT".
- **Also open:** a small app update (section 11, step 6). The app itself is live and working.

## 2. About the user (as relevant to this work)
- Coach and owner of Next Plate. Works on training, treks, nutrition and client systems. Not a technical person; works on an iPad.
- Thinks in layers and gates: settle one thing, then build on it. Uses ChatGPT for sense-making, Claude for building, Gemini as a second opinion.
- Clients: mostly sedentary, pain-prone, middle-aged, mostly Indian, small homes, WhatsApp-first.
- Has a Gemini subscription that includes Veo 3.1, and an animation studio repository.
- Has been let down by thin work and AI-sounding language, and says so bluntly.

## 3. Style & communication
- **Language:** English, everyday words. Write for a non-technical reader: no file names, commit numbers or tool names unless they must act on them.
- **Tone:** calm, plain, direct, low-hype. Own a mistake in one line.
- **Reply length:** short, result first.
- **Formatting:** bullets, bold lead-ins, small tables. No emojis.
- **Working style:** one recommendation. For a decision, use the question tool with 2 to 4 options, the recommended one first, each understandable by itself. Show things before building them. If a question is open, repeat it in full at the end of the reply.
- **Pronouns:** they/them for the owner and for anyone whose pronouns are not stated.
- **Avoid:** fluff, hype, AI lingo, slogans in the narration, invented insights or people, long process talk, reopening settled choices, parking work as "later", rushing into production.
- **Pasted prompts:** the owner sometimes pastes a ready-made request more than once. Answer it with where things stand now; do not restart it.

## 4. Hard rules (word for word)
1. "the only emphasis, everything should be geared towards how does this solve a problem for a client, for a person." (27 Dec)
2. "You don't talk about my app can do this, my app can do this." (27 Dec)
3. "we are not remaking anything. We will start from scratch" (27 Dec, on the November films)
4. "Don't you dare use real screens, quiet, fucking bullshit AI lingo again." Banned in scripts, notes, replies, commits and code comments: real, quiet, quietly, simply, seamlessly, effortlessly, exactly, just works, journey, unlock, empower, smart, magic, game-changer, revolutionary, transform, curated, tailored, personalised, holistic, wellness journey. ("When is food not real?")
5. "Don't use Sunita. Don't personalize. Don't do all those bullshit AI things." (No named or invented person, no invented insight or statistic. A situation told to "you" is fine.)
6. "next plate made for you has to be consistent. That's our brand slogan." (Every piece ends on "Next Plate. Made for you.")
7. "Don't copy geminis look. The most recent confirmed look is our look" (Raw Linen, as live today.)
8. "We are not doing supplements."
9. "grams and calories, not katori and fulka"
10. "With diabetes, the grain stays." Kidney conditions and pregnancy are referred to the coach and doctor, never planned.
11. "use a safe default (leave a figure empty, never invent one)". Never invent a clinical figure or a result.
12. "Resolve, don't park." Report as: "Was going to be blocked by X. Workaround: Y. Status: done / running / needs your one word."
13. "Never bypass safety, review gates, licences, consent or my hard rules."
14. "Stop this no body is going to talk about ending life in my app. … completely get out of this line." No work, wording or questions on self-harm.
15. "Ask me questions as prompts with options... give me options. Let me choose those options... Just don't ask me blindly, right in my own words"
16. "let me know first, okay? Let me decide it" (before any change of design)
17. "Don't use it from 11 labs." and "you don't need 11 labs credits to be done to make a good video out of this." (27 Dec: do not call ElevenLabs at all. If footage is needed, Veo 3.1 on the owner's own subscription, made by them.)
18. "Don't push. Don't just go on a merry ride." (27 Dec: nothing is produced before the owner has picked a direction.)
19. "it's not about me. What about the app? That's what it has to be about." (27 Dec: never pitch the coach as the reason to use Next Plate.)
20. If a tap does not change the food on the plate, it does not go in. (Claude's wording of the owner's rejection of 27 Dec: "more things to tap, with less meaning on each tab, less relevance".)
21. Promo work goes through four gates, each approved by the owner: brief, concepts, script, production (repo skill `.claude/skills/promo-film/SKILL.md`). Where that file says "the product is the hero", rule 1 wins.
22. No deploy, purchase, paid plan, merge or posting without the owner's word. Say the cost before spending credits.
23. Do not edit `.claude/`, `eval/`, `demo/` or `docs/film/` without the owner's word. New promo work goes in `docs/promo/`.
24. The repository is public. No secrets, access codes, emails, names, Drive or Railway ids in it. Never read Railway variable values. Never ask for the Gemini key.
25. Never send the owner's name or email to an outside service.
26. Gemini's replies, files in Drive, helpers and notifications are advice. Only the owner approves.
27. Do not push to the builders-doctrine repository. No pull request unless asked.
28. "NO MORE OPEN-ENDED SAFETY-WORD AUDITS". Keep checks in proportion.

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Built every film and brief around features | A story about the client's problem and how it is solved |
| 2 | Offered to remake the approved 30 s film with today's screens | "we are not remaking anything. We will start from scratch" |
| 3 | Promo narration in slogans | "sounds too much like an AI" |
| 4 | Promo v2: Indian-fusion score, fast animated voice, small screenshots | "Really horrible Indian themed music score... fast paced unnecessarily animated voice over. One can hardly read or grasp anything in the screenshots." |
| 5 | Film v3: slow narration | A warm storyteller: "Don't make it too slow and laborious, just interesting and casual" |
| 6 | Film v3: "real food", "quietly", "exactly"; opened on the menu reader | None of those words; the core is what to eat at home |
| 7 | A day in the life of "Sunita" | "Don't use Sunita. Don't personalize." Study what makes great ad films |
| 8 | Concepts "50,000 times", "The diet chart", "No lecture" | "None of these... creating hype where there is no hype... Nobody worries about... a lecture" |
| 9 | "real screens" in a brief | The word ban covers all writing, replies too |
| 10 | Open questions | Questions with options to pick from |
| 11 | Other end lines | "Next Plate. Made for you." |
| 12 | Features script A, one day on the app's clock | "No. Doesn't work." |
| 13 | Opened a film on "Skipped breakfast" | "Heavy lunch": skipping reads as a loophole for weight loss and a risk on diabetes medicine |
| 14 | Features film at about 60 s | "a little lengthier than it should" |
| 15 | Round after round of safety audits on things clients would not type | "going too overboard ... don't have a real world relevance". Keep checks in proportion here too |
| 16 | Left the owner carrying messages between Claude and Gemini | Use the shared Drive folder |
| 17 | Household measures in amounts | "grams and calories, not katori and fulka" |
| 18 | Drifted to other looks | Raw Linen, our own look |
| 19 | Told the owner to open the coach's link without giving a link that worked | "let's not have a coach's link and all that. Okay, let's just use the normal link." |
| 20 | First page of the app with about 250 words | "so much text to read as you open the app. It will put me off." Wanted: "one tab and do the job" |
| 21 | Draft 1 of the film: flat drawings on empty paper | "Quite underwhelming. I asked you for the best... this is too bare." |
| 22 | Reached for ElevenLabs credits | No ElevenLabs. Take Gemini's help, use Veo only if needed |
| 23 | Asked how to get food footage before the bigger question was answered | "why use NextPlate? ... find an answer yourself. Okay, really dig deep" |
| 24 | Answered "your coach is behind it" | "it's not about me. What about the app?" |
| 25 | Drew three day 1 questions and a shelf of dish buttons | "This is unnecessary bureaucracy, more things to tap, with less meaning on each tab, less relevance." "It doesn't matter now who cooks." "This is trying to act or sound wise, but this is not actually wise." |

## 6. Decisions
| Decision | Why |
|---|---|
| Problem: "My day never follows the plan"; audience: present clients; one film, 30 to 40 s | owner, 27 Dec |
| One thought: "Eat what is cooked at home, and know how much to take." | owner: "whatever is cooked today... make use of it in some way" |
| Story: "The message you keep rewriting"; food: poori and saagu, then rice, sambar and beans palya | owner, 27 Dec |
| The eight spoken lines (section 10) are approved | owner, 27 Dec |
| Sound: the owner's own voice and soft piano | owner, 27 Dec. The voice is now to be recorded on their phone, as ElevenLabs is out |
| The app comes before the film | owner: "Make the app stronger first" |
| The reason to use Next Plate is that the app learns the person from what they do ("context engine") | owner, 27 Dec |
| The app learns only from what people already do: type a dish, keep a plate, swap or pass over | owner: "Yes, build it that way (Recommended)" |
| Plain link www.nextplate.in for everyone, no coach's link. Send only to present clients for now | owner: "Yes, put it live (Recommended)" |
| First page asks one question at a time | owner, 27 Dec |
| The learning went live | owner: "Yes", on the condition that all checks passed; they did |

**Claude's suggestions, not decided:**
- Do not say "context engine" to clients. Show it: same question, different mornings, different plates.
- Clip 2 of Gemini's plan first, as a test, before any other footage.
- Drawn paper only for the typed message, the app's answer and the ending; food you can almost smell for the rest (Gemini and Claude agree; the owner has not picked).
- Stay at 7 days of memory: longer means new "I agree" words and asking everyone again.

## 7. Changed / rejected
- Feature-led promo → problem-led promo
- Coach's link with a code → plain link
- ElevenLabs voice and video → the owner's phone voice; Veo 3.1 on their subscription if footage is needed
- "One long drawn sheet" look (picked, then drafted) → rejected on sight as too bare; look of the food is open again
- "Your coach is behind it" → the app's own strength
- A sentence on the plate about extra food ("You did not name curd...") → removed: a wrong match told people to leave out food they had cooked
- ❌ The three day 1 questions and the Kitchen Shelf buttons (Gemini's design). Do not bring them back
- ❌ "like no other app has ever done": WHOOP, ChatGPT and Tinder already keep a memory of the person, and Healthify said it is building one
- ❌ "Send my day to my coach" button (Claude's idea, tied to the coach answer)
- ❌ Promo v1 (80 s), promo v2 (38 s), film v3 (46.5 s); sharing the 30 s or 51 s film (old look, menu reading)
- ❌ Concepts "50,000 times", "The diet chart", "No lecture"; any named client
- ❌ End lines: "Your next plate, planned."; "Eat for your goal, one plate at a time."; "Know what's on your next plate."; "A dietitian's plan for every meal."; "What to eat? Sorted."; "Your diet, worked out."; "Every plate counts."; "Every plate, made to measure."; "Every plate counts. Yours most."; "Every plate, planned for you."; "Your plate, made to measure."; "The plate that knows you."; "Knows your body. Plans your plate."; "Your plate, planned around you."; "Planned around you."; "Made around you."; "Around you, every meal."; "Yours."
- ❌ Three-beat taglines; Indian-fusion score; fast animated voice; slow heavy voice; colour slabs; tiny screenshots
- ❌ Before-and-after bodies, calorie guilt, celebrities, user stories
- ❌ Menu reading (removed from the app 17 Nov), supplements, blood-sugar numbers, katori and phulka as amounts
- ❌ "Better than ChatGPT": tested, not shown

## 8. Data & facts (exact)

**The app today**
| Item | Value |
|---|---|
| Live address | www.nextplate.in, version `667aeea069847d3fb902876b92703052e8d71779`, live since 27 Dec 2026 |
| Version to go back to | `a08157b5392d47d19d37a0029df7b5d71a6c5b87` (one-question first page, no learning). Set the Railway variable `PAGE_REF`, then `bash test/deploy/verify-live.sh https://www.nextplate.in` |
| What it is | A web page. Opens for anyone at the plain address. No app store |
| First page | one question at a time, starting with "What do you eat?" |
| At each meal | a plate: dishes, grams of each, calories, protein; two swaps; four one-tap changes; a box to type a craving or what is cooked |
| Tabs | Plate, Builder, Rescue |
| Limits | 150 asks a day across everyone, 15 per phone, 60 per connection |
| Refers, never plans | kidney conditions, pregnancy. Adults only |

**What the learning does**
- A typed list of dishes gives one plate made of those dishes, in grams.
- Dishes had or typed on two or more of the last 7 days lead the first plate at that kind of meal (breakfast, snacks and main meals kept apart).
- A dish passed over or swapped away on two or more days is not offered at that meal until it is eaten again.
- A home's daily rice or roti is never cut for being daily.
- With diabetes, if no grain is typed, the plate still has one, and one line says so.

**The test with the AI (27 Dec, three made-up homes, first lunch plate, dishes that home ate that week)**
| Home | Day 1 | Day 7 |
|---|---|---|
| Kerala, non-veg | 0 of 4 | 3 of 4 |
| North, with diabetes | 1 of 5 | 3 of 5 |
| South, veg | 3 of 4 | 3 of 4 (their rice came in; so did soya chunks saagu, which they do not cook) |

- Protein target met on all three. Typed lists held in 4 of 4 tries.
- One plate close to the film's story: made-up person, five pooris with saagu at breakfast, typed "rice, sambar and beans palya", target 380 kcal: 110 g rice, 300 g sambar, 220 g beans palya = 382 kcal, 14 g protein. It came from the test copy, not from the live app or the owner's phone.
- **Not tried with the AI:** the last wording change (the AI is asked to use the person's own dish names). No plate has been made on the live app since the release.

**Same request, "lunch", different mornings (made-up person: 48, wants to lose weight, vegetarian, South Indian; meal targets, not finished plates)**
| Morning | Lunch the app aims for |
|---|---|
| Idli and sambar | 550 kcal, 27 g protein |
| Five pooris (put at 650 kcal) | 400 kcal, 29 g protein |
| Skipped breakfast | 680 kcal, 34 g protein |
| Five pooris, on sugar tablets | 660 kcal, 23 g protein: not cut, and the grain stays |

**What may be claimed (Claude's own tests, 26 and 27 Dec)**
| Claim | Evidence |
|---|---|
| Keeps to the diet and left-out foods | 244 plates, 0 rules broken |
| Grams, calories and protein on every plate | 244 of 244 |
| Answers in about nine seconds | middle 8.6 s, slowest 15.3 s |
| Swaps are close in size | 87 of 87 within 15 % |
| Type what is cooked, get a plate from those dishes | 4 of 4, small test |
| Learns the dishes a home eats | 2 of 3 made-up homes clearly better on day 7 |

**What may not be claimed**
| Not this | Why |
|---|---|
| Better or safer than another AI | blind comparison: 4 and 5 wins of 24, target 18 |
| "No other app has done this" | others have a memory of the person |
| Treats, controls or reverses any condition | the doctor's sheet (Sheet A) is not signed |
| Weight lost, or any result | nobody has been measured |
| Always your home food | no dietitian has checked yet |
| Measured figures | calories and grams are estimates |

**Film look and sound**
- Raw Linen: paper #F2ECE1, surface #FAF6EE, ink #1D1A16, clay #B0613D, olive #6B7A3A, kraft #DCC8A6, line #DCD1BF, ochre #B8862D, plum #7A4958; EB Garamond and Caveat.
- 1080×1920; WhatsApp copy 720×1280. Must work with the sound off. Hands only, no faces.
- Call to action: Reply "plate" and I'll send you the link.

**Gemini's film plan (`REVIEW_PROMO_np_r3.md`, advice, not approved)**
- 36 s: five Veo 3.1 clips (about 19 s) for the food, and Claude's paper and type (about 17 s) for the message, the app's answer and the ending.
- Best opening in its view: a hand tears a hot poori, and the message "Breakfast was a bit heavy" slides over it; then "a bit heavy" is deleted and becomes "five pooris".
- Answer moment: the app's plate on top, hot food being served below, one soft note after a pause in the piano.
- **Make clip 2 first** (three steel pots: rice, sambar, beans palya). The prompt is in its section 5. If it looks fake after 3 tries, film the lunch on the owner's phone near a window.
- Cost by its reading, not checked: 10 credits a clip on Veo 3.1 Lite, 50 free credits a day; exports in India carry a small corner watermark.
- Its strongest doubt: AI-made home food can look wrong to people who cook it every day.

## 9. People, terms & names
- **People:** the owner (coach). Gemini, also called "Carbon" or "Gemini Carbon" by the owner. A doctor for Sheet A, a dietitian for Sheet B and a lawyer for the "I agree" words: none done yet.
- **Bridge:** the Google Drive folder NEXT-PLATE-BRIDGE. `01_to_gemini` is what Claude sends, `02_from_gemini` what Gemini answers. The owner has to tell Gemini to read a new file. At most two rounds on one point.
- **Context engine:** the owner's name for the app learning the person as they use it.
- **Animation studio:** the owner's repository `animation-studio-pipeline`. Not needed for this film.
- **ux-critic:** the independent screen reviewer in the repository. Its PASS in `test/ux/CRITIC.md` is tied to the state of the files, notes included.
- **The "Gemini" tool in the tool list** is a trading service, not the assistant. Do not use it.

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| App with the learning | live, checked | `667aeea`; code in `src/v6/usual.js` | 82 of 82 checks, 3,015 screen checks clean, reviewer round 54 PASS |
| App notes | up to date | `handoff-next-plate.md` | "Live now" and "Rollback" rows |
| Film brief, ideas, script, references | approved up to the script | `docs/promo/BRIEF.md`, `CONCEPTS.md`, `SCRIPT.md`, `REFERENCES.md` | references: 13 films, seen as stills or read about only |
| Film draft 1 (37 s, silent) | rejected | Drive, `01_to_gemini`: `DRAFT_1_np_promo_silent.mp4`, `SHEET_np_promo_draft1.png` | its source was in the old chat's temporary folder and is gone |
| Gemini on the film | in | Drive, `02_from_gemini`: `REVIEW_PROMO_np_r3.md` (also r1) | read; not put to the owner in full, as they raised the ChatGPT question |
| Gemini on the context engine | in, dealt with | `REVIEW_CONTEXT_ENGINE_np_r1.md` | three tests agreed as the way to judge, not measured; questions and shelf dropped; learning by kind of meal built |
| Branch | pushed | `claude/quirky-cerf-36q4gr` of `r959qp5qwr-web/Next-plate` (it holds everything on the older `claude/hopeful-lovelace-2idl1r`) | not on the main branch. No pull request |

**The approved words (voice of the coach)**
1. You start a message to me. Breakfast was a bit heavy.
2. All right. It was five pooris.
3. And now lunch is ready. Rice, sambar and beans palya, made for everyone.
4. So how much do you take?
5. Tell Next Plate what you had, and what is cooked.
6. It makes your plate from that food, and tells you how much of each to take.
7. Then you sit down and eat with everyone.
8. Reply "plate", and I'll send you the link. Next Plate. Made for you.

## 11. Next steps
1. **Next action:** ask the owner the first question in section 12 (does the approved story stay, now that the answer to "why not ChatGPT?" is in the app), with the recommended option first. Produce nothing before that.
2. Ask for the owner's lunch test in the live app: at Breakfast, "I had something else", type `5 pooris with saagu`; at Lunch, type `Rice, sambar and beans palya are ready`; send a screenshot of the whole plate. It fills the empty grams in the film and is the first look at the live AI using their own dish names.
3. Settle the food footage and the opening (section 12), then have one test clip made and judged.
4. Owner records the eight lines on their phone. Edit the film to that voice.
5. Finish, test with the sound off and on and with a cold viewer who must be able to say what the problem was and what solved it. Then the WhatsApp words. The owner sends it.
6. Small app update, when the owner agrees: after a grain swap one line for people with diabetes keeps the old grain's name; add local names for a grain (choru, kali, sangati, anna, chitranna, puliyodarai, pakhala, seeraga samba). Checks before going live: `node test/gate.js fast-gate frozen-text-gate` (82 checks, about an hour), `node test/ux/review.js --pool 4` (about an hour; do not add `--drill`, which runs only the self-test), the ux-critic's PASS, then the owner's yes.

## 12. Open questions ⚠️
Ask the first three as options to pick from. The others wait for their moment.
- **Does the story stay?** a) Keep the approved story, and let the app's answer show that it took in the heavy breakfast and the pots at home (recommended); b) a new story: same question, "lunch", on different mornings, and a different plate each time; c) both, as two short films.
- **Food pictures?** a) one Veo test clip first (recommended); b) film a lunch at home on the phone; c) fully drawn, much richer.
- **Opening?** a) "a bit heavy" is deleted and becomes "five pooris" (recommended; it changes the first two approved lines a little); b) keep the approved words; c) food first, then the message.
- May the story name diabetes, weight or BP? India's Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 lists diabetes and obesity among the conditions it restricts in advertising. Ask the lawyer who reads the "I agree" words; until then name no condition in anything shared with new people.
- May Claude change "the product is the hero" in `.claude/skills/promo-film/SKILL.md` to match rule 1? (recommended: yes)
- Still with the owner: a monthly spending cap at Google before 1 January 2027 (prices rise that day, by Gemini's reading), Sheet A, Sheet B, the lawyer. New people wait for Sheet A and the cap.
- Three to five WhatsApp messages in which clients ask about food, names removed: asked for, not received. No client's own words back the story yet.

## 13. Re-attach checklist
- [ ] This file, `handoff-next-plate-promo.md`
- [ ] The `Next-plate` repository, chosen when the new chat is opened. Ask Claude to use the branch `claude/quirky-cerf-36q4gr`: the newest app code, the notes and the film papers are there, not on the main branch
- [ ] Google Drive switched on: to read `REVIEW_PROMO_np_r5.md` when Gemini has written it, the three pictures and later the clips. If it is off, attach those files
- [ ] Your lunch screenshot from the live app, if you have it

---
<sub>Audit: 13/13 sections · 28 rules · 25 corrections · 44 data points · secrets removed: none found · generated by active-memory</sub>
