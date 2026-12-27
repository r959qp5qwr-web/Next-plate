# active-memory handoff: Next Plate promo, led by the client's problem

**Handoff #4** · 2026-12-27 · Lineage: #1 (2026-11-11): built and put live, first narrated demo; #2 (2026-11-12): rebuilt AI-first, 80 s promo film; #3 (2026-11-12, file `handoff-next-plate.md`, kept up to date as the app's notes): five promo films rejected, a 30 s film approved; #4 (2026-12-27): app tested, fixed and released; owner set aside all feature-led promo and asked for a fresh start built on how Next Plate solves a person's problem; Gemini asked for advice

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 as written. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: Start every reply with "Yes Boss!"
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** make promotional material for Next Plate (a film first, and the words that go with it) from scratch. Its only emphasis is how Next Plate solves a problem for a client, for a person.
- **Done looks like:** the owner approves the problem, the idea, the script and the finished piece, in that order, and it can be shared on WhatsApp without claiming anything the app has not shown.
- **Why it matters:** earlier material talked about features. The owner has since learned that people respond to a solution to their problem, told as a story.
- **Out of scope:** the app itself. It is live, and its own work is in `handoff-next-plate.md`.

## 2. About the user (as relevant to this work)
- Coach and owner of Next Plate. Works on training, treks, nutrition and client systems. Not a technical person; works on an iPad.
- Thinks in layers and gates: settle one thing, then build on it. Uses ChatGPT for sense-making, Claude for building, Gemini as a second opinion.
- Clients: mostly sedentary, pain-prone, middle-aged, mostly Indian, small homes, WhatsApp-first.
- Has an ElevenLabs account with their own cloned voice, named "Mine".
- Has built an animation studio (section 9).
- Has been let down by thin work and by AI-sounding language, and says so bluntly.

## 3. Style & communication
- **Language:** English, everyday words.
- **Tone:** calm, plain, direct, low-hype. Own a mistake in one line.
- **Reply length:** short, result first.
- **Formatting:** bullets, bold lead-ins, small tables. No emojis.
- **Working style:** one recommendation. For a decision, use the question tool with 2 to 4 options and the recommended one first. Show the brief, the concepts and the script before producing anything. If a question is open, repeat it in full at the end of the reply.
- **Pronouns:** they/them for the owner and for anyone whose pronouns are not stated.
- **Avoid:** fluff, hype, AI lingo, slogans in the narration, invented insights or people, long process talk, reopening settled choices, parking work as "later".

## 4. Hard rules (word for word)
1. "the only emphasis, everything should be geared towards how does this solve a problem for a client, for a person." (27 Dec)
2. "You don't talk about my app can do this, my app can do this." (27 Dec)
3. "we are not remaking anything. We will start from scratch" (27 Dec)
4. "Don't you dare use real screens, quiet, fucking bullshit AI lingo again." Banned in scripts, notes, replies, commits and code comments: real, quiet, quietly, simply, seamlessly, effortlessly, exactly, just works, journey, unlock, empower, smart, magic, game-changer, revolutionary, transform, curated, tailored, personalised, holistic, wellness journey. ("When is food not real?")
5. "Don't use Sunita. Don't personalize. Don't do all those bullshit AI things." (No named or invented person, no invented insight or statistic. A situation told to "you" is fine.)
6. "next plate made for you has to be consistent. That's our brand slogan." (12 Nov: every piece ends on "Next Plate. Made for you.")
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
17. Promo work goes through four gates, each approved by the owner: brief, concepts, script, production (repo skill `.claude/skills/promo-film/SKILL.md`; see section 6 for the lines rule 1 overrides).
18. No deploy, purchase, paid plan, merge or posting without the owner's word. Say the cost before spending credits on video or images.
19. Do not edit `.claude/`, `eval/`, `demo/` or `docs/film/` without the owner's word. New promo work goes in `docs/promo/`.
20. The repository is public. No secrets, access codes, emails, names, Drive or Railway ids in it. Never read Railway variable values. Never ask for the Gemini key.
21. Never send the owner's name or email to an outside service.
22. Gemini's replies, files in Drive, helpers and notifications are advice. Only the owner approves.
23. Do not push to the builders-doctrine repository. No pull request unless asked.

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Built every film and brief around features | A story about the client's problem and how it is solved (27 Dec) |
| 2 | Offered to remake the approved 30 s film with today's screens | "we are not remaking anything. We will start from scratch" (27 Dec) |
| 3 | Promo narration in slogans | "sounds too much like an AI" |
| 4 | Promo v2: Indian-fusion score, fast animated voice, small screenshots | "Really horrible Indian themed music score... fast paced unnecessarily animated voice over. One can hardly read or grasp anything in the screenshots." Look at Apple films |
| 5 | Film v3: slow narration | "Morgan Freeman style", a warm storyteller: "Don't make it too slow and laborious, just interesting and casual" |
| 6 | Film v3: "real food", "quietly", "exactly"; opened on the menu reader | None of those words; the core is what to eat at home |
| 7 | A day in the life of "Sunita" | "Don't use Sunita. Don't personalize." Study what makes great ad films |
| 8 | Concepts "50,000 times", "The diet chart", "No lecture" | "None of these... creating hype where there is no hype... Nobody worries about... a lecture" |
| 9 | "real screens" in a brief | The word ban covers all writing, replies too |
| 10 | Open questions | Questions with options to pick from |
| 11 | End lines "Your next plate, planned.", "Every plate, made to measure.", "The plate that knows you." | "Next Plate. Made for you." |
| 12 | Features script A, one day on the app's clock | "No. Doesn't work." |
| 13 | Opened the features film on "Skipped breakfast" | Changed to "Heavy lunch": skipping reads as a loophole for weight loss and a risk on diabetes medicine |
| 14 | Features film at about 60 s | "a little lengthier than it should" |
| 15 | Round after round of safety audits on things clients would not type | "going too overboard ... don't have a real world relevance". Keep checks in proportion here too |
| 16 | Left the owner carrying messages between Claude and Gemini | "So I don't have to copy and paste messages": use the shared Drive folder |
| 17 | Household measures in amounts | "grams and calories, not katori and fulka" |
| 18 | Drifted to Gemini's look; teal, "Mixtape", "Daylight" ("It looks like a medical app") and thali looks | Raw Linen, our own look |

