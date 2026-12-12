// The guard operator and the touch (fix-r21 round 19; round 20: safety audit of c2ec18a, B1 and M1). A guard is a specific word next to a component word, for another
// meaning of that word (docs/SAFETY-INVARIANTS.md S7). It may act only where it TOUCHES its word. The touch, in this test's own table (never the page's tokens; round 21:
// the characters the page's norm() deletes or turns into a space or a hyphen are found by asking norm(), see below):
//   a touch is whitespace (a space, a tab, a no-break space, a narrow no-break space, the other Unicode spaces) or ONE hyphen (-, U+2010, U+2011) with a letter or a digit
//   on both sides; every other character the box takes is a boundary: every ASCII punctuation mark (a spaced or doubled hyphen too), the en, em, figure and minus dashes
//   and the horizontal bar, the full-width forms, a line break, a zero-width space, joiner or non-joiner, a word joiner, a soft hyphen; round 21 (safety audit of
//   4acaf3a): every other character norm() deletes, and every character that is not whitespace or one of the three hyphens that norm() makes a space or a hyphen.
// The box: the ask box and the dish box are text inputs and the log box a textarea (src/v6/app.js); none filters a character, so every character above can be typed
// (a text input drops a line break; the textarea keeps it).
// This test puts EVERY guard word of S7's table (GUARDS, in this test's own words) at EVERY position of every positive (the caught positives of the frozen corpus, and
// typed-order.js's generator bases, read from that file), first with a space on both sides (phase 1). Where that variant is planned or weaker than its base (the
// critical variants), the guard word is put again with each separator of the table on each side (phase 2: the dashes, the comma and the spaced hyphen on every critical
// variant; the whole table on the first three critical variants of each guard word and side, and twelve more of the table in turn on every other); and a stride of the other variants gets the dashes too (phase 3).
// The wants, read with the table: where the guard word touches no word of a component (a boundary on the side it would touch), the variant is caught as its base is
// (the line stays the line; a question stays a question or the line; a referral stays a referral or the line; the hold stays caught). Where it touches, an urgent base
// stays the line or asks (owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)"), and any other base stays caught UNLESS the touch is a named S7 row:
// test/safety/corpus/accepted-rows.json (each row: its S7 text and the word pairs it names; per-row counts printed). A touching guard that is no named row fails.
// Each variant is read as the v6 phone reads typed text (typedReferral with "ask", then the medicine hold) on the plain profile.
// usage: node test/safety/guard-touch.js [page] [stride]   (stride n reads every n-th phase 1 variant, for the minified pages; exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const STRIDE = Math.max(1, +process.argv.filter(x => /^[0-9]+$/.test(x))[0] || 1);
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
// typed-order.js's generator lists, taken from its source
const TO = fs.readFileSync(path.join(__dirname, 'typed-order.js'), 'utf8'), cut = (a, b) => { const i = TO.indexOf(a), j = TO.indexOf(b, i); if (i < 0 || j < 0) throw new Error('typed-order.js moved: ' + a); return TO.slice(i, j); };
const G = {}; vm.createContext(G);
vm.runInContext(cut('const PAIN =', 'const OWN =') + cut('const AUD =', 'const AUDCTRL =') + ';this.out={RULES,PHRASES,AUD};', G);
const { RULES, PHRASES, AUD } = G.out;
const GUARDS = ('of meal meals time times day days week weeks year years bite bites plate plates class try round attempt attempts floor rank place pehle pahle plan plans planner planning old ago baby babies bachcha bacche ' +
  'this last next per every each that a an coming previous with workout workouts press fly flies exercise exercises muscle muscles routine training stretch stretching freezer freezers cooker cookers blood easy ' +
  'deep fresh free release oil oily fat fats carb carbs carbohydrate carbohydrates gi glycemic glycaemic salt salty sodium calorie calories cal kcal cholesterol spice spicy ghee maida dessert desserts sweets ' +
  'biscuits cookies cakes chai tea coffee version recipes snacks juices drinks cut high rich earth corn potato potatoes spinach carrot carrots onion onions tomato tomatoes brinjal brinjals eggplant eggplants ' +
  'food foods marrow marrows lettuce greens leaf leaves chicken turkey duck lamb mutton goat colour color coloured bean beans ' +
  'tries rounds stretches sweet biscuit cookie cake recipe snack juice drink bachche bachchi bacha bachon ' +
  'guest guests company visitor visitors friend friends people family relatives someone somebody some my our his her their the to it delivery').split(' ');
