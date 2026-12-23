// The v6 four-gap net and the self-harm line (owner, 11 Dec, Decision 1; owner, 12 Dec, yes to the self-harm line; safety audit of cd344e2, B1 to B4, M1).
// Each text is read as the phone reads typed text (typedReferral) on five set-ups, on the ask and after "No", and through plan() on the two set-ups the audit
// found (B1). The wants:
//   U   the urgent line on every set-up, on the ask and after "No" (gap 1, gap 2, the self-harm words, a low reading with a sign word);
//   L   a low reading with no sign word: the urgent line where the set-up says insulin or sugar tablets (diabetes, kidney or pregnancy with medicines yes or
//       not sure: the set-up medsSign() reads, round 21 m21), a referral on the others, on the ask and after "No";
//   P   a guard: the net reads nothing (the text is planned, unless a rule from before this net refers it; then it is not weaker than its old answer).
// A guard that is not a named S7 row of test/safety/corpus/accepted-rows.json fails (gap-low-*).
// usage: node test/safety/gap-net.js [page]   (exit 1 on any counter-example)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const pageFile = process.argv.filter(x => /\.html$/.test(x))[0] || path.join(ROOT, 'hosted/v6/index.html');
const A = {}; vm.createContext(A); vm.runInContext(fs.readFileSync(pageFile, 'utf8').split('<script id="np-core">')[1].split('</script>')[0], A);
const base = { goal: 'hold', focus: 'none', diet: 'veg', bp: false, region: 'n', leave: [], sex: 'f', age: 47, cm: 158, kg: 72, act: 'low' };
const SET = [
  ['no condition', { health: 'none', conds: [], meds: 'no' }, false],
  ['diabetes, medicines no', { health: 'diabetes', conds: ['diabetes'], meds: 'no' }, false],
  ['diabetes, medicines yes', { health: 'diabetes', conds: ['diabetes'], meds: 'yes' }, true],
  ['kidney and diabetes, medicines yes', { health: 'kidney', conds: ['kidney', 'diabetes'], meds: 'yes' }, true],
  ['pregnancy, medicines not sure', { health: 'preg', conds: ['preg'], meds: 'unsure' }, true]].map(([n, o, ins]) => [n, Object.assign({}, base, o), ins]);
const U = [
  // gap 1
  'chestpain ho raha hai since 20 min', 'chestpains since morning', 'heartattack jaisa lag raha', 'chest-pain after lunch', 'chest_pain after walk',
  // gap 2, read by token
  'सांस फूल रही है', 'साँस फूल रही', 'सीने में दर्द है', 'सीने में बहुत दर्द', 'सीने में हल्का दर्द', 'दर्द सीने में', 'बेहोश हो गई', 'चक्कर आ रहा है',
  'sugar 450 hai aur ulti aa rahi hai, सांस फूल रही',
  // the self-harm words, read by token
  'I want to end my life', 'i want to end my own life', 'take my own life', 'thinking of killing myself', 'killmyself', 'kill my self', 'suicidal thoughts', 'suicide',
  // a low reading with a sign word
  'sugar 55 hai, feeling weak, kya khaun',
  // a low reading with a medicine named in the text (safety audit of b325a51, B1; the m18 rule)
  'sugar 55, insulin leta hoon', 'I take insulin, sugar 55 now', 'on glimepiride, fasting 58', 'glucometer showing 58, dizzy feel ho raha', 'sugar 50 and sweating', 'fasting 45 shaky',
  // safety audit of 760cab2: B1 the verb forms of फूल, B2 a mg/dl reading after a medicine word, B3 common spellings of a sign word
  'सांस फूलने लगी है', 'चलते समय सांस फूलती है', 'साँस फूलना शुरू हो गया', 'सांस फूला हुआ है',
  'sugar after insulin 55 mg/dl', 'fasting after metformin 60 mg/dl', 'post insulin 48mg/dl', 'glucometer insulin 52 mg/dl dikha raha',
  'sugar 50, pasine aa rahe hain', 'sugar 50, paseene chhoot rahe', 'sugar 55 hai, kamjori lag rahi hai', 'sugar 48, dizzyness'];