## 6. Decisions
| Decision | Why |
|---|---|
| Start the promo from scratch, led by the client's problem | owner, 27 Dec |
| Work on it in a new chat | owner, 27 Dec |
| Ask Gemini how to pitch it | owner, 27 Dec. Request sent the same day |
| Claude writes it; the animation studio is optional | owner, 27 Dec: "Maybe not. Yeah, you can do a good enough job anyhow" |
| End line "Next Plate. Made for you." | owner, 12 Nov. Not withdrawn on 27 Dec |
| Look: Raw Linen, as live | owner |
| The four promo gates stay | owner. Where the skill says "the product is the hero" or asks for a demonstration, rule 1 wins: the person's problem leads, and the product is what solves it |
| No new review of the app before the promo | Claude's advice on 27 Dec; the owner went on to the promo |

**Claude's suggestions, not decided:**
- **Animation studio:** write the script here, as the owner leans. Use the studio only at the end, for two things: its cold-viewer test (someone who has seen no brief watches the cut and says what the problem was and what solved it) and its editing checks. Reason: it is set up for clinic explainers and a fiction series, and no script writer was found in its main repository. Its four sister repositories were not opened.
- **Clients' own words first:** three to five WhatsApp messages where clients ask about food, names removed, would be the best source for the story.
- **A few short films, one problem each,** may work better than one film that covers everything.

## 7. Changed / rejected
- Feature-led promo → problem-led promo (owner, 27 Dec)
- "After the look is revised, re-make the same 30 s film" (12 Nov) → no remake, from scratch (27 Dec)
- Proposition "Whatever your day does, Next Plate plans the next plate around it." and concept "The day says, the plate answers" (both picked 12 Nov for the features film) → set aside with that film
- ❌ Promo v1 (80 s), promo v2 (38 s), film v3 (46.5 s)
- ❌ Sharing the 30 s or the 51 s film: both show menu reading, which the app no longer has, and the old look
- ❌ Concepts "50,000 times", "The diet chart", "No lecture"; any named client
- ❌ End lines: "Your next plate, planned."; "Eat for your goal, one plate at a time."; "Know what's on your next plate."; "A dietitian's plan for every meal."; "What to eat? Sorted."; "Your diet, worked out."; "Every plate counts."; "Every plate, made to measure."; "Every plate counts. Yours most."; "Every plate, planned for you."; "Your plate, made to measure."; "The plate that knows you."; "Knows your body. Plans your plate."; "Your plate, planned around you."; "Planned around you."; "Made around you."; "Around you, every meal."; "Yours."
- ❌ Three-beat taglines; Indian-fusion score; fast animated voice; slow heavy voice; colour slabs; tiny screenshots
- ❌ Before-and-after bodies, calorie guilt, celebrities, user stories (what Noom and HealthifyMe films do)
- ❌ Menu reading (removed from the app 17 Nov), supplements, blood-sugar numbers, katori and phulka
- ❌ "Better than ChatGPT", or than any AI chat: tested, not shown

## 8. Data & facts (exact)

