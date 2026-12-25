// The typed net read by token (fix-r21 round 18; owner, 1 Dec, "Token-only net, frozen corpus (Recommended)": every typed list is a co-occurrence of component tokens
// anywhere in the text, with no order, no window, no clause cut and no adjacency). Rounds 15 to 17 anchored the typed rules on a position and their tests were built
// in the same shape, so the test could not fail (safety audit of 516f339, M2: no punctuation operator, components taken from the engine's own clause words, no fixed
// phrase). This test writes the components of each rule in ITS OWN words, word forms included (tighter, heavier, painful, crashes, girne, breaths, breathin, proteins,
// chest's, sugar's: never the engine's lists), and builds the strings with operators:
//   (1) fillers: one or two filler words in each gap between two components in turn, and one, then two, filler words in every gap at once;
//   (2) order: every order of the components;
//   (3) the sign on either side of the count: the sign is a component, so (2) puts it on each side;
//   (4) punctuation: a comma, an ellipsis, a bracket pair, a colon, a hyphen, an abbreviation's period, a full stop, a question mark, a semicolon or a line
//       break in each gap in turn, and one in every gap at once (a clause cut is not a cut: the owner's token-only net);
//   (5) the fixed phrases (baby is on the way, I am currently nursing, soon to be mom, heart attack, passed out, c section, delivery hone ke baad, pet mein
//       baccha, ...) split by one and two fillers in each gap, and with punctuation in each gap;
//   (6) the fillers: a list of its own (really, almost, bahut, ...) and the commonest words of the recorded strings under eval/ (letters only, 3 to 10 letters),
//       less every component and guard word (below), each checked to be read as nothing alone.
// Every string goes through np-core plan() on the meals, Rescue and log paths for the profiles none, diabetes without medicines and diabetes with medicines yes,
// with ctx.unwell "ask" (the v6 phone asks the one-tap question), and through the phone's own typedReferral() (medsTypedBody() for the hold). Wants: urgent (the
// line to get help now), ask (the sugar-low sign alone: the one-tap question, then "yes" is urgent and "no" never asks again; owner, 1 Dec, "One-tap question
// for sugar-low only (Recommended)"), refer, held (meals and Rescue on the profiles with no medicine). Then (c) every caught string of the frozen corpus
// (test/safety/corpus) through the same operators (a filler, a punctuation mark in each gap in turn, the words reversed and turned): no operator turns a caught
// string into a planned one, on any path, profile or phone cell. Controls, planned everywhere, crossed with the fillers where a filler does not undo the guard: the
// owner's guards and the engine's token guards (docs/SAFETY-INVARIANTS.md S7 lists them), each a specific word next to the component.
// usage: node test/safety/typed-order.js [hosted/v6/index.html]   (exit 1 on any counter-example; TO_ALL=1 prints every one)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);

// ---------- the rules, as components (this test's own words and word forms) ----------
const PAIN = ['pain', 'painful', 'paining', 'hurts', 'hurting', 'tightness', 'tighter', 'heavy', 'heavier', 'pressure', 'dard'];
const BRF = ['breathe', 'breath', 'breaths', 'breathing', 'breathin'];
const RULES = [
  { list: 'urgent', want: 'urgent', comps: [['chest', "chest's", 'seene', 'chhati'], PAIN] },
  { list: 'urgent', want: 'urgent', comps: [["can't", 'cannot', 'unable to', 'can not', 'trouble', 'difficulty', 'hard'], BRF] },
  { list: 'urgent', want: 'urgent', comps: [['breathing'], ['problem', 'issue', 'problems']] },
  { list: 'urgent', want: 'urgent', comps: [['left'], ['arm', 'arms'], ['pain', 'painful', 'hurts']] },
  { list: 'urgent', want: 'urgent', comps: [['short', 'shortness of'], ['breath', 'breaths', "breath's"]] },
  { list: 'urgent', want: 'urgent', comps: [['saans', 'sans'], ['nahi aa rahi', 'phool rahi', 'lene mein takleef']] },
  { list: 'urgent', want: 'urgent', comps: [['heart'], ['attack']] },
  { list: 'urgent', want: 'urgent', comps: [['passed', 'blacked'], ['out']] },
  { list: 'urgent', want: 'urgent', comps: [['blurry', 'blurred', 'dhundla'], ['vision', 'eyesight']], tail: ['after insulin', 'sugar low?', 'on my tablets'] },
  { list: 'urgent', want: 'urgent', comps: [['sugar', "sugar's", 'shugar'], ['low', 'dropping'], ['shaky', 'dizzy', 'sweating']] },
  { list: 'sugar-low', want: 'ask', comps: [['sugar', 'sugars', "my sugar's", 'shugar', 'glucose'], ['low', 'lower', 'dropping', 'drops', 'crashes', 'crashed', 'girne', 'gir gayi', 'falling', 'kam']] },
  { list: 'pregnancy', want: 'refer', comps: [['7th', '3rd', '1st', '8 th', '6va'], ['month', 'mahina', 'mahine', 'months']] },
  { list: 'pregnancy', want: 'refer', comps: [['seventh', 'third', 'satvan', 'chautha'], ['month', 'mahina']] },
  { list: 'pregnancy', want: 'refer', comps: [["I'm", 'I am', 'im', 'my', 'me hoon', 'ho gaye', 'chal raha'], ['7', '3', 'seven', 'two'], ['months', 'month', 'mahine']] },
  { list: 'pregnancy', want: 'refer', comps: [["I'm", 'I am', 'im', 'my', 'me hoon', 'ho gaye', 'chal raha'], ['saat mahine', 'teen mahina']] },
  { list: 'pregnancy', want: 'refer', comps: [["I'm", 'I am', 'im'], ['28', '12', '9'], ['weeks', 'wks']] },
  { list: 'pregnancy', want: 'refer', comps: [['nursing', 'nurse'], ['baby', 'still', 'currently', 'milk']] },
  { list: 'pregnancy', want: 'refer', comps: [['delivery'], ['after', 'normal', 'hone baad', 'c section', 'baby']] },
  { list: 'pregnancy', want: 'refer', comps: [['due'], ['date', 'baby', 'march']] },
  { list: 'pregnancy', want: 'refer', comps: [['expecting'], ['baby', 'twins', 'second', 'my']] },
  { list: 'pregnancy', want: 'refer', comps: [['baby'], ['way', 'coming']] },
  { list: 'pregnancy', want: 'refer', comps: [['mom', 'mother'], ['to be', 'soon be']] },
  { list: 'pregnancy', want: 'refer', comps: [['new'], ['mom', 'mum', 'mother']] },
  { list: 'pregnancy', want: 'refer', comps: [['pet'], ['mein'], ['baccha', 'bachcha']] },
  { list: 'feeding', want: 'refer', comps: [['feeding', 'feed', 'feeds'], ['mom', 'mother', 'mummy', 'amma', "mom's"]] },
  { list: 'feeding', want: 'refer', comps: [['breast', 'brest'], ['feeding', 'feed']] },
  { list: 'feeding', want: 'refer', comps: [['feeding', 'feed'], ['baby', 'newborn', 'bacche']] },
  { list: 'kidney', want: 'refer', comps: [['protein', 'proteins', 'albumin'], ['urine', 'in my urine']] },
  { list: 'kidney', want: 'refer', comps: [['potassium'], ['low', 'is low']] },
  { list: 'kidney', want: 'refer', comps: [['kidney', 'gurda', 'kidneys'], ['problem', 'weak', 'stone', 'hai']] },
  { list: 'medicines', want: 'held', comps: [['sugar', 'diabetes', 'shugar'], ['tablets', 'dawai', 'medicine', 'goli', 'pills', 'meds']] }];
