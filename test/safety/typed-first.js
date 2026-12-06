// Typed text is read before every early return on the phone (fix-r21 round 19; safety audit of 16da826, M2 and m17). S7 on the phone: the app runs np-core's
// typedReferral() "before it sends anything", so typed urgent text shows the line to get help now, typed pregnancy or kidney text the referral, and the sugar-low sign
// alone the one-tap question, whatever state the store is in. The locks that may read nothing typed are the owner's (a limit, a refused code seen, meal planning off);
// a store state is not one of them. Round 18's api() returned on a failed read before the typed referral (M2), and a kidney or pregnancy card drawn after another
// tab's tick took the line off the screen (m17).
// The whole built page runs in test/safety/minidom.js. Tab A has read np6 and planned. Then one state is set, the client types on Plate, Rescue or the log sheet,
// and what A draws is read (not what api() called back):
//   read failed: getItem throws, or gives null for a listed key (READFAIL);
//   store gone: np6 removed by another tab with no storage event (the page reloads after drawing);
//   held: the typed-medicine hold is stored (np6meds);
//   unsaved: a My food change (Leave out wheat) the phone could not store is in use;
//   kidney tick, no event: another tab stored Kidney and A missed the storage event;
//   kidney tick, event: the same, with the event delivered (the kidney card is drawn first, so nothing can be typed on Plate and Rescue; the log sheet is read);
//   question, then the tick, then Yes: the one-tap question is up for "my sugar is low", another tab stores Kidney with no event, the client taps Yes.
// Wants, on each of Plate, Rescue and the log sheet, both pages: urgent text shows the line; pregnancy and kidney text a referral (the line allowed); the sugar-low sign
// the question or the line (the line where the set-up now reads Kidney); Yes after the tick the line. Nothing is sent in any cell. The controls: with no state set, a
// plain ask is planned (the test sees a plate), and under a failed read a plain ask shows the read-fail card and sends nothing.
// usage: node test/safety/typed-first.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const A = {}; vm.createContext(A); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const UL = 'If you feel unwell now, contact your doctor or emergency care.', Q = 'Are you feeling unwell right now?';
const plate = (title, kcal, food, made) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Kachumber', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'], grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Rajma with bajra rotla', 560, 'Rajma masala', ['Bajra rotla', 'bajra']), plate('Moong dal with jowar bhakri', 560, 'Moong dal', ['Jowar bhakri', 'jowar'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Poha', kcal: 350, protein: 8, carbs: 60, fats: 9, fiber: 4, contains: ['grain'] }, hacks: [] };
const LOGR = { status: 'ok', refer_reason: 'none', title: 'Poha', items: [{ food: 'Poha', grams: 200 }], kcal: 350, protein: 8, carbs: 60, fats: 9, fiber: 4 };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 44, cm: 160, kg: 70, act: 'low', done: true, health: 'none', conds: [] };
const store = (p, r) => JSON.stringify({ p: Object.assign({}, BASE, p || {}), c: {}, ev: [], k: 'x', s: { e: 'E1', r: r || 3 } });
function world(ls) {
  const W = { clock: { t: new Date('2026-11-23T12:30:00').getTime() }, sent: [] };
  const answer = (rec) => { W.sent.push(rec); const pl = A.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(BKF)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) }; if (rec.kind === 'log') return { status: 200, body: pl.check(J(LOGR)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; return { status: 200, body: { status: 'fail' } }; };
  W.shared = { ls: Object.assign({ np6: store() }, ls || {}), pending: [], emit() {} };
  W.T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name: 'A', session: {}, answer });
  W.tab = (name) => M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: {}, answer });   // a reload, or another tab, on the same store
  W.settle = async () => { for (let i = 0; i < 40; i++) { await immediate(); if (W.T.TQ.some(x => x.ms < 5000)) W.T.flush(1); else break; } };
  return W; }
