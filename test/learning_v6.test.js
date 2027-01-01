// The six replay tests of the learning build (Gemini's spec of 31 Dec 2026, section 7) and the owner's answers of the same day: a food log is replayed through the page's own np-core, from the phone's
// summary to the request, the check of a reply and the reason sentence. No AI call; the replies are written here.
//   node test/learning_v6.test.js hosted/v6/index.min.html
const fs = require('fs'), page = process.argv[2] || 'hosted/v6/index.min.html';
(0, eval)(fs.readFileSync(page, 'utf8').match(/<script[^>]*id="np-core"[^>]*>([\s\S]*?)<\/script>/)[1]);
let n = 0, bad = 0, T0 = '', per = {};
const ok = (name, c, why) => { n++; per[T0] = per[T0] || [0, 0]; per[T0][0]++; if (!c) { bad++; per[T0][1]++; console.log(`FAIL ${T0}: ${name}${why === undefined ? '' : '\n       ' + (typeof why === 'string' ? why : JSON.stringify(why))}`); } };
const J = x => JSON.parse(JSON.stringify(x));
const at = (d, hr) => new Date(2026, 10, d, Math.floor(hr), Math.round(hr % 1 * 60)).getTime();   // day 1 is Sunday 1 Nov 2026; days past 30 run on into December
const CLOCK = { breakfast: 8.5, lunch: 13.2, snack: 17.25, dinner: 20 };
const ev = (d, meal, type, o, hr) => Object.assign({ t: at(d, hr == null ? CLOCK[meal] : hr), type, meal }, o);
const had = (d, meal, foods, o, hr) => ev(d, meal, 'had', Object.assign({ title: foods.join(' with '), foods, kcal: 450, protein: 16, carbs: 60, fats: 12, fiber: 8 }, o), hr);
const typed = (d, meal, foods, o, hr) => Object.assign(had(d, meal, foods, o, hr), { type: 'other' });
const pass = (d, meal, title, hr) => ev(d, meal, 'next', { title }, hr);
const shown = (d, meal, titles, o) => ev(d, meal, 'shown', Object.assign({ titles }, o), CLOCK[meal] - 0.2);
const prof = o => Object.assign({ goal: 'hold', focus: 'none', diet: 'nonveg', health: 'none', meds: 'no', region: 'n', leave: [], sex: 'f', age: 48, cm: 158, kg: 68, act: 'low' }, o);
const SALTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'];
const salt0 = (key, h) => { for (let i = 0; i < 999; i++) if (simpleHash('s' + i + ':' + key) % 4 === h) return 's' + i; };
// the phone at a moment: its file with the summary for the meal, sent and read again by the server
function phone(evs, d, meal, o = {}, hr, salt = 'a') {
  const p = prof(o), t = at(d, hr == null ? CLOCK[meal] : hr), hour = hr == null ? CLOCK[meal] : hr, past = evs.filter(e => e.t <= t).sort((a, b) => a.t - b.t), f = buildFile(past, t), c = { meal, hour, dayNo: 300 + d, cuisine: 'any', prep: 'home' };
  f.learn = learnFor(past, t, p, c, f, salt);
  const meds = p.health === 'diabetes' && p.meds !== 'no', late = lateNowAt(meal, hour), sg = suggestAppetite(f, meal, { late, meds }), ctx = Object.assign({ lite: true, mode: 'desk', mood: 'any', cuisine: 'any', prep: 'home', oil: 'min', time: '', text: '', unwell: 'ask', appetite: sg.v }, { meal, hour, dayNo: 300 + d });
  const ask = (text) => plan('meals', { profile: p, ctx: Object.assign({}, ctx, { text: text || '' }), file: J(f) });
  return { p, f, L: f.learn, b: f.learn.plateBriefs, briefs: Object.values(f.learn.plateBriefs), sg, late, pl: planDay(p, f, meal, sg.v, null, late), ask, R: learnLog(past, t), salt };
}
const rec = (x, g, name) => x.R.H[g + ':' + learnKey(name)], ready = (x, g, name, salt) => learnReady(learnGap(rec(x, g, name), x.R, salt || x.salt, LEARNING_PARAMS));
const blocked = (x, name) => x.L.hardBlockedMains.some(b => isDish(name, b)), inBrief = (x, name) => x.briefs.some(b => b && parts1(b).some(q => isDish(q, name)));
// a reply plate whose figures add up
function plate(foods, o = {}) { const g = ['protein', 'carbs', 'greens'], tags = f => /egg/i.test(f) ? ['egg'] : /chicken/i.test(f) ? ['meat'] : /paneer|curd/i.test(f) ? ['dairy'] : /roti|rice|idli|dosa|poha|upma/i.test(f) ? ['grain'] : ['plain'];
  const k = o.kcal || 460, pr = 20, fa = 12, items = foods.map((f, i) => ({ food: f, grams: 100, group: (o.groups || g)[i] || 'other', contains: tags(f), made_with: f }));
  return { title: foods.slice(0, 2).join(' with '), subtitle: foods.join(', '), cuisine: 'Indian', prepMinutes: o.min || 15, items, grain: { food: o.grain || foods[1], made_of: o.of || 'wheat', grams: 100 }, contains: [...new Set(items.flatMap(i => i.contains))], kcal: k, protein: pr, carbs: Math.round((k - pr * 4 - fa * 9) / 4), fats: fa, fiber: 8, why: [], swaps: { protein: [], base: [] }, alchemy: {}, planned_around: [], for_you: '', taste: [] }; }
const reply = (x, plates, text) => { const q = x.ask(text); if (!q.check) return { status: 'none:' + JSON.stringify(q).slice(0, 80), meals: [] }; return q.check({ status: 'ok', refer_reason: 'none', meals: plates }); };
const heads = r => r.meals.map(m => m.title);

T0 = 'Test 1, paneer bhurji eaten once';
{ // Monday 9 Nov dinner; Friday 13 Nov lunch, protein lowest at lunch
  const evs = [had(9, 'lunch', ['Toor dal', 'Roti'], { protein: 8 }), had(9, 'dinner', ['Paneer bhurji', 'Roti'], { protein: 26 }), had(10, 'lunch', ['Bhindi sabzi', 'Roti'], { protein: 8 }), had(10, 'dinner', ['Palak dal', 'Rice'], { protein: 20 }), had(11, 'lunch', ['Cabbage sabzi', 'Roti'], { protein: 8 }), had(12, 'dinner', ['Moong dal', 'Rice'], { protein: 20 })];
  const x = phone(evs, 13, 'lunch'), h = rec(x, 'm', 'paneer bhurji');
  ok('it is a feature dish, 4 days ago', h.tier === 3 && learnGap(h, x.R, 'a', LEARNING_PARAMS).since === 4, h);
  ok('protein is lowest at lunch', x.f.slotProtein.lunch < x.f.slotProtein.dinner, x.f.slotProtein);
  for (const s of SALTS) { const y = phone(evs, 13, 'lunch', {}, null, s); ok('it is held back and in no brief', blocked(y, 'Paneer bhurji') && !inBrief(y, 'paneer bhurji') && y.briefs.every(Boolean), y.L); }
  const r = reply(x, [plate(['Paneer bhurji', 'Roti', 'Salad']), plate(['Masoor dal', 'Rice', 'Beans sabzi']), plate(['Egg curry', 'Rice', 'Salad'])]);
  ok('a reply that brings it back loses that plate', r.meals.length === 2 && !/paneer/i.test(JSON.stringify(heads(r))), heads(r).concat(r.status));
  ok('the request says so', /None of the plates has: [^\n]*paneer bhurji/.test(x.ask().prompt));
  const y = phone(evs, 9 + 13, 'lunch'); ok('day 13: eligible on every phone', SALTS.every(s => ready(y, 'm', 'paneer bhurji', s) > 0) && !blocked(y, 'Paneer bhurji'));
  ok('day 13: fully due (R 1.0) on a phone whose own gap is 11 days', ready(y, 'm', 'paneer bhurji', salt0('bhurji_paneer', 0)) >= 1, ready(y, 'm', 'paneer bhurji', salt0('bhurji_paneer', 0)));
  ok('day 17: fully due on every phone', SALTS.every(s => ready(phone(evs, 9 + 17, 'lunch'), 'm', 'paneer bhurji', s) >= 1)); }