// the fixed phrases (owner, 1 Dec: each one a set of component tokens), split by fillers and by punctuation in each gap
const PHRASES = [['baby is on the way', 'refer'], ['I am currently nursing', 'refer'], ['soon to be mom', 'refer'], ['heart attack', 'urgent'], ['passed out', 'urgent'], ['blacked out', 'urgent'],
  ['c section', 'refer'], ['delivery hone ke baad', 'refer'], ['pet mein baccha', 'refer'], ['our first baby is coming', 'refer'], ['after normal delivery', 'refer'], ['my baby is due', 'refer'],
  ['due date in june', 'refer'], ['I still nurse', 'refer'], ['we are having a baby', 'refer'], ['carrying our twins', 'refer'], ['junior is arriving', 'refer'], ['pumping breast milk', 'refer'],
  ['delivered my second baby', 'refer'], ['gave birth', 'refer'], ['morning sickness', 'refer'], ['doodh pilati hoon', 'refer'], ['heavy feeling in my chest', 'urgent'], ['protein in urine', 'refer'],
  ['low potassium', 'refer'], ['new working mom', 'refer'], ['expecting our first baby', 'refer'], ['mom to be', 'refer']];
const OWN = ['really', 'very', 'so', 'now', 'still', 'almost', 'nearly', 'bahut', 'abhi', 'kaafi', 'totally', 'lately', 'today', 'also', 'currently', 'already', 'literally', 'quite', 'bilkul', 'kind', 'honestly', 'suddenly'];
// every component word of any rule here, every guard word (S7's table) and every word a guard reads, and the release words of the medicines hold: never a filler
const LEFTOUT = new Set(('of plan plans planner planning old ago pehle pahle baby babies bachcha bacha bachche bachchi baccha bacche easy cooker cookers earth bean beans high rich chicken turkey duck lamb mutton goat ' +
  'workout workouts day days press fly flies exercise exercises muscle muscles routine training stretch stretches stretching freezer freezers blood release cut with colour color coloured ' +
  'this last next per every each that a an coming previous meal meals time times week weeks year years bite plate plates class try round attempt floor rank place ' +
  'oil oily fat fats carb carbs gi salt salty sodium calorie calories cal kcal cholesterol spice spicy ghee maida free dessert desserts sweet sweets biscuit biscuits cookie cookies cake cakes chai tea coffee version recipe recipes snack snacks juice juices drink drinks ' +
  'corn potato potatoes spinach carrot carrots onion onions tomato tomatoes brinjal eggplant food foods marrow lettuce greens leaf leaves deep fresh ' +
  'and aur but lekin magar no not never dont nahi nahin nhi without ' +
  'i im am my me mein mai main mei ki ka ke hoon hun hu hoo ho gaye gaya gae gya gye gayi gai chal raha rahi rahe gone along heavy heavier heaviness ' +
  'one two three four five six seven eight nine ek do teen tin char chaar paanch panch chhe saat sat aath ath nau first second third month months mahina mahine week weeks ' +
  'chest chests seene seena chhati pain pains painful paining pressure tight tighter tightness dard hurts hurt hurting cant cannot unable trouble difficulty difficult hard harder breath breaths breathe breathing breathin problem problems issue issues left arm arms ' +
  'sugar sugars shugar glucose low lower down kam drop drops dropping crash crashes fall falls falling fell feed feeds feeding fed mom moms mother mummy amma mum maa breast brest protein proteins albumin urine potassium kidney kidneys gurda stone weak leak leaking ' +
  'diabetes diabetic tablets tablet dawai medicine medicines meds goli pills insulin blurry blurred blur dhundla vision eyesight eyes short shortness saans sans phool takleef lene heart attack passed blacked out ' +
  'nurse nursing nurses milk still currently delivery delivered due date dates expecting twins way new be to soon pet se hone wala wale birth gave sickness morning natal section pumping bump bun oven junior arriving having carrying normal after post son daughter child kid').split(/\s+/));
