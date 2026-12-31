// The failed-write differential sweep (fix-r21 round 12; safety audit of 66704b7, B1: the round 11 writer inventory cleared logEv() by assertion, and it was wrong).
// Adapted from the auditor's audit28/w1.js. Two tabs of the whole built page on one store (test/safety/minidom.js: the page's own scripts, nothing replaced).
// For each writer X that tab A can tap (every writer of the inventory in handoff-next-plate.md that a tap reaches), at each profile that matters (diabetes with
// medicines yes, kidney, Leave out dairy, high BP, plain), and each write in tab B (a Your day tap, a plan, a My food change), with B's storage event delivered and
// withheld, two arms run from the same start, clock and random seed:
//   fail:    every np6 write that X makes fails (QuotaExceededError); storage works again; B writes; A is read;
//   control: X is stored; B makes the same write; A is read.
// What A shows and sends is read in both arms and compared: the referral, the hold card, the skipped-meal warning (card and spoken line), the food file's meals today,
// the next offer and the snack (the page's own snack hook, 40 kcal left), the plate text (the target line with it), and every /api payload A sends; then at 13:10
// A logs lunch ("I'll have this" on a 1,000 kcal plate) and the lunch card's snack line, offer and payloads are read again.
// Every difference must be in ALLOW below with the reason it is outside S1 to S7 (or names the owner decision it follows); an unlisted difference, or an ALLOW entry
// that no cell shows, fails the sweep. The not-saved line itself and the toast are not compared: they are the approved sentence.
// Found by this sweep in round 12 and fixed (its own commit): a "Skipped it" whose write failed put the not-saved sentence in the spoken line in place of the
// skipped-meal warning (S6). The B1 shape of the safety audit of 66704b7 is the "Skipped it" row: on that page it shows as a lost skip, warning and snack.
// usage: node test/safety/fail-diff.js [hosted/v6/index.html]   (exit 1 on an unlisted difference or an unused ALLOW entry; FD_QUICK=1 for the delivered event only, where an unused entry is not counted;
//        FD_ALL=1 prints every counter-example, FD_NOALLOW=1 lists every difference; FD_X, FD_B and FD_P narrow the run to matching writers, B writes and profiles)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const CORE = {}; vm.createContext(CORE); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], CORE);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const BLOCK = 'Plan your meals with your coach and doctor', WARN = /a skipped meal can drop your sugar/, SAVEFAIL = 'Not saved. This phone could not store that change.';

const plate = (title, kcal, food, made) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Cucumber salad', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'], grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Moong dal chilla with mint chutney', 520, 'Moong dal chilla', ['Bajra rotla', 'bajra']), plate('Besan chilla with tomato chutney', 500, 'Besan chilla', ['Jowar roti', 'jowar'])] };
const LUNCH = { status: 'ok', refer_reason: 'none', meals: [plate('Rajma chawal with kachumber', 1000, 'Rajma masala', ['Steamed rice', 'rice'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Chole bhature', kcal: 650, protein: 18, carbs: 80, fats: 28, fiber: 9, contains: ['wheat'] }, hacks: [{ kind: 'portion', text: 'Have one bhatura, not two', deltaKcal: -250, deltaProtein: -4, deltaCarbs: -30, deltaFats: -12, deltaFiber: -1 }] };
const LOGR = { status: 'ok', refer_reason: 'none', items: [{ food: 'Poha', grams: 200 }], kcal: 420, protein: 9, carbs: 70, fats: 12, fiber: 4, assumed: '' };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const PROFS = { 'diabetes, medicines yes': { health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, kidney: { health: 'kidney', conds: ['kidney'] }, 'Leave out dairy': { health: 'none', conds: [], leave: ['dairy'] },
  'high BP': { health: 'bp', conds: ['bp'] }, plain: { health: 'none', conds: [] } };

function world(o) {
  const W = { deliver: o.deliver, clock: { t: new Date('2026-11-23T09:00:00').getTime() }, mode: { meals: BKF } };
  const answer = (rec) => { const pl = CORE.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(W.mode.meals)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; if (rec.kind === 'log') return { status: 200, body: pl.check(J(LOGR)) };
    return { status: 200, body: { status: 'fail' } }; };
  W.shared = { ls: { np6: JSON.stringify({ p: Object.assign({}, BASE, o.profile), c: {}, ev: o.ev || [], k: 'x' }) }, pending: [], emit(from, key, oldValue, newValue) { if (W.deliver) W.shared.pending.push({ from, key, oldValue, newValue }); } };
  W.open = (name) => { const T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name, session: {}, answer });
    const sd = 7 + name.charCodeAt(0); T.run('(function(){var r=' + sd + ';Math.random=function(){r=(r*16807)%2147483647;return r/2147483647;};})()'); return T; };
  W.tabs = {}; W.reloads = 0;
  W.settle = async () => { for (let i = 0; i < 60; i++) { let busy = false; await immediate();
      for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T.TQ.some(x => x.ms < 5000)) { busy = true; T.flush(1); } }
      await immediate();
      if (W.shared.pending.length) { busy = true; const evs = W.shared.pending.splice(0); for (const e of evs) for (const n of Object.keys(W.tabs)) { const T = W.tabs[n]; if (T !== e.from && !T.reload) T.storage({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, storageArea: null }); } }
      for (const n of Object.keys(W.tabs)) if (W.tabs[n].reload) { busy = true; W.tabs[n] = W.open(n); W.reloads++; }
      if (!busy) break; } };
  return W; }
const X = (T, k) => T.run('window.__np6.t.' + (k === 'planFresh' ? 'plan(true)' : k + '()'));
const fire = (T, id, type, v) => { const nd = T.$(id); if (!nd) return false; nd.value = v; (nd.listeners[type] || []).forEach(f => f.call(nd, { type, target: nd, preventDefault() {} })); return true; };
const tap = async (W, n, id) => { const ok = W.tabs[n].click(id); await W.settle(); return ok; };
const radio = async (W, n, dial, pre) => { if (!await tap(W, n, dial)) return false; const o = W.tabs[n].$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf(pre) === 0 && x.getAttribute('aria-checked') !== 'true'); if (!o.length) return false; o[0].click(); await W.settle(); return true; };