T0 = 'Test 2, plates never opened';
{ const evs = [shown(9, 'lunch', ['Beans palya with roti', 'Palak dal with rice', 'Bhindi sabzi with roti']), had(9, 'lunch', ['Beans palya', 'Roti'])];
  for (const d of [10, 11]) { const x = phone(evs, d, 'lunch');
    ok('the plate eaten rests', ready(x, 'm', 'beans palya') === 0 && blocked(x, 'Beans palya') && x.briefs.every(b => !isDish(mainOf(b), 'beans palya')), x.L);
    for (const q of ['palak dal', 'bhindi sabzi']) { const h = rec(x, 'm', q); ok(q + ': no pass, not held back', !(h && h.log.some(e => e.k === 'pass')) && !blocked(x, q) && !(x.f.recent || []).some(t => isDish(t, q)) && learnReady({ since: Infinity }) > 0, [h, x.f.recent]); }
    const r = reply(x, [plate(['Palak dal', 'Rice', 'Salad']), plate(['Bhindi sabzi', 'Roti', 'Curd'])]); ok('both may be served the next day', r.meals.length === 2, heads(r)); } }

T0 = 'Test 3, an everyday sabzi and a favourite';
{ const A1 = [had(1, 'lunch', ['Bhindi sabzi', 'Roti'])], B = [1, 7, 13].map(d => typed(d, 'lunch', ['Beans palya', 'Rice']));
  for (const d of [2, 3, 4, 5, 6]) { const x = phone(A1, d, 'lunch'); ok('held back day ' + d, ready(x, 'm', 'bhindi sabzi') === 0 && blocked(x, 'Bhindi sabzi')); }
  for (const s of SALTS) { ok('allowed from day 7', ready(phone(A1, 7, 'lunch'), 'm', 'bhindi sabzi', s) > 0); ok('due by day 10', ready(phone(A1, 10, 'lunch'), 'm', 'bhindi sabzi', s) >= 1); ok('day 18: over 1.1, never sent away for 28 days', ready(phone(A1, 18, 'lunch'), 'm', 'bhindi sabzi', s) > 1.1, ready(phone(A1, 18, 'lunch'), 'm', 'bhindi sabzi', s)); }
  const x = phone(B, 17, 'lunch'), g = learnGap(rec(x, 'm', 'beans palya'), x.R, 'a', LEARNING_PARAMS); ok('the favourite comes back after 4 days', g.fav && g.min === 4 && ready(phone(B, 16, 'lunch'), 'm', 'beans palya') === 0, g);
  for (const s of SALTS) ok('due on day 17 or 18', ready(phone(B, 18, 'lunch'), 'm', 'beans palya', s) >= 1 && ready(x, 'm', 'beans palya', s) > 0);
  ok('and plate 1 is built on it', isDish(x.b.plate1Anchor, 'beans palya'), x.b); }

T0 = 'Test 4, dinner at 7:35 and at 10:10 pm';
{ const d = 26, late3 = [22, 23, 24].map(k => had(k, 'dinner', ['Palak dal', 'Rice'], {}, 22)), day = [had(d, 'breakfast', ['Idli', 'Sambar'], { kcal: 310, protein: 10 }, 8.5), had(d, 'lunch', ['Rice', 'Sambar'], { kcal: 580, protein: 16 }, 13.5), had(d, 'snack', ['Roasted chana'], { kcal: 130, protein: 6 }, 17.25)], evs = late3.concat(day);
  for (const [name, o, k] of [['no condition', {}, 290], ['diabetes, no tablets', { health: 'diabetes' }, 290], ['diabetes, insulin or sugar tablets', { health: 'diabetes', meds: 'yes' }, 560]]) { const who = Object.assign({ goal: 'lose', diet: 'veg', region: 's', age: 54 }, o), early = phone(evs, d, 'dinner', who, 19 + 35 / 60), late = phone(evs, d, 'dinner', who, 22 + 10 / 60), care = !!o.health;
    ok(name + ': 7:35 pm is the usual target', early.pl.target.kcal === k, early.pl.target);
    ok(name + ': 7:35 pm says nothing about late', !/late/i.test(JSON.stringify(early.ask().hooks || [])) && !/dinners run late|past 9:30|was late/i.test(early.ask().prompt) && !early.L.activeTimeFlags.lateDinnerTonight && early.L.activeTimeFlags.habitualLateDinner);
    ok(name + ': 10:10 pm never rises', k === 560 ? late.pl.target.kcal === 560 : late.pl.target.kcal <= 290, late.pl.target);
    ok(name + ': 10:10 pm holds back rajma, chole and paneer', late.L.activeTimeFlags.lateDinnerTonight && late.briefs.every(b => !b || !lateHeavy(b)) && ['Rajma', 'Chole', 'Paneer bhurji', 'Cowpea curry'].every(f => reply(late, [plate([f, 'Rice', 'Salad'], { kcal: k })]).meals.length === 0), late.L);
    const r = reply(late, [plate(['Moong dal', 'Rice', 'Ash gourd'], { kcal: k, of: 'rice' })]), m = r.meals[0] || {}, line = m.forYou || '';
    ok(name + ': the soft plate is served, with the grain', !!m.title && /rice/i.test(m.grain && m.grain.food), r);
    ok(name + ': the reason line', care ? line.startsWith('Easy-settling home dishes tonight, with your usual grain.') && !/\b(?:late|lighter|less|smaller|9:30)\b/i.test(line) : line.startsWith('Past 9:30 pm \u2014 softer dal and vegetables tonight.'), line);
    const e2 = reply(early, [plate(['Moong dal', 'Rice', 'Ash gourd'], { kcal: k, of: 'rice' })]).meals[0]; ok(name + ': no late sentence at 7:35 pm', !!e2 && !/9:30|tonight/.test(e2.forYou), e2 && e2.forYou);
    // the cut, with a test figure only: the app's own three figures are empty
    const par = Object.assign({}, PARAM, { learning: Object.assign({}, LEARNING_PARAMS, { LATE_DINNER_KCAL_TRIM_PCT: 10 }) }), cut = planDay(late.p, late.f, 'dinner', late.sg.v, par, true);
    ok(name + ': a test cut lowers the target, and never on tablets', k === 560 ? cut.target.kcal === 560 : cut.target.kcal < late.pl.target.kcal && cut.target.kcal >= late.pl.target.kcal * 0.89 - 10, [late.pl.target.kcal, cut.target.kcal]); }
  ok('the three percentages are empty', ['LATE_DINNER_KCAL_TRIM_PCT', 'LATE_DINNER_NEXTDAY_SHIFT_PCT', 'LATE_LUNCH_SNACK_TRIM_PCT'].every(k => LEARNING_PARAMS[k] === null)); }

T0 = 'Test 5, a dish passed over';
{ const D = 'lauki chana dal', T = 'Lauki chana dal with roti', two = [pass(2, 'lunch', T), pass(5, 'lunch', T)], st = (evs, d) => rec(phone(evs, d, 'lunch'), 'm', D).state;
  ok('one pass: off plate 1 for 3 days only', st(two.slice(0, 1), 4) === 'pass1' && phone(two.slice(0, 1), 4, 'lunch').L.laterMains.some(b => isDish(D, b)) && !phone(two.slice(0, 1), 6, 'lunch').L.laterMains.length);
  for (let d = 6; d <= 23; d++) { const x = phone(two, d, 'lunch'); ok('two passes: held back on day ' + d, blocked(x, D) && !inBrief(x, D) && reply(x, [plate(['Lauki chana dal', 'Roti', 'Salad'])]).meals.length === 0, x.L); }
  const x = phone(two, 26, 'lunch'); ok('day 26: tried again, on plate 2 and never plate 1', x.L.recheck && isDish(x.b.plate2Anchor, D) && !isDish(x.b.plate1Anchor, D) && !blocked(x, D), x.L);
  const r = reply(x, [plate(['Lauki chana dal', 'Roti', 'Salad']), plate(['Masoor dal', 'Rice', 'Beans sabzi']), plate(['Bhindi sabzi', 'Roti', 'Curd'])]); ok('a reply with it first is reordered', r.meals.length === 3 && /lauki/i.test(r.meals[1].title), heads(r));
  const three = two.concat([shown(26, 'lunch', ['a', T, 'c'], { recheck: D }), pass(26, 'lunch', T)]);
  for (let d = 27; d <= 85; d++) { const y = phone(three, d, 'lunch'); ok('a third pass: held back on day ' + d, blocked(y, D) && !inBrief(y, D)); }
  ok('allowed again on day 86', !blocked(phone(three, 86, 'lunch'), D));
  const y = phone(three, 40, 'lunch'), t = reply(y, [plate(['Lauki chana dal', 'Roti', 'Salad'])], D); ok('typed on day 40: served at once', t.meals.length === 1 && !/None of the plates has/.test(y.ask(D).prompt), t.status);
  ok('and eaten after typing: the slate is clean', st(three.concat([typed(40, 'lunch', ['Lauki chana dal', 'Roti'])]), 47) === 'normal'); }

