// One net, read by token (fix-r21 round 19; safety audit of 16da826, B3 and M1). Round 18 kept the old frame rules beside the token net "to add"; a frame with no token
// twin was where a filler made a sign planned ("I usually nurse at night", "I am currently pg", "pet mein abhi bachha hai"). Round 19 gave every frame its twin and
// deleted the frames (docs/SAFETY-INVARIANTS.md S7 lists each deleted rule and its twin). This test holds both halves:
//   (1) the frame rules are gone from np-core: none of their names is assigned or declared (REFEROTHER, ORDMONTH, CARDMONTH, FEEDMOM, REFERTXT, PREGO, FEEDW, FEEDBABY,
//       CARDPRE, CARDPOST, URGENTTXT, URGENTSIGN, URGENTCTX, SUGLOWTXT, URGENTSIGNS, feedBaby, monthSign), so no second net can come back unseen;
//   (2) one exemplar of every alternative the deleted frames read (the ledger below, in this test's own words), as typed, with "really" in each gap and with a comma in
//       each gap, is caught on the phone (typedReferral with "ask", then the medicine hold) on the plain profile: urgent, the one-tap question, a referral or the hold.
//       Two twins read a touch, as their frames did, and are read as typed only: a digit and a spaced ordinal ending ("7 va mahina"), and a Hindi count that is an
//       English word too before an English month word ("I am in do month").
// usage: node test/safety/noframe.js [page]   (exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const CORE = fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0];
const A = {}; vm.createContext(A); vm.runInContext(CORE, A);
const bad = []; let n = 0;
// (1) the frame names
const NAMES = ['REFEROTHER', 'ORDMONTH', 'CARDMONTH', 'FEEDMOM', 'REFERTXT', 'PREGO', 'FEEDW', 'FEEDBABY', 'CARDPRE', 'CARDPOST', 'URGENTTXT', 'URGENTSIGN', 'URGENTCTX', 'SUGLOWTXT', 'URGENTSIGNS', 'feedBaby', 'monthSign'];
for (const nm of NAMES) { n++; if (new RegExp('(?:^|[^\\w$.])' + nm + '\\s*=|function\\s+' + nm + '\\s*\\(').test(CORE) || typeof A[nm] !== 'undefined') bad.push(`(1) the frame rule ${nm} is on the page`); }
// (2) the ledger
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
const code = (t) => { const r = A.typedReferral(t, PLAIN, 'ask'); return r ? (r.status === 'ask_unwell' ? 'ask' : r.urgent ? 'urgent' : 'refer') : A.medsTypedHold(t, PLAIN) ? 'held' : 'planned'; };
for (const t of LEDGER) { const w = t.split(' '), vs = [t]; if (!TOUCH.has(t)) for (let i = 1; i < w.length; i++) vs.push(w.slice(0, i).concat(['really'], w.slice(i)).join(' '), w.slice(0, i).join(' ') + ', ' + w.slice(i).join(' '));
  for (const v of vs) { n++; const c = code(v); if (c === 'planned') bad.push(`(2) ${JSON.stringify(v)} (the exemplar ${JSON.stringify(t)}) is planned`); } }
bad.slice(0, 40).forEach(x => console.log(x)); if (bad.length > 40) console.log(`... and ${bad.length - 40} more`);
console.log(`no frame: ${NAMES.length} frame names absent; ${LEDGER.length} exemplars of the deleted frames' alternatives, as typed, with a filler and with a comma in each gap: ${n - NAMES.length} strings; ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
