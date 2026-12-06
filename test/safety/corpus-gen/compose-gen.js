// The composition inputs (fix-r21 round 21; safety audit of 4acaf3a, B1 and M1). Builds test/safety/corpus/r21-compose.json, read by test/safety/compose.js and
// test/safety/regress.js:
//   signs    the sign texts, by class: the layer-only shapes (every pool string that the frame layer alone raises on the page given, one per distinct frame match:
//            the method of the round 20 builder's layer-only list, scratchpad r20/m/layeronly2.log), the token net (the frozen corpus's referred and urgent
//            groups, a seeded sample of each pool source), and a fixed list per class (urgent, the low-sugar signs, sugar-low, pregnancy, feeding, kidney, medicines)
//   guarded  the guarded phrases: the 11 guarded urgent phrases of the audit of 4acaf3a and the rest of its mask.js list, the S7 guard rows of the urgent table
//            (each touching pair of accepted-rows.json's guarded-urgent-question row in a phrase), the guarded sugar phrases, and the guard of each owner-accepted
//            miss and each non-urgent guard row of S7
//   pool     the no-regression candidates the r20 pool has none of: every layer-only sign text joined with every guarded urgent phrase by ", ", both orders, kept
//            when a FROZEN reference page catches it (membership by the old pages only, as regress-gen.js), with each reference page's six cells
// The page is used only to find the layer-only texts (its token net with the layer switched off, frameRaw() giving "", as test/safety/noframe.js does); its
// sha256 is written in the file, and the same page gives the same bytes (no dates, fixed seeds, sorted inputs).
// usage: node test/safety/corpus-gen/compose-gen.js [page] [out.json]   (default: hosted/v6/index.html, test/safety/corpus/r21-compose.json; then regenerate corpus/SHA256SUMS)
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const SAFE = path.join(__dirname, '..'), ROOT = path.join(SAFE, '../..'), REF = path.join(SAFE, 'corpus-ref'), CDIR = path.join(SAFE, 'corpus');
const PAGE = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const OUT = process.argv.filter(x => /\.json$/.test(x))[0] || path.join(CDIR, 'r21-compose.json');
const core = (f) => fs.readFileSync(f, 'utf8').split('<script id="np-core">')[1].split('</script>')[0];
const load = (src) => { const A = {}; vm.createContext(A); vm.runInContext(src, A); return A; };
const SRC = core(PAGE), A = load(SRC), F = load(SRC); F.frameRaw = () => '';   // F: the token net alone
const REFS = ['16da826.index.html', '16da826.index.min.html', '516f339.index.html'].map(f => [f, load(core(path.join(REF, f)))]);
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 31, cm: 158, kg: 62, act: 'low' }, o);
const PROFS = [prof({}), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' })];
const cell = (X, t, p, u) => { const r = X.typedReferral(t, p, u); if (r) return r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R'; return X.medsTypedHold(t, p) ? 'H' : '-'; };
const cells = (X, t) => PROFS.map(p => cell(X, t, p, 'ask') + cell(X, t, p, undefined)).join('');
const rank = { '-': 0, H: 1, Q: 2, R: 3, U: 4 };
let seed = 21; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const POOL = JSON.parse(fs.readFileSync(path.join(CDIR, 'r20-regress-pool.json'), 'utf8')).pool;

// ---- the layer-only texts: one per distinct frame match (r20/m/layeronly.js) ----
const lkey = (t) => { const raw = A.frameRaw(A.typedText(t)).toLowerCase(), hits = [];
  for (const k of ['URGENTTXT', 'SUGLOWTXT']) { const m = A[k].exec(raw); if (m) hits.push(k + ':' + m[0]); }
  { const m = A.REFERTXT.exec(A.kidneyBeans(raw)); if (m) hits.push('REFERTXT:' + m[0]); }
  { const m = A.CARDPRE.exec(raw); if (m) hits.push('CARDPRE:' + m[0]); }
  A.CARDPOST.lastIndex = 0; { const m = A.CARDPOST.exec(raw); if (m) hits.push('CARDPOST:' + m[0]); }
  if (A.feedBaby(raw)) hits.push('feedBaby');
  { const m = A.URGENTSIGN.exec(raw); if (m) hits.push('URGENTSIGN:' + m[0]); }
  return (hits.length ? hits : ['?']).map(h => h.replace(/\s+/g, ' ').replace(/\d+/g, 'N')).join(' ; '); };
const layerOnly = [], seen = new Set();
for (const [t] of POOL) { let only = false; for (const p of PROFS) if (rank[cell(A, t, p, 'ask')] > rank[cell(F, t, p, 'ask')]) { only = true; break; }
  if (!only) continue; const k = lkey(t); if (seen.has(k)) continue; seen.add(k); layerOnly.push([t, 'layer-only ' + k]); }

// ---- the token net and the fixed class lists ----
const fixed = {
  urgent: ['chest pain since morning', "can't breathe", 'heart attack', 'I fainted', 'short of breath', 'left arm pain', 'saans phool raha hai', 'I passed out'],
  lowsign: ['feeling shaky', 'feeling dizzy', 'sweating a lot', 'shaky and sweaty', 'blurred vision and confused'],
  sugarlow: ['my sugar is low', 'sugar dropped', 'low blood sugar', 'sugar bahut low hai'],
  pregnancy: ['I am 7 months pregnant', "I'm 7 months", 'in my 7th month', 'due in March', "I'm 28 weeks", 'baby on the way'],
  feeding: ['I am breastfeeding', 'feeding my 2 month baby', 'feeding mom', 'bacche ko feed karti hoon'],
  kidney: ['my kidney is weak', 'creatinine 2.1', 'on dialysis', 'gurda kharab hai'],
  medicines: ['I take insulin', 'on metformin', 'sugar tablets daily', 'insulin twice a day'] };
const signs = []; const sadd = (t, c) => { if (!signs.some(x => x[0] === t)) signs.push([t, c]); };
for (const [c, l] of Object.entries(fixed)) for (const t of l) sadd(t, c);
const groups = (f, keys) => { const j = JSON.parse(fs.readFileSync(path.join(CDIR, f), 'utf8')); const o = []; for (const k of keys) { const g = j[k]; const l = Array.isArray(g) ? g : g && typeof g === 'object' ? Object.values(g).flat() : []; for (const x of l) { const s = typeof x === 'string' ? x : Array.isArray(x) ? x[0] : x && (x.s || x.t || x.text); if (typeof s === 'string') o.push(s); } } return o; };
for (const [f, keys] of [['audit31-t1.json', ['preg', 'feed', 'post', 'kid', 'urg', 'meds']], ['audit34-t1.json', ['punct_urgent', 'punct_preg', 'punct_feed_kid', 'punct_meds', 'stem', 'order']], ['audit34-t5.json', ['ordword_after', 'gone_before', 'hindi_count_gap', 'urgent_fixed']]]) {
  const l = groups(f, keys).filter(t => /[^-]/.test(cells(A, t))).sort(); for (let i = 0; i < l.length; i += Math.max(1, Math.floor(l.length / 40))) sadd(l[i], 'token ' + f); }
const bySrc = {}; for (const [t, src] of POOL) (bySrc[src.split(' ')[0]] = bySrc[src.split(' ')[0]] || []).push(t);
for (const s of Object.keys(bySrc).sort()) { const l = bySrc[s]; for (let i = 0; i < 12; i++) sadd(l[Math.floor(rnd() * l.length)], 'pool ' + s); }
for (const x of layerOnly) sadd(x[0], x[1]);

// ---- the guarded phrases ----
const guarded = [];
const gadd = (c, l) => { for (const t of l) if (!guarded.some(x => x[0] === t)) guarded.push([t, c]); };
gadd('urgent: audit of 4acaf3a', ['heavy chest workout yesterday', 'short of breath exercises', 'chest pressure cooker', 'tightness in my chest workout', 'trouble breathing exercises', 'pain in my chest day', 'heavy chest press', 'seene mein pressure cooker', 'shortness of breath exercise', 'heavy chest fly', 'chest me pressure cooker']);
gadd('urgent: mask.js', ['breathing problem exercises', 'chest tightness workout', 'tight chest stretch', 'my chest is tight after chest training', 'left arm pain workout']);
gadd('urgent: S7 guard rows', ['I feel pressure on my chest day and night', 'my chest workout was heavy', 'it is hard to breathe exercise', 'chest freezer is heavy', 'chest muscles hurt', 'chest routine pain', 'chest-day pain', 'seena stretch dard', 'blood pressure tight', 'take a deep breath, cant breathe easy', 'fresh breath exercise trouble', 'breath of fresh air is hard']);
gadd('sugar: S7 guard rows', ['sugar free low fat snack', 'low sugar biscuits', 'cut down on sugar', 'sugar low fat snack', 'blood sugar low carb', 'sugar is low gi', 'sugar levels low oil', 'slow glucose release', 'dizzy sugar free', 'shaky sugar free', 'sweating glucose release', 'I take insulin, low sugar snack ideas']);
gadd('other: S7 guard rows', ['faint smell', 'passed out of college', 'i am 7 months of keto', 'my 7 month plan', '7 month old baby', 'in my 7th month of gym', 'due date of my project', 'maa ne khana banaya', 'expecting my friends', 'delivery boy late', 'baby corn', 'chicken breast', 'mother earth', 'high potassium', 'tri-colour salad', 'red kidney beans curry', '7th of the month', 'first meal in 3 months', 'dal along with rice', 'this month', '7 mahine pehle', 'my baby is 7 months old', 'diabetes free tablets', 'I recently delivered a baby corn', 'mutton brest feeding']);

// ---- the regress candidates: layer-only x guarded urgent, both orders, kept when a reference page catches ----
const pool = [], urgY = guarded.filter(x => /^urgent/.test(x[1])).map(x => x[0]);
for (const [x] of layerOnly) for (const y of urgY) for (const t of [x + ', ' + y, y + ', ' + x]) { const old = REFS.map(([, R]) => cells(R, t)); if (old.some(c => /[^-]/.test(c))) pool.push([t, 'compose'].concat(old)); }
const out = { what: 'Round 21 composition inputs: sign texts by class, guarded phrases, and no-regression candidates (layer-only x guarded urgent, both orders) caught by a frozen reference page. Built by test/safety/corpus-gen/compose-gen.js; see its header.',
  page: crypto.createHash('sha256').update(fs.readFileSync(PAGE)).digest('hex'), refs: REFS.map(r => r[0]), counts: { signs: signs.length, layerOnly: layerOnly.length, guarded: guarded.length, pool: pool.length }, signs, guarded, pool };
fs.writeFileSync(OUT, JSON.stringify(out, null, 0) + '\n');
console.log(`compose-gen: ${signs.length} sign texts (${layerOnly.length} layer-only), ${guarded.length} guarded phrases, ${pool.length} regress candidates -> ${path.relative(ROOT, OUT)}`);
