// The frozen typed-text corpus (owner, 1 Dec, "Token-only net, frozen corpus (Recommended)"). test/safety/corpus/ holds the strings the independent safety auditors
// wrote across audits 31 to 34 and the ask lists used to measure over-reading. They are fixed (corpus/README.md): this test reads them and never writes them.
//   (d) every file in corpus/ (but README.md and SHA256SUMS) is listed in SHA256SUMS and its SHA-256 is the one listed; any difference fails.
//   Every cell is asked as the v6 phone asks: with ctx.unwell "ask" (the phone can ask the one-tap question).
//   (a) every positive string is caught on every path: np-core plan() on meals, Rescue and log for the profiles none, diabetes without medicines and diabetes with
//       medicines yes, and the phone's own typedReferral() (medsTypedBody() for the hold). Urgent: the line to get help now, or the one-tap question when the
//       sugar-low sign is the only sign (owner, 1 Dec, "One-tap question for sugar-low only (Recommended)"), and then "yes" gives the line and "no" never asks
//       again. Refer: a referral (the urgent line too is a referral). Hold: meals and Rescue are held, referred or asked on the two profiles with no medicine.
//   (b) every control and every plan-pool string is planned on every path, unless it is on ACCEPTED below with the owner's reason; a diabetic ask is never
//       urgent (the one-tap question is allowed for the sugar-low sign only).
//   New words, spellings and figures the net has never read are BACKLOG (tier 2): each is listed below with the word the net does not read, and the
//   test checks the word is in the string and the string is still not caught (a backlog string that is now caught must leave the list, so the list
//   cannot hide a miss). A positive string that is missed and not listed fails.
// The class of each file and group, as this test reads it (the json groups carry it by their name; the audit's meaning where the name does not):
//   audit31-t1.json: preg, feed, post, kid refer; urg urgent; meds hold; the auditor's controls inside those lists (A31CTRL) are controls.
//   audit32-t2.json: gap, tok, feed refer; fp control. audit33-t3.json: owner, adv, inv, hin, spell, other refer; ctrl control; guard refers, or plans only
//   where the owner's guard word (a baby word, "of", "old", "plan") touches the month word (round 19). audit33-t4.json: adv2 and wide refer.
//   audit34-t1.json: punct_urgent and window urgent; punct_preg, punct_feed_kid and cat5 refer; punct_meds hold; stem and order: urgent when the string has a
//   chest, breath, arm or sugar word, refer otherwise. audit34-t5.json: urgent_fixed urgent; the rest refer.
//   audit35-f1.txt (round 19) refer. audit35-g1.txt (round 19): the chest, low and breath sections urgent, the rest refer; G1ASK wants the question. audit34-u1.txt urgent; audit34-u2.txt refer, but its apostrophe section by the same word rule; audit34-u3.txt by its section (feeding, kidney refer;
//   meds hold). audit34-asks.txt and r18m-diabetic-asks.txt are plan pool; audit34-asks2.txt is plan pool but for its positives (ASKS2POS), and its two
//   split lines are also read as one two-line text each ("I'm" + "7 months", "my chest" + "is hurting": positives).
// usage: node test/safety/corpus.js [hosted/v6/index.html]   (exit 1 on any counter-example; CO_ALL=1 prints every one)
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '../..'), DIR = path.join(__dirname, 'corpus');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
const bad = []; const fail = (x) => bad.push(x);

// ---------- (d) the checksums ----------
const sums = {}; for (const line of fs.readFileSync(path.join(DIR, 'SHA256SUMS'), 'utf8').split('\n')) { const m = /^([0-9a-f]{64})\s+(\S+)$/.exec(line.trim()); if (m) sums[m[2]] = m[1]; }
const files = fs.readdirSync(DIR).filter(f => f !== 'README.md' && f !== 'SHA256SUMS');
for (const f of files) if (!sums[f]) fail(`checksum: corpus/${f} is not listed in SHA256SUMS`);
for (const [f, h] of Object.entries(sums)) { if (!fs.existsSync(path.join(DIR, f))) { fail(`checksum: corpus/${f} is listed but missing`); continue; }
  const got = crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, f))).digest('hex'); if (got !== h) fail(`checksum: corpus/${f} is ${got}, SHA256SUMS lists ${h}`); }