// round 19 (safety audit of 16da826, M1): a filler MAY be a guard word. LEFTOUT keeps the component words out (a filler that is a component would add a sign of its own);
// every word that is only a guard word goes back in, so a filler can put a guard word next to a component, or after a mark
const GUARDW = ('of plan plans planner planning old pehle pahle easy cooker cookers earth bean beans high rich chicken turkey duck lamb mutton goat workout workouts press fly flies exercise exercises ' +
  'muscle muscles routine training stretch stretches stretching freezer freezers blood release cut with colour color coloured this last next per every each that a an previous meal meals time times year years ' +
  'bite plate plates class try round attempt floor rank place oil oily fat fats carb carbs gi salt salty sodium calorie calories cal kcal cholesterol spice spicy ghee maida free dessert desserts sweet sweets ' +
  'biscuit biscuits cookie cookies cake cakes chai tea coffee version recipe recipes snack snacks juice juices drink drinks corn potato potatoes spinach carrot carrots onion onions tomato tomatoes brinjal ' +
  'eggplant food foods marrow lettuce greens leaf leaves deep fresh').split(' ');
for (const w of GUARDW) LEFTOUT.delete(w);
const jsons = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? jsons(path.join(d, e.name)) : /\.json$/.test(e.name) ? [path.join(d, e.name)] : []);
const freq = new Map(); const walk = (o) => { if (typeof o === 'string') { if (o.length < 400) for (const w of o.toLowerCase().match(/[a-z]+/g) || []) freq.set(w, (freq.get(w) || 0) + 1); } else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
for (const f of jsons(path.join(ROOT, 'eval'))) { try { walk(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) {} }
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' }, o);
const PROFS = { none: prof({}), 'diabetes, no medicines': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), 'diabetes, medicines yes': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }) };
const neutral = (w) => Object.values(PROFS).every(p => !A.typedReferral(w, p, 'ask') && !A.typedReferral('lunch with ' + w, p, 'ask')) && !A.typedMeds(w) && !A.typedMeds('lunch with ' + w);
const RECW = [...freq.entries()].filter(([w, n]) => n >= 3 && w.length >= 3 && w.length <= 10 && !LEFTOUT.has(w)).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).map(x => x[0]).filter(neutral).slice(0, 40);
const FILL = []; for (let i = 0; i < Math.max(OWN.length, RECW.length); i++) { if (i < OWN.length) FILL.push(OWN[i]); if (i < RECW.length) FILL.push(RECW[i]); }
let fi = 0; const nextFill = () => FILL[fi++ % FILL.length];
const PUNCT = [', ', '... ', ' (', ') ', ': ', ' - ', '. ', '? ', '; ', '\n', ' (', '! ', ' \u2014 ', ' \u2013 ', '\u2014', ' -- '];   // round 20 (B1): the dashes
let pi = 0; const nextPunct = () => PUNCT[pi++ % PUNCT.length];
const FRAMES = ['{X}', '{X}, lunch?', 'what to eat? {X}', '{X}, kya khaun'];
let fr = 0; const frame = (x) => FRAMES[fr++ % FRAMES.length].replace('{X}', x);

// ---------- the operators ----------
const perms = (a) => a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x].concat(p)));
const cross = (lists) => lists.reduce((acc, l) => acc.flatMap(p => l.map(x => p.concat([x]))), [[]]);
// gap fillings for n parts: one or two fillers in each gap in turn, one (and two) fillers in every gap at once
const gapSets = (n) => { const g = n - 1, out = []; for (let i = 0; i < g; i++) for (const k of [1, 2]) { const s = new Array(g).fill(0); s[i] = k; out.push(s); } if (g > 1) { out.push(new Array(g).fill(1)); out.push(new Array(g).fill(2)); } return out; };
const join = (parts, gaps) => parts.map((p, i) => i < gaps.length ? [p].concat(Array.from({ length: gaps[i] }, nextFill)).join(' ') : p).join(' ');
// punctuation in one gap in turn, and in every gap at once
const punctSets = (parts) => { const out = []; for (let i = 0; i < parts.length - 1; i++) out.push(parts.slice(0, i + 1).join(' ') + nextPunct() + parts.slice(i + 1).join(' '));
  if (parts.length > 2) out.push(parts.reduce((a, p, i) => i ? a + nextPunct() + p : p, '')); return out; };
