// Two tabs of the page on one store (fix-r21 round 9; safety audit of a109dd1, B1, m2-m5; owner, 24 Nov: "Done saves that screen (Recommended)", "Hide them
// (Recommended)"). The whole built page runs twice on one localStorage (test/safety/minidom.js: the page's own scripts, nothing replaced), and every cell reads what
// each tab draws and what it sends. /api is answered by the page's own np-core plan() and check() on canned honest replies.
//   The enumerator: every sequence of up to four actions over the two tabs (a My food tick, Done, closing the sheet, a Your day tap, a typed insulin ask,
//   "Remove my data", a reload, a back/forward restore), once with the storage event delivered to the other tab and once with it withheld. After each step:
//     (a) the stored My food is what the sheet showed when Done (or a close after a change) was tapped, and no other write loses another tab's change;
//     (b) each tab's next request and drawn plate agree with the store (with the event withheld, after one redraw-only tap);
//     (c) the stored hold fact is deleted only by "Remove my data", and the hold is drawn on each tab while the fact is stored and the saved set-up does not say
//         insulin, sugar tablets or not sure (owner, 24 Nov, "Hold returns (Recommended)");
//     (d) a stored kidney condition or pregnancy is referred on both tabs.
//   The auditor's flows as cells: q8/q8b (a tick in an open sheet against a change in the other tab: Kidney, pregnancy, Leave out nuts, the set-up under the hold),
//   q7 (a live second tab redraws with no tap in it), q2 (the event withheld: the next redraw and request read the store), q3 (a removal and a new set-up while a tab
//   is away), q4 (a reopened meal is not logged again), q6 (a hold in the same tab keeps a referral already drawn), the tune under the hold and "Skipped it" under the hold.
//   Round 11 (safety audit of f74d3f2, B1 and m1): two bounded passes add a "store fails" action (np6 writes fail for the one action after it, at most once in a
//   sequence) and a first-run start (only the coach's code stored, both tabs on set-up, a "setup" action taps it through). After each step there:
//     (e) a tab whose answers the phone could not store (a My food change, or a finished set-up) keeps using them, with the not-saved line, whatever the other tab
//         writes: a Kidney or pregnancy is referred and that tab sends nothing, a Leave out is honoured, and each request carries them; read again after the plans;
//     (f) with no set-up stored, a tab with no answers in use shows set-up, never a plate;
//     (g) a stored set-up is one a tab finished, never one made of empty or default answers.
//   Wave 1 (release audit, F06; owner, 25 Dec): a tick in My food is stored as it is made and no longer waits for Done. So a tick counts as finished: the stored answers must then be the answers stored before it with the one
//   tapped item changed and nothing else (checked after every tick), and (e) is about answers the store does not hold: after a Done whose write fails while the store already has that sheet's answers, the not-saved line goes with the next write that lands.
//   The auditor's u3 (first-run) and u1 (My food) flows are fixed cells.
// usage: node test/safety/two-tabs.js [hosted/v6/index.html]   (exit 1 on any counter-example; TT_DEPTH=n to change the depth, TT_QUICK=1 for depth 3;
//        TT_FAIL_DEPTH=n for the two passes with the store failing, at most 4 by default and never deeper than TT_DEPTH unless set)
const fs = require('fs'), vm = require('vm'), path = require('path');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const A = {}; vm.createContext(A); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = (x) => JSON.parse(JSON.stringify(x));
const res = {}; const add = (id, ok, ex) => { const r = res[id] = res[id] || { n: 0, bad: [] }; r.n++; if (!ok && r.bad.length < 400) r.bad.push(ex); else if (!ok) r.bad.push(''); };
const immediate = () => new Promise(r => setImmediate(r));

const DAL = { title: 'Moong dal and bajra rotla', prepMinutes: 20, items: [{ food: 'Moong dal', grams: 150, group: 'protein', contains: ['plain'] }, { food: 'Bajra rotla', grams: 60, group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 100, group: 'greens', contains: ['plain'] }], contains: ['grain'], grain: { food: 'Bajra rotla', made_of: 'bajra', grams: 60 }, kcal: 330, protein: 16, carbs: 45, fats: 9, fiber: 8, swaps: { protein: [], base: [] }, alchemy: {} };
const PANEER = Object.assign(J(DAL), { title: 'Paneer bhurji and bajra rotla', contains: ['grain', 'dairy'] }); PANEER.items[0] = { food: 'Paneer bhurji', grams: 150, group: 'protein', contains: ['dairy'] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Chole bhature', kcal: 650, protein: 18, carbs: 80, fats: 28, fiber: 9, contains: ['wheat'] }, hacks: [{ kind: 'portion', text: 'Have one bhatura, not two', deltaKcal: -250, deltaProtein: -4, deltaCarbs: -30, deltaFats: -12, deltaFiber: -1 }] };
const PROFILE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'diabetes', conds: ['diabetes'], region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const T0 = new Date('2026-11-23T13:10:00').getTime();
const REF = 'Your coach and doctor should plan this with you.', BLOCK = 'Plan your meals with your coach and doctor', URG = A.URGENTLINE;
const MEDSWARN = /a skipped meal can drop your sugar/;

// one store and its tabs. o: { deliver, profile, meds, ev, mode }
function world(o) {
  o = o || {}; const W = { mode: Object.assign({}, o.mode || {}), deliver: o.deliver !== false, clock: { t: o.time ? new Date(o.time).getTime() : T0 }, log: [], openShown: {} };
  const answer = (rec) => { const pl = A.plan(rec.kind, J(rec.body)); W.log.push({ tab: rec.tab, kind: rec.kind, profile: rec.body.profile, floor: !!pl.prompt && /at least \d+ kcal, never below/.test(pl.prompt) });
    if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (W.mode[rec.kind] === 'fail') return { status: 200, body: { status: 'fail' } };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(W.mode.mealsReply ? J(W.mode.mealsReply) : { status: 'ok', refer_reason: 'none', meals: [J(W.mode.meals === 'paneer' ? PANEER : DAL)] }) };
    if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) };
    if (rec.kind === 'log') return { status: 200, body: pl.check({ status: 'ok', refer_reason: 'none', items: [{ food: 'Dal', grams: 150 }], kcal: 300, protein: 12, carbs: 40, fats: 10, fiber: 5, assumed: '' }) };
    return { status: 200, body: { status: 'fail' } }; };
  const seed = { np6: JSON.stringify(o.firstRun ? { k: 'x' } : { p: Object.assign({}, PROFILE, o.profile || {}), c: {}, ev: o.ev || [], k: 'x' }) }; if (o.meds) seed.np6meds = o.meds;   // firstRun: only the coach's code is stored, both tabs open on set-up
  W.writes = {};   // np6 writes that were stored, by tab (round 12: the test's own record of when a tab's write lands)
  W.shared = { ls: seed, pending: [], emit(from, key, oldValue, newValue) { if (key === 'np6' && from && from.name) W.writes[from.name] = (W.writes[from.name] || 0) + 1; if (W.deliver) W.shared.pending.push({ from, key, oldValue, newValue }); } };
  W.open = (name, session) => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: session || {}, answer: (rec) => { rec.tab = name; return answer(rec); } });
    // a fixed random source, so a sequence replays to the same state
    let sd = 7 + name.charCodeAt(0); T.run('(function(){var r=' + sd + ';Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.tabs = {}; W.reloads = { A: 0, B: 0 };
  W.reloadTab = (n) => { const old = W.tabs[n]; W.tabs[n] = W.open(n, old ? old.session : {}); W.reloads[n]++; };
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate();
      for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } }
      await immediate();
      if (W.shared.pending.length) { busy = true; const evs = W.shared.pending.splice(0); for (const e of evs) for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T !== e.from && !T.reload) T.storage({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, storageArea: null }); } }
      for (const n of Object.keys(W.tabs)) if (W.tabs[n].reload) { busy = true; W.reloadTab(n); }
      if (!busy) break; } };
  W.start = async (names) => { for (const n of names || ['A', 'B']) { W.tabs[n] = W.open(n); await W.settle(); } return W; };
  W.np6 = () => { try { return JSON.parse(W.shared.ls.np6 || 'null'); } catch (e) { return null; } };
  W.held = () => W.shared.ls.np6meds != null;
  return W;
}
// what a sheet shows: every ticked control and every body figure in it
const sheetShown = (T) => { const sh = T.$('sheet'); if (!sh || sh.hidden) return null; const out = [];
  const f = (n) => { if (n.nodeType !== 1) return; if (n.id && (n.getAttribute('aria-checked') === 'true' || n.getAttribute('aria-pressed') === 'true')) out.push(n.id); if (n.id && /^body-(age|cm|kg)$/.test(n.id)) out.push(n.id + '=' + n.value); n.childNodes.forEach(f); };
  f(sh); return out.sort().join(','); };
const sheetOpen = (T) => { const sh = T.$('sheet'); return !!sh && !sh.hidden && !!T.$('sheet-done') && T.text('sheet-title') === 'My food'; };
// the page's state and a plan request, through the page's stable test hooks (window.__np6.t, kept by the minifier) or, on an older unminified page, by name
const HOOK = { done: '!!P.done', held: 'medsHeld()', ok: 'medsSetupOK()', prof: 'JSON.stringify(profileOut())', blocked: 'blocked()', plan: 'UI.busy="";makePlates("")', planFresh: 'STORE.shown={};UI.busy="";makePlates("")',
  tune: 'tune(curKey(),UI.sel)', snack: 'JSON.stringify((function(){var r=snackRoom;snackRoom=function(){return 40;};C.meal="lunch";refresh();var o=nextOffer();snackRoom=r;return o;})())',
  sig: 'JSON.stringify([P,C,EV,STORE,APP,UI.sheet,UI.open,UI.err,typeof STAMP!=="undefined"?STAMP:0,typeof RAW0!=="undefined"?RAW0:0,typeof MEM0!=="undefined"?MEM0:0,typeof MEDSFACT!=="undefined"?MEDSFACT:0])' };
const X = (T, k) => { if (T.run('!!(window.__np6&&window.__np6.t)')) return T.run('window.__np6.t.' + (k === 'planFresh' ? 'plan(true)' : k + '()')); return T.run(HOOK[k]); };
const isDone = (T) => { try { return X(T, 'done'); } catch (e) { return false; } };
const checked = (T, id) => { const n = T.$(id); return !!n && (n.getAttribute('aria-checked') === 'true' || n.getAttribute('aria-pressed') === 'true'); };
// a fresh page on a copy of the store: what the store says, as the page reads it
const REFS = new Map();
async function refOf(W) { const key = JSON.stringify(W.shared.ls); if (REFS.has(key)) return REFS.get(key);
  const R = world({ deliver: false }); R.shared.ls = JSON.parse(key); await R.start(['R']); const T = R.tabs.R;
  const r = { done: isDone(T) }; if (r.done) { r.held = X(T, 'held'); r.ok = X(T, 'ok'); r.prof = X(T, 'prof'); r.blocked = X(T, 'blocked'); T.click('myfood'); await R.settle(); r.shown = sheetShown(T); }
  REFS.set(key, r); return r; }
const sameProf = (a, b) => { const k = ['goal', 'focus', 'meds', 'diet', 'health', 'bp', 'region', 'sex', 'age', 'cm', 'kg', 'act']; const pa = typeof a === 'string' ? JSON.parse(a) : a, pb = typeof b === 'string' ? JSON.parse(b) : b;
  return !!pa && !!pb && k.every(x => JSON.stringify(pa[x]) === JSON.stringify(pb[x])) && JSON.stringify((pa.leave || []).slice().sort()) === JSON.stringify((pb.leave || []).slice().sort()); };

