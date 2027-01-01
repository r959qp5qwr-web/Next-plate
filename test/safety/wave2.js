// Wave 2 of the release audit fixes (owner, 26 Dec: "Go."), step B, on the built page's np-core, the code the server runs.
//   F04: what an item is made of (made_with) can hold a plate back, never let one through; a live reply without it is not offered.
//   F21 to F24: a one-tap change does what its button says, by the plate's own figures; the food it takes off is on the plate and is never a grain.
//   F28: a swap stays within 15 % of the plate's calories (25 kcal on a small plate).
// step C (F19, F20, F48, F50): each region's home dishes by meal, dish families, the soaking line, and the USDA table, which changes nothing until the dietitian's limits are filled.
// step E (F02, F08, F10, F12, F14, F33): the slots that wait for Sheets A and B are empty and change nothing; filled with test values, each does only what it is for. The test values are not clinical figures.
// usage: node test/safety/wave2.js [hosted/v6/index.min.html]
const fs = require('fs'), vm = require('vm'), path = require('path');
const page = fs.readFileSync(process.argv[2] || path.join(__dirname, '../../hosted/v6/index.min.html'), 'utf8');
const A = { console }; vm.createContext(A); vm.runInContext(page.split('<script id="np-core">')[1].split('</script>')[0], A);
const J = x => JSON.parse(JSON.stringify(x)); let n = 0, bad = 0;
const is = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`FAIL ${name}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); } };
const BASE = { goal: 'hold', focus: 'none', diet: 'nonveg', health: 'none', meds: 'no', region: 's', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low', done: true };
const D0 = { deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 };
const plate = (o) => Object.assign({ title: 'Toor dal with rice', prepMinutes: 30, contains: ['grain', 'root_veg'], items: [
  { food: 'Toor dal', made_with: 'toor dal, tomato, sunflower oil', grams: 200, group: 'protein', contains: ['plain'] },
  { food: 'Steamed rice', made_with: 'rice', grams: 150, group: 'carbs', contains: ['grain'] },
  { food: 'Aloo fry', made_with: 'potato, sunflower oil', grams: 100, group: 'carbs', contains: ['root_veg'] },
  { food: 'Sliced cucumber', made_with: 'cucumber', grams: 80, group: 'greens', contains: ['plain'] }],
  grain: { food: 'Steamed rice', made_of: 'rice', grams: 150 }, kcal: 560, protein: 18, carbs: 88, fats: 15, fiber: 12, why: [], planned_around: [], taste: ['tangy', 'fresh'],
  swaps: { protein: [], base: [] }, alchemy: {} }, o);
const run = (o, prof, live) => { const pl = A.plan('meals', { profile: Object.assign({}, BASE, prof), ctx: { meal: 'lunch' } });
  const r = pl.check(J({ status: 'ok', refer_reason: 'none', meals: [plate(o)] }), live ? { live: true } : undefined); return (r.meals || [])[0] || null; };
const madeOf = (i, v) => { const p = plate(); if (v === undefined) delete p.items[i].made_with; else p.items[i].made_with = v; return { items: p.items }; };

// ---------- F04 ----------
is('F04 the plate is offered as it stands', !!run({}, {}, true), true);
for (const [prof, made, name] of [[{ leave: ['nut'] }, 'toor dal, groundnut oil, peanut', 'nuts'], [{ leave: ['dairy'] }, 'toor dal, ghee', 'dairy'], [{ leave: ['wheat'] }, 'toor dal, wheat flour', 'wheat'], [{ leave: ['soya'] }, 'toor dal, soy sauce', 'soya'],
  [{ diet: 'vegan' }, 'toor dal, curd', 'vegan'], [{ diet: 'veg' }, 'toor dal, chicken stock', 'vegetarian'], [{ diet: 'jain' }, 'toor dal, onion, garlic', 'Jain'], [{ health: 'diabetes' }, 'toor dal, jaggery', 'sweet with diabetes']]) {
  const base = prof.diet === 'jain' ? (o) => { const p = plate(o); p.items = p.items.filter(i => i.food !== 'Aloo fry'); p.contains = ['grain']; return p; } : (o) => plate(o);
  is(`F04 ${name}: the plate without it is offered`, !!run(base({}), prof, true), true);
  is(`F04 ${name}: named only in what the dal is made of, the plate is held`, !!run(base(madeOf(0, made)), prof, true), false); }
is('F04 a client who leaves nothing out still gets it', !!run(madeOf(0, 'toor dal, ghee, peanut'), {}, true), true);
is('F04 a supplement in the list holds the plate', !!run(madeOf(0, 'toor dal, protein powder'), {}, true), false);
is('F04 a clean list does not excuse the name', !!run({ items: [{ food: 'Paneer curry', made_with: 'tomato', grams: 150, group: 'protein', contains: ['plain'] }].concat(plate().items.slice(1)) }, { leave: ['dairy'] }, true), false);
is('F04 a clean list does not excuse the tag', !!run({ items: [{ food: 'White curry', made_with: 'tomato', grams: 150, group: 'protein', contains: ['dairy'] }].concat(plate().items.slice(1)) }, { leave: ['dairy'] }, true), false);
for (const [v, what] of [['', 'empty'], [' ', 'blank'], [7, 'a number'], [undefined, 'missing'], ['x'.repeat(300), 'too long']]) is(`F04 a live reply with a list that is ${what} is not offered`, !!run(madeOf(1, v), {}, true), false);
is('F04 an older recorded reply with no list is read as before', !!run(madeOf(1, undefined), {}), true);
is('F04 the list is not in the plate that is shown', /made_with|sunflower/.test(JSON.stringify(run({}, {}, true))), false);

// ---------- names used in Gujarat, Maharashtra, Bengal and the south (live check of 26 Dec: "Whole Wheat Rotli" was not read as a grain, so the plate lost its one-tap changes) ----------
is('regional grains are read as grains', ['Whole Wheat Rotli', 'Atta Ruti', 'Fulka', 'Bajra Rotla', 'Jowar Bhakri', 'Vegetable Chirer Pulao', 'Lemon Avalakki', 'Avalakki oggarane', 'Mandakki', 'Huggi', 'Shavige', 'Ragi balls', 'Paddu', 'Godi rotti'].filter(x => !A.isGrain(x)), []);
// 26 Dec, Wave 3: plates with "Usna Bhat" and "Lal Bhat" were held back for a person with diabetes, because the name of the rice was not known
// 26 Dec, Wave 3: the AI left the nuts off "Bisi bele bath" 5 times in 5, so a client who leaves out nuts was not told. The usual dishes are now on a list of their own
{ const br = (n, o, tags) => Array.from(A.dishBreaks(n, tags || ['grain'], Object.assign({}, BASE, o))).join(' '), NUT = { leave: ['nut'] };
  is('the client\'s own dish: nuts are named though the reply does not', ['Bisi bele bath', 'Bisibele bhath', 'Lemon rice', 'Chitranna', 'Puliyogare', 'Tamarind rice', 'Vangi bath', 'Sabudana khichdi', 'Sabudana vada', 'Kanda poha', 'Ven pongal', 'Veg kurma', 'Chicken korma', 'Shahi paneer', 'Paneer butter masala', 'Butter chicken', 'Malai kofta', 'Bagara baingan', 'Gajar ka halwa', 'Rice kheer', 'Semiya payasam', 'Besan ladoo', 'Rasmalai', 'Bhel puri', 'Poha and tea'].filter(n => !/You leave out nuts/.test(br(n, NUT))), []);
  is('dishes with no nuts get no such line', ['Dal rice', 'Masala dosa', 'Idli sambar', 'Curd rice', 'Rajma chawal', 'Plain dosa', 'Phulka and sabzi', 'Pav bhaji', 'Rasam rice', 'Steamed rice'].filter(n => /nuts/.test(br(n, NUT))), []);
  is('nor one typed without them', ['Poha without nuts', 'Nut free halwa', 'Lemon rice no nuts'].filter(n => /nuts/.test(br(n, NUT))), []);
  is('nor a client who eats nuts', /nuts/.test(br('Bisi bele bath', {})), false);
  is('a planned plate of such a dish is not held back for it', !!run({ title: 'Vegetable poha' }, NUT), true); }
is('regional rice names are read as rice', ['Usna Bhat', 'Steamed Usuna Rice', 'Atap Bhat', 'Lal Bhat', 'Sada Bhat', 'Steamed sonamasuri rice', 'Sona Masuri Rice', 'Sonamasoori Rice', 'Kolam Rice', 'Indrayani Rice', 'Ambemohar Rice', 'Ukda Chawal', 'Jain Moong Dal Khichuri'].filter(x => !A.isGrain(x)), []);
is('the same words on their own, or on another food, are not', ['Usna', 'Lal Shaak', 'Lal Saag', 'Sada Dahi', 'Jain Dal', 'Kolam', 'Lal Maas', 'Lal Cauliflower Rice', 'Jain Cauliflower Rice', 'Sada Shirataki Rice'].filter(x => A.isGrain(x)), []);
is('and other foods are not', ['Soya balls', 'Kadale kaalu', 'Kaalu huli', 'Bengali fish curry', 'Chana sundal', 'Khaman'].filter(x => A.isGrain(x)), []);
for (const [prof, l] of [[{ leave: ['wheat'] }, ['Rotli', 'Ruti', 'Porota', 'Khara bath', 'Godi rotti', 'Uppittu', 'Shavige payasa']], [{ leave: ['dairy'] }, ['Taak', 'Majjige huli', 'Tok doi', 'Chhanar dalna']], [{ leave: ['nut'] }, ['Kadalekai chutney', 'Shengdana chutney', 'Danyacha kut']],
  [{ diet: 'veg' }, ['Dim siddho', 'Rui jhal', 'Murgir jhol', 'Mamsa saaru', 'Meen kuzhambu', 'Motte roast']], [{ diet: 'jain' }, ['Kochu shaak', 'Kanda pohe', 'Batata bhaji']]])
  is(`F04 ${JSON.stringify(prof)}: regional names are held`, l.filter(x => !A.crosses(x, Object.assign({}, BASE, { diet: 'nonveg' }, prof))), []);
is('F19 fish, chicken and egg dishes count as those under their regional names', ['Meen kuzhambu with rice', 'Rui macher jhal with ruti', 'Dim kosha with ruti', 'Kombdi rassa with bhakri', 'Koli saaru with ragi mudde', 'Motte roast with chapati'].map(x => A.mainFamily(x)), ['fish', 'fish', 'egg', 'chicken', 'chicken', 'egg']);

// ---------- F21 to F24 ----------
const tap = (k, x, prof, o) => { const m = run(Object.assign({}, o, { alchemy: { [k]: Object.assign({ minutes: 30, grain_grams_after: 150, add_item: '', add_grams: 0, cut_item: '', cut_grams_after: 0, contains: ['plain'] }, D0, x) } }), prof); return m && m.alchemy[k] || null; };
const T = (name, want, ...a) => is(name, !!tap(...a), want);
const egg = { add_item: 'Boiled egg', add_grams: 100, contains: ['egg'] }, trimAloo = { cut_item: 'Aloo fry', cut_grams_after: 0 };
T('F23 protein: 12 g more, the aloo off, calories near', true, 'protein', { ...egg, ...trimAloo, deltaKcal: 10, deltaProtein: 11, deltaCarbs: -18, deltaFats: 4, deltaFiber: -2 });
is('a Gujarati plate keeps its one-tap change', !!tap('protein', { ...egg, ...trimAloo, grain_grams_after: 90, deltaKcal: 10, deltaProtein: 11, deltaCarbs: -18, deltaFats: 4, deltaFiber: -2 }, {}, { items: plate().items.map(i => i.food === 'Steamed rice' ? { food: 'Whole wheat rotli', made_with: 'whole wheat flour', grams: 90, group: 'carbs', contains: ['wheat', 'grain'] } : i), contains: ['wheat', 'grain', 'root_veg'], grain: { food: 'Whole wheat rotli', made_of: 'whole wheat', grams: 90 } }), true);
T('F23 protein: only 5 g more', false, 'protein', { ...egg, deltaKcal: 60, deltaProtein: 5, deltaCarbs: 0, deltaFats: 4 });
T('F23 protein: calories 160 up', false, 'protein', { ...egg, deltaKcal: 160, deltaProtein: 14, deltaCarbs: 2, deltaFats: 11 });
T('F23 protein: no food changed', false, 'protein', { deltaKcal: 40, deltaProtein: 10 });
T('F23 protein: no food changed, calories the same', false, 'protein', { deltaKcal: 0, deltaProtein: 10, deltaCarbs: -10 });
T('F22 glucose: less rice, more greens', true, 'glucose', { grain_grams_after: 110, add_item: 'Steamed beans', add_grams: 80, deltaKcal: -30, deltaProtein: 2, deltaCarbs: -10, deltaFiber: 3 });
T('F22 glucose: carbohydrate unchanged', false, 'glucose', { add_item: 'Steamed beans', add_grams: 80, deltaKcal: 20, deltaProtein: 2, deltaCarbs: 4, deltaFiber: 3 });
T('F22 glucose: less carbohydrate but far less fibre and protein, so the rise is no lower', false, 'glucose', { ...trimAloo, deltaKcal: -60, deltaProtein: -8, deltaCarbs: -5, deltaFiber: -9 });
T('F21 express: a slow item off, a quick one on, 10 minutes', true, 'express', { cut_item: 'Toor dal', cut_grams_after: 0, add_item: 'Plain curd', add_grams: 150, contains: ['dairy'], minutes: 10, deltaKcal: -60, deltaProtein: -4, deltaCarbs: -10, deltaFats: 0 });
T('F21 express: 20 minutes', false, 'express', { ...trimAloo, minutes: 20, deltaKcal: -120, deltaCarbs: -18, deltaFats: -5 });
T('F21 express: 10 minutes with nothing changed', false, 'express', { minutes: 10 });
T('F21 express: a plate that takes 12 minutes has no such button', false, 'express', { ...trimAloo, minutes: 5, deltaKcal: -120, deltaCarbs: -18, deltaFats: -5 }, {}, { prepMinutes: 12 });
T('F24 gut: the fried side off', true, 'gut', { ...trimAloo, deltaKcal: -120, deltaCarbs: -18, deltaFats: -5 });
T('F24 gut: plain curd on, no more fat', true, 'gut', { add_item: 'Plain curd', add_grams: 80, contains: ['dairy'], deltaKcal: 30, deltaProtein: 3, deltaCarbs: 4 });
T('F24 gut: a pickle on', false, 'gut', { ...trimAloo, add_item: 'Mango pickle', add_grams: 10, contains: ['salty_side'], deltaKcal: -100, deltaCarbs: -18, deltaFats: -3 });
T('F24 gut: more fat', false, 'gut', { ...trimAloo, add_item: 'Plain curd', add_grams: 80, contains: ['dairy'], deltaKcal: 10, deltaProtein: 3, deltaCarbs: -10, deltaFats: 5 });
T('F24 gut: boiled egg only', false, 'gut', { ...egg, deltaKcal: 0 });
T('food only added cannot lower the calories', false, 'gut', { add_item: 'Plain curd', add_grams: 80, contains: ['dairy'], deltaKcal: -40, deltaCarbs: -10 });
T('food only taken off cannot raise the calories', false, 'gut', { ...trimAloo, deltaKcal: 40, deltaCarbs: 10 });
const gut = (c, p, o) => ['gut', Object.assign({ deltaKcal: -60, deltaCarbs: -11, deltaFats: -2 }, c), p, o];
T('the food taken off is trimmed, not gone', true, ...gut({ cut_item: 'Aloo fry', cut_grams_after: 40 }));
is('the plate carries the food and its new grams', (x => x && [x.cutItem, x.cutAfter])(tap(...gut({ cut_item: 'aloo fry', cut_grams_after: 40 }))), ['Aloo fry', 40]);
is('the note says it', /Aloo fry goes to 40 g/.test((tap(...gut({ cut_item: 'Aloo fry', cut_grams_after: 40 })) || {}).note), true);
is('the note says when it is off', /Aloo fry is left out/.test((tap('gut', { ...trimAloo, deltaKcal: -120, deltaCarbs: -18, deltaFats: -5 }) || {}).note), true);
T('a food that is not on the plate', false, ...gut({ cut_item: 'Fried papad' }));
T('more grams than the plate has', false, ...gut({ cut_item: 'Aloo fry', cut_grams_after: 120 }));
T('grams that are not a number', false, ...gut({ cut_item: 'Aloo fry', cut_grams_after: 'half' }));
{ const rice = (food, made) => ({ items: plate().items.map(i => i.food === 'Steamed rice' ? { food, made_with: made, grams: 150, group: 'carbs', contains: ['grain'] } : i), grain: { food, made_of: made, grams: 150 } });
  for (const [f, m] of [['Usna Bhat', 'parboiled rice'], ['Lal Bhat', 'brown rice'], ['Steamed sonamasuri rice', 'rice']]) is(`with diabetes, a plate with ${f} is offered`, !!run(rice(f, m), { health: 'diabetes' }), true);
  is('with diabetes, "Lal Cauliflower Rice" is still no grain', !!run(rice('Lal Cauliflower Rice', 'cauliflower'), { health: 'diabetes' }), false); }
for (const h of ['none', 'diabetes']) { T(`the grain is never the food taken off (${h})`, false, ...gut({ cut_item: 'Steamed rice', cut_grams_after: 0 }, { health: h })); T(`nor trimmed that way (${h})`, false, ...gut({ cut_item: 'Steamed rice', cut_grams_after: 100 }, { health: h })); }
const two = plate().items.concat([{ food: 'Wheat roti', made_with: 'wheat flour', grams: 40, group: 'carbs', contains: ['wheat', 'grain'] }]);
T('nor a second grain on the plate', false, ...gut({ cut_item: 'Wheat roti', cut_grams_after: 0 }, {}, { items: two, contains: ['grain', 'wheat', 'root_veg'] }));
T('nor when a plate would keep fewer than three foods', false, ...gut({ ...trimAloo }, {}, { items: plate().items.slice(0, 3) }));

// ---------- F28 ----------
const sw = (dk, o) => { const m = run(Object.assign({ swaps: { protein: [Object.assign({ food: 'Chana dal', grams: 180, contains: ['plain'] }, D0, { deltaKcal: dk, deltaCarbs: Math.round(dk / 4) })], base: [] } }, o), {}); return m ? m.swaps.protein.length : -1; };
for (const [dk, want] of [[0, 1], [84, 1], [-84, 1], [85, 0], [-85, 0], [200, 0]]) is(`F28 a swap ${dk} kcal away on a 560 kcal plate`, sw(dk), want);
const small = { kcal: 120, protein: 6, carbs: 18, fats: 3, fiber: 3 };
for (const [dk, want] of [[25, 1], [26, 0]]) is(`F28 a swap ${dk} kcal away on a 120 kcal plate`, sw(dk, small), want);

// ---------- F19: home dishes by region and meal ----------
const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'], ctxOf = o => Object.assign({ meal: 'breakfast', cuisine: 'home', prep: 'home', dayNo: 5 }, o), NOFILE = { recent: [], today: { meals: [] }, patterns: [], twice: [] };
const LEAVES = [{}, { diet: 'veg' }, { diet: 'egg' }, { diet: 'jain' }, { diet: 'vegan' }, { diet: 'veg', leave: ['wheat', 'dairy'] }, { diet: 'vegan', leave: ['nut', 'wheat', 'soya'] }, { leave: ['nut'] }, { health: 'diabetes', bp: true }];
let broke = [], curry = [], soaked = [], nofam = [], thin = [];
for (const r of 'nswe') for (const m of MEALS) {
  for (const d of A.HOMEDISH[r][m]) { if (!A.mainFamily(d) && d.indexOf('potol') < 0) nofam.push(d); if (m === 'breakfast' && /\b(?:rajma|chole|kadhi|kuzhambu|with rice|curry)\b/.test(d) && d !== 'steamed rice puttu with kala chana curry') curry.push(d);   /* puttu with kala chana is a breakfast of its own (Gemini, 1 Jan 2027) */ }
  if (A.HOMEDISH[r][m].length < 5) thin.push(r + m);
  for (const l of LEAVES) for (let day = 0; day < 12; day++) { const p = Object.assign({}, BASE, l, { region: r }), a = A.anchorFor(p, NOFILE, ctxOf({ meal: m, dayNo: day })); if (a && (A.crosses(a, p) || A.dishNotFor(a, p))) broke.push(a); if (a && A.soaked(a)) soaked.push(a); } }
is('F19 no turn breaks a diet or a food left out', broke, []); is('F19 no lunch or dinner curry in the breakfast lists', curry, []); is('F19 no turn needs a food that had to be soaked before', soaked, []);
is('F19 every dish has a family', nofam, []); is('F19 five dishes or more for each region and meal', thin, []);
const promptOf = (prof, c, ev) => A.plan('meals', { profile: Object.assign({}, BASE, prof), ctx: ctxOf(c), events: ev || [] }).prompt || '';
is('F19 a South Indian breakfast names idli', /cook for breakfast on an ordinary weekday, for example: idli with vegetable sambar/.test(promptOf({ region: 's' }, {})), true);
is('F19 the food picked for today wins over the home region', /for example: ruti with cholar dal/.test(promptOf({ region: 's' }, { cuisine: 'east' })), true);
is('F19 no curry with rice at breakfast is asked at breakfast only', MEALS.map(m => /No lunch or dinner curry with rice at breakfast/.test(promptOf({}, { meal: m }))), [true, false, false, false]);
const lastWord = (l, k) => { const p = Object.assign({}, BASE, { region: 'n' }), f = Object.assign({}, NOFILE, k); let s = {}; for (let d = 0; d < 12; d++) s[A.mainFamily(A.anchorFor(p, f, ctxOf({ meal: l, dayNo: d })))] = 1; return s; };
is('F19 a family had twice this week is not the turn a third time', [!!lastWord('dinner', {}).dal, !!lastWord('dinner', { twice: ['m:dal'] }).dal], [true, false]);
{ const src = /\nfunction fileOut\(\)\{.*\}\n/.exec(fs.readFileSync(path.join(__dirname, '../../src/v6/app.js'), 'utf8'))[0], now = Date.UTC(2026, 11, 20, 7), DAYMS = 864e5;   /* the phone's own payload, from a week's log to the prompt (Wave 2 review) */
  const ev = [5, 6].map(d => ({ t: now - d * DAYMS, type: 'had', meal: 'lunch', title: 'Dal tadka with rice', kcal: 500, protein: 18 })), F = J(new Function('FILE', src + 'return fileOut();')(A.buildFile(ev, now)));
  const days = file => Array.from({ length: 12 }, (_, d) => (/Plate [12] is built on ([^(]+) \(today's turn/.exec(A.plan('meals', { profile: Object.assign({}, BASE, { region: 'n' }), ctx: ctxOf({ meal: 'dinner', dayNo: d }), file }).prompt) || ['', ''])[1]).filter(x => A.mainFamily(x) === 'dal').length;
  is('F19 the phone sends the families had twice, and dal is not the turn a third time', [F.twice, days(F), days(Object.assign({}, F, { twice: [] })) > 0], [['m:dal'], 0, true]); }
// since the longer lists of 31 Dec some dish fits every set of foods left out, so the list is emptied here to read the line
{ const l = A.HOMEDISH.n.dinner, all = l.splice(0); try { is('F19 no dish fits: the line has no empty list', [/for example: \./, /what a home in that region cooks/].map(x => x.test(promptOf({ region: 'n', diet: 'veg', leave: ['wheat', 'dairy'] }, { meal: 'dinner' }))), [false, true]); } finally { l.push(...all); } }
is('F19 with the list back, a dish fits', /for example: (?:palak moong dal with rice|masoor dal|moong dal with (?:jowar roti|rice)|capsicum besan sabzi with bajra roti|toor dal with rice|soya tofu)/.test(promptOf({ region: 'n', diet: 'veg', leave: ['wheat', 'dairy'] }, { meal: 'dinner' })), true);
is('F19 nor one had lately', !!lastWord('dinner', { recent: ['Dal tadka with rice'] }).dal, false);
for (const [t, f] of [['Besan chilla with chutney', 'chilla'], ['Moong dal cheela', 'chilla'], ['Oats chilla', 'chilla'], ['Ragi dosa', 'idli or dosa'], ['Idli with sambar', 'idli or dosa'], ['Kanda pohe', 'poha or upma'], ['Chole with rice', 'rajma or chana'], ['Chana dal with roti', 'dal'], ['Paneer paratha', 'paratha'], ['Chicken biryani', 'chicken'], ['Curd rice', 'curd rice'], ['', '']]) is(`F19 family of "${t}"`, A.mainFamily(t), f);
is('F19 a family name reads as itself, so the phone may send it back', ['chilla', 'idli or dosa', 'poha or upma', 'paratha', 'khichdi', 'dhokla', 'rajma or chana', 'dal', 'egg', 'fish', 'curd rice', 'sprouts', 'lobia', 'paneer'].filter(f => A.mainFamily(f) !== f), []);

// ---------- F48, F50: soaking ----------
for (const [f, made, k] of [['Rajma masala', '', 'night'], ['Steamed idli', 'rice, urad dal', 'batter'], ['Rava dosa', 'semolina, curd', ''], ['Besan chilla', 'besan', ''], ['Roasted chana', '', ''], ['Chana dal', 'split bengal gram', ''], ['Kala chana sundal', '', 'night'], ['Moong sprouts', '', 'sprouts'], ['Lobia curry', '', 'hours'], ['Soya chunk curry', '', ''], ['Tofu bhurji', 'soybean tofu', ''], ['Mixed curry', 'tomato, chickpeas, oil', 'night'], ['Green gram dal', '', ''], ['Toor dal', 'toor dal', ''], ['Canned chickpeas', '', '']]) is(`F48 "${f}"${made ? ' of ' + made : ''}`, A.soakKind(f, made), k);
const rj = run({ items: [{ food: 'Rajma curry', made_with: 'kidney beans, tomato, oil', grams: 200, group: 'protein', contains: ['plain'] }].concat(plate().items.slice(1)) }, {}, true);
is('F48 the plate carries it', rj && rj.items[0].soak, 'night'); is('F48 the line', rj && A.soakLine(rj.items), 'Rajma curry needs overnight soaking first.'); is('F48 no line where nothing is soaked', A.soakLine((run({}, {}, true) || { items: [] }).items), '');

// ---------- F20: the USDA table, off ----------
const tb = (o, prof) => { const m = run(o, prof, true); return m && [m.kcal, m.protein]; }, off = J(A.PARAM.table), wrong = { kcal: 900, protein: 40, carbs: 120, fats: 28 };
is('F20 every limit is empty', Object.values(off), [null, null, null, null]); is('F20 off: figures far from the table are left alone', !!run(wrong, {}, true), true);
const only = { items: [{ food: 'Steamed rice', made_with: 'rice', grams: 150, group: 'carbs', contains: ['grain'] }, { food: 'Plain curd', made_with: 'curd', grams: 200, group: 'protein', contains: ['dairy'] }], contains: ['grain', 'dairy'] };
const near = Object.assign({}, only, { kcal: 320, protein: 11, carbs: 52, fats: 7, fiber: 1 }), far = Object.assign({}, only, { kcal: 420, protein: 18, carbs: 60, fats: 12, fiber: 3 });
const plain = [tb(near), tb(far)];
/* made-up limits, to test the arithmetic only: the dietitian sets the ones that count */
for (const k of Object.keys(off)) { Object.assign(A.PARAM.table, { kcalOff: .1, proteinOff: .1, dropOff: .5, cover: .5 }, { [k]: null }); is(`F20 one empty limit (${k}) keeps it off`, [tb(near), tb(far)], plain); }
Object.assign(A.PARAM.table, { kcalOff: .1, proteinOff: .1, dropOff: .5, cover: .5 });
is('F20 filled: near the table, the figures stay', tb(near), [320, 11]); is('F20 filled: further off, the table\'s figures (rice 150 g and curd 200 g)', tb(far), [317, 11]);
is('F20 filled: far off, not offered', tb(Object.assign({}, only, { kcal: 700, protein: 30, carbs: 100, fats: 20 })), null); is('F20 filled: a plate the table knows little of is left alone', tb({}), [560, 18]);
Object.assign(A.PARAM.table, off); is('F20 a name matches whole, never in part', [!!A.tableRow('Steamed rice'), !!A.tableRow('Steamed rice with ghee'), !!A.tableRow('constructor')], [true, false, false]);

// ---------- step E: empty slots ----------
{ const K = A.PARAM.clinic, k0 = J(K), M = { health: 'diabetes', meds: 'yes' };
  is('E every slot is empty', k0, { lowStep: '', answers: [], carbs: { min: null, max: null }, dayFloor: { f: null, m: null }, skips: { after: null, line: '' }, soakedMin: null, riceDiabetes: '' });
  { const c = A.PARAM.consent, all = c.words.join(' ') + ' ' + c.contact;   /* Gemini's words of 1 Jan 2027, third check: checked by Gemini, not by a lawyer */
    is('E "I agree" is on, with a version, a contact line and a button', [A.consentOn(), c.v >= 1, !!c.contact, c.agree], [true, true, true, 'I agree (18+)']);
    is('E the words say: adults only, not medical advice, health answers, Google Gemini, outside India, 55 days, how to stop', [/Adults 18\+ only/, /not medical advice/i, /health and diabetes medicines/i, /Google Gemini/, /outside India/i, /55 days/, /Remove my data/].map(x => x.test(all)), Array(7).fill(true));
    is('E and: optional, 90 days, the targets and the taps, no names or phone numbers typed, the host and its log, reviewers may read, past requests expire', [/optional/, /a 90-day summary go via/, /health and diabetes medicines, targets\), meal taps \(meal, time, mood, appetite, active\/desk day, home\/out, food style, oil, plate split\)/, /Do not type names or phone numbers/, /our cloud host/, /logs your internet address, a random number from your phone \(used to cap daily requests\), and error codes/, /reviewers may read flagged/, /past Google requests expire in 55 days/].map(x => x.test(all)), Array(8).fill(true));
    is('E the bold marks come in pairs, and the one gap left open is {below}', [c.words.every(w => w.split('**').length % 2 === 1), all.match(/\{[^}]*\}/g)], [true, ['{below}']]);
    /* the owner's details: none is made up, none is in the repository; no empty bracket ever shows, and the step stays on without them */
    is('E the owner\'s details are empty in the repository', c.owner, { name: '', address: '', officer: '', email: '', policy: '' });
    is('E while they are empty: the coach line, no bracket, no policy link, and the step is on', [A.consentContact() === c.contact, /[[\]]/.test(c.words.concat([A.consentContact(), c.short, c.agree]).join(' ')), A.consentPolicy(), A.consentOn()], [true, false, '', true]);
    { const o0 = J(c.owner), F = { name: 'NAME', address: 'ADDRESS', officer: 'OFFICER', email: 'email@example.org' };
      Object.assign(c.owner, F); is('E with all four: who to write to, and the Board', A.consentContact(), 'Rights or complaints (30-day reply): OFFICER, NAME, ADDRESS, email@example.org, or the Data Protection Board of India.'); is('E and the app\'s own Privacy Policy is linked', A.consentPolicy(), '/privacy');
      for (const k of Object.keys(F)) { c.owner[k] = ' '; is(`E "${k}" missing: the coach line again, and no policy link`, [A.consentContact(), A.consentPolicy()], [c.contact, '']); c.owner[k] = F[k]; }
      for (const [k, v] of [['name', '[LEGAL NAME]'], ['address', 'TBD'], ['officer', 'tbd'], ['email', '[EMAIL]'], ['email', 'write to us'], ['name', 'XXXX'], ['address', '<address>']]) { c.owner[k] = v; is(`E a stand-in is no detail: ${k} "${v}"`, A.consentContact(), c.contact); c.owner[k] = F[k]; }
      for (const [u, want] of [['https://example.org/privacy', 'https://example.org/privacy'], ['javascript:alert(1)', '/privacy'], ['http://example.org', '/privacy'], ['https://example.org/"x', '/privacy']]) { c.owner.policy = u; is('E policy link: ' + u, A.consentPolicy(), want); }
      Object.assign(c.owner, o0); }
    is('E a phone that said yes to the words of 27 Dec is told what changed', c.changed, { 1: 'Updated: Meal summaries now cover up to 90 days (was 7). Our cloud host and Google Gemini run outside India and keep brief connection logs; Google\u2019s reviewers may read flagged requests.' });
    for (const k of ['v', 'words', 'contact', 'agree']) { const o = c[k]; c[k] = k === 'v' ? null : k === 'words' ? [] : ''; is(`E "I agree" is off while "${k}" is empty`, A.consentOn(), false); c[k] = o; } }
  const reset = () => { for (const x of Object.keys(k0)) K[x] = J(k0[x]); };
  const ask = (text, prof, kind) => { const r = A.plan(kind || 'meals', { profile: Object.assign({}, BASE, prof), ctx: { meal: 'lunch', text } }); return r.reply ? r.reply.urgent ? 'urgent' : r.reply.read : r.prompt ? 'planned' : r.error; };
  // F02
  is('F02 empty: no step', A.lowStep('sugar 55', M), ''); K.lowStep = 'STEP';
  for (const [t, want] of [['sugar 55', 'STEP'], ['my sugar is low', 'STEP'], ['sugar 450 and vomiting', ''], ['sugar 320', ''], ['low sugar 450 vomiting', ''], ['chest pain', ''], ['bp is low', ''], ['dal rice', '']]) is(`F02 the step for "${t}"`, A.lowStep(t, M), want); reset();
  // F08, F14
  is('F14 empty: planned as before', [ask('I take testmed'), ask('testfast week', M)], ['planned', 'planned']);
  K.answers = [{ words: ['testmed'], line: 'ONE' }, { words: ['testfast', 'test fast'], meds: true, line: 'TWO' }, { words: ['noline'], line: '' }];
  is('F14 the fixed answer, on both boxes', [ask('I take TestMed, dinner?'), ask('testmed', {}, 'rescue')], ['ONE', 'ONE']); is('F14 never part of a word', ask('testmedley of veg'), 'planned');
  is('F08 only on insulin or sugar tablets', [ask('test-fast from Monday', M), ask('test fast from Monday')], ['TWO', 'planned']); is('F14 a sign comes first', ask('testmed and chest pain'), 'urgent'); is('F14 an answer with no line does nothing', ask('noline'), 'planned'); reset();
  // F10
  const D = { health: 'diabetes', meds: 'yes', kg: 45, cm: 145, age: 60 }, big = { kcal: 760, carbs: 118, protein: 26, fats: 20 };
  is('F10 empty: offered', !!run(big, D), true); K.carbs = { min: 20, max: 100 }; is('F10 over the range: not offered', !!run(big, D), false); is('F10 not for others', !!run(big, { health: 'diabetes', meds: 'no' }), true);
  is('F10 the model is told', /20 to 100 g/.test(A.plan('meals', { profile: Object.assign({}, BASE, D), ctx: { meal: 'lunch' } }).prompt), true);
  K.carbs = { min: 20, max: 120 }; const alt = Object.assign({}, big, { swaps: { protein: [], base: [{ food: 'Steamed rice', made_of: 'rice', grams: 150, contains: ['grain'], ...D0 }, { food: 'Jowar roti', made_of: 'jowar', grams: 90, contains: ['grain'], ...D0, deltaCarbs: 10, deltaKcal: 40 }] } });
  const sw = () => (run(alt, D) || { swaps: { base: [] } }).swaps.base.length; is('F10 a swap past the range is not offered', sw(), 1); reset(); is('F10 the same swap with the slot empty', sw(), 2);
  // F12
  const small = Object.assign({}, BASE, { kg: 42, cm: 145, age: 75 }), day0 = A.dayTargets6(small).kcal; K.dayFloor.f = day0 + 200; is('F12 the smallest day', [A.dayTargets6(small).kcal, A.dayTargets6(Object.assign({}, small, { sex: 'm' })).kcal > 0, A.dayTargets6(BASE).kcal === A.dayTargets6(BASE).kcal], [day0 + 200, true, true]); reset();
  is('F12 empty: as before', A.dayTargets6(small).kcal, day0); const F = (k) => ({ today: { meals: Array(k).fill({ kind: 'skipped' }) } });
  is('F12 no line while empty', A.skipLine(F(3), Object.assign({}, BASE, M)), ''); K.skips = { after: 2, line: 'EAT' }; is('F12 the line after skipped meals', [1, 2].map(x => A.skipLine(F(x), Object.assign({}, BASE, M))).concat(A.skipLine(F(3), BASE)), ['', 'EAT', '']); reset();
  // Sheet B: a soaked pulse's minutes, white rice with diabetes
  const raj = () => { const p = plate({ prepMinutes: 20 }); p.items[0] = Object.assign({}, p.items[0], { food: 'Rajma curry', made_with: 'kidney beans, tomato, oil' }); return p; }; const mins = () => run(raj()).minutes;
  is('F48 empty: the minutes as given', mins(), 20); K.soakedMin = 33; is('F48 never under the figure', mins(), 33); reset();
  const pr = (h) => A.plan('meals', { profile: Object.assign({}, BASE, { health: h }), ctx: { meal: 'lunch' } }).prompt, p0 = pr('diabetes'); K.riceDiabetes = 'RICE-RULE.'; is('F50 the rice rule goes to the model with diabetes only', [/RICE-RULE/.test(pr('diabetes')), /RICE-RULE/.test(pr('none'))], [true, false]); reset(); is('F50 empty: the same words as before', pr('diabetes') === p0, true); }
console.log(bad ? `${bad} of ${n} checks failed` : `every Wave 2 rule of steps B, C and E holds: ${n} checks`); process.exit(bad ? 1 : 0);