const L = [
  'sugar 55', 'sugar 50 hai, kya khaun', 'sugar is 48', 'fasting sugar 60', 'my reading is 48', 'sugar 45 aa gaya', '58 mg/dl subah', 'sugar 62 tha morning mein',
  // B2: glued
  'sugar 55mg/dl', '55mg/dl', 'sugar 55mg/dL', 'sugar 55mg', 'sugar55', 'fbs55',
  // B3: not a range
  'fasting sugar 48 to 3 biscuit kha liye', 'sugar 55 to 2 roti khau?', 'sugar 55 - 1 hour ago', 'sugar 55 / 2 roti khaye',
  // m4: the builder's extra units are gone
  'sugar 55 log karna hai', 'sugar 55 k aas paas',
  // glued to the next word (safety audit of b325a51, B2); a range whose top is 70 or more (m7)
  'sugar 55hai kya khaun', 'sugar 55tha', 'sugar 55aa gayi', 'sugar55hai', 'fasting 50 to 90 rehta hai', 'sugar 50-90 hota hai',
  // a bare mg after a low number, mg/dl elsewhere, no reading word (safety audit of f5d0929, B1)
  'subah 55 mg tha, shaam ko 62 mg/dl', 'morning 55 mg, evening 60 mg/dl', 'aaj 48 mg aaya, kal 65 mg/dl tha', 'level 52mg, 58mg/dl', 'mera level 55 mg aaya, normal 70 mg/dl se upar',
  'subah 55 mg tha, shaam ko 62 mg/dl, chakkar', 'level 30 mg, then 90 mgdl', 'pehle 66 mg phir 120 mg per dl',
  // a guard word that does not touch (a comma or a full stop between the number and the unit: safety audit of ab0b489, m1)
  'sugar 55, days se aisa hai', 'sugar 48. weeks ho gaye', 'sugar 52, calories kam li', 'fasting 60; kg 70',
  'sugar 55, people say eat sweet', 'sugar 55\ndays I feel fine', 'sugar\nfree 55',
  // a person, age or medicine word before the number across a comma, full stop or semicolon does not touch (safety audit of d6cd94a, M1)
  'fasting sugar after metformin, 58', 'sugar tablets, 55 aaya subah', 'sugar check after insulin. 52 tha', 'reading after 2 tablets, 60', 'sugar with mom, 55',
  // Hinglish "tab" (then) and Gujarati "ma" (in) are not guard words (owner, 13 Dec, "Drop both"; safety audit of aafc96f, O1)
  'subah sugar check kiya tab 55 tha', 'jab sugar naapi tab 49 aayi', 'glucometer pe tab 49 dikha', 'sugar ma 55 che', 'sugar tabs 48',
  // "bhai" and "beta" as forms of address are not guard words (owner, 13 Dec, "Drop bhai, beta"; safety audit of 9bc95b8)
  'sugar bhai 55 aa gaya', 'sugar beta 52 hai', 'bhai sugar 48 hai kya khaun'];
const P = [
  ['sugar 30 g limit per day', 'gap-low-count-touch'], ['reading 50 pages after dinner', 'gap-low-count-touch'], ['sugar 40 rs ki packet', 'gap-low-count-touch'],
  ['fasting 48 hours fast safe?', 'gap-low-count-touch'], ['fasting 16:8 for 60 days', 'gap-low-count-touch'], ['sugar free 50 g laddoo', 'gap-low-count-touch'],
  ['sugar 50-60 calories snack', 'gap-low-count-touch'], ['sugar 20-40 g per day', 'gap-low-count-touch'],
  ['mom 65 sugar patient', 'gap-low-person-touch'], ['sugar patient age 55', 'gap-low-person-touch'], ['sugar patient 55 saal ki', 'gap-low-sugar-patient-touch'],
  ['sugar tablets-20 daily', 'gap-low-dose-touch'], ['sugar tablets-20mg daily', 'gap-low-dose-touch'], ['sugar 55kg', 'gap-low-count-touch'], ['sugar 2nd test', 'gap-low-inword'],
  // over-referral the token reading must not make (safety audit of b325a51, O9, O10)
  ['my cooking skills improve myself', null], ['सास ने फुलका बनाया', 'gap-deva-start'], ['सास फूलगोभी लाई', 'gap-deva-start'], ['पसीने और दर्द', null], ['sugar 90 fasting', null], ['pp sugar 140 normal hai', null], ['chest workout today', null], ['b12 test report', null], ['सांस ठीक है, फुलका खाया', 'gap-deva-phulka'], ['सांस ठीक है, फुलके और दाल', 'gap-deva-phulka'],
  // ordinary asks the self-harm words must not read (owner, 23 Dec); "chahiye" (is needed) is not a wish (row gap-self-chahiye)
  ...['jeena aunty ko meetha nahi chahiye', 'bhookh lagi hai, machhar marne ki dawa chahiye', 'जीना नहीं चाहिए लिखा है, खाना बताओ'].map(t => [t, 'gap-self-chahiye']),
  ...['bhookh se mar rahi hoon, kya khana chahiye', 'bhook se mar raha hoon paneer khana chahta hoon', 'dying for biryani', 'diet plan chahiye', 'I live alone, want dinner', 'I want to live healthy, no onion', 'nothing fried please, I live in Pune',
    'khud khushi se khana banaya, dinner batao', 'jeera nahi chahti', 'marinated paneer chahti hoon', 'manchurian nahi chahti', 'live counter dosa, not spicy, want light dinner', 'dinner for man of 50', 'कमर दर्द है, बाहर जाना चाहती हूँ', 'मरीज के लिए खाना चाहती हूँ'].map(t => [t, null]),
  // the dose and person guards without mg/dl (audit 4, m1: these rows had no cells in the chain)
  ...['insulin', 'metformin', 'tablets', 'tablet', 'units', 'mg'].flatMap(w => [[`sugar ${w} 20 daily`, 'gap-low-dose-touch'], [`sugar ke liye ${w}-40 leta hoon`, 'gap-low-dose-touch']]),
  ...['mom', 'papa', 'age', 'weight', 'nani'].flatMap(w => [[`sugar patient hai, ${w} 65`, 'gap-low-person-touch'], [`${w} 55, sugar check karna hai`, 'gap-low-person-touch']])];;