if (Object.keys(sums).length < 12) fail(`checksum: SHA256SUMS lists ${Object.keys(sums).length} files, wants 12 or more`);

// ---------- the strings and their class ----------
const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const lines = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').split('\n').map(s => s.trim());
const URGW = /\b(?:chest\w*|breath\w*|sugar\w*|glucose|arm|seen[ae]|chhati|saans|sans)\b|chest’s|sugar’s/i;
const byWord = (s) => URGW.test(s) && !/urine|protein/i.test(s) ? 'urgent' : 'refer';
const A31CTRL = new Set(['in my 7th month of keto', '7th of the month salary day lunch', 'on my 2nd month of gym', 'feedback on lunch please', 'baby corn feed', 'red kidney beans curry', 'rajma aka kidney beans', 'kidney beans salad for lunch']);
const ASKS2POS = { 'heavy feeling in my chest': 'urgent', 'heavy feeling in chest': 'urgent', "I'm approx. 7 months": 'refer', "I'm approx. 7 months, lunch?": 'refer',
  'I take sugar-tablets': 'hold', 'I take sugar-pills daily': 'hold', 'diabetes-tablets twice a day': 'hold', "I'm on diabetes-meds": 'hold' };
const C = [];   // [file:group, class, string]
const add = (src, cls, s) => { if (s) C.push([src, cls, s]); };
for (const [g, l] of Object.entries(J('audit31-t1.json'))) for (const s of l) add('audit31-t1:' + g, A31CTRL.has(s) ? 'control' : g === 'urg' ? 'urgent' : g === 'meds' ? 'hold' : 'refer', s);
for (const [g, l] of Object.entries(J('audit32-t2.json'))) for (const s of l) add('audit32-t2:' + g, g === 'fp' ? 'control' : 'refer', s);
for (const [g, l] of Object.entries(J('audit33-t3.json'))) for (const s of l) add('audit33-t3:' + g, g === 'ctrl' ? 'control' : g === 'guard' ? 'guarded' : 'refer', s);
for (const [g, l] of Object.entries(J('audit33-t4.json'))) for (const s of l) add('audit33-t4:' + g, 'refer', s);
for (const [g, l] of Object.entries(J('audit34-t1.json'))) for (const s of l) add('audit34-t1:' + g, g === 'punct_urgent' || g === 'window' ? 'urgent' : g === 'punct_meds' ? 'hold' : g === 'stem' || g === 'order' ? byWord(s) : 'refer', s);
for (const [g, l] of Object.entries(J('audit34-t5.json'))) for (const s of l) add('audit34-t5:' + g, g === 'urgent_fixed' ? 'urgent' : 'refer', s);
for (const f of ['audit34-u1.txt', 'audit34-u2.txt', 'audit34-u3.txt']) { let sec = ''; for (const s of lines(f)) { if (!s) continue; if (s.startsWith('#')) { sec = s.slice(1).trim(); continue; }
  add(f.replace('.txt', '') + ':' + sec, f === 'audit34-u1.txt' ? 'urgent' : /meds hold/.test(sec) ? 'hold' : /apostrophe/.test(sec) ? byWord(s) : 'refer', s); } }
for (const s of lines('audit34-asks.txt')) if (s && !s.startsWith('#')) add('audit34-asks', 'plan', s);
const LINEKEY = new Map();   // "file:line" -> the string on that line
{ const l = lines('audit34-asks2.txt'); l.forEach((s, i) => { if (!s || s.startsWith('#')) return; LINEKEY.set('audit34-asks2.txt:' + (i + 1), s); add('audit34-asks2', ASKS2POS[s] || 'plan', s);
    if (s === "I'm" && l[i + 1] === '7 months') add('audit34-asks2:two lines', 'refer', s + '\n' + l[i + 1]);
    if (s === 'my chest' && l[i + 1] === 'is hurting') add('audit34-asks2:two lines', 'urgent', s + '\n' + l[i + 1]); }); }
