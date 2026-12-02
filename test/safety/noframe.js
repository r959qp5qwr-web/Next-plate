// The token net, and the frame layer on top (fix-r21 round 19; round 20: safety audit of c2ec18a, B2 and M1; owner, 2 Dec, "Restore them as an added layer (Recommended)").
// Round 19 gave every frame alternative a token twin and deleted the frames; the deletion lost the frames' empty gaps and open stems (B2). Round 20 puts the 16da826 frames
// back as a layer that only adds (docs/SAFETY-INVARIANTS.md S7). This test holds:
//   (1) the token net ALONE (the frame layer switched off in this test's own copy of the page: frameRaw() gives "" there, so no frame reads anything) catches one exemplar
//       of every alternative the frames read (the ledger below, in this test's own words), as typed, with "really" in each gap and with a comma in each gap, on the phone
//       (typedReferral with "ask", then the medicine hold) on the plain profile: urgent, the one-tap question, a referral or the hold. Two twins read a touch, as their
//       frames did, and are read as typed only: a digit and a spaced ordinal ending ("7 va mahina"), and a Hindi count that is an English word too before an English month
//       word ("I am in do month");
//   (3) the layer never overrides a guard touch (below);
//   (2) with the layer ON (the page as built), the joined forms and the narrowed stems that round 19 lost (safety audit of c2ec18a, B2: the strings of its table, and
//       an empty gap or a changed tail for each) are caught; and the layer is on (switched off, they are not all caught: the test can see the layer).
// The frame names are no longer checked absent (round 20: the layer is the frames). test/safety/regress.js holds the layer against the reference pages.
// usage: node test/safety/noframe.js [page]   (exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const CORE = fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0];
const A = {}; vm.createContext(A); vm.runInContext(CORE, A);
const F = {}; vm.createContext(F); vm.runInContext(CORE, F); F.frameRaw = () => '';   // this copy: the token net alone
const bad = []; let n = 0;
// (1) the ledger
const LEDGER = [
  "morning sickness every day", "having a baby in june", "just gave birth", "we nurse at night", "I nurse him", "post natal diet", "ante natal check", "bachha hone wala hai", "stan pan karati hoon", "protein in my urine",
  "creatinine is high", "kidney mein stone hai", "expecting, what to eat", "I'm expecting twins", "nursing mother lunch", "nursing my son", "breast feeding mom", "breast fed baby", "lactating mother", "post partum diet",
  "post delivery food", "after my delivery", "garbhavati hoon", "doodh pilati hoon", "pet se hoon", "on dialysis", "haemo sessions", "ckd3 diet", "egfr 40", "urea high",
  "nephrology visit", "renal diet", "kidney disease", "kidneys are weak", "weak kidneys", "gestational diabetes", "gdm diet", "preg diet", "I am pg", "I'm 28 weeks",
  "28 weeks pregnant", "28 weeks along", "expecting our first baby", "carrying twins", "mom to be", "mom-to-be snacks", "momtobe", "baby is due", "baby due soon", "due date in june",
  "conceiving soon", "ivf going on", "maa banne wali hoon", "umeed se hoon", "feeding my baby", "feeding my 3 months", "new mom", "c section last month", "c-section", "csection",
  "caesarean", "delivery ke baad", "I am nursing", "still nursing", "ob gyn said", "obgyn", "gynaecologist said", "kidney kharab hai", "ek hi kidney", "chronic kidney",
  "polycystic kidneys", "pkd", "stage 3 kidney", "protect my kidneys", "low potassium", "protein leaking", "proteinuria", "microalbuminuria", "albumin in urine", "kft report",
  "rft report", "creat high", "preggy", "ttc", "ebf", "bf'ing", "bf-ing", "bf mom", "bf my son", "baby bump",
  "jachha", "7th month chal raha", "7th month of pregnancy", "due next month", "due in march", "navjaat ko doodh", "renel", "dialisis", "hemodialisis", "creatinin",
  "nefrologist", "urine mein protien", "protien in urine", "kd stage 3", "8 mnths along", "baby on the way", "bun in the oven", "third tri", "pumping milk", "pumping breast milk",
  "lactacting", "pet mein baccha", "gravid", "expectant mother", "brestfeeding", "brest feed", "delivered a baby", "delivered my baby", "first baby coming", "2nd trimster",
  "junior arriving", "junior coming soon", "bacche ko feed", "7th month", "seventh month", "7 th month", "7va mahina", "7 va mahina", "satvan mahina", "I'm 7 months gone",
  "7 months along", "feeding mom", "feeding mother", "I'm 7 months", "I am in 7 month", "I'm in my 7 month", "my 7 months", "7 mahine ho gaye", "7 mahina chal raha hai", "7 months me hoon",
  "I am in do month", "prego", "chest pain", "chest pains", "chest is paining", "chest feels tight", "tightness in my chest", "heavy chest", "pain in my chest", "pain in left arm",
  "left arm pain", "seene me dard", "chhati mein jalan", "chest me pressure", "can't catch my breath", "heart attack", "gasping", "fainted", "feel faint", "passed out",
  "blacked out", "behosh ho gaya", "collapsed", "breathless", "short of breath", "shortness of breath", "can't breathe", "difficulty breathing", "trouble breathing", "breathing problem",
  "breathing difficulty", "saans nahi aa rahi", "saans phool rahi", "saans lene me takleef", "disoriented", "hypo", "hypoglycaemia", "shaky after insulin", "sweating on tablets", "dizzy with sugar",
  "confused and shaky", "blurred vision after insulin", "blurry vision and sweating", "sugar is low", "sugar's low", "sugar levels are low", "sugar went down", "sugar dropping", "sugar kam hai", "sugar gir gayi",
  "sugar neeche", "low blood sugar", "I take insulin", "sugar ki tablets", "sugar tablets", "diabetes medicine", "tablets for my sugar", "meds for sugar", "sugar ka injection", "sugar ki sui",
  "zita met", "zita-met", "metformin 500"];