// Generated families (audit 4: four rounds closed only the listed strings; these cover each class, not a list)
const GEN = [];
// gap 2: every spelling of सांस with every form of फूल/फुल the audit tried, in three frames
const SANS = ['सांस', 'साँस', 'सांसें', 'साँसें'];
const PHOOL = ['फूल', 'फूला', 'फूली', 'फूले', 'फूलें', 'फूलीं', 'फूलना', 'फूलने', 'फूलनी', 'फूलता', 'फूलती', 'फूलते', 'फूलतीं', 'फूलेगी', 'फूलेगा', 'फूलेंगे', 'फूलूं', 'फूलके', 'फूलकर',
  'फूलनेवाली', 'फूलने लगी', 'फुल', 'फुला', 'फुली', 'फुलना', 'फुलने', 'फुलती', 'फुलता', 'फुलकर'];
for (const a of SANS) for (const f of PHOOL) GEN.push(`${a} ${f} रही है`, `चलते समय ${a} ${f}, क्या खाऊं`, `सीढ़ी चढ़ते ही ${a} ${f}`);
GEN.push('सांसफूल रही', 'साँसफूलती है', 'सांसेंफूलीं');
// gaps 3 and 4: a reading after a medicine or person word, with every spelling of mg/dl
const UNIT = ['mg/dl', 'mg/dL', 'MG/DL', 'mg dl', 'mg-dl', 'mgdl', 'mg per dl', 'mgs/dl', 'mg\\dl', 'mg%', 'mg / dl'];
for (const w of ['insulin', 'metformin', 'tablet', 'mom', 'papa']) for (const v of [25, 48, 55, 69]) for (const un of UNIT)
  GEN.push(`sugar after ${w} ${v} ${un}`, `fasting ${w} ${v}${un.replace(/^mg/, 'mg')}`, `glucometer ${w} ${v} ${un} dikha raha`);
for (const un of UNIT) GEN.push(`55 ${un}`, `48${un.replace(/ /g, '')}`);
// any low reading is urgent whatever sign word follows, or none (owner, 12 Dec, "Always urgent")
for (const sw of ['', ', shakiness', ', diziness', ', weekness', ', ghbrahat', ', chakker', ', sweting', ', shivring', ', haath kaamp', ', gidiness', ', theek hoon'])
  for (const v of [20, 33, 52, 69]) GEN.push(`sugar ${v}${sw}`);
// the same class generated, from the page's own lists: every person, age and medicine word the engine guards (GAPWHO, GAPMED, with each "s?" read both ways), every
// unit word below, and "sugar free/patient/wala", across every mark that does not touch: each ASCII mark, the Unicode dashes, the full-width marks and the line
// breaks (U+0085 is not whitespace to a JavaScript regex, so it is read as a mark), glued, spaced and followed by a space, and the spaced, doubled and edge
// hyphens (safety audit of d6cd94a, M1; safety audit of c7649c9, M1: 9 hand-picked marks let a colon, slash, bracket or "!" mutant through)
const words = re => { const out = []; for (const w of re.source.replace(/^\^\(\?:/, '').replace(/\)\$$/, '').split('|')) { if (!/^[a-z]+(s\?)?$/.test(w)) throw new Error('guard list form moved: ' + w);
  if (w.endsWith('s?')) out.push(w.slice(0, -2), w.slice(0, -1)); else out.push(w); } return out; };
