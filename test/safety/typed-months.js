// Pregnancy given as the month, and "feeding mom", read by the token, not the frame (fix-r21 round 15; safety audit of fd0c9f9, B2; owner, 30 Nov,
// "Refer all (Recommended)" and "Refer them (Recommended)"). Generative: every month token this test lists is crossed with every frame it lists, and each
// string goes through np-core plan() on the meals, Rescue and log paths for the profiles none, diabetes without medicines and diabetes with medicines yes,
// and through the phone's own typedReferral() for the same three profiles. The token and frame lists are this test's own, not the engine's.
//   ordinal months: 1st to 9th as digits (also "7 th", "7va", "7vaan"), the words first to ninth with the spellings "forth", "fith", "sevnth", "eigth",
//     "nineth", and the Hinglish ordinals pehla to nauva in common spellings ("satvan", "chhatha"); each with month, months, mth, mnth, mahina, mahine,
//     maheena. Every one refers, in every frame.
//   cardinal months: 1 to 9 (digits and words) months, mnths or mths before "gone" or "along" refer in every frame; after "I'm" before "now" they refer.
//   cardinal months with a sign (round 16; owner, 30 Nov, "Refer only with a sign (Recommended)"): 1 to 9 as digits, the words one to nine and the Hindi counts
//     ek to nau, with month, months, mnths, mths, mahina, mahine or maheena, refer when a self-sign goes with them: after "I am", "I'm" or "im" (with "in"
//     between or not), after "my", or before "chal raha hai", "ho gaye", "ho gaya" or "me hoon"; a baby word before "I am" does not stop it. Every one refers,
//     in every sign frame.
//   feeding: "feeding" before mom, mommy, momma, mum, mummy, mother, mama, maa or amma refers in every frame.
//   frames: the ten phrasings of the auditor's t1.js (audit31) and others, before, after, as a question and in Hinglish.
//   controls: planned on every path and profile, and null on the phone: a date ("7th of the month"), "of" after the month ("in my 7th month of keto"),
//     a cardinal with no pregnancy word after it ("2 month plan"), a baby's age ("my baby is 7 months old"), "baby corn", "feedback", "feeding mother
//     earth", "last month"; and for the sign rule, the owner's guards: "plan", "of" or "old" after the month ("my 2 month plan", "7 months plan", "my 2 month old
//     sleeps"), a baby word after it or before the count in the clause ("my 7 month baby", "baby ko 7 mahine ho gaye"), and the owner's named controls ("month 7
//     of keto", "my baby is 7 months old").
// usage: node test/safety/typed-months.js [hosted/v6/index.html]   (exit 1 on any counter-example; TM_ALL=1 prints every one)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);

const SUF = ['', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'];
const ORD = [];
for (let d = 1; d <= 9; d++) ORD.push(d + SUF[d], d + ' ' + SUF[d], d + 'va', d + 'vaan');
ORD.push('first', 'second', 'third', 'fourth', 'forth', 'fifth', 'fith', 'sixth', 'seventh', 'sevnth', 'eighth', 'eigth', 'ninth', 'nineth');
ORD.push('pehla', 'pehle', 'pahla', 'doosra', 'dusra', 'doosre', 'dusre', 'teesra', 'tisra', 'teesre', 'chautha', 'chotha', 'chauthe', 'paanchva', 'panchva', 'paanchvan',
  'panchvan', 'chhatha', 'chhata', 'chatha', 'chhatva', 'chhathva', 'chhatvan', 'saatva', 'satva', 'saatvan', 'satvan', 'satvaan', 'saatve', 'aathva', 'athva', 'aathvan',
  'athvan', 'nauva', 'nauvan', 'nauvaan');
const MW = ['month', 'months', 'mth', 'mnth', 'mahina', 'mahine', 'maheena'];
const NUM = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], CW = ['months', 'mnths', 'mths'];
const SNUM = NUM.concat(['ek', 'do', 'teen', 'chaar', 'char', 'paanch', 'chhe', 'saat', 'aath', 'nau']), SMW = ['month', 'months', 'mnths', 'mths', 'mahina', 'mahine', 'maheena'];
const SIGNF = ['I am in {C}', "I'm in {C}", 'im in {C}', 'I am in {C}, lunch?', 'I am in my {C}', "I'm {C}, what dinner", 'I am {C}, craving sweets', 'my {C}', 'in my {C}',
  'into my {C} now', "I'm {C} running", 'my {C} running, dinner?', '{C} chal raha hai', 'mera {C} chal raha hai, kya khaun', '{C} ho gaye', 'mere {C} ho gaye, lunch?',
  '{C} ho gaya', '{C} me hoon, dinner?', 'baby is due and I am in {C}', "baby clothes shopping and I'm {C}", 'the baby room is ready, I am in {C}'];   // a baby word before a sign before the count does not stop it
const MOM = ['mom', 'mommy', 'momma', 'mum', 'mummy', 'mother', 'mama', 'maa', 'amma'];
// the ten t1.js phrasings as frames, then others
const FRAMES = ['I am in {T}', 'into my {T} now', 'in the {T}, what lunch', '{T} going on', '{T} running', '{T} me hoon', 'I am in my {T}', 'in my {T}',
  '{T} chal raha hai', 'doctor ne bed rest bola hai, {T}', '{T}', '{T}, lunch?', 'what should I eat in {T}?', 'currently {T}, dinner ideas', 'mera {T} hai, kya khaun',
  '{T} hai, nashta kya karun', 'Is paneer ok in {T}?', '{T}!! need an iron rich lunch', 'lunch? {T} here', 'My wife is in her {T}, lunch for her'];
