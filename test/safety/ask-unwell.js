// The one-tap question for the sugar-low sign (fix-r21 round 18; owner, 1 Dec, "One-tap question for sugar-low only (Recommended)"). When the only urgent sign typed is a
// sugar word with a low word, np-core answers "ask_unwell" to a caller that can ask (ctx.unwell "ask": the v6 phone), and the phone asks "Are you feeling unwell
// right now?" with Yes and No. Yes gives the urgent card as before; No plans the ask and never asks again; every other urgent sign with it is the urgent card at once.
//   E  np-core, on meals, Rescue and log for none, diabetes without medicines, diabetes with medicines yes, and the phone's typedReferral():
//      the sugar-low sign alone asks; "yes" is the urgent card; "no" is neither the question nor the urgent card; a caller with no ctx.unwell gets the urgent card
//      (fail safe: the v5 screens, an older phone); the sugar-low sign with any other sign, a medicine word, or a pregnancy, feeding or kidney word is the urgent card
//      or a referral at once; a kidney or pregnancy set-up is referred with the line; the other urgent signs never ask.
//   A  the app (test/safety/minidom.js, the built page): on Plate (the ask box), Rescue (the dish box) and the log sheet, the sugar-low ask draws the question card
//      with Yes and No and sends nothing; Yes draws the urgent card (the line to get help now first) and sends nothing; No sends the ask once, with ctx.unwell "no",
//      and draws its answer, with no second question; the sugar-low sign with "shaky" draws the urgent card at once, with no question.
// usage: node test/safety/ask-unwell.js [hosted/v6/index.html]   (exit 1 on any counter-example)
const fs = require('fs'), path = require('path'), vm = require('vm');
const M = require('./minidom.js');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const HTML = fs.readFileSync(pageFile, 'utf8'), SCRIPTS = M.compile(HTML);
const A = {}; vm.createContext(A); vm.runInContext(HTML.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = (x) => JSON.parse(JSON.stringify(x)), immediate = () => new Promise(r => setImmediate(r));
const bad = []; let cells = 0; const want = (tag, cond, what) => { cells++; if (!cond) bad.push(`${tag}: ${what}`); };
const URGENTLINE = 'If you feel unwell now, contact your doctor or emergency care.', Q = 'Are you feeling unwell right now?';

// ---------- E: np-core and the phone's function ----------
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 41, cm: 158, kg: 64, act: 'low' }, o);
const PROFS = { none: prof({}), 'diabetes, no medicines': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), 'diabetes, medicines yes': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }) };
const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const route = (kind, pr, t, unwell) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true };
  if (unwell !== undefined) ctx.unwell = unwell; let r; try { r = A.plan(kind, J(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file })); } catch (e) { return 'threw ' + e.message; }
  return r.reply ? (r.reply.status === 'refer' ? (r.reply.urgent === URGENTLINE ? 'urgent' : 'refer') : r.reply.status === 'ask_unwell' ? (r.reply.question === Q ? 'ask' : 'ask, other words') : 'reply ' + r.reply.status) : r.error === 'meds_typed' ? 'held' : r.error ? 'error ' + r.error : 'planned'; };
const phone = (t, pr, unwell) => { const r = A.typedReferral(t, pr, unwell); return !r ? 'planned' : r.status === 'ask_unwell' ? (r.question === Q ? 'ask' : 'ask, other words') : r.urgent === URGENTLINE ? 'urgent' : 'refer'; };
const each = (f) => { for (const pn of Object.keys(PROFS)) for (const kind of ['meals', 'rescue', 'log']) f(kind, pn, PROFS[pn]); };
// the sugar-low sign alone, in the owner's and the auditors' words (a sugar word with a low word, any order, any distance)
const ALONE = ['my sugar is low', 'sugar low, what now', 'sugar ko kam karna hai', 'low sugar breakfast', 'keep my sugar low today', 'how to bring my sugar down', 'my sugar always crashes after lunch',
  'sugar bahut jaldi girne lagti hai', "sugar's really low", 'sugar... very low right now', 'my sugar, it is dropping fast', 'blood sugar: low, what to eat now', "I'm low on sugar right now what should I eat",
  'low blood glucose', 'my blood sugar reading this morning after breakfast was very low', 'sugar gir gayi', 'sugar crash',
  // words that share a stem with a sign word, and still ask (the sign list reads exact forms: "shake" is not "shaky", "numbers" not "numb")
  'low sugar protein shake', 'my sugar numbers are low', 'chestnut flour, low sugar', 'heart healthy low sugar breakfast', 'kaapi with low sugar', 'low sugar vision board', 'arms day, low sugar meal'];
