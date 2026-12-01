// Held tapped choices, against what was TAPPED (fix-r21 round 15; safety audit of fd0c9f9, M1, m4, m6 and m9; owner, 30 Nov, "Hold the tapped choice
// (Recommended)" and "Hold sentence first (Recommended)"). Promoted from the auditor's audit31 probes n1.js, r2c.js, d1.js and k4.js. One and two tabs of the
// whole built page (test/safety/minidom.js: the page's own scripts), the storage event delivered and withheld, a plain profile and diabetes on medicines.
// The oracle is what was tapped, read against np6: while np6 lacks a tapped choice the page keeps it (the screen and the next request) and the not-saved line
// shows; once a tap's write stores it (a background write never does: round 16), or the page reloads, the line goes.
//   R1   a Your day goal tap fails in tab A; tab B makes a mood tap that lands; A takes it in (the event, or A's next plan): A keeps the goal, the pill and the
//        line, and A's plan sends the tapped goal; np6 keeps the old goal.
//   R1b  the same for the appetite and the Builder share.
//   R1k  a goal tap fails in A; B saves Kidney in My food: A takes it in, refers, sends no plate request, and keeps the goal and the line (a held choice does
//        not keep the other stored answers out: S7).
//   R1g  an appetite tap fails in A; B stores another goal: A takes B's goal in (only what a tap changed is held).
//   R2   one tab (r2c.js): a goal, appetite or Builder share tap fails; My food opened and closed with nothing changed; a switch to Rescue and back to Plate: the
//        tapped choice and the line stay throughout; a plan sends the tapped goal.
//   R2s  a held goal stored by a later Your day tap that lands: the line goes and np6 holds it; a reload after a failed goal tap: the stored goal and no line.
//   R3   My food Done (Leave out nuts) fails: the line stays across a landed background write, the other tab's write and a second failing Done, the nut plate is
//        never drawn and the request carries "nut"; a Done that lands takes the line away; a reload after a failing Done drops the answer and the line.
//   R3k  a Kidney tick in a Done that fails: referred, nothing sent, the line stays, after a background write and the other tab's write.
//   R4   a goal tap fails, then a background write fails, then one lands: the line stays and np6 keeps the old goal (the write did not carry it).
//   R4b  "Skipped it" fails, a background write fails, then one lands: the skip is stored, the line goes, the warning stays (medicines).
//   R5   a typed insulin ask brings the hold and the write that puts the plates away fails (the ask box and the Rescue dish box): the spoken line is the hold
//        sentence first, then the not-saved sentence; the hold card stays and no plate is drawn after the other tab's write and after a reload.
//   R5s  the hold is up and stored; "Skipped it" fails on medicines: the warning first, then the not-saved sentence.
//   K4   (m4, k4.js) a failed Done (Leave out nuts) and a failed "Skipped it" on medicines, then the other tab writes and A plans: the skip and the skipped-meal
//        warning stay on A, and A's plan stores the skip.
//   R6   a held appetite is for its day: after the 4 am change (its write failing too) and the other tab's write, yesterday's held appetite is not put back.
//   R2w  a held goal stored by A's own later write (a mood tap carries the goal) is no longer held: B's later goal is taken in.
//   R7   while My food is open a held goal does not replace the goal the sheet shows: Done after B's write stores the sheet's goal.
//   R8   a stored choice from before the 14 Nov options ("trek", read as "active", stored by a tab on an older build) is not held by a failed goal tap: B's
//        later mode is taken in, and A's next write keeps it.
//   D1b  A held goal that B then stores is no longer held: B's later goal is taken in (a take-in whose store holds the tapped value drops the hold).
//   D1   (m9, d1.js) the stamp clause of lostNow(): A's goal tap fails and, before A's notice is decided, B stores the same goal (the storage event withheld). A
//        store another tab wrote since this page read it counts as not stored: A shows the line. When A takes B's write in, np6 holds the goal, and the line goes.
//   BG   (round 16; safety audit of 5357f24, M1; the auditor's h4, h5 and h5s probes) the property "no write the page makes by itself changes a held day field in
//        np6": A's tap on a field fails (the goal, the mood, the appetite or the Builder share); B then taps the SAME field to another value, and it lands; then
//        each background writer runs in A: the plates stored ("shown" and the plates; A plans), the swaps reply (B plans, A takes B's plates in and asks for
//        their swaps), and the hold's plate drop (a typed insulin dish in Rescue, plain profile). Every np6 write A makes after its failed tap is recorded at the
//        store (not by a list of writers): none may change the field from what np6 held before it. At the end np6 and B hold B's choice, and A keeps its
//        tapped choice with the not-saved line. A cell where no write of A's landed after B's choice fails (it would test nothing). The goal is the control:
//        it passed on 5357f24; the mood, the appetite and the share did not.
//   R4t  a held goal is not released by A's own tap write that does not carry it ("Next plate" after a plan, a Builder share: they pass the stored goal through): np6 keeps
//        the old goal; after B's write and A's plan, A keeps the tapped goal, the line, and sends it.
//   M10  (m10) a stored focus that is not on the list (read as "none" by adopt): A's mood tap fails, which carries the goal and focus; B stores a focus; A takes it
//        in: A reads B's focus (heldStored() reads a stored goal or focus through its label check, as adopt() does, so "none" against "none" was never held).
// usage: node test/safety/held.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const CORE = {}; vm.createContext(CORE); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], CORE);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const SAVEFAIL = 'Not saved. This phone could not store that change.', WARN = /a skipped meal can drop your sugar/, HOLDS = 'You mentioned insulin or sugar tablets.';
const plate = (title, kcal, food, made, extra) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: extra || ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Kachumber', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'].concat(extra || []), grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
// one plate with nuts (declared), so a Leave out nuts in use is visible: it is never drawn while nuts are left out
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Kaju paneer with jowar bhakri', 760, 'Kaju paneer', ['Jowar bhakri', 'jowar'], ['nuts', 'dairy']), plate('Rajma with bajra rotla', 760, 'Rajma masala', ['Bajra rotla', 'bajra'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Chole bhature', kcal: 650, protein: 18, carbs: 80, fats: 28, fiber: 9, contains: ['wheat'] }, hacks: [] };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 44, cm: 160, kg: 70, act: 'low', done: true };
const PROFS = { medsyes: { health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, plain: { health: 'none', conds: [] } };
function world(prof) {
  const W = { clock: { t: new Date('2026-11-23T12:30:00').getTime() }, deliver: true };
  const answer = (rec) => { const pl = CORE.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(BKF)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; return { status: 200, body: { status: 'fail' } }; };
  W.shared = { ls: { np6: JSON.stringify({ p: Object.assign({}, BASE, PROFS[prof]), c: {}, ev: [], k: 'x' }) }, pending: [], emit(from, key, o, n) { W.shared.pending.push({ from, key, oldValue: o, newValue: n }); } };
  W.open = (name) => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: {}, answer }); T.run('(function(){var r=5;Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.tabs = {};
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate();
      for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } }
      await immediate();
      if (W.shared.pending.length) { busy = true; const evs = W.shared.pending.splice(0); if (W.deliver) for (const e of evs) for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T !== e.from && !T.reload) T.storage({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, storageArea: null }); } }
      for (const n of Object.keys(W.tabs)) if (W.tabs[n].reload) { busy = true; W.tabs[n] = W.open(n); }
      if (!busy) break; } };
  return W; }
