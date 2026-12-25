// The not-saved notice against the store (fix-r21 round 14; safety audit of b54d20e, B1, m6, m7 and c4). Promoted from the auditor's audit30/h1.js comparison.
// One tab of the whole built page (test/safety/minidom.js: the page's own scripts, nothing replaced). For each writer of fail-diff.js (the 18 a tap reaches) and each of
// its 5 profiles, the tap runs under each fault mode, and at the end of the tap the test reads:
//   notice: "Not saved" anywhere: the line (#not-saved on any tab), the toast, the spoken line (#said) or the text of the tab shown;
//   absent: the tap's change is not in np6, read by comparing the page with the store (its test hook, window.__np6.t.sig()): the My food answers (P against np6.p),
//           the settings (C against np6.c), the events (EV against np6.ev, the "shown" events left out), the appetite (APP), and plates the page put away (a
//           kept answer or a meal's shown plates that np6 holds and the page no longer does).
//           Left out, with the reason: "shown" events, plates the page adds and swaps it fills in are written by the page itself (a plate shown raises no line; S6
//           text), and a one-ask answer under the hold is never stored ("One ask only").
// and asserts:
//   (1) the notice when, and only when, the change is absent: "Not saved" only if the change is not in np6, and always when it is not;
//   (2) no toast says "Not saved" (owner, 30 Nov, "Line at the top, no toast"): when the notice shows, it is the line, and the spoken line says it;
//   (3) when the control's spoken line carries the skipped-meal warning or the hold sentence, it comes first, then the not-saved sentence (round 12, S6;
//       the hold sentence: owner, 30 Nov, "Hold sentence first (Recommended)", round 15);
//   (4) right after the click, before any timer runs: no toast of the tap's own ("Counted for lunch") shows while the change is not in np6;
//   (5) what was TAPPED, against np6 (fix-r21 round 15; safety audit of fd0c9f9, M1; owner, 30 Nov, "Hold the tapped choice (Recommended)"; the auditor's n1.js
//       oracle): the tapped values are what the page holds at the end of the failing tap that np6 does not (the My food answers, the goal and focus, the settings
//       and Builder share, the appetite, the events). Then the store is taken in three ways that write nothing (My food opened and closed with nothing changed,
//       a switch to Rescue, a switch back to Plate) and after each: every tapped value np6 still lacks is still what the page holds (no stored value is put back
//       over it), the not-saved line shows while any is held, and (1) to (3) hold again. Plates the page put away are left out of (5): which plates a tab keeps
//       is not changed by this rule (S11 and the hold card decide what is drawn; held.js R5 reads the hold card).
// Fault modes, over the np6 writes the tap makes: by index (every write, only the first, all but the first, only the second; "none" is the control) and a byte
// cap: the control's write sizes are recorded and the cap is set between two writes of the tap where the later one is smaller, so the earlier write fails and the
// later one lands. The run prints how many cells the cap reached.
// Named cells:
//   B1: 12 asks typed and answered, then a typed kidney, pregnancy or urgent ask under a cap between the ask's write and the smaller background write that keeps the
//       referral: the referral shows, np6 holds the ask, no toast, and "Not saved" nowhere. A run where the cap is not reached fails.
//   unsafe direction: a Your day goal tap, or My food Done, whose write fails, then a write the page makes by itself (plates planned) lands with storage back: the
//       line stays and np6 keeps the old answer (a background write never clears a failure whose content it does not carry).
//   c4: a held "Skipped it", then a write the page makes by itself stores it: the line goes and the spoken line no longer says "Not saved" (the warning stays).
//       Also with no redraw after that write: Rescue is open and the first write that lands is the plate's swaps reply, which redraws the Plate tab only.
//   said (safety audit of dd334c0, m1 and m2): the spoken line of a typed card. "chest pain since lunch" on Plate and on Rescue: the urgent line and the referral are in it, alone when
//       the write lands, and first with "Not saved" after them when every write fails; "sugar free 55" is asked, and after No on a phone that cannot store the question's words are gone;
//       plates that come back on Plate, or fail there, while a card or the question stands on Rescue leave its words first; a new ask or dish takes the old card's words away.
//   Not reached here (one tab): a store another tab wrote since this page read it counts as not stored; test/safety/held.js runs it with two tabs (its cell D1).
// usage: node test/safety/notice.js [hosted/v6/index.html]   (exit 1 on any counter-example; NT_ALL=1 prints every one)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const CORE = {}; vm.createContext(CORE); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], CORE);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const SAVEFAIL = 'Not saved. This phone could not store that change.', NS = /Not saved/, WARN = /a skipped meal can drop your sugar/, HOLDS = /You mentioned insulin or sugar tablets/;