T0 = 'Test 6, the weekday and the clock';
{ // Tuesday 24 Nov 8:15 am, Sunday 22 Nov 9:45 am
  const bf = [had(12, 'breakfast', ['Methi paratha', 'Curd']), had(5, 'breakfast', ['Methi paratha', 'Curd']), had(3, 'breakfast', ['Poha', 'Curd'])], tue = phone(bf, 24, 'breakfast', {}, 8.25), sun = phone(bf, 22, 'breakfast', {}, 9.75), slow = x => x.L.firstTwoBlocked.some(b => /paratha/.test(b));
  ok('Tuesday 8:15 am holds the slow breakfast off plates 1 and 2', tue.L.activeTimeFlags.fastWeekdayBreakfast && slow(tue) && !/paratha/.test(tue.b.plate1Anchor + tue.b.plate2Anchor), tue.L);
  ok('Sunday 9:45 am allows it', !sun.L.activeTimeFlags.fastWeekdayBreakfast && !slow(sun) && /paratha|poha/.test(sun.b.plate1Anchor), sun.L);
  ok('Tuesday 9:45 am is past the rush', !phone(bf, 24, 'breakfast', {}, 9.75).L.activeTimeFlags.fastWeekdayBreakfast);
  const rq = reply(tue, [plate(['Methi paratha', 'Curd', 'Salad'], { min: 30, grain: 'Methi paratha', groups: ['carbs', 'protein', 'greens'] }), plate(['Egg bhurji', 'Roti', 'Salad'], { min: 12 }), plate(['Besan chilla', 'Roti', 'Curd'], { min: 15 })]);
  ok('a reply with the 30-minute plate first: it goes last', rq.meals.length === 3 && rq.meals[2].minutes === 30 && rq.meals[0].minutes <= 15, heads(rq)); ok('quick breakfast sentence', rq.meals[0].forYou.startsWith('Quick weekday breakfast \u2014 under 15 minutes.'), rq.meals[0].forYou);
  // lunch at 3:05 pm, snack at 5:15 pm
  const live = [had(24, 'breakfast', ['Poha'], { kcal: 740 }), had(24, 'lunch', ['Toor dal', 'Rice'], { kcal: 980 }, 15 + 5 / 60)], big = { sex: 'm', cm: 178, kg: 78, act: 'mod' }, sn = phone(live, 24, 'snack', big, 17.25), sm = phone(live, 24, 'snack', { health: 'diabetes', meds: 'yes' }, 17.25), norm = planDay(sn.p, sn.f, 'snack', 5), usual = medsUsual(sm.p, 'snack');
  ok('a late lunch sets the snack to 3', sn.sg.v === 3 && sn.L.activeTimeFlags.lateLunchLightSnack && sn.pl.target.kcal < norm.target.kcal, [sn.sg, sn.pl.target, norm.target]);
  ok('0.94 of the size, to the nearest 10 kcal', Math.abs(sn.pl.target.kcal - norm.target.kcal * 0.94) <= 10, sn.pl.target.kcal / norm.target.kcal);
  ok('light bites on plates 1 and 2', [sn.b.plate1Anchor, sn.b.plate2Anchor].every(b => b && !HEAVYSNACK.test(b)), sn.b);
  ok('on insulin or sugar tablets the snack keeps its size', sm.sg.v >= 5 && sm.pl.target.kcal >= usual && sm.L.activeTimeFlags.lateLunchLightSnack, [sm.sg, sm.pl.target, usual]);
  const s1 = selectReason({ items: [{ food: 'Roasted chana' }], minutes: 5, kcal: 110 }, sn.L, sn.f, sn.pl, sn.p, 'snack'), s2 = selectReason({ items: [{ food: 'Roasted chana' }], minutes: 5 }, sm.L, sm.f, sm.pl, Object.assign({ medsUsual: usual }, sm.p), 'snack');
  ok('snack sentences', reasonWords(s1) === 'Lunch ran past 2:45 pm \u2014 a smaller snack before dinner.' && reasonWords(s2) === 'Easy-settling snack before dinner.', [s1, s2]);
  const back = [had(24, 'dinner', ['Moong dal', 'Rice'], {}, 20.5), had(24, 'lunch', ['Toor dal', 'Rice'], { kcal: 520 }, 21.5)], bk = phone(back, 24, 'snack', {}, 21.75);
  ok('a lunch filled in at 9:30 pm after dinner is no late lunch', !bk.L.activeTimeFlags.lateLunchLightSnack && !bk.f.lateLunch, bk.f.lateLunch);
  ok('a dinner filled in next morning is no late dinner', !phone([1, 2, 3].map(k => had(k + 14, 'dinner', ['Palak dal', 'Rice'], {}, 10)), 20, 'dinner').L.activeTimeFlags.habitualLateDinner);
  // Thursdays 5, 12, 19 Nov vegetarian, egg and chicken on other days; Thursday 26 and Friday 27
  const veg = [5, 12, 19].map(d => had(d, 'lunch', ['Masoor dal', 'Rice'])), other = [had(3, 'dinner', ['Egg curry', 'Roti']), had(7, 'lunch', ['Chicken curry', 'Rice']), had(17, 'dinner', ['Egg bhurji', 'Roti'])], thu = phone(veg.concat(other), 26, 'lunch'), fri = phone(veg.concat(other), 27, 'lunch');
  ok('Thursday: all three briefs vegetarian', thu.L.activeTimeFlags.learnedVegWeekday && thu.briefs.every(b => b && animalOf(b) === 'none'), thu.L);
  const rt = reply(thu, [plate(['Egg curry', 'Rice', 'Salad'], { of: 'rice' }), plate(['Palak dal', 'Rice', 'Salad'], { of: 'rice' })]); ok('Thursday: an egg plate goes, and the line says why', rt.meals.length === 1 && rt.meals[0].forYou.startsWith('Kept vegetarian, like your usual Thursdays.'), rt.meals.map(m => m.forYou));
  ok('Thursday: chicken typed is served', reply(thu, [plate(['Chicken curry', 'Rice', 'Salad'], { of: 'rice' })], 'chicken curry').meals.length === 1);
  const rf = reply(fri, [plate(['Egg curry', 'Rice', 'Salad'], { of: 'rice' })]); ok('Friday: egg and chicken as usual', !fri.L.activeTimeFlags.learnedVegWeekday && rf.meals.length === 1 && !/Kept vegetarian/.test(rf.meals[0].forYou), heads(rf));
  const all = []; for (let d = 1; d < 26; d++) all.push(had(d, 'lunch', ['Masoor dal', 'Rice'])); const vv = phone(all, 26, 'lunch', { diet: 'veg' }); ok('a vegetarian profile never sees the Thursday line', !vv.L.activeTimeFlags.learnedVegWeekday && !/usual Thursdays/.test(JSON.stringify(reply(vv, [plate(['Palak dal', 'Rice', 'Salad'], { of: 'rice' })])))); }