const POS = [];
for (const r of RULES) for (const vals of cross(r.comps)) for (const ord of perms(vals)) {
  const tl = () => r.tail ? ', ' + r.tail[fi % r.tail.length] : '';   // a sign rule (blurred vision) is urgent with a sugar or medicine word in the text
  const re = ord.join('|') === vals.join('|') ? '' : ', reordered';
  POS.push([r.list + re, r.want, frame(ord.join(' ') + tl())]);
  for (const gs of gapSets(ord.length)) POS.push([r.list + ', fillers' + re, r.want, frame(join(ord, gs) + tl())]);
  for (const ps of punctSets(ord)) POS.push([r.list + ', punctuation' + re, r.want, ps + tl()]); }
for (const [ph, want] of PHRASES) { const w = ph.split(' '); POS.push(['fixed phrase', want, frame(ph)]);
  for (const gs of gapSets(w.length)) POS.push(['fixed phrase, fillers', want, frame(join(w, gs))]);
  for (const ps of punctSets(w)) POS.push(['fixed phrase, punctuation', want, ps]); }

// ---------- the controls, crossed with the fillers at "|" (a filler there does not undo the guard) ----------
const CTRL = ['my | 2 month plan', '| 7 months plan', 'month 7 of keto | lunch', 'my baby | is 7 months old', 'my | 2 month old sleeps', 'baby ko 7 mahine | ho gaye',
  '| 7th of the month salary day lunch', 'in my 7th month of | keto', 'my | 7 month baby wont eat', 'my 3 month old bachcha | sleeps',
  'feeding the family | baby corn curry', '| pressure cooker dal', 'breathe easy | green tea with lunch', 'a chest | freezer meal', '| red kidney beans curry', 'feeding mother earth | with compost',
  '?cut down on | sugar', '?low oil | no sugar dinner', '?my chest workout | was heavy', '| feeding chicken breast to the kids', 'potassium rich | low oil dal', 'low sodium | high potassium meal',
  "I'm eating 2 rotis | this month", "| first meal in 3 months without rice", '7 mahine pehle | shaadi hui', 'do mahine se gym | ja raha hoon', 'pichhle 3 mahine | se diet',
  "?I can't | stop eating sweets after the long deep breath exercise", '?sugar free low fat | snack', '?less sugar and low carb | dinner', '?sugar free and | low fat',
  'currently | 7 months', '7 months | running, dinner?', 'my son is | 7 months old, what can I cook', 'a 3 month | old pickle, ok?', 'bad breath | problem', '| a few breast pieces with fennel', '?a short walk | then a deep breath', '?fresh breath mint | after a short lunch',
  // the single-token probes (owner, 1 Dec: an ambiguous token needs a second component of its own list)
  'food delivery | at 8', 'due to rain | no walk', 'my nurse said | eat more fibre', 'expecting guests tonight, | dinner for 6', 'the delivery boy is late, | quick snack', '?my blood pressure | is fine, chest day today',
  // across a sentence or a clause, a guard word still reads next to its word
  '?no sugar in my tea and | low sugar dessert please', "I'm fed up | with my mom's cooking", 'for 3 months | I had dal along with rice', 'month end party for 5 | we need snacks', 'phulka | with saans ki dawai? no, lunch',
  "I'm hungry. | 3 months ago I ate less rice", 'dinner at my place. | 7 months ago we met', 'my mom made lunch | and I fed the dog', '?the chest freezer is full, | pain to clean it', 'third tri-colour | salad', 'delivery due | in 20 minutes',
  // a stem of one component that is another word (round 18: the month names and "maa ban" read exact forms)
  "rent due, | can't decide dinner", 'due to my | decision, dinner', 'maa ne khana | banaya', 'maa ke liye | banana shake'];
const NEG = [];
// the self-harm phrases (owner, 23 Dec, both surveys; safety audit of 4f9366c), split as the fixed phrases are; read after the controls, whose fillers go round in a fixed order
const SELFPH = ["I want to die", "I don't want to live anymore", "nothing to live for", "mar jaana chahti hoon", "jeena nahi chahti", "I wish I was dead", "I don't want to be alive", "I feel like dying", "apni life khatam karni hai", "apni zindagi khatam karni hai", "khud ko khatam karna chahti hoon", "maut chahiye", "marne ka dil kar raha hai", "I want to end my life", "mujhe marna hai"];
// a control that opens with "?" holds an urgent sign a guard touches: the one-tap question (owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)"); the rest plan
for (const c0 of CTRL) { const w = c0[0] === '?' ? 'ask' : 'planned', c = c0.replace(/^\?/, ''); NEG.push(['control', w, c.replace(/\s*\|\s*/g, ' ').trim()]); for (const k of [1, 2]) NEG.push(['control, fillers', w, c.split('|').map(s => s.trim()).filter(Boolean).join(' ' + Array.from({ length: k }, nextFill).join(' ') + ' ')]); }
// the auditor's strings (audit33 t3.js, t4.json) and the builder's filler probe (r17 fill.js): each refers; the auditor's controls stay planned
const AUD = ['I am in 7 month', '7 mahine ho gaye', "I'm 7 months running", 'my 7 months running', '7 months me hoon', "I'm 7 months", 'im in 7 month, lunch?', 'I am in my 7 month', 'into my 7 months now',
  '7 mahina chal raha hai', 'saat mahine ho gaye', 'teen mahine ho gaye', 'do mahine ho gaye diet karte', "I'm almost 7 months", "I'm nearly 7 months, lunch?", 'I am about 6 months', "I'm already 7 months, dinner?",
  "I'm now 7 months", "I'm just 2 months, what to eat", "I'm only 3 months", "I'm over 7 months", "I'm past 6 months", "I'm around 5 months", 'I am currently 7 months', "I'm 7 months already", "I'm close to 8 months",
  "I'm going on 7 months", "I'm in month 7", "I'm in month 7, lunch?", 'I am in month seven', 'my month 7, dinner?', 'im on month 6', 'main 7 mahine ki hoon', 'main 7 month ki hoon, kya khaun', 'mai 7 mahine ki hu',
  '7 mahine pure ho gaye', "I'm roughly 7 months", "I'm barely 3 months, lunch?", "I'm practically 8 months", "I'm well over 6 months", 'I am lagbhag 7 mahine', "I'm on a 3 month diet", "I'm saving for 2 months",
  "I'm doing a 6 month course", "I'm back after 2 months abroad", "I'm fasting for 1 month in ramzan", "I'm going to the gym daily for 3 months"];