const plate = (title, kcal, food, made) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'], grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Moong dal chilla with mint chutney', 520, 'Moong dal chilla', ['Bajra rotla', 'bajra']), plate('Besan chilla with tomato chutney', 500, 'Besan chilla', ['Jowar roti', 'jowar'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Chole bhature', kcal: 650, protein: 18, carbs: 80, fats: 28, fiber: 9, contains: ['wheat'] }, hacks: [{ kind: 'portion', text: 'Have one bhatura, not two', deltaKcal: -250, deltaProtein: -4, deltaCarbs: -30, deltaFats: -12, deltaFiber: -1 }] };
const LOGR = { status: 'ok', refer_reason: 'none', items: [{ food: 'Poha', grams: 200 }], kcal: 420, protein: 9, carbs: 70, fats: 12, fiber: 4, assumed: '' };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const PROFS = { 'diabetes, medicines yes': { health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, kidney: { health: 'kidney', conds: ['kidney'] }, 'Leave out dairy': { health: 'none', conds: [], leave: ['dairy'] },
  'high BP': { health: 'bp', conds: ['bp'] }, plain: { health: 'none', conds: [] } };

function world(profile) {
  const W = { clock: { t: new Date('2026-11-23T09:00:00').getTime() }, win: null };
  const answer = (rec) => { const w = W.hold && W.hold(rec); if (w) return { wait: w }; const pl = CORE.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(BKF)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; if (rec.kind === 'log') return { status: 200, body: pl.check(J(LOGR)) };
    return { status: 200, body: { status: 'fail' } }; };
  W.shared = { ls: { np6: JSON.stringify({ p: Object.assign({}, BASE, profile), c: {}, ev: [], k: 'x' }) }, pending: [], emit() {} };
  W.open = () => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name: 'A', session: {}, answer }); T.run('(function(){var r=72;Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate(); const T = W.A; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } await immediate();
      if (T.reload) { busy = true; W.A = W.open(); } if (!busy) break; } };
  return W; }
const X = (T, k) => T.run('window.__np6.t.' + (k === 'planFresh' ? 'plan(true)' : k + '()'));
const fire = (T, id, type, v) => { const nd = T.$(id); if (!nd) return false; nd.value = v; (nd.listeners[type] || []).forEach(f => f.call(nd, { type, target: nd, preventDefault() {} })); return true; };
// a click; while the fault window is open the state right after it (before any timer) is read for check (4)
const tap = async (W, id) => { const T = W.A; if (W.watch) T.run('(function(){var t=document.getElementById("toast");if(t)t.hidden=true;})()'); const ok = T.click(id);
  if (W.watch) { const toast = T.shown('toast') ? T.text('toasttxt') : ''; if (toast && !NS.test(toast) && absent(W).length) W.early.push(toast); }
  await W.settle(); return ok; };
const radio = async (W, dial, pre) => { if (!await tap(W, dial)) return false; const o = W.A.$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf(pre) === 0 && x.getAttribute('aria-checked') !== 'true'); if (!o.length) return false; o[0].click(); await W.settle(); return true; };
const typed = async (W, box, t) => { if (!W.A.$(box)) return false; W.A.type(box, t); W.A.submit(box); await W.settle(); return true; };