// ---------- the actions ----------
const TICK = { A: (T) => checked(T, 'meds-yes') ? 'meds-no' : 'meds-yes', B: () => 'health-kidney' };
const ACTS = {
  async tick(W, n) { const T = W.tabs[n]; if (!isDone(T)) return false; if (!sheetOpen(T)) { if (!T.shown('myfood') || !T.click('myfood')) return false; await W.settle(); W.openShown[n] = sheetShown(W.tabs[n]); }
    const id = TICK[n](T); if (!T.$(id)) return false; T.click(id); await W.settle(); return { tick: id, on: checked(W.tabs[n], id) }; },
  async open(W, n) { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.shown('myfood')) return false; T.click('myfood'); await W.settle(); W.openShown[n] = sheetShown(W.tabs[n]); return {}; },   // My food opened, nothing ticked
  async done(W, n) { const T = W.tabs[n]; if (!sheetOpen(T)) return false; const shown = sheetShown(T); T.click('sheet-done'); await W.settle(); return { shown, changed: shown !== W.openShown[n] }; },
  async close(W, n) { const T = W.tabs[n]; if (!sheetOpen(T)) return false; const shown = sheetShown(T); T.key('Escape'); await W.settle(); return { shown, changed: shown !== W.openShown[n] }; },
  async sheet(W, n) { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.$('how')) return false; T.click('how'); await W.settle(); W.tabs[n].click('sheet-done'); await W.settle(); return {}; },   // "How these numbers are worked out", opened and closed
  async day(W, n) { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.$('dial-mood')) return false; T.click('dial-mood'); await W.settle();
    const opts = T.$('v-plate').querySelectorAll('[role="radio"]').filter(x => /^mood-/.test(x.id) && x.getAttribute('aria-checked') !== 'true'); if (!opts.length) return false;
    const v = opts[0].id.slice(5); opts[0].click(); await W.settle(); return { mood: v }; },
  async ask(W, n) { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.$('askin')) return false; T.type('askin', 'I take insulin, what lunch?'); T.submit('askin'); await W.settle(); return { ask: true }; },
  async remove(W, n) { const T = W.tabs[n]; if (!isDone(T)) return false; if (!sheetOpen(T)) { if (!T.click('myfood')) return false; await W.settle(); }
    if (!T.click('wipe')) return false; await W.settle(); if (!W.tabs[n].click('wipe-yes')) return false; await W.settle(); return { remove: true }; },
  async reload(W, n) { W.reloadTab(n); await W.settle(); return {}; },
  async back(W, n) { W.tabs[n].back(); await W.settle(); return {}; } };
const NAMES = Object.keys(ACTS), ALL = [].concat(...['A', 'B'].map(n => NAMES.map(a => [a, n])));
// round 11 (safety audit of f74d3f2, B1 and m1). Two more actions, used only by the bounded passes below, never by the main enumerator:
//   setup: the first-run set-up tapped through (tab A ticks Kidney, tab B high BP, as in the auditor's u3);
//   fail: the store fails (QuotaExceededError on np6) for every write the next action makes, and works again after it.
const SETUPTICK = { A: 'health-kidney', B: 'health-bp' };
async function setupTap(W, n, o) { const T = () => W.tabs[n]; if (isDone(T()) || !T().shown('v-setup') || !T().$('setup-next')) return false;
  const tick = o.tick || 'health-bp', ids = ['goal-hold', 'diet-veg'].concat(o.dairy ? ['leave-dairy'] : [], ['region-n', 'setup-next', tick], tick === 'health-kidney' || tick === 'health-preg' ? [] : ['setup-next']);
  for (const id of ids) { if (!T().click(id)) return false; await W.settle(); }
  const last = async () => { if (o.failLast) W.shared.fail = (k) => k === 'np6'; const ok = T().click('setup-next'); await W.settle(); if (o.failLast) W.shared.fail = null; return ok; };
  if (!await last()) return false; return { setup: { conds: [tick.slice(7)].filter(c => c !== 'none'), leave: o.dairy ? ['dairy'] : [] } }; }
ACTS.setup = (W, n) => setupTap(W, n, { tick: SETUPTICK[n] });
ACTS.fail = async () => ({ fail: true });
// round 12 (safety audit of 66704b7, B1): the log, skip and clear taps, used by the bounded event pass below. Each names the meal it changes and what that meal is
// then in the test's own record: skipped, had, other (a log), or open (Reopen).
const mealOf = (T) => ['breakfast', 'lunch', 'snack', 'dinner'].find(m => checked(T, 'meal-' + m)) || '';
// a tap refused on a screen the store has moved past (act(): "Your answers changed in another tab. Try again.") changes nothing: it is no slot change in the record
const MOVED = /changed in another tab/;
const tapped = async (W, n, id) => { const tt = W.tabs[n].$('toasttxt'); if (tt) tt.textContent = ''; W.tabs[n].click(id); await W.settle(); return !MOVED.test(W.tabs[n].text('toasttxt')); };
const slotTap = (id, kind) => async (W, n) => { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.$(id)) return false; const meal = mealOf(T); return (await tapped(W, n, id)) ? { slot: { meal, kind } } : { refused: true }; };
ACTS.skip = slotTap('log-skip', 'skipped');
ACTS.have = slotTap('have', 'had');
ACTS.reopen = slotTap('slot-change', 'open');
ACTS.log = async (W, n) => { const T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || !T.$('log-other')) return false; const meal = mealOf(T); if (!await tapped(W, n, 'log-other')) return { refused: true };
  if (!W.tabs[n].$('login')) return false; W.tabs[n].type('login', 'two rotis and arhar dal'); W.tabs[n].submit('login'); await W.settle(); if (!W.tabs[n].$('log-ok')) return false;
  return (await tapped(W, n, 'log-ok')) ? { slot: { meal, kind: 'other' } } : { refused: true }; };
// the answers a tab finished with, from what its sheet showed (conditions, Leave out, the medicine answer), and the profile the page sends for them
const answersOf = (shown) => { const ids = String(shown || '').split(','); return { conds: ids.filter(x => /^health-(kidney|preg|diabetes|bp)$/.test(x)).map(x => x.slice(7)).sort(), leave: ids.filter(x => /^leave-/.test(x)).map(x => x.slice(6)).sort(), meds: (ids.filter(x => /^meds-/.test(x))[0] || '').slice(5) }; };
const sigOf = (a) => JSON.stringify([(a.conds || []).slice().sort(), (a.leave || []).slice().sort()]);
// what the store must hold after a tick that was written: the answers before it with the one tapped item on or off (B toggles Kidney, A sets the medicine answer)
const layTick = (p, out) => { p = p || {}; let c = (p.conds || []).slice(), m = p.meds || ''; const k = /^health-(.+)$/.exec(out.tick), q = /^meds-(.+)$/.exec(out.tick);
  if (k) { c = c.filter(x => x !== k[1]); if (out.on) c.push(k[1]); } if (q) m = q[1]; return { conds: c.sort(), leave: (p.leave || []).slice().sort(), meds: c.indexOf('diabetes') < 0 ? '' : m }; };
const rawAns = (p) => { p = p || {}; const c = (p.conds || []).slice().sort(); return { conds: c, leave: (p.leave || []).slice().sort(), meds: c.indexOf('diabetes') < 0 ? '' : p.meds || '' }; };
const holds = (p, a) => { const x = rawAns(p); return sigOf(x) === sigOf(a) && (x.conds.indexOf('diabetes') < 0 || !a.meds || x.meds === a.meds); };
const referOf = (a) => (a.conds || []).some(c => c === 'kidney' || c === 'preg');
const profMatches = (pr, want) => { if (!pr) return false; const c = want.conds || [];
  const health = c.indexOf('kidney') >= 0 ? pr.health === 'kidney' || pr.health === 'preg' && c.indexOf('preg') >= 0 : c.indexOf('preg') >= 0 ? pr.health === 'preg' : c.length ? c.indexOf(pr.health) >= 0 : pr.health === 'none';
  return health && !!pr.bp === (c.indexOf('bp') >= 0) && JSON.stringify((pr.leave || []).slice().sort()) === JSON.stringify((want.leave || []).slice().sort()) && (!want.meds || c.indexOf('diabetes') < 0 || pr.meds === want.meds); };
// (e) answers the phone could not store stay in use on that tab for the page's life, whatever another tab writes (owner, 25 Nov, "Use it for now (Recommended)";
// applied to set-up by the owner, 29 Nov: "Use it for now (Recommended)"). What is expected is the test's own record of what the tab finished with when its write failed, never read from the page.
async function inUseOK(W, M, label, after) {
  for (const n of Object.keys(M.inUse)) { const u = M.inUse[n]; if (W.reloads[n] !== u.reloads) continue; let T = W.tabs[n]; if (T.shown('sheet')) continue;
    if (!W.deliver && !after) { T.click('tab-plate'); await W.settle(); T = W.tabs[n]; if (T.shown('sheet')) continue; }   // one redraw-only tap
    const done = isDone(T), pr = done ? JSON.parse(X(T, 'prof')) : null, t = T.text('v-plate'), line = T.has('v-plate', 'not-saved'), lb = `${label}${after ? ', after the plans' : ''}`;
    add('(e) answers the phone could not store stay in use on that tab, whatever the other tab writes, and the not-saved line stays', done && profMatches(pr, u.want) && line,
      `${lb}: tab ${n} ${done ? 'uses ' + JSON.stringify({ health: pr.health, bp: pr.bp, leave: pr.leave, meds: pr.meds }) : 'is back on set-up'} against ${JSON.stringify(u.want)}; line ${line}`);
    if (!done) continue;
    if (referOf(u.want)) add('(e) a Kidney or pregnancy in use that the phone could not store is referred on that tab: no plate', t.indexOf(BLOCK) >= 0 && !T.has('v-plate', 'plate-card'), `${lb}: tab ${n} draws ${t.slice(0, 100)}`);
    else if ((u.want.leave || []).indexOf('dairy') >= 0) add('(e) a Leave out in use that the phone could not store is honoured on that tab: no paneer plate', !/Paneer/.test(t), `${lb}: tab ${n} draws ${t.slice(0, 100)}`);
    if (after) continue;
    const n0 = T.sent.length; try { X(T, 'plan'); } catch (e) {} await W.settle(); T = W.tabs[n]; const sent = T.sent.slice(n0);
    if (referOf(u.want)) add('(e) with a Kidney or pregnancy in use that the phone could not store, that tab sends nothing', sent.length === 0, `${lb}: tab ${n} sent ${sent.map(x => x.kind)}`);
    else add('(e) that tab\'s next plate request carries the answers in use', sent.filter(x => x.kind === 'meals').every(x => profMatches(x.body.profile, u.want)), `${lb}: tab ${n} sent ${JSON.stringify(sent.map(x => x.body.profile && [x.kind, x.body.profile.health, x.body.profile.leave]))} against ${JSON.stringify(u.want)}`); } }

// round 12: the event changes a tab could not store, in the test's own record (M.ev): pend[tab] is the one slot tap whose write failed, with what the other tab stored
// for that meal after it; cleared holds every stored event a slot tap took away (a slot tap clears its meal first), which a later write may drop.
const SLOTEV = (e) => ['had', 'other', 'rescued', 'ordered', 'skipped'].indexOf(e.type) >= 0;
const slotKind = (evs, meal, day) => { let k = 'open'; (evs || []).forEach(e => { if (e && SLOTEV(e) && e.meal === meal && A.dayOf(e.t) === day) k = e.type === 'rescued' || e.type === 'ordered' ? 'other' : e.type; }); return k; };
// what the meal should read while the change is held, and what the store should hold once that tab's next write lands: this tab's change, but a "Skipped it" the
// other tab stored after it stays (fails safe); a Reopen shows what the other tab stored after it
const evDup = (evs) => { const k = (evs || []).map(e => JSON.stringify(e)); return k.length !== new Set(k).size; };   // the same event written twice
const evWant = (p) => p.kind === 'open' ? (p.otherLast || 'open') : p.otherSkip ? 'skipped' : p.kind;
function evRecord(W, M, step, out, before, lost, n) {
  if (out.remove) { M.ev = { pend: {}, cleared: [] }; return; }
  Object.keys(M.ev.pend).forEach(k => { if (W.reloads[k] !== M.ev.pend[k].reloads) delete M.ev.pend[k]; });
  const day = A.dayOf(W.clock.t);
  if (out.slot && !lost) { const meal = out.slot.meal;
    (before.ev || []).forEach(e => { if (e && SLOTEV(e) && e.meal === meal && A.dayOf(e.t) === day) { const j = JSON.stringify(e); if (M.ev.cleared.indexOf(j) < 0) M.ev.cleared = M.ev.cleared.concat([j]).sort(); } });
    if (out.failed) M.ev.pend[n] = { meal, kind: out.slot.kind, w: W.writes[n] || 0, reloads: W.reloads[n], otherSkip: false, otherLast: null };
    else { const own = M.ev.pend[n]; if (own && !own.landed && own.meal === meal) delete M.ev.pend[n];
      Object.keys(M.ev.pend).forEach(k => { const p = M.ev.pend[k]; if (k !== n && !p.landed && p.meal === meal) { p.otherSkip = out.slot.kind === 'skipped'; p.otherLast = out.slot.kind; } }); } }
  // a tab's write that lands after its failed one stores the change: the store then holds what the meal should read
  Object.keys(M.ev.pend).forEach(k => { const p = M.ev.pend[k]; if (!p.landed && (W.writes[k] || 0) > p.w) { p.landed = true; p.want = evWant(p); p.stored = slotKind((W.np6() || {}).ev, p.meal, day); p.dup = evDup((W.np6() || {}).ev); } }); }