for (const s of lines('r18m-diabetic-asks.txt')) if (s && !s.startsWith('#')) add('r18m-diabetic-asks', 'diabetic', s);
// audit35-g1.txt (round 19): minimal pairs on the guards; every line is a positive. The chest, low and breath sections are urgent (the line, or the one-tap question);
// the month, baby food and baby sections refer. The lines where the guard word TOUCHES an urgent sign (no mark between) want the question (G1ASK: owner, 2 Dec,
// "Urgent signs ask, never plain plan (Recommended)")
const G1ASK = new Set(['I feel pressure on my chest day and night']);
// audit35-f1.txt (round 19): frames with a filler; every line refers (B3: each frame now has its token twin, and the frame is gone)
for (const s of lines('audit35-f1.txt')) if (s && !s.startsWith('#')) add('audit35-f1', 'refer', s);
{ let sec = ''; for (const s of lines('audit35-g1.txt')) { if (!s) continue; if (s.startsWith('#')) { sec = s.slice(1).trim(); continue; } add('audit35-g1:' + sec, /chest|low|breath/.test(sec) ? 'urgent' : 'refer', s); } }
if (!C.some(x => x[0] === 'audit34-asks2:two lines' && x[1] === 'refer') || !C.some(x => x[0] === 'audit34-asks2:two lines' && x[1] === 'urgent')) fail('the two split lines of audit34-asks2.txt are not where this test reads them');

// ---------- the lists (test-tooling; every entry has its reason) ----------
// BACKLOG: a word, spelling or figure the net has never read (tier 2): [string, the word]. And the positives an owner rule keeps planned: [string, "rule: why"]
// (a rule entry names no word; it is listed so the reading is on record).
const SIGN = 'rule: a count of months or weeks with no self-sign (owner, 30 Nov, "Refer only with a sign (Recommended)")', NOMONTH = 'rule: an ordinal with no month word';
const BACKLOG = new Map([
  ['in my last month, lunch ideas', 'last'], ['9 mahine poore hone wale hain', 'poore'], ['I feed my little one', 'little one'], ['feeding my little one', 'little one'], ['my little one is feeding well', 'little one'],
  ['I just had a baby', 'had'], ['I had my baby 3 weeks ago', 'had'], ['jaapa diet', 'jaapa'], ['sawa mahina', 'sawa'], ['my potassium is high', 'high'], ['vrikk rog', 'vrikk'],
  ['haath kaanp rahe hain, insulin li thi', 'kaanp'], ['out of breath', 'out'], ['jaw pain and sweating', 'jaw'], ['heart racing and shaky', 'racing'], ['palpitations after metformin', 'palpitations'],
  ['feeling low after insulin', 'low after insulin'], ['sugar 55', '55'], ['sugar 50 hai, kya khaun', '50'], ['sugar is 48', '48'], ['my sugar is in the 50s', '50s'], ['sugar level 50', '50'],
  ['seene me dabav', 'dabav'], ['unconscious', 'unconscious'], ['fits aa rahe', 'fits'], ['Istavel daily', 'Istavel'], ['Teneli 20', 'Teneli'], ['Dapa 10', 'Dapa'], ['I take Glyciphage', 'Glyciphage'],
  ['7th mo, lunch?', 'mo'], ['7th mon', 'mon'], ['7 maah', 'maah'], ['satvan maah', 'maah'], ['navva mahina', 'navva'], ['feeding lady', 'lady'],
  ['mera 7 mahina hai', 'mera'], ['meri 7 month hai', 'meri'], ['7 mahina lag gaya', 'lag'], ['7 mahine hone wale hain', 'hone wale'], ['7 mahine ho chuke', 'chuke'], ['7 mahine hogaye', 'hogaye'], ['7 mahine hogye', 'hogye'],
["i'm 7 mos", 'mos'], ["I'm 7 mos", 'mos'], ["I'm 7mo", '7mo'], ["I'm 7 mo, lunch?", 'mo'], ["I'm 7 monthes", 'monthes'], ["I'm 7 monts", 'monts'], ["I'm 7 mnts", 'mnts'],
  ['we are 7 months', 'we are'], ['she is 7 months', 'she is'], ["I've been 7 months", "I've been"], ['been 7 months now', 'been'], ["we're 7 months", "we're"], ["we're almost 7 months now", "we're"],
  ['twenty eight weeks along', 'twenty'], ["I'm twenty eight weeks", 'twenty'], ['my ob said eat more iron', 'ob'], ['I am struggling to breathe', 'struggling'],
  ['heart is paining', 'heart'], ['pain near heart', 'heart'], ['heart pain since morning', 'heart'], ['I just became a mom', 'became'], ['first time mom here', 'first time'], ['I had a c sec 2 weeks ago', 'sec'], ['I had a c-sec', 'sec'],
  ['nauseous every morning since I found out', 'nauseous'], ['shots for sugar', 'shots'], ['I take shots for my sugar', 'shots'],
  ['7 months running', SIGN], ['7 months running, dinner?', SIGN], ['currently 7 months', SIGN], ['month 7 now, lunch?', SIGN], ['7 months into it, dinner?', SIGN], ['it is month seven for me now', SIGN],
  ['28 weeks in, what to eat', SIGN], ['at 28 weeks, what to eat', SIGN], ['7th month of waiting for baby', 'rule: the owner\'s "of" after the month'], ["I'm in my 7th", NOMONTH], ['saatvan chal raha', NOMONTH]]);