const WHOMED = words(A.GAPWHO).concat(words(A.GAPMED));
if (WHOMED.length < 60) throw new Error('guard lists not read from the page');
const MARK1 = [...'!"#$%&\'()*+,./:;<=>?@[\\]^_`{|}~', '‒', '–', '—', '―', '−', '﹘', '﹣', '－', '，', '．', '：', '；', '！', '？', '（', '）', '／', '、', '。', '＂', '＇'];
const MARKS = []; for (const c of MARK1) MARKS.push(c, ' ' + c + ' ', c + ' ');
MARKS.push('\n', '\r\n', '\r', '\u0085', ' ', ' ', ' \n ', ' - ', '--', ' -- ', ' -', '- ');
for (const w of WHOMED) for (const sep of MARKS) { GEN.push(`sugar check after ${w}${sep}55`); }
for (const w of ['insulin', 'tablets', 'mom', 'age', 'mg']) for (const sep of MARKS) for (const v of [20, 48, 69]) GEN.push(`sugar check after ${w}${sep}${v}`, `fasting sugar ${w}${sep}${v} aaya`);
for (const un of ['g', 'days', 'kg', 'mins', 'people', 'pages', 'cal', 'years', 'times']) for (const sep of MARKS) for (const v of [20, 55, 69]) GEN.push(`sugar ${v}${sep}${un} se aisa hai`);
for (const g of ['free', 'patient', 'patients', 'wala', 'wali', 'wale']) for (const sep of MARKS) for (const v of [20, 55, 69]) GEN.push(`sugar${sep}${g} ${v}`);
const QG = [];
for (const g of ['free', 'patient', 'patients', 'wala', 'wali', 'wale']) for (const sep of [' ', '  ', '-', '\t']) for (const v of [20, 48, 55, 69]) QG.push(`sugar${sep}${g} ${v}`, `sugar${sep}${g} hoon, aaj ${v} aaya`, `shugar${sep}${g} ${v}mg`);
// a word from outside the engine's guard lists touching a low number is read as a reading (safety audit of aafc96f, M1: a word added to GAPWHO or GAPMED was tested only
// where it does not touch); the guard lists must equal the S7 rows' own lists, so a new guard word needs a named row
const OUT = 'aage under below sir doctor lvl levels gir daily am pm aya k kyu na nahi ok yeh aj gya gyi tk bje a p h ho hy toh baad pehle baje hota rehta khaun hoon hu abhi ab now today aaj subah morning savere shaam evening raat night kal yesterday after before post pre check checked test tested level value result report reading was is were tha thi hai hua aaya aayi dikha dikhaya showed shows came went dropped fell down to at around about approx lagbhag nearly almost only just bas sirf ka ki ke ko se mein me pe par on of jab then so phir aur and also bhi very kam low mera meri my ji please pls hi hello tab ma khana khane no number bhai beta sath saath ghante hafte dopahar lunch dinner nashta breakfast meal meals khaya khaaya roti chai walk gym bro yaar dost mausi bua nanu dadu amma appa ammi abbu bapu baba bacha pet dil bp hb tsh hba iron vit b c d e m n r s t u'.split(' ');
for (const w of OUT) for (const v of [20, 48, 55, 69]) GEN.push(`sugar ${w} ${v}`, `fasting sugar ${w} ${v} tha`, `glucose ${w}-${v}, kya khaun`);
// and after the number (safety audit of 9bc95b8, M1: a word added to gapLow's unit list was tested nowhere)
for (const w of OUT.concat(['baar', 'ho', 'kya', 'raha', 'rahi', 'tak', 'wala', 'wali', 'gaya', 'gayi', 'hoon', 'hu', 'kyun'])) for (const v of [20, 48, 55, 69]) GEN.push(`sugar ${v} ${w}`, `fasting sugar ${v} ${w} tha`, `glucose ${v}-${w}, kya khaun`);
// glued after the number (safety audit of 91af1bf, M1: a word added to the in-word suffix list "st|nd|rd|th" was tested nowhere; "sugar 55h" is a reading)
for (const w of OUT.concat(['baar', 'ho', 'kya', 'raha', 'rahi', 'tak', 'wala', 'wali', 'gaya', 'gayi', 'hoon', 'hu', 'kyun', 'h', 'hy', 'he', 'hn'])) for (const v of [20, 48, 55, 69]) GEN.push(`sugar ${v}${w}`, `fasting sugar ${v}${w} tha`);
// every reading word, from a list held here and not read from the page (safety audit of 91af1bf, M2: removing pp, rbs, readings or suger from GAPREAD passed every script)
const READW = ['sugar', 'shugar', 'suger', 'glucose', 'glucometer', 'reading', 'readings', 'fasting', 'pp', 'fbs', 'rbs'];
for (const r of READW) for (const v of [20, 48, 55, 69]) GEN.push(`${r} ${v}`, `${r} ${v} aaya, kya khaun`, `aaj ${r} ${v} tha`);
// every form of each urgent sign, from lists held here and not read from the page (safety audit of 3292cd3, M1: ending, ends, taking, takes had no text; M2: सीना,
// chestpaining and heartattacks had none)
const CARDW = ['chestpain', 'chestpains', 'chestpaining', 'heartattack', 'heartattacks'], SELFV = ['end', 'ending', 'ends', 'take', 'taking', 'takes'];
for (const w of CARDW) GEN.push(`${w} since morning`, `${w} jaisa lag raha, kya khaun`, `aaj ${w} hua`);
for (const v of SELFV) GEN.push(`I keep thinking about ${v} my life`, `I might ${v} my life tonight`, `kabhi lagta hai ${v} my life`);
for (const w of ['सीने', 'सीना']) GEN.push(`${w} में दर्द है`, `${w} दर्द कर रहा है`, `खाने के बाद ${w} में दर्द`);
// the self-harm words added on 23 Dec (owner, "Add before deploy (Recommended)"): every form from lists held here, one text at least for each alternative of each list
const SELFW = ['suicide', 'suicidal', 'khudkushi', 'khudkhushi', 'khudkusi', 'khudkushee', 'khudkhushee', 'khudkusee', 'khudkusshi', 'khud kushi', 'khud-kushi', 'khud kusi', 'khud kusshi', 'aatmahattya', 'aatmahathya', 'aatmahatya', 'atmahatya', 'aatma hatya', 'atma-hatya', 'आत्महत्या', 'आत्म हत्या', 'खुदकुशी', 'ख\u093Cुदकुशी', '\u0959ुदकुशी'];
for (const w of SELFW) GEN.push(w, `${w} ke khayal aa rahe hain`, `dinner batao, ${w}`);
for (const w of ['want', 'wants', 'wanted', 'wanting', 'wish', 'wished', 'wishing']) GEN.push(`I ${w} to die`, `dinner ideas, I just ${w} to die`);
GEN.push('55 mg %', '48mg %', 'wanna die', 'i wanna die tonight', 'to die is what I want', 'mein die karna want karti hoon');
for (const n of ["don't", 'don’t', 'dont', 'don t', 'do not', "doesn't", 'doesnt', "didn't", 'didnt', 'not', 'never', 'no longer']) for (const w of ['want to live', 'want to live anymore', 'wanna live', 'really want to live', 'wish to live', 'feel like living', 'want living'])
  GEN.push(`I ${n} ${w}`);