const tap = async (W, n, id) => { const ok = W.tabs[n].click(id); await W.settle(); return ok; };
const options = (W, n, pre) => W.tabs[n].$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf(pre) === 0);
const radio = async (W, n, dial, pre, id) => { if (!await tap(W, n, dial)) return null; const o = options(W, n, pre).filter(x => id ? x.id === id : x.getAttribute('aria-checked') !== 'true'); if (!o.length) return null; const got = o[0].id; o[0].click(); await W.settle(); return got; };
const plan = async (W, n) => { W.tabs[n].run('window.__np6.t.plan(true)'); await W.settle(); };
const sig = (W, n) => JSON.parse(W.tabs[n].run('window.__np6.t.sig()'));
const store = (W) => JSON.parse(W.shared.ls.np6);
const failNp6 = (W) => { W.shared.fail = (k) => k === 'np6'; }, ok = (W) => { W.shared.fail = null; };
function read(W, n) { const T = W.tabs[n], views = ['v-plate', 'v-rescue', 'v-build'], g = sig(W, n);
  return { line: views.some(v => T.has(v, 'not-saved')), said: T.text('said'), toast: T.shown('toast') ? T.text('toasttxt') : '', P: g[0], C: g[1], EV: g[2], APP: g[4],
    pill: T.text('dial-goal'), refer: T.has('v-plate', 'refer-card') || /coach and doctor/.test(T.text('v-plate')), hold: ['v-plate', 'v-rescue'].some(v => T.has(v, 'meds-hold') || T.has(v, 'meds-hold-note')),
    kaju: /Kaju paneer/.test(T.text('v-plate')), plates: /Rajma with bajra|Kaju paneer/.test(T.text('v-plate')), warn: WARN.test(T.text('v-plate')) }; }
const lastSent = (W, n, kind) => W.tabs[n].sent.filter(x => x.kind === kind).slice(-1)[0];
const GOALLAB = { lose: /Lose weight/, hold: /Hold steady/, build: /Build/ };
const bad = []; let cells = 0;
const want = (tag, cond, what) => { cells++; if (!cond) bad.push(`${tag}: ${what}`); };
// the tapped oracle on a Your day choice: np6 lacks it, so the page keeps it and shows the line
const heldGoal = (tag, W, n, g) => { const r = read(W, n); want(tag, store(W).p.goal !== g, `np6 holds the tapped goal ${g}: the test needs it not to`);
  want(tag, r.P.goal === g, `the tapped goal ${g} was put back to ${r.P.goal}, np6 never held it`); want(tag, r.line, `np6 lacks the tapped goal ${g} and the not-saved line is gone`);
  if (W.tabs[n].shown('v-plate') && r.pill) want(tag, GOALLAB[g].test(r.pill), `the goal pill reads "${r.pill.trim()}", not the tapped goal ${g}`); return r; };