T0 = 'The summary and the reason line';
{ // each sentence is true of the plate on screen (Critic round 68, F2 to F4)
  const it = (...f) => f.map(([food, group]) => ({ food, group })), pls = (t, u) => ({ target: { kcal: t }, usual: { kcal: u } }), dal = it(['Moong dal', 'protein'], ['Rice', 'carbs'], ['Lauki sabzi', 'greens']);
  ok('"under 15 minutes" is not said at 15', reasonFits('quick', { items: dal, minutes: 14, kcal: 300 }) && !reasonFits('quick', { items: dal, minutes: 15, kcal: 300 }));
  ok('"smaller" and "fuller" need the plate itself to be so', reasonFits('smaller:breakfast', { items: dal, kcal: 400 }, pls(380, 680)) && !reasonFits('smaller:breakfast', { items: dal, kcal: 690 }, pls(380, 680)) && reasonFits('fuller:breakfast', { items: dal, kcal: 760 }, pls(790, 680)) && !reasonFits('fuller:breakfast', { items: dal, kcal: 653 }, pls(790, 680)));
  ok('and go when the size of the meal is moved back', !reasonFits('smaller:breakfast', { items: dal, kcal: 400 }, pls(640, 680)));
  ok('"a smaller snack" needs a smaller snack', reasonFits('snack_late', { items: dal, kcal: 90 }, pls(120, 130)) && !reasonFits('snack_late', { items: dal, kcal: 150 }, pls(120, 130)));
  ok('"softer dal and vegetables" needs both', reasonFits('late', { items: dal }) && [it(['Egg bhurji', 'protein'], ['Roti', 'carbs'], ['Palak sabzi', 'greens']), it(['Fish curry', 'protein'], ['Rice', 'carbs'], ['Pumpkin sabzi', 'greens']), it(['Curd rice', 'carbs'], ['Lauki raita', 'greens']), it(['Moong dal', 'protein'], ['Rice', 'carbs'])].every(x => !reasonFits('late', { items: x })));
  ok('"kept vegetarian" goes with an egg on the plate', reasonFits('veg:4', { items: dal }) && !reasonFits('veg:4', { items: it(['Egg curry', 'protein']) }));
  ok('a reply with nothing left says it was held back', reply(phone([had(9, 'dinner', ['Paneer bhurji', 'Roti'])], 13, 'lunch'), [plate(['Paneer bhurji', 'Roti', 'Salad'])]).held === true);
  const evs = [3, 5, 9].map(d => had(d, 'lunch', ['Beans sabzi', 'Roti'])).concat([had(12, 'lunch', ['Palak dal', 'Roti'])]), x = phone(evs, 20, 'lunch'), m = f => plate([f, 'Roti', 'Salad']);
  const anchor = x.b.plate1Anchor, r = reply(x, [m(anchor)]).meals[0], r2 = reply(x, [plate(['Masoor dal', 'Rice', 'Salad'], { of: 'rice' })]).meals[0]; ok('usual dishes at lunch', r && r.forYou.startsWith('Built around the dishes you usually have at lunch.'), [x.b, x.L.slotCarrier, r && r.forYou]); ok('an ordinary plate has figures only', r2 && /^Your lunch should carry about/.test(r2.forYou), r2 && r2.forYou);
  const L = J(x.L); ok('the server reads the summary back unchanged', JSON.stringify(readLearn(L).v) === JSON.stringify(readLearn(readLearn(L).v).v) && ['plateBriefs', 'hardBlockedMains', 'activeTimeFlags', 'slotCarrier'].every(k => JSON.stringify(readLearn(L).v[k]) === JSON.stringify(L[k])), [readLearn(L), L]);
  for (const [why, y] of [['a list too long', { hardBlockedMains: Array(41).fill('dal') }], ['a flag that is text', { activeTimeFlags: { lateDinnerTonight: 'yes' } }], ['a weekday of 9', { weekday: 9 }], ['a list that is text', { laterMains: 'dal' }], ['another meal', { meal: 'brunch' }]]) ok('refused: ' + why, readLearn(Object.assign(J(L), y)) === null);
  ok('a supplement is not a brief', readLearn(Object.assign(J(L), { plateBriefs: { plate1Anchor: 'whey protein' } })).v.plateBriefs.plate1Anchor === null);
  ok('a brief outside the food rules is not given', !/egg/i.test((plan('meals', { profile: prof({ diet: 'veg' }), ctx: { lite: true, meal: 'lunch', hour: 13, dayNo: 5, appetite: 5, text: '' }, file: Object.assign(J(x.f), { learn: Object.assign(J(L), { plateBriefs: { plate1Anchor: 'egg curry' } }) }) }).prompt.match(/THE THREE PLATES[\s\S]*?\n\n/) || [''])[0]));
  // the log itself never leaves the phone: the summary holds dish names, flags and counts, no time stamp and no more than 40 names a list
  const big = []; for (let d = -58; d < 20; d++) for (const s of ['breakfast', 'lunch', 'snack', 'dinner']) big.push(had(d, s, [['Beans', 'Lauki', 'Tori', 'Cabbage', 'Methi', 'Gobi', 'Carrot'][(d + 63) % 7] + ' ' + ['sabzi', 'curry', 'bhaji'][(d + 63) % 3], 'Roti'])); const t0 = Date.now(), bg = phone(big, 20, 'dinner'), ms = Date.now() - t0;
  ok('no time stamp and no dates in the summary', !/\d{6,}/.test(JSON.stringify(bg.L)) && JSON.stringify(bg.L).length < 9000, JSON.stringify(bg.L).length); ok('90 full days are read in under a second', ms < 1000, ms + ' ms'); ok('and the server takes it', !!bg.ask().prompt, bg.ask().error);
  // moved by an earlier meal: only when it was in fact heavier or lighter, and never with diabetes
  const hv = [had(20, 'breakfast', ['Poha'], { kcal: 900 })], hh = phone(hv, 20, 'lunch'), h2 = phone(hv, 20, 'lunch', { health: 'diabetes' }), k = hh.pl.target.kcal; const l1 = reply(hh, [plate(['Masoor dal', 'Rice', 'Salad'], { of: 'rice', kcal: k })]).meals[0], l2 = reply(h2, [plate(['Masoor dal', 'Rice', 'Salad'], { of: 'rice', kcal: h2.pl.target.kcal })]).meals[0];
  ok('after a heavy breakfast', (hh.pl.usual.kcal - k) / hh.pl.usual.kcal < 0.15 || l1 && l1.forYou.startsWith('Smaller portion after a heavier breakfast.'), [hh.pl, l1 && l1.forYou]); ok('never with diabetes', !!l2 && !/smaller|heavier|lighter/i.test(l2.forYou), l2 && l2.forYou); }

T0 = 'The owner\'s answers of 31 December';
{ // "Only when they eat it (Recommended)": a plate opened from "Also for lunch" and never logged starts no rest, and is a small sign of liking
  const look = (d, title, hr) => ev(d, 'lunch', 'chosen', { title, main: title.split(' with ')[0] }, hr), D = 'bhindi sabzi', P = 'paneer bhurji';
  for (const [dish, T] of [[D, 'Bhindi sabzi with roti'], [P, 'Paneer bhurji with roti']]) { const l = [look(10, T)], a = l.concat([had(10, 'lunch', T.split(' with '), {}, 13.6)]), key = rec(phone(l, 11, 'lunch'), 'm', dish);
    ok(dish + ': only looked at, it does not rest', [10.9, 11, 12, 14].every(d => !blocked(phone(l, Math.floor(d), 'lunch'), dish)) && learnGap(key, phone(l, 11, 'lunch').R, 'a', LEARNING_PARAMS).since === Infinity, key);
    ok(dish + ': and it may come back the next day', reply(phone(l, 11, 'lunch'), [plate(T.split(' with ').concat('Salad'))]).meals.length === 1);
    ok(dish + ': looked at and then eaten, it rests', blocked(phone(a, 11, 'lunch'), dish) && reply(phone(a, 11, 'lunch'), [plate(T.split(' with ').concat('Salad'))]).meals.length === 0); }
  const x = phone([look(10, 'Bhindi sabzi with roti')], 11, 'lunch'), y = phone([had(10, 'lunch', ['Bhindi sabzi', 'Roti'])], 11, 'lunch'), lk = learnLiked(rec(x, 'm', D), 'lunch'), ea = learnLiked(rec(y, 'm', D), 'lunch');
  ok('a look is a smaller sign than a meal eaten, and more than none', lk > 0.5 && lk < ea, [lk, ea]);
  ok('three looks do not make a favourite or a dish this home has', (z => { const h = rec(z, 'm', D); return !learnGap(h, z.R, 'a', LEARNING_PARAMS).fav && learnDays(h, 90) === 0 && !z.L.learned; })(phone([2, 5, 8].map(d => look(d, 'Bhindi sabzi with roti')), 11, 'lunch')));
  ok('opened again after "Next plate" and not logged: the pass-over stands; logged, it is cleared', (l => rec(phone(l, 11, 'lunch'), 'm', D).state === 'pass1' && rec(phone(l.concat([had(10, 'lunch', ['Bhindi sabzi', 'Roti'], {}, 13.6)]), 11, 'lunch'), 'm', D).state === 'normal')([pass(10, 'lunch', 'Bhindi sabzi with roti', 13), look(10, 'Bhindi sabzi with roti', 13.1)]));
  // "Yes, same rules (Recommended)": swaps and one-tap changes hold back the foods the planned plates hold back
  const base = plate(['Moong dal', 'Rice', 'Lauki sabzi']), late = phone([], 20, 'dinner', {}, 22), early = phone([], 20, 'dinner', {}, 20), br = (z, f, at = 0) => swapBreaks(base, at, f, z.L, offAt(z.f, z.L.meal));
  ok('10 pm: no paneer, rajma or fried swap; soft dal stays', ['Paneer bhurji', 'Rajma curry', 'Fish fry'].every(f => br(late, f)) && !br(late, 'Masoor dal') && !br(late, 'Jowar roti', 1));
  ok('10 pm: nor added by a one-tap change', br(late, 'Paneer cubes', -1) && !br(late, 'Curd', -1)); ok('8 pm: all of them open', ['Paneer bhurji', 'Rajma curry', 'Fish fry', 'Masoor dal'].every(f => !br(early, f)));
  const thu = phone([5, 12, 19].map(d => had(d, 'lunch', ['Masoor dal', 'Rice'])).concat([had(3, 'dinner', ['Egg curry', 'Roti']), had(7, 'lunch', ['Chicken curry', 'Rice']), had(17, 'dinner', ['Egg bhurji', 'Roti'])]), 26, 'lunch');
  ok('a vegetarian Thursday: no egg or chicken, as a swap or added', thu.L.activeTimeFlags.learnedVegWeekday && br(thu, 'Egg bhurji') && br(thu, 'Chicken curry') && br(thu, 'Boiled egg', -1) && !br(thu, 'Tofu bhurji'));
  const rest = phone([had(18, 'lunch', ['Paneer bhurji', 'Roti']), had(19, 'lunch', ['Bhindi sabzi', 'Roti'])], 20, 'lunch');
  ok('a dish at rest is no swap', br(rest, 'Paneer bhurji') && swapBreaks(plate(['Lauki sabzi', 'Rice'], { groups: ['greens', 'carbs'] }), 0, 'Bhindi sabzi', rest.L, []) && !br(rest, 'Tofu bhurji'));
  ok('the plate under it is not judged, and with no summary nothing is held', !swapBreaks(plate(['Paneer bhurji', 'Rice', 'Salad']), 1, 'Jowar roti', late.L, []) && !swapBreaks(base, 0, 'Paneer bhurji', null, [])); }

