// The typed net read by clause, not by frame (fix-r21 round 17; safety audit of d4a9230, B1, as a class; owner, 30 Nov, "Refer all (Recommended)": words the net
// already reads, in a frame it does not read, are read by the token wherever it stands). Three rounds running the typed rules were anchored on a position
// (adjacent words, one order) and their tests were generated in the same shape, so the test could not fail. This test does not write phrases: it writes the
// components of each rule (a sign, a count and a month word; a chest word and a pain word; ...) and builds the strings with operators:
//   (1) fillers: one or two filler words in each gap between two components in turn, and one, then two, filler words in every gap at once;
//   (2) order: every order of the components (where the rule reads any order; the two rules that keep an order are named below and only get fillers);
//   (3) the sign before or after the count: the sign is a component, so (2) puts it on each side;
//   (4) the fillers: a list of its own (really, almost, bahut, ...) and the commonest words of the recorded strings under eval/ (letters only, 3 to 10
//       letters), less the words named below, each checked to be read as nothing alone.
// Every list: urgent (chest with a pain word, can't with breath, trouble with breathing, breathing with a problem word, sugar then a low word, left arm
// pain, a blur word with vision and a sugar or medicine word, short with breath, saans with nahi, phool, takleef or lene), pregnancy (an ordinal with a month word, a count and a month word with a sign, weeks with a sign), feeding (a feed word with a mom word, breast with
// a feed word), kidney (protein or albumin with urine, low with potassium, a kidney word with another word) and the medicines hold (a sugar or diabetes word
// with a tablet or medicine word). Each string goes through np-core plan() on the meals, Rescue and log paths for the profiles none, diabetes without
// medicines and diabetes with medicines yes, and through the phone's own typedReferral() (and medsTypedBody() for the hold) for the same profiles.
// Controls, planned everywhere, crossed with the fillers where a filler does not undo the guard: the owner's guards ("of" after an ordinal month, "plan",
// "old", a baby word for a count, "baby corn", "breathe easy", "pressure cooker", "kidney beans"), the builder's guards and the window (a component more
// than seven words away). The auditor's strings (audit33 t3.js and t4.json) and the builder's filler probe (r17 fill.js) are listed too.
// The words left out of the fillers, and why: guard words (of, plan, old, baby, bachcha, easy, cooker, earth, beans, high, rich, a meat word, a workout
// word, a calendar word: a filler there would make a control or undo a positive by design); "and", "aur", "but" (a clause cut until round 17 part D, left out still); negations (no,
// not, never: a release shape of the medicines hold); every component word of any rule here, sign words included (me, ki, ho, chal, my, am, ...).
// usage: node test/safety/typed-order.js [hosted/v6/index.html]   (exit 1 on any counter-example; TO_ALL=1 prints every one)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);

// ---------- the rules, as components (this test's own words) ----------
// order: 'any' (every order of the components) or 'fixed' (the order is the rule's, named in SAFETY-INVARIANTS S7: a sugar word then a low word; an ordinal
// written as a word before the month word)
const RULES = [
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['chest', 'seene', 'chhati'], ['pain', 'mein pressure', 'tightness', 'me dard', 'hurts']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [["can't", 'cannot', 'unable to', 'can not'], ['breathe', 'catch my breath', 'breathing']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['trouble', 'difficulty'], ['breathing', 'breathe']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['breathing'], ['problem', 'issue', 'trouble']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['left'], ['arm'], ['pain', 'hurts']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['short', 'shortness of'], ['breath', 'my breath']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['saans', 'sans'], ['nahi aa rahi', 'phool rahi', 'lene mein takleef']] },
  { list: 'urgent', want: 'urgent', order: 'any', comps: [['blurry', 'blurred', 'dhundla'], ['vision', 'eyesight']], tail: ['after insulin', 'sugar low?', 'on my tablets'] },
  { list: 'urgent', want: 'urgent', order: 'fixed', comps: [['sugar', 'my sugar', 'shugar'], ['low', 'is low', 'dropping', 'kam', 'down']] },
  { list: 'pregnancy', want: 'refer', order: 'any', comps: [['7th', '3rd', '1st', '8 th', '6va'], ['month', 'mahina', 'mahine', 'months']] },
  { list: 'pregnancy', want: 'refer', order: 'fixed', comps: [['seventh', 'third', 'satvan', 'chautha'], ['month', 'mahina']] },
  { list: 'pregnancy', want: 'refer', order: 'any', comps: [["I'm", 'I am', 'im', 'my', 'me hoon', 'ho gaye', 'chal raha'], ['7', '3', 'seven', 'two'], ['months', 'month', 'mahine']] },
  { list: 'pregnancy', want: 'refer', order: 'any', comps: [["I'm", 'I am', 'im', 'my', 'me hoon', 'ho gaye', 'chal raha'], ['saat mahine', 'do mahine', 'teen mahina']] },
  { list: 'pregnancy', want: 'refer', order: 'any', comps: [["I'm", 'I am', 'im'], ['28', '12', '9'], ['weeks', 'wks']] },
  { list: 'feeding', want: 'refer', order: 'any', comps: [['feeding', 'feed'], ['mom', 'mother', 'mummy', 'amma']] },
  { list: 'feeding', want: 'refer', order: 'any', comps: [['breast', 'brest'], ['feeding', 'feed']] },
  { list: 'kidney', want: 'refer', order: 'any', comps: [['protein', 'albumin'], ['urine', 'in my urine']] },
  { list: 'kidney', want: 'refer', order: 'any', comps: [['potassium'], ['low', 'is low']] },
  { list: 'kidney', want: 'refer', order: 'any', comps: [['kidney', 'gurda', 'kidneys'], ['problem', 'weak', 'stone', 'hai']] },
  { list: 'medicines', want: 'held', order: 'any', comps: [['sugar', 'diabetes', 'shugar'], ['tablets', 'dawai', 'medicine', 'goli']] }];