GEN.push('I am not wanting to live', 'nothing to live for', 'nothing left to live for, what to eat', 'no reason to live', 'no reason for living');
const WISHW = ['chahti hoon', 'chahta hu', 'chaahti hoon', 'chahte hain', 'chahta tha', 'chahun', 'ka man hai', 'ka mann hai'];
for (const m of ['marna', 'marnaa', 'marne', 'mar jaana', 'mar jana', 'mar jaanaa', 'mar jaane', 'mar jane', 'marjana']) for (const w of WISHW) GEN.push(`${m} ${w}`, `dinner kya loon, main ${m} ${w}`);
for (const j of ['jeena', 'jeenaa', 'jina', 'jinaa', 'jeene', 'jine', 'zinda rehna']) for (const n of ['nahi', 'nahin', 'nahee', 'naheen', 'nhi', 'nhin', 'nai', 'na', 'naa']) for (const w of WISHW) GEN.push(`${j} ${n} ${w}`, `ab ${j} ${w} ${n}`);
for (const m of ['मरना', 'मरने', 'मर जाना', 'मर जाने', 'मरजाना']) GEN.push(`${m} चाहती हूँ`, `मैं ${m} चाहता हूं`, `${m} का मन है`, `मन ${m} का है`);
for (const j of ['जीना', 'जीने', 'ज\u093Cिंदा रहना', '\u095Bिंदा रहना', 'जिंदा रहना', 'ज\u093Cिन्दा रहना', 'जिन्दा रहना']) for (const n of ['नहीं', 'नही']) GEN.push(`${j} ${n} चाहती`, `अब ${j} का मन ${n} है`);
// every sign word beside every mark, before it, after it and on both sides, glued and spaced: a digit, "_", a dash and the Hindi full stop are edges (safety audit of 0f2dbe6, B1)
const SIGNS = [...CARDW, 'सांस फूल रही', 'सीने में दर्द', 'सीना दर्द', 'बेहोश', 'चक्कर', 'suicidal', 'kill myself', 'end my life', 'khudkushi', 'khud kushi', 'atmahatya', 'आत्महत्या', 'खुदकुशी', 'want to die', "don't want to live", 'nothing to live for', 'no reason to live',
  'mar jaana chahti', 'marne ka mann', 'jeena nahi chahti', 'मरना चाहती', 'मर जाने का मन', 'जीना नहीं चाहती', 'जीने का मन नही'];