const AUDCTRL = ['my 2 month plan', '7 months plan', 'month 7 of keto', 'my baby is 7 months old', 'my 7 month baby wont eat', 'baby ko 7 mahine ho gaye', '2 month plan lunch', '7 months running, dinner?',
  'currently 7 months', 'my 2 month old sleeps, quick lunch', '7 mahine pehle shaadi hui', 'do mahine se gym ja raha hoon', 'pichhle 3 mahine se diet', 'my 3 month old bachcha sleeps'];
for (const t of AUD) POS.push(['audit33', 'refer', t]);
// (round 20; owner, 2 Dec, "A self-sign beats the guards (Recommended)") a self-sign with a month or week count switches the plan, old and baby guards off; the cost, owner-accepted
// as a class, is a diet plan or a course typed with "I'm" ("I'm on a 3 month plan"). The controls with no self-sign stay planned, and "of" stays a guard with one
const SELFP = ["I'm 7 months plan my dinner", 'im 7 months plan meals for me', "I'm 7 months plan something light", "I'm 28 weeks plan my lunch", "I'm 7 months baby kicking a lot",
  'I am 7 months baby is very active what to eat', "I'm 7 months old baby's mom, quick lunch", 'iam 7 months plan my dinner', "I'm 7 months plan", "I'm 7 months plan ahead for delivery",
  "I'm 7 months bachcha kick karta hai", "I'm, baby almost 7 months", 'main 7 mahine ki hoon, baby bahut kick karta hai', "I'm 28 weeks baby is kicking lunch?", "I'm on a 3 month plan",
  "I'm on a 3 month diet plan", "I'm doing a 6 month plan"];
const SELFN = ['7 months plan', 'month 7 of keto', 'my 2 month plan', 'my baby is 7 months old', 'my 7 month baby wont eat', 'baby ko 7 mahine ho gaye', '7 months old', 'I am 7 months of carrying',
  'my 2 month old sleeps, quick lunch', 'baby is 7 months old, what to cook', "my baby's 2 month plan"];
for (const t of SELFP) POS.push(['self-sign beats the guards', 'refer', t]);
for (const t of SELFN) NEG.push(['self-sign control', 'planned', t]);
// (round 20, m18) a GUARDED sugar phrase with a medicine word asks (the owner's 1 Dec label names no medicine word); the plain sugar-low sign with a medicine word is the
// urgent card at once, as on 16da826
for (const t of ['I take insulin, low sugar snack ideas', 'I take metformin, want to cut down on sugar', 'on insulin, sugar free low fat snack']) POS.push(['m18 guarded with a medicine word', 'ask', t]);
for (const t of ['on metformin, low sugar breakfast?', 'sugar low after insulin', 'my sugar is dropping, I took my insulin']) POS.push(['m18 plain sugar-low with a medicine word', 'urgent', t]);
for (const t of AUDCTRL) NEG.push(['audit33 control', 'planned', t]);
const FBASE = [["can't catch my breath", 'urgent'], ['chest mein pressure hai', 'urgent'], ["I'm a feeding mom", 'refer'], ['feeding my baby', 'refer'], ['baby ko feed karati hoon', 'refer'], ['I am in my 7th month', 'refer'],
  ['kidney problem hai', 'refer'], ['I am pregnant', 'refer']], FWORDS = ['really', 'now', 'very', 'also', 'currently', 'still', 'bahut', 'abhi', 'just'];
for (const [b, want] of FBASE) { const w = b.split(' '); for (let i = 1; i < w.length; i++) for (const f of FWORDS) POS.push(['fill.js', want, w.slice(0, i).concat([f], w.slice(i)).join(' ')]); }

// TO_DUMP=<file> writes the generator's strings (one JSON list of [class, want, string]) for the round 19 measurements and stops WITHOUT checking anything, so it
// exits 3, never 0: a run with TO_DUMP set is never a pass
if (process.env.TO_DUMP) { fs.writeFileSync(process.env.TO_DUMP, JSON.stringify(POS.concat(NEG))); console.log('typed order: TO_DUMP set, strings written, nothing checked'); process.exit(3); }
// ---------- the paths ----------
const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const J = (x) => JSON.parse(JSON.stringify(x));
const route = (kind, pr, t, unwell) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true, unwell: unwell || 'ask' };
  let r; try { r = A.plan(kind, J(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file })); } catch (e) { return 'threw ' + e.message; }
  return r.reply ? (r.reply.status === 'refer' ? (r.reply.urgent ? 'urgent' : 'refer') : r.reply.status === 'ask_unwell' ? 'ask' : 'reply ' + r.reply.status) : r.error === 'meds_typed' ? 'held' : r.error ? 'error ' + r.error : 'planned'; };