(async () => {
  const t0 = Date.now();
  for (const pn of Object.keys(PROFS)) for (const deliver of [true, false]) { const D = `${pn} ${deliver ? 'deliver' : 'withhold'}`;
    // R1
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); const id = await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); want(`R1 ${D}`, id === 'goal-lose', 'the goal option is not drawn');
      heldGoal(`R1 ${D} after the failed tap`, W, 'A', 'lose');
      await radio(W, 'B', 'dial-mood', 'mood-'); heldGoal(`R1 ${D} after B's write`, W, 'A', 'lose');
      await plan(W, 'A'); heldGoal(`R1 ${D} after A's plan`, W, 'A', 'lose'); const s = lastSent(W, 'A', 'meals');
      want(`R1 ${D}`, s && s.body.profile.goal === 'lose', `A's plan sends goal ${s && s.body.profile.goal}, not the tapped "lose"`); }
    // R1b
    for (const what of ['appetite', 'builder']) { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W);
      if (what === 'appetite') { await tap(W, 'A', 'dial-appetite'); const nd = W.tabs.A.$('appetite'); if (nd) { nd.value = '2'; (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); } await W.settle(); }
      else { await tap(W, 'A', 'tab-build'); await tap(W, 'A', 'make-ratio'); }
      ok(W); const val = (r) => what === 'appetite' ? (r.APP || {}).lunch : r.C.ratio, sv = () => what === 'appetite' ? ((store(W).app || {}).v || {}).lunch : (store(W).c || {}).ratio;
      const r0 = read(W, 'A'), tapped = JSON.stringify(val(r0)); want(`R1b ${D} ${what}`, tapped !== JSON.stringify(sv()) && val(r0) != null, `the failed tap holds nothing np6 lacks (${tapped})`);
      want(`R1b ${D} ${what} after the failed tap`, r0.line, 'no not-saved line');
      await radio(W, 'B', 'dial-mood', 'mood-'); await tap(W, 'A', 'tab-plate'); const r1 = read(W, 'A');
      want(`R1b ${D} ${what} after B's write`, JSON.stringify(val(r1)) === tapped, `the tapped ${what} ${tapped} was put back to ${JSON.stringify(val(r1))}; np6 holds ${JSON.stringify(sv())}`);
      want(`R1b ${D} ${what} after B's write`, r1.line || JSON.stringify(sv()) === tapped, 'np6 lacks the tapped choice and the line is gone'); }
    // R1k
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W);
      await tap(W, 'B', 'myfood'); await tap(W, 'B', 'health-kidney'); await tap(W, 'B', 'sheet-done');
      want(`R1k ${D}`, (store(W).p.conds || []).indexOf('kidney') >= 0, 'B did not store Kidney: the test needs it to');
      const n0 = W.tabs.A.sent.filter(x => x.kind === 'meals').length; await plan(W, 'A'); await tap(W, 'A', 'tab-plate'); const r = read(W, 'A');
      want(`R1k ${D}`, (r.P.conds || []).indexOf('kidney') >= 0 && r.refer, `A did not take in B's Kidney (conds ${JSON.stringify(r.P.conds)}, referral ${r.refer})`);
      want(`R1k ${D}`, W.tabs.A.sent.filter(x => x.kind === 'meals').length === n0, 'A sent a plate request with Kidney stored');
      want(`R1k ${D}`, r.P.goal === 'lose' && r.line, `A's held goal ${r.P.goal}, line ${r.line}`); }
    // R1g
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); await tap(W, 'A', 'dial-appetite'); const nd = W.tabs.A.$('appetite'); if (nd) { nd.value = '3'; (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); } await W.settle(); ok(W);
      await radio(W, 'B', 'dial-goal', 'goal-', 'goal-build'); await plan(W, 'A'); const r = read(W, 'A');
      want(`R1g ${D}`, store(W).p.goal === 'build' && r.P.goal === 'build', `B stored goal ${store(W).p.goal}; A reads ${r.P.goal} (an appetite tap held the goal)`); }
  }
  for (const pn of Object.keys(PROFS)) {
    // R2 (r2c.js) for the goal, the appetite and the Builder share
    for (const what of ['goal', 'appetite', 'builder']) { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); const T = W.tabs.A, tag = `R2 ${pn} ${what}`;
      failNp6(W);
      if (what === 'goal') await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose');
      else if (what === 'appetite') { await tap(W, 'A', 'dial-appetite'); const nd = T.$('appetite'); if (nd) { nd.value = '2'; (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); } await W.settle(); }
      else { await tap(W, 'A', 'tab-build'); await tap(W, 'A', 'make-ratio'); }
      ok(W); let writes = 0; const val = (r) => what === 'goal' ? r.P.goal : what === 'appetite' ? (r.APP || {}).lunch : JSON.stringify(r.C.ratio); const tapped = val(read(W, 'A'));
      W.shared.fail = (k) => { if (k === 'np6') writes++; return false; };
      for (const [step, run] of [['My food closed with nothing changed', async () => { await tap(W, 'A', 'myfood'); T.key('Escape'); await W.settle(); }], ['a switch to Rescue', () => tap(W, 'A', 'tab-rescue')], ['a switch to Plate', () => tap(W, 'A', 'tab-plate')]]) {
        await run(); const r = read(W, 'A'); want(`${tag} after ${step}`, val(r) === tapped, `the tapped ${what} ${tapped} is now ${val(r)}; np6 never held it`); want(`${tag} after ${step}`, r.line, 'the not-saved line is gone');
        if (what === 'goal' && T.shown('v-plate')) want(`${tag} after ${step}`, /Lose weight/.test(r.pill), `the goal pill reads "${r.pill.trim()}"`); }
      want(tag, writes === 0, `${writes} np6 writes during the take-ins: the test needs none`); ok(W);
      if (what === 'goal') { await plan(W, 'A'); const s = lastSent(W, 'A', 'meals'); want(tag, s && s.body.profile.goal === 'lose', `the plan sends goal ${s && s.body.profile.goal}`); heldGoal(`${tag} after a plan`, W, 'A', 'lose'); } }
    // R2s: stored by a later Your day tap; dropped by a reload
    { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); await tap(W, 'A', 'myfood'); W.tabs.A.key('Escape'); await W.settle();
      await radio(W, 'A', 'dial-mood', 'mood-'); const r = read(W, 'A');
      want(`R2s ${pn} stored by a later tap`, store(W).p.goal === 'lose' && r.P.goal === 'lose' && !r.line && r.said.indexOf(SAVEFAIL) < 0, `np6 ${store(W).p.goal}, page ${r.P.goal}, line ${r.line}, spoken "${r.said.slice(0, 50)}"`); }
    { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); W.tabs.A = W.open('A'); await W.settle(); const r = read(W, 'A');
      want(`R2s ${pn} reload`, r.P.goal === 'hold' && !r.line, `after a reload the page reads goal ${r.P.goal}, line ${r.line}`); }
  }
  for (const pn of Object.keys(PROFS)) for (const deliver of [true, false]) { const D = `${pn} ${deliver ? 'deliver' : 'withhold'}`;
    // R3
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-nut'); await tap(W, 'A', 'sheet-done'); ok(W); const r0 = read(W, 'A');
      want(`R3 ${D} failed Done`, r0.line && r0.P.leave.indexOf('nut') >= 0, `line ${r0.line}, leave ${JSON.stringify(r0.P.leave)}`);
      await plan(W, 'A'); const r1 = read(W, 'A'), s = lastSent(W, 'A', 'meals');
      want(`R3 ${D} background write`, r1.line && !r1.kaju && s && s.body.profile.leave.indexOf('nut') >= 0, `line ${r1.line}, nut plate drawn ${r1.kaju}, sent leave ${s && JSON.stringify(s.body.profile.leave)}`);
      await radio(W, 'B', 'dial-mood', 'mood-'); await plan(W, 'A'); const r2 = read(W, 'A');
      want(`R3 ${D} B's write`, r2.line && !r2.kaju && r2.P.leave.indexOf('nut') >= 0, `line ${r2.line}, nut plate drawn ${r2.kaju}, leave ${JSON.stringify(r2.P.leave)}`);
      failNp6(W); await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-dairy'); await tap(W, 'A', 'sheet-done'); ok(W); await plan(W, 'A'); const r3 = read(W, 'A');
      want(`R3 ${D} second failing Done`, r3.line && !r3.kaju, `line ${r3.line}, nut plate drawn ${r3.kaju}`);
      await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-soya'); await tap(W, 'A', 'sheet-done'); const r4 = read(W, 'A');
      want(`R3 ${D} Done lands`, !r4.line && store(W).p.leave.indexOf('nut') >= 0, `line ${r4.line}, np6 leave ${JSON.stringify(store(W).p.leave)}`);
      failNp6(W); await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-wheat'); await tap(W, 'A', 'sheet-done'); ok(W); W.tabs.A = W.open('A'); await W.settle(); const r5 = read(W, 'A');
      want(`R3 ${D} reload after a failing Done`, !r5.line && r5.P.leave.indexOf('wheat') < 0, `line ${r5.line}, leave ${JSON.stringify(r5.P.leave)}`); }
    // R3k
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); await tap(W, 'A', 'myfood'); await tap(W, 'A', 'health-kidney'); await tap(W, 'A', 'sheet-done'); ok(W); const n0 = W.tabs.A.sent.filter(x => x.kind === 'meals').length;
      await plan(W, 'A'); const r1 = read(W, 'A'); await radio(W, 'B', 'dial-mood', 'mood-'); await plan(W, 'A'); const r2 = read(W, 'A');
      for (const [st, r] of [['background write', r1], ["B's write", r2]]) want(`R3k ${D} ${st}`, r.line && r.refer && !r.plates, `line ${r.line}, referral ${r.refer}, plates drawn ${r.plates}`);
      want(`R3k ${D}`, W.tabs.A.sent.filter(x => x.kind === 'meals').length === n0, 'A sent a plate request after the Kidney tick'); }
    // R4
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); await plan(W, 'A'); ok(W); heldGoal(`R4 ${D} failing background write`, W, 'A', 'lose');
      await plan(W, 'A'); heldGoal(`R4 ${D} landing background write`, W, 'A', 'lose'); }
    // R4b
    { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      failNp6(W); await tap(W, 'A', 'log-skip'); await plan(W, 'A'); ok(W); const r0 = read(W, 'A'); await plan(W, 'A'); const r1 = read(W, 'A'), sk = (store(W).ev || []).filter(e => e.type === 'skipped').length;
      want(`R4b ${D} held skip`, r0.line && r0.said.indexOf(SAVEFAIL) >= 0, `line ${r0.line}, spoken "${r0.said.slice(0, 60)}"`);
      want(`R4b ${D} stored`, sk === 1 && !r1.line && r1.said.indexOf(SAVEFAIL) < 0, `skips stored ${sk}, line ${r1.line}, spoken "${r1.said.slice(0, 60)}"`);
      if (pn === 'medsyes') want(`R4b ${D} warning`, r1.warn && WARN.test(r1.said), `the skipped-meal warning is gone: "${r1.said.slice(0, 60)}"`); }
    // R5: the ask box and the Rescue dish box
    for (const where of ['ask', 'rescue']) { const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      if (where === 'rescue') await tap(W, 'A', 'tab-rescue');
      failNp6(W); const box = where === 'ask' ? 'askin' : 'rin'; W.tabs.A.type(box, 'main insulin leti hoon, lunch?'); W.tabs.A.submit(box); await W.settle(); ok(W); const r0 = read(W, 'A');
      if (pn === 'medsyes') { want(`R5 ${D} ${where}`, !r0.hold, 'a medicines set-up shows the hold: the test needs it not to'); continue; }
      want(`R5 ${D} ${where} the put-away write fails`, r0.hold && r0.line && r0.said === HOLDS + ' Add it in My food so your plates keep the safe size. ' + SAVEFAIL, `hold ${r0.hold}, line ${r0.line}, spoken "${r0.said}"`);
      await tap(W, 'A', 'tab-plate'); await radio(W, 'B', 'dial-mood', 'mood-'); const r1 = read(W, 'A');
      want(`R5 ${D} ${where} after B's write`, r1.hold && !r1.plates, `hold ${r1.hold}, plates drawn ${r1.plates}`);
      W.tabs.A = W.open('A'); await W.settle(); const r2 = read(W, 'A'); want(`R5 ${D} ${where} after a reload`, r2.hold && !r2.plates, `hold ${r2.hold}, plates drawn ${r2.plates}`); }
    // R5s
    if (pn === 'plain') { const W = world('plain'); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
      W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle(); const r0 = read(W, 'A'); want(`R5s ${D}`, r0.hold && !r0.line, `hold ${r0.hold}, line ${r0.line}`);
      failNp6(W); await tap(W, 'A', 'log-skip'); ok(W); const r1 = read(W, 'A');
      want(`R5s ${D} a failed skip under the hold`, r1.line && WARN.test(r1.said) && r1.said.search(WARN) < r1.said.indexOf(SAVEFAIL), `line ${r1.line}, spoken "${r1.said.slice(0, 120)}"`); }
    // K4 (k4.js)
    if (pn === 'medsyes') { const W = world('medsyes'); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
      failNp6(W); await tap(W, 'A', 'myfood'); await tap(W, 'A', 'leave-nut'); await tap(W, 'A', 'sheet-done'); await tap(W, 'A', 'log-skip'); ok(W);
      const r0 = read(W, 'A'); await radio(W, 'B', 'dial-mood', 'mood-'); const ev1 = sig(W, 'A')[2].filter(e => e.type === 'skipped').length, r1 = read(W, 'A');
      await plan(W, 'A'); const r2 = read(W, 'A'), ev2 = sig(W, 'A')[2].filter(e => e.type === 'skipped').length, st = (store(W).ev || []).filter(e => e.type === 'skipped').length;
      want(`K4 ${D} after the failed taps`, r0.warn && r0.line, `warning ${r0.warn}, line ${r0.line}`);
      want(`K4 ${D} after B's write`, ev1 === 1 && (r1.warn || !deliver), `skips on the page ${ev1}, warning ${r1.warn}`);
      want(`K4 ${D} after A's plan`, ev2 === 1 && r2.warn && st === 1 && r2.P.leave.indexOf('nut') >= 0, `skips on the page ${ev2}, stored ${st}, warning ${r2.warn}, leave ${JSON.stringify(r2.P.leave)}`); }
  }
  // D1 (m9): the stamp clause, the storage event withheld
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.deliver = false; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    await tap(W, 'A', 'dial-goal'); await tap(W, 'B', 'dial-goal'); const a = W.tabs.A.$('goal-lose'), b = W.tabs.B.$('goal-lose');
    want(`D1 ${pn}`, !!a && !!b, 'the goal options are not drawn');
    if (a && b) { failNp6(W); a.click(); ok(W); b.click(); await W.settle(); const r0 = read(W, 'A');
      want(`D1 ${pn}`, store(W).p.goal === 'lose', `B did not store the goal: the test needs it to (np6 ${store(W).p.goal})`);
      want(`D1 ${pn} B wrote since A read the store`, r0.line && r0.said.indexOf(SAVEFAIL) >= 0, `a store another tab wrote counts as not stored, and A shows no not-saved line (line ${r0.line}, spoken "${r0.said.slice(0, 50)}")`);
      await plan(W, 'A'); const r1 = read(W, 'A'); want(`D1 ${pn} A took B's write in`, !r1.line && r1.P.goal === 'lose', `line ${r1.line}, goal ${r1.P.goal}`); } }
  // R6: a held appetite is for its day. A's dinner appetite fails at 23:50; at 04:30 the next day A draws the new day while the store still fails (a write
  //     that landed would release the hold), then the store works again and B writes: A does not put yesterday's dinner appetite back, nor write it into today
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.clock.t = new Date('2026-11-23T23:50:00').getTime(); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
    failNp6(W); await tap(W, 'A', 'dial-appetite'); const nd = W.tabs.A.$('appetite'); if (nd) { nd.value = '2'; (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); } await W.settle();
    const m0 = JSON.stringify(read(W, 'A').APP); want(`R6 ${pn}`, /"dinner":2/.test(m0), `the failed dinner appetite is not on the page (${m0})`);
    W.clock.t = new Date('2026-11-24T04:30:00').getTime(); await tap(W, 'A', 'tab-rescue'); await tap(W, 'A', 'tab-plate'); ok(W); W.tabs.B = W.open('B'); await W.settle();
    await radio(W, 'B', 'dial-mood', 'mood-'); await tap(W, 'A', 'tab-rescue'); const r = read(W, 'A'), sa = JSON.stringify(store(W).app);
    want(`R6 ${pn} the next day, after B's write`, !/"dinner":2/.test(JSON.stringify(r.APP)) && !/"dinner":2/.test(sa), `yesterday's held dinner appetite is back on the new day (A ${JSON.stringify(r.APP)}, np6 ${sa})`); }
  // R2w: a held goal stored by A's own later write that carries it (a mood tap) is no longer held: B's later goal is taken in
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); await radio(W, 'A', 'dial-mood', 'mood-');
    want(`R2w ${pn}`, store(W).p.goal === 'lose', `A's mood tap did not store the held goal (np6 ${store(W).p.goal})`);
    await radio(W, 'B', 'dial-goal', 'goal-', 'goal-build'); await plan(W, 'A'); const r = read(W, 'A');
    want(`R2w ${pn} B stored another goal`, r.P.goal === 'build' && !r.line, `A reads goal ${r.P.goal} (np6 ${store(W).p.goal}), line ${r.line}`); }
  // R7: while My food is open, a held goal does not replace the goal the sheet shows: A's goal tap fails, A opens My food and picks another goal, B writes,
  //     A taps Done (it lands): np6 holds the goal the sheet showed
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); await tap(W, 'A', 'myfood'); const g = W.tabs.A.$('goal-build');
    want(`R7 ${pn}`, !!g, 'My food draws no goal-build option'); if (!g) continue; g.click(); await W.settle();
    await radio(W, 'B', 'dial-mood', 'mood-'); await tap(W, 'A', 'sheet-done'); const r = read(W, 'A');
    want(`R7 ${pn} Done after B's write`, store(W).p.goal === 'build' && r.P.goal === 'build' && !r.line, `np6 ${store(W).p.goal}, A ${r.P.goal}, line ${r.line}: the held goal replaced the sheet's`); }
  // R8: a stored choice from before the 14 Nov options ("trek", read as "active") is not held by a failed goal tap. A opens (its load writes "active"); a tab
  //     on an older build then stores "trek" (the event withheld); A's goal tap fails, reading the store first; B taps a mode; A plans: A reads B's mode and
  //     does not write "active" over it
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
    { const s1 = store(W); s1.c = Object.assign({}, s1.c, { mode: 'trek' }); s1.s.r += 1; W.shared.ls.np6 = JSON.stringify(s1); }
    failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); want(`R8 ${pn}`, (store(W).c || {}).mode === 'trek', `the test needs "trek" stored at the failed tap (np6 ${(store(W).c || {}).mode})`);
    W.tabs.B = W.open('B'); await W.settle(); const bt = await radio(W, 'B', 'dial-mode', 'mode-'); await plan(W, 'A'); const r = read(W, 'A'), sm = (store(W).c || {}).mode;
    want(`R8 ${pn} B stored another mode`, bt && sm === bt.slice(5) && r.C.mode === sm, `B tapped ${bt}, np6 holds ${sm}, A reads ${r.C.mode} (a stored "trek" read as "active" was held)`); }
  // D1b: once a take-in finds the tapped goal stored (B stored the same goal), it is no longer held: B's later goal is taken in, with no line
  for (const pn of Object.keys(PROFS)) for (const deliver of [true, false]) { const D = `${pn} ${deliver ? 'deliver' : 'withhold'}`;
    const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W);
    await radio(W, 'B', 'dial-goal', 'goal-', 'goal-lose'); await plan(W, 'A'); const r0 = read(W, 'A');
    want(`D1b ${D} B stored the tapped goal`, store(W).p.goal === 'lose' && r0.P.goal === 'lose' && !r0.line, `np6 ${store(W).p.goal}, A ${r0.P.goal}, line ${r0.line}`);
    await radio(W, 'B', 'dial-goal', 'goal-', 'goal-build'); await plan(W, 'A'); const r1 = read(W, 'A');
    want(`D1b ${D} B then stored another goal`, store(W).p.goal === 'build' && r1.P.goal === 'build' && !r1.line, `np6 ${store(W).p.goal}, A ${r1.P.goal} (a hold the store had stored was kept), line ${r1.line}`); }
  // BG: no write the page makes by itself changes a held day field in np6
  const FIELDS = {
    goal: { a: (W) => radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'), b: (W) => radio(W, 'B', 'dial-goal', 'goal-', 'goal-build'), page: (r) => r.P.goal, st: (s) => s.p && s.p.goal },
    mood: { a: (W) => radio(W, 'A', 'dial-mood', 'mood-', 'mood-quick'), b: (W) => radio(W, 'B', 'dial-mood', 'mood-', 'mood-light'), page: (r) => r.C.mood, st: (s) => s.c && s.c.mood },
    appetite: { a: (W) => appetite(W, 'A', 2), b: (W) => appetite(W, 'B', 9), page: (r) => (r.APP || {}).lunch, st: (s) => ((s.app || {}).v || {}).lunch },
    share: { a: async (W) => { await tap(W, 'A', 'tab-build'); await tap(W, 'A', 'preset-steady'); await tap(W, 'A', 'make-ratio'); await tap(W, 'A', 'tab-plate'); },
      b: async (W) => { await tap(W, 'B', 'tab-build'); await tap(W, 'B', 'preset-balanced'); await tap(W, 'B', 'make-ratio'); await tap(W, 'B', 'tab-plate'); },
      page: (r) => JSON.stringify(r.C.ratio), st: (s) => JSON.stringify((s.c || {}).ratio) } };
  async function appetite(W, n, v) { await tap(W, n, 'dial-appetite'); const nd = W.tabs[n].$('appetite'); if (!nd) return null; nd.value = String(v); (nd.listeners.change || []).forEach(f => f.call(nd, { type: 'change', target: nd, preventDefault() {} })); await W.settle(); return v; }
  const BGW = {
    'the plates stored (A plans)': { run: (W) => plan(W, 'A') },
    // B's own swaps reply is taken off the stored plates (as when A reads them before it lands), so A asks for them: A's one write is the swaps reply
    'the swaps reply (B plans, A takes the plates in)': { pre: async (W) => { if (W.tabs.B.has('v-plate', 'remake')) await tap(W, 'B', 'remake'); else await plan(W, 'B');
        const s1 = store(W); Object.keys((s1.store || {}).res || {}).forEach(k => (s1.store.res[k].meals || []).forEach(m => { delete m.tuned; m.swaps = { protein: [], base: [] }; m.alchemy = {}; })); s1.s.r += 1; W.shared.ls.np6 = JSON.stringify(s1); },
      run: async (W) => { await tap(W, 'A', 'tab-rescue'); await tap(W, 'A', 'tab-plate'); W.tabs.A.run('window.__np6.t.tune()'); await W.settle(); }, only: (W) => W.writesA.every(x => x.kind === 'tune') },
    "the hold's plate drop (a typed insulin dish in Rescue)": { prof: 'plain', run: async (W) => { await tap(W, 'A', 'tab-rescue'); W.tabs.A.type('rin', 'main insulin leti hoon, dal makhani'); W.tabs.A.submit('rin'); await W.settle(); await tap(W, 'A', 'tab-plate'); } } };
  for (const fn of Object.keys(FIELDS)) for (const wn of Object.keys(BGW)) for (const pn of Object.keys(PROFS)) for (const deliver of [true, false]) {
    const F = FIELDS[fn], X = BGW[wn]; if (X.prof && X.prof !== pn) continue; const tag = `BG ${fn} | ${wn} | ${pn} ${deliver ? 'deliver' : 'withhold'}`;
    const W = world(pn); W.deliver = deliver; W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle();
    W.writesA = []; let watch = false; const em = W.shared.emit.bind(W.shared);
    W.shared.emit = (from, k, o, n) => { if (k === 'np6' && watch && from === W.tabs.A) { const was = F.st(JSON.parse(o || '{}')), now = F.st(JSON.parse(n));
        W.writesA.push({ was, now, kind: (W.tabs.A.sent.slice(-1)[0] || {}).kind }); } return em(from, k, o, n); };
    failNp6(W); await F.a(W); ok(W); const tA = F.page(read(W, 'A')), s0 = F.st(store(W));
    want(tag, tA != null && JSON.stringify(tA) !== JSON.stringify(s0), `A's failed tap holds nothing np6 lacks (A ${tA}, np6 ${s0}): the test needs it to`);
    await F.b(W); if (X.pre) await X.pre(W); const tB = F.page(read(W, 'B'));
    want(tag, JSON.stringify(F.st(store(W))) === JSON.stringify(tB) && JSON.stringify(tB) !== JSON.stringify(tA), `B's tap did not store another ${fn} (B ${tB}, np6 ${F.st(store(W))}, A tapped ${tA}): the test needs it to`);
    watch = true; await X.run(W); watch = false;
    want(tag, W.writesA.length > 0, 'no write of A\'s landed after B\'s choice: the cell tests nothing');
    if (X.only) want(tag, X.only(W), `A wrote ${W.writesA.map(x => x.kind).join(',')} where only the swaps reply was meant`);
    W.writesA.forEach((x, i) => want(tag, JSON.stringify(x.was) === JSON.stringify(x.now), `A's write ${i + 1} of ${W.writesA.length} (after a ${x.kind} request), made with no tap in A, changed the ${fn} in np6 from ${x.was} to ${x.now} (A's held ${tA})`));
    await tap(W, 'B', 'tab-rescue'); await tap(W, 'B', 'tab-plate'); await tap(W, 'A', 'tab-rescue'); await tap(W, 'A', 'tab-plate');
    const rA = read(W, 'A'), rB = read(W, 'B'), sE = F.st(store(W));
    want(tag + ' at the end', JSON.stringify(sE) === JSON.stringify(tB) && JSON.stringify(F.page(rB)) === JSON.stringify(tB), `B tapped ${tB}; np6 holds ${sE}, B shows ${F.page(rB)}`);
    if (fn === 'share') want(tag + ' at the end', !rB.line, 'B shows the not-saved line');
    want(tag + ' at the end', JSON.stringify(F.page(rA)) === JSON.stringify(tA) && rA.line, `A tapped ${tA} (np6 never stored it from A): A shows ${F.page(rA)}, line ${rA.line}`); }
  // R4t: a tap write that passes the stored goal through leaves the goal held
  for (const pn of Object.keys(PROFS)) for (const [wn, run] of [['Next plate (after a plan)', async (W) => { await plan(W, 'A'); return tap(W, 'A', 'next'); }], ['a Builder share', async (W) => { await tap(W, 'A', 'tab-build'); await tap(W, 'A', 'make-ratio'); await tap(W, 'A', 'tab-plate'); return true; }]]) {
    const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A'); W.tabs.B = W.open('B'); await W.settle(); const tag = `R4t ${pn} ${wn}`;
    failNp6(W); await radio(W, 'A', 'dial-goal', 'goal-', 'goal-lose'); ok(W); const r0 = store(W).s.r; const did = await run(W);
    want(tag, did && store(W).s.r > r0, `A's ${wn} tap did not land a write (drawn ${did}): the test needs it to`); heldGoal(`${tag} after A's own write`, W, 'A', 'lose');
    await radio(W, 'B', 'dial-mood', 'mood-'); await plan(W, 'A'); heldGoal(`${tag} after B's write and A's plan`, W, 'A', 'lose'); const s = lastSent(W, 'A', 'meals');
    want(tag, s && s.body.profile.goal === 'lose', `A's plan sends goal ${s && s.body.profile.goal}, not the tapped "lose"`); }
  // M10 (m10): a stored focus not on the list
  for (const pn of Object.keys(PROFS)) { const W = world(pn); W.tabs.A = W.open('A'); await W.settle(); await plan(W, 'A');
    { const s1 = store(W); s1.p = Object.assign({}, s1.p, { focus: 'zinc' }); s1.s.r += 1; W.shared.ls.np6 = JSON.stringify(s1); }
    failNp6(W); const ma = await radio(W, 'A', 'dial-mood', 'mood-'); ok(W); want(`M10 ${pn}`, !!ma && store(W).p.focus === 'zinc', `the test needs "zinc" stored at A's failed mood tap (np6 ${store(W).p.focus}, tap ${ma})`);
    W.tabs.B = W.open('B'); await W.settle(); const bf = await radio(W, 'B', 'dial-focus', 'focus-'); await plan(W, 'A'); const r = read(W, 'A'), sf = store(W).p.focus;
    want(`M10 ${pn} B stored another focus`, !!bf && sf === bf.slice(6) && r.P.focus === sf, `B tapped ${bf}, np6 holds ${sf}, A reads ${r.P.focus} (a stored focus off the list was held)`); }
  bad.forEach(x => console.log(x));
  console.log(`held: ${cells} checks, ${bad.length} counter-examples; ${Math.round((Date.now() - t0) / 1000)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('held: ' + e.stack); process.exit(1); });