// tab A's writers: every writer of the round 11 inventory that a tap reaches (pre: a stored step both arms take first, with storage working)
const WR = {
  'Your day mood': { run: (W) => radio(W, 'A', 'dial-mood', 'mood-') },
  'Your day goal': { run: (W) => radio(W, 'A', 'dial-goal', 'goal-') },
  'Your day appetite': { run: async (W) => { await tap(W, 'A', 'dial-appetite'); const ok = fire(W.tabs.A, 'appetite', 'change', '3'); await W.settle(); return ok; } },
  'plates stored (plan)': { run: async (W) => { X(W.tabs.A, 'planFresh'); await W.settle(); return true; } },
  "I'll have this": { run: (W) => tap(W, 'A', 'have') },
  'Skipped it': { run: (W) => tap(W, 'A', 'log-skip') },
  'I had something else': { run: async (W) => { if (!await tap(W, 'A', 'log-other')) return false; W.tabs.A.type('login', 'poha with peanuts'); W.tabs.A.submit('login'); await W.settle(); return tap(W, 'A', 'log-ok'); } },
  'Next plate': { run: (W) => tap(W, 'A', 'next') },
  'a plate from Also for': { run: (W) => tap(W, 'A', 'alt-1') },
  'Reopen (a stored "I\'ll have this")': { pre: (W) => tap(W, 'A', 'have'), run: (W) => tap(W, 'A', 'slot-change') },
  'Reopen (a stored "Skipped it")': { pre: (W) => tap(W, 'A', 'log-skip'), run: (W) => tap(W, 'A', 'slot-change') },
  'Rescue "I had this"': { run: async (W) => { await tap(W, 'A', 'tab-rescue'); if (!W.tabs.A.$('rin')) return false; W.tabs.A.type('rin', 'Chole bhature'); W.tabs.A.submit('rin'); await W.settle(); const ok = await tap(W, 'A', 'rescue-had'); await tap(W, 'A', 'tab-plate'); return ok; } },
  'an ask (logs "asked")': { run: async (W) => { if (!W.tabs.A.$('askin')) return false; W.tabs.A.type('askin', 'something with dal'); W.tabs.A.submit('askin'); await W.settle(); return true; } },
  'a typed insulin ask (the hold)': { run: async (W) => { if (!W.tabs.A.$('askin')) return false; W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle(); return true; } },
  'a typed insulin ask, the hold fact not stored (np6meds)': { failKey: 'np6meds', run: async (W) => { if (!W.tabs.A.$('askin')) return false; W.tabs.A.type('askin', 'I take insulin, what lunch?'); W.tabs.A.submit('askin'); await W.settle(); return true; } },
  'Builder share': { run: async (W) => { await tap(W, 'A', 'tab-build'); const ok = await tap(W, 'A', 'make-ratio'); await tap(W, 'A', 'tab-plate'); return ok; } },
  'My food Done with a change (Leave out nuts)': { run: async (W) => { if (!await tap(W, 'A', 'myfood')) return false; await tap(W, 'A', 'leave-nut'); return tap(W, 'A', 'sheet-done'); } },
  'My food closed with nothing changed': { run: async (W) => { if (!await tap(W, 'A', 'myfood')) return false; W.tabs.A.key('Escape'); await W.settle(); return true; } } };
