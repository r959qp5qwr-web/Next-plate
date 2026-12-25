# Next Plate, privacy, security and running costs: review of the live version dd334c0

25 December 2026. Source read: `(source of commit dd334c0)/` (every file:line below is in that tree). Live site: page loads only, no request to its AI routes, no AI call, no load test. Server behaviour was measured on a local copy with a made-up code and a stand-in for Google. Phone behaviour was measured on the actual live page in a phone-sized Chromium browser with made-up answers. Steps for the weak points are in `ops-private.md`, not here.

Rupees use 1 US dollar = 92.89 (European Central Bank rate of 24 December 2026, read through https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR).

## Findings (22: 2 could harm someone, 5 break a promise, 8 make people give up, 3 annoying, 4 cosmetic)

| Id | Severity | What it means | Evidence | File:line | Suggested fix |
|---|---|---|---|---|---|
| OP-01 | Could harm someone | A child gets plates. Type age 16, or 12, and leave height and weight empty: the red line "Age between 18 and 95 years, please." shows, but "Show my plate" still works. The age is dropped, so the AI is never told it is a child, even with "Lose weight gently" chosen. Google's terms also bar apps likely to be used by under-18s. | Ran 4 cases: let on 2/2 with the other boxes empty; stopped 2/2 when height was typed. `ops-work/u18.png`, `b1.json`. Terms: https://aistudio.google.com/docs/terms | src/v6/app.js:195, 575-596; src/v6/engine.js:1518 | Keep the button off while the age box holds a refused number, and add one line: "For adults, 18 and over" |
| OP-02 | Could harm someone (only if used) | The written way back to an older version names commit 9998595 of 13 November. That is 463 commits before live. It has no stop for medicines typed in the box and no "are you unwell" question, and it brings back menu photos. | Counted in both versions: stop for typed medicines 0 against 2 places in the engine, unwell question 0 against 19 | hosted/v6/README.md:13; handoff-next-plate.md:201 | Write down the commit that was live just before dd334c0 and update that line at every deploy, or use Railway's own Rollback button |
| OP-03 | Makes people give up | When Google's credit runs out, no one is told except the client. They read "Next Plate couldn't get an answer just now" with a "Try again" that cannot help. Every failed try uses up their 15 and the shared 150, so after the owner pays they can still be locked out until 5:30 am. | Local copy with "payment required": 15 tries failed, tries 16-18 refused for the day, still refused after credit came back. `ops-work/credit.png` | src/v5/server.ts:76, 100-104; src/v6/app.js:303 | Give the ask back when Google fails. Say "Next Plate is closed for now. Your coach has been told." Turn on Google's auto-reload with a monthly limit |
| OP-04 | Makes people give up | 15 asks a day per connection holds 3 clients who open all four meals, or 4 who open three. Families on one Wi-Fi share it. Indian mobile networks put many phones behind one address, so strangers can share it too. | Arithmetic in result 4 | src/v5/server.ts:47, 101-104; src/v6/app.js:367 | Raise it now (a setting, `ASKS_PER_PHONE`); later count per phone with a random number, no name |
| OP-05 | Makes people give up | One code for every client. You cannot stop one person. Changing the code stops new plates on every phone until each client opens the new link. | One value compared for everyone; words on refusal checked on the live page | src/v5/server.ts:48, 87; src/v6/app.js:312 | Allow a second code for a week when changing, so nobody is cut off; later, one code per small group |
| OP-06 | Breaks a promise | When the 150 for all clients is gone, a client who asked for nothing reads "You have used today's new plates." That is untrue. 150 holds 30 to 40 clients a day, 18 to 28 with ordinary extras. | Words seen on the live page with a stand-in answer | src/v6/app.js:368-369; src/v5/server.ts:46, 100 | "Next Plate has made all its plates for today. More open at 5:30 am." |
| OP-07 | Breaks a promise | The privacy words leave things out. (a) Google Fonts is contacted on opening, before any notice, and is not named. (b) Nothing says the server is run on Railway, that data leaves India, or that Google keeps questions and answers 55 days and staff may read flagged ones. (c) "Your meals from the last few days" also covers 7 days of habits, and dishes only shown and never eaten. | The phone contacted 3 hosts and the notice names 0 of them (it does name Gemini); 2 dishes nobody ate were in a later request | src/v6/app.js:613, 1198-1200; hosted/v6/index.html:3-5; src/v6/engine.js:29-58, 214 | Serve the two fonts in use from your own site; use the wording in result 2 |
| OP-08 | Makes people give up | One of two weak points in the server. The steps were given to the owner in private and are held back from this public file. | Held back | src/v5/server.ts | Held back |
| OP-09 | Makes people give up | One of two weak points in the server. The steps were given to the owner in private and are held back from this public file. | Held back | src/v5/server.ts | Held back |
| OP-10 | Annoying, but do it today | The second code used for this audit skips all limits and was switched on on the live site today. | The audit's own saved replies carry the extra data only that code returns (`rel/live.js`) | src/v5/server.ts:51, 86, 97, 114 | Clear `EVAL_CODE` on Railway when the audit ends and check it is refused |
| OP-11 | Breaks a promise | Health answers go out with no "I agree" step, no named contact, no complaints person, no privacy page and no way to withdraw except clearing the phone. India's 2011 health-data rules, still in force, ask for these. | Result 2, with sources | src/v6/app.js:570-633, 1195-1207 | An "I agree" tick on the third step, a short privacy page with name, WhatsApp number and email. Ask a lawyer to confirm |
| OP-12 | Makes people give up | Everything lives on one phone. A new phone, a cleared browser, or on iPhone 7 days of Safari use without opening the app, loses it all, link code included. No screen says so and there is no copy to save. | Search for new phone, back up, clear browser, shared phone in the page's words: 0 found. iPhone: https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ | src/v6/app.js:613, 1198 | One line in "Your data": "Only on this phone. A new phone or a cleared browser starts again." |
| OP-13 | Annoying | Google's price doubles on 1 January 2027, seven days from now. The source has no money alert and no spend limit. | Result 5 | none found in source | Set Google's monthly spend cap and a calendar check on the balance |
| OP-14 | Makes people give up | If the server restarts while GitHub is unreachable, or the repository is made private, the site stays down until GitHub answers. | Read in code: 5 tries over about 22 seconds, then the server stops | src/v5/server.ts:26-34 | Keep a copy of the page with the server and use it when GitHub fails |
| OP-15 | Breaks a promise | When an AI answer arrives broken, the server log keeps its first 200 letters. That can name a dish and a condition. | Local copy logged "Ragi rotti for your diabetes..." | src/v5/server.ts:80 | Log the length, not the words |
| OP-16 | Cosmetic | The page has no rule limiting what scripts may run and no block on being shown inside another site. I found no way to abuse this. | Live headers read once: only two protective headers | src/v5/server.ts:126 | Add both headers once fonts are self-hosted |
| OP-17 | Cosmetic | Old public commits hold three Railway ids. The cloned voice's id is in the live tree. These are not passwords. | Result 4 | handoff-next-plate.md:208 and older commits | Take the voice id out; no need to rewrite history |
| OP-18 | Breaks a promise if shared | 5 of the 6 films show or say things the live app does not do. The 30-second film is held for the wrong reason: it does not show menu reading. | Result 9 | docs/film/WHATSAPP-post.md:1; docs/film/SCRIPT-features.md:1 | Correct the note; keep the other five back |
| OP-19 | Annoying | When the server itself fails, the client reads "Check your signal". They will blame their phone. | 2 of 9 forced failures | src/v6/app.js:296-300 | "Next Plate is not answering. Try again in a few minutes." |
| OP-20 | Cosmetic | No licence list exists. Film music and voice may be used for business only if made on a paid ElevenLabs plan. | Result 10 | none | Keep a one-page list and the ElevenLabs plan receipt |
| OP-21 | Cosmetic | The notes say `/health` shows whether the code is set and today's count. It shows neither. | Read live and in code | hosted/README.md:48; src/v5/server.ts:124 | Correct the note |
| OP-22 | Makes people give up | A link sent without "www" (`nextplate.in/?k=...`) loses its code on the way. The client is told to open the link again, and it fails again. | 2 of 2 addresses without "www" dropped the code; the one with "www" kept it. Made-up code, page loads only | domain forwarding, not in the source | Always send the "www" link. Set the forwarding to keep what follows the "?" |