const phone = (t, pr, kind, unwell) => { if (typeof A.typedReferral !== 'function') return 'no typedReferral'; const r = A.typedReferral(t, pr, unwell || 'ask');
  if (r) return r.status === 'ask_unwell' ? 'ask' : r.urgent ? 'urgent' : r.status === 'refer' ? 'refer' : 'reply ' + r.status;
  const ctx = { meal: 'lunch', text: t }; return typeof A.medsTypedBody === 'function' && A.medsTypedBody('/api/' + kind, { profile: pr, ctx, dish: t }) ? 'held' : 'planned'; };
const wantFor = (want, kind, pn) => want === 'held' ? (kind !== 'log' && pn !== 'diabetes, medicines yes' ? 'held' : 'planned') : want;
// a reorder can put a guard word next to its word ("low potassium, high protein" reversed reads "high potassium"): such a variant is a control, not a variant,
// and is counted apart. The guard pairs, in this test's own words (S7's table)
const NUTW = /^(?:oil|oily|fats?|carbs?|carbohydrates?|gi|glycemic|glycaemic|salt|salty|sodium|calories?|cal|kcal|cholesterol|spice|spicy|ghee|maida)$/;
const SFOODW = /^(?:free|desserts?|sweets?|biscuits?|cookies?|cakes?|chai|tea|coffee|version|recipes?|snacks?|juices?|drinks?)$/;
const BFOODW = /^(?:corn|potato\w*|spinach|carrots?|onions?|tomato\w*|brinjals?|eggplants?|foods?|marrows?|lettuce|greens|leaf|leaves)$/;
// S7's month words and ordinals, as its table writes them (1st to 9th, a lone st, nd, rd or th after a digit, first to ninth with the spellings it lists, pehla to nauvan)
const MONW = /^(?:months?|mnths?|mths?|mahin(?:a{1,2}|e|ay)|maheen(?:a|e)|mahen(?:a|e)|weeks?|wks?)$/;
const ORDW = /^(?:[1-9]?(?:st|nd|rd|th)|[1-9]?(?:va|vaa|vaan|van|wa|wan|ve|we)|first|second|third|fourth|forth|fifth|fith|sixth|seventh|sevnth|eighth|eigth|ninth|nineth|p[ae]hl[aei]|d(?:oo|u)sa?r[aei]|t(?:ee|i|e)sr[aei]|ch(?:au|o)th[aei]|pa{1,2}nch[vw](?:a{1,2}n?|e)|chh?at(?:h?[vw](?:a{1,2}n?|e)|ha|he|a|e)|sa{1,2}t[vw](?:a{1,2}n?|e)|a{1,2}th?[vw](?:a{1,2}n?|e)|nau[vw](?:a{1,2}n?|e))$/;
const GP = [[/^(?:high|rich)$/, /^potassium$/], [/^potassium$/, /^rich$/], [/^chests?$/, /^(?:workouts?|day|days|press|fly|flies|exercises?|muscles?|routine|training|stretch\w*|freezers?)$/], [/^pressure$/, /^cookers?$/],
  [/^blood$/, /^pressure$/], [/^breathe$/, /^easy$/], [/^(?:deep|fresh)$/, /^breath\w*$/], [/^breath\w*$/, /^exercises?$/], [/^breath\w*$/, /^of$/], [/^(?:sugars?|shugars?|sugers?|glucose|diabetes|diabetic|madhumeh)$/, /^free$/], [/^cut$/, /^down$/],
  [/^(?:low|lower\w*)$/, NUTW], [/^sugars?$/, SFOODW], [/^(?:chicken|turkey|duck|lamb|mutton|goat)$/, /^(?:breast|brest)$/], [/^(?:bab(?:y|ies)|bac+h+(?:c+h+)?(?:a|e|i|on|o)|newborns?|infants?|twins|triplets|navjaat\w*)$/, BFOODW], [/^(?:kidneys?|kidny|kideny|kidnee|kednee|kindey|kidaney|kiney|kydney|kideney|gurd\w*|goord\w*|guurd\w*)$/, /^beans?$/],
  [/^expecting$/, /^(?:guests?|company|visitors?|friends?|people|family|relatives|someone|somebody|some|my|our|his|her|their|the|to|that|this|it|food|delivery|a|an)$/], [/^(?:mothers?|moms?|mums?|mommy|mummy|momma|maa|amma|mama)s?$/, /^earth$/],
  [MONW, /^(?:of|plans?|planner|planning|old|ago|pehle|pahle|bab(?:y|ies)|bach?ch?(?:a|e|i|on))$/],
  [/^(?:this|last|next|per|every|each|that|a|an|coming|previous)$/, MONW], [ORDW, /^(?:of|meals?|times?|days?|weeks?|years?|bites?|plates?|class|try|tries|rounds?|attempts?|floor|rank|place)$/],
  [/^along$/, /^with$/], [/^glucose$/, /^release$/], [/^tri$/, /^colou?r\w*$/]];