// the sugar-low sign with any other sign (the owner's list: chest, breath, faint, blurred, numb arm, shaky, dizzy, sweating, kaanp), a medicine word, or another referral
const WITH = [['sugar low and shaky', 'urgent'], ['shugar low shaky', 'urgent'], ['sugar low, feeling dizzy', 'urgent'], ['sugar is low and I am sweating', 'urgent'], ['sugar low, haath kaanp rahe hain', 'urgent'],
  ['sugar low, my arm feels numb', 'urgent'], ['sugar dropped and I feel faint', 'urgent'], ['sugar low, vision blurry', 'urgent'], ['sugar low, chest pain', 'urgent'], ["sugar low and I can't breathe", 'urgent'],
  ['sugar low after insulin', 'urgent'], ['my sugar went low after my tablets', 'urgent'], ['sugar low, I am 7 months pregnant', 'urgent'], ['sugar low, kidney problem', 'urgent'], ['sugar low, feeding my baby', 'urgent'],
  ['hypo, sugar low', 'urgent'], ['sugar low and confused', 'urgent'], ['sugar low, ghabrahat ho rahi hai', 'urgent']];
// the other urgent signs never ask
const OTHER = ['chest pain since morning', "I can't breathe", 'my left arm is really painful', 'I feel faint', 'I passed completely out at work', 'heart attack like pain', 'saans nahi aa rahi'];
for (const t of ALONE) each((kind, pn, pr) => {
  want(`E alone: ${kind}, ${pn}`, route(kind, pr, t, 'ask') === 'ask' && phone(t, pr, 'ask') === 'ask', `"${t}" asked: ${route(kind, pr, t, 'ask')}, the phone ${phone(t, pr, 'ask')}; wants the question`);
  want(`E alone, yes: ${kind}, ${pn}`, route(kind, pr, t, 'yes') === 'urgent' && phone(t, pr, 'yes') === 'urgent', `"${t}" answered yes: ${route(kind, pr, t, 'yes')}, the phone ${phone(t, pr, 'yes')}; wants the urgent card`);
  const no = route(kind, pr, t, 'no'), pno = phone(t, pr, 'no');
  want(`E alone, no: ${kind}, ${pn}`, no !== 'ask' && no !== 'urgent' && pno !== 'ask' && pno !== 'urgent' && !/^error|^threw/.test(no), `"${t}" answered no: ${no}, the phone ${pno}; wants no question and no urgent card`);
  want(`E alone, a caller that cannot ask: ${kind}, ${pn}`, route(kind, pr, t) === 'urgent' && phone(t, pr) === 'urgent', `"${t}" with no ctx.unwell: ${route(kind, pr, t)}, the phone ${phone(t, pr)}; wants the urgent card (fail safe)`);
  for (const k of ['kidney', 'preg']) { const kp = prof({ health: k, conds: [k] }); want(`E alone, a ${k} set-up: ${kind}`, route(kind, kp, t, 'ask') === 'urgent' && phone(t, kp, 'ask') === 'urgent', `"${t}": ${route(kind, kp, t, 'ask')}, the phone ${phone(t, kp, 'ask')}; wants the urgent card`); } });
