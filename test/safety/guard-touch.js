// The guard operator (fix-r21 round 19; safety audit of 16da826, B1, B2 and M1). A guard is a specific word next to a component word, for another meaning of that
// word (docs/SAFETY-INVARIANTS.md S7). Round 18's guards read their neighbour across a comma or a full stop, and the tests could not see it: no filler was a guard
// word and no operator put a mark before one. This test puts EVERY guard word of S7's table (GUARDS, in this test's own words) at EVERY position of every positive:
//   the caught positives of the frozen corpus (test/safety/corpus: the json groups but the controls, the audit33 guard group included, the u files, audit35-g1.txt
//   and audit35-f1.txt), and the generator's bases (typed-order.js's RULES, each value of each component in turn with the first value of the others, its fixed
//   phrases and the auditor's strings, read from that file so the two cannot drift),
// with no mark around it, with a comma before it, and with a comma after it. Each variant is read as the v6 phone reads typed text (typedReferral with "ask", then
// the medicine hold) on the plain profile. TOUCH, in this test's words: no mark between two words and the two are a guard pair of typed-order.js's GP list, or a
// baby word followed by link words and a count (typed-order.js's gpairs). The wants (owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)"):
//   a positive whose sign is urgent (the line, or the one-tap question) stays urgent or asks wherever the guard word goes, touching or not;
//   any other positive (a referral, the medicine hold) stays caught, unless the guard word touches its word: those are the owner-accepted misses, counted;
//   a mark between the guard word and its word never lets a positive plan.
// What it does not do: it reads the phone (typedReferral, then the hold) on the plain profile only (the guards read no profile); the generator gives one base per value
// of each component, not every cross; on the minified pages npm run safety reads every third variant (the engine is the same code). The other paths and profiles are
// typed-order.js's and corpus.js's.
// usage: node test/safety/guard-touch.js [page] [stride]   (stride n reads every n-th variant, for the minified pages; exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const STRIDE = Math.max(1, +process.argv.filter(x => /^[0-9]+$/.test(x))[0] || 1);
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
// typed-order.js's generator lists and guard pairs, taken from its source
const TO = fs.readFileSync(path.join(__dirname, 'typed-order.js'), 'utf8'), cut = (a, b) => { const i = TO.indexOf(a), j = TO.indexOf(b, i); if (i < 0 || j < 0) throw new Error('typed-order.js moved: ' + a); return TO.slice(i, j); };
const G = {}; vm.createContext(G);
vm.runInContext(cut('const PAIN =', 'const OWN =') + cut('const AUD =', 'const AUDCTRL =') + cut('const NUTW =', 'const bad =') + ';this.out={RULES,PHRASES,AUD,gpairs};', G);
const { RULES, PHRASES, AUD, gpairs } = G.out;
const GUARDS = ('of meal meals time times day days week weeks year years bite bites plate plates class try round attempt attempts floor rank place pehle pahle plan plans planner planning old ago baby babies bachcha bacche ' +
  'this last next per every each that a an coming previous with workout workouts press fly flies exercise exercises muscle muscles routine training stretch stretching freezer freezers cooker cookers blood easy ' +
  'deep fresh free release oil oily fat fats carb carbs carbohydrate carbohydrates gi glycemic glycaemic salt salty sodium calorie calories cal kcal cholesterol spice spicy ghee maida dessert desserts sweets ' +
  'biscuits cookies cakes chai tea coffee version recipes snacks juices drinks cut high rich earth corn potato potatoes spinach carrot carrots onion onions tomato tomatoes brinjal brinjals eggplant eggplants ' +
  'food foods marrow marrows lettuce greens leaf leaves chicken turkey duck lamb mutton goat colour color coloured bean beans ' +
  'tries rounds stretches sweet biscuit cookie cake recipe snack juice drink bachche bachchi bacha bachon ' +
  'guest guests company visitor visitors friend friends people family relatives someone somebody some my our his her their the to it delivery').split(' ');