// the writers of fail-diff.js, in tab A only
const WR = {
  'Your day mood': { run: (W) => radio(W, 'dial-mood', 'mood-') },
  'Your day goal': { run: (W) => radio(W, 'dial-goal', 'goal-') },
  'Your day appetite': { run: async (W) => { await tap(W, 'dial-appetite'); const ok = fire(W.A, 'appetite', 'change', '3'); await W.settle(); return ok; } },
  'plates stored (plan)': { run: async (W) => { X(W.A, 'planFresh'); await W.settle(); return true; } },
  "I'll have this": { run: (W) => tap(W, 'have') },
  'Skipped it': { run: (W) => tap(W, 'log-skip') },
  'I had something else': { run: async (W) => { if (!await tap(W, 'log-other')) return false; W.A.type('login', 'poha with peanuts'); W.A.submit('login'); await W.settle(); return tap(W, 'log-ok'); } },
  'Next plate': { run: (W) => tap(W, 'next') },
  'a plate from Also for': { run: (W) => tap(W, 'alt-1') },
  'Reopen (a stored "I\'ll have this")': { pre: (W) => tap(W, 'have'), run: (W) => tap(W, 'slot-change') },
  'Reopen (a stored "Skipped it")': { pre: (W) => tap(W, 'log-skip'), run: (W) => tap(W, 'slot-change') },
  'Rescue "I had this"': { run: async (W) => { await tap(W, 'tab-rescue'); if (!W.A.$('rin')) return false; W.A.type('rin', 'Chole bhature'); W.A.submit('rin'); await W.settle(); return tap(W, 'rescue-had'); } },
  'an ask (logs "asked")': { run: (W) => typed(W, 'askin', 'something with dal') },
  'a typed insulin ask (the hold)': { run: (W) => typed(W, 'askin', 'I take insulin, what lunch?') },
  'a typed insulin ask, the hold fact not stored (np6meds)': { failMeds: true, run: (W) => typed(W, 'askin', 'I take insulin, what lunch?') },
  'Builder share': { run: async (W) => { await tap(W, 'tab-build'); return tap(W, 'make-ratio'); } },
  'My food Done with a change (Leave out nuts)': { run: async (W) => { if (!await tap(W, 'myfood')) return false; await tap(W, 'leave-nut'); return tap(W, 'sheet-done'); } },
  'My food closed with nothing changed': { run: async (W) => { if (!await tap(W, 'myfood')) return false; W.A.key('Escape'); await W.settle(); return true; } } };

// what the page holds that np6 does not (the oracle; see the header for what is left out)
function absent(W) { const T = W.A, sg = JSON.parse(T.run('window.__np6.t.sig()')), P = sg[0], C = sg[1], EV = sg[2], ST = sg[3] || {}, APP = sg[4]; let st; try { st = JSON.parse(W.shared.ls.np6) || {}; } catch (e) { return ['store unreadable']; }
  const out = [], sp = st.p || {}, sc = st.c || {}, eq = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
  const pk = [...new Set(Object.keys(P).concat(Object.keys(sp)))].filter(k => !eq(P[k], sp[k])); if (pk.length) out.push('p:' + pk.join('/'));
  const ck = ['mode', 'mood', 'cuisine', 'prep', 'oil', 'ratio'].filter(k => !eq(C[k], sc[k])); if (ck.length) out.push('c:' + ck.join('/'));
  const nb = (a) => (a || []).filter(e => e.type !== 'shown'); if (!eq(nb(EV), nb(st.ev))) out.push('ev');
  if (!eq(APP, ((st.app || {}).v))) out.push('app');
  const sres = ((st.store || {}).res) || {}, pres = ST.res || {}, ssh = ((st.store || {}).shown) || {}, psh = ST.shown || {};
  const gone = Object.keys(sres).filter(k => !pres[k] || pres[k].once); const off = Object.keys(ssh).filter(m => ssh[m] && !psh[m]);
  if (gone.length || off.length) out.push('store:' + gone.concat(off.map(m => 'shown.' + m)).join('/'));
  return out; }
// (5) the tapped values: what the page holds that np6 does not, by field, from the page's own state (the plates the page put away are left out; see the header)
const FIELDS = (sg) => { const P = sg[0], C = sg[1], EV = sg[2], APP = sg[4] || {}, o = {}; Object.keys(P).forEach(k => { o['p.' + k] = P[k]; });
  ['mode', 'mood', 'cuisine', 'prep', 'oil', 'ratio'].forEach(k => { o['c.' + k] = C[k]; }); Object.keys(APP).forEach(m => { o['app.' + m] = APP[m]; });
  (EV || []).filter(e => e.type !== 'shown').forEach(e => { o['ev.' + JSON.stringify(e)] = true; }); return o; };
const STORED = (st) => { const o = {}; Object.keys(st.p || {}).forEach(k => { o['p.' + k] = st.p[k]; }); ['mode', 'mood', 'cuisine', 'prep', 'oil', 'ratio'].forEach(k => { o['c.' + k] = (st.c || {})[k]; });
  Object.keys(((st.app || {}).v) || {}).forEach(m => { o['app.' + m] = st.app.v[m]; }); (st.ev || []).filter(e => e.type !== 'shown').forEach(e => { o['ev.' + JSON.stringify(e)] = true; }); return o; };