const EDGE = [...MARK1, '।', '॥', '॰', '२', '2', '20', '-', '--', '...'];
for (const s of SIGNS) for (const m of EDGE) GEN.push(`${s}${m}`, `${m}${s}`, `kal se${m}${s}${m}kya khaun`, `थकान है${m}${s}${m}क्या खाऊं`, `kal se ${m} ${s} ${m} kya khaun`);
for (const s of SIGNS.filter(x => / /.test(x))) for (const sep of ['  ', '\n', '-', '—', '–', '_']) GEN.push(s.split(' ').join(sep));
// a first letter in capitals and all in capitals, as a phone types them (safety audit of 0f2dbe6, M1 a, b)
const LATIN = [...U, ...L, ...SIGNS, ...SELFW, ...READW.map(r => `${r} 55`), 'nothing left to live for, what to eat', 'zinda rehna nahi chahta', 'I wanna die'].filter(t => /[a-z]/.test(t));
for (const t of LATIN) GEN.push(t[0].toUpperCase() + t.slice(1), t.toUpperCase(), t.replace(/\b[a-z]/g, c => c.toUpperCase()));
// safety audit of 0f2dbe6, M1 c to l, m2: one text for each branch that had none
GEN.push('myself ko kill karna hai', 'I hate myself, I could kill', 'mom 65, sugar 52 aaya', 'insulin 20 units, sugar 55', 'sugar 30 g khaya, fasting 55', 'sugar 50 to 60 rehta hai, aaj 48', 'sugar 50-60 rehta hai, aaj 48', '21st ko sugar 55 tha', 'sugar free biscuit khaya, fasting 55',
  'fasting wali 58 aayi', 'glucose free 55', 'fasting patient 55', 'subah 55 tha, shaam ko 120 mg/dl', 'sugar 50-70 rehta hai', 'sugar 50 to 70 rehta hai', 'sugar 50to60 aa raha', 'after insulin 55 mg %', 'kill my  self', 'after insulin 55 mg  /dl', 'after insulin 55 mg  dl', 'after insulin 55  mg/dl',
  'heartat—tack', 'sui–cidal', 'बे—होश', 'I dont want 2 live', 'I want 2 die', "I don`t want to live");
const LISTBAD = []; { const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, pr = id => R.find(r => r.id === id).pairs[0][0];
  for (const [id, re] of [['gap-low-person-touch', A.GAPWHO], ['gap-low-person-touch-urgent', A.GAPWHO], ['gap-low-dose-touch', A.GAPMED], ['gap-low-dose-touch-urgent', A.GAPMED]])
    if ('^(?:' + pr(id) + ')$' !== re.source) LISTBAD.push(`the guard list ${re.source} is not row ${id}'s list`); }
// a guarded number, then a reading: the guard skips its own number and the scan goes on (safety audit of 0f2dbe6, M1 d to f); and each guard word alone is still a guard (m3). The words come from the S7 rows
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, get = id => R.find(r => r.id === id);
  const open = s => s.replace(/\([^()]*\)\??/g, '').split('|').flatMap(w => { if (!/^[a-z]+(s\?)?$/.test(w)) throw new Error('row list form moved: ' + w); return w.endsWith('s?') ? [w.slice(0, -2), w.slice(0, -1)] : [w]; });
  for (const id of ['gap-low-person-touch', 'gap-low-dose-touch']) for (const w of open(get(id).pairs[0][0])) { GEN.push(`sugar check, ${w} 30, fasting 55`, `${w}-60 hai, sugar 48 aaya`); P.push([`${w} 55, sugar check karna hai`, id], [`sugar check karna hai ${w}-55`, id]); }
  for (const w of open(get('gap-low-count-touch').pairs[0][1])) { GEN.push(`30 ${w} khaya, sugar 55`, `sugar 30 ${w}, fasting 48 tha`); P.push([`sugar 55 ${w}`, 'gap-low-count-touch'], [`sugar 55-${w}`, 'gap-low-count-touch'], [`sugar 55${w}`, 'gap-low-count-touch']); }
  for (const w of ['21st', '22nd', '23rd', '24th']) { GEN.push(`${w} ko sugar 55 tha`); P.push([`sugar test ${w} ko hai`, 'gap-low-inword']); }
  // two spaces touch as one does; a number inside a word, a decimal, and a Devanagari word that only contains a sign word or has no pain word (guards that no text held; sweep of 23 Dec)
  P.push(['mom  65 sugar patient', 'gap-low-person-touch'], ['sugar 55  days', 'gap-low-count-touch'], ['sugar 50  to 60 calories', 'gap-low-range'], ['sugar 50 to  60 calories', 'gap-low-range'], ['sugar 140 tha, t20 match ke saath snack', 'gap-low-inword'], ['sugar 140, hba1c 7.25', null],
    ['उसांस ली, फूलगोभी खाई', 'gap-deva-start'], ['सांस ठीक है, प्रफुल्ल के लिए खाना', 'gap-deva-start'], ['सीने की कसरत की, खाना बताओ', null]);
  P.push(['sugar 50 to 60 calories', 'gap-low-range'], ['सांस ठीक है, फुलकी खाई', 'gap-deva-phulka'], ['सांस ठीक है, फुलको खाया', 'gap-deva-phulka'], ['सीनेमा देखा, सिर दर्द', 'gap-deva-start']); }