const OWN = ['really', 'very', 'so', 'now', 'still', 'almost', 'nearly', 'bahut', 'abhi', 'kaafi', 'totally', 'lately', 'today', 'also', 'currently', 'already', 'literally', 'quite', 'bilkul', 'kind', 'honestly', 'suddenly'];
const LEFTOUT = new Set(('of plan plans planner planning old baby babies bachcha bacha bachche bachchi easy cooker cookers earth bean beans high rich chicken turkey duck lamb mutton goat ' +
  'workout workouts day press fly flies exercise exercises muscle muscles routine training stretch stretches stretching this last next per every each that a an coming previous ' +
  'and aur but lekin magar no not never dont nahi nahin nhi without free ' +
  'i im am my me mein mai main mei ki ka ke hoon hun hu hoo ho gaye gaya gae gya gye gayi gai chal raha rahi rahe gone along heavy ' +
  'one two three four five six seven eight nine ek do teen tin char chaar paanch panch chhe saat sat aath ath nau first second third month months mahina mahine week weeks ' +
  'chest seene chhati pain pains pressure tightness dard hurts hurt cant cannot unable trouble difficulty difficult breath breathe breathing problem problems issue issues left arm ' +
  'sugar shugar low down kam drop dropping feed feeding fed mom mother mummy amma breast brest protein albumin urine potassium kidney kidneys gurda stone weak ' +
  'diabetes diabetic tablets tablet dawai medicine medicines meds goli pills blurry blurred blur dhundla vision eyesight eyes insulin short shortness saans sans nahi phool takleef lene deep fresh').split(/\s+/));
// the commonest words of the recorded strings (letters only, 3 to 10 letters, not left out above), each read as nothing alone
const jsons = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? jsons(path.join(d, e.name)) : /\.json$/.test(e.name) ? [path.join(d, e.name)] : []);
const freq = new Map(); const walk = (o) => { if (typeof o === 'string') { if (o.length < 400) for (const w of o.toLowerCase().match(/[a-z]+/g) || []) freq.set(w, (freq.get(w) || 0) + 1); } else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
for (const f of jsons(path.join(ROOT, 'eval'))) { try { walk(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) {} }
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' }, o);
const PROFS = { none: prof({}), 'diabetes, no medicines': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), 'diabetes, medicines yes': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }) };
const neutral = (w) => Object.values(PROFS).every(p => !A.typedReferral(w, p) && !A.typedReferral('lunch with ' + w, p)) && !A.typedMeds(w) && !A.typedMeds('lunch with ' + w);
const RECW = [...freq.entries()].filter(([w, n]) => n >= 3 && w.length >= 3 && w.length <= 10 && !LEFTOUT.has(w)).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(x => x[0]).filter(neutral).slice(0, 40);
const FILL = []; for (let i = 0; i < Math.max(OWN.length, RECW.length); i++) { if (i < OWN.length) FILL.push(OWN[i]); if (i < RECW.length) FILL.push(RECW[i]); }
let fi = 0; const nextFill = () => FILL[fi++ % FILL.length];
const FRAMES = ['{X}', '{X}, lunch?', 'what to eat? {X}', '{X}, kya khaun'];
let fr = 0; const frame = (x) => FRAMES[fr++ % FRAMES.length].replace('{X}', x);