const eqv = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
function tappedOf(W) { const pg = FIELDS(JSON.parse(W.A.run('window.__np6.t.sig()'))), st = STORED(JSON.parse(W.shared.ls.np6) || {}), t = {};
  Object.keys(pg).forEach(f => { if (!eqv(pg[f], st[f])) t[f] = pg[f]; }); return t; }
// after a take-in: each tapped value np6 still lacks is still the page's, and the line shows while one is held
function heldCheck(tag, W, tapped, bad) { const pg = FIELDS(JSON.parse(W.A.run('window.__np6.t.sig()'))), st = STORED(JSON.parse(W.shared.ls.np6) || {}), r = read(W);
  const held = Object.keys(tapped).filter(f => !eqv(st[f], tapped[f]));
  const back = held.filter(f => !eqv(pg[f], tapped[f])); if (back.length) bad.push(`PUTBACK ${tag}: the tapped ${back.map(f => f + ' ' + JSON.stringify(tapped[f]) + ' is now ' + JSON.stringify(pg[f])).join(', ')}; np6 never held it`);
  if (held.length && !r.line) bad.push(`HELD-LINE ${tag}: np6 still lacks the tapped ${held.join(', ')} and the not-saved line is gone`);
  return r; }
const FOLLOW = [['My food closed with nothing changed', async (W) => { if (!await tap(W, 'myfood')) return false; W.A.key('Escape'); await W.settle(); return true; }],
  ['a switch to Rescue', (W) => tap(W, 'tab-rescue')], ['a switch back to Plate', (W) => tap(W, 'tab-plate')]];
function read(W) { const T = W.A, views = ['v-plate', 'v-rescue', 'v-build'];
  const line = views.some(v => T.has(v, 'not-saved')), toast = T.shown('toast') ? T.text('toasttxt') : '', said = T.text('said');
  const shownView = views.filter(v => T.shown(v)), page = shownView.some(v => NS.test(T.text(v)));
  const lineText = (() => { try { return T.run('(function(){var l=document.getElementById("not-saved");return l?l.textContent:"";})()'); } catch (e) { return ''; } })();
  return { line, lineText, toast, said, page, notice: line || NS.test(toast) || NS.test(said) || page, absent: absent(W) }; }

const PAT = { none: () => false, all: () => true, first: (i) => i === 1, notfirst: (i) => i > 1, second: (i) => i === 2 };
async function cell(pn, xn, mode, cap) {
  const W = world(PROFS[pn]); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle(); const x = WR[xn];
  if (x.pre && !await x.pre(W)) return { skip: 'pre' };
  let i = 0; const sizes = []; W.early = []; W.watch = mode !== 'none';
  W.shared.fail = (k, v) => { if (k === 'np6meds') return !!x.failMeds && mode !== 'none'; if (k !== 'np6') return false; i++; sizes.push((v || '').length);
    return mode === 'cap' ? (v || '').length > cap : (x.failMeds ? false : PAT[mode](i)); };
  const did = await x.run(W); W.shared.fail = null; W.watch = false; if (!did) return { skip: 'not drawn' };
  const r = Object.assign({ writes: i, sizes, early: W.early }, read(W)); if (mode === 'none') return r;
  // (5): the tapped values, then the take-ins that write nothing
  r.tapped = tappedOf(W); r.after = []; const putAway = r.absent.some(x => /^store:/.test(x)), st0 = JSON.stringify((JSON.parse(W.shared.ls.np6) || {}).store || null);
  for (const [fn, run] of FOLLOW) { if (!await run(W)) continue; const cr = [], rr = heldCheck('', W, r.tapped, cr);
    // plates the tap put away that np6 still holds: a take-in puts them back on the page (which plates a tab keeps is not changed); the line may then stay
    // until the next redraw, and says what is true, so (1) does not count it, and (2) and (3) still apply
    rr.putAway = putAway && JSON.stringify((JSON.parse(W.shared.ls.np6) || {}).store || null) === st0; r.after.push({ fn, rr, cr }); }
  return r; }