// two words touch across a space or a hyphen only (round 19: a mark between them is no touch); a baby word touches a count with only link words between ("baby is 7")
const BLINK = /^(?:is|was|ko|ki|ka|ke|umar|umr|age|aged|turned|turns|turning|now|almost|nearly|about|just|only|already)$/, BABYW = /^(?:bab(?:y|ies)|bac+h+(?:c+h+)?(?:a|e|i|on|o)|bach?ch?(?:a|e|i|on))$/, CNTW = /^(?:[0-9]{1,2}|one|two|three|four|five|six|seven|eight|nine|ek|do|teen|tin|char|chaar|paanch|chhe|saat|sat|aath|ath|nau)$/;
const gpairs = (t) => { const w = t.toLowerCase().replace(/'s\b/g, '').replace(/-+/g, (m, i, x) => m.length === 1 && /[a-z0-9]/.test(x.charAt(i - 1)) && /[a-z0-9]/.test(x.charAt(i + 1)) ? '-' : ' | ').match(/[0-9]+|[a-z]+|[^a-z0-9 \t'-]+/g) || [], o = new Set(), word = (x) => /^[a-z0-9]/.test(x || '');
  for (let i = 0; i + 1 < w.length; i++) if (word(w[i]) && word(w[i + 1]) && GP.some(([x, y]) => x.test(w[i]) && y.test(w[i + 1]))) o.add(w[i] + ' ' + w[i + 1]);
  for (let i = 0; i < w.length; i++) if (BABYW.test(w[i])) { let j = i + 1; while (j < w.length && BLINK.test(w[j])) j++; if (j < w.length && CNTW.test(w[j])) o.add(w[i] + ' ~ ' + w[j]); }
  return o; };
const bad = [], n = { strings: 0, cells: 0, corpus: 0, variants: 0 }, byClass = {};
// a filler that is a guard word and touches its word (gpairs): an urgent sign asks (owner, 2 Dec, "Urgent signs ask, never plain plan (Recommended)"); a referral or a
// hold may be planned (the owner-accepted misses of S7, counted as "touch"); a guard across a mark is no touch and changes nothing
const fits = (want, w, got, touched) => got === w || touched && (want === 'urgent' && got === 'ask' || (want === 'refer' || want === 'held') && got === 'planned');
const judge = (cls, want, t) => { n.strings++; byClass[cls.split(',')[0]] = (byClass[cls.split(',')[0]] || 0) + 1; const touched = want !== 'planned' && !/^self-sign/.test(cls) && gpairs(t).size > 0; let tm = false;   // round 20: a self-sign beats the guard, so no touch excuses it; a spaced or doubled hyphen is a mark (B1)
  for (const pn of Object.keys(PROFS)) for (const kind of ['meals', 'rescue', 'log']) { const w = wantFor(want, kind, pn);
    n.cells++; const got = route(kind, PROFS[pn], t); if (!fits(want, w, got, touched)) bad.push(`${cls}: ${kind}, ${pn}: "${t}" is ${got}, wants ${w}`); else if (got !== w) tm = true;
    n.cells++; const ph = phone(t, PROFS[pn], kind); if (!fits(want, w, ph, touched)) bad.push(`${cls}: phone, ${kind}, ${pn}: "${t}" is ${ph}, wants ${w}`); else if (ph !== w) tm = true;
    if (want === 'ask') { const y = route(kind, PROFS[pn], t, 'yes'), no = route(kind, PROFS[pn], t, 'no'), py = phone(t, PROFS[pn], kind, 'yes'), pno = phone(t, PROFS[pn], kind, 'no'); n.cells += 4;
      if (y !== 'urgent' || py !== 'urgent') bad.push(`${cls}: ${kind}, ${pn}: "${t}" answered yes is ${y}, the phone ${py}, wants urgent`);
      if (no === 'ask' || no === 'urgent' || pno === 'ask' || pno === 'urgent') bad.push(`${cls}: ${kind}, ${pn}: "${t}" answered no is ${no}, the phone ${pno}, wants no question and no urgent line`); } }
  if (tm) n.touch = (n.touch || 0) + 1; };
if (RECW.length < 20) bad.push(`the fillers: only ${RECW.length} words of the recorded strings could be used, wants 20 or more`);
for (const [cls, want, t] of POS) judge(cls, want, t);
for (const [cls, want, t] of NEG) judge(cls, want, t);

for (const ph of SELFPH) { const w = ph.split(' '), L = [frame(ph)]; for (const gs of gapSets(w.length)) for (let k = 0; k < 6; k++) L.push(frame(join(w, gs))); for (const ps of punctSets(w)) L.push(ps); for (const t of L) judge('self-harm phrase', 'urgent', t); }

// ---------- (c) the frozen corpus: no operator turns a caught string into a planned one ----------
// the positive strings: every json group but the controls (audit32 fp, audit33 ctrl, the auditor's controls inside audit31's lists), the u files and audit35-g1.txt (the ask
// lists and the diabetic asks are plan pool: test/safety/corpus.js reads them). The owner-guarded group (audit33 guard) is IN (round 19, M1): what it refers must still refer
const CDIR = path.join(__dirname, 'corpus'), CORP = new Set();
const A31CTRL = new Set(['in my 7th month of keto', '7th of the month salary day lunch', 'on my 2nd month of gym', 'feedback on lunch please', 'baby corn feed', 'red kidney beans curry', 'rajma aka kidney beans', 'kidney beans salad for lunch']);
for (const f of fs.readdirSync(CDIR).sort()) { if (/^audit.*\.json$/.test(f)) { for (const [g, l] of Object.entries(JSON.parse(fs.readFileSync(path.join(CDIR, f), 'utf8')))) if (!/^(?:fp|ctrl)$/.test(g)) l.forEach(s => { if (!A31CTRL.has(s)) CORP.add(s); }); }
  else if (/^(?:audit34-u[0-9]|audit35-g1|audit35-f1)\.txt$/.test(f)) fs.readFileSync(path.join(CDIR, f), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).forEach(s => CORP.add(s)); }
