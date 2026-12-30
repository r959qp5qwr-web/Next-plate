VERDICT: PASS
BUILD: 2fbc12188bbee159e577d32c6cdb03b12496ae28b5cf62b484b710647d0be256

Critic round 65 on HEAD f9b6efb (branch claude/quirky-cerf-36q4gr). Promo film r8 with the new part voiced, 45.5 s: PASS. The sound is measured and machine-transcribed, not heard.

## Must fix
None.

## Cosmetic
c1. docs/promo/film-r8/README.md, last line: "the sound files are not in this repository" is no longer true of learns.mp3, which is. Smallest correction: "The saved answers and the mixed sound files are not in this repository; the new take, learns.mp3, is."
c2. The same README says the piano is the first film's own. True, but it does not say that sound.sh now turns it down by 27 % (2.7 dB) from 0:18 to 0:32. Worth half a sentence.
c3. "Dinner is something else" ends at 0:26.5 and the next phrase starts at 0:27.5: a 1.0 s pause, with the piano playing. It follows the picture. No change needed.
c4. Round 64's c2 to c5 (page changes, rajma not pictured, lauki chana dal twice, the falling card) stand, as the picture is the same.

## Checked and good
- Picture: the video streams of both voiced files have the same MD5 as the files passed in round 64 (large f5e880d1..., small be2529ec...).
- Both files decode with no errors, 45.5 s. Loudness -16.0 LUFS in both, peaks -3.3 and -3.2 dBFS. Both carry the current sound.wav.
- Words: a speech recogniser read all seven phrases as in the script, none missing, repeated or clipped ("Dinners" came out as "Dinner's" or "dinner is", which sound alike). It was run on the take and on the finished film.
- Placement (measured voice, against the caption and picture):
  - It learns as you eat: 18.67 to 19.94, under the headline.
  - Dinners running late? 20.54 to 21.48; It plans for that: 21.87 to 22.81. Caption 20.4 to 23.5; the "dinners run late" note is up at 22.0.
  - Rajma at lunch? 23.97 to 24.82; Dinner is something else: 25.23 to 26.51. Caption 23.8 to 27.2; the palak toor dal plate is lifted during the second phrase.
  - Passed over a dish on two days? 27.54 to 29.11; It leaves it out: 29.52 to 30.38. Caption 27.5 to 31.7; the cross-out (28.2 to 28.7) falls in the first, the new plate rises (29.7) in the second.
- Voice over piano in the finished mix: 5.7 to 8.4 dB in the new part, 7.5 to 10.9 dB in the scenes before it, 1.2 to 7.2 dB after it. In the speech range (300 to 4000 Hz) 6.0 to 12.3 dB, against 4.3 to 9.6 dB before. So about level with the old scenes: slightly less over the whole range, slightly more where speech is.
- Phrase edges: every cut falls in the gaps between phrases (at or below -43 dBFS), with 20 ms fades. The largest sample step at any edge is 0.0004, against 0.2 within speech: no click.
- Pitch of the new phrases: 106 to 151 Hz; the old lines 114 to 153 Hz. This fits the same voice but does not prove it.
- README table and handoff note agree with the script, the timings and the owner's two answers of 30 December, apart from c1.
- Words check passes; the films check passes (it covers the four older films, not this one).

Not inspected: sound by ear (tone, warmth, stress, whether the new lines match the old in feeling); that the take came from voice "Mine" (the notes say so); app screens and drill, review and rules (no app file changed); a phone in the hand; the live app.