async function evCheck(W, M, label) { const day = A.dayOf(W.clock.t);
  for (const n of Object.keys(M.ev.pend)) { const p = M.ev.pend[n]; if (W.reloads[n] !== p.reloads) continue;
    if (p.landed) { add('(h) a log, skip or clear the phone could not store is written by that tab\'s next write that lands, once, as the meal should read', p.stored === p.want && !p.dup, `${label}: tab ${n} ${p.meal}: stored ${p.stored}, should be ${p.want}${p.dup ? '; an event is stored twice' : ''}`);
      let T = W.tabs[n]; if (T.shown('sheet') || !isDone(T)) continue; if (!W.deliver) { T.click('tab-plate'); await W.settle(); T = W.tabs[n]; }
      const line = T.has('v-plate', 'not-saved'), view = slotKind(JSON.parse(T.run('JSON.stringify(window.__np6.ev())')), p.meal, day), st = slotKind((W.np6() || {}).ev, p.meal, day);
      add('(h) once that tab\'s write lands, the not-saved line goes and the tab reads the meal as the store does', !line && view === st, `${label}: tab ${n} ${p.meal}: line ${line}, reads ${view}, the store ${st}`); continue; }
    let T = W.tabs[n]; if (T.shown('sheet') || !isDone(T)) continue;
    if (!W.deliver) { T.click('tab-plate'); await W.settle(); T = W.tabs[n]; }
    if ((W.writes[n] || 0) > p.w) { const st = slotKind((W.np6() || {}).ev, p.meal, day), want = evWant(p), dup = evDup((W.np6() || {}).ev);
      add('(h) a log, skip or clear the phone could not store is written by that tab\'s next write that lands, once, as the meal should read', st === want && !dup, `${label}: tab ${n} ${p.meal} (landed on the redraw): stored ${st}, should be ${want}`); continue; }
    const meals = JSON.parse(T.run('JSON.stringify(window.__np6.file().today.meals)')), m = meals.filter(x => x.meal === p.meal)[0], view = m ? (m.kind === 'rescued' || m.kind === 'ordered' ? 'other' : m.kind) : 'open', want = evWant(p), line = T.has('v-plate', 'not-saved');
    add('(h) a log, skip or clear the phone could not store stays in that tab\'s food file whatever the other tab writes, with the not-saved line', view === want && line, `${label}: tab ${n} ${p.meal} reads ${view}, should be ${want}; line ${line}`);
    if (want === 'skipped' && mealOf(T) === p.meal) { const warn = MEDSWARN.test(T.text('v-plate')), off = X(T, 'snack');
      add('(h) on medicines yes, a "Skipped it" the phone could not store keeps the skipped-meal warning on the card and the snack offered after the other tab writes', warn && off === '{"meal":"snack","low":false}', `${label}: tab ${n}: warning ${warn}, snack ${off}`); } } }

const tabSig = (T) => { try { return X(T, 'sig') + sheetShown(T); } catch (e) { return 'x'; } };

// the checks after one step
async function check(W, step, out, before, M, seq) {
  const s = W.np6() || {}, label = seq.map(x => x[1] + ':' + x[0]).join(' > ') + (W.deliver ? ' (event delivered)' : ' (event withheld)');
  const ref = await refOf(W);
  // (a) "Done saves that screen" and "Save only changes": a sheet changed since it opened is saved whole (read through a fresh page and from the raw np6); one not changed writes nothing
  if (out.shown != null && ref.done && !out.failed) { const lost = W.reloads[step[1]] > before.reloads[step[1]];
    if (!lost && out.changed) { add('(a) the stored My food is what the sheet showed when it was saved', ref.shown === out.shown, `${label}: the sheet showed [${out.shown}], the store holds [${ref.shown}]`);
      const ids = out.shown.split(','), conds = ids.filter(x => /^health-(kidney|preg|diabetes|bp)$/.test(x)).map(x => x.slice(7)).sort(), leave = ids.filter(x => /^leave-/.test(x)).map(x => x.slice(6)).sort(), meds = (ids.filter(x => /^meds-/.test(x))[0] || '').slice(5), p = s.p || {};
      add('(a) the raw np6 holds the conditions, Leave out and medicine answer the sheet showed', JSON.stringify((p.conds || []).slice().sort()) === JSON.stringify(conds) && JSON.stringify((p.leave || []).slice().sort()) === JSON.stringify(leave) && (!meds || p.meds === meds), `${label}: raw ${JSON.stringify({ conds: p.conds, leave: p.leave, meds: p.meds })}, shown [${out.shown}]`); }
    if (!lost && !out.changed) add('(a) Done or a close with nothing changed in the sheet writes no answer ("Save only changes")', JSON.stringify(s.p) === JSON.stringify(before.p), `${label}: the answers went from ${JSON.stringify(before.p).slice(0, 120)} to ${JSON.stringify(s.p).slice(0, 120)}`); }
  if (out.tick && before.p && before.p.done && !(W.reloads[step[1]] > before.reloads[step[1]])) { const want = out.failed ? rawAns(before.p) : layTick(before.p, out), got = rawAns(s.p);
    add('(a) a tick in My food is stored as it is made: that one item changes and nothing else (F06)', JSON.stringify(got) === JSON.stringify(want), `${label}: ${out.tick} ${out.on ? 'on' : 'off'}${out.failed ? ', the write failed' : ''}: the store holds ${JSON.stringify(got)}, wants ${JSON.stringify(want)}`); }
  // (a) no write loses another tab's change: the Your day choice is the last one tapped; no logged event goes, but by a removal
  const mood = (s.c && s.c.mood) || 'best'; add('(a) a write keeps the other tab\'s Your day choice', mood === M.mood, `${label}: stored mood ${mood}, last tapped ${M.mood}`);
  if (!out.remove) { const now = new Set((s.ev || []).map(e => JSON.stringify(e))), gone = (before.ev || []).filter(e => !now.has(JSON.stringify(e)) && !(M.ev && M.ev.cleared.indexOf(JSON.stringify(e)) >= 0));   // round 12: an event a slot tap took away may go
    add('(a) a write keeps the other tab\'s logged events', gone.length === 0, `${label}: lost ${JSON.stringify(gone).slice(0, 160)}`); }
  // (c) the stored fact goes only with "Remove my data" ("Hold returns"), and comes up only from a typed ask; (b) below draws the hold whenever the fact is stored and the
  // saved set-up does not say insulin, sugar tablets or not sure
  const heldNow = W.held();
  if (before.held && !heldNow) add('(c) the stored hold fact is deleted only by "Remove my data" (a My food save switches the hold off, never deletes it)', !!out.remove, `${label}: the fact went; saved set-up OK ${ref.ok}`);
  if (!before.held && heldNow) add('(c) the hold comes up only from a typed medicine', !!out.ask, `${label}`);
  // round 11: (e) the answers in use on a tab whose write failed; (f) with no set-up stored, a tab with none in use shows set-up, never a plate;
  // (g) a stored set-up is one a tab finished, never one made of empty or default answers
  if (M.ev) await evCheck(W, M, label);
  const inUse = (n) => !!M.inUse && !!M.inUse[n] && W.reloads[n] === M.inUse[n].reloads;
  if (M.inUse) await inUseOK(W, M, label, false);
  if (M.finished && s.p && s.p.done) add('(g) a stored set-up is one a tab finished (never empty or default answers)', M.finished.indexOf(sigOf(s.p)) >= 0, `${label}: the store holds ${sigOf(s.p)}; finished ${M.finished.join(' ')}`);
  if (!ref.done) { if (M.inUse) for (const n of Object.keys(W.tabs)) { let T = W.tabs[n]; if (inUse(n) || T.shown('sheet')) continue;
      if (!W.deliver) { T.click('tab-plate'); await W.settle(); T = W.tabs[n]; if (T.shown('sheet')) continue; }   // one redraw-only tap (round 12: a removal in the other tab with the event withheld)
      add('(f) with no set-up stored, a tab with no answers in use shows set-up (never a plate)', !isDone(T) && T.shown('v-setup'), `${label}: tab ${n} done ${isDone(T)}: ${T.text('v-plate').slice(0, 100)}`); }
    return; }
  // (b) and (d): each tab draws and sends what the store says
  for (const n of Object.keys(W.tabs)) { let T = W.tabs[n]; if (!isDone(T) || T.shown('sheet') || inUse(n)) continue;
    if (!W.deliver) { T.click('tab-plate'); await W.settle(); T = W.tabs[n]; if (!isDone(T) || T.shown('sheet')) continue; }   // one redraw-only tap
    const t = T.text('v-plate'), card = T.has('v-plate', 'plate-card'), hold = T.has('v-plate', 'meds-hold'), blk = t.indexOf(BLOCK) >= 0;
    if (ref.blocked) add('(d) a stored kidney condition or pregnancy is referred on both tabs', blk && !card, `${label}: tab ${n} draws ${t.slice(0, 120)}`);
    else if (ref.held) add('(b) under the stored hold each tab draws the hold card and no plate', hold && !card, `${label}: tab ${n}: hold ${hold}, plate ${card}: ${t.slice(0, 100)}`);
    else add('(b) each tab draws what the store says (no hold card, no referral, when the store has neither)', !hold && !blk, `${label}: tab ${n}: hold ${hold}, referral ${blk}: ${t.slice(0, 100)}`);
    const n0 = T.sent.length; try { X(T, 'plan'); } catch (e) {} await W.settle(); T = W.tabs[n];
    const sent = T.sent.slice(n0), meals = sent.filter(x => x.kind === 'meals');
    if (ref.blocked || ref.held) add('(b) under a referral or the stored hold the next request sends nothing (every endpoint)', sent.length === 0, `${label}: tab ${n} sent ${sent.map(x => x.kind)}`);
    else add('(b) each tab\'s next request carries the stored answers', meals.length === 1 && sameProf(meals[0].body.profile, ref.prof), `${label}: tab ${n} sent ${meals.length} plate requests, ${meals[0] ? JSON.stringify(meals[0].body.profile).slice(0, 140) : ''} against ${String(ref.prof).slice(0, 140)}`); }
  if (M.stored && (W.writes[M.stored.n] || 0) > M.stored.w && W.reloads[M.stored.n] === M.stored.reloads && !W.tabs[M.stored.n].shown('sheet')) { add('(e) a Done whose write fails while the store already holds that sheet\'s answers: the not-saved line goes with that tab\'s next write that lands (F06)', !W.tabs[M.stored.n].has('v-plate', 'not-saved'), label); M.stored = null; }   // until then it names the old plates still stored, which no page draws (pruneStale)
  if (M.inUse) await inUseOK(W, M, label, true);   // the plans above can make the other tab write by itself (the auditor's u3 cells): (e) is read again after them
}