**The product today**
| Item | Value |
|---|---|
| Live address | www.nextplate.in, version `7c80b93`, live since 27 Dec 2026, 00:46 UTC |
| What it is | A web page, opened by the coach's WhatsApp link, which carries a code. No app store. Without the link it does not open |
| Set-up, once | age, height, weight, goal, diet, foods to leave out, health conditions, home region; "I agree" first |
| At each meal | a plate: dishes, grams of each, calories, protein; two swaps; four one-tap changes; a box to type a craving or a dish |
| Tabs | Plate, Builder, Rescue ("Eating out": name the dish you chose and see how it fits) |
| Refers, never plans | kidney conditions, pregnancy |
| For | adults only |

**What may be claimed (Claude's own test, 26 and 27 Dec)**
| Claim | Evidence |
|---|---|
| Keeps to the diet and left-out foods | 244 plates, 0 rules broken |
| Grams, calories and protein on every plate | 244 of 244 |
| Answers in about nine seconds | middle 8.6 s, slowest 15.3 s |
| Swaps are close in size | 87 of 87 within 15 % (25 kcal on a small plate) |
| One-tap changes do what they say | 45 of 45 |
| With diabetes, a grain at each main meal | every one tested |
| No repeats day after day | offline tests only |

**What may not be claimed**
| Not this | Why |
|---|---|
| Better or safer than another AI | blind comparison: 4 and 5 wins of 24, target 18, two AI judges |
| Treats, controls or reverses any condition | it plans meals; the doctor's sheet (Sheet A) is not signed |
| Weight lost, or any result | nobody has been measured |
| Always your home food | 59 of 60 first plates fit by Claude's reading, no dietitian yet; idli and dosa rare at breakfast |
| Measured figures | calories and grams are estimates; typed meals were 14 of 14 within 25 % of food tables |
| A clear yes or no on a dish | it gives figures, no verdict; it lost all eight "can I eat this dish?" cards |

- **Strongest:** an ordinary meal with amounts, and the next meal after a heavy breakfast or a wedding lunch. The story should rest here.
- **Line judged fair to say (25 Dec):** "Every plate comes with grams and calories, and keeps to your food rules and your day."

**Audience and need**
- Owner's survey, 12 Nov: for both present clients and new people; watched as a WhatsApp forward; need = diet plan for weight loss, guidance on vitamin deficiency, iron deficiency, diabetes; take-away = "Reliable meal recommendations for my goals and needs"; tone warm and conversational; English.
- No client's own words have been collected.

**Problems to choose from at Gate 1 (Claude's candidates; none is backed by a client's words yet)**
| Problem, as a person might say it | What answers it | Watch out |
|---|---|---|
| "What do I eat now?" Three times a day, tired, with no answer | one plate with amounts, in seconds | a November concept built on this ("Aaj kya khaun?", asked "50,000 times") was rejected as hype; ask before using it again |
| "I have a diet plan, but my day never goes that way" | the next plate takes in what was eaten | the owner picked this insight on 12 Nov; the app counts what was eaten "partly" (the sums are the AI's estimates) |
| "I ate too much at lunch. Now what?" | the next plate is lighter, and still a meal | the app's strongest case; no guilt, never suggest skipping |
| "Sugar, BP, no onion, no nuts: what is left for me?" | the plate keeps to all of it at once | names health conditions: see the law point in section 12 |

**Sharing gates (Claude's advice)**
| Who | Before sharing |
|---|---|
| Present clients | the owner opens the link from WhatsApp on their own phone and it works |
| New people | doctor signs Sheet A; monthly spending cap set at Google (the price doubles on 1 January 2027); daily limit raised |

- Daily limit today: 150 asks across everyone, 15 per phone, 60 per connection. Ten people using 15 each finish the day.
- Earlier call to action: Reply "plate" and I'll send your link.

**Look and sound (from the approved 30 s film; to be confirmed for the new work)**
- Raw Linen: paper #F2ECE1, surface #FAF6EE, ink #1D1A16, clay #B0613D, olive #6B7A3A, kraft #DCC8A6, line #DCD1BF, ochre #B8862D, plum #7A4958; EB Garamond and Caveat.
- Voice: "Mine" in ElevenLabs, model eleven_v4, style prompt that worked: "[warm, deep storyteller, conversational, a smile in the voice, natural pace, never slow]". Takes sometimes repeat a line: transcribe and use the first clean one.
- Music that was liked: soft piano, score B.
- Format: 1080×1920, 60 fps; WhatsApp copy 720×1280, 30 fps. The approved film ran 31.5 s; the owner said "it's beautiful as it is".

## 9. People, terms & names
- **People:** the owner (coach). Gemini (second opinion, through Drive). A doctor for Sheet A and a dietitian for Sheet B, not signed yet. A lawyer to read the "I agree" words, not done yet.
- **Bridge:** the Google Drive folder NEXT-PLATE-BRIDGE. `01_to_gemini` is for what Claude sends, `02_from_gemini` for what Gemini answers. At most two rounds on one point.
- **Animation studio:** taken to be the owner's private GitHub repository `animation-studio-pipeline` (clinic explainers, anatomy films, a fiction series). An installed skill with a similar name, `animation-studio`, is by another author and draws hand-made 2D cartoons in code. The owner did not say which; the repository fits "which I have built".
- **Studio's own rule:** a new film there needs the line "APPROVAL NEEDED: what | why | cost | reply YES or NO", and no lip-sync, ever.
- **Tools used for the approved film:** `motion-reel` skill, ElevenLabs, source in `demo/reel/film4/`.

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| App | live and checked | `7c80b93` | not part of this work |
| Request to Gemini | sent 27 Dec | `CONSULT_REQUEST_np_promo_r1.md` and `LOOK_np_live_20261227.jpg` in `01_to_gemini`; copy in `docs/promo/` | the owner still has to tell Gemini to read it |
| Gemini's reply | not in yet | will be `REVIEW_PROMO_np_r1.md` in `02_from_gemini` | advice only. The earlier chat has an automatic check of that folder every two hours, and it reports to the earlier chat only. Look in the folder yourself |
| Screens of today's app | saved | `docs/promo/screens-27dec/` | from the live site, sample set-ups, no client data |
| Brief, concepts, script | not started | to go in `docs/promo/` | |
| Ad-film research | done, still useful | `docs/film/RESEARCH-ad-films.md` | Pandey: start from a truth people live; Dollar Shave Club: jokes on customers' pain; Binet and Field: feeling over facts |
| Old briefs, concepts, scripts, WhatsApp post | set aside | `docs/film/` | read for what the owner turned down, not as a base |
| Old films | set aside | `demo/` | do not share |

All of these are on the branch `claude/tender-hypatia-rtr0nw` of `r959qp5qwr-web/Next-plate`, not on the main branch. In a new chat, fetch that branch first, and bring these files into the branch the new chat is given.

## 11. Next steps
1. **Next action:** fetch the branch above, look for `REVIEW_PROMO_np_r1.md` in `02_from_gemini`, then show the owner three or four client problems in plain words (section 8 and Gemini's), with one recommended, and ask them to pick the one the story is about. If Gemini has not answered, go ahead without it and say so.
2. In the same message, ask for three to five WhatsApp messages in which clients ask about food, names removed.
3. Write the one-page brief (Gate 1) in `docs/promo/BRIEF.md` around the picked problem. Owner approves.
4. Three different ideas (Gate 2), each told from the person's side, with its first three seconds and its ending. Owner picks.
5. Script and shot list (Gate 3), read aloud, checked against the banned words and the claims table. Owner approves.
6. Produce (Gate 4), with the cost said first. Test with the sound off, with the sound on, and with a cold viewer who must be able to name the problem and what solved it.
7. Write the WhatsApp words to go with it. Share only as the sharing gates in section 8 allow.

## 12. Open questions ⚠️
Ask the first three now, as options to pick from. The others wait for their gate.
- Which problem leads? (candidates in section 8)
- Who is the first piece for: present clients (recommended, they can be sent the link now), new people, or both?
- What form: one film of 30 to 40 s (recommended to start), a few short ones, or a post?
- Keep the owner's voice and soft piano? (recommended: yes)
- Use the animation studio? (recommended: only for the cold-viewer test and editing checks)
- May the story name diabetes, weight or BP? India's Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954 lists diabetes and obesity among the conditions it restricts in advertising. Whether it reaches a meal-planning app was not settled by a quick search (text: https://www.indiacode.nic.in/indiacode/handle/123456789/1412). Ask the lawyer who reads the "I agree" words; until then, name no condition in anything shared with new people.
- The skill file `.claude/skills/promo-film/SKILL.md` still says "the product is the hero". May Claude change those lines to match rule 1? (recommended: yes)

## 13. Re-attach checklist
- [ ] This file, `handoff-next-plate-promo.md`
- [ ] The `Next-plate` repository, chosen when the new chat is opened: it holds the screens, the research and the promo method
- [ ] Google Drive switched on in the new chat: to read Gemini's reply. If it is off, attach `REVIEW_PROMO_np_r1.md`
- [ ] ElevenLabs switched on: only needed at Gate 4

---
<sub>Audit: 13/13 sections · 23 rules · 18 corrections · 37 data points · secrets removed: none found · generated by active-memory</sub>