T0 = 'The build audit of 31 December';
{ // fix 1: a chicken plate only opened on a Thursday does not end the vegetarian Thursday, and a dal plate only opened does not make one
  const veg = [5, 12, 19].map(d => had(d, 'lunch', ['Masoor dal', 'Rice'])), other = [had(3, 'dinner', ['Egg curry', 'Roti']), had(7, 'lunch', ['Chicken curry', 'Rice']), had(17, 'dinner', ['Egg bhurji', 'Roti'])], look = (d, m, t, hr) => ev(d, m, 'chosen', { title: t, main: t.split(' with ')[0], containsAnimal: /chicken/i.test(t) ? 'meat_fish' : 'none' }, hr), thu = l => phone(l, 26, 'lunch').L.activeTimeFlags.learnedVegWeekday;
  ok('a chicken plate only opened leaves the Thursday vegetarian', thu(veg.concat(other)) && thu(veg.concat(other, [look(12, 'dinner', 'Chicken curry with rice')])) && !thu(veg.concat(other, [had(12, 'dinner', ['Chicken curry', 'Rice'])])));
  ok('three dal plates only opened do not make one', !thu(other.concat([5, 12, 19].map(d => look(d, 'lunch', 'Masoor dal with rice')))));
  // fix 2: the vegetarian protein foods, under their regional names
  ok('high protein: pulses, sprouts, thick dals, chilla, and curd as the dish itself', ['sprouted moong chaat', 'matki usal with jowar bhakri', 'kala chana sundal', 'rajma with rice', 'chole with roti', 'cowpea (alasande) curry', 'chawli usal', 'toor dal tadka with rice', 'masoor amti with jowar bhakri', 'varan with rice', 'dalma with rice', 'palak dal with roti', 'besan chilla with mint chutney', 'moong chilla', 'dahi', 'a bowl of curd', 'moong dal khichdi', 'pesarattu with coconut chutney', 'besan pithla with jowar bhakri', 'steamed dhokla', 'salted chana sattu drink', 'roasted peanuts with cucumber', 'whole moong shaak', 'bottle gourd kootu', 'ridge gourd dal', 'moong dal (parippu) curry'].every(highPro));
  ok('and not every dish', ['bhindi sabzi with roti', 'tomato rasam with rice', 'vegetable poha', 'idli with vegetable sambar', 'ragi rotti with greens', 'guava', 'vegetable dalia with curd', 'methi paratha with curd', 'guava with curd', 'curd rice', 'vegetable upma with peanuts', 'moong dal rasam'].every(f => !highPro(f)));
  ok('after 9:30 pm the heavy pulses still go', ['rajma with rice', 'chole with roti', 'chawli usal'].every(lateHeavy));
  const low = [8, 9, 10, 11, 12, 13].flatMap(d => [had(d, 'lunch', ['Lauki sabzi', 'Roti'], { protein: 7 }), had(d, 'dinner', ['Palak paneer', 'Roti'], { protein: 26 })]), lp = phone(low, 14, 'lunch', { diet: 'veg' });
  ok('a vegetarian whose lunch is low in protein: a plate is built on one of them, paneer at rest', lp.f.slotProtein.lunch < lp.f.slotProtein.dinner && lp.briefs.some(b => b && highPro(b) && !HIGHPRO.test(b)) && !/paneer/.test(lp.briefs.join()), [lp.f.slotProtein, lp.b]);
  // fix 4: "the dishes you usually have" needs the plate's own dish on two days or more
  const base = [3, 5, 7].map(d => had(d, 'lunch', ['Toor dal', 'Roti'])), say = l => { const x = phone(l, 24, 'lunch', { diet: 'veg' }), a = x.b.plate1Anchor, m = reply(x, [plate([a, 'Roti', 'Salad'])]).meals[0]; return [a, x.L.learned, x.L.often, !!m && m.forYou.startsWith('Built around the dishes you usually have at lunch.')]; };
  const once = say(base.concat([had(9, 'lunch', ['Bhindi sabzi', 'Roti'])])), twice = say(base.concat([had(2, 'lunch', ['Bhindi sabzi', 'Roti']), had(9, 'lunch', ['Bhindi sabzi', 'Roti'])]));
  ok('eaten on one day: planned, and not called usual', /bhindi/i.test(once[0]) && once[1] && !once[2] && !once[3], once); ok('eaten on two days: said', /bhindi/i.test(twice[0]) && twice[1] && twice[2] && twice[3], twice);
  ok('an older page that does not say how often: not called usual', readLearn((L => { delete L.often; return L; })(J(phone(base, 24, 'lunch').L))).v.often === false); }

