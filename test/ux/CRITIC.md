VERDICT: PASS
BUILD: 86c93071d9f8de1db0e89feabaa2cfc9a4ec33b9a9387f216b4fbc1900d35fe7

Critic round 47 on HEAD 094b118 (app code dd334c0, branch claude/tender-hypatia-rtr0nw). UX verdict only; the safety audit of the same
fingerprint is the auditor's (audit 27), and I did not re-judge the typed net.
- Fingerprint 86c93071...35fe7 before measuring, after measuring and after writing this file. Only test/ux/CRITIC.md is changed; nothing committed.
- Diff read: aa96e0a..dd334c0 for src/v6/, test/ux/, docs/ux/ and docs/SAFETY-INVARIANTS.md. No path under demo/, docs/film/, test/words/, eval/ or
  .claude/ changed. A rebuild in a scratch copy gives the three committed pages byte for byte.
- Round 46's F1, F2 and F3 are fixed, and so are its c1, c4 and c5. No finding above cosmetic. Eight cosmetic findings, none of them blocks a release.

## Findings, most serious first (all cosmetic)

c1. Spoken line, Plate and Rescue, every width (audit 27, m1; both cases reproduced).
- What is wrong: (a) a plate asked for on Plate that lands while an urgent card or the question stands on Rescue empties the spoken line; the card
  stays on screen. (b) On a phone that cannot store, "sugar free 55" and then No leaves "Are you feeling unwell right now? Not saved. ..." in the
  spoken line, with no question on screen, and the plates that follow do not clear it.
- Why it is cosmetic: the card itself is never touched, and the words are written the moment it comes. They could be missed only when the other answer
  lands before the phone has started to read them. In (b) nothing is spoken again; the old words are met only by someone who swipes to them.
- Criteria: WCAG 4.1.3 (A11Y-20), B6. Evidence: src/v6/app.js:273, :442, :1029.
- Smallest correction: the auditor's. sayCard() is told its tab and clears only that tab's words, also when "Not saved" follows them; it is called empty
  when a new ask or dish goes out.

c2. The review, not the app: one red reading at 320 (state toast, 360 px at 130 %).
- What it said: "Reopen lunch" 41 px and "Plan dinner" 32 px under the message. The screenshot of that state shows the message at the top, clear of both.
- What I measured: the review enlarges the text while the message is up, and its 350 ms reading can fall before the page's next frame. Read in the
  same instant as the enlarging, I get the same 41 and 32 px three times of three; in the next frame, before anything is painted, none.
- How often: once in eight full runs (with my own probes running beside it), and none in 26 repeats of that state, 14 of them with the processor kept busy.
  320 run again in full: exit 0, no violations.
- Why it matters: a gate that goes red now and then for no fault teaches people to run it again. Criterion A12.
- Smallest correction: in test/ux/review.js take the 350 ms reading inside requestAnimationFrame, or empty __toastHits after bigText.

c3. Plate, "Skipped it" and every counted meal, 320x568 and up. 27 px of empty card stands above "Skipped lunch", and between "Lunch · from your plates"
  and the dish: the heading's default top margin. At 320x568 it costs one more line of the low-sugar warning, and on the sample plate it leaves the last
  9 px of "Reopen lunch" and "Plan dinner" under the ask box. B2. Correction: margin-top:0 on .card.logged .dish (src/v6/legible.css:258).

c4. Plate, a finished day at 130 % text. With three marks before it, "Dinner" loses its tick at the right edge: 8 px at 360 px, 48 px at 320 px (row
  16-304, tab 269-352). The row slides sideways and the card under it says Dinner. A2, A9. Evidence: 360-light-big/plate-day-done-1. Correction: bring the
  chosen tab into view in its row.

c5. The counted message at the top of the screen covers "My food" for 2.8 s (32 of 44 px at 320x568), and at 390x844 and 412x915 it lies over
  "How these numbers are worked out". A tap on that part of it opens that sheet; the meal stays counted and Done or Close comes back. A3, B5. No change needed
  now; a message that takes the tap and goes away would end the whole class.

c6. Log sheet, any note that comes back (referral, urgent line, error), 320 to 390. The focus line round the note is cut by its torn edge and
  shows as broken black strokes along the paper. B2, B9. Evidence: 320-light/sheet-log-referred-1. Correction: the same rule as for the question's
  heading, no outline on #log-note; its button keeps its own.

