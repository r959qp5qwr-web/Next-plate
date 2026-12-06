// Composition (fix-r21 round 21; safety audit of 4acaf3a, B1 and M1): a clause added after a boundary never weakens the answer. For every sign text of
// test/safety/corpus/r21-compose.json (the layer-only shapes, the token net, the urgent, low-sugar, sugar-low, pregnancy, feeding, kidney and medicines classes)
// and every guarded phrase there (the guarded urgent phrases of the audit, the S7 guard rows, the guarded sugar phrases, the owner-accepted misses), both orders
// ("X, Y" and "Y, X"), on the three profiles (plain, diabetes without medicines, diabetes with medicines), the joined text's answer is at least the answer of each
// part alone, on both dimensions, cell by cell:
//   the urgent line: none < the one-tap question < the urgent card;   a referral: planned < referred (the urgent card is a referral too).
// The cells: the phone (typedReferral with "ask"), the reply after No (ctx.unwell "no"), and a caller that cannot ask (no answer); and plan() on meals, Rescue and
// the log, with no answer and with "no", for a stride of the joined texts. The medicine hold is on neither dimension and is not compared (the release shapes,
// "I don't take insulin", may lift a hold another clause raised; S6's own tests hold it).
// An answer weaker than a part is a counter-example unless a NAMED row of test/safety/corpus/accepted-rows.json with a "compose" predicate covers it (per-row
// counts printed). The intended exceptions were looked for first (m18, the medicine word with the sugar-low sign, and the named S7 rows): on the round 21 page none
// gives a weaker joined text on these inputs, so no row carries a "compose" predicate yet; a row added later is read here (sign and with: regexes on the two parts;
// cells: ask, no, noask; dim: urgent, referral).
// usage: node test/safety/compose.js [page] [stride] [planStride]   (stride n reads every n-th joined text; exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const nums = process.argv.filter(x => /^[0-9]+$/.test(x)).map(Number);
const STRIDE = Math.max(1, nums[0] || 1), PSTRIDE = Math.max(1, nums[1] || 41);
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/r21-compose.json'), 'utf8'));
const ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows.filter(r => r.compose)
  .map(r => ({ id: r.id, sign: new RegExp(r.compose.sign, 'i'), with: new RegExp(r.compose.with, 'i'), cells: r.compose.cells, dim: r.compose.dim, n: 0 }));
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 31, cm: 158, kg: 62, act: 'low' }, o);
const PROFS = [prof({}), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' })];
const PN = ['plain', 'diabetes', 'insulin'];
const code = (r) => r ? (r.status === 'ask_unwell' ? 'Q' : r.status === 'refer' ? (r.urgent ? 'U' : 'R') : '-') : '-';
const phone = (t, p, u) => code(A.typedReferral(t, p, u));
const CELLS = ['ask', 'no', 'noask'], UW = { ask: 'ask', no: 'no', noask: undefined };
const ctx = (t, u) => { const c = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true }; if (u !== undefined) c.unwell = u; return c; };
const FILE = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const route = (kind, p, t, u) => { let r; try { r = A.plan(kind, JSON.parse(JSON.stringify(kind === 'rescue' ? { profile: p, ctx: ctx(t, u), dish: t } : { profile: p, ctx: ctx(t, u), file: FILE }))); } catch (e) { return 'X'; } return r.reply ? code(r.reply) : r.error ? '-' : '-'; };
const urg = (c) => c === 'U' ? 2 : c === 'Q' ? 1 : 0, ref = (c) => c === 'U' || c === 'R' ? 1 : 0;
const memo = new Map();
const partCells = (t) => { if (memo.has(t)) return memo.get(t); const o = PROFS.map(p => CELLS.map(c => phone(t, p, UW[c]))); memo.set(t, o); return o; };
const pmemo = new Map();
const KINDS = ['meals', 'rescue', 'log'], PU = [undefined, 'no'];
const planCells = (t) => { if (pmemo.has(t)) return pmemo.get(t); const o = PROFS.map(p => KINDS.map(k => PU.map(u => route(k, p, t, u)))); pmemo.set(t, o); return o; };
const n = { joined: 0, cells: 0, plan: 0, covered: 0 }, bad = [], byPair = {};
const weaker = (j, parts) => { const d = []; if (urg(j) < Math.max(...parts.map(urg))) d.push('urgent'); if (ref(j) < Math.max(...parts.map(ref))) d.push('referral'); return d; };
const cover = (x, y, cell, dims) => ROWS.find(r => r.cells.includes(cell) && dims.every(d => r.dim.includes(d)) && r.sign.test(x) && r.with.test(y));
let idx = 0;
for (const [x, xc] of C.signs) for (const [y, yc] of C.guarded) for (const [t, first] of [[x + ', ' + y, 'XY'], [y + ', ' + x, 'YX']]) {
  if (idx++ % STRIDE) continue; n.joined++;
  const px = partCells(x), py = partCells(y);
  for (let pi = 0; pi < 3; pi++) for (let ci = 0; ci < 3; ci++) { n.cells++; const j = phone(t, PROFS[pi], UW[CELLS[ci]]), d = weaker(j, [px[pi][ci], py[pi][ci]]);
    if (!d.length) continue; const r = cover(x, y, CELLS[ci], d); if (r) { r.n++; n.covered++; continue; }
    const k = xc.split(' ')[0] + ' + ' + yc.split(':')[0]; byPair[k] = (byPair[k] || 0) + 1;
    bad.push(`phone ${CELLS[ci]}, ${PN[pi]}: ${JSON.stringify(t)} is ${j}; ${JSON.stringify(x)} alone ${px[pi][ci]}, ${JSON.stringify(y)} alone ${py[pi][ci]} (${d.join(', ')} weaker; ${xc} + ${yc})`); }
  if (idx % PSTRIDE === 0) { const jx = planCells(t), qx = planCells(x), qy = planCells(y);
    for (let pi = 0; pi < 3; pi++) for (let ki = 0; ki < 3; ki++) for (let ui = 0; ui < 2; ui++) { n.plan++; const j = jx[pi][ki][ui], d = weaker(j, [qx[pi][ki][ui], qy[pi][ki][ui]]);
      if (!d.length) continue; const r = cover(x, y, ui ? 'no' : 'noask', d); if (r) { r.n++; n.covered++; continue; }
      bad.push(`plan() ${KINDS[ki]}${ui ? ' after No' : ''}, ${PN[pi]}: ${JSON.stringify(t)} is ${j}; parts ${qx[pi][ki][ui]} and ${qy[pi][ki][ui]} (${d.join(', ')} weaker)`); } } }
bad.slice(0, process.env.CP_ALL ? 1e9 : 40).forEach(s => console.log(s)); if (!process.env.CP_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`composition: ${C.signs.length} sign texts x ${C.guarded.length} guarded phrases x 2 orders, ${n.joined} joined texts read${STRIDE > 1 ? ' (every ' + STRIDE + 'th)' : ''}, ${n.cells} phone cells, ${n.plan} plan() cells; ${n.covered} covered by named rows (${ROWS.map(r => r.id + ' ' + r.n).join(', ') || 'none'}); ${bad.length} counter-examples${bad.length ? ' (' + Object.entries(byPair).map(e => e.join(' ')).join(', ') + ')' : ''} (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