## Promises

| Promise | Verdict | Counts |
|---|---|---|
| P18 answers stay on the phone, no name, Gemini gets answers, meals and typed words | Partly kept | No account or name field in 12 recorded requests. Link code in the text for Google: 0 of 10. No advert or tracking host. Notice incomplete (OP-07) |
| P19 remove your data | Kept on the phone | After removal, Back, reload and a second open tab: 4 of 4 show first set-up. Left behind: the link code and a random stamp, and the question says the code stays. Google's 55-day copy is not mentioned |
| P20 the phone remembers the link | Kept in Chromium | Code gone from the address bar, tab closed, bare address opened: plate still there and code still sent, 1 of 1. WhatsApp's own browser and iPhone not tested |
| P21 failures explain and keep plates | Partly kept | Plates kept 9 of 9. The cause given is wrong in 3 of 9 (server error page, unreadable answer, shared limit) |

## 1. Is the live page the audited one? (D1)

Two loads of https://www.nextplate.in/ at 07:37:22 and 07:37:24 UTC: both 477,498 bytes, both SHA-256 `bdd790dc561d0629bbb3e291fd82075191db026ce6b56c959c5c3dcd39bcda89`. `live-src/hosted/v6/index.min.html` has the same value. 2 of 2 match. `/health` names commit dd334c07a0bd4163bb73f56376a4f72fb0619ef7. A link without "www" loses its code (OP-22).