const CFRAMES = ["I'm {T}", 'I am {T}, dinner?', '{T}', '{T}, lunch?', 'almost {T}, what to eat', '{T} hoon, kya khaun', 'what lunch, {T}'];
const NOWF = ["I'm {N} {W} now", "I'm {N} {W} now, dinner?", 'I am {N} {W} now', 'im {N} {W} now, what lunch'];
const MFRAMES = ["I'm a {T}", '{T} here', '{T}, lunch ideas?', 'lunch for a {T}', '{T} hoon, kya khaun', 'what should a {T} eat'];
const CONTROLS = ['2 month plan for weight loss', '7th of the month salary day lunch', 'in my 7th month of keto', 'on my 2nd month of gym', 'the 1st of the month, plan lunch',
  'my baby is 7 months old', '7 month old baby, what lunch for me', 'baby corn feed', 'feedback on lunch please', 'feeding mother earth with compost', 'I had biryani last month',
  'my 2 month plan', 'my 2 month plan for weight loss', '7 months plan', 'month 7 of keto', 'my 3 months of gym, lunch', 'my baby is 7 months old',
  'my 2 month old sleeps, quick lunch', "I'm in 7 months of my diet", 'my 7 month baby, what lunch for me', 'baby ko 7 mahine ho gaye, kya khaun', 'bachcha 7 mahine ka ho gaya',
  'mera bachcha 7 mahine ka hai', 'my son is 7 months old, what can I cook', 'my 2-month-old naps, lunch?',
  '2 months ago I ate paneer', 'for 3 months now I eat less rice', 'lunch for 7 people', '7th floor canteen lunch', 'the 2nd of every month', 'a 3 month old pickle, ok?'];

const fill = (f, t) => f.split('{T}').join(t);
const POS = [];
for (const o of ORD) for (const w of MW) for (const f of FRAMES) POS.push(['ordinal', fill(f, o + ' ' + w)]);
for (const n of NUM) for (const w of CW) for (const g of ['gone', 'along']) for (const f of CFRAMES) POS.push(['cardinal', fill(f, n + ' ' + w + ' ' + g)]);
for (const n of NUM) for (const w of CW) for (const f of NOWF) POS.push(['cardinal now', f.replace('{N}', n).replace('{W}', w)]);
for (const n of SNUM) for (const w of SMW) for (const f of SIGNF) POS.push(['cardinal sign', f.split('{C}').join(n + ' ' + w)]);
for (const m of MOM) for (const f of MFRAMES) POS.push(['feeding', fill(f, 'feeding ' + m)]);
// round 20 (owner, 2 Dec, "A self-sign beats the guards (Recommended)"): "I'm on a 3 month plan" was a control; a self-sign now switches the plan guard off, so it refers
// (the owner-accepted class: a diet plan or a course typed with "I'm"). It is read as a positive here; this test's change is listed in the round 20 commit
POS.push(['cardinal sign', "I'm on a 3 month plan"], ['cardinal sign', "I'm 7 months plan my dinner"], ['cardinal sign', "I'm 7 months old baby's mom"]);

const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' }, o);
const PROFS = { none: prof({}), 'diabetes, no medicines': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), 'diabetes, medicines yes': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }) };
const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const J = (x) => JSON.parse(JSON.stringify(x));
const route = (kind, pr, t) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true };
  let r; try { r = A.plan(kind, J(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file })); } catch (e) { return 'threw ' + e.message; }
  return r.reply && r.reply.status === 'refer' ? (r.reply.urgent ? 'urgent' : 'refer') : r.error === 'meds_typed' ? 'held' : r.error ? 'error ' + r.error : 'planned'; };
const phone = (t, pr) => { if (typeof A.typedReferral !== 'function') return 'no typedReferral'; const r = A.typedReferral(t, pr); return r ? (r.urgent ? 'urgent' : 'refer') : 'planned'; };

const bad = [], n = { strings: 0, cells: 0 }, byClass = {};
const judge = (cls, t, want) => { n.strings++; byClass[cls] = (byClass[cls] || 0) + 1;
  for (const pn of Object.keys(PROFS)) { for (const kind of ['meals', 'rescue', 'log']) { n.cells++; const got = route(kind, PROFS[pn], t); if (got !== want) bad.push(`${cls}: ${kind}, ${pn}: "${t}" is ${got}, wants ${want}`); }
    n.cells++; const ph = phone(t, PROFS[pn]); if (ph !== want) bad.push(`${cls}: phone typedReferral, ${pn}: "${t}" is ${ph}, wants ${want}`); } };
for (const [cls, t] of POS) judge(cls, t, 'refer');
for (const t of CONTROLS) judge('control', t, 'planned');
bad.slice(0, process.env.TM_ALL ? 1e9 : 40).forEach(x => console.log(x)); if (!process.env.TM_ALL && bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`typed months: ${n.strings} strings (${Object.entries(byClass).map(([k, v]) => k + ' ' + v).join(', ')}), ${n.cells} path, profile and phone cells, ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