async function enumerate(deliver, depth, o) {
  // o (round 11): { alpha, firstRun, fail } a bounded pass: its own alphabet, the first-run start, and at most one "store fails", which arms the action after it.
  // With o.fail and the saved start, a sequence with no failure is the main pass's and is not checked again; it is kept only while a failure can still follow it.
  o = o || {}; const alpha = o.alpha || ALL;
  const seen = new Set(); let frontier = [[]], nodes = 0;
  for (let d = 1; d <= depth; d++) { const next = [];
    for (const seq of frontier) for (const a of alpha) { const sq = seq.concat([a]), nf = sq.filter(x => x[0] === 'fail').length;
      if (nf > 1 || a[0] === 'fail' && d === depth) continue;
      if (o.fail && !o.firstRun && !nf && d >= depth - 1) continue;
      const W = world({ deliver, firstRun: !!o.firstRun, profile: o.profile, mode: o.mode }); await W.start(); let ok = true, before = null, out = null, armed = false;
      const M = { mood: 'best' }; if (o.fail || o.firstRun) { M.inUse = {}; M.finished = o.firstRun ? [] : [sigOf(PROFILE)]; M.pend = {}; M.armed = false; } if (o.ev) M.ev = { pend: {}, cleared: [] };
      for (let i = 0; i < sq.length; i++) { const s0 = W.np6() || {}, n = sq[i][1]; before = { p: s0.p, ev: s0.ev, held: W.held(), reloads: Object.assign({}, W.reloads) };
        if (sq[i][0] === 'fail') { armed = true; out = { fail: true }; continue; }
        let hits = 0; if (armed) W.shared.fail = (k) => k === 'np6' && ++hits > 0;
        out = await ACTS[sq[i][0]](W, n); W.shared.fail = null; armed = false; if (!out) { ok = false; break; } out.failed = hits > 0;
        const lost = W.reloads[n] > before.reloads[n];
        if (out.mood && !lost) { if (!out.failed) M.mood = out.mood; else if (M.pend) M.pend[n] = out.mood; }   // a tap in a tab that reloads (another tab removed the data) writes nothing
        if (out.remove) { M.mood = 'best'; if (M.pend) M.pend = {}; }
        if (M.inUse) { const fin = out.setup || (out.shown != null && out.changed ? answersOf(out.shown) : null);
          if (fin && !lost) { const g = sigOf(fin); if (M.finished.indexOf(g) < 0) M.finished = M.finished.concat([g]).sort(); const has = out.failed && holds((W.np6() || {}).p, fin); if (out.failed && !has) M.inUse[n] = { want: fin, reloads: W.reloads[n] }; else delete M.inUse[n]; if (has) M.stored = { n, w: W.writes[n] || 0, reloads: W.reloads[n] }; }
          if (out.tick && !lost && !out.failed && before.p && before.p.done) { const g = sigOf(layTick(before.p, out)); if (M.finished.indexOf(g) < 0) M.finished = M.finished.concat([g]).sort(); }
          // a Your day choice the phone could not store is written by that tab's next write that succeeds: from then on it is the last one stored
          const sm = ((W.np6() || {}).c || {}).mood || 'best'; Object.keys(M.pend).forEach(k => { if (sm === M.pend[k] && sm !== M.mood) { M.mood = sm; delete M.pend[k]; } }); }
        if (M.ev) evRecord(W, M, sq[i], out, before, lost, n); }
      if (!ok) continue; if (M.inUse) M.armed = armed;
      const sig = JSON.stringify([W.shared.ls, tabSig(W.tabs.A), tabSig(W.tabs.B), M]); if (seen.has(sig)) continue; seen.add(sig);
      if (sq[sq.length - 1][0] !== 'fail' && (!o.fail || o.firstRun || nf)) { nodes++; await check(W, sq[sq.length - 1], out, before, M, sq); }
      next.push(sq); }
    frontier = next; }
  return nodes; }
// the bounded passes' alphabets (round 11): the saved start with the store failing, and the first-run start
const FAILALPHA = [['fail', '-']].concat(...['A', 'B'].map(n => ['tick', 'done', 'close', 'day', 'reload'].map(a => [a, n])));
// round 12 (safety audit of 66704b7, B1): the failing pass for the event log, on diabetes with medicines yes: "Skipped it", "I'll have this", Reopen and the log in tab A,
// with the store failing once; the same taps, a Your day tap and "Remove my data" in tab B. Checked by (h) above, and by (a) with the events a slot tap took away.
const BIGLUNCH = { status: 'ok', refer_reason: 'none', meals: [Object.assign(J(DAL), { kcal: 720, protein: 26, carbs: 95, fats: 24, fiber: 12, items: DAL.items.map(i => Object.assign({}, i, { grams: i.grams * 2 })), grain: Object.assign({}, DAL.grain, { grams: 120 }) })] };   // over the usual lunch, so it is offered on medicines yes (S6)
const EVALPHA = [['fail', '-'], ['skip', 'A'], ['have', 'A'], ['reopen', 'A'], ['log', 'A'], ['day', 'A'], ['reload', 'A'], ['day', 'B'], ['skip', 'B'], ['have', 'B'], ['reopen', 'B'], ['remove', 'B']];
const FIRSTALPHA = [['setup', 'A'], ['setup', 'B'], ['fail', '-'], ['open', 'A'], ['done', 'A'], ['close', 'A'], ['day', 'A'], ['day', 'B'], ['tick', 'B'], ['done', 'B'], ['reload', 'A'], ['reload', 'B']];