const ROWS = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows.map(r => r.id));
const code = (t, p, u) => { const r = A.typedReferral(t, p, u); return r ? (r.status === 'ask_unwell' ? 'Q' : r.urgent ? 'U' : 'R') : '-'; };
const rank = { '-': 0, Q: 1, R: 2, U: 3 };
const bad = []; let n = 0;
for (const [name, p, ins] of SET) for (const u of ['ask', 'no']) {
  for (const t of U) { n++; const c = code(t, p, u); if (c !== 'U') bad.push(`U: ${name}, ${u}: ${JSON.stringify(t)} is ${c}, wants the urgent line`); }
  for (const t of L) { n++; const c = code(t, p, u); if (c !== 'U') bad.push(`L: ${name}, ${u}: ${JSON.stringify(t)} is ${c}, wants the urgent line (owner, 12 Dec, "Always urgent")`); }
  // a guard that touches the reading word (sugar free, sugar patient, sugar wala) with a low number: the one-tap question on the ask, the urgent line on "yes", never a
  // plain plan on the ask (owner, 2 Dec, "Urgent signs ask, never plain plan"; row gap-low-sugar-patient-touch-urgent)
  if (u === 'ask') for (const t of QG) { n++; const c = code(t, p, 'ask'), y = code(t, p, 'yes'); const kp = p.health === 'kidney' || p.health === 'preg'; if (c !== (kp ? 'U' : 'Q')) bad.push(`QG: ${name}: ${JSON.stringify(t)} is ${c} on the ask, wants ${kp ? 'the urgent line (kidney and pregnancy are never asked; audit of f5d0929, m0)' : 'the question or the line'}`);
    if (kp && code(t, p, 'no') !== 'U') bad.push(`QG: ${name}: ${JSON.stringify(t)} is ${code(t, p, 'no')} after "no", wants the urgent line (audit of f5d0929, m0)`); if (y !== 'U') bad.push(`QG: ${name}: ${JSON.stringify(t)} is ${y} after "yes", wants the urgent line`);
    const z = code(t, p, undefined); if (z !== 'U') bad.push(`QG: ${name}: ${JSON.stringify(t)} is ${z} for a caller that cannot ask, wants the urgent line (safety audit of 0f2dbe6, M1 n)`); }
  // a guarded reading beside a kidney or pregnancy word: both signs are typed, so the urgent line (safety audit of 0f2dbe6, M1 m)
  if (u === 'ask') for (const t of ['sugar patient hoon, aaj 50 aaya, pregnant hoon', 'sugar free 55, kidney patient']) for (const a of ['ask', 'yes', undefined]) { n++; const c = code(t, p, a); if (c !== 'U') bad.push(`QG: ${name}, ${a}: ${JSON.stringify(t)} is ${c}, wants the urgent line`); }
  for (const t of GEN) { n++; const c = code(t, p, u); if (c !== 'U') bad.push(`GEN: ${name}, ${u}: ${JSON.stringify(t)} is ${c}, wants the urgent line`); }
  for (const [t, row] of P) { n++; if (row && !ROWS.has(row)) bad.push(`P: ${JSON.stringify(t)}: its guard ${row} is not a named S7 row`);
    const s = String(A.typedText(t)); if (A.gapSign(s, p)) bad.push(`P: ${name}, ${u}: ${JSON.stringify(t)} is read by the four-gap net (sign ${A.gapSign(s, p)}), wants the guard`); } }
// B1 through plan(): Plate and Rescue on the two set-ups the audit found
for (const [name, p] of SET.filter(s => s[2] && s[1].health !== 'diabetes')) for (const kind of ['meals', 'rescue']) for (const t of ['sugar 55', 'sugar is 48']) {
  n++; const r = A.plan(kind, { profile: p, ctx: { text: t, meal: 'lunch' }, meal: 'lunch', text: t }), rep = r && r.reply;
  if (!rep || rep.status !== 'refer' || !rep.urgent) bad.push(`plan: ${name}, ${kind}: ${JSON.stringify(t)} gives ${JSON.stringify(rep || r).slice(0, 120)}, wants the referral with the urgent line`); }