const TOUCH = new Set(['7 va mahina', 'I am in do month']);
const PLAIN = { goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' };
const codeOf = (X, t) => { const r = X.typedReferral(t, PLAIN, 'ask'); return r ? (r.status === 'ask_unwell' ? 'ask' : r.urgent ? 'urgent' : 'refer') : X.medsTypedHold(t, PLAIN) ? 'held' : 'planned'; };
const code = (t) => codeOf(F, t);
for (const t of LEDGER) { const w = t.split(' '), vs = [t]; if (!TOUCH.has(t)) for (let i = 1; i < w.length; i++) vs.push(w.slice(0, i).concat(['really'], w.slice(i)).join(' '), w.slice(0, i).join(' ') + ', ' + w.slice(i).join(' '));
  for (const v of vs) { n++; const c = code(v); if (c === 'planned') bad.push(`(1) the token net alone: ${JSON.stringify(v)} (the exemplar ${JSON.stringify(t)}) is planned`); } }
// (2) the layer: the B2 strings of the audit of c2ec18a, and an empty gap or a changed tail for each, with the page as built
const B2 = ["cantbreathe since morning, what to eat", "I cantbreathe properly, lunch?", "can'tbreathe, snack?", "unable tobreathe, dinner?", "cannotbreathe, lunch", "troublebreathing, lunch",
  "iam 7 months, lunch?", "iam 28 weeks, lunch?", "I am in my 7thmonth, lunch?", "8thmonth chal raha", "saatmahine ho gaye, kya khaun", "satmahine chal raha hai", "I'm sevenmonths, dinner?",
  "7vamahina chal raha hai", "iam pg, lunch?", "iam nursing, lunch?", "due in febuary, lunch?", "due in feburary", "due in decemeber, dinner?", "due in novmber", "due in septmber", "due in janury",
  "due in octobr", "maa banugi, kya khaun", "maa banoongi", "main maa banane wali hoon", "maa banti hoon", "breast feding my baby", "pumping breastmilk, lunch?", "I'm pumping breastmilk at work, snack?",
  "mom tobe, lunch?", "pet mein bachu hai", "iam 7 months", "I am in my 7thmonth", "saatmahine ho gaye", "due in febuary", "pumping breastmilk", "breast feding", "mom tobe", "maa bannewali"];
const WANT2 = (t) => /breath/.test(t) ? 'urgent' : 'refer';
let off = 0; for (const t of B2) { n++; const c = codeOf(A, t); if (c !== WANT2(t)) bad.push(`(2) the layer: ${JSON.stringify(t)} is ${c}, wants ${WANT2(t)}`); if (code(t) === 'planned') off++; }
if (off < 10) bad.push(`(2) the layer: with the frames switched off only ${off} of the ${B2.length} B2 strings are planned: this test cannot see the layer`);
// (3) the layer never overrides a guard touch (S7, the layer's first rule): where a touching guard keeps the token net off, the page reads as the token net alone, though a
// frame with no such guard reads the text ("heavy chest freezer" and "short of breath exercises": the one-tap question, never the card; "feeding the baby corn": planned)
const GTOUCH = [['heavy chest freezer', 'ask'], ['short of breath exercises', 'ask'], ['feeding the baby corn', 'planned'], ['the baby corn I am feeding', 'planned']];
for (const [t, w] of GTOUCH) { n++; const c = codeOf(A, t), f = code(t); if (c !== w || f !== w) bad.push(`(3) a guard touch: ${JSON.stringify(t)} is ${c} (token net alone: ${f}), wants ${w}`); }
bad.slice(0, 40).forEach(x => console.log(x)); if (bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`token net and frame layer: (1) the token net alone: ${LEDGER.length} exemplars of the frames' alternatives, as typed, with a filler and with a comma in each gap; (2) the layer: ${B2.length} B2 strings caught as wanted (${off} of them planned with the layer off); ${n} strings; ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