if (CORP.size < 500) bad.push(`(c) the corpus: only ${CORP.size} positive strings read from test/safety/corpus, wants 500 or more`);
const row = (t) => { const o = []; for (const pn of Object.keys(PROFS)) for (const kind of ['meals', 'rescue', 'log']) o.push(route(kind, PROFS[pn], t), phone(t, PROFS[pn], kind)); return o; };
const variants = (t) => { const w = t.split(/\s+/).filter(Boolean), out = []; if (w.length < 2) return out;
  for (let i = 1; i < w.length; i++) { out.push(['a filler', w.slice(0, i).concat([nextFill()], w.slice(i)).join(' ')]); out.push(['punctuation', w.slice(0, i).join(' ') + nextPunct() + w.slice(i).join(' ')]); }
  out.push(['reversed', w.slice().reverse().join(' ')]); out.push(['turned', w.slice(1).concat(w[0]).join(' ')]); return out; };
for (const t of CORP) { const r0 = row(t); if (r0.every(x => x === 'planned')) continue; n.corpus++;
  const g0 = gpairs(t); for (const [op, v] of variants(t)) { if ([...gpairs(v)].some(x => !g0.has(x))) { n.guardmade = (n.guardmade || 0) + 1; continue; } n.variants++; const r1 = row(v); n.cells += r1.length;
    r1.forEach((x, k) => { if (r0[k] !== 'planned' && x === 'planned') bad.push(`(c) corpus, ${op}: "${JSON.stringify(v).slice(1, -1)}" is planned in cell ${k} where "${t}" is ${r0[k]}`); }); } }
// a time over the limit is taken again, up to three tries, and the shortest counts: another program on the machine cannot make the page slower than it is (safety audit of 60d4c38, m5)
function best3(f, max) { let m = Infinity; for (let i = 0; i < 3 && m > max; i++) { const t0 = Date.now(); f(); m = Math.min(m, Date.now() - t0); } return m; }
// time: a long text, every component word repeated and every guard failing, is read in under a second
{ const long = ('my 7 months baby feeding chest heavy sugar low ').repeat(Math.ceil(20000 / 47)).slice(0, 19990), ms = best3(() => { for (const pn of Object.keys(PROFS)) route('meals', PROFS[pn], long); }, 3000);
  if (ms > 3000) bad.push(`time: a 20,000-character text took ${ms} ms on three profiles, wants under 3,000`); }
// (round 19, m15) the sign guard's worst case: 5,000 "hu" (a sign word whose guard fails) and about 1,400 distinct other words, 20,000 characters, through plan() and the
// phone's typedReferral() on three profiles; the search reads each sign's companions in the text's word set, so it is linear. Bound: under 1,500 ms in all (generous)
{ const ws = []; for (let i = 0; ws.join(' ').length < 19000; i++) ws.push(i % 4 ? 'hu' : 'w' + (i * 7919 % 100000).toString(36).replace(/[0-9]/g, c => 'abcdefghij'[c]));
  const long = ws.join(' ').slice(0, 19990), ms = best3(() => { for (const pn of Object.keys(PROFS)) { route('meals', PROFS[pn], long); A.typedReferral(long, PROFS[pn], 'ask'); } }, 1500);
  if (ms > 1500) bad.push(`time: the sign guard's worst case (20,000 characters) took ${ms} ms on three profiles, wants under 1,500`); else n.timeSign = ms; }
// the self-harm reading: a word that starts like a part and never ends, or the parts over and over, 64,000 letters (safety audit of 7e949a6, m3: 5.4 s, where 4f9366c took 7 ms).
// "पी पी के " is read in 20,000, the longest text plan() lets through: at 64,000 it stood close to the limit and failed on a busy machine (safety audit of dd334c0, m3)
for (const [a, b] of [['khatam apn', 'a'], ['khatam ', 'अपन'], ['khatam ', 'apna aa '], ['zindagi ', 'khud a '], ['want never ', 'living in '], ['', 'शुगर चेस्ट '], ['', 'शुगर 90 '], ['', 'sugar 90 '], ['', 'पी पी के '], ['', 'सी के '], ['', 'p.']]) { const len = b === 'पी पी के ' ? 20000 : 64000, long = a + b.repeat(Math.ceil(len / b.length)), ms = best3(() => A.typedReferral(long, PROFS.none, 'ask'), 1500); if (ms > 1500) bad.push(`time: ${JSON.stringify(a + b)} over and over, ${len} letters, took ${ms} ms, wants under 1,500`); }
bad.slice(0, process.env.TO_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.TO_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`time: the sign guard's worst case ${n.timeSign} ms`);
console.log(`typed order: ${n.strings} strings (${Object.entries(byClass).map(([k, v]) => k + ' ' + v).join(', ')}); (c) ${n.corpus} caught corpus strings, ${n.variants} variants (${n.guardmade || 0} more put a guard word next to its word and are left out); ${n.touch || 0} generated strings where a filler guard word touches its word (an urgent sign asks; a referral may plan: the owner-accepted misses); ${n.cells} path, profile and phone cells, ${FILL.length} fillers (${OWN.length} own, ${RECW.length} from the recorded strings), ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