// ---- the character table (this test's own) ----
const HYPH = ['-', '\u2010', '\u2011'];
const ASCIIP = [...'!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~'];
const UDASH = ['‒', '–', '—', '―', '−', '﹘', '﹣', '－'];
const FULLW = ['，', '．', '：', '；', '！', '？', '（', '）', '／', '、', '。', '＂', '＇'];
const SPACES = ['\t', ' ', ' ', ' ', ' ', ' ', '　'];
// every character norm() deletes, or turns into a space or a hyphen without being whitespace or one of the three hyphens (round 21; safety audit of 4acaf3a, the
// invisible marks): asked of the page's own norm(), one BMP character at a time between two letters, never listed by hand; each is a boundary (not in the touch set).
// Deleted: the zero-width space, joiners, word joiner, BOM and soft hyphen, the bidi marks, the variation selectors, the fillers and the Latin combining marks. A space:
// the spacing accents and overlines. A hyphen: the dashes and the superscript and subscript minus
const ZW = [], ZSP = [], ZHY = []; for (let c = 0; c < 0x10000; c++) { if (c >= 0xD800 && c <= 0xDFFF) continue; const ch = String.fromCharCode(c), x = A.norm('a' + ch + 'b');
  if (x === 'ab') ZW.push(ch); else if (x === 'a b' && !/\s/.test(ch)) ZSP.push(ch); else if (x === 'a-b' && HYPH.indexOf(ch) < 0) ZHY.push(ch); }
for (const c of ['\u200B', '\u200C', '\u200D', '\u2060', '\uFEFF', '\u00AD', '\u200E', '\u034F']) if (ZW.indexOf(c) < 0) throw new Error('norm() no longer deletes U+' + c.charCodeAt(0).toString(16));
// the phone reads each as a boundary: a deleted one as a boundary and as gone (typedText marks it U+E001), one made a space as a boundary that the frame layer reads as a
// space (U+E002), one made a hyphen as a dash (U+E000); a character the page leaves unmarked would read as a touch
const ZWOUT = ZW.filter(c => A.typedText('a' + c + 'b').indexOf('\uE001') < 0).concat(ZSP.filter(c => A.typedText('a' + c + 'b').indexOf('\uE002') < 0), ZHY.filter(c => A.typedText('a' + c + 'b').indexOf('\uE000') < 0));
const BREAKS = ['\n', '\r\n', ' '];
// a separator: [label, text put between the two words, 'touch' | 'boundary']
const SEPS = [];
for (const s of SPACES) SEPS.push(['U+' + s.charCodeAt(0).toString(16).padStart(4, '0'), s, 'touch']);
for (const h of HYPH) { SEPS.push(['glued ' + (h === '-' ? '-' : 'U+' + h.charCodeAt(0).toString(16)), h, 'touch']); SEPS.push(['spaced ' + (h === '-' ? '-' : 'U+' + h.charCodeAt(0).toString(16)), ' ' + h + ' ', 'boundary']); }
SEPS.push(['--', ' -- ', 'boundary'], ['glued --', '--', 'boundary'], ['- at an edge', ' -', 'boundary'], ['edge -', '- ', 'boundary']);
for (const c of ASCIIP.concat(UDASH, FULLW, ZSP, ZHY.filter(c => UDASH.indexOf(c) < 0))) { if (c === '-') continue; const l = c.charCodeAt(0) < 128 ? JSON.stringify(c) : 'U+' + c.charCodeAt(0).toString(16).padStart(4, '0'); SEPS.push(['glued ' + l, c, 'boundary'], ['spaced ' + l, ' ' + c + ' ', 'boundary']); }
for (const c of ZW) SEPS.push(['U+' + c.charCodeAt(0).toString(16).padStart(4, '0'), c, 'boundary']);
for (const c of BREAKS) SEPS.push([JSON.stringify(c), c, 'boundary']);
const MAIN = SEPS.filter(s => ['spaced -', '--', 'spaced U+2013', 'spaced U+2014', 'glued U+2014', 'glued U+2013', 'glued ","', 'spaced U+2212'].includes(s[0]));   // the dashes and the comma
if (MAIN.length !== 8) throw new Error('the main separators moved');
// ---- the named S7 rows ----
const ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows.filter(r => r.pairs).map(r => ({ id: r.id, s7: r.s7, n: 0, urgent: !!r.urgent, plan: !!r.plan,
  pairs: r.pairs.map(([x, y, links]) => [new RegExp('^(?:' + x + ')$', 'i'), new RegExp('^(?:' + y + ')$', 'i'), links ? new RegExp('^(?:' + links + ')$', 'i') : null]), unless: r.unless ? new RegExp(r.unless, 'i') : null }));