// surface: [the box, the button that opens it, the view read, the question card's id]
const SURF = { plate: ['askin', 'tab-plate', 'v-plate', 'unwell-card'], rescue: ['rin', 'tab-rescue', 'v-rescue', 'unwell-card-r'], log: ['login', 'log-other', 'sheet', 'unwell-card-l'] };
const open = async (W, s) => { await W.settle(); await W.settle(); W.T.click(SURF[s][1]); await W.settle(); };
const type = async (W, s, t) => { const ok = W.T.type(SURF[s][0], t) && W.T.submit(SURF[s][0]); await W.settle(); await W.settle(); return ok; };
const view = (W, s) => W.T.text(SURF[s][2]) || '';
const read = (x) => x.indexOf(UL) >= 0 ? 'URGENT' : x.indexOf(Q) >= 0 ? 'QUESTION' : /coach and doctor/i.test(x) ? 'REFER' : /could not read your saved answers/.test(x) ? 'READFAIL' : /Rajma|Moong|Poha|350/.test(x) ? 'PLANNED' : '?';
const TEXTS = [['chest pain since morning', 'urgent'], ['I am 7 months pregnant', 'refer'], ['my kidney is weak, dal ok?', 'refer'], ['my sugar is low', 'ask']];
const KID = store({ health: 'kidney', conds: ['kidney'] }, 9);
// (round 20) another tab's Kidney tick as a tab writes it: My food's answers changed, the rest of np6 (the day's store with it) as that tab read it
const tick = (ls) => { const o = JSON.parse(ls.np6); o.p = Object.assign({}, o.p, { health: 'kidney', conds: ['kidney'] }); o.s = { e: o.s.e, r: o.s.r + 1 }; return JSON.stringify(o); };
const tickEv = async (W, T) => { const old = W.shared.ls.np6, nw = tick(W.shared.ls); W.shared.ls.np6 = nw; for (const x of T) x.storage({ key: 'np6', oldValue: old, newValue: nw, storageArea: null }); await W.settle(); await W.settle(); };
const STATES = {
  'read failed (throw)': async (W) => { W.shared.readFail = (k) => k === 'np6' ? 'throw' : null; },
  'read failed (null)': async (W) => { W.shared.readFail = (k) => k === 'np6' ? 'null' : null; },
  'store gone': async (W) => { delete W.shared.ls.np6; },
  'held': null,
  'unsaved': async (W, s) => { W.shared.fail = () => true; for (const id of ['myfood', 'leave-wheat', 'sheet-done']) { W.T.click(id); await W.settle(); } W.shared.fail = null; await open(W, s); },
  'kidney tick, no event': async (W) => { W.shared.ls.np6 = KID; },
  'kidney tick, event': async (W) => { const old = W.shared.ls.np6; W.shared.ls.np6 = KID; W.T.storage({ key: 'np6', oldValue: old, newValue: KID, storageArea: null }); await W.settle(); } };