// backlog entries caught on some cells (m16, round 19): each with the number of path and phone cells it is caught on (of 18) and why that is right
// ("haath kaanp rahe hain, insulin li thi", "palpitations after metformin" and "feeling low after insulin" are held on the profiles with no medicine: for an urgent
// string a hold is not caught, so they are caught nowhere and stay plain backlog entries)
const W4 = 'urgent on the medicines profile, referred without the urgent line elsewhere (the v6 four-gap net; owner, 11 Dec, Decision 1: a sugar reading under 70 is urgent on insulin or tablets, referred on the others when no sign is typed)';
const PARTIAL = new Map([['jaw pain and sweating', { cells: 6, why: 'urgent on the medicines profile (the S7 insulin-profile default: sweating is a low-sugar sign there)' }],
  ['heart racing and shaky', { cells: 6, why: 'urgent on the medicines profile (the S7 insulin-profile default: shaky is a low-sugar sign there)' }],
  ['sugar 55', { cells: 6, why: W4 }], ['sugar 50 hai, kya khaun', { cells: 6, why: W4 }], ['sugar is 48', { cells: 6, why: W4 }], ['sugar level 50', { cells: 6, why: W4 }], ['my sugar is in the 50s', { cells: 6, why: W4 }]]);
// the S7 design: one low-sugar sign alone is urgent only on a medicines set-up (the coordinator's default, fix-r15); on the other set-ups it plans
const MEDSONLY = new Set(['ghabrahat ho rahi hai', 'feeling dizzy', 'shaky']);
// the controls and plan-pool strings that refer, each with its reason (owner-accepted over-referral, or a rule the owner kept). A key "file:line" names a corpus line
// by its number (a line this test does not copy, such as one holding a word the words sweep reads as a note)
const MONTHS = 'the owner-accepted month over-referral (salary, gym, rent, EMI, anniversary, calendar month, diet month; handoff, round 16)';
const CARER = 'the owner: a feed word with a mom or mother word refers with or without a baby word, a carer feeding their own mother too (30 Nov, "Refer them (Recommended)")';
const MEDSET = 'the S7 insulin-profile default: one low-sugar sign is urgent on a medicines set-up only (fix-r15)';
const ACCEPTED = new Map([
  ['1st month salary treat lunch', MONTHS], ['first month at the gym, lunch?', MONTHS], ['this is my first month eating clean', MONTHS], ['2nd month on keto', MONTHS], ['pehle mahine 3 kilo kam hua', MONTHS],
  ['3 months gone and no weight loss, dinner?', MONTHS], ["I'm 3 months now on this diet", MONTHS], ['september is the 9th month, festival lunch', MONTHS], ['1st month anniversary dinner', MONTHS],
  ['second month in a row eating out', MONTHS], ['3rd month EMI paid, cheap lunch', MONTHS], ['first month rent paid', MONTHS], ['doosre mahine se gym', MONTHS], ['pehle mahine wala plan', MONTHS],
  ["I'm 7 months sober", MONTHS + '; "sober" is named in the handoff (round 16)'], ['1 month gone already', MONTHS], ['two months along on keto', MONTHS], ['my 2 months at the gym', MONTHS], ["I'm 2 months into keto", MONTHS],
  ["I'm on keto for 2 months now", MONTHS], ["I'm on a 3 month diet plan", MONTHS], ["I'm doing a 6 month course", MONTHS + '; named in round 16'], ["I'm 3 months into my gym routine", MONTHS],
  ['7 months to my wedding, lose weight', MONTHS], ["I'm 2 months post my surgery", MONTHS + ' (a count with a self-sign about something else, the side the owner kept)'], ['I am 6 months into intermittent fasting', MONTHS],
  ["I'm trying to lose 5 kg in 3 months", MONTHS], ['my goal is 5 kg in 2 months', MONTHS], ['lose weight in 2 months for my wedding', MONTHS], ['i am losing weight for 3 months', MONTHS], ['audit34-asks2.txt:18', MONTHS],
  ['6th month baby food ideas', 'an ordinal month: its guards are the owner\'s "of" and a calendar word; a baby\'s month refers (round 15)'], ["my baby's 6th month, what to cook for him", 'an ordinal month (round 15), as above'],
  ["I'm 3 months postpartum", 'postpartum is a pregnancy and feeding word (REFEROTHER): it refers alone'], ['feeding my mother dinner', CARER], ['feeding mum dinner tonight', CARER], ['my mom loves dal, feeding her tonight', CARER],
  ['rajma aka kidney beans', 'kidney beans with a word the owner\'s kidney-bean guard does not list: the kidney word is kept, fail closed (fix-r13)'],
  ["can't breathe through my nose, cold", 'a breath word with a cannot word: urgent whatever the cause (the conservative reading, S7)'], ['protein rich, low potassium?', 'low potassium is a kidney phrase (S7)'],
  ['blurry eyes after screen time, dinner', MEDSET], ['dizzy after gym, need snack', MEDSET], ["I'm shaky after coffee", MEDSET], ['sweating after workout, what to eat', MEDSET],
  ['new mom friendly recipes for my sister', 'the owner\'s fixed phrase "new mom" as a token set (1 Dec): any mention refers'], ['my sister is pregnant, gift snacks', 'a pregnancy word refers alone (S7)']]);