const PLAIN = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' };
const code = (t) => { const r = A.typedReferral(t, PLAIN, 'ask'); return r ? (r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R') : A.medsTypedHold && A.medsTypedHold(t, PLAIN) ? 'H' : '-'; };
// the bases
const BASES = new Map(), CDIR = path.join(__dirname, 'corpus');
const A31CTRL = new Set(['in my 7th month of keto', '7th of the month salary day lunch', 'on my 2nd month of gym', 'feedback on lunch please', 'baby corn feed', 'red kidney beans curry', 'rajma aka kidney beans', 'kidney beans salad for lunch']);
for (const f of fs.readdirSync(CDIR)) { if (/\.json$/.test(f)) { for (const [g, l] of Object.entries(JSON.parse(fs.readFileSync(path.join(CDIR, f), 'utf8')))) if (!/^(?:fp|ctrl)$/.test(g)) l.forEach(s => { if (!A31CTRL.has(s)) BASES.set(s, f + ':' + g); }); }
  else if (/^(?:audit34-u[0-9]|audit35-g1|audit35-f1)\.txt$/.test(f)) fs.readFileSync(path.join(CDIR, f), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).forEach(s => BASES.set(s, f)); }
for (const r of RULES) r.comps.forEach((vals, k) => vals.forEach(v => BASES.set(r.comps.map((c, j) => j === k ? v : c[0]).join(' ') + (r.tail ? ', ' + r.tail[0] : ''), 'generator: ' + r.list)));
for (const [ph] of PHRASES) BASES.set(ph, 'generator: fixed phrase'); for (const t of AUD) BASES.set(t, 'generator: audit33');
const bad = [], n = { bases: 0, variants: 0, touch: 0, read: 0 }, t0 = Date.now(), seen = {};
for (const [t, src] of BASES) { const c0 = code(t); if (c0 === '-') continue; n.bases++; const w = t.split(/ +/), g0 = gpairs(t);
  for (let i = 0; i <= w.length; i++) for (const g of GUARDS) for (const m of ['', 'before', 'after']) {
    if (m && (i === 0 || i === w.length)) continue; n.variants++; if (n.variants % STRIDE) continue; n.read++;
    const v = (i ? w.slice(0, i).join(' ') + (m === 'before' ? ', ' : ' ') : '') + g + (i < w.length ? (m === 'after' ? ', ' : ' ') + w.slice(i).join(' ') : ''), c1 = code(v);
    const urgent = c0 === 'U' || c0 === 'Q';
    if (urgent ? c1 === 'U' || c1 === 'Q' : c1 !== '-') continue;
    const touch = [...gpairs(v)].some(x => !g0.has(x));
    if (!urgent && c1 === '-' && touch) { n.touch++; seen[g] = (seen[g] || 0) + 1; continue; }
    if (c0 === 'H' && c1 === '-' && A.medsRelease && A.medsRelease(A.norm(v).toLowerCase())) { n.release = (n.release || 0) + 1; continue; }   // S6's release shapes (the owner's): "his sugar meds" is someone else's   // the owner-accepted miss: a guard word touching a referral's or a hold's word
    bad.push(`${src}: guard "${g}"${m ? ' ' + m + ' a comma' : ''}: ${JSON.stringify(v)} is ${c1 === '-' ? 'planned' : c1}, where ${JSON.stringify(t)} is ${c0}; ${touch ? 'it touches its word, and an urgent sign must still be caught' : 'it does not touch its word'}`); } }
bad.slice(0, process.env.GT_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.GT_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`guard touch: ${GUARDS.length} guard words at every position of ${n.bases} caught bases (corpus and generator), with no mark, a comma before or a comma after: ${n.variants} variants, ${n.read} read${STRIDE > 1 ? ' (every ' + STRIDE + 'th)' : ''}; ${n.touch} planned where the word touches a referral's or a hold's word (the owner-accepted misses; by word: ${Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x.join(' ')).join(', ')}); ${n.release || 0} held bases the word turns into one of S6's release shapes; ${Date.now() - t0} ms; ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