T0 = 'The plate is named after its home dish';
{ // "Yes, home dish first (Recommended)" (owner, 31 Dec). The foods are from the live test plates of that day
  const x = phone([], 20, 'lunch'), L = (...b) => Object.assign(J(x.L), { plateBriefs: { plate1Anchor: b[0] || null, plate2Anchor: b[1] || null, plate3Anchor: b[2] || null } }), it = s => s.split(', ').map(q => ({ group: { p: 'protein', c: 'carbs', g: 'greens', o: 'other' }[q[0]], food: q.slice(2) })), nm = (b, s) => { const m = nameByDish({ title: 'before', items: it(s) }, L(b)); return [m.title, mainOfPlate(m)]; };
  for (const [b, s, title, dish] of [
    ['cabbage poriyal', 'g:Cabbage Poriyal, p:Boiled Eggs, c:Steamed Rice, p:Plain Curd, o:Tomato Rasam', 'Cabbage Poriyal with steamed rice', 'Cabbage Poriyal'],
    ['moong dal khichdi', 'c:Moong Dal Khichdi, p:Curd, p:Boiled Soya Chunks, g:Cucumber Salad', 'Moong Dal Khichdi with curd', 'Moong Dal Khichdi'],
    ['lemon poha (avalakki) with roasted chana', 'c:Lemon Poha, p:Roasted Bengal Gram, p:Plain Curd, o:Sliced Cucumber', 'Lemon Poha with roasted bengal gram', 'Lemon Poha'],
    ['idli', 'c:Steamed Idli, p:Mixed Vegetable Sambar, p:Pan Sauteed Paneer', 'Steamed Idli with mixed vegetable sambar', 'Steamed Idli'],
    ['begun bhaja', 'p:Soya chunks tarkari, c:Atta ruti, g:Tawa begun bhaja', 'Tawa begun bhaja with atta ruti', 'Tawa begun bhaja'],
    // a plain dal has no rest of its own, so the name says the dal and the log keeps the sabzi the turn was given to
    ['toor dal tadka with rice, bhindi sabzi and salad', 'p:Toor Dal Tadka, c:Steamed White Rice, g:Bhindi Sabzi, p:Tawa Paneer', 'Toor Dal Tadka with steamed white rice', 'Bhindi Sabzi'],
    [null, 'c:Steamed Rice, g:Cucumber Salad, g:Lauki Sabzi, p:Tawa Paneer', 'Lauki Sabzi with steamed rice', 'Lauki Sabzi']]) { const r = nm(b, s); ok(title, r[0] === title && r[1] === dish, r); }
  ok('a long name keeps the dish alone, within 70 letters', (r => r[0].length <= 70)(nm(null, 'g:' + 'Ridge Gourd And Bottle Gourd Palya With Fresh Coconut, c:Steamed Hand Pounded Red Rice')));
  ok('the dish swapped off the plate is not the dish logged', mainOfPlate({ dish: 'Begun bhaja', items: it('p:Tofu bhurji, c:Ruti') }) === 'Tofu bhurji');
  // "Next plate" on it passes over the home dish, and a second try of a dish passed over twice is seen as one
  const q = phone([had(3, 'lunch', ['Cabbage sabzi', 'Roti'])], 14, 'lunch'), rq = reply(q, [plate(['Cabbage sabzi', 'Paneer cubes', 'Roti'], { groups: ['greens', 'protein', 'carbs'], grain: 'Roti' })]).meals[0]; ok('through the check of a reply', !!rq && rq.title === 'Cabbage sabzi with roti' && rq.dish === 'Cabbage sabzi', rq && [rq.title, rq.dish]);
  const ty = reply(q, [plate(['Cabbage sabzi', 'Paneer cubes', 'Roti'], { groups: ['greens', 'protein', 'carbs'], grain: 'Roti' })], 'cabbage').meals[0]; ok('a typed ask keeps the name it had', !!ty && ty.title === 'Paneer cubes with roti' && !ty.dish, ty && ty.title); }

T0 = 'Screen review, round 72';
{ // 1. "dishes you have often": two days or more, and the plate's own dish on it, not one word in common
  const base = [3, 5, 7].map(d => had(d, 'lunch', ['Toor dal', 'Roti'])), tag = (l, foods, o) => { const x = phone(l, 24, 'lunch', { diet: 'veg' }), q = x.ask(), r = reply(x, [plate(foods || [x.b.plate1Anchor, 'Roti', 'Salad'], o)]), m = r.meals[0]; return [/\[home_usual\]/.test(q.prompt), !!m && m.planned.indexOf('home_usual') >= 0]; };
  const one = base.concat([had(9, 'lunch', ['Lauki sabzi', 'Roti'])]), two = one.concat([had(2, 'lunch', ['Lauki sabzi', 'Roti'])]).sort((a, b) => a.t - b.t);
  ok('logged on one day: no tag, on the wait card or the plate', tag(one).join() === 'false,false', tag(one)); ok('logged on two days: the tag', tag(two).join() === 'true,true', tag(two));
  const pd = base.concat([2, 9].map(d => had(d, 'lunch', ['Palak dal', 'Roti']))).sort((a, b) => a.t - b.t); ok('palak dal had often: khichdi with spinach is not it', tag(pd, ['Moong dal khichdi', 'Steamed spinach', 'Roti'], { groups: ['carbs', 'greens', 'carbs'], grain: 'Roti' }).join() === 'true,false', tag(pd, ['Moong dal khichdi', 'Steamed spinach', 'Roti'], { groups: ['carbs', 'greens', 'carbs'], grain: 'Roti' })); ok('palak dal itself is', tag(pd, ['Palak dal', 'Roti', 'Salad']).join() === 'true,true', tag(pd, ['Palak dal', 'Roti', 'Salad']));
  // the sentence "Built around the dishes you usually have" is for the plate built on that dish, not for one that has it as the side (round 73, c1)
  { const L = two, x = phone(L, 24, 'lunch', { diet: 'veg' }), a = x.b.plate1Anchor, r = reply(x, [plate([a, 'Roti', 'Salad']), plate(['Rajma', 'Roti', a])]).meals.map(m => [m.title, m.forYou.startsWith('Built around the dishes you usually have at lunch.'), m.planned.indexOf('home_usual') >= 0]); ok('the plate built on the usual sabzi says so, a rajma plate with it beside does not, in the sentence or the tag', /lauki/i.test(a) && r.length === 2 && r[0][1] && r[0][2] && /^rajma/i.test(r[1][0]) && !r[1][1] && !r[1][2], [a, r]); }
  // 2. each plate under its own dish, and no two under one name while they hold another
  const x = phone([], 20, 'lunch'), nm = (b, ps) => { const L = Object.assign(J(x.L), { plateBriefs: { plate1Anchor: b[0] || null, plate2Anchor: b[1] || null, plate3Anchor: b[2] || null } }), out = { meals: ps.map(s => ({ title: 'before', items: s.split(', ').map(q => ({ group: { p: 'protein', c: 'carbs', g: 'greens', o: 'other' }[q[0]], food: q.slice(2) })) })) }; namedByDish(out, L); return out.meals.map(m => m.title + ' / ' + mainOfPlate(m)); };
  const same = (name, got, want) => ok(name, got.join('; ') === want.join('; '), got);
  same('a kadhi with the sabzi of plate 1', nm(['beans sabzi', 'rajma', 'vegetable kadhi with rice and beans sabzi'], ['g:Beans sabzi, p:Masoor dal, c:Roti', 'p:Rajma, g:Beans sabzi, c:Roti', 'p:Vegetable kadhi, c:Steamed rice, g:Beans sabzi']), ['Beans sabzi with roti / Beans sabzi', 'Rajma with roti / Rajma', 'Vegetable kadhi with steamed rice / Vegetable kadhi']);
  same('plates in another order', nm(['beans sabzi', 'rajma', null], ['p:Rajma, g:Beans sabzi, c:Roti', 'g:Beans sabzi, p:Masoor dal, c:Roti']), ['Rajma with roti / Rajma', 'Beans sabzi with roti / Beans sabzi']);
  same('two plates with one dal: the second by its sabzi', nm(['moong dal with roti and lauki sabzi', 'moong dal with rice and cabbage peas sabzi'], ['p:Moong dal, g:Lauki sabzi, c:Roti', 'p:Moong dal, g:Cabbage peas sabzi, c:Steamed rice']), ['Moong dal with roti / Lauki sabzi', 'Cabbage peas sabzi with steamed rice / Cabbage peas sabzi']);
  same('a plate with no dish of the app beside one that has it', nm(['beans sabzi'], ['p:Masoor dal, g:Beans sabzi, c:Roti', 'g:Beans sabzi, p:Tofu bhurji, c:Roti']), ['Beans sabzi with roti / Beans sabzi', 'Tofu bhurji with roti / Tofu bhurji']);
  // 3. none of the app's dishes on the plate: the name does not start with a side
  for (const [s, w] of [['p:Curd, c:Vegetable poha', 'Vegetable poha with curd'], ['p:Buttermilk, c:Moong dal khichdi', 'Moong dal khichdi with buttermilk'], ['g:Kachumber, c:Steamed rice, p:Tofu bhurji', 'Tofu bhurji with steamed rice'], ['p:Low-fat curd, g:Cucumber raita, g:Lauki sabzi, c:Roti', 'Lauki sabzi with roti'],
    ['p:Majjige huli, g:Beans palya, c:Steamed rice', 'Majjige huli with steamed rice'], ['c:Curd rice, p:Roasted chana', 'Curd rice with roasted chana'], ['o:Lemon wedge, p:Sprouted moong salad', 'Sprouted moong salad with lemon wedge']]) ok(w, nm([], [s])[0].startsWith(w + ' / '), nm([], [s])); }