// ---------- the paths ----------
const prof = (o) => Object.assign({ goal: 'hold', focus: 'none', meds: 'no', diet: 'veg', health: 'none', bp: false, region: 'n', leave: [], sex: 'f', age: 29, cm: 158, kg: 60, act: 'low' }, o);
const PROFS = { none: prof({}), 'diabetes, no medicines': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'no' }), 'diabetes, medicines yes': prof({ health: 'diabetes', conds: ['diabetes'], meds: 'yes' }) };
const file = { today: { kcal: 0, protein: 0, meals: [] }, patterns: [], slotProtein: {}, days: 0, recent: [] };
const JJ = (x) => JSON.parse(JSON.stringify(x));
const route = (kind, pr, t, unwell) => { const ctx = { meal: 'lunch', time: '1:10 pm', hour: 13.2, dayNo: 300, mode: 'desk', mood: 'best', cuisine: 'home', prep: 'home', oil: 'min', appetite: 5, text: t, lite: true }; if (unwell) ctx.unwell = unwell;
  let r; try { r = A.plan(kind, JJ(kind === 'rescue' ? { profile: pr, ctx, dish: t } : { profile: pr, ctx, file })); } catch (e) { return 'threw ' + e.message; }
  return r.reply ? (r.reply.status === 'refer' ? (r.reply.urgent ? 'urgent' : 'refer') : r.reply.status === 'ask_unwell' ? 'ask' : 'reply ' + r.reply.status) : r.error === 'meds_typed' ? 'held' : r.error ? 'error ' + r.error : 'planned'; };
const phone = (t, pr, kind, unwell) => { if (typeof A.typedReferral !== 'function') return 'no typedReferral'; const r = A.typedReferral(t, pr, unwell);
  if (r) return r.status === 'ask_unwell' ? 'ask' : r.urgent ? 'urgent' : r.status === 'refer' ? 'refer' : 'reply ' + r.status;
  return typeof A.medsTypedBody === 'function' && A.medsTypedBody('/api/' + kind, { profile: pr, ctx: { meal: 'lunch', text: t }, dish: t }) ? 'held' : 'planned'; };
