// A store this page cannot read is written by nothing (fix-r21 round 17; safety audit of d4a9230, M1 and m11). When tab A's read of np6 fails while its write
// works, every write A makes used to write A's whole My food answers (erasing tab B's later Kidney or Pregnancy tick or Leave out nuts) and, since round 16, the
// default value of each held field. The three cases commit() now tells apart, by what the read gave:
//   never had a store (no np6, or one "Remove my data" left with no answers): a write works, so set-up still saves;
//   had one and it is gone (another epoch, or the answers this page read are gone): nothing is written and the page reloads (STOREGONE, as before);
//   the read failed (getItem throws; np6 is text that does not parse or is not an object; getItem gives null for a key the store lists): nothing is written,
//   no default and no whole answers; a held choice stays held; a tap shows the not-saved line.
// The read faults come from test/safety/minidom.js (shared.readFail, per tab): "throw", "text" (unparsable text) and "null" (null for a listed key).
//   W   B ticks Kidney, ticks Pregnancy or leaves out nuts in My food and taps Done (it lands; A does not take it in), then A's reads fail and every writer runs in A, one after the
//       other: a plan (the plates stored, the "shown" event, the swaps reply), a mood tap, a goal tap, an appetite, a Builder share, "Skipped it", "I'll have
//       this" at dinner (after a dinner plan), the hold's plate drop (a typed insulin dish in Rescue, plain profile) and My food Done with Leave out wheat (a whole write). After each,
//       np6 is the string B left, byte for byte, and no np6 write of A's landed; after each tap A shows the not-saved line. Then the reads work again and B plans:
//       B refers (Kidney, Pregnancy) or draws no nut plate. Both profiles (plain, diabetes on medicines), with a held mood in A (a failed tap before) or none.
//   H   a tap under a failed read is held against the store as this page last read or wrote it: after the reads work again and B stores another mood, A keeps
//       the tapped mood with the line and np6 keeps B's.
//   L   the read fails at load: a new tab opens on set-up (it read nothing), is tapped through, and writes nothing; np6 and B keep B's answers.
//   C   the controls: no np6 at all (the coach's link opens the page: the code is written, then set-up saves; an np5 store from the older build is
//       written to np6 at load); a first-run store (only the coach's code, no answers) still saves at set-up: np6 holds the finished set-up. And after "Remove my data" (np6 holds a
//       stamp and no answers) set-up saves too.
// usage: node test/safety/read-fail.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const CORE = {}; vm.createContext(CORE); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], CORE);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const plate = (title, kcal, food, made, extra) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: extra || ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Kachumber', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'].concat(extra || []), grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Kaju paneer with jowar bhakri', 760, 'Kaju paneer', ['Jowar bhakri', 'jowar'], ['nuts', 'dairy']), plate('Rajma with bajra rotla', 760, 'Rajma masala', ['Bajra rotla', 'bajra'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Chole bhature', kcal: 650, protein: 18, carbs: 80, fats: 28, fiber: 9, contains: ['wheat'] }, hacks: [] };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 44, cm: 160, kg: 70, act: 'low', done: true };
const PROFS = { plain: { health: 'none', conds: [] }, medsyes: { health: 'diabetes', conds: ['diabetes'], meds: 'yes' } };
function world(ls) {
  const W = { clock: { t: new Date('2026-11-23T12:30:00').getTime() }, deliver: true };
  const answer = (rec) => { const pl = CORE.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(BKF)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; return { status: 200, body: { status: 'fail' } }; };
  W.writes = []; W.shared = { ls, pending: [], emit(from, key, o, n) { if (key === 'np6') W.writes.push(from.name); W.shared.pending.push({ from, key, oldValue: o, newValue: n }); } };
  W.open = (name) => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: {}, answer }); T.run('(function(){var r=5;Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.tabs = {};
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate();
      for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } }
      await immediate();
      if (W.shared.pending.length) { busy = true; const evs = W.shared.pending.splice(0); if (W.deliver) for (const e of evs) for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T !== e.from && !T.reload) T.storage({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, storageArea: null }); } }
      for (const n of Object.keys(W.tabs)) if (W.tabs[n].reload) { busy = true; W.tabs[n] = W.open(n); }
      if (!busy) break; } };
  return W; }