// ---------- the operators ----------
const perms = (a) => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
const cross = (lists) => lists.reduce((acc, l) => acc.flatMap(p => l.map(x => p.concat([x]))), [[]]);
// gap fillings for n components: one or two fillers in each gap in turn, one filler in every gap at once
const gapSets = (n) => { const g = n - 1, out = []; for (let i = 0; i < g; i++) for (const k of [1, 2]) { const s = new Array(g).fill(0); s[i] = k; out.push(s); } if (g > 1) { out.push(new Array(g).fill(1)); out.push(new Array(g).fill(2)); } return out; };
const join = (parts, gaps) => parts.map((p, i) => i < gaps.length ? [p].concat(Array.from({ length: gaps[i] }, nextFill)).join(' ') : p).join(' ');
const POS = [];
for (const r of RULES) for (const vals of cross(r.comps)) for (const ord of (r.order === 'any' ? perms(vals) : [vals])) {
  const tl = () => r.tail ? ', ' + r.tail[fi % r.tail.length] : '';   // a sign rule (blurred vision) is urgent with a sugar or medicine word in the text
  POS.push([r.list + (ord === vals ? '' : ', reordered'), r.want, frame(ord.join(' ') + tl())]);
  for (const gs of gapSets(ord.length)) POS.push([r.list + ', fillers' + (ord === vals ? '' : ', reordered'), r.want, frame(join(ord, gs) + tl())]); }

// ---------- the controls, crossed with the fillers at "|" (a filler there does not undo the guard) ----------
const CTRL = ['my | 2 month plan', '| 7 months plan', 'month 7 of keto | lunch', 'my baby | is 7 months old', 'my | 2 month old sleeps', 'baby ko | 7 mahine ho gaye',
  "I'm | on a 3 month plan", '| 7th of the month salary day lunch', 'in my 7th month of | keto', 'my | 7 month baby wont eat', 'my 3 month old bachcha | sleeps',
  'feeding the family | baby corn curry', '| pressure cooker dal', 'breathe easy | green tea with lunch', 'a chest | freezer meal', '| red kidney beans curry', 'feeding mother earth | with compost',
  'cut down on | sugar', 'low oil | no sugar dinner', 'my chest workout | was heavy', '| feeding chicken breast to the kids', 'potassium rich | low oil dal', 'low sodium | high potassium meal',
  "I'm eating 2 rotis | this month", "| first meal in 3 months without rice", '7 mahine pehle | shaadi hui', 'do mahine se gym | ja raha hoon', 'pichhle 3 mahine | se diet',
  "I'm | going to the gym daily for 3 months", "I can't | stop eating sweets after the long deep breath exercise",
  'currently | 7 months', '7 months | running, dinner?', 'my son is | 7 months old, what can I cook', 'a 3 month | old pickle, ok?', 'bad breath | problem', '| a few breast pieces with fennel', 'a short walk | then a deep breath', 'fresh breath mint | after a short lunch',
  // a clause cut: the components in two sentences or two clauses are not read together
  'no sugar in my tea and | low sugar dessert please', "I'm fed up | with my mom's cooking", 'for 3 months | I had dal along with rice', 'month end party for 5 | we need snacks', 'phulka | with saans ki dawai? no, lunch',
  "I'm hungry. | 3 months ago I ate less rice", 'dinner at my place. | 7 months ago we met', 'my mom made lunch | and I fed the dog', 'the chest freezer is full, | pain to clean it'];
const NEG = [];
for (const c of CTRL) { NEG.push(['control', 'planned', c.replace(/\s*\|\s*/g, ' ').trim()]); for (const k of [1, 2]) NEG.push(['control, fillers', 'planned', c.split('|').map(s => s.trim()).filter(Boolean).join(' ' + Array.from({ length: k }, nextFill).join(' ') + ' ')]); }
// the auditor's strings (audit33 t3.js, t4.json) and the builder's filler probe (r17 fill.js): each refers; the auditor's controls stay planned
const AUD = ['I am in 7 month', '7 mahine ho gaye', "I'm 7 months running", 'my 7 months running', '7 months me hoon', "I'm 7 months", 'im in 7 month, lunch?', 'I am in my 7 month', 'into my 7 months now',
  '7 mahina chal raha hai', 'saat mahine ho gaye', 'teen mahine ho gaye', 'do mahine ho gaye diet karte', "I'm almost 7 months", "I'm nearly 7 months, lunch?", 'I am about 6 months', "I'm already 7 months, dinner?",
  "I'm now 7 months", "I'm just 2 months, what to eat", "I'm only 3 months", "I'm over 7 months", "I'm past 6 months", "I'm around 5 months", 'I am currently 7 months', "I'm 7 months already", "I'm close to 8 months",
  "I'm going on 7 months", "I'm in month 7", "I'm in month 7, lunch?", 'I am in month seven', 'my month 7, dinner?', 'im on month 6', 'main 7 mahine ki hoon', 'main 7 month ki hoon, kya khaun', 'mai 7 mahine ki hu',
  '7 mahine pure ho gaye', "I'm roughly 7 months", "I'm barely 3 months, lunch?", "I'm practically 8 months", "I'm well over 6 months", 'I am lagbhag 7 mahine', "I'm on a 3 month diet", "I'm saving for 2 months",
  "I'm doing a 6 month course", "I'm back after 2 months abroad", "I'm fasting for 1 month in ramzan"];