T0 = 'The longer dish lists';
{ // 155 written on 31 Dec at the owner's word, all 240 checked by Gemini on 1 Jan 2027. The least each list holds for each client is what Gemini's table leaves, so a later change cannot thin a list unseen
  const fit = (l, leave, health) => l.filter(d => { const p = { diet: 'veg', leave: leave || [], health: health || 'none' }; return !crosses(d, p) && !dishNotFor(d, p); }), TWICE = { chana_roasted: 1, makhana_roasted: 1 };   // Gemini's own lines: two or three snacks in a list stand on roasted chana, two on makhana
  for (const r of 'snwe') { const seen = {}; for (const m of ['breakfast', 'lunch', 'dinner', 'snack']) { const l = HOMEDISH[r][m], v = fit(l), g = slotGroup(m); seen[g] = seen[g] || {};
    const c = [l.length, v.length, fit(l, ['dairy']).length, fit(l, ['nut']).length, fit(l, ['wheat']).length, fit(l, ['wheat', 'dairy']).length, fit(l, [], 'diabetes').length, v.filter(d => !soaked(d) && dishTier(mainOf(d)) < 3).length];
    ok(r + ' ' + m + ': enough dishes', c[0] === 15 && [13, 10, 8, 7, 7, 11, 9].every((x, i) => c[i + 1] >= x), c);
    const twice = l.filter(d => { const k = learnKey(learnName(mainOf(d))), t = seen[g][k]; seen[g][k] = 1; return t && !(m === 'snack' && TWICE[k]) || !learnName(mainOf(d)) || supp(d); }); ok(r + ' ' + m + ': no name that hides curd', l.every(d => !/koshimbir|ambali/i.test(d)), l); ok(r + ' ' + m + ': no dish twice', twice.every(d => d === 'dalma with ruti and salad'), twice);
    if (m === 'breakfast') ok(r + ': 4 or more quick breakfasts', v.filter(d => !slowBreakfast(d, false)).length >= 4); if (m === 'dinner') ok(r + ': 11 or more open after 9:30 pm', v.filter(d => !lateHeavy(d) && !soaked(d)).length >= 11); } }
  // Gemini's table, line by line: what the app takes each of these for
  for (const [d, w] of [['foxtail millet upma with beans and carrot', 'slow'], ['roasted peanuts with cucumber', 'protein'], ['boiled peanuts with lemon', 'protein'],
    ['tomato rasam with rice, greens and curd', 'no protein'], ['egg roast with chapati and cabbage poriyal', 'late'], ['guava with curd', 'no protein'],
    ['lauki chana dal with roti and salad', 'late, soak'], ['masoor dal khichdi with cucumber salad', 'protein'], ['chana dal amti with rice and cabbage bhaji', 'soak'],
    ['dudhi chana dal with rotli and kachumber', 'soak'], ['whole moong shaak with rotli and salad', 'protein'], ['masoor dal khichdi with kachumber', 'protein'],
    ['guava with plain curd', 'no protein'], ['moong dal khichuri with beans', 'protein'], ['egg curry with ruti and lau ghonto', 'late'],
    ['masoor dal khichuri with cauliflower', 'protein'], ['lau chana dal with ruti and cucumber salad', 'late, soak']]) {
    const all = [].concat(...Object.values(HOMEDISH).map(x => [].concat(...Object.values(x)))), is = { slow: slowBreakfast(d, false), protein: highPro(d), 'no protein': !highPro(d), late: lateHeavy(d), soak: soaked(d) }; ok(d + ': ' + w, all.includes(d) && w.split(', ').every(x => is[x])); }
  const listed = {}; Object.values(HOMEDISH).forEach(x => Object.values(x).forEach(l => l.forEach(d => { listed[d] = 1; }))); const lost = Object.keys(NOTFOR).filter(d => !listed[d]); ok('every dish held back from someone is on a list', !lost.length && Object.keys(NOTFOR).length === 22, lost);
  const who = (d, leave, health, diet) => dishNotFor(d, { diet: diet || 'veg', leave: leave || [], health: health || 'none' });
  ok('ruti with cholar dal: not without wheat, milk or nuts, not with diabetes, not for a vegan, else yes', ['wheat', 'dairy', 'nut'].every(k => who('ruti with cholar dal', [k])) && who('ruti with cholar dal', [], 'diabetes') && who('ruti with cholar dal', [], 'none', 'vegan') && !who('ruti with cholar dal') && !who('ruti with cholar dal', ['soya']));
  ok('chicken rassa is offered without nuts again (Gemini, second check)', !who('chicken rassa with jowar bhakri and cucumber salad', ['nut'], 'none', 'nonveg') && Object.values(HOMEDISH).some(x => x.lunch.includes('chicken rassa with jowar bhakri and cucumber salad')));
  // Gemini's 21 swaps (second check, 1 Jan 2027): each new line is on its list, serves a client with diabetes and one who leaves out wheat, milk or nuts, needs no soaking, and has a name of its own on that list
  for (const [r, m, d] of [['s', 'breakfast', 'ragi idli with vegetable sambar'], ['s', 'snack', 'steamed banana stem (vazhaithandu) poriyal with grated coconut'], ['s', 'snack', 'besan and spinach chilla strips with tomato chutney'], ['s', 'snack', 'warm tomato and toor dal rasam soup with cucumber'],
    ['s', 'snack', 'raw mango, cucumber and carrot salad with roasted sesame'], ['s', 'snack', 'guava slices with lemon and roasted pumpkin seeds'], ['n', 'breakfast', 'jowar and methi rotti with tomato chutney'], ['n', 'breakfast', 'grated lauki and besan chilla with coriander mint chutney'],
    ['n', 'snack', 'besan and coriander chilla strips with coriander mint chutney'], ['n', 'snack', 'warm spinach and masoor dal soup with lemon'], ['n', 'snack', 'guava and cucumber salad with roasted pumpkin seeds'], ['n', 'snack', 'pan-toasted soya tofu cubes with cucumber and lemon'],
    ['w', 'breakfast', 'bajra and methi rotti with tomato chutney'], ['w', 'snack', 'besan and coriander pudla strips with coriander mint chutney'], ['w', 'snack', 'warm tomato and masoor dal saar with cucumber'], ['w', 'snack', 'guava slices with lemon and roasted sesame'],
    ['w', 'snack', 'pan-toasted soya tofu cubes with cucumber and lemon'], ['w', 'snack', 'roasted makhana with cucumber and tomato'], ['e', 'snack', 'besan and onion chilla strips with cucumber'], ['e', 'snack', 'warm masoor dal and tomato soup with lemon'], ['e', 'snack', 'guava slices with lemon and roasted pumpkin seeds']]) {
    const l = HOMEDISH[r][m], k = x => learnKey(learnName(mainOf(x))); ok(r + ' ' + m + ': ' + d, l.includes(d) && ['wheat', 'dairy', 'nut'].every(x => !crosses(d, { diet: 'veg', leave: [x] }) && !who(d, [x])) && !who(d, [], 'diabetes') && !soaked(d) && l.filter(x => k(x) === k(d)).length === 1); }
  // and the marks it gave them: good protein, quick on a weekday, or none
  for (const d of ['besan and spinach chilla strips with tomato chutney', 'grated lauki and besan chilla with coriander mint chutney', 'besan and coriander chilla strips with coriander mint chutney', 'warm spinach and masoor dal soup with lemon', 'pan-toasted soya tofu cubes with cucumber and lemon',
    'besan and coriander pudla strips with coriander mint chutney', 'warm tomato and masoor dal saar with cucumber', 'besan and onion chilla strips with cucumber', 'warm masoor dal and tomato soup with lemon']) ok(d + ': good protein', highPro(d));
  for (const [d, south] of [['ragi idli with vegetable sambar', true], ['jowar and methi rotti with tomato chutney'], ['grated lauki and besan chilla with coriander mint chutney'], ['bajra and methi rotti with tomato chutney']]) ok(d + ': quick on a weekday', !slowBreakfast(d, false, !!south));
  for (const d of ['steamed banana stem (vazhaithandu) poriyal with grated coconut', 'raw mango, cucumber and carrot salad with roasted sesame', 'guava slices with lemon and roasted pumpkin seeds', 'guava and cucumber salad with roasted pumpkin seeds', 'guava slices with lemon and roasted sesame', 'roasted makhana with cucumber and tomato']) ok(d + ': no mark', !highPro(d));
  { const L = { plateBriefs: { plate1Anchor: 'ven pongal with vegetable sambar' } }; ok('the server drops such a brief too', briefOf(L, 'plate1Anchor', { diet: 'veg', leave: ['nut'], health: 'none' }) === '' && briefOf(L, 'plate1Anchor', { diet: 'veg', leave: [], health: 'none' }) !== ''); }
  T0 = 'Gemini\'s rules of the second check';
  // the key is what stands before "with", not a garnish after it
  for (const [d, k] of [['spiced buttermilk with roasted chana', 'spiced buttermilk'], ['cucumber and carrot salad with roasted chana', 'cucumber and carrot salad'], ['roasted chana with buttermilk', 'roasted chana'], ['guava slices with lemon and roasted sesame', 'guava slices'],
    ['toor dal with rice and bottle gourd palya', 'bottle gourd palya'], ['ruti with cholar dal', 'cholar dal'], ['idli with vegetable sambar', 'idli']]) ok(d + ' rests as ' + k, mainOf(d) === k, mainOf(d));
  { const x = phone([had(10, 'snack', ['Spiced buttermilk', 'Roasted chana'])], 12, 'snack', { region: 's', diet: 'veg' }), no = d => x.L.hardBlockedMains.some(n => restsWith(mainOf(d), n)); ok('roasted chana eaten beside buttermilk does not rest the two lines that have it as a garnish', blocked(x, 'Roasted chana') && !no('spiced buttermilk with roasted chana') && !no('cucumber and carrot salad with roasted chana'), x.L.hardBlockedMains); }
  // a chilla with another vegetable or flour is another dish
  for (const [f, n, w] of [['Besan chilla', 'besan chilla', true], ['Besan chilla strips', 'besan chilla', true], ['Besan and palak chilla', 'besan chilla', false], ['Grated lauki and besan chilla', 'besan chilla', false], ['Bajra and besan chilla', 'besan chilla', false], ['Moong dal and methi chilla', 'moong dal chilla', false], ['Moong dal chilla', 'moong dal chilla', true], ['Besan chilla', 'besan and palak chilla', false], ['Paneer bhurji with capsicum', 'paneer bhurji', true]]) ok(f + (w ? ' rests with ' : ' does not rest with ') + n, restsWith(f, n) === w);
  { const x = phone([had(9, 'breakfast', ['Besan chilla', 'Mint chutney'])], 12, 'breakfast', { region: 'n', diet: 'veg' }), r = reply(x, [plate(['Besan chilla', 'Curd']), plate(['Besan and palak chilla', 'Curd'])]); ok('a besan chilla at rest: its plate goes, the palak chilla stays', r.meals.length === 1 && /palak/i.test(r.meals[0].items[0].food), r.meals.map(m => m.title)); }
  // an upma named after another grain is no wheat dish; an upma with no grain in its name is semolina and stays one
  const noWheat = { diet: 'veg', leave: ['wheat'] }; for (const d of ['foxtail millet upma with beans and carrot', 'barnyard millet (sama) upma with peas and carrot', 'oats upma with vegetables', 'Chirer (flattened rice) upma', 'Ragi upma']) ok(d + ': no wheat', !crosses(d, noWheat));
  for (const d of ['Vegetable upma', 'Upma', 'Rava upma', 'Oats rava upma', 'Semiya upma', 'Broken wheat upma', 'Bread upma', 'Millet dosa with upma', 'Oats upma (rava)', 'Rava uppittu']) ok(d + ': wheat', crosses(d, noWheat));
  // quick on a weekday: where the batter is made ahead for the week, and the lines Gemini named
  const quick = (r, d) => HOMEDISH[r].breakfast.includes(d) && !slowBreakfast(d, false, r === 's'); ok('South: the five with ready batter', ['idli', 'dosa', 'ragi idli', 'ragi dosa', 'onion and tomato uttapam'].every(d => quick('s', d + ' with vegetable sambar')) && HOMEDISH.s.breakfast.filter(d => !slowBreakfast(d, false, true)).length === 9); ok('East: idli as before', slowBreakfast('idli with vegetable sambar', false, false));
  ok('West: ghavan, ragi and besan chilla, bajra and methi rotti; North: jowar and methi rotti', ['rice ghavan (instant rice crepe) with coconut chutney', 'nachni (ragi) and besan chilla with tomato chutney', 'bajra and methi rotti with tomato chutney'].every(d => quick('w', d)) && quick('n', 'jowar and methi rotti with tomato chutney') && slowBreakfast('ragi rotti with greens', false, true));
  { const a = phone([], 12, 'breakfast', { region: 's', diet: 'veg' }).ask().prompt, b = phone([], 12, 'breakfast', { region: 'n', diet: 'veg' }).ask().prompt; ok('the AI is told that ready batter is fine, in the South only', /batter kept ready in the fridge is fine/.test(a) && !/batter kept ready/.test(b)); }
  // after 9:30 pm: no sprouts; a paneer, rajma, chole or mutton at rest is not slipped in as a side
  { const x = phone([had(8, 'lunch', ['Paneer bhurji', 'Roti'])], 12, 'dinner', { diet: 'veg' }, 22.2), q = x.ask().prompt, r = reply(x, [plate(['Moong sprouts', 'Roti', 'Salad']), plate(['Moong dal', 'Roti', 'Lauki sabzi'])]); ok('late: a plate with sprouts goes', r.meals.length === 1 && !/sprout/i.test(r.meals[0].title), r.meals.map(m => m.title)); ok('the AI is told both', /sprouts raw or steamed/.test(q) && /- At rest in every form, so not as cubes, a small side or a topping on another plate either: paneer/.test(q), q.slice(q.indexOf('THE THREE PLATES'), q.indexOf('THE THREE PLATES') + 1500)); }
  ok('no paneer at rest, no such line', !/At rest in every form/.test(phone([], 12, 'lunch').ask().prompt));
  // the two lines for the AI
  ok('diabetes: no added sugar or jaggery', /no added sugar or jaggery in any dish/.test(phone([], 12, 'lunch', { health: 'diabetes', meds: 'no' }).ask().prompt) && !/no added sugar or jaggery/.test(phone([], 12, 'lunch').ask().prompt));
  ok('no nuts: no peanut powder in a salad or bhaji', /No peanuts or crushed peanut powder in any salad or bhaji/.test(phone([], 12, 'lunch', { leave: ['nut'] }).ask().prompt) && !/crushed peanut powder/.test(phone([], 12, 'lunch').ask().prompt));
  T0 = 'The longer dish lists';
  // 30 days of four meals each, for the clients whose lists were too short (Gemini's root cause, 1 Jan): no brief breaks a rule, and few plates are left without one
  for (const [name, leave, health, most] of [['no wheat', ['wheat'], 'none', 3], ['no nuts', ['nut'], 'none', 6], ['no wheat and no milk', ['wheat', 'dairy'], 'none', 10], ['diabetes', [], 'diabetes', 4]]) { let none = 0, asked = 0, broke = 0; const p = { region: 's', diet: 'veg', leave, health };
    for (const r of 'snwe') { const evs = []; p.region = r; for (let d = 1; d <= 30; d++) for (const m of ['breakfast', 'lunch', 'snack', 'dinner']) { const x = phone(evs, d, m, Object.assign({}, p), m === 'dinner' && d % 5 === 0 ? 22 : null), b = x.briefs; asked++; if (b.some(q => !q)) none++; if (b.some(q => q && (crosses(q, p) || dishNotFor(q, p)))) broke++; const e = b[d % 3] || b[0]; if (e) evs.push(had(d, m, parts1(e))); } }
    ok('30 days, ' + name + ': no dish that breaks it, few plates without one', asked === 480 && !broke && none <= most, [none, asked, broke]); }
  // 30 days of three meals each, eating what is planned: no plate is left without a dish
  let none = 0, asked = 0; for (const r of 'snwe') for (const leave of [[], ['dairy']]) { const evs = []; for (let d = 1; d <= 30; d++) for (const m of ['breakfast', 'lunch', 'dinner']) { const x = phone(evs, d, m, { region: r, diet: 'veg', leave }, m === 'dinner' && d % 5 === 0 ? 22 : null), b = x.briefs; asked++; if (b.some(q => !q)) none++; const e = b[d % 3] || b[0]; if (e) evs.push(had(d, m, parts1(e).concat(m === 'breakfast' ? [] : ['Roti']))); } }
  ok('30 days, vegetarian and without milk foods: every plate has a dish', asked === 720 && none === 0, [none, asked]); }

for (const k of Object.keys(per)) console.log(`${per[k][1] ? 'FAIL' : 'PASS'}  ${k}: ${per[k][0] - per[k][1]} of ${per[k][0]}`);
console.log(`${page}: ${n - bad} of ${n} ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