// a cap between two writes of the tap where the later one is smaller
const capOf = (sz) => { for (let k = 0; k + 1 < sz.length; k++) if (sz[k + 1] < sz[k]) return Math.floor((sz[k] + sz[k + 1]) / 2); return 0; };

function judge(tag, r, ctl, bad) {
  if (r.notice && !r.absent.length && !r.putAway) bad.push(`ONLY-IF ${tag}: "Not saved" shows (line ${r.line}, toast "${r.toast}", spoken "${r.said.slice(0, 60)}") and np6 holds the change`);
  if (!r.notice && r.absent.length) bad.push(`ALWAYS ${tag}: np6 lacks the change (${r.absent.join(' ')}) and nothing says "Not saved"`);
  if (NS.test(r.toast)) bad.push(`TOAST ${tag}: a toast says "${r.toast}"`);
  if (r.notice && (!r.line || r.lineText !== SAVEFAIL || r.said.indexOf(SAVEFAIL) < 0)) bad.push(`LINE ${tag}: the notice is not the line with the spoken line: line ${r.line} "${r.lineText}", spoken "${r.said.slice(0, 80)}"`);
  if (ctl && WARN.test(ctl.said) && r.notice && !(WARN.test(r.said) && r.said.search(WARN) < r.said.indexOf(SAVEFAIL))) bad.push(`WARN ${tag}: the spoken line does not say the warning first: "${r.said.slice(0, 120)}"`);
  if (ctl && HOLDS.test(ctl.said) && r.notice && !(HOLDS.test(r.said) && r.said.search(HOLDS) < r.said.indexOf(SAVEFAIL))) bad.push(`HOLD-FIRST ${tag}: the spoken line does not say the hold sentence first: "${r.said.slice(0, 120)}"`);
  if (r.early && r.early.length) bad.push(`EARLY ${tag}: the tap's own toast "${r.early[0]}" showed over a change np6 does not hold`); }

// (5) after each take-in that writes nothing: the tapped values np6 lacks stay, with the line, and (1) to (3) hold again
function follow(tag, r, ctl, bad, n) { for (const { fn, rr, cr } of r.after || []) { n.follow = (n.follow || 0) + 1; if (Object.keys(r.tapped).length) n.tapped = (n.tapped || 0) + 1;
    cr.forEach(x => bad.push(x.replace(/^(\S+) :/, `$1 ${tag} | then ${fn}:`))); judge(`${tag} | then ${fn}`, Object.assign({}, rr, { early: [] }), ctl, bad); } }

// B1: 12 asks the page answered, then the typed referral ask under a byte cap
const ASKS = ['kuch halka with moong', 'ragi based please', 'jowar roti wala', 'something with lauki', 'paneer-free option', 'bajra khichdi type', 'tinda sabzi with roti', 'chana dal and rice', 'methi thepla style', 'sprouts salad and roti', 'dalia upma', 'rajma with brown rice'];
async function b1(prof, text, cap) {
  const W = world(prof); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle();
  for (const a of ASKS) { W.A.type('askin', a); W.A.submit('askin'); await W.settle(); }
  const sizes = []; W.early = []; W.watch = !!cap; W.shared.fail = (k, v) => { if (k !== 'np6') return false; sizes.push(v.length); return !!cap && v.length > cap; };
  W.A.type('askin', text); W.A.submit('askin'); await W.settle(); W.shared.fail = null; W.watch = false;
  const st = JSON.parse(W.shared.ls.np6), r = read(W);
  return Object.assign(r, { sizes, refer: W.A.has('v-plate', 'refer-card'), asked: (st.ev || []).filter(e => e.type === 'asked').length, kept: Object.keys((st.store || {}).res || {}).length }); }

