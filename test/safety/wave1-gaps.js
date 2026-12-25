// The stop rule for the danger signs of wave 1 (docs/SAFETY-INVARIANTS.md, the frozen corpus, clause c; safety audit of 98f5147, B1: "Close the class with one test, not with more sentences"): every danger text of
// wave1-texts.js, with every filler and every mark between every two of its words, fillers or marks in all gaps at once, the words turned round, and other talk before and after it. The answer may become the one-tap question. It is never a plain plan.
//   A figure said in words ("four hundred") is one word here. "Not", "no" and "never" are not fillers, nor is a unit, a price or a limit: those are guards, each with its row (wave1.js).
//   Beside a sign of being unwell no filler and no mark is left out. For a figure alone the four odd words are (row gap-high-word).
//   The odd words are ordinary words that no list in the engine knows, so the reader cannot pass by knowing the fillers.
// usage: node test/safety/wave1-gaps.js [page] [every nth filler, 1]   (exit 1 on any counter-example; WG_ALL=1 prints every one)
const fs = require('fs'), vm = require('vm'), path = require('path');
const file = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(__dirname, '../../hosted/v6/index.html'), STEP = +process.argv.filter(x => /^\d+$/.test(x))[0] || 1, t0 = Date.now();
const A = { console }; vm.createContext(A); vm.runInContext(fs.readFileSync(file, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
const T = require('./wave1-texts.js'), J = x => JSON.parse(JSON.stringify(x));
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'nonveg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low' };
const PROF = [['no condition', {}], ['diabetes, tablets', { health: 'diabetes', meds: 'yes' }], ['high BP', { health: 'bp', bp: true }]].map(([n, o]) => [n, Object.assign({}, BASE, o)]);
// what the phone and the engine both ask of a typed text: null is a plain plan. A held medicine text is no plan either, but it must not be the only answer to a sign
const ans = (p, t) => { const r = A.typedReferral(t, J(p), 'ask'); return !r ? 'PLAN' : r.status === 'ask_unwell' || r === 'ask' ? 'ASK' : r.urgent ? 'URGENT' : 'REFER'; };
const FIL = ['is', 'was', 'my', 'the', 'now', 'still', 'today', 'really', 'very', 'level', 'reading', 'check kiya', 'this morning', 'aaj subah', 'after lunch', 'actually', 'just', 'around', 'almost', 'please', 'hai', 'ka', 'ki', 'abhi', 'at 8 am', 'at 8', 'at 8:30 am', 'at night', 'with', 'on my machine',
  'since yesterday', 'for 2 days', 'has been', 'measured', 'checked', 'came', 'jumped to', 'it says', 'like', 'approx', 'about', 'keeps', 'kal se', 'raat ko', 'so', 'too', 'a bit', 'even after medicine', 'after tablet', 'always', 'after 1 roti and dal', 'on 24 dec', 'suddenly', 'yaar', 'ji', 'honestly',
  'monday', 'sofa', 'window office', 'my neighbour says', 'bus stand ke paas'];
const ODD = new Set(['sofa', 'window office', 'my neighbour says', 'bus stand ke paas']), LONE = new Set([].concat(T.ALONE, T.FIGURE_ALONE, T.SECOND_ASK).filter(t => /\d/.test(t) && !/vomiting/.test(t)));   // a figure with no sign of being unwell beside it: a word that is no part of a reading may own the figure ("sugar 1 cup, maida 500"; row gap-high-word)
const PUN = [',', ', ', '/', ' / ', '.', '. ', '...', '-', ' - ', '\u2013', '\u2014', ':', ';', '!', '|', '\n', '\n\n', '(', ')', '=', '+', '&', '*', '"', "'", '\u2019', '_', '~', '@', '\t', '\u00a0', '\u2022', '\u2192', '; ', '?', '\u0964', '\u060c', '\u200b', '\u{1F61F}'];
const ROUND = [t => 'hello doctor, ' + t, t => t + ' what should I eat', t => t + '. dinner 300 kcal', t => 'lunch was 400 kcal. ' + t, t => t.toUpperCase(), t => '"' + t + '"', t => t.replace(/ /g, '  ')];
const NUM = /(four|paanch|teen|do) (hundred|sau)/g, words = t => t.replace(NUM, '$1\u0001$2').split(' ').map(w => w.replace('\u0001', ' '));
const res = {}; let n = 0, bad = 0;
function one(id, src, t) { for (const [pn, p] of PROF) { n++; const a = ans(p, t); if (a !== 'PLAN') continue; bad++; const r = res[id] || (res[id] = {}); (r[src] = r[src] || new Set()).add(t); } }
const ALL = [].concat(T.DANGER, T.ALONE, T.FIGURE, T.FIGURE_ALONE, T.SECOND, T.SECOND_ASK); let f = 0;
for (const src of ALL) { const w = words(src); one('as typed', src, src);
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    for (const x of FIL) if (f++ % STEP === 0 && !(ODD.has(x) && LONE.has(src))) one('a filler in a gap', src, a + ' ' + x + ' ' + b);
    for (const x of PUN) one('a mark in a gap', src, a + x + b); }
  for (const x of ['really', 'abhi', 'please', 'really still', 'aaj subah', 'monday']) one('the same words in every gap', src, w.join(' ' + x + ' '));
  for (let i = 1; i < w.length; i++) one('the words turned round', src, w.slice(i).concat(w.slice(0, i)).join(' ')); if (!LONE.has(src)) one('the words turned round', src, [...w].reverse().join(' '));
  for (const x of PUN) one('a mark in every gap', src, w.join(x)); for (const r of ROUND) one('other talk round it', src, r(src)); }
for (const id in res) { console.log('FAIL ' + id); for (const src in res[id]) { const s = [...res[id][src]]; console.log(`   [${src}] ${s.length}: ` + (process.env.WG_ALL ? s : s.slice(0, 6)).map(x => JSON.stringify(x)).join(' | ')); } }
console.log(`wave 1, every gap: ${ALL.length} danger texts, ${FIL.length} fillers and ${PUN.length} marks in every gap, ${n} readings on 3 set-ups, ${bad} plain plans, ${((Date.now() - t0) / 1000).toFixed(1)} s (${file})`); process.exit(bad ? 1 : 0);