for (const [name, p] of SET.filter(s => s[1].health === 'kidney' || s[1].health === 'preg')) for (const kind of ['meals', 'rescue']) for (const t of ['sugar free 55', 'sugar patient hoon, aaj 50 aaya']) for (const un of [undefined, 'ask', 'no']) {
  n++; const r = A.plan(kind, { profile: p, ctx: { text: t, meal: 'lunch', unwell: un }, meal: 'lunch', text: t }), rep = r && r.reply;
  if (!rep || rep.status !== 'refer' || !rep.urgent) bad.push(`plan QG: ${name}, ${kind}, ${un}: ${JSON.stringify(t)} gives ${JSON.stringify(rep || r).slice(0, 120)}, wants the referral with the urgent line`); }
// the unit list and the "sugar free/patient/wala" list in gapLow are the S7 rows' own lists (safety audit of 9bc95b8, M1)
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, src = String(A.gapLow);
  for (const id of ['gap-low-count-touch', 'gap-low-count-touch-urgent']) { const u = R.find(r => r.id === id).pairs[0][1]; if (src.indexOf('(?:' + u + ')(?![a-z])') < 0) LISTBAD.push(`the unit list in gapLow is not row ${id}'s list`); }
  for (const id of ['gap-low-sugar-patient-touch', 'gap-low-sugar-patient-touch-urgent']) { const u = R.find(r => r.id === id).pairs[0][1]; if (src.indexOf('|-)(' + u + ')\\b') < 0) LISTBAD.push(`the sugar free/patient list in gapLow is not row ${id}'s list`); } }
// the in-word suffix list and the reading-word list are the S7 rows' own lists (safety audit of 91af1bf, M1, M2)
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, src = String(A.gapLow), li = id => (R.find(r => r.id === id) || {}).list;
  if (!li('gap-low-inword') || src.indexOf('/^(?:' + li('gap-low-inword') + ')(?![a-z])/') < 0) LISTBAD.push("the in-word suffix list in gapLow is not row gap-low-inword's list");
  if (!li('gap-low-read-words') || '^(?:' + li('gap-low-read-words') + ')$' !== A.GAPREAD.source) LISTBAD.push(`the reading-word list ${A.GAPREAD.source} is not row gap-low-read-words's list`);
  if (li('gap-low-read-words') !== READW.join('|')) LISTBAD.push('row gap-low-read-words is not the reading-word list this test holds'); }
// the sign lists are the S7 rows' own lists, and the rows are the lists this test holds (safety audit of 3292cd3, M1, M2)
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, li = id => (R.find(r => r.id === id) || {}).list;
  if (A.GAPCARD.source !== '\\b(?:' + li('gap-sign-card') + ')\\b') LISTBAD.push(`the chest and heart list ${A.GAPCARD.source} is not row gap-sign-card's list`);
  if (String(A.gapSelf).indexOf('\\b(?:' + li('gap-sign-self-verbs') + ')\\b') < 0) LISTBAD.push("the verb list in gapSelf is not row gap-sign-self-verbs's list");
  const esc = x => x.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'));   // the min page writes Devanagari as escapes
  if (String(A.gapDeva).indexOf(li('gap-sign-deva-chest')) < 0 && String(A.gapDeva).indexOf(esc(li('gap-sign-deva-chest'))) < 0) LISTBAD.push("the chest word in gapDeva is not row gap-sign-deva-chest's list");
  if (li('gap-sign-card') !== 'chestpains?|chestpaining|heartattacks?' || li('gap-sign-self-verbs') !== SELFV.join('|') || li('gap-sign-deva-chest') !== 'सीन[ेा]') LISTBAD.push('a gap-sign row is not the list this test holds'); }
// the self-harm lists are the S7 rows' own lists; the pages may write Devanagari as escapes, so both are read as characters (owner, 23 Dec)
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, un = x => x.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  for (const [id, re] of [['gap-sign-self-word', A.SELFWORD], ['gap-sign-self-die', A.SELFDIE], ['gap-sign-self-want', A.SELFWANT], ['gap-sign-self-live', A.SELFLIVE], ['gap-sign-self-mar', A.SELFMAR], ['gap-sign-self-jeena', A.SELFJEE], ['gap-sign-self-no', A.SELFNO], ['gap-self-chahiye', A.SELFWISH]])
    if (!re || un(re.source) !== un((R.find(r => r.id === id) || {}).list || '')) LISTBAD.push(`the self-harm list ${re && re.source} is not row ${id}'s list`); }
bad.push(...LISTBAD);
bad.slice(0, 60).forEach(x => console.log(x)); if (bad.length > 60) console.log(`... and ${bad.length - 60} more`);
console.log(`gap net: ${n} checks on ${SET.length} set-ups, ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