(async () => {
  const t0 = Date.now(), bad = [], n = { cells: 0, skipped: 0, capReached: 0, capNot: 0, notice: 0 };
  for (const pn of Object.keys(PROFS)) for (const xn of Object.keys(WR)) {
    const ctl = await cell(pn, xn, 'none'); if (ctl.skip) { n.skipped++; continue; }
    judge(`${pn} | ${xn} | control`, ctl, null, bad); n.cells++;
    for (const mode of ['all', 'first', 'notfirst', 'second']) { const r = await cell(pn, xn, mode); if (r.skip) { bad.push(`DRAWN ${pn} | ${xn} | ${mode}: not drawn with the store failing`); continue; } n.cells++; if (r.notice) n.notice++; judge(`${pn} | ${xn} | fail ${mode}`, r, ctl, bad); follow(`${pn} | ${xn} | fail ${mode}`, r, ctl, bad, n); }
    const cp = capOf(ctl.sizes); if (!cp) { n.capNot++; continue; } n.capReached++;
    const r = await cell(pn, xn, 'cap', cp); n.cells++; if (r.notice) n.notice++; judge(`${pn} | ${xn} | cap ${cp} (sizes ${ctl.sizes.join(',')})`, r, ctl, bad); follow(`${pn} | ${xn} | cap ${cp}`, r, ctl, bad, n); }
  // B1
  const B1 = [['kidney', { health: 'none', conds: [] }, 'I have CKD stage 3, dinner ideas'], ['pregnancy', { health: 'none', conds: [] }, 'main 6 mahine ki pregnant hoon, lunch?'],
    ['urgent', { health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, 'feeling shaky and sweaty, chakkar aa raha hai']];
  for (const [name, prof, text] of B1) { const c0 = await b1(prof, text, 0), cp = capOf(c0.sizes);
    if (!cp) { bad.push(`B1 ${name}: the cap is not reached (write sizes ${c0.sizes.join(',')}): the later write is not smaller`); continue; }
    const r = await b1(prof, text, cp), tag = `B1 ${name} | cap ${cp} (sizes ${r.sizes.join(',')})`;
    // round 20: an urgent ask also writes today's flag (store.urg) in its own tap, so a write may sit between the ask's write and the later one; the cap still sits
    // between the ask's write and a later write that lands (this test's change is listed in the round 20 commit)
    if (!(r.sizes.length >= 2 && r.sizes[0] > cp && r.sizes.slice(1).some(x => x <= cp))) bad.push(`${tag}: the cap does not sit between the ask's write and a later write`);
    if (!r.refer || r.asked !== 13 || r.absent.length) bad.push(`${tag}: referral ${r.refer}, asks stored ${r.asked} of 13, not in np6: ${r.absent.join(' ')}`);
    if (NS.test(r.toast) || r.toast) bad.push(`${tag}: a toast shows: "${r.toast}"`);
    if (r.notice) bad.push(`${tag}: "Not saved" shows (line ${r.line}, spoken "${r.said.slice(0, 60)}", page ${r.page}) though np6 holds the ask`);
    n.cells++; console.log(`B1 ${name}: cap ${cp}, sizes ${r.sizes.join(',')}, referral ${r.refer}, asks stored ${r.asked}, toast "${r.toast}", notice ${r.notice}`); }
  // the unsafe direction: a failure a background write does not carry stays
  for (const [name, run, key] of [['a Your day goal tap', (W) => radio(W, 'dial-goal', 'goal-'), 'goal'], ['My food Done (Leave out nuts)', async (W) => { await tap(W, 'myfood'); await tap(W, 'leave-nut'); return tap(W, 'sheet-done'); }, 'leave']]) {
    for (const pn of ['diabetes, medicines yes', 'plain']) {
      const W = world(PROFS[pn]); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle(); const was = JSON.stringify((JSON.parse(W.shared.ls.np6).p || {})[key]);
      W.shared.fail = (k) => k === 'np6'; const did = await run(W); W.shared.fail = null; const r0 = read(W);
      X(W.A, 'planFresh'); await W.settle(); const r1 = read(W), now = JSON.stringify((JSON.parse(W.shared.ls.np6).p || {})[key]), page = JSON.stringify(JSON.parse(W.A.run('window.__np6.t.sig()'))[0][key]);
      const tag = `UNSAFE ${name} | ${pn}`; n.cells++;
      if (!did || !r0.line) bad.push(`${tag}: the failed tap shows no line (drawn ${did})`);
      if (now !== was) bad.push(`${tag}: np6.p.${key} changed (${was} to ${now}): the test needs the background write to leave it`);
      if (page === now || !r1.line || !r1.absent.length) bad.push(`${tag}: after a background write that left np6.p.${key} at ${now} (page ${page}) the line is ${r1.line ? 'shown' : 'gone'}`);
      else console.log(`${tag}: after the background write np6.p.${key} ${now}, page ${page}, line ${r1.line}`); } }
  // c4: a held skip stored later by a write the page makes by itself
  for (const pn of ['diabetes, medicines yes', 'plain']) {
    const W = world(PROFS[pn]); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle();
    W.shared.fail = (k) => k === 'np6'; await tap(W, 'log-skip'); W.shared.fail = null; const r0 = read(W);
    X(W.A, 'planFresh'); await W.settle(); const r1 = read(W), skips = (JSON.parse(W.shared.ls.np6).ev || []).filter(e => e.type === 'skipped').length, tag = `c4 | ${pn}`; n.cells++;
    if (!r0.line || r0.said.indexOf(SAVEFAIL) < 0) bad.push(`${tag}: the held skip shows no line or spoken notice`);
    if (skips !== 1 || r1.absent.length) bad.push(`${tag}: the background write did not store the skip (${skips}; ${r1.absent.join(' ')}): the test needs it to`);
    else if (r1.notice) bad.push(`${tag}: the skip is stored and "Not saved" still shows (line ${r1.line}, spoken "${r1.said.slice(0, 80)}")`);
    if (pn !== 'plain' && !WARN.test(r1.said)) bad.push(`${tag}: the spoken warning went with the not-saved sentence: "${r1.said.slice(0, 80)}"`);
    if (!r1.notice) console.log(`${tag}: stored by the background write; spoken "${r1.said.slice(0, 70)}"`); }
  // c4 with no redraw after the write: a held skip, then Rescue is opened and the page plans plates; the plates' writes fail as well, and the first write that lands
  // is the swaps reply for the plate (a write the page makes by itself, which redraws only the Plate tab): the line on Rescue and the spoken sentence go with it
  for (const pn of ['diabetes, medicines yes', 'plain']) {
    const W = world(PROFS[pn]); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle(); let k = 0, sz = [];
    W.shared.fail = (key, v) => { if (key !== 'np6') return false; k++; sz.push(v.length); return k <= W.failN; }; W.failN = 1e9;
    await tap(W, 'log-skip'); const nSkip = k; await tap(W, 'tab-rescue'); const r0 = read(W);
    W.failN = k + 2; X(W.A, 'planFresh'); await W.settle(); W.shared.fail = null;
    const r1 = read(W), st = JSON.parse(W.shared.ls.np6), skips = (st.ev || []).filter(e => e.type === 'skipped').length, tag = `c4 no redraw | ${pn}`; n.cells++;
    if (!r0.line) bad.push(`${tag}: the held skip shows no line on Rescue`);
    if (k !== nSkip + 3 || skips !== 1 || r1.absent.length) bad.push(`${tag}: the swaps write is not the one that stored the skip (writes ${nSkip} then ${k}; skips stored ${skips}; ${r1.absent.join(' ')}): the test needs it to`);
    else if (r1.notice) bad.push(`${tag}: the skip is stored by the swaps write and "Not saved" still shows (line ${r1.line}, spoken "${r1.said.slice(0, 80)}")`);
    else console.log(`${tag}: writes ${nSkip} for the skip, ${k - nSkip} after; the swaps write stored it; line ${r1.line}, spoken "${r1.said.slice(0, 60)}"`); }
  // said: the spoken line of a card that answers typed text
  { const URG = 'If you feel unwell now, contact your doctor or emergency care. Your coach and doctor should plan this with you.', QU = 'Are you feeling unwell right now?', PN = 'plain';
    const said = (W) => W.A.text('said').replace(/\s+/g, ' ').trim(), is = (tag, W, want) => { n.cells++; n.said = (n.said || 0) + 1; if (said(W) !== want) bad.push(`said | ${tag}: the spoken line is "${said(W).slice(0, 200)}", wants "${want}"`); };
    const start = async () => { const W = world(PROFS[PN]); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle(); return W; };
    for (const [tab, box] of [['tab-plate', 'askin'], ['tab-rescue', 'rin']]) for (const fail of [false, true]) { const tag = `${box}, ${fail ? 'every write fails' : 'writes land'}`;
      const W = await start(); await tap(W, tab); if (fail) W.shared.fail = (k) => k === 'np6';
      if (!await typed(W, box, 'chest pain since lunch')) bad.push(`said | ${tag}: the box is not drawn`);
      is(`${tag}, urgent`, W, URG + (fail && box === 'askin' ? ' ' + SAVEFAIL : ''));
      W.shared.fail = null; if (!await typed(W, box, 'dal makhani')) bad.push(`said | ${tag}: the box is not drawn after the card`); is(`${tag}, then an ordinary ${box === 'askin' ? 'ask' : 'dish'}`, W, '');
      if (fail) W.shared.fail = (k) => k === 'np6';
      await typed(W, box, 'sugar free 55'); if (said(W).indexOf(QU) !== 0) bad.push(`said | ${tag}: "sugar free 55" does not speak the question first: "${said(W).slice(0, 120)}"`);
      await tap(W, box === 'askin' ? 'unwell-card-no' : 'unwell-card-r-no'); if (/feeling unwell/.test(said(W))) bad.push(`said | ${tag}: the question is answered and its words are still spoken: "${said(W).slice(0, 120)}"`); n.cells += 2; n.said += 2; }
    // a request on Plate is out while the card comes on Rescue: its answer, or its failure, leaves the card's words
    for (const [name, text, want] of [['urgent', 'chest pain since lunch', URG], ['question', 'sugar free 55', QU]]) for (const how of ['plates', 'an error']) { const W = await start(); let go = null;
      W.hold = (rec) => rec.kind === 'meals' ? new Promise(r => { go = () => r(how === 'plates' ? null : { status: 500, body: { code: 'upstream_error' } }); }) : null;
      await tap(W, 'tab-plate'); await typed(W, 'askin', 'light khichdi'); const out = !!go; await tap(W, 'tab-rescue'); await typed(W, 'rin', text); is(`${name} on Rescue, a plate request out`, W, want);
      W.hold = null; if (go) go(); await W.settle(); await W.settle(); if (!out) bad.push(`said | ${name}, ${how}: no plate request was out: the test needs one`);
      const s = said(W); n.cells++; n.said++; if (how === 'plates' ? s !== want : s.indexOf(want + ' ') !== 0) bad.push(`said | ${name} on Rescue, then ${how} on Plate: "${s.slice(0, 200)}", wants the card's words first`); } }
  // the two lines of 25 Dec: a named sweet kept off a diabetes plate, with the link that opens Rescue; and the hing line when wheat is left out
  for (const [name, prof, ask, sweet, hing] of [['diabetes, gulab jamun', { health: 'diabetes', conds: ['diabetes'] }, 'gulab jamun', true, false], ['diabetes, in Hindi script', { health: 'diabetes', conds: ['diabetes'] }, 'गुलाब जामुन खाना है', true, false], ['diabetes, turned down', { health: 'diabetes', conds: ['diabetes'] }, 'dinner, no mithai please', false, false],
    ['diabetes, no sweet named', { health: 'diabetes', conds: ['diabetes'] }, 'something with dal', false, false], ['plain, gulab jamun', PROFS.plain, 'gulab jamun', false, false], ['wheat left out', { health: 'none', conds: [], leave: ['wheat'] }, 'something with dal', false, true]]) {
    const W = world(prof); W.A = W.open(); await W.settle(); X(W.A, 'planFresh'); await W.settle(); await typed(W, 'askin', ask); const t = W.A.text('v-plate'); n.cells++;
    if (W.A.has('v-plate', 'sweet-line') !== sweet) bad.push(`lines | ${name}: the sweet line ${sweet ? 'is missing' : 'shows'}`);
    if (/Hing is often mixed with wheat flour/.test(t) !== hing) bad.push(`lines | ${name}: the hing line ${hing ? 'is missing' : 'shows'}`);
    if (sweet && (!/With diabetes, sweets stay off these plates\./.test(t) || !await tap(W, 'sweet-rescue') || !W.A.$('rin'))) bad.push(`lines | ${name}: the words or the link to Rescue`); }
  bad.slice(0, process.env.NT_ALL ? 1e9 : 60).forEach(x => console.log(x)); if (!process.env.NT_ALL && bad.length > 60) console.log(`... and ${bad.length - 60} more`);
  console.log(`notice: ${n.cells} cells (${n.skipped} writer and profile pairs not drawn), ${n.notice} with the notice, ${n.said || 0} readings of the spoken line of a typed card, ${n.follow || 0} take-ins after a failing tap (${n.tapped || 0} with a tapped value np6 lacked), the cap reached in ${n.capReached} pairs (${n.capNot} with no smaller later write), ${bad.length} counter-examples; ${Math.round((Date.now() - t0) / 1000)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('notice: ' + e.stack); process.exit(1); });
