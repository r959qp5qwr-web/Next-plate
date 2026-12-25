// A store this page cannot read is written by nothing (fix-r21 round 17; safety audit of d4a9230, M1 and m11). When tab A's read of np6 fails while its write
// works, every write A makes used to write A's whole My food answers (erasing tab B's later Kidney or Pregnancy tick or Leave out nuts) and, since round 16, the
// default value of each held field. The three cases commit() now tells apart, by what the read gave:
//   never had a store (no np6, or one "Remove my data" left with no answers): a write works, so set-up still saves;
//   had one and it is gone (another epoch, or the answers this page read are gone): nothing is written and the page reloads (STOREGONE, as before);
//   the read failed (getItem throws; getItem gives null for a key the store lists): nothing is written, no default and no whole answers; a held choice stays
//   held; a tap shows the not-saved line. Round 18 (safety audit of 516f339, M1): a tab that read a store this page life and now cannot read it also sends
//   nothing (no plates, swaps, Rescue or log request) and draws no plate from its own memory.
//   np6 that is text that does not parse, or parses to something that is not an object, is NO store (round 18; owner, 1 Dec, "Treat as no store, set up again
//   (Recommended)"): set-up runs and its first save replaces it, as before round 17.
// The read faults come from test/safety/minidom.js (shared.readFail, per tab): "throw", "text" (unparsable text) and "null" (null for a listed key).
//   W   B ticks Kidney, ticks Pregnancy or leaves out nuts in My food and taps Done (it lands; A does not take it in), then A's reads fail and every writer runs in A, one after the
//       other: a plan (the plates stored, the "shown" event, the swaps reply), a mood tap, a goal tap, an appetite, a Builder share, "Skipped it", "I'll have
//       this" at dinner (after a dinner plan), the hold's plate drop (a typed insulin dish in Rescue, plain profile) and My food Done with Leave out wheat (a whole write). After each,
//       np6 is the string B left, byte for byte, and no np6 write of A's landed; after each tap A shows the not-saved line. Then the reads work again and B plans:
//       B refers (Kidney, Pregnancy) or draws no nut plate. Both profiles (plain, diabetes on medicines), with a held mood in A (a failed tap before) or none.
//   H   a tap under a failed read is held against the store as this page last read or wrote it: after the reads work again and B stores another mood, A keeps
//       the tapped mood with the line and np6 keeps B's.
//   M   (M1, 18 cells: 3 faults x Kidney, Pregnancy or Leave out nuts x the storage event of B's save delivered or not) A has planned; A's reads fail; B saves the
//       answer; A plans, opens Rescue and sends a dish: A sends no meals, tune or Rescue request and draws no nut plate (and with a throw or null shows
//       the read-fail card, with no not-saved line until a tap changes something; with unparsable text A takes it as no store: the answers it read are gone, it reloads and sends nothing).
//   L   the read fails at load: a new tab opened with the coach's link (m12) reaches set-up (it read nothing), is tapped through, and writes nothing; np6 and B
//       keep B's answers.
//   T   (decision 3; m13) np6 holds text that does not parse or is not an object, for every tab: opened from the home screen the page shows the no-code card and
//       writes nothing; opened with the coach's link, set-up runs and its first save replaces np6 with a store that parses and holds the finished set-up; a tab
//       that had read answers before reloads when it next reads, and sends nothing.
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
  W.sentLog = []; W.open = (name, search) => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: {}, search, answer: (rec) => { W.sentLog.push([name, rec.kind]); return answer(rec); } }); T.run('(function(){var r=5;Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.tabs = {};
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate();
      for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } }
      await immediate();
      if (W.shared.pending.length) { busy = true; const evs = W.shared.pending.splice(0); if (W.deliver) for (const e of evs) for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T !== e.from && !T.reload) T.storage({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, storageArea: null }); } }
      for (const n of Object.keys(W.tabs)) if (W.tabs[n].reload) { busy = true; W.reloads = (W.reloads || 0) + 1; W.tabs[n] = W.open(n); }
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
  for (const mode of ['throw', 'null']) for (const ans of ['health-kidney', 'health-preg', 'leave-nut']) for (const pn of Object.keys(PROFS)) for (const held of [false, true]) {
    const D = `W ${mode} ${ans} ${pn}${held ? ' held mood' : ''}`;
    const W = world(stored(pn)); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    if (held) { W.shared.fail = (k) => k === 'np6'; await radio(W, 'A', 'dial-mood', 'mood-', 'mood-quick'); W.shared.fail = null; }
    W.deliver = false; await tap(W, 'B', 'myfood'); await tap(W, 'B', ans); await tap(W, 'B', 'sheet-done'); W.deliver = true;   /* A has not taken B's write in */
    const p = JSON.parse(W.shared.ls.np6).p, has = ans === 'leave-nut' ? (p.leave || []).indexOf('nut') >= 0 : (p.conds || []).indexOf(ans.slice(7)) >= 0;
    want(D, has, `B did not store ${ans}: the test needs it to`);
    const after = W.shared.ls.np6; readFail(W, 'A', mode);
    for (const [what, isTap, run] of WRITERS) { W.writes = []; const r = await run(W, pn);
      const onPlate = /^(?:Skipped it|I'll have this)/.test(what);   /* a tap on the plate card: under a failed read of a store this page read, no plate card is drawn (round 18, M1) */
      if (isTap && onPlate) want(`${D}, ${what}`, r === false || r === null, 'a plate-card tap is offered under a failed read: no plate should be drawn (round 18, M1)');
      else if (isTap) want(`${D}, ${what}`, r !== false && r !== null, 'the tap could not be made: the test needs it');
      want(`${D}, ${what}`, W.shared.ls.np6 === after, `np6 changed under a failed read: ${JSON.stringify(JSON.parse(W.shared.ls.np6).p)}`);
      want(`${D}, ${what}`, W.writes.indexOf('A') < 0, 'A wrote np6 under a failed read');
      if (isTap) want(`${D}, ${what}`, line(W, 'A'), 'no not-saved line after a tap whose write could not happen');
      want(`${D}, ${what}`, !/Kaju paneer/.test(W.tabs.A.text('v-plate')), 'A draws the nut plate under a failed read'); }
    readFail(W, 'A', null); await plan(W, 'B'); const tb = W.tabs.B.text('v-plate');
    if (ans === 'leave-nut') want(`${D}, B plans`, !/Kaju paneer/.test(tb) && (/Rajma masala/.test(tb) || /You mentioned insulin/.test(tb)), `B: ${tb.slice(0, 600)}`);
    else want(`${D}, B plans`, W.tabs.B.has('v-plate', 'refer-card') || /coach and doctor/.test(tb), `B is not referred: ${tb.slice(0, 120)}`); }
  // H: a tap under a failed read is held (SEEN): A's reads fail, A taps a mood; the reads work again, B stores another mood and A takes it in (the event, then
  // A's plan): A keeps the tapped mood with the line, its plan's write does not store it (a background write), and np6 keeps B's mood
  for (const mode of ['throw', 'null']) for (const pn of Object.keys(PROFS)) { const D = `H ${mode} ${pn}`;
    const W = world(stored(pn)); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    readFail(W, 'A', mode); const got = await radio(W, 'A', 'dial-mood', 'mood-', 'mood-quick'); readFail(W, 'A', null);
    want(D, got === 'mood-quick', 'the mood option is not drawn'); want(`${D}, after the tap`, line(W, 'A'), 'no not-saved line');
    await radio(W, 'B', 'dial-mood', 'mood-', 'mood-light'); await plan(W, 'A');
    const C = JSON.parse(W.tabs.A.run('window.__np6.t.sig()'))[1], st = (JSON.parse(W.shared.ls.np6).c || {}).mood;
    want(`${D}, after B's write and A's plan`, C.mood === 'quick', `A shows mood ${C.mood}, not the tapped "quick"`);
    want(`${D}, after B's write and A's plan`, line(W, 'A'), 'np6 lacks the tapped mood and the line is gone');
    want(`${D}, after B's write and A's plan`, st === 'light', `np6 holds mood ${st}, not B's "light"`); }
  // M (M1): a tab that read a store and now cannot read it sends nothing and draws no nut plate
  for (const mode of ['throw', 'text', 'null']) for (const ans of ['health-kidney', 'health-preg', 'leave-nut']) for (const deliver of [true, false]) {
    const D = `M ${mode} ${ans}, the storage event ${deliver ? 'delivered' : 'not delivered'}`;
    const W = world(stored('plain')); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    want(D, /Kaju paneer|Rajma masala/.test(W.tabs.A.text('v-plate')), 'A drew no plate before the fault: the test needs it to');
    readFail(W, 'A', mode === 'text' ? '{"p":' : mode); W.deliver = deliver; W.reloads = 0;
    await tap(W, 'B', 'myfood'); await tap(W, 'B', ans); await tap(W, 'B', 'sheet-done'); W.deliver = true;
    const p = JSON.parse(W.shared.ls.np6).p, has = ans === 'leave-nut' ? (p.leave || []).indexOf('nut') >= 0 : (p.conds || []).indexOf(ans.slice(7)) >= 0;
    want(D, has, `B did not store ${ans}: the test needs it to`);
    W.sentLog = []; const A0 = W.tabs.A;
    if (done(W.tabs.A)) await plan(W, 'A'); await tap(W, 'A', 'tab-plate'); await tap(W, 'A', 'remake'); await tap(W, 'A', 'read-fail-retry');
    if (await tap(W, 'A', 'tab-rescue')) { W.tabs.A.type('rin', 'dal makhani'); W.tabs.A.submit('rin'); await W.settle(); }
    const sentA = W.sentLog.filter(x => x[0] === 'A').map(x => x[1]);
    want(D, !sentA.some(k => /^(?:meals|tune|rescue|log)$/.test(k)), `A sent ${sentA.join(', ')} under a failed read`);
    await tap(W, 'A', 'tab-plate'); const ta = W.tabs.A.text('v-plate');
    want(D, !/Kaju paneer/.test(ta), `A draws the nut plate: ${ta.slice(0, 200)}`);
    if (mode !== 'text') { want(D, W.tabs.A === A0 && W.tabs.A.has('v-plate', 'read-fail'), `A does not show the read-fail card: ${ta.slice(0, 200)}`);
      want(D, !line(W, 'A'), 'the not-saved line shows though A changed nothing (Critic round 47, c7)');
      if (await tap(W, 'A', 'dial-mood')) { await tap(W, 'A', 'mood-quick'); want(`${D}, then a mood tap`, line(W, 'A'), 'no not-saved line after a tap whose write could not happen'); } else want(D, false, 'the mood dial is not drawn'); }
    else want(D, W.reloads > 0 && !done(W.tabs.A), 'with unparsable text A did not take it as no store (no reload to set-up)');
    readFail(W, 'A', null); }
  // L: the read fails at load (with the coach's link, so the page reaches set-up: m12)
  for (const mode of ['throw', 'null']) for (const pn of Object.keys(PROFS)) { const D = `L ${mode} ${pn}`;
    const W = world(stored(pn)); W.tabs.B = W.open('B'); await W.settle(); await tap(W, 'B', 'myfood'); await tap(W, 'B', 'health-kidney'); await tap(W, 'B', 'sheet-done');
    const after = W.shared.ls.np6; readFail(W, 'C', mode); W.writes = []; W.tabs.C = W.open('C', '?k=x'); await W.settle();
    const why = await setup(W, 'C', 'health-bp');
    want(D, why === '', `a tab opened with the coach's link under a failed read did not finish set-up (${why}): the test needs it to`);
    want(D, W.shared.ls.np6 === after && W.writes.indexOf('C') < 0, `set-up wrote np6 under a failed read: ${W.shared.ls.np6}`);
    readFail(W, 'C', null); await plan(W, 'B'); want(D, W.tabs.B.has('v-plate', 'refer-card') || /coach and doctor/.test(W.tabs.B.text('v-plate')), 'B lost its Kidney tick'); }
  // T (decision 3; m13): np6 that does not parse, or is not an object, is no store
  for (const txt of ['not json', '{"p":', '42', '"text"', 'null', '[1,2]']) {
    { const D = `T ${JSON.stringify(txt)}, the home screen`; const W = world({ np6: txt }); W.tabs.C = W.open('C'); await W.settle();
      want(D, W.shared.ls.np6 === txt && W.writes.length === 0, `np6 was written: ${W.shared.ls.np6}`);
      want(D, W.tabs.C.shown('v-setup') && !done(W.tabs.C), 'the page does not open on the first-run card'); }
    { const D = `T ${JSON.stringify(txt)}, the coach's link`; const W = world({ np6: txt }); W.tabs.C = W.open('C', '?k=x'); await W.settle(); const why = await setup(W, 'C', 'health-bp');
      want(D, why === '', `set-up: ${why}`); let s = null; try { s = JSON.parse(W.shared.ls.np6); } catch (e) {}
      want(D, !!(s && s.k === 'x' && s.p && s.p.done && (s.p.conds || []).indexOf('bp') >= 0), `np6 does not hold the finished set-up: ${W.shared.ls.np6}`); }
    { const D = `T ${JSON.stringify(txt)}, a tab that read answers before`; const W = world(stored('plain')); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      W.shared.ls.np6 = txt; W.sentLog = []; W.reloads = 0; if (done(W.tabs.A)) await plan(W, 'A'); await tap(W, 'A', 'remake');
      want(D, W.reloads > 0 && !done(W.tabs.A), 'the tab did not reload to set-up');
      want(D, !W.sentLog.some(x => x[0] === 'A' && /^(?:meals|tune|rescue|log)$/.test(x[1])), `A sent ${W.sentLog.map(x => x[1]).join(', ')}`);
      want(D, W.shared.ls.np6 === txt, `np6 was written before a set-up: ${W.shared.ls.np6}`); } }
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
  bad.slice(0, +(process.env.RF_ALL || 40)).forEach(x => console.log(x)); if (bad.length > 40) console.log(`... and ${bad.length - 40} more`);
  console.log(`read fail: ${cells} checks, ${bad.length} counter-examples, ${((Date.now() - t0) / 1000).toFixed(1)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('ERR', e.stack); process.exit(1); });