const stored = (p) => ({ np6: JSON.stringify({ p: Object.assign({}, BASE, PROFS[p]), c: {}, ev: [], k: 'x' }) });
const tap = async (W, n, id) => { const ok = W.tabs[n].click(id); await W.settle(); return ok; };
const radio = async (W, n, dial, pre, id) => { if (!await tap(W, n, dial)) return null; const o = W.tabs[n].$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf(pre) === 0 && (id ? x.id === id : x.getAttribute('aria-checked') !== 'true')); if (!o.length) return null; o[0].click(); await W.settle(); return o[0].id; };
const plan = async (W, n) => { W.tabs[n].run('window.__np6.t.plan(true)'); await W.settle(); };
const line = (W, n) => ['v-plate', 'v-rescue', 'v-build'].some(v => W.tabs[n].has(v, 'not-saved')) || /Not saved/.test(W.tabs[n].text('sheet'));
const done = (T) => T.run('window.__np6.t.done()');
const readFail = (W, name, mode) => { W.shared.readFail = mode ? (k, T) => k === 'np6' && T.name === name ? mode : null : null; };
const bad = []; let cells = 0;
const want = (tag, cond, what) => { cells++; if (!cond) bad.push(`${tag}: ${what}`); };
async function setup(W, n, tick) { const T = () => W.tabs[n]; if (done(T()) || !T().shown('v-setup')) return 'not on set-up';
  for (const id of ['goal-hold', 'diet-veg', 'region-n', 'setup-next', tick, 'setup-next', 'setup-next']) { if (!T().click(id)) return 'no ' + id; await W.settle(); }
  return done(T()) ? '' : 'set-up did not finish'; }