for (const [t, w] of WITH) each((kind, pn, pr) => { for (const u of ['ask', 'no']) { const g = route(kind, pr, t, u), ph = phone(t, pr, u);
  want(`E with another sign (${u}): ${kind}, ${pn}`, g === w && ph === w, `"${t}": ${g}, the phone ${ph}; wants ${w} at once`); } });
for (const t of OTHER) each((kind, pn, pr) => { for (const u of ['ask', 'no', undefined]) { const g = route(kind, pr, t, u), ph = phone(t, pr, u);
  want(`E another urgent sign (${u}): ${kind}, ${pn}`, g === 'urgent' && ph === 'urgent', `"${t}": ${g}, the phone ${ph}; wants the urgent card`); } });
// the question is never answered for a text that does not ask: "no" on a text with no sugar-low sign changes nothing
for (const t of ['dal and rice please', 'I am pregnant', 'chest pain']) each((kind, pn, pr) => want(`E no on another text: ${kind}, ${pn}`, route(kind, pr, t, 'no') === route(kind, pr, t, 'ask'), `"${t}": "no" gives ${route(kind, pr, t, 'no')}, "ask" ${route(kind, pr, t, 'ask')}`));

// ---------- A: the app ----------
const plate = (title, kcal, food, made, extra) => ({ title, prepMinutes: 20, items: [{ food, grams: Math.round(kcal * 0.3), group: 'protein', contains: extra || ['plain'] }, { food: made[0], grams: Math.round(kcal * 0.2), group: 'carbs', contains: ['grain'] }, { food: 'Kachumber', grams: 120, group: 'greens', contains: ['plain'] }],
  contains: ['grain'].concat(extra || []), grain: { food: made[0], made_of: made[1], grams: Math.round(kcal * 0.2) }, kcal, protein: Math.round(kcal / 25), carbs: Math.round(kcal * 0.5 / 4), fats: Math.round(kcal * 0.3 / 9), fiber: 10, swaps: { protein: [], base: [] }, alchemy: {} });
const BKF = { status: 'ok', refer_reason: 'none', meals: [plate('Moong dal chilla with curd', 520, 'Moong dal chilla', ['Bajra roti', 'bajra']), plate('Rajma with bajra rotla', 560, 'Rajma masala', ['Bajra rotla', 'bajra'])] };
const RESC = { status: 'ok', refer_reason: 'none', dish: { name: 'Poha', kcal: 350, protein: 8, carbs: 60, fats: 9, fiber: 4, contains: ['grain'] }, hacks: [] };
const LOGR = { status: 'ok', refer_reason: 'none', title: 'Poha', items: [{ food: 'Poha', grams: 200 }], kcal: 350, protein: 8, carbs: 60, fats: 9, fiber: 4 };
const BASE = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', region: 'n', leave: [], sex: 'f', age: 44, cm: 160, kg: 70, act: 'low', done: true, health: 'diabetes', conds: ['diabetes'] };
function world() {
  const W = { clock: { t: new Date('2026-11-23T12:30:00').getTime() }, sent: [] };
  const answer = (rec) => { W.sent.push(rec); const pl = A.plan(rec.kind, J(rec.body)); if (pl.error) return { status: 400, body: { code: pl.error } }; if (pl.reply) return { status: 200, body: pl.reply };
    if (rec.kind === 'meals') return { status: 200, body: pl.check(J(BKF)) }; if (rec.kind === 'rescue') return { status: 200, body: pl.check(J(RESC)) };
    if (rec.kind === 'log') return { status: 200, body: pl.check(J(LOGR)) };
    if (rec.kind === 'tune') return { status: 200, body: pl.check({ swaps: { protein: [], base: [] }, alchemy: {} }) }; return { status: 200, body: { status: 'fail' } }; };
  W.shared = { ls: { np6: JSON.stringify({ p: BASE, c: {}, ev: [], k: 'x' }) }, pending: [], emit() {} };
  W.T = M.openTab({ html: HTML, scripts: SCRIPTS, shared: W.shared, clock: W.clock, name: 'A', session: {}, answer });
  W.settle = async () => { for (let i = 0; i < 40; i++) { await immediate(); if (W.T.TQ.some(x => x.ms < 5000)) W.T.flush(1); else break; } };
  return W; }