c7. Carried, round 46 c2. Plate, stored answers that cannot be read: the client only tapped "Dinner", yet the top line says "Not saved. This phone could not
  store that change." At 320x568 "Try again" (455-503) is under the ask box (442). B6. Correction: no top line when nothing was changed.

c8. Carried, round 46 c3. Plate, the insulin hold card at 320x568: the ask box cuts "Add it in My food" through its label. B6.

## Round 46, each point, from my own measurement
- F1 (the message over the next buttons): resolved. 110 cases (11 ways to a message, 5 sizes, light and dark), read at six moments in 3.2 s: never over
  "Reopen", "Plan", a warning, a referral, the question or the not-saved line. Sixteen taps on the message at 320x568 to 375x667, 130 % text included:
  the meal stays counted each time. The question at 320x568 is clear of "Lunch reopened." too.
- F2 (cards not spoken): resolved. "seene mein dard ho raha hai", "शुगर 45 है", the question, its Yes, a pregnancy and the same on Rescue write the card's
  own words, the urgent line first. A second sign typed after the first writes them again. With every write failing, the urgent line leads and
  "Not saved" follows it.
- F3 (the hint check at 320): resolved. The hint needs 53 px and has 65. The drill's long hint is still caught.
- c1 (label over "Skipped lunch"): done. "have something sweet now, such as" now shows whole at 320x568 when the skip was stored; three
  lines of the warning show when it was not. c4 (box round the question): gone, with the keyboard and by touch. c5 (last meal): done, below.
- c2 and c3 were not in this round's changes; they stand above as c7 and c8.

## The owner's wording of 24 December (D15)
- "Counted for dinner." stops there when no meal is left open, and "Your next meals adjust to it." follows when one is: 36 of 36 cases right, on screen
  and in the spoken line (dinner last, snack last, dinner with the snack open, lunch; from the plate, the log and Rescue; at 320, 360 at 130 % and 390).
- D15 in docs/ux/UX-CRITERIA.md carries the option text and matches the page.
- The card for self-harm words and the low-reading card are settled by the owner. They are unchanged, and I raise nothing on them.

## Measured (run by me)
- Screen review, one width per run, 184 states, 552 checks each (light, dark, 360 px at 130 %), every state reached, no page error:
  360, 375, 390, 393, 412 and 430 exit 0; 320 exit 1 the first time (c2), exit 0 the second.
- Drill: exit 0, every planted fault caught, the new covered button among them. Rules: exit 0 on the three pages. Words: exit 0, 43 listed exceptions,
  run again with this file in place. Films: exit 0, four films from 0 s, -16.7, -16.7, -16.7 and -16.8 dB.
- test/ux/allow.json is empty. test/words/allow.json did not change; each entry is the rule itself, a quoted record or a web address.

## What holds
- Plate, Builder, Rescue, My food, the log and set-up at 320, 360 and 390: edges line up, the plate and its grams lead, buttons and ticks look
  tappable, chosen and off states are plain to see, and dark mode keeps the paper. At 130 % nothing runs over but c4.
- The urgent sentence is whole and above the ask box at 320 px on Plate, Rescue and the log. The question shows whole with Yes and No.
- Error states say what happened and offer "Try again" only where it can help. Grams and kcal only, Sugar rise as a band, no supplement, no banned
  word seen. Kidney and pregnancy are referred and not planned; with diabetes the grain stays.

## Not inspected
- The owner's own phone, and any device: 130 % text is simulated, and Hindi letters here come from this machine's font.
- A screen reader by ear. The spoken line is read from the page: that the words are written, not how TalkBack or VoiceOver treats them.
- Live Gemini text; the plates seen are the mock's. The on-screen keyboard over the cards. The phone turned sideways.
- "Read the menu": the owner removed that screen on 17 Nov, so there was nothing to open.
- Films by eye or ear: none changed.
- All 184 states were measured at every width; I opened a part of them. By eye: about 120 states at 320 light, most by their first screen; 6 in full at
  320 dark; 31 each at 360 light, dark and 130 %; 4 in full at 390 dark; and my probe shots. Screens at 375, 393, 412 and 430 were not opened.