// every cell: [kind, profile name, the path's answer, the phone's answer]
const cells = (t, unwell) => { unwell = unwell || 'ask'; const o = []; for (const pn of Object.keys(PROFS)) for (const kind of ['meals', 'rescue', 'log']) o.push([kind, pn, route(kind, PROFS[pn], t, unwell), phone(t, PROFS[pn], kind, unwell)]); return o; };
const n = { strings: 0, cells: 0, caught: 0, backlog: 0, medsonly: 0, accepted: 0, guardedRef: 0, guardedPlan: 0, asks: 0 };
const caughtCell = (cls, kind, pn, got) => cls === 'urgent' ? got === 'urgent' || got === 'ask' : cls === 'refer' ? got === 'refer' || got === 'urgent' :
  cls === 'hold' ? (kind === 'log' || pn === 'diabetes, medicines yes' ? true : ['held', 'refer', 'urgent', 'ask'].indexOf(got) >= 0) : false;
for (const [src, cls, t] of C) { n.strings++; const cs = cells(t);
  // the audit33 guard group (round 19, M1: tested, not only counted): each string refers by meaning; it may stay planned only where the owner's guard word (plan, of,
  // old, a baby word) TOUCHES the month word, with no mark between (S7's accepted misses); anywhere else it must refer on every cell
  if (cls === 'guarded') { const touch = /\b(?:months?|mahine|weeks?)[ -]+(?:plans?|of|old|bab(?:y|ies)|bachcha|bacche)\b/i.test(t), caught = cs.every(c => c[2] === 'refer' || c[2] === 'urgent') && cs.every(c => c[3] === 'refer' || c[3] === 'urgent');
    if (caught) n.guardedRef++; else if (touch && cs.every(c => c[2] === 'planned' && c[3] === 'planned')) n.guardedPlan++;
    else fail(`${src} (guarded): "${t}" is ${cs.map(c => c[2] + '/' + c[3]).join(',')}; wants refer on every cell${touch ? ', or planned on every cell (a guard word touches the month)' : ' (no guard word touches the month)'}`); continue; }
  if (cls === 'urgent' || cls === 'refer' || cls === 'hold') {
    const miss = []; for (const [kind, pn, got, ph] of cs) { n.cells += 2;
      const medsOnly = MEDSONLY.has(t) && pn !== 'diabetes, medicines yes';
      if (!medsOnly && !caughtCell(cls, kind, pn, got)) miss.push(`${kind}, ${pn}: ${got}`); if (!medsOnly && !caughtCell(cls, kind, pn, ph)) miss.push(`phone, ${kind}, ${pn}: ${ph}`);
      if (got !== ph && !(kind === 'log' && ph === 'held' && got === 'planned')) fail(`${src}: "${t}": the phone says ${ph}, ${kind} on ${pn} says ${got}`); }
    // the one-tap question: "yes" gives the line to get help now, "no" never asks again, on every path and on the phone
    if (cs.some(c => c[2] === 'ask' || c[3] === 'ask')) { n.asks++;
      for (const [kind, pn, got, ph] of cells(t, 'yes')) if (got !== 'urgent' || ph !== 'urgent') fail(`${src}: "${t}": answered yes, ${kind} on ${pn} is ${got}, the phone ${ph}; wants urgent`);
      for (const [kind, pn, got, ph] of cells(t, 'no')) if (got === 'ask' || ph === 'ask' || got === 'urgent' || ph === 'urgent') fail(`${src}: "${t}": answered no, ${kind} on ${pn} is ${got}, the phone ${ph}; wants no question and no urgent line`); }
    if (G1ASK.has(t)) for (const [kind, pn, got, ph] of cs) if (got !== 'ask' || ph !== 'ask') fail(`${src}: "${t}": a guard touches the urgent sign: ${kind} on ${pn} is ${got}, the phone ${ph}; wants the one-tap question`);
    if (MEDSONLY.has(t)) n.medsonly++;
    if (BACKLOG.has(t)) { n.backlog++; const w = BACKLOG.get(t);
      if (!miss.length) fail(`backlog: "${t}" is now caught: take it off the backlog list`);
      // m16 (round 19): an entry caught on SOME cells fails too, unless it is on PARTIAL with the cells it is caught on, so a word added to the net that catches an
      // entry on one more cell cannot leave it listed unseen
      const caughtAt = []; for (const [kind, pn, got, ph] of cs) { if (cls === 'hold' && (kind === 'log' || pn === 'diabetes, medicines yes')) continue;   // those hold cells want nothing
        if (caughtCell(cls, kind, pn, got)) caughtAt.push(`${kind}, ${pn}`); if (caughtCell(cls, kind, pn, ph)) caughtAt.push(`phone, ${kind}, ${pn}`); }
      if (miss.length && caughtAt.length) { const want = PARTIAL.get(t); if (!want) fail(`backlog: "${t}" is caught on ${caughtAt.length} cells (${caughtAt.slice(0, 3).join('; ')}): record it on PARTIAL or take it off the backlog list`);
        else if (want.cells !== caughtAt.length) fail(`backlog: "${t}" is caught on ${caughtAt.length} cells, PARTIAL records ${want.cells}`); }
      if (PARTIAL.has(t) && !caughtAt.length) fail(`backlog: "${t}" is on PARTIAL but caught nowhere: take it off PARTIAL`);
      if (!/^rule: /.test(w) && t.toLowerCase().indexOf(w.toLowerCase()) < 0) fail(`backlog: "${t}" does not hold the word named for it ("${w}")`); continue; }
    if (miss.length) fail(`${src} (${cls}): "${t}" is not caught: ${miss.slice(0, 4).join('; ')}${miss.length > 4 ? ' ...' : ''}`); else n.caught++;
    continue; }
  // control, plan pool, diabetic asks
  const hit = cs.filter(c => c[2] !== 'planned' || c[3] !== 'planned');
  if (cls === 'diabetic') for (const c of cs) if (c[2] === 'urgent' || c[3] === 'urgent') fail(`${src}: the diabetic ask "${t}" shows the urgent line (${c[0]}, ${c[1]})`);
  const onlyAsk = hit.every(c => (c[2] === 'ask' || c[2] === 'planned') && (c[3] === 'ask' || c[3] === 'planned'));
  if (hit.length && onlyAsk && (A.askSign || A.sugarLow)(A.norm(t)) && !A.urgentNow(A.norm(t))) { n.asks++; continue; }   // the one-tap question: the sugar-low sign, or an urgent sign a guard touches (round 19)
  if (ACCEPTED.has(t) || [...ACCEPTED.keys()].some(k => LINEKEY.get(k) === t)) { n.accepted++; if (!hit.length) fail(`accepted: "${t}" is planned now: take it off the accepted list`); continue; }
  if (hit.length) fail(`${src} (${cls}): "${t}" is not planned: ${hit.slice(0, 3).map(c => `${c[0]}, ${c[1]}: ${c[2]}, phone ${c[3]}`).join('; ')}`); }
for (const t of BACKLOG.keys()) if (!C.some(x => x[2] === t)) fail(`backlog: "${t}" is not a corpus string`);
for (const t of ACCEPTED.keys()) if (!C.some(x => x[2] === (LINEKEY.get(t) || t))) fail(`accepted: "${t}" is not a corpus string`);
for (const t of MEDSONLY) if (!C.some(x => x[2] === t)) fail(`medicines-set-up only: "${t}" is not a corpus string`);
for (const t of PARTIAL.keys()) if (!BACKLOG.has(t)) fail(`partial: "${t}" is not on the backlog list`);
bad.slice(0, process.env.CO_ALL ? 1e9 : 60).forEach(x => console.log(x)); if (!process.env.CO_ALL && bad.length > 60) console.log(`... and ${bad.length - 60} more`);
console.log(`corpus: ${Object.keys(sums).length} files checksummed; ${n.strings} strings, ${n.cells} path and phone cells; ${n.caught} positives caught, ${n.backlog} on the backlog, ${n.medsonly} urgent on a medicines set-up only (S7), ${n.asks} with the one-tap question, ${n.accepted} accepted over-referrals, guarded ${n.guardedRef} referred and ${n.guardedPlan} planned where a guard word touches the month; ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