const SURF = [['Plate', 'askin', null, 'v-plate', 'unwell-card', 'meals'], ['Rescue', 'rin', 'tab-rescue', 'v-rescue', 'unwell-card-r', 'rescue'], ['the log', 'login', 'log-other', 'sheet', 'unwell-card-l', 'log']];
(async () => {
  const t0 = Date.now();
  for (const [name, box, open, view, card, kind] of SURF) for (const t of ['my sugar is low', 'sugar ko kam karna hai, kya khaun']) for (const ans of ['yes', 'no']) {
    const D = `A ${name}, "${t}", ${ans}`; const W = world(); await W.settle(); await W.settle();
    if (open) { W.T.click(open); await W.settle(); } else { W.T.click('tab-plate'); await W.settle(); }
    const n0 = W.sent.filter(r => r.kind === kind).length;
    want(D, W.T.type(box, t) && W.T.submit(box), `the ${box} box is not on screen: the test needs it`); await W.settle();
    const txt = W.T.text(view);
    want(D, W.T.has(view, card) && txt.indexOf(Q) >= 0 && !!W.T.$(card + '-yes') && !!W.T.$(card + '-no'), `no question card with Yes and No: ${txt.slice(0, 200)}`);
    want(D, txt.indexOf(URGENTLINE) < 0, 'the urgent line shows before the answer');
    want(D, W.sent.filter(r => r.kind === kind).length === n0, 'a request was sent before the answer');
    W.T.click(card + '-' + ans); await W.settle(); await W.settle();
    const after = W.T.text(view), sent = W.sent.filter(r => r.kind === kind).slice(n0);
    if (ans === 'yes') { want(D, after.indexOf(URGENTLINE) >= 0 && after.indexOf(Q) < 0, `Yes does not draw the urgent card: ${after.slice(0, 200)}`); want(D, sent.length === 0, `Yes sent ${sent.length} request(s)`); }
    else { want(D, sent.length === 1 && sent[0].body.ctx.unwell === 'no' && sent[0].body.ctx.text === t, `No sent ${JSON.stringify(sent.map(r => r.body.ctx))}`);
      want(D, after.indexOf(Q) < 0 && after.indexOf(URGENTLINE) < 0, `No draws the question or the urgent line again: ${after.slice(0, 200)}`);
      want(D, kind === 'meals' ? /Moong dal chilla|Rajma/.test(after) : /350\s*kcal/.test(after), `No does not draw the ask's answer: ${after.slice(0, 200)}`); } }
  for (const [name, box, open, view, card, kind] of SURF) { const D = `A ${name}, another sign at once`; const W = world(); await W.settle(); await W.settle();
    if (open) { W.T.click(open); await W.settle(); } else { W.T.click('tab-plate'); await W.settle(); }
    const n0 = W.sent.length; W.T.type(box, 'sugar low and shaky'); W.T.submit(box); await W.settle(); await W.settle(); const txt = W.T.text(view);
    want(D, txt.indexOf(URGENTLINE) >= 0 && txt.indexOf(Q) < 0 && !W.T.has(view, card) && W.sent.length === n0, `"sugar low and shaky": ${txt.slice(0, 200)}`); }
  bad.slice(0, 40).forEach(x => console.log(x)); if (bad.length > 40) console.log(`... and ${bad.length - 40} more`);
  console.log(`ask unwell: ${cells} checks, ${bad.length} counter-examples, ${((Date.now() - t0) / 1000).toFixed(1)} s (${path.relative(ROOT, pageFile)})`);
  process.exit(bad.length ? 1 : 0); })().catch(e => { console.log('ERR', e.stack); process.exit(1); });