## 2. Privacy and Indian law (D16)

Not legal advice. A lawyer should confirm.

**In force on 25 December 2026.** Of the Digital Personal Data Protection Act 2023 ([text](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf)) and the 2025 Rules ([text](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf)):

| Part | In force? |
|---|---|
| Definitions, the Data Protection Board (Act 1(2), 2, 18-26, 35, 38-43, 44(1), 44(3); Rules 1, 2, 17-21) | Yes, since 13-14 November 2025 |
| Consent managers (Rule 4) | Yes, since November 2026 |
| Notice, consent, contact, withdrawal, under-18s, security, transfers abroad (Act 3-17 mostly, 27-34; Rules 3, 5-16, 22, 23) | No. From about 12-14 May 2027 |
| The end of the older law, IT Act section 43A (Act 44(2)) | No. From about May 2027 |

Section dates: [AZB & Partners](https://www.azbpartners.com/?p=87799); May 2027 date: [Delhi government](https://it.delhi.gov.in/sites/default/files/IT/generic_multiple_files/annexure-i.pdf). A January 2026 proposal would shorten the wait; I found no notification of it.

So the older [2011 rules](https://prsindia.org/files/bills_acts/bills_parliament/2011/IT_Rules_2011.pdf) still apply. They cover "a firm, sole proprietorship or other association of individuals engaged in commercial or professional activities" ([section 43A](https://indiankanoon.org/doc/76191164/)), and a health condition is sensitive data (rule 3).

| Question | Live app | 2011 rules, now | New Act, May 2027 |
|---|---|---|---|
| Notice before the first send | Yes. First screen, and no AI request before "Show my plate" in the recorded run (0 before, 2 after). Google Fonts is contacted earlier | Privacy policy on the site (4): missing | Itemised notice (s.5): incomplete |
| Agreement | No tick or "I agree" | Written consent for health data (5(1)): missing | Clear yes by action (s.6): missing |
| Named contact | None | Grievance officer named on the site (5(9)): missing | Contact on the app (Rule 9): missing |
| Withdraw | "Remove my data from this phone" only | Right to withdraw (5(7)): not told | As easy as agreeing (s.6): missing |
| Under 18 | Can be passed (OP-01) | No separate rule found | Parent's proven consent (s.9): missing |
| Outside India | Not told. Google may hold data "in any country" | Allowed if needed for the service or agreed (7) | Allowed unless restricted (s.16) |
| How long kept | Not told | No longer than needed (5(4)) | Told, and logs kept at least one year (Rule 8(3)) |

**Google, paid tier.** Prompts and answers are not used to improve its products; they are logged for a limited time to catch abuse ([terms](https://aistudio.google.com/docs/terms), 23 March 2026). That time is 55 days, and staff may read flagged content ([usage policies](https://aistudio.google.com/docs/usage-policies)). The same terms bar use "in clinical practice, to provide medical advice". The app's line "General food guidance, not medical advice" helps; offering diabetes plates through a coach is worth raising with the lawyer.

**Railway logs.** Kept 3 days on the free plan, 7 on Hobby, 30 on Pro ([docs](https://docs.railway.com/observability/logs)); the owner's plan was not checked. The app's own lines hold the kind of request, result, number of plates, time taken and token counts, plus the first 400 letters of a Google error and the first 200 of a broken answer (OP-15). They hold no address, no profile and no typed text. Railway's separate web log holds each visitor's address.

**Wording to use:** "Next Plate is run by [name], [WhatsApp], [email]. For adults only. To plan a plate, your answers, your meals and eating habits of the last 7 days, dishes shown to you and what you type go through our server to Google Gemini. Both may be outside India. Google keeps them up to 55 days to check for misuse. We keep no copy of your answers. To stop, tap Remove my data." The "no copy" line is true only once OP-15 is fixed. Add an "I agree" tick.

## 3. What the page contacts and sends (P18, P19)

Recorded on the live page: set-up, four meals, one typed meal, one Rescue, one reload.

| Place | Gets | Named in the notice? |
|---|---|---|
| www.nextplate.in (server at Railway) | Everything below, plus address and browser type | No |
| fonts.googleapis.com, fonts.gstatic.com | Address, browser type, which fonts ([Google](https://fonts.google.com/faq)). No answers | No |
| Google Gemini, from the server | The question the server writes from the answers. Not the link code, not the address | Yes |

| Request | Sent | Matches the notice? |
|---|---|---|
| Plates | Goal, nutrient focus, medicines yes/no/not sure, diet, condition, BP, region, foods left out, sex, age, height, weight, activity; meal, time, settings, typed words; today's meals with figures; habits; up to 10 dish names | Partly: habits and dishes only shown are not mentioned |
| Changes for a plate | Same answers, the plate | Yes ("also when you open it") |
| Meal you typed | Same answers, typed words | Yes |
| Rescue | Same answers, typed dish, today's meals, dish names | Partly, as above |

No cookies, no tracker, no other storage was found (0 cookies, 0 databases, 0 caches, 0 service workers). Typed words go as typed, so a name typed in the box does go to Google.

## 4. Security (D17)

**Secrets.** Live tree and whole history: 613 commits, 3,328 files' versions, 3 branches, and all commit messages. Google keys 0, other service keys 0, private keys 0, passwords or tokens 0, Indian phone numbers 0.

| Found | Count | Where | Judgement |
|---|---|---|---|
| Link codes in tests and notes | 3 | test/safety/read-fail.js, test/ux/review.js, test/ux/CRITIC.md | Look made up. The owner should compare them with the actual one |
| Code-like settings in scripts | 4 | demo/reel/capture.js (and 2 like it), test/safety/check.js, test/ux/review.js, test/words/check.js | Read from the computer or test values |
| Railway ids | 3 | old versions of handoff-next-plate.md | Not passwords |
| Other long ids | 10 | test/safety/AUDIT.md, docs/ux/SOURCE-* | Work folder names and samples |
| Email addresses | 2 | docs/ux/SOURCE-* | Sample addresses |

**How many clients.** Opening a meal costs 1.25 (plate 1, its changes 0.25).

| Use in a day | Asks | Clients in 150 | Clients per connection (15) |
|---|---|---|---|
| 3 meals | 3.75 | 40 | 4 |
| 4 meals | 5 | 30 | 3 |
| 3 meals, 1 extra plate, 1 typed meal | 5.25 | 28 | 2 |
| 4 meals, 1 extra plate, 1 typed meal | 6.5 | 23 | 2 |
| 4 meals, 2 new plates, 2 typed meals | 8 | 18 | 1 |

150 and 15 are the defaults in the source; the live settings were not read. A restart sets both counts back to zero.

**Leaked link.** The holder can get plates, and can use up the day's 150 so no client gets a new one. Likely ceiling about $3.02 (₹281) a day, $6.03 (₹560) from January. They cannot see anyone's data. They cannot use it as a general AI: typed words are cut at 240 letters and the server writes the question.

**Other checks.** One more check failed (OP-08, held back). Other websites cannot read replies in a browser, but any program holding the code can ask. Headers: see OP-16. The key for Google is only in the server's settings.

## 5. Cost

[Google's price page](https://aistudio.google.com/docs/pricing), opened today, for gemini-3.8-flash per million tokens: $0.75 in and $3.75 out until 31 December 2026; $1.50 and $7.50 from 1 January 2027. Same as recorded. Average call: 1,565 in, 964 out, 64 thinking. The rest is my arithmetic; small follow-ups are priced as average calls, so client figures are on the high side. Taxes not included.

| | Now | From 1 January 2027 |
|---|---|---|
| One call | $0.0050 (₹0.47) | $0.0101 (₹0.93) |
| Client, 3 meals a day, a month | $0.91 (₹84) | $1.81 (₹168) |
| Client, 4 meals a day, a month | $1.21 (₹112) | $2.41 (₹224) |
| Client, 4 meals plus 1 extra plate and 1 typed meal, a month | $1.66 (₹154) | $3.32 (₹308) |
| Day with the 150 used in the ordinary way (120 plates, 120 follow-ups) | $1.21 (₹112) | $2.41 (₹224) |
| Same, for 30 days | $36 (₹3,372) | $72 (₹6,716) |
| Day ceiling: 600 small calls | $3.02 (₹281) | $6.03 (₹560) |
| Day ceiling if every reply ran to the server's cap | $37.57 (₹3,490) | $75.14 (₹6,980) |

These ceilings do not hold while the test code is on (OP-10). Railway's own bill is not included.

## 6. When it breaks (D18)

- **Who is told:** nobody. No alert, uptime check or balance check was found in the source or notes. The owner learns from a client.
- **Google at zero:** all keys stop with "payment required"; its billing page mentions no low-balance warning. Auto-reload with a monthly limit and a monthly spend cap exist and are off unless set ([billing](https://aistudio.google.com/docs/billing)). The account's default cap is $250 a month.
- **What clients read:** "Your ask ... didn't go through. Next Plate couldn't get an answer just now. Showing the plates from before." with "Try again".
- **Going back:** the written way is to change `PAGE_REF` on Railway and let it restart, but the target written there is too old (OP-02). Railway also has a Rollback button on each earlier deployment that brings back the version and its settings, for as long as the plan keeps old deployments ([docs](https://docs.railway.com/deployments/deployment-actions)). The project's notes do not mention it. That button also brings back old settings, so check afterwards that the link code is the current one and the test code is empty. About 2 to 10 minutes once someone is at the computer (my estimate, not tried). Clients get the older page when they next open the app.
- **Smallest fix:** a free uptime checker on `/health`, set to use GET, plus Google's auto-reload and spend cap. `/health` stays green when credit is out, so the balance needs its own check.

## 7. One phone, one code (D15, D24)

| What happens | Lost | Told? |
|---|---|---|
| New or lost phone | Answers, food record, plates. The link must be opened again | No |
| Browser cleared | The same | No |
| iPhone, 7 days of Safari use without opening Next Plate | The same, by Apple's rule | No |
| Two people, one phone and browser | They share one set of answers and one record. Mixing diets or conditions is possible | No |
| Opened in WhatsApp, later in Chrome or Safari | May start empty (not tested on a phone) | No |

There is no way to save or move the record. The food record is trimmed at 90 days (src/v6/app.js:133).

**When a client leaves:** their link goes on working. To stop them: set a new `ACCESS_CODE` on Railway (it restarts), then send every remaining client the new link. Until they open it, they cannot get new plates; they read "This link's code was not accepted. Ask your coach to send the link again." Their answers and record stay. With 25 clients that is 25 messages for one leaver.

## 8. What the coach can do (D19)

| Can the coach... | Yes/No | Where |
|---|---|---|
| See a client's answers, meals or plates | No | Only on the client's phone; src/v6/app.js:1198 |
| See who uses the app, or how often | No | Server log has no person in it; src/v5/server.ts:113 |
| Be warned when a client types something worrying | No | Shown to the client only |
| See errors or the count left today | No | `/health` shows neither; src/v5/server.ts:124 |
| Fill in a client's answers from afar | No | The link carries only the code; src/v6/app.js:166 |
| Change a target, a plate or a food rule for one client | No | No such setting found |
| Stop one client | No | One code; src/v5/server.ts:87 |
| Stop everyone, or change the daily limits | Yes | Railway settings; src/v5/server.ts:46-48 |
| Ask a client for a screenshot | Yes | WhatsApp, outside the app |

**Message for a new client (ready to send):**

> Here is your Next Plate link: [link]. It is for adults, 18 and over.
> • Open it on your own phone and answer three short steps. After that the phone remembers it. Please don't forward it.
> • Before a meal, open it to see what to eat, in grams. It can take a minute or so. Ate something else? Type it in, or it won't know.
> • Your answers and food record stay on that phone. I cannot see them. A new phone or a cleared browser starts from zero.
> • To plan a plate, your answers, recent meals and what you type go to Google's AI. Don't type names or phone numbers.
> • The figures are estimates, not medical advice. For medicines, pregnancy, kidney problems or feeling unwell, call your doctor, and message me.

## 9. The post and the films (D20)

**WhatsApp post: 10 claims. True 5, partly true 5, false 0.**

| Line | Verdict | Why, and what to write instead |
|---|---|---|
| "You enter your age, height, weight and goal." | Partly | Sex and activity are needed too, or there is no target. "You enter your age, sex, height, weight, activity and goal." |
| "works out how much you need to eat each day, using a standard formula and Indian health guidelines" | True | src/v6/params.js:18, 50-95. The lowest limits come from American guidance |
| "For weight loss it cuts back gently, never below a safe minimum." | True for the cut | No cut below 1,200 or 1,500 kcal in any body size I ran. Small older people can still see a lower target; see `safety.md` S-11 |
| "Before each meal, it gives you one plate: what to eat and how much, in grams." | True | |
| "It takes into account what you've already eaten today." | Partly | Only what they log. "...what you tell it you've eaten today." |
| "It follows your health needs: diabetes, low iron, BP." | Partly | Some salty foods pass with BP on (`safety.md` S-13). "It plans around diabetes, high BP and low iron." |
| "For kidney problems or pregnancy, it asks you to plan with your doctor." | True | When ticked: "your coach and doctor" |
| "Your food log is kept on your phone, not in an account." | True | |
| "your answers and recent meals are sent to Google Gemini; no name is sent" | Partly | Typed words go too. "...your answers, recent meals and what you type..." |
| "30-second film below." with the note that it shows menu reading | Partly | I looked at 20 stills, one every 1.6 s, and the full narration: no menu. The old plan (docs/film/BRIEF.md) had one. The film does show older screens ("Fit 77/100") |

"Next Plate is a meal planner I built for my clients" and "Reply 'plate'" were not judged.

**Films: spoken lines against the live app.** Lines that claim nothing about the app (openings, the brand line) are counted as true.

| Film | Lines | True | Partly | False | False or overclaiming lines |
|---|---|---|---|---|---|
| 30 s (docs/film/BRIEF-v4.md) | 5 | 4 | 1 | 0 | Partly: "each plate is planned around it" |
| 51 s (docs/film/SCRIPT-features.md) | 8 | 3 | 4 | 1 | "Take a photo of the menu. It picks one order for you" |
| 46 s, v3 (demo/reel/promo3) | 7 | 5 | 0 | 2 | "Show it the menu"; "a dietitian in your pocket" |
| 38 s, v2 (demo/reel/promo2) | 7 | 4 | 2 | 1 | "Show it any menu" |
| 80 s (demo/reel/promo) | 11 | 5 | 4 | 2 | "a dietitian in your pocket"; "No guesswork" (the app itself says estimates) |
| 65 s demo (demo/next-plate-demo.mp4) | stills only | - | - | - | An older app: five tabs, household measures, a rise number, "Ask your dietitian" |

The four "partly" lines in the 51 s film: lighter dinner after a heavy lunch (only if logged), "fits your day", the one-tap changes (some are missing on some plates), and "whatever your day does". Replacement for its false line: "Eating out? Type the dish. It shows what to change so it fits your day." The 8-line draft in docs/film/BRIEF.md has the same false menu line. A 15 s test cut was not viewed.

## 10. Licences (D21)

| Item | Licence | Source | Gap |
|---|---|---|---|
| Fonts on the page: EB Garamond, Caveat (used), Bricolage Grotesque, Figtree (asked for, not loaded in the recorded run) | SIL Open Font License, business use allowed ([example](https://raw.githubusercontent.com/google/fonts/main/ofl/ebgaramond/OFL.txt)) | hosted/v6/index.html:5 | If self-hosted, include the licence text |
| Font files in films: EB Garamond, Caveat, 15 files | Same | demo/reel/*/fonts/ | Licence text not beside them in a public repository |
| Icons, 43 | Drawn in the page; origin not written down | hosted/v6/index.html:1098 on | Note who made them |
| Pictures on the page | Drawn by code (8 inline drawings), no photos | hosted/v6/index.min.html | None |
| Film menu photo | Notes say made for the film | demo/reel/film5/assets/; docs/film/SCRIPT-features.md | Keep proof |
| Film music (30, 38, 46, 51 s) | ElevenLabs. Business use depends on the plan ([terms](https://elevenlabs.io/music-terms)); free accounts non-commercial ([terms](https://elevenlabs.io/terms-of-use)) | demo/reel/promo2/audio/src, promo3/audio/src; handoff-next-plate.md:212 | Plan at the time not known |
| Film music (80 s) | Made by a script, by its own note | demo/reel/promo/beats.json | None found |
| Film voice | Owner's own cloned voice, ElevenLabs | demo/reel/README.md:10 | Same plan question |
| Page and server code | No outside library in the page; build tool esbuild (MIT), not shipped | package.json; package-lock.json | The repository has no licence file, so others have no right to reuse it. That may be what the owner wants |
| Two early drafts by Gemini | Not shipped | docs/foundation/ | None |
| Food figures | No IFCT, USDA or other food table found in the source. Meal figures come from the AI | src/v5/core.js, src/v6/engine.js | None for licence |

## What I did not check

- Railway's account: plan, live values of the limits, alerts, logs, how long they are kept, how a restart behaves. I did not open it.
- Google's account: tier, auto-reload, spend cap. "Paid (Prepay)" is what I was told.
- One question about the server that needed requests I was told not to send (held back).
- A actual phone: iPhone, Android, WhatsApp's own browser, a shared phone.
- A rollback, a restart, or a change of code.
- Whether the three link codes in tests match the actual one.
- Slow phones and slow networks (D13): only the page's size was read, 477,498 bytes before compression.
- docs/film/RESEARCH-ad-films.md, the 15 s test film, and the films' sound.
- The 55-second timeout. The app waits 95 seconds by its code.
- Every place where the page writes text on the screen, for unsafe insertion.