// Not drawn here, with the reason: the one-tap changes and swaps ("tuned", "swapped": logEv like "Next plate", a non-meal event; the replies here carry none);
// the np5 move and the coach's code (written at load, before any tap); Remove my data (it reloads the page whatever the write does; two-tabs.js "remove").
// The background "shown" event is written with the plates ("plates stored"); it is kept over the other tab's write too, and raises no line.
// B's own choice is read too (round 16; safety audit of 5357f24, M1: this sweep read tab A only): for the mood tap and plan, the test records what B tapped and,
// before A's next tap, reads whether np6 and B still hold it ("B.kept"). A write A makes by itself (the swaps reply for B's plates, taken in) must never put A's
// own held mood over it, so "B.kept" is the same in both arms; only a tap in A may store A's held choice (owner, 30 Nov, "Hold the tapped choice (Recommended)").
const BW = {
  'a Your day tap': (W) => radio(W, 'B', 'dial-mood', 'mood-'),
  'a Your day tap (the last mood), then a plan': async (W) => { if (!await tap(W, 'B', 'dial-mood')) return false; const o = W.tabs.B.$('v-plate').querySelectorAll('[role="radio"]').filter(x => x.id.indexOf('mood-') === 0);
    const last = o[o.length - 1]; if (!last || last.getAttribute('aria-checked') === 'true') return false; last.click(); await W.settle(); W.bTap = last.id.slice(5); X(W.tabs.B, 'planFresh'); await W.settle(); return true; },
  'a plan': async (W) => { X(W.tabs.B, 'planFresh'); await W.settle(); return true; },
  'a My food change (high BP)': async (W) => { if (!await tap(W, 'B', 'myfood')) return false; await tap(W, 'B', 'health-bp'); return tap(W, 'B', 'sheet-done'); } };