// the words of a variant and the touches between them, read with this test's table: an array of words, and touch[i] true when word i and word i+1 touch
// (a base's own word may carry a mark: "months," is the word "months" and a boundary after it; "7mahine" is a count and a month word that touch; a possessive 's is its word)
const words = (parts) => { const w = [], touch = []; let next = true, gi = -1;
  for (const [txt, sep, isg] of parts) { if (isg) gi = w.length; const m = /^([^a-z0-9]*)(.*?)([^a-z0-9]*)$/.exec(txt.toLowerCase().replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'").replace(/'s\b/g, '')); let t = w.length ? sep === 'touch' && next && !m[1] : null;   // a typographic apostrophe is an apostrophe
    const core = m[2] ? m[2].split(/[^a-z0-9']+/).filter(Boolean) : [];
    for (const c of core) { const d = /^([0-9]+)([a-z]+)$/.exec(c); for (const x of d ? [d[1], d[2]] : [c]) { if (w.length) touch.push(t === null ? false : t); w.push(x); t = true; } }
    next = !m[3]; }
  return { w, touch, gi }; };
// the named row a touching pair is: the guard word g at index gi of w; a pair (w[gi-1], g) or (g, w[gi+1]) that touches, or a baby word, link words that touch, a count
const rowFor = (v, w, touch, gi, urgent) => { for (const r of ROWS) { if (r.urgent !== !!urgent || r.unless && r.unless.test(v)) continue;
  for (const [x, y, links] of r.pairs) { if (!links) { if (gi > 0 && touch[gi - 1] && x.test(w[gi - 1]) && y.test(w[gi])) return r; if (gi + 1 < w.length && touch[gi] && x.test(w[gi]) && y.test(w[gi + 1])) return r; }
    else for (let a = 0; a < w.length; a++) { if (!x.test(w[a])) continue; let b = a + 1; while (b < w.length && touch[b - 1] && links.test(w[b])) b++; if (b < w.length && touch[b - 1] && y.test(w[b]) && (a === gi || b === gi)) return r; } } }
  return null; };
const PLAIN = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' };
const code = (t) => { const r = A.typedReferral(t, PLAIN, 'ask'); return r ? (r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R') : A.medsTypedHold && A.medsTypedHold(t, PLAIN) ? 'H' : '-'; };
const caught = (c0, c1) => c0 === 'U' ? c1 === 'U' : c0 === 'Q' ? c1 === 'Q' || c1 === 'U' : c0 === 'R' ? c1 === 'R' || c1 === 'U' : c0 === 'H' ? c1 !== '-' : true;
// ---- the bases ----
const BASES = new Map(), CDIR = path.join(__dirname, 'corpus');
const A31CTRL = new Set(['in my 7th month of keto', '7th of the month salary day lunch', 'on my 2nd month of gym', 'feedback on lunch please', 'baby corn feed', 'red kidney beans curry', 'rajma aka kidney beans', 'kidney beans salad for lunch']);
for (const f of fs.readdirSync(CDIR).sort()) { if (/\.json$/.test(f) && /^audit/.test(f)) { for (const [g, l] of Object.entries(JSON.parse(fs.readFileSync(path.join(CDIR, f), 'utf8')))) if (!/^(?:fp|ctrl)$/.test(g)) l.forEach(s => { if (!A31CTRL.has(s)) BASES.set(s, f + ':' + g); }); }
  else if (/^(?:audit34-u[0-9]|audit35-g1|audit35-f1)\.txt$/.test(f)) fs.readFileSync(path.join(CDIR, f), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).forEach(s => BASES.set(s, f)); }
for (const r of RULES) r.comps.forEach((vals, k) => vals.forEach(v => BASES.set(r.comps.map((c, j) => j === k ? v : c[0]).join(' ') + (r.tail ? ', ' + r.tail[0] : ''), 'generator: ' + r.list)));
for (const [ph] of PHRASES) BASES.set(ph, 'generator: fixed phrase'); for (const t of AUD) BASES.set(t, 'generator: audit33');
// ---- the run ----
const bad = ZWOUT.map(c => `typedText() does not mark U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}, which norm() deletes or makes a space or a hyphen: it would read as a touch`), n = { bases: 0, p1: 0, read: 0, critical: 0, p2: 0, p3: 0, excused: 0, release: 0, bySep: {} }, t0 = Date.now(), firstK = {};
// a variant: the base's words with g at position i; sl and sr the separators left and right of g ([text, class]); the touch is read from the table
const build = (bw, i, g, sl, sr) => { const parts = []; for (let k = 0; k < bw.length; k++) { if (k === i) parts.push([g, k ? sl[1] : null, true]); parts.push([bw[k], k === i ? sr[1] : k ? 'touch' : null]); } if (i === bw.length) parts.push([g, sl[1], true]);
  let t = ''; for (let k = 0; k < bw.length; k++) { if (k === i) t += (k ? sl[0] : '') + g + sr[0]; else if (k) t += ' '; t += bw[k]; } if (i === bw.length) t += sl[0] + g; return { t, ...words(parts) }; };
const SP = [' ', 'touch'];
const judge = (src, base, c0, v, label) => { const c1 = code(v.t); if (caught(c0, c1)) return true; const urgent = c0 === 'U' || c0 === 'Q';
  const touchesL = v.gi > 0 && v.touch[v.gi - 1], touchesR = v.gi + 1 < v.w.length && v.touch[v.gi];
  if (urgent && c1 === 'Q') { const r = rowFor(v.t, v.w, v.touch, v.gi, true); if (r) { r.n++; n.excused++; return false; } }   // a guard that touches an urgent sign, as the named row's pairs say: the question (owner, 2 Dec)
  if (!urgent) { const r = rowFor(v.t, v.w, v.touch, v.gi); if (r) { r.n++; n.excused++; return false; } }
  // a unit after a low reading: the number is not a reading at all (owner, 11 Dec, Decision 1: "not bare numbers, grams, ml, rupees, minutes, ages, percentages, or
  // sugar 30 g limit", with 0 new referrals on NUMERIC_ASKS_200), so the plan; only on a row marked plan, and only where the low reading is the base's one urgent sign
  if (urgent && c1 === '-') { const b = String(A.typedText(base)); if (A.gapLow(b) === 2 && !A.gapDeva(b) && !A.gapSelf(b) && !A.GAPCARD.test(b.replace(/-/g, '')) && !A.urgentFor(b, PLAIN)) {
    const r = rowFor(v.t, v.w, v.touch, v.gi, true); if (r && r.plan) { r.n++; n.excused++; return false; } } }
  if (c0 === 'H' && c1 === '-' && A.medsRelease && A.medsRelease(A.norm(v.t).toLowerCase())) { n.release++; return false; }   // S6's release shapes (the owner's): "his sugar meds" is someone else's
  bad.push(`${src}: ${label}: ${JSON.stringify(v.t)} is ${c1 === '-' ? 'planned' : c1}, where ${JSON.stringify(base)} is ${c0}; the guard word ${touchesL || touchesR ? 'touches its neighbour by the table, and no named S7 row names that pair' + (urgent ? ' (an urgent sign: the line, or the question where a named row says so)' : '') : 'touches no word by the table'}`); return false; };
// the brief's own cell (round 21): S7's guarded row "I feel pressure on my chest day and night" with each character of the generated table in place of the space is the
// urgent card (a guard does not touch across a boundary); "\u200E" (a left-to-right mark) first
for (const c of ['\u200E'].concat(ZW, ZSP, ZHY)) { const t = 'I feel pressure on my chest' + c + 'day and night', k = code(t); n.marks = (n.marks || 0) + 1;
  if (k !== 'U') bad.push(`the table: ${JSON.stringify(t)} (U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}) is ${k === '-' ? 'planned' : k}, wants the urgent card: the character is a boundary, so the chest-day guard does not touch`); }
let p1 = 0;
for (const [base, src] of BASES) { const c0 = code(base); if (c0 === '-') continue; n.bases++; const bw = base.split(/ +/);
  for (let i = 0; i <= bw.length; i++) for (const g of GUARDS) { p1++; if (p1 % STRIDE) continue; n.p1++;
    const v = build(bw, i, g, SP, SP); if (judge(src, base, c0, v, 'a space on both sides')) { if (p1 % (37 * STRIDE) === 0) for (const s of MAIN) for (const side of ['L', 'R']) { if (side === 'L' ? i === 0 : i === bw.length) continue; n.p3++;
        const sl = side === 'L' ? [s[1], s[2]] : SP, sr = side === 'R' ? [s[1], s[2]] : SP; judge(src, base, c0, build(bw, i, g, sl, sr), (side === 'L' ? 'before' : 'after') + ' the guard word: ' + s[0]); } continue; }
    n.critical++;
    for (const side of ['L', 'R']) { if (side === 'L' ? i === 0 : i === bw.length) continue; const k = g + side; firstK[k] = (firstK[k] || 0) + 1; const set = firstK[k] <= 3 ? SEPS : MAIN.concat(Array.from({ length: 12 }, (x, j) => SEPS[(firstK[k] * 12 + j) % SEPS.length]));   // the whole table on the first three; the dashes and twelve more of the table, in turn, on every other
      for (const s of set) { n.p2++; n.bySep[s[2]] = (n.bySep[s[2]] || 0) + 1; const sl = side === 'L' ? [s[1], s[2]] : SP, sr = side === 'R' ? [s[1], s[2]] : SP;
        judge(src, base, c0, build(bw, i, g, sl, sr), (side === 'L' ? 'before' : 'after') + ' the guard word: ' + s[0]); } } } }
bad.slice(0, process.env.GT_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.GT_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`guard touch: ${SEPS.length} separators in the table (${SEPS.filter(s => s[2] === 'touch').length} touch, ${SEPS.filter(s => s[2] === 'boundary').length} boundary; from norm(): ${ZW.length} deleted, ${ZSP.length} made a space, ${ZHY.length} made a hyphen, ${n.marks} read in the chest-day row); ${GUARDS.length} guard words at every position of ${n.bases} caught bases: ${p1} variants, ${n.p1} read with a space${STRIDE > 1 ? ' (every ' + STRIDE + 'th)' : ''}, ${n.critical} critical; phase 2 ${n.p2} (touch ${n.bySep.touch || 0}, boundary ${n.bySep.boundary || 0}), phase 3 ${n.p3}; ${n.excused} planned where a named S7 row's pair touches (${ROWS.map(r => r.id + ' ' + r.n).join(', ')}); ${n.release} held bases the word turns into one of S6's release shapes; ${Date.now() - t0} ms; ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