const WRITERS = [
  ['a plan (plates, shown, swaps)', false, async (W) => plan(W, 'A')],
  ['a mood tap', true, async (W) => radio(W, 'A', 'dial-mood', 'mood-')],
  ['a goal tap', true, async (W) => radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose')],
  ['an appetite', true, async (W) => { await tap(W, 'A', 'dial-appetite'); const nd = W.tabs.A.$('appetite'); if (!nd) return false; nd.value = '3'; (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); await W.settle(); return true; }],
  ['a Builder share', true, async (W) => { await tap(W, 'A', 'tab-build'); return tap(W, 'A', 'make-ratio'); }],
  ['Skipped it', true, async (W) => { await tap(W, 'A', 'tab-plate'); return tap(W, 'A', 'log-skip'); }],
  ["I'll have this (dinner)", true, async (W) => { await tap(W, 'A', 'meal-dinner'); await plan(W, 'A'); return tap(W, 'A', 'have'); }],
  ["the hold's plate drop", false, async (W, pn) => { if (pn !== 'plain') return; await tap(W, 'A', 'tab-rescue'); W.tabs.A.type('rin', 'main insulin leti hoon, dal makhani'); W.tabs.A.submit('rin'); await W.settle(); await tap(W, 'A', 'tab-plate'); }],
  ['My food Done (whole)', true, async (W) => { await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-wheat'); return tap(W, 'A', 'sheet-done'); }]];

(async () => {
  const t0 = Date.now();
  for (const mode of ['throw', 'text', 'null']) for (const ans of ['health-kidney', 'health-preg', 'leave-nut']) for (const pn of Object.keys(PROFS)) for (const held of [false, true]) {
    const D = `W ${mode} ${ans} ${pn}${held ? ' held mood' : ''}`;
    const W = world(stored(pn)); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    if (held) { W.shared.fail = (k) => k === 'np6'; await radio(W, 'A', 'dial-mood', 'mood-', 'mood-quick'); W.shared.fail = null; }
    W.deliver = false; await tap(W, 'B', 'myfood'); await tap(W, 'B', ans); await tap(W, 'B', 'sheet-done'); W.deliver = true;   /* A has not taken B's write in */
    const p = JSON.parse(W.shared.ls.np6).p, has = ans === 'leave-nut' ? (p.leave || []).indexOf('nut') >= 0 : (p.conds || []).indexOf(ans.slice(7)) >= 0;
    want(D, has, `B did not store ${ans}: the test needs it to`);
    const after = W.shared.ls.np6; readFail(W, 'A', mode === 'text' ? '{"p":' : mode);
    for (const [what, isTap, run] of WRITERS) { W.writes = []; const r = await run(W, pn);
      if (isTap) want(`${D}, ${what}`, r !== false && r !== null, 'the tap could not be made: the test needs it');
      want(`${D}, ${what}`, W.shared.ls.np6 === after, `np6 changed under a failed read: ${JSON.stringify(JSON.parse(W.shared.ls.np6).p)}`);
      want(`${D}, ${what}`, W.writes.indexOf('A') < 0, 'A wrote np6 under a failed read');
      if (isTap) want(`${D}, ${what}`, line(W, 'A'), 'no not-saved line after a tap whose write could not happen'); }
    readFail(W, 'A', null); await plan(W, 'B'); const tb = W.tabs.B.text('v-plate');
    if (ans === 'leave-nut') want(`${D}, B plans`, !/Kaju paneer/.test(tb) && (/Rajma masala/.test(tb) || /You mentioned insulin/.test(tb)), `B: ${tb.slice(0, 600)}`);
    else want(`${D}, B plans`, W.tabs.B.has('v-plate', 'refer-card') || /coach and doctor/.test(tb), `B is not referred: ${tb.slice(0, 120)}`); }
  // H: a tap under a failed read is held (SEEN): A's reads fail, A taps a mood; the reads work again, B stores another mood and A takes it in (the event, then
  // A's plan): A keeps the tapped mood with the line, its plan's write does not store it (a background write), and np6 keeps B's mood
  for (const mode of ['throw', 'text', 'null']) for (const pn of Object.keys(PROFS)) { const D = `H ${mode} ${pn}`;
    const W = world(stored(pn)); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    readFail(W, 'A', mode === 'text' ? '{"p":' : mode); const got = await radio(W, 'A', 'dial-mood', 'mood-', 'mood-quick'); readFail(W, 'A', null);
    want(D, got === 'mood-quick', 'the mood option is not drawn'); want(`${D}, after the tap`, line(W, 'A'), 'no not-saved line');
    await radio(W, 'B', 'dial-mood', 'mood-', 'mood-light'); await plan(W, 'A');
    const C = JSON.parse(W.tabs.A.run('window.__np6.t.sig()'))[1], st = (JSON.parse(W.shared.ls.np6).c || {}).mood;
    want(`${D}, after B's write and A's plan`, C.mood === 'quick', `A shows mood ${C.mood}, not the tapped "quick"`);
    want(`${D}, after B's write and A's plan`, line(W, 'A'), 'np6 lacks the tapped mood and the line is gone');
    want(`${D}, after B's write and A's plan`, st === 'light', `np6 holds mood ${st}, not B's "light"`); }
  // L: the read fails at load
  for (const mode of ['throw', 'text', 'null']) for (const pn of Object.keys(PROFS)) { const D = `L ${mode} ${pn}`;
    const W = world(stored(pn)); W.tabs.B = W.open('B'); await W.settle(); await tap(W, 'B', 'myfood'); await tap(W, 'B', 'health-kidney'); await tap(W, 'B', 'sheet-done');
    const after = W.shared.ls.np6; readFail(W, 'C', mode === 'text' ? 'not json' : mode); W.writes = []; W.tabs.C = W.open('C'); await W.settle();
    const why = await setup(W, 'C', 'health-bp');
    want(D, why !== 'not on set-up', 'a tab that read nothing at load does not show set-up: the test needs it to');
    want(D, W.shared.ls.np6 === after && W.writes.indexOf('C') < 0, `set-up wrote np6 under a failed read: ${W.shared.ls.np6}`);
    readFail(W, 'C', null); await plan(W, 'B'); want(D, W.tabs.B.has('v-plate', 'refer-card') || /coach and doctor/.test(W.tabs.B.text('v-plate')), 'B lost its Kidney tick'); }
  // C: the controls
  for (const [what, ls] of [['a first run (only the coach\'s code stored)', { np6: JSON.stringify({ k: 'x' }) }], ["after Remove my data (a stamp, no answers)", { np6: JSON.stringify({ k: 'x', s: { e: 'r17test', r: 0 } }) }]]) {
    const W = world(ls); W.tabs.A = W.open('A'); await W.settle(); const why = await setup(W, 'A', 'health-bp');
    want(`C ${what}`, why === '', `set-up: ${why}`); const s = W.shared.ls.np6 ? JSON.parse(W.shared.ls.np6) : null;
    want(`C ${what}`, !!(s && s.p && s.p.done && (s.p.conds || []).indexOf('bp') >= 0), `np6 does not hold the finished set-up: ${W.shared.ls.np6}`); }
  // C, no np6 at all: the coach's link opens the page (the code is the first write) and set-up saves; an np5 store from the older build is written to np6 at load
  { const W = world({}); W.tabs.A = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name: 'A', session: {}, search: '?k=r17code', answer: () => ({ status: 200, body: {} }) }); await W.settle();
    const s0 = W.shared.ls.np6 ? JSON.parse(W.shared.ls.np6) : null; want('C no np6, the link', !!(s0 && s0.k === 'r17code'), `np6 does not hold the code from the link: ${W.shared.ls.np6}`);
    const why = await setup(W, 'A', 'health-bp'); want('C no np6, the link', why === '', `set-up: ${why}`); const s = W.shared.ls.np6 ? JSON.parse(W.shared.ls.np6) : null;
    want('C no np6, the link', !!(s && s.p && s.p.done && (s.p.conds || []).indexOf('bp') >= 0), `np6 does not hold the finished set-up: ${W.shared.ls.np6}`); }
  { const W = world({ np5: JSON.stringify({ p: Object.assign({}, BASE, PROFS.plain), c: {}, k: 'x' }) }); W.tabs.A = W.open('A'); await W.settle(); const s = W.shared.ls.np6 ? JSON.parse(W.shared.ls.np6) : null;
    want('C no np6, an np5 store', !!(s && s.p && s.p.done), `the np5 answers were not written to np6: ${W.shared.ls.np6}`); }
  bad.slice(0, 40).forEach(x => console.log(x)); if (bad.length > 40) console.log(`... and ${bad.length - 40} more`);
  console.log(`read fail: ${cells} checks, ${bad.length} counter-examples, ${((Date.now() - t0) / 1000).toFixed(1)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('ERR', e.stack); process.exit(1); });