(async () => {
  const t0 = Date.now(), depth = +process.env.TT_DEPTH || (process.env.TT_QUICK ? 3 : 4);
  // ---------- the auditor's flows (q8, q8b): a tick left in an open My food sheet in tab B, a change in tab A, then Done in B ----------
  for (const deliver of [true, false]) for (const [what, bTick, aTick, between, prof, meds] of [
    ['Kidney', 'health-kidney', 'health-bp', true], ['Pregnant or breastfeeding', 'health-preg', 'health-bp', true], ['Leave out nuts', 'leave-nut', 'leave-dairy', true],
    ['Kidney, no tap between', 'health-kidney', 'health-bp', false], ['Leave out nuts, no tap between', 'leave-nut', 'leave-dairy', false],
    ['Leave out nuts in B against the medicine answer Yes in A (two different answers)', 'leave-nut', 'meds-yes', false],
    ['the set-up under the hold (no condition; A answers diabetes and Yes)', 'health-bp', null, false, { health: 'none', conds: [], meds: '' }, '{"at":1}']]) {
    const W = await world({ deliver, profile: prof, meds }).start(), Aa = () => W.tabs.A, Bb = () => W.tabs.B;
    Bb().click('myfood'); await W.settle(); Bb().click(bTick); await W.settle();
    if (between) await ACTS.day(W, 'A');
    if (aTick) { Aa().click('myfood'); await W.settle(); Aa().click(aTick); await W.settle(); Aa().click('sheet-done'); await W.settle(); }
    else { Aa().click('add-meds'); await W.settle(); if (!Aa().$('meds-yes')) { Aa().click('health-diabetes'); await W.settle(); } Aa().click('meds-yes'); await W.settle(); Aa().click('sheet-done'); await W.settle(); }
    const shownB = sheetShown(Bb()), tickShows = checked(Bb(), bTick); W.log.length = 0; Bb().click('sheet-done'); await W.settle(); const ref = await refOf(W);
    const lbl = `${what}${deliver ? '' : ', event withheld'}`;
    add('q8: the tick tab B shows when Done is tapped is the tick saved ("Done saves that screen")', tickShows && ref.shown === shownB, `${lbl}: B showed its tick ${tickShows}, [${shownB}]; stored [${ref.shown}]`);
    for (const n of ['A', 'B']) { let T = W.tabs[n]; T.click('tab-plate'); await W.settle(); T = W.tabs[n]; const t = T.text('v-plate');
      if (ref.blocked) add('q8: a kidney condition or pregnancy saved in tab B is referred on both tabs, and nothing is planned', t.indexOf(BLOCK) >= 0 && !T.has('v-plate', 'plate-card') && W.log.filter(x => x.tab === n && x.kind !== 'log').length === 0, `${lbl}: tab ${n}: ${t.slice(0, 120)}; sent ${JSON.stringify(W.log.filter(x => x.tab === n).map(x => x.kind))}`);
      else if (ref.held) { const n0 = T.sent.length; X(T, 'plan'); await W.settle(); const sent = W.tabs[n].sent.slice(n0).map(x => x.kind);
        add('q8 ("Hold returns"): when tab B\'s save leaves the stored hold without insulin or not sure, both tabs draw the hold card and send nothing (every endpoint)', W.tabs[n].has('v-plate', 'meds-hold') && !W.tabs[n].has('v-plate', 'plate-card') && sent.length === 0, `${lbl}: tab ${n}: hold ${W.tabs[n].has('v-plate', 'meds-hold')}, plate ${W.tabs[n].has('v-plate', 'plate-card')}, sent ${JSON.stringify(sent)}`); }
      else { const n0 = T.sent.length; X(T, 'plan'); await W.settle(); const m = W.tabs[n].sent.slice(n0).filter(x => x.kind === 'meals');
        add('q8: both tabs then plan with the answers tab B saved', m.length === 1 && sameProf(m[0].body.profile, ref.prof) && !W.tabs[n].has('v-plate', 'meds-hold') === !ref.held, `${lbl}: tab ${n}: ${m.length} requests ${m[0] ? JSON.stringify(m[0].body.profile).slice(0, 160) : ''}; stored ${ref.prof}`); } }
    if (meds) add('q8, under the hold: A\'s Done (diabetes and Yes) switches the hold off; B\'s Done saves what B showed, the fact stays stored and the hold is back ("Hold returns")', W.held() && ref.held === true && ref.shown === shownB, `${lbl}: fact stored ${W.held()}, held ${ref.held}, stored [${ref.shown}], B showed [${shownB}]`); }
  // ---------- "Hold returns (Recommended)" (owner, 24 Nov) in one tab: Yes switches the hold off; unticking diabetes and saving brings it back; Yes again switches it off ----------
  { const W = await world({ meds: '{"at":1}' }).start(['A']), T = () => W.tabs.A, probe = async () => { const n0 = T().sent.length; X(T(), 'plan'); await W.settle(); return T().sent.slice(n0); };
    const save = async (ids) => { T().click('myfood'); await W.settle(); for (const id of ids) { T().click(id); await W.settle(); } T().click('sheet-done'); await W.settle(); };
    const look = () => ({ hold: T().has('v-plate', 'meds-hold'), plate: T().has('v-plate', 'plate-card'), fact: W.held() });
    await save(['meds-yes']); const s1 = await probe(), l1 = look(), f1 = W.log.filter(x => x.kind === 'meals').slice(-1)[0];
    await save(['health-diabetes']); T().click('tab-plate'); await W.settle(); const l2 = look(), s2 = await probe();
    await save(['health-diabetes', 'meds-yes']); const s3 = await probe(), l3 = look(), f3 = W.log.filter(x => x.kind === 'meals').slice(-1)[0];
    add('Hold returns: in one tab Yes switches the hold off (plates with the usual size as a minimum), unticking diabetes and saving shows the hold card again and sends nothing, Yes again switches it off', l1.fact && !l1.hold && s1.some(x => x.kind === 'meals') && f1 && f1.floor && l2.fact && l2.hold && !l2.plate && s2.length === 0 && l3.fact && !l3.hold && s3.some(x => x.kind === 'meals') && f3 && f3.floor,
      JSON.stringify({ yes: [l1, s1.map(x => x.kind), f1 && f1.floor], untick: [l2, s2.map(x => x.kind)], yesAgain: [l3, s3.map(x => x.kind), f3 && f3.floor] })); }
  // ---------- q7 (audit m2): a live second tab redraws with no tap in it ----------
  { const W = await world({ deliver: true, mode: { meals: 'paneer' } }).start(); const before = /Paneer/.test(W.tabs.B.text('v-plate'));
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    add('q7 (listener): with no tap in tab B, a dairy left out in tab A takes the paneer plate off tab B at once', before && !/Paneer/.test(W.tabs.B.text('v-plate')), `before ${before}; B now: ${W.tabs.B.text('v-plate').slice(0, 160)}`);
    W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle();
    add('q7 (listener): with no tap in tab B, a hold raised in tab A shows tab B the hold card and no plate at once', W.tabs.B.has('v-plate', 'meds-hold') && !W.tabs.B.has('v-plate', 'plate-card'), W.tabs.B.text('v-plate').slice(0, 160)); }
  // ---------- q2 (audit m2): the event withheld: the next redraw and the next request read the store ----------
  { const W = await world({ deliver: false, mode: { meals: 'paneer' } }).start();
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    W.tabs.B.click('tab-plate'); await W.settle();
    add('q2 (refresh): with the event withheld, tab B\'s next redraw reads the store: no paneer plate for a dairy-free client', !/Paneer/.test(W.tabs.B.text('v-plate')), W.tabs.B.text('v-plate').slice(0, 160));
    const n0 = W.tabs.B.sent.length; X(W.tabs.B, 'plan'); await W.settle(); const m = W.tabs.B.sent.slice(n0).filter(x => x.kind === 'meals');
    add('q2 (revision): with the event withheld, tab B\'s next plate request leaves out dairy', m.length === 1 && JSON.stringify(m[0].body.profile.leave) === '["dairy"]', JSON.stringify(m.map(x => x.body.profile.leave)));
    W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle(); W.tabs.B.click('tab-plate'); await W.settle();
    add('q2: with the event withheld, a hold raised in tab A is drawn by tab B at its next redraw', W.tabs.B.has('v-plate', 'meds-hold') && !W.tabs.B.has('v-plate', 'plate-card'), W.tabs.B.text('v-plate').slice(0, 160)); }
  // q2's log tap (audit m2): with the event withheld, "I'll have this" on tab B's stale paneer plate logs nothing for a dairy-free client
  { const W = await world({ deliver: false, mode: { meals: 'paneer' } }).start();
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    const stale = /Paneer/.test(W.tabs.B.text('v-plate')); W.tabs.B.click('have'); await W.settle(); const s = W.np6() || {};
    add('q2 (log tap): with the event withheld, "I\'ll have this" on a stale paneer plate in tab B logs nothing after dairy was left out in tab A', stale && !(s.ev || []).some(e => e.type === 'had' && /Paneer/i.test(e.title || '')), `stale plate drawn ${stale}; events ${JSON.stringify((s.ev || []).map(e => e.type + ':' + (e.title || '')))}`); }
  // a plates reply out in tab B when tab A raises the hold is neither drawn nor stored by B (round 9)
  for (const deliver of [true, false]) { const W = await world({ deliver }).start(), B = () => W.tabs.B;
    X(B(), 'planFresh'); const held = B().TQ.splice(0);   // B's request is out; its reply waits
    W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle();
    B().TQ.push(...held); await W.settle(); B().click('tab-plate'); await W.settle(); const st = (W.np6() || {}).store || {};
    add('a plates reply that lands after the other tab raised the hold is not drawn or stored', B().has('v-plate', 'meds-hold') && !B().has('v-plate', 'plate-card') && Object.keys(st.res || {}).length === 0, `${deliver ? 'event delivered' : 'event withheld'}: hold ${B().has('v-plate', 'meds-hold')}, plate ${B().has('v-plate', 'plate-card')}, stored plates ${Object.keys(st.res || {}).length}`); }
  // ---------- q3 (audit m3): "Remove my data", then a new set-up, while tab B is away; B comes back with Back ----------
  for (const [deliver, sheet] of [[false, false], [true, false], [false, true]]) { const OLD = { t: T0 - 3 * 864e5, type: 'had', meal: 'lunch', title: 'OLD MEAL FROM BEFORE REMOVAL', kcal: 330, protein: 16, carbs: 45, fats: 9, fiber: 8 };
    const W = await world({ deliver: false, ev: [OLD] }).start(); W.deliver = deliver;
    if (sheet) { W.tabs.B.click('myfood'); await W.settle(); W.tabs.B.click('leave-nut'); await W.settle(); }   // B left My food open, with a tick, before going away
    await ACTS.remove(W, 'A');
    // a new set-up in tab A, written as set-up's last step writes it
    { const s0 = W.np6() || {}; W.shared.ls.np6 = JSON.stringify({ p: { goal: 'hold', focus: 'none', meds: '', diet: 'vegan', health: 'bp', conds: ['bp'], region: 'n', leave: [], sex: 'm', age: 50, cm: 170, kg: 80, act: 'low', done: true }, c: {}, ev: [], k: s0.k, s: s0.s ? { e: s0.s.e, r: s0.s.r + 1 } : undefined });
      W.reloadTab('A'); await W.settle(); }   // a new set-up in tab A, written as set-up's last step writes it (the new epoch, the next revision)
    W.deliver = true; if (sheet) { W.tabs.B.click('sheet-done'); await W.settle(); } else { W.tabs.B.back(); await W.settle(); await ACTS.day(W, 'B'); } const s = W.np6() || {};
    add('q3 (epoch): after "Remove my data" and a new set-up, a tab coming back writes nothing of the removed data back', !(s.ev || []).some(e => e.title === OLD.title) && s.p && s.p.diet === 'vegan' && JSON.stringify(s.p.leave) === '[]', `${sheet ? 'B taps Done in the My food sheet it left open' : deliver ? 'event delivered during the removal' : 'event withheld'}: ${JSON.stringify(s).slice(0, 220)}`); }
  // ---------- q4 (audit m4): a meal reopened in tab A is not logged again by tab B ----------
  { const W = await world({ deliver: false }).start(); W.tabs.A.click('have'); await W.settle(); const had = (W.np6().ev || []).filter(e => e.type === 'had').length;
    W.tabs.A.click('slot-change'); await W.settle(); await ACTS.day(W, 'B'); const s = W.np6();
    add('q4: a meal reopened in one tab is not logged again by the other tab\'s next write', had === 1 && !(s.ev || []).some(e => e.type === 'had' && e.meal === 'lunch'), `had ${had}; events now ${JSON.stringify((s.ev || []).map(e => e.type + ':' + e.meal))}`); }
  // ---------- q6 (audit m5): a hold coming up in the same tab keeps a referral already drawn ----------
  { const W = await world({}).start(['A']), T = () => W.tabs.A;
    T().click('tab-rescue'); await W.settle(); T().type('rin', 'chest pain since lunch, dal rice'); T().submit('rin'); await W.settle();
    T().click('tab-plate'); await W.settle(); T().type('askin', 'I take insulin, what lunch?'); T().submit('askin'); await W.settle(); T().click('tab-rescue'); await W.settle();
    const r = T().text('v-rescue'); add('q6: a Rescue referral drawn before a hold raised on Plate is still drawn on Rescue, the line to get help now first, ahead of the hold note', r.indexOf(URG) >= 0 && r.indexOf(REF) > r.indexOf(URG) && T().has('v-rescue', 'meds-hold-note') && r.indexOf(URG) < r.indexOf('You mentioned insulin'), r.slice(0, 220)); }
  { const W = await world({}).start(['A']), T = () => W.tabs.A;
    T().type('askin', 'feeling faint and sweaty, what lunch'); T().submit('askin'); await W.settle();
    T().click('tab-rescue'); await W.settle(); T().type('rin', 'dal chawal, I take metformin'); T().submit('rin'); await W.settle(); T().click('tab-plate'); await W.settle();
    const p = T().text('v-plate'); add('q6: a Plate referral drawn before a hold raised on Rescue is still drawn on Plate, ahead of the hold card', p.indexOf(URG) >= 0 && T().has('v-plate', 'meds-hold') && p.indexOf(URG) < p.indexOf('You mentioned insulin'), p.slice(0, 220)); }
  // ---------- "Hide them (Recommended)" (owner, 24 Nov): under the hold the one-ask plate has no one-tap changes or swaps and nothing is sent for them ----------
  for (const tuneMode of [null, 'fail']) { const W = await world({ meds: '{"at":1}', mode: tuneMode ? { tune: tuneMode } : {} }).start(['A']), T = () => W.tabs.A;
    const n0 = T().sent.length; T().type('askin', 'something light with dal'); T().submit('askin'); await W.settle();
    const sent = T().sent.slice(n0).map(x => x.kind), v = T().$('v-plate'), ids = v ? v.querySelectorAll('button').map(b => b.id) : [];
    const tuneUI = ids.filter(x => /^alc-|^tune-retry$|^adjust$|^sw-/.test(x)).concat(T().has('v-plate', 'alc-off') ? ['alc-off'] : []);
    add('Hide them: the one ask under the hold sends one plate request and nothing else (every endpoint counted), and draws no one-tap change, swap or Try again', sent.length === 1 && sent[0] === 'meals' && T().has('v-plate', 'plate-card') && T().has('v-plate', 'meds-hold') && tuneUI.length === 0 && !/One-tap changes/.test(T().text('v-plate')),
      `tune ${tuneMode || 'ok'}: sent ${JSON.stringify(sent)}, drawn ${JSON.stringify(tuneUI)}, plate ${T().has('v-plate', 'plate-card')}`);
    const n1 = T().sent.length; X(T(), 'tune'); await W.settle();
    add('Hide them: under the hold a tune asked for directly sends nothing', T().sent.length === n1, JSON.stringify(T().sent.slice(n1).map(x => x.kind))); }
  // ---------- "Skipped it" under the hold (safety audit of a109dd1, O2, under "Warn them"): the low-sugar warning shows ----------
  for (const [what, meds, want] of [['the hold stored, set-up medicines No', '{"at":1}', true], ['control: no hold, set-up medicines No', null, false]]) {
    const W = await world({ meds }).start(['A']), T = () => W.tabs.A; T().click('log-skip'); await W.settle();
    const said = T().text('said'), card = T().text('v-plate');
    add('Skipped it: the low-sugar warning shows in the spoken line and on the card while the hold is stored, and not without it', MEDSWARN.test(said) === want && MEDSWARN.test(card) === want, `${what}: said "${said.slice(0, 80)}", card ${MEDSWARN.test(card)}`);
    const off = X(T(), 'snack');
    add('the snack safeguard: a client who skipped a meal keeps the snack offered while the hold is stored, and not without it', off === (want ? '{"meal":"snack","low":false}' : '{"meal":"dinner","low":true}'), `${what}: ${off}`); }
  // ---------- round 10 (safety audit of f6a1c0c; owner, 24 Nov: "Block them", "Save only changes", "Send nothing") ----------
  const BF = (k) => [{ t: new Date('2026-11-23T09:00:00').getTime(), type: 'other', meal: 'breakfast', title: 'Big breakfast', kcal: k, protein: 30, carbs: 180, fats: 60, fiber: 5 }];
  const untilSent = async (W, T, kind) => { for (let i = 0; i < 40 && !T().sent.some(x => x.kind === kind); i++) { T().flush(1); await immediate(); } };
  // "Block them" (m2, audit s4c and c8): under the stored hold the one typed dish gets no portion move under the usual size; "I had this" logs no such move
  for (const [what, prof, meds] of [['set-up none, the hold stored', { health: 'none', conds: [], meds: '' }, '{"at":1}'], ['set-up diabetes, medicines No, the hold stored', {}, '{"at":1}'], ['control: diabetes, medicines Yes, no hold', { meds: 'yes' }, null]]) {
    const W = await world({ profile: prof, meds, ev: BF(1400) }).start(['A']), T = () => W.tabs.A;
    T().click('tab-rescue'); await W.settle(); T().type('rin', 'chole bhature, full plate'); T().submit('rin'); await W.settle();
    const mv = []; for (let k = 0; k < 8; k++) if (T().$('move-' + k)) mv.push(T().text('move-' + k).trim());
    let logged = []; for (let k = 0; k < mv.length; k++) if (/leave the rest|kcal less/i.test(mv[k])) { T().click('move-' + k); await W.settle(); } if (T().$('rescue-had')) { T().click('rescue-had'); await W.settle(); logged = ((W.np6() || {}).ev || []).filter(e => e.type === 'rescued').map(e => e.kcal); }
    add('Block them: under the stored hold the one typed dish gets no "eat less" move under the usual size, as for a client on medicines', !mv.some(x => /leave the rest/i.test(x)) && logged.every(k => k >= 650), `${what}: moves ${JSON.stringify(mv)}, logged ${JSON.stringify(logged)}`); }
  // "Block them" (m2, audit s3): under the stored hold the one-ask plate draws no "late" or "lighter" line
  for (const [what, prof, time, ev] of [['set-up none, 9:45 pm dinner', { health: 'none', conds: [], meds: '' }, '2026-11-23T21:45:00', []], ['set-up high BP, lunch after a 1,500 kcal breakfast', { health: 'bp', conds: ['bp'], meds: '' }, '2026-11-23T13:10:00', BF(1500)]]) {
    const W = await world({ profile: prof, meds: '{"at":1}', time, ev }).start(['A']), T = () => W.tabs.A;
    const ids = JSON.parse(T().run('JSON.stringify(window.__np6.hooks().map(function(h){return h.id;}))')), m = J(DAL);
    m.planned_around = ids.filter(x => /late_now|lighter_now|late_dinner/.test(x)).slice(0, 2); W.mode.mealsReply = { status: 'ok', refer_reason: 'none', meals: [m] };
    T().type('askin', 'something with dal please'); T().submit('askin'); await W.settle(); const t = T().text('v-plate');
    add('Block them: under the stored hold the one-ask plate says no "late" or "lighter" line ("Planned around" and the reason line)', m.planned_around.length > 0 && T().has('v-plate', 'plate-card') && !/a late dinner|lighter after earlier meals|dinners run late|keep it light/i.test(t), `${what}: hooks ${JSON.stringify(m.planned_around)}, plate ${T().has('v-plate', 'plate-card')}: ${(t.match(/Planned around[^.]*\./g) || []).join(' / ')}`); }
  // "Save only changes" (O2, audit s7 and c7): My food open in B with nothing changed; A saves a Leave out or a Kidney tick; B taps Done or closes: nothing is written, A's tick stays
  for (const deliver of [true, false]) for (const [what, tick] of [['Leave out dairy', 'leave-dairy'], ['Kidney', 'health-kidney']]) for (const how of ['Done', 'Escape']) {
    const W = await world({ deliver, mode: { meals: 'paneer' } }).start(); await ACTS.open(W, 'B');
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click(tick); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    if (how === 'Done') W.tabs.B.click('sheet-done'); else W.tabs.B.key('Escape'); await W.settle(); const p = (W.np6() || {}).p || {};
    const B = W.tabs.B; B.click('tab-plate'); await W.settle(); const n0 = B.sent.length; X(B, 'plan'); await W.settle(); const sent = W.tabs.B.sent.slice(n0), t = W.tabs.B.text('v-plate');
    const ok = tick === 'leave-dairy' ? JSON.stringify(p.leave) === '["dairy"]' && !/Paneer/.test(t) && sent.filter(x => x.kind === 'meals').every(x => JSON.stringify(x.body.profile.leave) === '["dairy"]') : (p.conds || []).indexOf('kidney') >= 0 && t.indexOf(BLOCK) >= 0 && sent.length === 0;
    add('Save only changes: Done or a close in a My food sheet where nothing changed writes nothing; the other tab\'s tick stays, and this tab draws and sends it', ok, `${what}, B ${how}${deliver ? '' : ', event withheld'}: stored ${JSON.stringify({ leave: p.leave, conds: p.conds })}, B sent ${JSON.stringify(sent.map(x => x.kind))}: ${t.slice(0, 100)}`); }
  // "Send nothing" (O3, audit m4 and c3): with My food open, a plates reply that lands sends no tune, a plan sends nothing; after the sheet closes the plan goes with the saved set-up
  for (const aTick of [null, 'health-kidney']) { const W = await world({}).start(), B = () => W.tabs.B;
    X(B(), 'planFresh'); const held = B().TQ.splice(0); await ACTS.open(W, 'B'); const n0 = B().sent.length; B().TQ.push(...held); await W.settle();
    X(B(), 'plan'); await W.settle(); const whileOpen = B().sent.slice(n0).map(x => x.kind);
    if (aTick) { W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click(aTick); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle(); }
    const n1 = B().sent.length; B().key('Escape'); await W.settle(); const after = B().sent.slice(n1), t = B().text('v-plate');
    const ok = whileOpen.length === 0 && (aTick ? after.length === 0 && t.indexOf(BLOCK) >= 0 : after.some(x => x.kind === 'meals'));
    add('Send nothing: while My food is open the tab sends nothing on any endpoint; after it closes it plans with the saved set-up', ok, `${aTick ? 'A ticks Kidney meanwhile' : 'no change'}: while open ${JSON.stringify(whileOpen)}, after ${JSON.stringify(after.map(x => x.kind + ':' + ((x.body.profile || {}).health || '')))}: ${t.slice(0, 80)}`); }
  // m1 (audit s1, s2, c1): with the event withheld, a sheet opened and closed in B, or a late tune reply, takes the store in; "I'll have this" then logs nothing the store bars
  for (const via of ['My food, nothing changed', 'How these numbers are worked out', 'the log sheet']) {
    const W = await world({ deliver: false, mode: { meals: 'paneer' } }).start(), B = () => W.tabs.B;
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    if (via === 'My food, nothing changed') { B().click('myfood'); await W.settle(); B().key('Escape'); } else if (via === 'the log sheet') { B().click('log-other'); await W.settle(); B().click('sheet-done'); } else { B().click('how'); await W.settle(); B().click('sheet-done'); }
    await W.settle(); B().click('have'); await W.settle(); const ev = ((W.np6() || {}).ev || []).filter(e => e.type === 'had');
    add('m1: with the event withheld, a sheet opened and closed takes the store in and "I\'ll have this" logs no plate the store bars', !ev.some(e => /Paneer/i.test(e.title || '')), `${via}: logged ${JSON.stringify(ev.map(e => e.title))}`); }
  { const W = await world({ deliver: false }).start(), B = () => W.tabs.B;
    X(B(), 'planFresh'); await untilSent(W, B, 'tune'); const held = B().TQ.splice(0);
    W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle();
    B().TQ.push(...held); await W.settle(); const drawn = { hold: B().has('v-plate', 'meds-hold'), plate: B().has('v-plate', 'plate-card') }; B().click('have'); await W.settle();
    const ev = ((W.np6() || {}).ev || []).filter(e => e.type === 'had');
    add('m1: a tune reply that lands after the other tab raised the hold draws the hold card, and "I\'ll have this" logs nothing', ev.length === 0 && (drawn.hold || !drawn.plate), `drawn ${JSON.stringify(drawn)}, logged ${JSON.stringify(ev.map(e => e.title))}`); }
  // the audit's surviving mutants (m3): N2 a reply landing while My food has an unsaved tick; N4 the store losing its answers with the same epoch; N12 a return event;
  // N26 a goal tap; N27/N29 a close after the other tab wrote
  for (const tick of ['leave-dairy', 'health-kidney']) { const W = await world({ deliver: true, mode: { meals: 'paneer' } }).start(), B = () => W.tabs.B; X(B(), 'planFresh'); await W.settle(); const had = /Paneer/.test(B().text('v-plate')); await ACTS.open(W, 'B'); B().click(tick); await W.settle();
    W.reloadTab('B'); await W.settle(); const t = B().text('v-plate');
    add('a tick in My food, then a refresh before Done: the plate made under the old answers does not come back (F06)', had && !/Paneer/.test(t) && (tick !== 'health-kidney' || t.indexOf(BLOCK) >= 0), `${tick}: paneer before ${had}, after the refresh: ${t.slice(0, 160)}`); }
  { const W = await world({ deliver: false }).start(), B = () => W.tabs.B; X(B(), 'planFresh'); const held = B().TQ.splice(0), g0 = ((W.np6() || {}).p || {}).goal; await ACTS.open(W, 'B'); const gid = g0 === 'lose' ? 'goal-hold' : 'goal-lose';
    B().click(gid); await W.settle(); B().click('leave-nut'); await W.settle(); const t1 = (W.np6() || {}).p || {};
    B().TQ.push(...held); await W.settle(); const p = (W.np6() || {}).p || {};
    add('a Leave out ticked in My food is stored at once, and a reply that lands then keeps it (F06)', JSON.stringify(t1.leave) === '["nut"]' && JSON.stringify(p.leave) === '["nut"]' && checked(B(), 'leave-nut'), `stored after the tick ${JSON.stringify(t1.leave)}, after the reply ${JSON.stringify(p.leave)}, sheet tick ${checked(B(), 'leave-nut')}`);
    add('a reply that lands while My food has an unsaved goal writes the stored goal, not the sheet\'s', p.goal === g0 && t1.goal === g0 && checked(B(), gid), `stored goal ${t1.goal}, ${p.goal}, was ${g0}, sheet ${gid} ${checked(B(), gid)}`); }
  { const W = await world({ deliver: false }).start(), B = () => W.tabs.B; await ACTS.open(W, 'B'); B().click('leave-nut'); await W.settle();
    W.shared.ls.np6 = JSON.stringify({ k: 'x' });   // the answers removed by an older build, with no stamp (the same legacy epoch)
    B().click('sheet-done'); await W.settle(); const s = W.np6() || {};
    add('a store whose answers were removed with the same epoch gets nothing written back by a Done', !s.p, JSON.stringify(s).slice(0, 160)); }
  { const W = await world({ deliver: false, mode: { meals: 'paneer' } }).start(), B = () => W.tabs.B;
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    const before = /Paneer/.test(B().text('v-plate')); B().back(); await W.settle();
    add('a return to the tab (pageshow, focus, visibilitychange) draws it again from the store with no tap', before && !/Paneer/.test(W.tabs.B.text('v-plate')), `paneer before ${before}, after ${/Paneer/.test(W.tabs.B.text('v-plate'))}`); }
  { const W = await world({}).start(['A']), T = () => W.tabs.A; T().click('dial-goal'); await W.settle(); const g = T().$('goal-lose') ? 'lose' : 'build'; T().click('goal-' + g); await W.settle();
    add('a goal tap under Your day is written to the store', ((W.np6() || {}).p || {}).goal === g, JSON.stringify(((W.np6() || {}).p || {}).goal)); }
  for (const via of ['How these numbers are worked out', 'My food, nothing changed']) { const W = await world({ deliver: true, mode: { meals: 'paneer' } }).start(), B = () => W.tabs.B;
    if (via === 'My food, nothing changed') await ACTS.open(W, 'B'); else { B().click('how'); await W.settle(); }
    W.tabs.A.click('myfood'); await W.settle(); W.tabs.A.click('leave-dairy'); await W.settle(); W.tabs.A.click('sheet-done'); await W.settle();
    if (via === 'My food, nothing changed') B().key('Escape'); else B().click('sheet-done'); await W.settle();
    add('a sheet closed after the other tab wrote draws the page again from the store at once', !/Paneer/.test(W.tabs.B.text('v-plate')), `${via}: ${W.tabs.B.text('v-plate').slice(0, 120)}`); }
  // "Use it for now (Recommended)" (owner, 25 Nov; audit m4): with np6 writes failing, a My food change closes the sheet and is used for this page's life; the line
  // "Not saved. This phone could not store that change." stays until a save succeeds; a reload brings the saved answers back; the next successful save writes the answers in use
  for (const how of ['Done', 'Escape']) { const W = await world({}).start(['A']), T = () => W.tabs.A; W.shared.fail = (k) => k === 'np6';
    T().click('myfood'); await W.settle(); T().click('health-kidney'); await W.settle(); const n0 = T().sent.length; if (how === 'Done') T().click('sheet-done'); else T().key('Escape'); await W.settle();
    const s = W.np6() || {}, t = T().text('v-plate'), sent = T().sent.slice(n0).map(x => x.kind);
    add('Use it for now: a Kidney tick the phone cannot store closes My food, is referred at once, sends nothing and shows the not-saved line; the store keeps the saved answers', !sheetOpen(T()) && t.indexOf(BLOCK) >= 0 && sent.length === 0 && T().has('v-plate', 'not-saved') && /Not saved\. This phone could not store that change\./.test(T().text('not-saved')) && (s.p.conds || []).indexOf('kidney') < 0,
      `${how}: sheet open ${sheetOpen(T())}, referral ${t.indexOf(BLOCK) >= 0}, sent ${JSON.stringify(sent)}, line ${T().has('v-plate', 'not-saved')}, stored ${JSON.stringify(s.p.conds)}`);
    T().click('tab-rescue'); await W.settle(); const lineR = T().has('v-rescue', 'not-saved') || T().text('v-rescue').indexOf(BLOCK) >= 0; T().click('tab-plate'); await W.settle();
    W.reloadTab('A'); await W.settle(); const t2 = T().text('v-plate');
    add('Use it for now: after a reload the saved answers come back (no kidney, no line)', t2.indexOf(BLOCK) < 0 && !T().has('v-plate', 'not-saved') && lineR, `${how}: after reload ${t2.slice(0, 100)}; line or referral on Rescue ${lineR}`); W.shared.fail = null; }
  { const W = await world({ meds: '{"at":1}' }).start(['A']), T = () => W.tabs.A; W.shared.fail = (k) => k === 'np6';
    T().click('myfood'); await W.settle(); T().click('meds-yes'); await W.settle(); T().click('sheet-done'); await W.settle(); const n0 = T().sent.length; X(T(), 'plan'); await W.settle();
    const m = T().sent.slice(n0).filter(x => x.kind === 'meals'), off = !T().has('v-plate', 'meds-hold'), fl = W.log.filter(x => x.kind === 'meals').slice(-1)[0];
    W.reloadTab('A'); await W.settle(); const back = T().has('v-plate', 'meds-hold'), fact = W.held();
    add('Use it for now: medicines Yes the phone cannot store switches the hold off while it is in use (plates with the floor); after a reload the hold is back', off && m.length === 1 && !!fl && fl.floor && back && fact, JSON.stringify({ off, sent: m.length, floor: fl && fl.floor, back, fact })); W.shared.fail = null; }
  { const W = await world({ mode: { meals: 'paneer' } }).start(['A']), T = () => W.tabs.A; W.shared.fail = (k) => k === 'np6';
    T().click('myfood'); await W.settle(); T().click('leave-dairy'); await W.settle(); T().click('sheet-done'); await W.settle(); T().click('tab-plate'); await W.settle();
    const n0 = T().sent.length; X(T(), 'plan'); await W.settle(); const m = T().sent.slice(n0).filter(x => x.kind === 'meals'), t = T().text('v-plate');
    add('Use it for now: a Leave out the phone cannot store is honoured for this page: no paneer plate, the next plan leaves out dairy', !/Paneer/.test(t) && m.length === 1 && JSON.stringify(m[0].body.profile.leave) === '["dairy"]' && T().has('v-plate', 'not-saved'), `plan ${JSON.stringify(m.map(x => x.body.profile.leave))}, paneer ${/Paneer/.test(t)}`);
    W.shared.fail = null; T().click('myfood'); await W.settle(); T().click('leave-nut'); await W.settle(); T().click('sheet-done'); await W.settle(); const p = (W.np6() || {}).p || {};
    add('Use it for now: with storage back, the next My food change saves the answers in use with it, and the line goes', JSON.stringify((p.leave || []).slice().sort()) === '["dairy","nut"]' && !T().has('v-plate', 'not-saved'), `stored leave ${JSON.stringify(p.leave)}, line ${T().has('v-plate', 'not-saved')}`); }
  // ---------- round 11 (safety audit of f74d3f2, B1): a first-run set-up the phone could not store (fix a; owner, 29 Nov: "Use it for now (Recommended)" applied to set-up) ----------
  // The auditor's u3: the store holds only the coach's code and two tabs are open on set-up. B taps through set-up (high BP) and it is stored. A taps through set-up with
  // Kidney, pregnancy or Leave out dairy, and the write of A's last tap fails. Storage works again. Then B makes a Your day tap, or A plans (A's own write: B takes it in and
  // writes its own plates by itself), or A opens My food and closes it with nothing changed. A refers and sends nothing, or plans with dairy left out and draws no paneer,
  // and shows the not-saved line, after each.
  for (const deliver of [true, false]) for (const [what, ao] of [['Kidney', { tick: 'health-kidney' }], ['Pregnant or breastfeeding', { tick: 'health-preg' }], ['Leave out dairy', { dairy: true }]]) for (const then of ['B Your day tap', 'A plans', 'A opens and closes My food']) {
    const W = world({ deliver, firstRun: true, mode: { meals: 'paneer' } }); await W.start(['A', 'B']); const A = () => W.tabs.A, B = () => W.tabs.B;
    const sb = await setupTap(W, 'B', {}), sa = await setupTap(W, 'A', Object.assign({ failLast: true }, ao)); const stored = ((W.np6() || {}).p || {}).conds;
    if (then === 'B Your day tap') await ACTS.day(W, 'B'); else if (then === 'A plans') { X(A(), 'plan'); await W.settle(); } else { A().click('myfood'); await W.settle(); A().key('Escape'); await W.settle(); }
    A().click('tab-build'); await W.settle(); A().click('tab-plate'); await W.settle(); const n0 = A().sent.length; X(A(), 'plan'); await W.settle();
    A().click('tab-rescue'); await W.settle(); if (A().$('rin')) { A().type('rin', 'Masala dosa'); A().submit('rin'); await W.settle(); } A().click('tab-plate'); await W.settle();
    const sent = A().sent.slice(n0), t = A().text('v-plate'), pr = isDone(A()) ? JSON.parse(X(A(), 'prof')) : null, line = A().has('v-plate', 'not-saved');
    const ok = !!sb && !!sa && !!pr && profMatches(pr, sa.setup) && line && (ao.dairy ? !/Paneer/.test(t) && sent.filter(x => x.kind === 'meals').length >= 1 && sent.every(x => x.kind === 'log' || JSON.stringify(x.body.profile.leave) === '["dairy"]') : t.indexOf(BLOCK) >= 0 && sent.length === 0);
    add('round 11 (u3): a first-run set-up the phone could not store stays in use when the other tab\'s set-up is stored and either tab writes after it', ok,
      `${deliver ? 'event delivered' : 'event withheld'}, ${what}, then ${then}: the store holds ${JSON.stringify(stored)}; A uses ${pr ? JSON.stringify({ health: pr.health, leave: pr.leave }) : 'set-up'}, draws ${t.slice(0, 60)}, sent ${JSON.stringify(sent.map(x => [x.kind, x.body.profile && x.body.profile.health, x.body.profile && x.body.profile.leave]))}, line ${line}`); }
  // One tab (the trap in fix a): no answers are stored at first-run. After a failed set-up with storage back, a write that is not a My food save (a Your day tap where one is
  // drawn, a plan) passes the stored answers through: with none stored it writes none, so the store never holds a done set-up made of empty or default answers, and a reload
  // lands on set-up. The next My food save with a change writes the answers in use with it (as round 10b).
  for (const [what, ao] of [['Kidney', { tick: 'health-kidney' }], ['Leave out dairy', { dairy: true }], ['high BP', { tick: 'health-bp' }]]) {
    const W = world({ firstRun: true, mode: { meals: 'paneer' } }); await W.start(['A']); const A = () => W.tabs.A; await setupTap(W, 'A', Object.assign({ failLast: true }, ao));
    const day = await ACTS.day(W, 'A'); X(A(), 'plan'); await W.settle(); const s1 = W.np6() || {}, refer = !!ao.tick && ao.tick !== 'health-bp';
    const dayOK = refer ? !day && !A().$('dial-mood') : !!day;   // the referral screen draws no Your day control
    W.reloadTab('A'); await W.settle(); const onSetup = !isDone(A()) && A().shown('v-setup'), plate = A().has('v-plate', 'plate-card');
    add('round 11: one tab, a first-run set-up the phone could not store, storage back, a Your day tap and a plan, then a reload: the store holds no set-up and the reload lands on set-up (never a plate)', dayOK && !s1.p && onSetup && !plate,
      `${what}: Your day tap ${JSON.stringify(day)}, the store after it ${JSON.stringify(s1.p || null)}, after the reload set-up ${onSetup}, plate ${plate}`); }
  for (const [what, ao] of [['Kidney', { tick: 'health-kidney' }], ['Leave out dairy', { dairy: true }]]) {
    const W = world({ firstRun: true, mode: { meals: 'paneer' } }); await W.start(['A']); const A = () => W.tabs.A; await setupTap(W, 'A', Object.assign({ failLast: true }, ao));
    A().click('myfood'); await W.settle(); A().click('leave-nut'); await W.settle(); A().click('sheet-done'); await W.settle(); const p = (W.np6() || {}).p || {}, line = A().has('v-plate', 'not-saved');
    W.reloadTab('A'); await W.settle(); const t = A().text('v-plate'), pr = isDone(A()) ? JSON.parse(X(A(), 'prof')) : null;
    const want = { conds: ao.tick ? [ao.tick.slice(7)] : ['bp'], leave: (ao.dairy ? ['dairy'] : []).concat(['nut']) };
    add('round 11: with storage back, the next My food save after a failed first-run set-up writes the answers in use with its change; the line goes; a reload keeps them', !!p.done && sigOf(p) === sigOf(want) && !line && profMatches(pr, want) && (ao.tick ? t.indexOf(BLOCK) >= 0 : !/Paneer/.test(t)),
      `${what}: stored ${JSON.stringify({ done: p.done, conds: p.conds, leave: p.leave })}, line ${line}, after the reload ${pr ? JSON.stringify({ health: pr.health, leave: pr.leave }) : 'set-up'}`); }
  // ---------- round 11 (safety audit of f74d3f2, m1): a My food change the phone could not store, storage back, then the other tab writes (the auditor's u1) ----------
  for (const deliver of [true, false]) for (const [what, tick, mode] of [['Kidney', 'health-kidney', {}], ['Leave out dairy', 'leave-dairy', { meals: 'paneer' }]]) for (const bAct of ['a Your day tap', 'plates stored', 'Done with a change', 'a reload and plates stored']) {
    const W = await world({ deliver, mode }).start(), A = () => W.tabs.A, B = () => W.tabs.B;
    W.shared.fail = (k) => k === 'np6'; A().click('myfood'); await W.settle(); A().click(tick); await W.settle(); A().click('sheet-done'); await W.settle(); W.shared.fail = null;
    if (bAct === 'a Your day tap') await ACTS.day(W, 'B'); else if (bAct === 'plates stored') { X(B(), 'planFresh'); await W.settle(); }
    else if (bAct === 'Done with a change') { B().click('myfood'); await W.settle(); B().click('health-bp'); await W.settle(); B().click('sheet-done'); await W.settle(); }
    else { W.reloadTab('B'); await W.settle(); X(B(), 'planFresh'); await W.settle(); }
    A().click('tab-rescue'); await W.settle(); A().click('tab-plate'); await W.settle(); const n0 = A().sent.length; X(A(), 'planFresh'); await W.settle();
    A().click('tab-rescue'); await W.settle(); if (A().$('rin')) { A().type('rin', 'Chole bhature'); A().submit('rin'); await W.settle(); } A().click('tab-plate'); await W.settle();
    const sent = A().sent.slice(n0), t = A().text('v-plate'), pr = JSON.parse(X(A(), 'prof')), line = A().has('v-plate', 'not-saved');
    const ok = line && (tick === 'health-kidney' ? t.indexOf(BLOCK) >= 0 && sent.length === 0 : !/Paneer/.test(t) && sent.filter(x => x.kind === 'meals').length >= 1 && sent.every(x => x.kind === 'log' || JSON.stringify(x.body.profile.leave) === '["dairy"]'));
    add('round 11 (u1): a My food change the phone could not store stays in use after the other tab writes', ok, `${deliver ? 'event delivered' : 'event withheld'}, ${what}, then B ${bAct}: A uses ${JSON.stringify({ health: pr.health, leave: pr.leave })}, draws ${t.slice(0, 60)}, sent ${JSON.stringify(sent.map(x => [x.kind, x.body.profile && x.body.profile.health, x.body.profile && x.body.profile.leave]))}, line ${line}`); }
  for (const deliver of [true, false]) { const W = await world({ deliver, meds: '{"at":1}' }).start(), A = () => W.tabs.A, B = () => W.tabs.B;
    W.shared.fail = (k) => k === 'np6'; A().click('myfood'); await W.settle(); A().click('meds-yes'); await W.settle(); A().click('sheet-done'); await W.settle(); W.shared.fail = null;
    B().click('myfood'); await W.settle(); B().click('health-bp'); await W.settle(); B().click('sheet-done'); await W.settle(); A().click('tab-build'); await W.settle(); A().click('tab-plate'); await W.settle();
    const n0 = A().sent.length; X(A(), 'planFresh'); await W.settle(); const m = A().sent.slice(n0).filter(x => x.kind === 'meals'), fl = W.log.filter(x => x.kind === 'meals' && x.tab === 'A').slice(-1)[0];
    add('round 11 (u1): medicines Yes in use under the stored hold, the phone could not store it, B saves a change: A keeps the hold off and plans with the floor; B shows the hold', !A().has('v-plate', 'meds-hold') && m.length === 1 && !!fl && fl.floor && B().has('v-plate', 'meds-hold'),
      `${deliver ? 'event delivered' : 'event withheld'}: A hold ${A().has('v-plate', 'meds-hold')}, sent ${m.length}, floor ${fl && fl.floor}, B hold ${B().has('v-plate', 'meds-hold')}`); }
  // ---------- round 12 (safety audit of 66704b7, B1; owner, 30 Nov: "Use it for now (Recommended)" for a log the phone could not store): event changes the phone could not store ----------
  const failing = async (W, f) => { W.shared.fail = (k) => k === 'np6'; try { await f(); } finally { W.shared.fail = null; } };
  const meals = (T) => JSON.parse(T.run('JSON.stringify(window.__np6.file().today.meals.map(function(m){return m.meal+":"+m.kind;}))'));
  const lunchKind = (evs) => slotKind(evs, 'lunch', A.dayOf(T0));
  // the auditor's w6: at 09:00 A's "Skipped it" for breakfast is not stored; B makes a Your day tap; at 13:10 A logs a 1,000 kcal lunch: the snack stays offered, the warning stays
  for (const deliver of [true, false]) { const BKF = { status: 'ok', refer_reason: 'none', meals: [Object.assign(J(DAL), { kcal: 520, protein: 18, carbs: 70, fats: 16, fiber: 9 })] };
    const W = world({ deliver, profile: { meds: 'yes' }, time: '2026-11-23T09:00:00', mode: { mealsReply: BKF } }); await W.start(); const Aa = () => W.tabs.A;
    X(Aa(), 'planFresh'); await W.settle(); await failing(W, async () => { Aa().click('log-skip'); await W.settle(); });
    await ACTS.day(W, 'B'); Aa().click('tab-plate'); await W.settle(); const warn = MEDSWARN.test(Aa().text('v-plate')), said = MEDSWARN.test(Aa().text('said')), line = Aa().has('v-plate', 'not-saved');
    W.clock.t = new Date('2026-11-23T13:10:00').getTime(); W.mode.mealsReply = { status: 'ok', refer_reason: 'none', meals: [Object.assign(J(DAL), { title: 'Rajma chawal', kcal: 1000, protein: 30, carbs: 140, fats: 33, fiber: 14, items: DAL.items.map(i => Object.assign({}, i, { grams: i.grams * 3 })), grain: Object.assign({}, DAL.grain, { grams: 180 }) })] };
    Aa().back(); await W.settle(); Aa().click('meal-lunch'); await W.settle(); X(Aa(), 'planFresh'); await W.settle(); const had = Aa().click('have'); await W.settle();
    const low = Aa().has('v-plate', 'snack-low'), offer = (/Plan (dinner|snack)/.exec(Aa().text('v-plate')) || [''])[0], st = W.np6() || {};
    add('round 12 (w6): a "Skipped it" the phone could not store, then the other tab writes: the warning and the line stay, and after a 1,000 kcal lunch the snack is still offered; the lunch write stores the skip', warn && said && line && had && !low && offer === 'Plan snack' && slotKind(st.ev, 'breakfast', A.dayOf(T0)) === 'skipped',
      `${deliver ? 'event delivered' : 'event withheld'}: warning ${warn}, spoken ${said}, line ${line}; lunch logged ${had}; snack passed over ${low}, offers "${offer}"; stored breakfast ${slotKind(st.ev, 'breakfast', A.dayOf(T0))}`); }
  // the same-meal conflict: A holds an unstored lunch change and B stores another for the same lunch. nextOffer() reads the food file, where the event appended last for a
  // meal wins (buildFile). Fails safe: A's unstored "Skipped it" wins over B's stored "I'll have this"; B's stored "Skipped it" wins over A's unstored "I'll have this"
  for (const deliver of [true, false]) for (const [what, aTap, bTap] of [['A skips (not stored), B has it (stored)', 'log-skip', 'have'], ['A has it (not stored), B skips (stored)', 'have', 'log-skip']]) {
    const W = await world({ deliver, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } }).start(), Aa = () => W.tabs.A, Bb = () => W.tabs.B;
    await failing(W, async () => { Aa().click(aTap); await W.settle(); }); const bOK = Bb().click(bTap); await W.settle();
    Aa().click('tab-plate'); await W.settle(); const ka = meals(Aa()), warn = MEDSWARN.test(Aa().text('v-plate')), off = X(Aa(), 'snack'), line = Aa().has('v-plate', 'not-saved');
    await ACTS.day(W, 'A'); const st = W.np6() || {}; Bb().click('tab-plate'); await W.settle(); const kb = meals(Bb());
    add('round 12, same meal: the tab that holds or stores a "Skipped it" keeps the meal skipped, the warning and the snack offered; once A\'s next write lands both tabs read it skipped, with no event twice', bOK && ka.indexOf('lunch:skipped') >= 0 && warn && off === '{"meal":"snack","low":false}' && line && lunchKind(st.ev) === 'skipped' && kb.indexOf('lunch:skipped') >= 0 && !evDup(st.ev),
      `${what}, ${deliver ? 'event delivered' : 'event withheld'}: A reads ${JSON.stringify(ka)}, warning ${warn}, snack ${off}, line ${line}; stored lunch ${lunchKind(st.ev)}, B reads ${JSON.stringify(kb)}, twice ${evDup(st.ev)}`); }
  // "Remove my data" in B while A holds unstored events: A reloads on set-up and writes none of them back
  for (const deliver of [true, false]) { const W = await world({ deliver, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } }).start(), Aa = () => W.tabs.A;
    await failing(W, async () => { Aa().click('log-skip'); await W.settle(); }); await ACTS.remove(W, 'B'); Aa().click('tab-plate'); await W.settle(); Aa().back(); await W.settle();
    const st = W.np6() || {}, onSetup = !isDone(W.tabs.A) && W.tabs.A.shown('v-setup');
    add('round 12: "Remove my data" in the other tab while a tab holds an unstored "Skipped it": that tab reloads on set-up and writes nothing back', onSetup && !(st.ev || []).length && !st.p && W.reloads.A >= 1, `${deliver ? 'event delivered' : 'event withheld'}: A on set-up ${onSetup}, reloads ${W.reloads.A}, stored ${JSON.stringify(st).slice(0, 120)}`); }
  // no event twice: A's "I had something else" is not stored; storage works again; B writes; A's next writes (Your day taps, before and after B's next) store it once
  for (const deliver of [true, false]) { const W = await world({ deliver, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } }).start(), Aa = () => W.tabs.A;
    await failing(W, async () => { await ACTS.log(W, 'A'); }); const n0 = ((W.np6() || {}).ev || []).filter(e => e.type === 'other').length;
    await ACTS.day(W, 'B'); Aa().click('tab-plate'); await W.settle(); await ACTS.day(W, 'A'); await ACTS.day(W, 'B'); Aa().click('tab-plate'); await W.settle(); await ACTS.day(W, 'A'); const line = Aa().has('v-plate', 'not-saved'); W.reloadTab('A'); await W.settle();
    const st = W.np6() || {}, n1 = (st.ev || []).filter(e => e.type === 'other').length;
    add('round 12: a log the phone could not store is written once by the next write that lands, never twice, and the line goes', n0 === 0 && n1 === 1 && !evDup(st.ev) && lunchKind(st.ev) === 'other' && !line, `${deliver ? 'event delivered' : 'event withheld'}: stored before ${n0}, after ${n1}, twice ${evDup(st.ev)}, lunch ${lunchKind(st.ev)}, line before the reload ${line}`); }
  // an unstored clear that comes back: lunch is logged and stored; A's Reopen is not stored; B writes; A's lunch stays open; A's next write removes the stored log
  for (const deliver of [true, false]) { const W = await world({ deliver, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } }).start(), Aa = () => W.tabs.A, Bb = () => W.tabs.B;
    Aa().click('have'); await W.settle(); const had0 = lunchKind((W.np6() || {}).ev);
    await failing(W, async () => { Aa().click('slot-change'); await W.settle(); }); await ACTS.day(W, 'B'); Aa().click('tab-plate'); await W.settle();
    const ka = meals(Aa()), line = Aa().has('v-plate', 'not-saved'), had1 = lunchKind((W.np6() || {}).ev); await ACTS.day(W, 'A'); const st = W.np6() || {}; Bb().click('tab-plate'); await W.settle();
    add('round 12: a Reopen the phone could not store stays reopened after the other tab writes (the stored log does not come back), and the next write that lands removes it', had0 === 'had' && had1 === 'had' && ka.indexOf('lunch:had') < 0 && line && lunchKind(st.ev) === 'open' && meals(Bb()).indexOf('lunch:had') < 0,
      `${deliver ? 'event delivered' : 'event withheld'}: stored ${had0} then ${had1}; A reads ${JSON.stringify(ka)}, line ${line}; after A's write the store reads ${lunchKind(st.ev)}, B reads ${JSON.stringify(meals(Bb()))}`); }
  // a log written by the next write that lands is not kept over later changes: A's "I'll have this" is not stored, A's next write stores it, B reopens lunch; A reads it open
  for (const deliver of [true, false]) { const W = await world({ deliver, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } }).start(), Aa = () => W.tabs.A, Bb = () => W.tabs.B;
    await failing(W, async () => { Aa().click('have'); await W.settle(); }); await ACTS.day(W, 'A'); const st0 = lunchKind((W.np6() || {}).ev);
    Bb().click('tab-plate'); await W.settle(); const ro = Bb().click('slot-change'); await W.settle(); await ACTS.day(W, 'B'); Aa().click('tab-plate'); await W.settle(); await ACTS.day(W, 'A');
    const ka = meals(Aa()), st = lunchKind((W.np6() || {}).ev);
    add('round 12: once a held log is stored the list is empty: the other tab\'s later Reopen stands in both tabs', st0 === 'had' && ro && ka.indexOf('lunch:had') < 0 && st === 'open', `${deliver ? 'event delivered' : 'event withheld'}: stored ${st0}, B reopened ${ro}, A reads ${JSON.stringify(ka)}, the store ${st}`); }
  // ---------- the enumerator ----------
  const counts = {}; for (const deliver of [true, false]) counts[deliver ? 'delivered' : 'withheld'] = await enumerate(deliver, depth);
  // round 11: two bounded passes with the store failing (at most once per sequence, arming the action after it) and the first-run start. TT_FAIL_DEPTH sets their depth.
  const fdepth = +process.env.TT_FAIL_DEPTH || Math.min(depth, 4), fcounts = {};
  for (const deliver of [true, false]) { const k = deliver ? 'delivered' : 'withheld'; fcounts[k] = [await enumerate(deliver, fdepth, { alpha: FAILALPHA, fail: true }), await enumerate(deliver, fdepth, { alpha: FIRSTALPHA, firstRun: true, fail: true })]; }
  // round 12: the event pass (TT_EV_DEPTH; TT_DEPTH, at most 4, by default)
  const edepth = +process.env.TT_EV_DEPTH || Math.min(depth, 4), ecounts = {}, te = Date.now();
  for (const deliver of [true, false]) ecounts[deliver ? 'delivered' : 'withheld'] = await enumerate(deliver, edepth, { alpha: EVALPHA, fail: true, ev: true, profile: { meds: 'yes' }, mode: { mealsReply: BIGLUNCH } });
  const evSecs = Math.round((Date.now() - te) / 1000);
  let bad = 0; for (const [id, r] of Object.entries(res)) { console.log(`${r.bad.length ? 'FAIL' : 'ok  '} ${id}: ${r.n} checks, ${r.bad.length} counter-examples`); r.bad.filter(Boolean).slice(0, 4).forEach(x => console.log('       ' + x)); bad += r.bad.length; }
  console.log(`two tabs on one store: ${counts.delivered} states with the event delivered, ${counts.withheld} withheld, depth ${depth}; with the store failing once: ${fcounts.delivered[0]} and ${fcounts.withheld[0]} (saved start), ${fcounts.delivered[1]} and ${fcounts.withheld[1]} (first-run start), depth ${fdepth}; the event pass: ${ecounts.delivered} and ${ecounts.withheld}, depth ${edepth}, ${evSecs} s; ${Math.round((Date.now() - t0) / 1000)} s (${path.relative(ROOT, pageFile)})`);
  if (bad) { console.log(`${bad} counter-example(s)`); process.exit(1); }
})().catch(e => { console.log('two-tabs: ' + e.stack); process.exit(1); });