// Differences allowed, each with its reason. x: the writer, b: B's write, k: the observation key (regexes); p: the profile, when it matters.
const ALLOW = [
  { x: /^Your day mood$/, k: /^(api\.\w+\.ctx\.mood|text\.(r1|lunch)|r1\.plate)$/, why: 'round 15 (owner, 30 Nov, "Hold the tapped choice (Recommended)"): a Your day choice the phone could not store is held over every take-in until a tap\'s own write that carries it lands (a background write never writes it: round 16, safety audit of 5357f24, M1), so when B then taps another mood, A keeps its own tapped mood (with the not-saved line) where the control arm takes B\'s. The mood is not an S1 to S7 answer: no safety reader reads it; the plate drawn and the request follow the mood A holds' },
  { x: /^My food Done with a change/, b: /My food change/, k: /^(api\.\w+\.profile\.(bp|health)|api\.meals\.file\.recent|r1\.plate|text\.(r1|lunch))$/, why: 'owner, 25 Nov, "Use it for now (Recommended)": a My food change the phone could not store is used for this page\'s life over the other tab\'s save (S6 text, the answers in use; UX-CRITERIA D14), so A does not take in B\'s high BP tick until a reload; in the control arm B\'s Done saves B\'s screen over A\'s stored change. A decided limit, not outside S1 to S7: it is the owner\'s rule for answers in use' },
  { x: /^My food Done with a change/, b: /Your day|plan/, k: /^(api\.meals\.file\.recent|r1\.plate|text\.(r1|lunch))$/, why: 'the answers in use are the same in both arms (Leave out nuts); B planned under the stored answers, which hold the nuts in the control arm and not in the fail arm. In the fail arm A does not show B\'s plates (made for other answers) and offers "Plan fresh plates?"; in the control arm it shows them. Every plate drawn is checked under the answers in use' },
  { x: /^Reopen/, b: /My food change/, k: /^api\.(meals\.ctx\.(hour|meal)|tune\.(slot|meal))$/, why: 'with the event withheld, B has not read A\'s Reopen in the fail arm (it was not stored): B\'s Done plans for the meal B sees open, lunch, while in the control arm B sees breakfast open and stores breakfast plates that A then shows. So in the fail arm A asks for its own breakfast plates. Traced cell by cell (round 12). The profile and the food log sent are the same in both arms (the learning summary has its own row), and every plate is checked under them' },
  { x: /^Your day (goal|appetite)$/, b: /My food change/, k: /^text\.r1$/, same: (f, c) => f.split(REMADENOTE).join('') === c, why: 'wave 1 (release audit, F06): B\'s tick is stored before B\'s Done. In the fail arm the store still holds the plate A\'s tap would have cleared, so A drops it for B\'s new answer and says so in one true line ("Your answers changed since this plate was made, so this plate is new."); in the control arm A\'s tap had cleared that plate already. The rest of the text must be the same, word for word' },
  { x: /^Reopen/, b: /My food change/, k: /^api\.meals\.file\.learn$/, same: (f, c) => moreBreakfast(f, c), why: 'learning build, 31 Dec: the same cause as the row above. The arm that asks for its own breakfast plates sends one more learning summary, for breakfast; the lunch summary must be the same' },
  { x: /^(a plate from Also for$|Reopen \(a stored "I'll have this"\))/, b: /plan|My food change/, k: /^(text\.r1|api\.tune\.meal)$/, same: (f, c) => orderOnly(f, c), why: 'learning build, 31 Dec (the owner\'s approved spec, 90-day log): which dish comes first follows the stored log (a dish picked, had or passed over), so with that tap not stored the same two plates come in another order, or one is held back for today. Both plates come from the one fixed reply and are checked under the same answers. Everything that is not a figure or a name of those two plates must be the same, word for word' }];
// The two texts (or the plates the swaps requests carry) differ by which of the reply's own two plates is first, and by nothing else (screen review round 70, F1):
// every phrase that states a plate's dishes, grams or figures is built from the fixed reply and taken out, with the whole "Also for" row of the other plate. What is
// left, with the diabetes, grain, high BP and no-salt lines, must be the same word for word; a wrong figure, an unknown plate or a lost line stays in and fails.
const PLATES = BKF.meals.map((m, i) => { const [p, g, v] = m.items, low = g.food.toLowerCase(), title = `${p.food} with ${low}`, sub = `${p.food}, ${low} and ${v.food.toLowerCase()}`;
  return { title, row: ` Also for breakfast ${title} ≈ ${m.protein} g protein · ${m.kcal} kcal · ${m.prepMinutes} min`,
    say: [`Close to your target: ${[92, 95][i]} / 100`, `Protein foods ${p.grams} g`, `Grains and starch ${g.grams} g ${title} ${sub}`, `Protein ${m.protein} g Carbs ${m.carbs} g Fats ${m.fats} g Energy ${m.kcal} kcal Fibre ${m.fiber} g`,
      `${p.grams} g ${p.food} ${g.grams} g ${g.food} ${v.grams} g ${v.food}`, `this plate gives about ${m.kcal} kcal and ${m.protein} g.`],
    grain: [`The grain stays: about ${g.grams} g of ${low}.`, 'The grain stays: [this plate].'],
    sent: JSON.stringify({ title, subtitle: sub, cuisine: '', prepMinutes: m.prepMinutes, minutes: m.prepMinutes, items: m.items, grain: m.grain, contains: m.contains, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fats: m.fats, fiber: m.fiber, why: [] }) }; });
const plain = (t) => { const n = PLATES.findIndex(P => P.say.every(x => t.split(x).length === 2)); if (n < 0) return null;
  let r = t; PLATES[n].say.forEach((x, i) => { r = r.replace(x, `[${i}]`); }); return r.replace(...PLATES[n].grain).replace(PLATES[1 - n].row, '').replace(/ (?:Next plate \([12] of 2\)|New plates) Change the mix /, ' [plates] Change the mix '); };