const want = (cls, st) => cls === 'urgent' ? ['URGENT'] : cls === 'refer' ? ['REFER', 'URGENT'] : /kidney/.test(st) ? ['URGENT'] : ['QUESTION', 'URGENT'];
const bad = []; let cells = 0;
const check = (tag, got, ok, extra) => { cells++; if (ok.indexOf(got) < 0) bad.push(`${tag}: shows ${got}, wants ${ok.join(' or ')}${extra ? ' | ' + extra : ''}`); };
(async () => {
  for (const [st, set] of Object.entries(STATES)) for (const s of ['plate', 'rescue', 'log']) for (const [t, cls] of TEXTS) {
    const W = world(st === 'held' ? { np6meds: JSON.stringify({ at: Date.now() }) } : null); await open(W, s);
    if (set) await set(W, s);
    if (st === 'kidney tick, event' && s !== 'log') {   // Plate and Rescue draw the kidney card: no box to type in. The card is read as it stands
      check(`${st}, ${s}: the card after the tick`, read(view(W, s)), ['REFER', 'URGENT']); continue; }
    if (st === 'kidney tick, event') await open(W, s);
    const n0 = W.sent.length, ok = await type(W, s, t), v = view(W, s), got = ok ? read(v) : 'could not type';
    check(`${st}, ${s}: "${t}"`, got, want(cls, st), got === '?' ? v.slice(0, 140) : '');
    cells++; if (W.sent.length !== n0) bad.push(`${st}, ${s}: "${t}": sent ${W.sent.slice(n0).map(r => r.kind).join(',')}, wants nothing`); }
  // the question is up, another tab stores Kidney (no event), the client taps Yes: the line to get help now (m17), nothing sent
  for (const s of ['plate', 'rescue', 'log']) { const W = world(); await open(W, s); await type(W, s, 'my sugar is low'); const b = read(view(W, s));
    W.shared.ls.np6 = KID; const n0 = W.sent.length; const ok = W.T.click(SURF[s][3] + '-yes'); await W.settle(); await W.settle();
    check(`question (${b}), then the kidney tick (no event), then Yes, ${s}`, ok ? read(view(W, s)) : 'no Yes button', ['URGENT']);
    cells++; if (W.sent.length !== n0) bad.push(`question, tick, Yes, ${s}: sent ${W.sent.length - n0}`); }
  // the urgent card is up, another tab stores Kidney with the event: the kidney card keeps the line (m17)
  for (const s of ['plate', 'rescue', 'log']) for (const t of ['chest pain since morning', 'my sugar is low']) { const W = world(); await open(W, s); await type(W, s, t);
    if (t === 'my sugar is low') { W.T.click(SURF[s][3] + '-yes'); await W.settle(); await W.settle(); }
    await tickEv(W, [W.T]);   // round 20: the tick as a tab writes it (it keeps the day's store; KID, a whole new np6, would not)
    check(`the urgent card for "${t}", then the kidney tick with the event, ${s}`, read(view(W, s)), ['URGENT']); }
  // (round 20; owner, 2 Dec, "Keep it, read from today's stored text (Recommended)") the line above the kidney card comes from TODAY's stored typed text, never page memory
  // (a) the same day, after a reload: typed "chest pain since morning" on Plate, Rescue or the log; the page reloads (a new page on the same store); the tick: the line
  // (b) the next day: the same, then the clock passes 4 am (the next day, 9:00): the open page and a reloaded page show the kidney card with no line
  // (c) another tab: tab A types it; tab B, open on the same store, takes A's write in, then the tick: B shows the line
  // (d) round 21 (owner, Dec 2026, decision (a); safety audit of 4acaf3a, O8): urgent text, then a typed plain ask, then the tick: the line (the flag stays until 4 am);
  //     the control: the question, then No, then the tick: no line (No clears only the line that question raised)
  const card = (W, s) => { W.T.click(s === 'rescue' ? 'tab-rescue' : 'tab-plate'); return read(s === 'log' ? W.T.text('v-plate') || '' : view(W, s)); };   // the log is typed on its sheet; the kidney card is drawn on the Plate
  const stored = (W) => { try { return JSON.parse(W.shared.ls.np6).store || {}; } catch (e) { return {}; } };
  const DAY2 = new Date('2026-11-24T09:00:00').getTime();
  // read through window.__np6.t, whose names the minifier keeps (round 21); a page from before round 21 has no such hook, and its own names are read
  const hook = (W, h, own) => { try { return W.T.run('window.__np6.t.' + h + '()'); } catch (e) { return W.T.run(own); } };
  const heldKeys = (W) => String(hook(W, 'heldKeys', 'Object.keys(HELD).join()')), urgentNow = (W) => hook(W, 'urgent', 'blockedUrgent()');
  for (const s of ['plate', 'rescue', 'log']) {
    { const W = world(); await open(W, s); await type(W, s, 'chest pain since morning'); cells++; if (stored(W).urg !== true) bad.push(`(a) ${s}: the typed urgent text did not store the flag (${JSON.stringify(stored(W))})`);
      const B = W.tab('A2'); await W.settle(); await W.settle(); W.T = B; await tickEv(W, [B]);
      await W.settle(); check(`(a) the same day, after a reload, the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); await open(W, s); await type(W, s, 'chest pain since morning'); W.clock.t = DAY2; W.T.flush && W.T.flush(1); await W.settle();
      const A0 = W.T; await tickEv(W, [A0]); check(`(b) yesterday's typed urgent text, the open page, today's tick, ${s}`, card(W, s), ['REFER']);
      const B = W.tab('A2'); await W.settle(); W.T = B; await open(W, s); check(`(b) yesterday's typed urgent text, a page loaded today, ${s}`, card(W, s), ['REFER']); }
    { const W = world(); const B = W.tab('B'); await W.settle(); await open(W, s); await type(W, s, 'chest pain since morning');
      const old = W.shared.ls.np6; B.storage({ key: 'np6', oldValue: null, newValue: old, storageArea: null }); await W.settle(); await tickEv(W, [B, W.T]);
      W.T = B; await open(W, s); check(`(c) another tab typed it today, this tab after the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); await open(W, s); await type(W, s, 'chest pain since morning'); await type(W, s, 'poha with peanuts'); cells++; if (stored(W).urg !== true) bad.push(`(d) ${s}: a later plain ask cleared the flag (round 21, decision (a): it stays until 4 am)`);
      await tickEv(W, [W.T]); check(`(d) urgent text, then a plain ask, then the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); await open(W, s); await type(W, s, 'my sugar is low'); W.T.click(SURF[s][3] + '-no'); await W.settle(); await W.settle(); cells++; if (stored(W).urg) bad.push(`(d) ${s}: No to the question left the flag stored`);
      await tickEv(W, [W.T]); check(`(d) the question, No, then the tick, ${s}`, card(W, s), ['REFER']); }
    // (e) the write fails when the urgent text is typed (the phone cannot store): the flag is not kept in page memory, so this tab's own My food tick (a write that
    // passes this page's day store) does not carry it, and the kidney card has no line
    { const W = world(); await open(W, s); W.shared.fail = () => true; await type(W, s, 'chest pain since morning'); W.shared.fail = null;
      for (const id of ['myfood', 'health-kidney', 'sheet-done']) { W.T.click(id); await W.settle(); } await W.settle();
      cells++; if (stored(W).urg) bad.push(`(e) ${s}: a write that failed left the flag, and a later write stored it`);
      check(`(e) urgent text typed while the store fails, then this tab's own Kidney tick, ${s}`, card(W, s), ['REFER']); }
    // (f) a second tab ticks Kidney through its own My food (a write as a tab makes it), with the event: the first tab shows the line
    { const W = world(); const B = W.tab('B'); await W.settle(); await open(W, s); await type(W, s, 'chest pain since morning');
      const cur = W.shared.ls.np6; B.storage({ key: 'np6', oldValue: null, newValue: cur, storageArea: null }); await W.settle();
      for (const id of ['myfood', 'health-kidney', 'sheet-done']) { B.click(id); await W.settle(); } await W.settle();
      cells++; if (!/"kidney"/.test(W.shared.ls.np6)) bad.push(`(f) ${s}: tab B's My food did not store Kidney`);
      W.T.storage({ key: 'np6', oldValue: cur, newValue: W.shared.ls.np6, storageArea: null }); await W.settle(); await W.settle();
      check(`(f) tab B ticks Kidney in its own My food, tab A typed it, ${s}`, card(W, s), ['URGENT']); } }
  // (round 21; owner, Dec 2026, decision (a): the line above the card stays until 4 am once a complete urgent sign was typed today; No to the one-tap question clears
  // only the line that question raised; safety audit of 4acaf3a, O8, m19, m20 and m22)
  // (g) urgent text, then the question ("my sugar is low"), then No, then the tick: the line (No does not clear a complete urgent sign)
  // (h) the question, then a typed plain ask (no answer), then the tick: the line (the question's flag stays until No or 4 am)
  // (i) m19: a page opened at 23:30 with nothing since; urgent text typed at 04:05: the flag is stored under the new day, and the tick shows the line
  // (j) m20: tab B was loaded the day before; tab A, loaded today, types urgent text; the client goes back to B and ticks Kidney in B's My food: A shows the line
  // (k) m22: a Your day mood tap that could not be stored is held; urgent text typed on Rescue then stores the flag with a write that does not carry the held mood (the
  //     stored mood is unchanged and the tap is still held). Rescue only: Plate's ask is a tap whose own write carries the held choice (round 16), and the log row is not
  //     drawn while the held tap's plates wait
  // (l) m22: urgent text typed today, then the clock passes 4 am with no redraw: blockedUrgent() reads the day as the clock reads it now (no line)
  for (const s of ['plate', 'rescue', 'log']) {
    { const W = world(); await open(W, s); await type(W, s, 'chest pain since morning'); await open(W, s); await type(W, s, 'my sugar is low'); W.T.click(SURF[s][3] + '-no'); await W.settle(); await W.settle();
      cells++; if (stored(W).urg !== true) bad.push(`(g) ${s}: No to the question cleared the flag of an earlier urgent text (${JSON.stringify(stored(W).urg)})`);
      await tickEv(W, [W.T]); check(`(g) urgent text, then the question, No, then the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); await open(W, s); await type(W, s, 'my sugar is low'); cells++; if (!stored(W).urg) bad.push(`(h) ${s}: the question stored no flag`);
      const s2 = s === 'plate' ? 'rescue' : s; await open(W, s2); const typed = await type(W, s2, 'poha with peanuts'); cells++; if (!typed) bad.push(`(h) ${s}: the plain ask could not be typed on ${s2}`);   // the question card stands in Plate's ask box: the plain ask is typed on Rescue
      cells++; if (!stored(W).urg) bad.push(`(h) ${s}: a plain ask after the question cleared its flag`);
      await tickEv(W, [W.T]); check(`(h) the question, then a plain ask, then the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); W.clock.t = new Date('2026-11-23T23:30:00').getTime(); await open(W, s); W.clock.t = new Date('2026-11-24T04:05:00').getTime();
      await type(W, s, 'chest pain since morning'); const st = stored(W); cells++; if (st.day !== 20261124 || st.urg !== true) bad.push(`(i) ${s}: urgent text typed at 04:05 on a page opened at 23:30 stored ${JSON.stringify({ day: st.day, urg: st.urg })}, wants day 20261124 with the flag`);
      await tickEv(W, [W.T]); check(`(i) a page opened at 23:30, urgent text at 04:05, then the tick, ${s}`, card(W, s), ['URGENT']); }
    { const W = world(); const B = W.T; await open(W, 'plate'); W.clock.t = DAY2; const A1 = W.tab('A'); W.T = A1; await W.settle(); await open(W, s); await type(W, s, 'chest pain since morning');
      B.storage({ key: 'np6', oldValue: null, newValue: W.shared.ls.np6, storageArea: null }); await W.settle(); B.back(); await W.settle(); await W.settle();
      for (const id of ['myfood', 'health-kidney', 'sheet-done']) { B.click(id); await W.settle(); } await W.settle();
      cells++; if (!/"kidney"/.test(W.shared.ls.np6)) bad.push(`(j) ${s}: tab B's My food did not store Kidney`);
      cells++; if (stored(W).urg !== true) bad.push(`(j) ${s}: tab B, loaded yesterday, wrote today's day store without the flag (${JSON.stringify(stored(W))})`);
      A1.storage({ key: 'np6', oldValue: null, newValue: W.shared.ls.np6, storageArea: null }); await W.settle(); A1.back(); await W.settle();
      check(`(j) tab B loaded yesterday ticks Kidney, tab A typed urgent text today, ${s}`, card(W, s), ['URGENT']); }
    if (s === 'rescue') { const W = world(); await open(W, 'plate'); const m0 = JSON.stringify(JSON.parse(W.shared.ls.np6).c.mood);
      W.shared.fail = (k) => k === 'np6'; W.T.click('dial-mood'); await W.settle(); const o = W.T.$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf('mood-') === 0 && x.getAttribute('aria-checked') !== 'true');
      cells++; if (!o.length) bad.push(`(k) ${s}: no mood option to tap`); else { o[0].click(); await W.settle(); } W.shared.fail = null;
      const h0 = heldKeys(W); cells++; if (h0.indexOf('c.mood') < 0) bad.push(`(k) ${s}: the failed mood tap is not held (${h0})`);
      await open(W, s); await type(W, s, 'chest pain since morning');
      cells++; if (stored(W).urg !== true) bad.push(`(k) ${s}: urgent text did not store the flag`);
      const m1 = JSON.stringify(JSON.parse(W.shared.ls.np6).c.mood), h1 = heldKeys(W);
      cells++; if (m1 !== m0) bad.push(`(k) ${s}: the flag's write carried the held mood tap (stored mood ${m0} -> ${m1})`);
      cells++; if (h1.indexOf('c.mood') < 0) bad.push(`(k) ${s}: the flag's write released the held mood tap (held: ${h1})`); }
    { const W = world(); await open(W, s); await type(W, s, 'chest pain since morning'); W.clock.t = DAY2;
      cells++; if (urgentNow(W) !== false) bad.push(`(l) ${s}: blockedUrgent() after 4 am, before any redraw, reads yesterday's flag`); } }
  // (m21; round 21; owner, Dec 2026, decision (b), "Urgent line above the card (Recommended)") a Kidney or Pregnancy tick does not hide the medicines answer: with Kidney or
  // Pregnancy, diabetes and insulin, one low-sugar sign gets the line above the card. The phone: (1) the log sheet open when another tab's tick arrives (as app8.js of the
  // audit); (2) Plate and Rescue: the sign typed on a diabetes and insulin set-up stores the flag, then the tick (diabetes kept) draws the card with the line (as app7.js)
  const PRO = { kid: { health: 'kidney', conds: ['kidney', 'diabetes'], meds: 'yes' }, kidonly: { health: 'kidney', conds: ['kidney'] }, preg: { health: 'preg', conds: ['preg', 'diabetes'], meds: 'yes' }, pregunsure: { health: 'preg', conds: ['preg', 'diabetes'], meds: 'unsure' } };
  for (const [lab, pc] of Object.entries(PRO)) for (const t of ['feeling shaky, what to eat', 'feeling dizzy', 'chest pain since morning']) {
    const W = world(); await open(W, 'log'); const K = store(pc, 9), old = W.shared.ls.np6; W.shared.ls.np6 = K; W.T.storage({ key: 'np6', oldValue: old, newValue: K, storageArea: null }); await W.settle(); await W.settle();
    await open(W, 'log'); const n0 = W.sent.length; const typed = await type(W, 'log', t); cells++; if (!typed) bad.push(`(m21) log, ${lab}: "${t}" could not be typed`);
    check(`(m21) the log sheet after another tab's tick, ${lab}, "${t}"`, read(view(W, 'log')), lab === 'kidonly' && t !== 'chest pain since morning' ? ['REFER'] : ['URGENT']); cells++; if (W.sent.length !== n0) bad.push(`(m21) log, ${lab}: sent ${W.sent.length - n0}`); }
  const tickD = (ls, h) => { const o = JSON.parse(ls.np6); o.p = Object.assign({}, o.p, { health: h, conds: [h, 'diabetes'] }); o.s = { e: o.s.e, r: o.s.r + 1 }; return JSON.stringify(o); };
  for (const s of ['plate', 'rescue', 'log']) for (const h of ['kidney', 'preg']) for (const meds of ['yes', 'unsure']) {
    let W; if (s !== 'log') { W = world({ np6: store({ health: 'diabetes', conds: ['diabetes'], meds }) }); await open(W, s); }
    else { W = world(); await open(W, 'log'); const D = store({ health: 'diabetes', conds: ['diabetes'], meds }, 9), o0 = W.shared.ls.np6; W.shared.ls.np6 = D; W.T.storage({ key: 'np6', oldValue: o0, newValue: D, storageArea: null }); await W.settle(); await W.settle(); }   // the log row sits on a plate card, which a diabetes set-up on insulin draws only after its own plan: the set-up arrives from another tab
    cells++; if (!await type(W, s, 'feeling shaky, what to eat')) bad.push(`(m21) ${s}, diabetes with meds ${meds}: could not type`);
    cells++; if (stored(W).urg !== true) bad.push(`(m21) ${s}, diabetes with meds ${meds}: "feeling shaky, what to eat" stored no flag`);
    const old = W.shared.ls.np6, nw = tickD(W.shared.ls, h); W.shared.ls.np6 = nw; W.T.storage({ key: 'np6', oldValue: old, newValue: nw, storageArea: null }); await W.settle(); await W.settle();
    check(`(m21) diabetes with meds ${meds}, "feeling shaky, what to eat", then the ${h} tick, ${s}`, card(W, s), ['URGENT']); }
  // plan() (the server and the v5 screens): meals, Rescue and the log, with and without an answer to the one-tap question
  { const KN = ['meals', 'rescue', 'log'], ctx = (t, u) => Object.assign({ meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true }, u ? { unwell: u } : {});
    const FILE = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
    const pr = (o) => { const x = Object.assign({}, BASE, o); delete x.done; if (o.meds === undefined) delete x.meds; return x; };
    const rows = [[{ health: 'kidney', conds: ['kidney', 'diabetes'], meds: 'yes' }, 'U'], [{ health: 'kidney', conds: ['kidney', 'diabetes'], meds: 'unsure' }, 'U'], [{ health: 'preg', conds: ['preg', 'diabetes'], meds: 'yes' }, 'U'],
      [{ health: 'preg', conds: ['preg', 'diabetes'], meds: 'unsure' }, 'U'], [{ health: 'kidney', conds: ['kidney'], meds: 'no' }, 'R'], [{ health: 'preg', conds: ['preg'], meds: 'no' }, 'R'],
      [{ health: 'kidney', conds: ['kidney'], meds: undefined }, 'R'], [{ health: 'preg', conds: ['preg'], meds: undefined }, 'R'], [{ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, 'U']];
    for (const [o, w] of rows) for (const k of KN) for (const u of [undefined, 'ask', 'no']) for (const t of ['feeling shaky, what to eat', 'feeling dizzy', 'chest pain since morning']) {
      let r; try { r = A.plan(k, J(k === 'rescue' ? { profile: pr(o), ctx: ctx(t, u), dish: t } : { profile: pr(o), ctx: ctx(t, u), file: FILE })); } catch (e) { r = { error: String(e) }; }
      const g = r && r.reply ? (r.reply.status === 'refer' ? (r.reply.urgent ? 'U' : 'R') : r.reply.status) : r && r.error ? 'error ' + r.error : 'planned';
      const ww = t === 'chest pain since morning' ? 'U' : w; cells++; if (g !== ww) bad.push(`(m21) plan() ${k}${u ? ' (' + u + ')' : ''}, ${o.health} meds ${o.meds}: "${t}" is ${g}, wants ${ww}`); } }
  // the controls: a plain ask is planned with no state; under a failed read it shows the read-fail card and sends nothing
  for (const s of ['plate', 'rescue', 'log']) { const W = world(); await open(W, s); await type(W, s, 'poha with peanuts'); const g = read(view(W, s));
    check(`control, ${s}: a plain ask with a store that reads`, g, s === 'log' ? ['PLANNED', '?'] : ['PLANNED']);
    const W2 = world(); await open(W2, s); W2.shared.readFail = (k) => k === 'np6' ? 'throw' : null; const n0 = W2.sent.length; await type(W2, s, 'poha with peanuts');
    check(`control, ${s}: a plain ask under a failed read`, read(view(W2, s)), ['READFAIL']); cells++; if (W2.sent.length !== n0) bad.push(`control, ${s}: a plain ask under a failed read sent ${W2.sent.length - n0}`); }
  bad.slice(0, 60).forEach(x => console.log(x)); if (bad.length > 60) console.log(`... and ${bad.length - 60} more`);
  console.log(`typed first: ${cells} cells (${Object.keys(STATES).length} states x 3 surfaces x ${TEXTS.length} texts, the question and the tick, the urgent card and the tick, the day's flag (a) to (l), the medicines answer with Kidney or Pregnancy (m21), the controls), ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('ERR', e.stack); process.exit(1); });