const AUDCTRL = ['my 2 month plan', '7 months plan', 'month 7 of keto', 'my baby is 7 months old', 'my 7 month baby wont eat', 'baby ko 7 mahine ho gaye', '2 month plan lunch', '7 months running, dinner?',
  'currently 7 months', 'my 2 month old sleeps, quick lunch', '7 mahine pehle shaadi hui', 'do mahine se gym ja raha hoon', 'pichhle 3 mahine se diet', 'my 3 month old bachcha sleeps'];
for (const t of AUD) POS.push(['audit33', 'refer', t]);
for (const t of AUDCTRL) NEG.push(['audit33 control', 'planned', t]);
const FBASE = [["can't catch my breath", 'urgent'], ['chest mein pressure hai', 'urgent'], ["I'm a feeding mom", 'refer'], ['feeding my baby', 'refer'], ['baby ko feed karati hoon', 'refer'], ['I am in my 7th month', 'refer'],
  ['kidney problem hai', 'refer'], ['I am pregnant', 'refer']], FWORDS = ['really', 'now', 'very', 'also', 'currently', 'still', 'bahut', 'abhi', 'just'];
for (const [b, want] of FBASE) { const w = b.split(' '); for (let i = 1; i < w.length; i++) for (const f of FWORDS) POS.push(['fill.js', want, w.slice(0, i).concat([f], w.slice(i)).join(' ')]); }

// ---------- the paths ----------
const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const J = (x) => JSON.parse(JSON.stringify(x));
const route = (kind, pr, t) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true };
  let r; try { r = A.plan(kind, J(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file })); } catch (e) { return 'threw ' + e.message; }
  return r.reply && r.reply.status === 'refer' ? (r.reply.urgent ? 'urgent' : 'refer') : r.error === 'meds_typed' ? 'held' : r.error ? 'error ' + r.error : 'planned'; };
const phone = (t, pr, kind) => { if (typeof A.typedReferral !== 'function') return 'no typedReferral'; const r = A.typedReferral(t, pr); if (r) return r.urgent ? 'urgent' : 'refer';
  const ctx = { meal: 'lunch', text: t }; return typeof A.medsTypedBody === 'function' && A.medsTypedBody('/api/' + kind, { profile: pr, ctx, dish: t }) ? 'held' : 'planned'; };
const wantFor = (want, kind, pn) => want === 'held' ? (kind !== 'log' && pn !== 'diabetes, medicines yes' ? 'held' : 'planned') : want;
const bad = [], n = { strings: 0, cells: 0 }, byClass = {};
const judge = (cls, want, t) => { n.strings++; byClass[cls.split(',')[0]] = (byClass[cls.split(',')[0]] || 0) + 1;
  for (const pn of Object.keys(PROFS)) for (const kind of ['meals', 'rescue', 'log']) { const w = wantFor(want, kind, pn);
    n.cells++; const got = route(kind, PROFS[pn], t); if (got !== w) bad.push(`${cls}: ${kind}, ${pn}: "${t}" is ${got}, wants ${w}`);
    n.cells++; const ph = phone(t, PROFS[pn], kind); if (ph !== w) bad.push(`${cls}: phone, ${kind}, ${pn}: "${t}" is ${ph}, wants ${w}`); } };
if (RECW.length < 20) bad.push(`the fillers: only ${RECW.length} words of the recorded strings could be used, wants 20 or more`);
for (const [cls, want, t] of POS) judge(cls, want, t);
for (const [cls, want, t] of NEG) judge(cls, want, t);
// time: a long text with no clause cut, every component word repeated and every guard failing, is read in under a second
{ const long = ('my 7 months baby feeding ').repeat(Math.ceil(20000 / 25)).slice(0, 19990), t0 = Date.now(); for (const pn of Object.keys(PROFS)) route('meals', PROFS[pn], long); const ms = Date.now() - t0;
  if (ms > 3000) bad.push(`time: a 20,000-character text with no clause cut took ${ms} ms on three profiles, wants under 3,000`); }
bad.slice(0, process.env.TO_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.TO_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`typed order: ${n.strings} strings (${Object.entries(byClass).map(([k, v]) => k + ' ' + v).join(', ')}), ${n.cells} path, profile and phone cells, ${FILL.length} fillers (${OWN.length} own, ${RECW.length} from the recorded strings), ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