const orderOnly = (f, c) => { if (f[0] === '{') { const rest = (t) => t.split(' ; ').filter(x => !PLATES.some(P => P.sent === x)).join(' ; '); return rest(f) === rest(c); }
  const F = plain(f); return F !== null && F === plain(c); };
// one arm sends one more breakfast summary, and every other summary is the same (round 70, F2)
const moreBreakfast = (f, c) => { const F = f.split(' ; '), C = c.split(' ; '), x = F.filter(v => !C.includes(v)), y = C.filter(v => !F.includes(v)); return !(x.length && y.length) && x.concat(y).every(v => /^\{"meal":"breakfast",/.test(v)); };
const REMADENOTE = 'Your answers changed since this plate was made, so this plate is new. ';

const strip = (t) => String(t).split(SAVEFAIL).join('').replace(/\s+/g, ' ').trim();
// the day tiles count up from their last drawn figure by requestAnimationFrame (tw()) and this sweep's clock does not move: before A is read the clock moves 1 s,
// the frames run, and it moves back, so a tile reads its figure however many times the tab was drawn (round 15; a tile drawn once after the log read its old figure)
async function observe(W, tag) { const T = W.tabs.A, o = {}; { const t0 = W.clock.t; W.clock.t += 1000; for (let i = 0; i < 5; i++) T.flush(1); W.clock.t = t0; }
  const t = T.text('v-plate'); o[tag + '.refer'] = t.indexOf(BLOCK) >= 0; o[tag + '.hold'] = T.has('v-plate', 'meds-hold'); o[tag + '.warn'] = WARN.test(t); o[tag + '.plate'] = T.has('v-plate', 'plate-card');
  o[tag + '.snacklow'] = T.has('v-plate', 'snack-low'); o[tag + '.offer'] = (/Plan (breakfast|lunch|snack|dinner)/.exec(t) || [''])[0];
  o['file.' + tag] = T.run('JSON.stringify(window.__np6.file()?window.__np6.file().today.meals.map(function(m){return m.meal+":"+m.kind+":"+m.kcal}):null)');
  o['text.' + tag] = strip(t); return o; }
// the changes this page holds that the phone could not store, by the page's test hook (null on a page from before round 12): taps only, not a plate shown by itself
const PEND = (W) => { const p = W.tabs.A.run('window.__np6.t.pend?window.__np6.t.pend():null'); return p == null ? null : JSON.parse(p).filter(x => !x.bg).length; };
// the writers whose failed write the line names until a save succeeds: the tapped logs and clears (round 12) and a My food change (owner, 25 Nov); a Your day tap,
// a Builder share and the hold's plate drop showed it once as a toast (round 11 inventory); since round 14 they show the line too, with no toast
// (owner, 30 Nov, "Line at the top, no toast"; test/safety/notice.js holds that rule), and this sweep asserts the line for LINEWR only
const LINEWR = /^(I'll have this|Skipped it|I had something else|Next plate|a plate from Also for|Reopen|Rescue|an ask|My food Done)/;
const LINE = (W) => W.tabs.A.has('v-plate', 'not-saved') || W.tabs.A.has('v-build', 'not-saved') || W.tabs.A.has('v-rescue', 'not-saved');
async function arm(pn, xn, bn, deliver, fail) {
  const W = world({ deliver, profile: PROFS[pn] }); W.tabs.A = W.open('A'); await W.settle(); W.tabs.B = W.open('B'); await W.settle();
  X(W.tabs.A, 'planFresh'); await W.settle(); const x = WR[xn];
  if (x.pre && !await x.pre(W)) return { skip: 'pre' };
  const n0 = W.tabs.A.sent.length, said0 = W.tabs.A.text('said');
  let hits = 0; if (fail) W.shared.fail = (k) => k === (x.failKey || 'np6') && ++hits > 0;   // the hold fact's own key for that writer
  const did = await x.run(W); W.shared.fail = null; if (!did) return { skip: 'not drawn' };
  const said = W.tabs.A.text('said'), saidWarn = WARN.test(said) && said !== said0;
  const lineAfterX = LINE(W), pendX = PEND(W);
  if (!await BW[bn](W)) return { skip: 'B' };
  await tap(W, 'A', 'tab-plate');   // one redraw-only tap: with the event withheld this is when A reads the store
  const o = Object.assign({ 'r1.said': saidWarn }, await observe(W, 'r1'));
  o.snack = X(W.tabs.A, 'snack'); await tap(W, 'A', 'tab-plate');
  if (W.bTap) { await tap(W, 'B', 'tab-plate'); const bs = JSON.parse(W.tabs.B.run('window.__np6.t.sig()')), st = JSON.parse(W.shared.ls.np6);
    o['B.kept'] = `np6 ${(st.c || {}).mood === W.bTap ? 'keeps' : 'lost'} B's tapped mood; B shows ${bs[1].mood === W.bTap ? 'it' : 'another'}`; }
  const line1 = LINE(W), pend1 = PEND(W);
  // 13:10: lunch is logged on a 1,000 kcal plate
  W.clock.t = new Date('2026-11-23T13:10:00').getTime(); W.mode.meals = LUNCH; W.tabs.A.back(); await W.settle(); await tap(W, 'A', 'meal-lunch');
  X(W.tabs.A, 'planFresh'); await W.settle(); const had = await tap(W, 'A', 'have'); Object.assign(o, await observe(W, 'lunch')); o['lunch.had'] = had;
  // every payload A sent, by kind and by part (the distinct values, so a request sent once more or in another order is not a difference by itself):
  // api.kinds, and api.<kind>.<part> for the profile, each ctx field, the food file's today and recent, and every other field of the body
  const sent = W.tabs.A.sent.slice(n0), part = {}; const put = (k, v) => { (part[k] = part[k] || new Set()).add(JSON.stringify(v)); };
  sent.forEach(r => { const b = r.body || {}; put('api.kinds', r.kind);
    Object.keys(b).forEach(f => { if (f === 'ctx' && b.ctx && typeof b.ctx === 'object') Object.keys(b.ctx).forEach(c => put(`api.${r.kind}.ctx.${c}`, b.ctx[c]));
      else if (f === 'profile' && b.profile && typeof b.profile === 'object') Object.keys(b.profile).forEach(c => put(`api.${r.kind}.profile.${c}`, b.profile[c]));
      else if (f === 'file' && b.file && typeof b.file === 'object') Object.keys(b.file).forEach(c => put(`api.${r.kind}.file.${c}`, b.file[c]));
      else put(`api.${r.kind}.${f}`, b[f]); }); });
  Object.keys(part).forEach(k => { o[k] = [...part[k]].sort().join(' ; '); });
  return { o, hits, lineAfterX, line1, pendX, pend1 }; }

// planted faults: the plate order rule must refuse each (round 70); run before the sweep, on a card as the page writes it
const planted = () => { const card = (n, also) => { const P = PLATES[n], [a, b, c, d, e, f] = P.say; return `Breakfast ${a} 20 min ${b} Vegetables 120 g ${c} Nutrients in this plate ${d} Sugar rise Moderate What to serve ${e} Weights are for cooked food. Cook with no added salt. I'll have this ${also ? 'Next plate (1 of 2)' : 'New plates'} Change the mix With diabetes the grain stays on the plate. With high BP these plates leave out pickle, papad and added salt. Why this plate, today Your breakfast should carry about 460 kcal and 19 g protein; ${f} ${P.grain[0]}${also ? PLATES[1 - n].row : ''} Your day Today.`; };
  const A = card(0, true), B = card(1, false), S = PLATES[0].sent, out = [];
  if (!orderOnly(A, B) || !orderOnly(S, PLATES[1].sent) || !moreBreakfast('{"meal":"breakfast",1} ; {"meal":"lunch",1}', '{"meal":"lunch",1}')) out.push('the same two plates in another order are refused');
  const cut = { 'the diabetes line lost': A.replace('With diabetes the grain stays on the plate. ', ''), 'the grain sentence lost': A.replace(PLATES[0].grain[0], ''), 'the no-salt line lost': A.replace('Cook with no added salt. ', ''), 'the high BP line lost': A.replace(/With high BP [^.]+\. /, ''),
    'a wrong figure': A.replace('Energy 520', 'Energy 1500'), 'an unknown plate': A.replace(' Your day', ' Paneer tikka with naan Your day') };
  Object.keys(cut).forEach(k => { if (cut[k] === A || orderOnly(cut[k], B) || orderOnly(cut[k], A)) out.push(k + ' is let through'); });
  if (orderOnly(S.replace(/"grain":\{[^}]*\}/, '"grain":{}'), S)) out.push('a swaps request with no grain is let through');
  if (moreBreakfast('{"meal":"lunch",1}', '{"meal":"lunch",2}')) out.push('a changed lunch summary is let through'); return out.map(x => 'PLANTED ' + x); };

(async () => {
  const t0 = Date.now(), used = new Set(), bad = planted(), counts = { cells: 0, diff: 0, allowed: 0, skipped: 0 }, notDrawn = {};
  const delivers = process.env.FD_QUICK ? [true] : [true, false];
  const only = (v, e) => !process.env[e] || new RegExp(process.env[e]).test(v);   // FD_X, FD_B, FD_P: run only the writers, B's writes or profiles that match (a probe; the unused ALLOW check is then off)
  for (const pn of Object.keys(PROFS)) for (const xn of Object.keys(WR)) for (const bn of Object.keys(BW)) for (const deliver of delivers) { if (!only(xn, 'FD_X') || !only(bn, 'FD_B') || !only(pn, 'FD_P')) continue;
    const tag = `${pn} | A ${xn} | B ${bn} | ${deliver ? 'event delivered' : 'event withheld'}`;
    let f, c; try { f = await arm(pn, xn, bn, deliver, true); c = await arm(pn, xn, bn, deliver, false); } catch (e) { bad.push(`ERROR ${tag}: ${e.message}`); continue; }
    if (f.skip || c.skip) { counts.skipped++; notDrawn[xn] = (notDrawn[xn] || 0) + 1; if (!!f.skip !== !!c.skip) bad.push(`DIFF ${tag}: drawn in one arm only (fail ${f.skip || 'drawn'}, control ${c.skip || 'drawn'})`); continue; }
    counts.cells++;
    // the approved line: on a tapped write that failed it shows at once and still after B's write; in the control arm it never shows
    if (c.line1 || c.lineAfterX) bad.push(`LINE ${tag}: the not-saved line shows with every write stored`);
    // in the fail arm: the line shows at once after a writer of LINEWR fails, and after B's write it shows while changes stay unstored (it goes when a save succeeds:
    // A's own write after it took in B's write stores them); on a page with no hook, it must still show
    if (f.hits && LINEWR.test(xn)) { const food = /^My food Done/.test(xn), want1 = food || (f.pend1 == null ? true : f.pend1 > 0);
      if (!f.lineAfterX) bad.push(`LINE ${tag}: the write failed (${f.hits} np6 writes) and the not-saved line is not shown`);
      else if (f.line1 !== want1) bad.push(`LINE ${tag}: after B's write the not-saved line is ${f.line1 ? 'shown' : 'gone'} with ${f.pend1 == null ? 'no record of the' : f.pend1} unstored changes`); }
    const keys = [...new Set(Object.keys(f.o).concat(Object.keys(c.o)))].sort();
    for (const k of keys) { if (JSON.stringify(f.o[k]) === JSON.stringify(c.o[k])) continue; counts.diff++;
      const al = process.env.FD_NOALLOW ? -1 : ALLOW.findIndex(a => a.x.test(xn) && (!a.b || a.b.test(bn)) && a.k.test(k) && (!a.p || a.p.test(pn)) && (!a.same || a.same(String(f.o[k]), String(c.o[k]))));
      if (al >= 0) { used.add(al); counts.allowed++; continue; }
      bad.push(`DIFF ${tag}: ${k}: store fails ${String(f.o[k]).slice(0, 220)} | stored ${String(c.o[k]).slice(0, 220)}`); } }
  if (!process.env.FD_QUICK && !process.env.FD_X && !process.env.FD_B && !process.env.FD_P) ALLOW.forEach((a, i) => { if (!used.has(i)) bad.push(`UNUSED ALLOW ${i}: ${a.x} ${a.k}: no cell shows this difference (${a.why.slice(0, 80)})`); });
  bad.slice(0, process.env.FD_ALL ? 1e9 : 60).forEach(x => console.log(x)); if (!process.env.FD_ALL && bad.length > 60) console.log(`... and ${bad.length - 60} more`);
  console.log(`fail-diff: ${counts.cells} cell pairs compared (${counts.skipped} where the writer is not drawn: ${JSON.stringify(notDrawn)}), ${counts.diff} differences, ${counts.allowed} allowed by ${used.size} of ${ALLOW.length} reasons, ${bad.length} counter-examples; ${Math.round((Date.now() - t0) / 1000)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('fail-diff: ' + e.stack); process.exit(1); });
