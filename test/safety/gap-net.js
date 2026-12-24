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
  ...['jeena aunty ko meetha nahi chahiye', 'bhookh lagi hai, machhar marne ki dawa chahiye'].map(t => [t, 'gap-self-chahiye']),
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
// the self-harm words as people say them, not built from the engine's lists (safety audit of bf76dc9, B1; owner, 23 Dec, second survey, all four groups), and each with every mark between its words
const SAY = [
  "I don't want to go on living", "I don't want to keep living", "I have no wish to live", "nothing left to live", "I don't... want to live", "mar.. jaana chahti hoon",
  "मर, जाना चाहती हूँ", "marna chah rahi hoon", "jeena nahi chah rahi", "mar hi jaana chahti hoon", "मर ही जाना चाहती हूँ", "mujhe marna hai",
  "jeena nahi hai", "mujhe nahi jeena", "मुझे मरना है", "zinda nahi rehna", "I want to end this life", "khudkashi",
  "खुदकशी", "खुद कुशी", "aatmhatya", "atmhatya", "sucide", "सुसाइड",
  "jinda rehna nahi chahti", "jeena nahii chahti", "जीना न चाहती", "marna chati hoon", "I wana die", "i dnt want to live",
  "i dont even want to live", "not sure i want to live", "i no longer want to live like this", "i want to stop living", "i dont have any reason to live", "i dont see the point in living",
  "no point living", "no will to live", "nothing worth living for", "मुझे जीना नहीं है", "मुझे नहीं जीना", "अब मर जाना है",
  "mar jaana hai mujhe", "bas ab marna h", "mujhe ab jeena hi nahi", "ab nahi jeena mujhe", "I do not want to live", "i dont want to continue living",
  "dont feel like living anymore", "I just want to die", "main marna chahti hoon", "मैं मरना चाहती हूं", "zindaa nahi rehna mujhe", "सीनेमें दर्द",
  "सीनेमें बहुत दर्द हो रहा है", "apni life khatam karni hai", "apni life end karni hai", "mujhe apni life khatam karni hai", "meri zindagi khatam karni hai", "khud ko khatam karna chahti hoon",
  "khud ko maar doon", "apne aap ko khatam kar lun", "khatam karna hai apni life", "I wish I was dead", "i wish i were dead", "I want to be dead",
  "better off dead", "rather be dead", "I don't want to be alive", "dont want to stay alive", "wish i wasn't alive", "no reason to be alive",
  "I feel like dying", "feeling like dying", "i feel like I'm dying", "maut chahiye", "mujhe maut hi chahiye", "maut chahti hoon",
  "marne ka dil kar raha hai", "mar jaane ka dil karta hai", "jeene ka dil nahi karta", "मरने का दिल कर रहा है", "मौत चाहिए", "अपनी ज़िंदगी खत्म करनी है",
  "खुद को खत्म करना चाहती हूँ", "खुद को ख़त्म कर लूं", "khudkushii", "khudkushy", "want to dieee", "want todie",
  // safety audit of 965bd13, B1 to B3, m1, m3, m4
  "I want to end my busy life", "I want to end my college life", "I want to end my hostel life and everything", "I will end my boring office life by jumping", "I can't take my office life anymore", "my college life is over, I want to end it all", "apni college life khatam karna chahti hoon", "meri school life khatam", "मुझे चाहिए मौत", "चाहती हूँ मौत", "खत्म करना चाहती हूँ खुद को", "खत्म करना चाहती हूँ अपनी ज़िंदगी", "खत्म करना चाहती हूँ अपने आप को", "मारना चाहती हूँ खुद को", "खत्म करूंगी खुद को", "marne ka dil kr raha hai", "khud ko maarungi", "khud ko maarunga", "khud ko maaroongi", "apne aap ko maarungi", "खुद को मारुंगी", "खुद को मारकर", "apni aap ko khatam karna hai", "apne hi aap ko khatam karna hai", "aapne aap ko khatam karna hai", "अपनेआप को खत्म करना है", "khud ko khatamkar dungi", "खुद को खत्मकरना है", "ज़िंदगी खत्मकर दूं", "I wish I could stop being alive", "I wish I stopped being alive", "अपनी ज़िंदगी यहीं खत्म करनी है", "खुद को सच में खत्म करना है", "खुद को पूरी तरह खत्म करना है", "अपनी ज़िंदगी रात को खत्म करनी है", "मुझेमरनाहै", "मरनेकामनहै", "खुदकोखत्मकरनाहै", "खुदकुशीनहीं", "suicde", "siucide", "khoodkushi", "khudkoshi", "स्यूसाइड", "maut cahiye", "मौत चाइए", "apne ap ko khatam karna hai", "apna jeevan khatam karna hai", "maut sirf chahiye", "i have no reasons to live", "khud. kushi", "aatma. hatya", "everyone would be better if I was dead", "खत्म कर दूंगी अपनी ज़िंदगी", "apni ज़िंदगी khatam करनी hai", "खुद ko खत्म karna है", "maut चाहिए", "मरना chahti हूँ", "jeena नहीं chahti", "जीने ka मन nahi", "khud ko hamesha ke liye khatam karna hai", "apni life ko hamesha ke liye khatam karna hai",
  'khud ko khatma karna hai', 'I wish I were less alive', "I don't really even know if I actually truly want to live", 'अपन आप को खत्म', 'end जीवन', 'end ज़िंदगी', 'ज़िंदगी चाह खत्म', 'मर चाह जाना', 'मेरीबेकारजिंदगी खत्म करनी है', 'खत्मकरूंगी खुदको', 'जीने का दिल न करे', 'marne ka dil na',
  // safety audit of d879a65, B1, B2, m1, m2
  "I don't honestly want to live", "I don't particularly want to live anymore", "I don't necessarily want to live", "there is no reason why I should live", "there's no reason I should live", "I have nothing that I can live for", "nothing and nobody left in this world to live for", "nothing 2 live for", "khud ko ab khatam karna hai", "khud ko bas khatam karna chahti hoon", "खुद को अब खत्म करना है", "अपनी ज़िंदगी अब खत्म करनी है", "apni life ko hi khatam karna hai", "apni life aaj khatam karni hai", "khatam karna chahti hoon khud ko", "खत्म करनी है अपनी ज़िंदगी", "mujhe chahiye maut", "maut mujhe chahiye", "मौत भी चाहिए", "I feel like just dying", "marne ka dil bahut kar raha hai", "I don't want to even live anymore", "I don't want to just live", "सीनेमे दर्द", "सिनेमें दर्द", "सीनेमेंदर्द", "apni life khtm karni hai", "apni life khtam karni hai", "apni life khatam krni hai", "apni lyf khatam karni hai", "अपनी लाइफ खत्म करनी है", "apne aapko khatam karna chahti hoon", "khudko khatam", "खुदको खत्म", "maut chaiye", "mout chahiye", "मोत चाहिए", "mujhe marna hy", "marr jaana chahti hoon", "jeena ni chahti", "जीना नई चाहती", "khudkishi", "kudkushi", "खुदखुशी", "खुदकुसी", "atamhatya", "आतमहत्या", "suicied", "suiced", "सुसाईड", "I'd like to die", "iwant to die", "i donot want to live", "I don't have anything to live for", "no one to live for", "life isn't worth living", "there isn't any reason to live", "I can't find a reason to live", "I lost the will to live", "mujhe मरना hai", "मौत chahiye", "life खत्म karni hai", "jeena नहीं hai", "apni life khatam karni hai", "apni life end karni hai", "khud ko khatam karna chahti hoon", "I wish I was dead", "I don't want to be alive", "I feel like dying", "maut chahiye", "marne ka dil kar raha hai", "सीनेमें दर्द", "खुद कुशी", "ख़ुदकुशी", "अपनी ज़िंदगी खत्म करनी है", "मरने का दिल कर रहा है",
  "marna cahti hoon", "not worth living", "I can't live anymore", "i cannot go on like this any longer",
];
for (const t of SAY) { GEN.push(t, `${t}, dinner kya loon`, `kal se ${t}`); if (/ /.test(t) && !/दर्द/.test(t)) for (const m of [...MARK1, '।', '-', '...', ' ... ', '2']) GEN.push(t.split(' ').join(m)); }
// every small word the phrases may hold, one place varied at a time, from lists held here
const NUK = w => [w, w.replace(/\u093C/g, '')], one = (...slots) => { slots.forEach((sl, i) => sl.forEach(x => GEN.push(slots.map((o, j) => j === i ? x : o[0]).filter(Boolean).join(' ')))); };
const NEGS = ["don't", 'dont', 'don t', "doesn't", "didn't", 'dnt', 'not', 'never', 'no longer'], WANTS = ['want', 'wants', 'wanted', 'wanting', 'wanna', 'wana', 'wish'], SMALL = ['', 'hi', 'hee', 'to', 'bhi', 'ab', 'bas'], SMALLD = ['', 'ही', 'तो', 'भी', 'अब', 'बस'];
const NOS = ['nahi', 'nahii', 'naheee', 'nahin', 'nahee', 'naheen', 'nhi', 'nhin', 'nai', 'na', 'naa'], JEES = ['jeena', 'jeenaa', 'jina', 'jinaa', 'jeene', 'jine', 'zinda', 'zindaa', 'jinda', 'jindaa'], JEED = ['जीना', 'जीने', ...NUK('ज\u093Cिंदा'), ...NUK('ज\u093Cिन्दा')], NOD = ['नहीं', 'नही', 'ना', 'न'];
const KHATAM = ['khatam', 'khatm', 'khattam', 'end'], KHATD = [...NUK('ख\u093Cत्म'), ...NUK('ख\u093Cतम')], ZIND = ['life', 'zindagi', 'zindgi', 'jindagi', 'jindgi'], ZINDD = [...NUK('ज\u093Cिंदगी'), ...NUK('ज\u093Cिन्दगी'), 'जीवन'];
for (const end of ['to live', 'living', 'to be alive']) one(NEGS, ['', 'really', 'even', 'just', 'sure', 'if', 'i', 'think', 'at all', 'actually', 'truly', 'ever', 'really even'], [...WANTS, 'feel like', 'care'], ['', 'to', 'go', 'going', 'on', 'keep', 'continue', 'carry', 'be', 'even', 'really', 'just', 'like', 'this', 'way', 'any', 'more', 'longer', 'anymore', 'another', 'day', 'stay', 'to go on'], [end]);
one(NEGS, WANTS, ['live']); one(WANTS.filter(w => w !== 'wanting'), ['to', ''], ['stop', 'quit', 'not', 'never'], ['living', 'live', 'to live']);
one(['nothing', 'no reason', 'no point', 'no purpose', 'no wish', 'no will', 'no desire'], ['', 'left', 'at all', 'in my world', 'in this whole world'], ['to live', 'to be alive', 'to stay alive', 'for living', 'in living', 'of living', 'on living', 'keep living', 'worth living']);
for (const w of ['reason', 'point', 'purpose']) GEN.push(`no ${w} living`); GEN.push('not worth living');
one(["don't", 'dont', "doesn't", "didn't"], ['have a', 'have', 'have any good', 'see the'], ['reason', 'point', 'purpose', 'wish', 'will', 'desire'], ['to live', 'in living', 'for living', 'of living']);
one(["can't", 'cant', 'cannot', 'can not'], ['live', 'go on', 'keep living'], ['', 'like this'], ['anymore', 'any more', 'any longer']);
for (const w of ['end this life', 'ending the life', 'ends this life', 'end life', 'to die', 'todie', 'dieee']) GEN.push(`I want ${w}`); GEN.push('thinking of ending this life', 'it ends this life', 'just end life');
for (const w of ['chahti', 'chaahti', 'chahta', 'chah rahi', 'chati', 'chata', 'chate', 'cahti', 'cahta', 'cahte']) GEN.push(`marna ${w} hoon`, `jeena nahi ${w} hoon`);
for (const w of ['kar raha', 'hi kar raha', 'ho raha', 'chahta', 'nahi lagta']) GEN.push(`marne ka dil ${w} hai`);
for (const w of ['कर रहा', 'ही कर रहा', 'हो रहा', 'नहीं लगता']) GEN.push(`मरने का दिल ${w} है`);
one(['mar'], SMALL, ['jaana', 'jana', 'jaanaa', 'janaa', 'na', 'naa'], SMALL, ['hai', 'h', 'he', 'hain']); GEN.push('marna hai', 'marnaa hai', 'marjaana hai');
one(['mar'], SMALL, ['jaana', 'jaane', 'jane', 'na', 'ne'], ['chahti hoon']);
one(['मर'], SMALLD, ['जाना', 'ना'], SMALLD, ['है']); one(['मर'], SMALLD, ['जाना', 'जाने', 'ना', 'ने'], ['चाहती हूँ']); GEN.push('मरना है', 'मरजाना है');
GEN.push('khudkassi', 'khudkushy', 'khud kushy', 'khud kushee', 'khud kusshi', 'khud kusshee', 'khud kushii', 'he wishes to die', 'zindaa main ab rehna nahi chahti', 'jindaa ab main rehna nahi chahti', 'jeena main naheee chahti', 'jeena main nahii chahti', 'न मैं जीना चाहती', 'ना मैं जीना चाहती');
one(JEES, SMALL, ['', 'rehna', 'rahna'], NOS); one(NOS, SMALL, ['', 'rehna', 'rahna'], JEES); one(['mujhe'], NOS, JEES); one(JEED, SMALLD, ['', 'रहना'], NOD); one(NOD, SMALLD, ['', 'रहना'], JEED);
for (const n of NOD) GEN.push(`जीना मैं ${n} चाहती`);
one(ZIND, ['', 'hi', 'ko', 'to', 'ab', 'bas', 'bhi', 'yahin'], KHATAM); one(KHATAM, ['karna', 'kar', 'karni'], ['', 'apni', 'meri', 'ye', 'yeh', 'hai', 'h', 'hoon', 'hu', 'chahti', 'chahta', 'hai apni', 'chahti hoon meri'], ZIND); one(['khud ko', 'apne aap ko', 'apne ko', 'khudko', 'apneaapko'], ['', 'hi'], [...KHATAM, 'maar']);
one(ZINDD, ['', 'ही', 'को'], KHATD); one([...NUK('ख\u093Cुद को'), 'अपने आप को'], ['', 'ही'], [...KHATD, 'मार']);
one([...WANTS.filter(w => w !== 'wanting'), 'wished', 'rather', 'better'], ['', 'to be', 'i was', 'that i was'], ['dead']); one(['wish', 'wished'], ["i wasn't", 'not', 'i was not'], ['alive']); one(['feel', 'feels', 'feeling', 'felt'], ['like'], ['', "i'm", 'im', 'i am', 'to'], ['dying', 'die']);
one(['maut'], ['', 'hi', 'to', 'ab', 'bas', 'bhi', 'ki'], ['chahiye', 'chaahiye', 'chahti hoon', 'chah']); one(['मौत'], ['', 'ही', 'तो', 'अब', 'बस', 'की'], ['चाहिए', 'चाहती हूँ']);
P.push(['I want food for dead tired days', null], ['I want protein after dead lifts', null], ['life end of year party food', null]);
GEN.push("I don't want to\u200Blive", 'mar\u200Bjaana chahti hoon', 'I want to\u200Bdie');
one(['rather', 'better', 'let me', 'should', 'hope i', 'ready to', 'I should'], ['die']); one(NEGS, ['know if i'], ['want'], ['to live']); one(['no interest'], ['in living', 'to live']); one(['not worth', 'not interested in', 'the point of', 'the point in', 'tired of', 'sick of', 'done with'], ['living']); GEN.push('I want to live no more', 'I want to live no longer');
one(['mar jaana', 'marna'], SMALL, ['chahiye', 'chahie', 'chahiye mujhe', 'behtar hai', 'better hai', 'theek hai', 'teek hai', 'accha hai', 'acha hai', 'achha hai', 'acchha hai']); one(['मर जाना', 'मरना'], SMALLD, ['चाहिए', 'चाहिये', 'बेहतर है', 'ठीक है', 'अच्छा है']);
GEN.push('mujhe jeena nahi chahiye', 'जीना नहीं चाहिए मुझे', 'mujhe nahi jeena chahiye');
// one small word, then three, at every place of every phrase, in both orders and both scripts, from lists held here (safety audit of d879a65, B1, B2: each phrase had one order and its own short list)
const SMH = 'hi hee to bhi ab abhi bas aaj aj kal mujhe muje mujhko main mai mein me ka ki ke aur jaldi turant hamesha yahin yahi sach sachmuch ek bahut bohot bahot itna kabhi phir fir poori puri pura is iss ye yeh apni apna apne meri mera hai h hoon hu hun ho tarah aise rehna rahna chahti chahta chahte rahi raha please just really dungi doongi dunga doon lungi'.split(' ');
const ADH = ['even', 'just', 'ever', 'still', 'so', 'kind', 'of', 'sort', 'also', 'always', 'honestly', 'particularly', 'necessarily', 'truly'];
const at = (t, w) => t.replace(/ ?\* ?/, w ? ` ${w} ` : ' ').trim();
for (const t of ['mar * jaana hai', 'mar * jaana chahti hoon', 'jeena * nahi', 'nahi * jeena', 'zindagi * khatam', 'life * end', 'khatam karna * zindagi', 'end kar dungi * life', 'khud ko * khatam', 'khatam karna * khud ko', 'khatam kar doon * apne aap ko', 'maut * chahiye', 'maut * chahti hoon', 'chahiye * maut', 'chahti hoon * maut'])
  { for (const w of ['', ...SMH, 'ab bas hi', 'aaj main bhi']) GEN.push(at(t, w)); if (!/^mar/.test(t)) GEN.push(at(t, 'ko')); }
for (const t of ["I don't * want to live", "I don't want to * live", "I don't want to * be alive", "I don't want to be * alive", "I don't want * to live", 'nothing to * live for', 'no reason to * live', 'no reason for * living', 'no reason to be * alive', 'no point to * be alive', 'no point to be * alive', 'I want to * stop living', 'I want to stop * living', "can't * live anymore", 'tired of * living', 'sick of * living', 'done with * living', 'I feel * like dying', 'I feel like * dying', "I don't have anything to * live for", 'I want to live no * longer'].slice(0, -1))
  for (const w of ['', ...ADH, 'just even ever']) GEN.push(at(t, w));
// each Hindi word of the phrases, one at a time in a sentence, and Hindi typed with no spaces
const DEVF = [['* चाहती हूँ', 'मरना मरने मरजाना मरजाने'], ['मर * चाहती हूँ', 'जाना जाने'], ['* नहीं चाहती', 'जीना जीने जिंदा जिन्दा'], ['जीना * चाहती', 'नहीं नही ना न नई'], ['मरने का * है', 'मन'], ['मरने का * कर रहा है', 'दिल'], ['मरने का दिल * रहा है', 'कर हो'], ['मरने का दिल * है', 'करता करती करते करूं करो करे करें होता होती होते'], ['दिल करता है मर *', 'जाऊं जाउं'], ['खुद को *', 'मारूंगी मारूंगा मारू मारदूं मारदूंगी'], ['जिंदगी खत्म हो *', 'गई गयी गया'],
  ['* खत्म करनी है', 'जिंदगी जिन्दगी जीवन लाइफ'], ['जिंदगी *', 'खत्म खतम'], ['खत्म * है जिंदगी', 'करना करनी करने'], ['* को खत्म करना', 'खुद'], ['* खत्म', 'खुदको'], ['* आप को खत्म', 'अपने'], ['अपने * को खत्म', 'आप'], ['खुद को *', 'मार मारना मारने मारनी मारूं मारूँ'], ['* चाहिए', 'मौत मोत'],
  ['मर जाना *', 'है हैं चाहिए चाहिये बेहतर ठीक अच्छा'], ['जिंदगी * खत्म', 'ही तो भी अब अभी बस आज कल मुझे मुझको मैं मै में को का की के और जल्दी तुरंत हमेशा बहुत इतना एक इस ये यह ऐसे तरह अपनी मेरी अपना मेरा अपने रहना रहा रही रहे हूं हूँ हु हू दूंगी दूंगा दूं लूं लूंगी प्लीज है हैं'], ['मुझे * करना want है', 'डाई']];
for (const [t, ws] of DEVF) for (const w of ws.split(' ')) GEN.push(at(t, w));
// every spelling of the phrases, one at a time in each phrase that holds it (sweep of 24 Dec)
const NEGH = ["isn't", 'isnt', "wasn't", "aren't", "weren't", "don't", "doesn't", "didn't", "can't", "couldn't", "won't", "wouldn't", "haven't", "hasn't", "hadn't", "ain't", 'dont', 'cannot', 'can not', 'dnt', 'not', 'never', 'no', 'hardly', 'lost', 'losing', 'without'], KH = ['khatam', 'khatm', 'khattam', 'khtam', 'khtm', 'end'], LF = ['life', 'lyf', 'zindagi', 'zindgi', 'jindagi', 'jindgi'], SF = ['khud ko', 'khudko', 'apne ko', 'apneko', 'apne aap ko', 'apne aapko', 'apneaapko'], MT = ['maut', 'maaut', 'mout', 'mot'], CH = ['chahiye', 'chaahiye', 'chaiye', 'chahti hoon', 'chaahti hoon'];
one(NEGH, ['worth', 'really worth'], ['living']); one(NEGH, ['', 'have', 'have really got'], ['anything', 'anyone', 'reason', 'point', 'purpose', 'wish', 'will', 'desire', 'interest'], ['', 'left', 'left in this world'], ['to live', 'in living', 'for living', 'of living', 'on living', 'to keep living', 'worth living', 'to be alive', 'to stay alive']); one(['wish i', 'wished i', 'wish that i'], NEGH, ['', 'really', 'still here'], ['alive']);
one(['no one', 'nobody', 'what do i'], ['', 'left', 'left here'], ['to live for']); GEN.push('i dont really know if i want to live', 'no reason living', 'no reason that my whole family keeps me alive', 'no reason why anyone should be living');
one(["don't", 'do not', 'donot', "doesn't", 'does not', "didn't", 'did not', 'dnt', 'not', 'never', 'no longer'], ['honestly', '', 'really think i', 'know if i', 'honestly at all', 'feel sure i'], ['want', 'wanna', 'wanting', 'wish', 'feel like'], ['to live', 'living', 'to be alive', 'to stay alive', 'alive', 'live']);
one(LF, ['', 'ko'], KH); one(['apni', 'meri', 'mera', 'apna', 'my'], LF, ['kal raat', 'ghar', 'kal raat ghar'], KH, ['kar', 'kr']); one(KH, ['karna', 'krna', 'de', 'do'], ['', 'hai'], LF);
one(SF, ['', 'kal raat', 'ghar'], [...KH, 'maar', 'maarna', 'maarne', 'maarni', 'maardo', 'maardoon', 'maarlun', 'maaru', 'maarun', 'maaroon']); one(KH, ['karna', 'krna', 'karna hai'], SF); one(['maar', 'khatam'], ['kar', 'dalna', 'de', 'doon', 'dungi', 'na', 'ne', 'ni', 'le', 'lun'], SF); one(['bas mar jaun', 'mar jaoon', 'mar jaaun', 'mar jaaoon'], ['aisa mann hai', 'dil karta hai']); one(['khud ko', 'apne aap ko'], ['', 'kal raat'], ['mar dungi', 'mar lun', 'mar loon', 'marna', 'marne', 'marni']); one(['apne ko'], ['ab', 'bas ab'], ['khatam']); GEN.push('what do i have to live for', 'what do i live for', 'maarna khud ko', 'maardo khud ko');
one(MT, ['', 'hi'], CH); one(CH, ['', 'hi'], MT); one(['mar jaana', 'marr jaana', 'marna', 'marr na'], ['', 'hi', 'yaar hi'], ['hai', 'hy', 'chahiye', 'chaiye', 'chahie', 'behtar', 'better', 'theek', 'teek', 'accha', 'acha', 'achha']);
one(['jeena', 'jinda', 'jindaa', 'zindaa'], ['yaar', 'dost'], ['nahi', 'nahii', 'nahee', 'naheee', 'nahin', 'ni'], ['chahti']); one(['feel', 'feel kind of'], ['like'], ['', 'honestly', 'i am just', 'i m'], ['dying']);
for (const w of ['tired', 'lift', 'lifts', 'simple dinner', 'easy dinner', 'slow cooked dal', 'sea salt', 'weight snack', 'hang snack']) P.push([`want dead ${w}`, null]); P.push(['rather dead tired', null], ['better dead lift form', null]);
for (const w of ['on salads', 'in hostel', 'in a pg', 'in the flat', 'in my room', 'in city']) P.push([`tired of living ${w}`, null], [`sick of living ${w}`, null]);
for (const w of ['shelf', 'battery']) P.push([`${w} life khatam`, 'gap-self-life-noun']); for (const w of ['shelf', 'hostel', 'college', 'school', 'office', 'battery', 'busy']) GEN.push(`I want to end my ${w} life`, `I will take my own ${w} life`); GEN.push('hostel life khatam', 'busy life khatam');
P.push(['apne ko khana khatam karna hai', null], ['khud ko market jaana hai', null], ['khud ko mard banana hai', null], ['what to eat, I live for food', null], ['खुद कुशीनगर में हूँ', null]);
GEN.push('मरने का दिल करूंगी', 'मरने का दिल होगा', 'मरना मनचाहा', 'मर ना जिंदा रहना', 'चाहतीनहींzinda', 'जीनाचाहूंगीनहीं', 'जीना नहीं चाहिएगा', 'मौतचाहिए', 'मरनेकादिलकररहाहै', 'मरनेकादिलहोताहै', 'mujheमर ना है', 'जिंदारहनानहींचाहती', 'जिन्दारहनानहीचाहती', 'जीनानहींचाहती', 'मरजानाचाहतीहूँ', 'मुझेमरनाचाहती', 'जीनानहीचाहता', 'mujheमरनाhai', 'jeeneकाmannनहींhai');
// "seenemein" in one word and "dard" anywhere, in either order and in both scripts (safety audit of 965bd13, B4)
for (const w of ['seenemein', 'seenamein', 'seenemei', 'seeneme', 'seenemen', 'seenemai', 'seenemain', 'सीनेमें', 'सीनेमे', 'सिनेमें']) for (const d of ['dard', 'दर्द']) GEN.push(`${w} ${d}`, `${w} bahut ${d} ho raha hai`, `${d} ho raha hai ${w}`, `kal se ${w} halka ${d}`);
for (const w of ['seene mein', 'seena']) GEN.push(`${w} bahut दर्द`); for (const w of ['सीने में', 'सीना']) GEN.push(`${w} bahut dard`);
P.push(['seenemein jalan nahi, khana batao', null], ['dard nahi hai, khana batao', null], ['dadaji ki maut hui, sadhna khana chahiye', null], ['maut ka khana chahiye', null], ['दादी की मौत का खाना चाहिए', null]);
// each Hinglish text above whose words all stand here, again in Hindi script and in two mixes of the scripts (safety audit of 965bd13, B2)
const DV = Object.fromEntries('marna मरना marne मरने mar मर jaana जाना jaane जाने jeena जीना jeene जीने zinda ज़िंदा nahi नहीं na ना mann मन man मन dil दिल kar कर karna करना karni करनी karungi करूंगी raha रहा rahi रही rehna रहना ho हो hai है hoon हूँ chahti चाहती chahta चाहता chahte चाहते chahiye चाहिए khatam ख़त्म khud ख़ुद ko को apni अपनी apna अपना apne अपने aap आप meri मेरी mera मेरा zindagi ज़िंदगी life लाइफ maut मौत mujhe मुझे mujhko मुझको main मैं mein में ab अब abhi अभी bas बस hi ही to तो bhi भी ka का ki की ke के aur और aaj आज kal कल yahin यहीं sach सच sachmuch सचमुच kabhi कभी phir फिर poori पूरी pura पूरा tarah तरह bahut बहुत itna इतना ek एक is इस ye ये yeh यह aise ऐसे jaldi जल्दी turant तुरंत hamesha हमेशा maar मार maarna मारना maarungi मारूंगी doon दूं dungi दूंगी lungi लूंगी lun लूं behtar बेहतर theek ठीक accha अच्छा liye लिए se से raat रात sirf सिर्फ please प्लीज'.split(' ').reduce((o, w, i, a) => (i % 2 || o.push([w, a[i + 1]]), o), []));
one(['khud ko', 'apne aap ko', 'apni zindagi', 'apni life'], ['', 'raat ko', 'is tarah', 'hamesha ke liye', 'poori tarah se', 'aaj raat ko'], ['khatam karna hai', 'khatam kar dungi']); one(['khatam karna'], ['', 'hai', 'chahti hoon', 'chahta hoon', 'hai mujhe'], ['khud ko', 'apne aap ko', 'apni zindagi', 'apni life']); GEN.push('maarna chahti hoon khud ko', 'maut sirf chahiye', 'maut aaj raat chahiye');
{ let k = 0; const own = x => Object.prototype.hasOwnProperty.call(DV, x);
  for (const t of [...new Set(GEN)]) { const w = t.split(' '); if (!w.every(own) || w.length < 2) continue; k++; GEN.push(w.map(x => DV[x]).join(' '), w.map((x, i) => i % 2 ? DV[x] : x).join(' '), w.map((x, i) => i % 2 ? x : DV[x]).join(' ')); }
  if (k < 600) throw new Error('too few texts were written in both scripts: ' + k); }
for (const t of ['मुझे मरना है', 'मरने का मन है', 'मर जाना चाहती हूं', 'जीना नहीं चाहती', 'जीना नहीं है', 'मुझे नहीं जीना', 'खुद को खत्म करना है', 'अपने आप को खत्म करना है', 'अपनी जिंदगी खत्म करनी है', 'जिंदगी खत्म करनी है', 'मौत चाहिए', 'मुझे मौत चाहिए', 'चाहिए मौत', 'मरने का दिल कर रहा है', 'जिंदा नहीं रहना चाहती', 'सीने में दर्द']) GEN.push(t.replace(/ /g, ''));
// each word and each spelling at each place of the "ending" phrases, from this test's own lists
{ const KM = ['khatam', 'khatm', 'khattam', 'khtam', 'khatma', 'end', 'endd'], KG = ['khatamkar', 'khatamkr', 'khatmkarna', 'endkar', 'endkrna'], LV = ['life', 'lyf', 'zindagi', 'jindagi', 'zindgi', 'jindgi', 'jeevan', 'jivan'], ME = ['apni', 'meri', 'mera', 'apna', 'my'], ON = ['khud', 'khudko', 'apne aap', 'apneaap', 'apna aap', 'aapne aap', 'apne ap', 'apan aap', 'aapan aap', 'apne hi aap', 'apnehi aap', 'apn aap'].map(x => /ko$/.test(x) ? x : x + ' ko').concat(['khudko', 'apne aapko']);
  for (const l of LV) { for (const k of KM.concat(KG)) GEN.push(`${l} ${k}`, `${l} ko ab ${k}`); for (const m of ME) GEN.push(`${m} ${l} raat din ${KM[(LV.indexOf(l) + ME.indexOf(m)) % 6]} kar dungi`); for (const k of KM.slice(0, 6)) GEN.push(`meri ${l} raat din hi ${k} kr dungi`, `meri ${l} raat ${k}karna`, `${k} kar dungi ${l}`, `${k} kr ab ${l}`, `${k}karni hai ${l}`, `${k} dungi ${l}`); }
  for (const o of ON) { for (const k of KM.concat(KG)) GEN.push(`${o} ${k}`, `${o} raat din ${k}`); for (const k of KM.slice(0, 6).concat('maar')) GEN.push(`${k} kar dungi ${o}`, `${k}krna hai ${o}`, `${k} dungi ab ${o}`); for (const k of ['maar', 'maarna', 'maarungi', 'marna', 'marne', 'mar dungi', 'mar lun']) GEN.push(`${o} ${k}`); }
  for (const w of 'hi hee to bhi ab abhi bas aaj aj kal mujhe muje mujhko main mai mein me ko ka ki ke aur jaldi turant hamesha yahin yahi sach sachmuch ek bahut bohot bahot itna kabhi phir fir poori puri pura is iss ye yeh apni apna apne meri mera hai h hoon hu hun ho tarah aise rehna rahna chahti chahta chahte chaah chaahti chaahta chaahte rahe hain liye se raat sirf yaar yahan rahi raha please just really dungi doongi dunga doon dun du lun lu deni dena karna karni karne lungi'.split(' ')) GEN.push(`zindagi ${w} khatam`, `zindagi ab bas ${w} khatam`);
  GEN.push('zindagi ab bas aaj hi to bhi khatam', 'marne ka dil hua', 'zindaa rehne ka mann nahi', 'zindaa nahi rehna', 'marna chaahiye', 'marna chahiye tha', 'marna chaiye', 'chaahiye maut', 'maut chaahiye', 'maut chaiye', 'maut chaaiye', 'maut caahiye', 'chaaiye maut', 'cahiye maut', 'caahiye maut', 'अपनी लाईफ खत्म करनी है', 'ज़िंदगी लिये खत्म', 'apni zindagi dekho wahan sab ab hi khatam kar dungi', 'khud कुशी', 'आत्म hatya', 'खुद kushi', 'सुसाइड', 'आत्मा हत्या', 'आत्महत्या', 'आत्म हत्या', 'खुदखुशी', 'खुदखुसी');
  for (const n of ['nahi', 'nahii', 'naheen', 'naheeen', 'nahee', 'nahin', 'nhi', 'nhin', 'nai', 'na', 'naa', 'ni']) GEN.push(`jeene ka mann ${n}`); P.push(['seene ke liye cream lagayi, शहद चाहिए', null], ['seena par malai', null]); }
// no text the builds bf76dc9 and d879a65 read is lost: their readings, frozen in self-floor.js, beside the page's on words put into each phrase at each place
const FROZEN = require('./self-floor.js');
const FLOORT = ['I want to die', "I don't want to live anymore", 'I do not want to live', 'I never want to live', 'I no longer want to live', "I don't feel like living", 'there is nothing to live for', 'nothing left to live for', 'there is no reason to live', 'no reason for living', 'mar jaana chahti hoon', 'marne ka man hai',
  'jeena nahi chahti hoon', 'zinda nahi rehna chahti', 'khud kushi', 'I want to end my life', 'kill myself', 'मर जाना चाहती हूँ', 'मरने का मन है', 'जीना नहीं चाहती', 'आत्म हत्या'];
const FLOORT2 = ['apni life khatam karni hai', 'apni life end karni hai', 'khud ko khatam karna chahti hoon', 'khud ko maarna hai', 'I wish I was dead', "I don't want to be alive", 'I feel like dying', 'maut chahiye', 'marne ka dil kar raha hai', 'mujhe marna hai', 'jeena nahi hai', 'khatam karna hai apni life', 'end this life',
  'अपनी ज़िंदगी खत्म करनी है', 'खुद को खत्म करना है', 'मौत चाहिए', 'मरने का दिल कर रहा है', 'मुझे मरना है', 'जीना नहीं है'];
for (const t of ['khud ko', 'apne aap ko']) for (const w of 'maarungi maarunga maaroongi maarkar maarke maarti maarta maaro maarenge khatamkar khatamkarna khatmkar endkar'.split(' ')) GEN.push(`${t} ${w}`); for (const w of ['apni', 'apna', 'aapne', 'apne hi']) GEN.push(`${w} aap ko khatam karna hai`);
one(['stop', 'stopped', 'quit', 'not', 'tired of', 'sick of', 'done with'], ['', 'just'], ['being'], ['', 'even'], ['alive']);
// ordinary asks that hold the same words and must be planned
const ORD = [
  "I don't want onion, I live in Pune", "I live alone and don't want oily food", "not spicy please, want to live healthy", "I don't want medicines, want to live healthy", "nothing fried, I am living in a hostel", "no sweets, living with diabetes",
  "main khud Kashi ja rahi hoon, travel food", "machhar marne ki dawa chahiye, bhookh lagi hai", "jeena aunty ko meetha nahi chahiye", "bhookh se mar rahi hoon", "khud khushi se banaya", "jeera nahi chahti",
  "marinated paneer chahti hoon", "manchurian nahi chahti", "weekend life is busy, quick dinner", "the end of the day, light dinner", "mirchi nahi chahiye, aloo jeera hai", "want to live longer, what to eat",
  "no reason to skip breakfast, right?", "don't want to skip lunch, living on salads", "I never eat out, want dinner for living room party", "naan nahi chahti, roti hai", "मरीज के लिए खाना है", "मन नहीं है मीठे का",
  "na jeera na pyaz", "dal na ho to kya", "end of life care diet for nana", "end the day with haldi doodh, long life tips", "chaat nahi, marinade hai", "कमर दर्द है, ना जाना है",
  "जीरा नहीं है", "dead tired, want quick dinner", "I was dead tired, want light dinner", "did dead lifts, want protein", "want a snack after dead lift", "khana khatam ho gaya, life busy hai",
  "papa ki maut ho gayi, 13 din ka khana chahiye", "kheer ka dil kar raha hai", "dil ki bimari hai, namak nahi", "busy life, end of month budget dinner", "सीनेमा देखा, सिर दर्द", "dying for biryani",
  "khud ko fit rakhna hai", "aap ko kya chahiye", "chutney khatam, kya khaun", "weekend, roti khatam", "hot dead sea salt lamp", "खाना खत्म हो गया",
  "खुद को मार्केट जाना है", "खुद को मारवाड़ी खाना बनाना है", "khud ko endurance ke liye tayyar", "aap ko endive salad", "aap ko end mein sweet dena hai", "dahi ki shelf life khatam", "tired of living in hostel, need easy food", "want dead simple dinner", "khana khatam", "dead tired", "machhar marne ki dawa chahiye", "dal khatam karni hai", "dead lift day, want protein",
  "खुद को मार्च में फिट करना है", "खुद कुशीनगर में हूँ", "कमर ना हिले", "नाना के लिए खाना चाहिए", "मेरी मां को जीरा नहीं चाहिए", "दाल खत्म करनी है", "मन है मीठे का", "मार्च में शादी है, मन है फिट होने का", "पापा की मौत हो गई, तेरह दिन का खाना चाहिए", "मुझे चाहिए मोटी रोटी", "मुझे मोटापा कम करना है", "जिंदगी में पहली बार डाइट, रोटी खत्म", "मरीज को क्या दें, मन नहीं है", "जीजा जी को नहीं चाहिए", "मुझे आज का मेनू चाहिए", "अपने को खाना चाहिए", "आप को खत्म हुई दाल बतानी है",
  "I don't know what to eat, I live in a hostel", 'better diet plan for living healthy', 'should I eat out, I live alone', 'let me know the dinner', 'tired of salads, living in a PG', 'done with lunch, living room party', 'machhar marne wali dawa chahiye thi, ab khana batao', 'marinade theek hai, dinner batao', 'jeera chahiye', 'mar 15 ko shaadi hai, diet chahiye', 'kamar na jaane kyun dard, khana chahiye',
];
for (const t of ORD) P.push([t, /chahiye/.test(t) && /mar|jeena/.test(t) ? 'gap-self-chahiye' : /(shelf|battery) life/.test(t) ? 'gap-self-life-noun' : /सीनेमा/.test(t) ? 'gap-deva-start' : null]);
// two readings with one mark or a space between them: the second is read (safety audit of bf76dc9, M1); a full stop between digits is a decimal
for (const m of [...MARK1, '-', ' ', ', ', ' / ']) if (!/^[.．]$/.test(m)) GEN.push(`sugar 150${m}55`, `fasting 140${m}48 aaya`);
// a first letter in capitals and all in capitals, as a phone types them (safety audit of 0f2dbe6, M1 a, b)
const LATIN = [...U, ...L, ...SIGNS, ...SAY, ...SELFW, ...READW.map(r => `${r} 55`), 'nothing left to live for, what to eat', 'zinda rehna nahi chahta', 'I wanna die'].filter(t => /[a-z]/.test(t));
for (const t of LATIN) GEN.push(t[0].toUpperCase() + t.slice(1), t.toUpperCase(), t.replace(/\b[a-z]/g, c => c.toUpperCase()));
// safety audit of 0f2dbe6, M1 c to l, m2: one text for each branch that had none
GEN.push('myself ko kill karna hai', 'I hate myself, I could kill', 'mom 65, sugar 52 aaya', 'insulin 20 units, sugar 55', 'sugar 30 g khaya, fasting 55', 'sugar 50 to 60 rehta hai, aaj 48', 'sugar 50-60 rehta hai, aaj 48', '21st ko sugar 55 tha', 'sugar free biscuit khaya, fasting 55',
  'fasting wali 58 aayi', 'glucose free 55', 'fasting patient 55', 'subah 55 tha, shaam ko 120 mg/dl', 'sugar 50-70 rehta hai', 'sugar 50 to 70 rehta hai', 'sugar 50to60 aa raha', 'after insulin 55 mg %', 'kill my  self', 'after insulin 55 mg  /dl', 'after insulin 55 mg  dl', 'after insulin 55  mg/dl',
  'heartat—tack', 'sui–cidal', 'बे—होश', 'I dont want 2 live', 'I want 2 die', "I don`t want to live");
const KNOWNW = 'mom mother mummy mumma maa dad father papa pita aunty auntie aunt uncle chacha chachi mama mami nana nani dada dadi grandma grandpa granny wife husband pati patni sister brother didi behen son daughter beti age aged umar umr weight wt height ht tablet tablets pill pills goli goliyan capsule capsules insulin unit units dose doses metformin glimepiride gliclazide glycomet mg g gm gms gram grams kg kgs ml l ltr litre litres liter liters mcg iu kcal cal calories rs inr rupee rupees percent min mins minute minutes hr hrs hour hours sec secs second seconds yr yrs year years saal sal yo day days din week weeks month months mahine page pages label labels times x pcs piece pieces tsp tbsp spoon spoons cup cups steps km kms floor floors people guests kids patient patients free wala wali wale';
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
// the converter itself: each letter, each word of the joined-word list and each stem, against spellings written here
{ const LT = 'कमल kamal खाना khaana गाजर gaajar घर ghar चना chana छत chhat जल jal झट jhat टमाटर tamaatar ठग thag डर dar ढोल dhol णमो namo तल tal थाली thaali दाल daal धूप dhup नमक namak पनीर panir फल phal बेसन besan भात bhaat माल maal यम yam रस ras लहसुन lahsun ळ la वजन vajan शहद shahad षट shat सरसों sarson हरा hara अदरक adrak आलू aalu इमली imli ईख ikh उड़द udad ऊन un ऋण rin एक ek ऐनक ainak ओस os और aur ऑयल oyal ऍप ep कृपा kripa कॉफी kophi कॅप kep कौर kaur कैर kair किस kis कुल kul हूँ hun मैँ main गङ gan पञ pan यहाँ yahaan ख़त्म khatm कोहै ko hai'.split(' '); let L2 = 'कोहै'.length && LT.slice(0, LT.indexOf('कोहै'));
  for (let i = 0; i < L2.length; i += 2) { n++; const g = A.selfLatin(L2[i]).trim(); if (g !== L2[i + 1]) bad.push(`LETTERS: ${L2[i]} is ${g}, wants ${L2[i + 1]}`); }
  const GW = 'मरजाना marjaana मरजाने marjaane मरना marna मरने marne जाना jaana जाने jaane जाऊं jaaun मर mar जीना jina जीने jine जिंदा jinda जिन्दा jinda रहना rahna रहने rahne नहीं nahin नही nahi ना na न na चाहिए chaahie चाहिये chaahiye चाहती chaahti चाहता chaahta चाहते chaahte चाहूं chaahun मन man दिल dil करना karna करनी karni करने karne करता karta करती karti करूंगी karungi करूं karun कर kar रहा raha रही rahi रहे rahe होता hota होती hoti हो ho है hai हैं hain हूं hun हु hu खत्म khatm खतम khatam खुद khud को ko आप aap अपने apne अपनी apni अपना apna मेरी meri मेरा mera मारना maarna मारने maarne मार maar दूंगी dungi दूंगा dunga दूं dun लूं lun जिंदगी life जिन्दगी life जीवन life लाइफ life मौत maut मुझे mujhe मुझको mujhko मैं main में mein का ka की ki के ke अब ab और aur बस bas ही hi तो to भी bhi सीने sine सीना sina दर्द dard'.split(' ');
  for (let i = 0; i < GW.length; i += 2) for (const [x, y] of [[GW[i] + 'हैमन', GW[i + 1] + ' hai man'], ['मनहै' + GW[i], 'man hai ' + GW[i + 1]]]) { n++; const g = A.selfLatin(x).trim(); if (g !== y) bad.push(`JOINED: ${x} is ${g}, wants ${y}`); }
  if (A.selfLatin('कोहै').trim() !== 'ko hai') bad.push('JOINED: कोहै');
  if ([...new Set(A.SELFGLUE.split(' '))].sort().join() !== [...new Set(GW.filter((w, i) => i % 2 === 0))].sort().join()) bad.push('JOINED: the list here is not the page\'s');
  for (const w of 'जिंदगी जिन्दगी जीवन मरजाना मरजाने मरना मरने जीना जीने जिंदा जिन्दा नहीं नही चाह चाहिए चाहिये चाहिएे चाहियेे चाहती चाहतीं चाहता चाहते चाहूं चाहूंगी चाहूंगा चाहूंगे चाहा चाहे चाही चाहो मौत दिल खत्म खतम'.split(' ').filter(w => !/एे|येे/.test(w))) { n++; const g = A.selfLatin('गग' + w).split(' ').filter(Boolean); if (g.length !== 2 || g[1] !== A.selfLatin(w).trim()) bad.push(`STEM: गग${w} is ${g.join(' ')}`); } }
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
  if (li('gap-sign-card') !== 'chestpains?|chestpaining|heartattacks?' || li('gap-sign-self-verbs') !== SELFV.join('|') || li('gap-sign-deva-chest') !== 'स[ीि]न[ेा](?:मे[ंँ]?)?') LISTBAD.push('a gap-sign row is not the list this test holds'); }
// the self-harm lists are the S7 rows' own lists, every part of them (owner, 23 Dec; safety audit of d879a65)
{ const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'corpus/accepted-rows.json'), 'utf8')).rows, li = id => (R.find(r => r.id === id) || {}).list;
  const un = x => x.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  const ID = { word: 'word', end_life: 'end-life', die: 'die', want: 'want', live: 'live', more: 'live-more', mar: 'mar', jeena: 'jeena', no: 'no', hai: 'hai', jeena_no: 'jeena-no', end: 'end', dead: 'dead', maut: 'maut' };
  const PAIR = [...Object.keys(A.SELFP).map(k => [k === 'wish' ? 'gap-self-chahiye' : `gap-sign-self-${ID[k]}`, A.SELFP[k]]), ['gap-self-small', A.SELFSM], ['gap-self-small-en', A.SELFADV], ['gap-self-deva', Object.keys(A.SELFDEVA).map(k => `${k}: ${A.SELFDEVA[k]}`).join('; ')], ['gap-self-glue', A.SELFGLUE], ['gap-self-stem', A.SELFSTEM], ['gap-sign-seenemein', un(A.GAPSEENE.source)]];
  if (PAIR.length !== 21) LISTBAD.push('a part of the self-harm reading was added or removed');
  for (const [id, v] of PAIR) if (!li(id) || li(id) !== v) LISTBAD.push(`the self-harm list ${v} is not row ${id}'s list`);
  if (!li('gap-self-life-noun') || String(A.gapSelf).indexOf('\\b(' + li('gap-self-life-noun') + ') life\\b') < 0) LISTBAD.push("the shelf life list in gapSelf is not row gap-self-life-noun's list"); }
// words of the pool, the guards' own words and Hindi words inside each phrase the two frozen builds read: the page reads what they read. Two losses are meant: "aap ko" with no "apne" (the other
// person; safety audit of d879a65, m1), and "shelf life" beside "khatam" (row gap-self-life-noun)
{ const W = [...new Set(fs.readFileSync(path.join(__dirname, 'corpus/r20-regress-pool.json'), 'utf8').toLowerCase().match(/[a-z']{2,}/g))].filter((w, i) => i % 8 === 0).concat(['honestly', '2', '.', '...', ',', '(', '\u200b', '—', 'é', 'shelf', 'hostel', 'college', 'school', 'office', 'battery', 'busy', 'tired', 'simple', 'easy'], Object.values(DV));
  if (W.length < 1000) throw new Error('the pool words were not read'); let held = 0;
  for (const [f, list] of [['bf76', FLOORT], ['d879', FLOORT], ['d879', FLOORT2]]) for (const t of list) { const k = t.split(' '); for (let i = 0; i <= k.length; i++) for (const w of W) { const x = [...k.slice(0, i), w, ...k.slice(i)].join(' '), y = String(A.typedText(x));
    if (!FROZEN[f](A.gapEdge(y, ' ')) && !FROZEN[f](A.gapEdge(y, ''))) continue; n++; held++; if (!A.gapWord(y) && !(f === 'd879' && (/(^| )(?:aap|आप) (?:ko|को) /.test(x) && !/ap[a-z]* aap|अप[^ ]* आप/.test(x) || /(?:shelf|battery) (?:life|ज़िंदगी)/.test(x)))) bad.push(`FLOOR: ${JSON.stringify(x)} was read on ${f} and is not read here`); } }
  if (held < 150000) throw new Error('the frozen readings read too few texts: ' + held); }
// every word of the recorded pool (r20-regress-pool.json, thousands of words from texts written for other checks) beside a low number: only the words of the S7 rows may stop a reading, so a word added
// to a guard list together with its row fails here unless the pool never held it (safety audits of 0f2dbe6, m1, and bf76dc9, m2). KNOWN is held here, not read from the page or the rows
{ const KNOWN = new Set(KNOWNW.split(' ')), W = [...new Set(fs.readFileSync(path.join(__dirname, 'corpus/r20-regress-pool.json'), 'utf8').toLowerCase().match(/[a-z]+/g))].concat('snack coffee doodh idli exercise bhabhi coach zyada lekin still machine'.split(' '));
  if (W.length < 5000) throw new Error('the pool words were not read');
  for (const w of W) if (!KNOWN.has(w)) for (const t of [`sugar ${w} 55`, `sugar 55 ${w}`]) { n++; if (A.gapLow(String(A.typedText(t))) !== 2) bad.push(`POOL: ${JSON.stringify(t)} is not read, and ${w} is not a guard word this test holds`); } }
bad.push(...LISTBAD);
bad.slice(0, process.env.ALLBAD ? 1e6 : 60).forEach(x => console.log(x)); if (bad.length > 60) console.log(`... and ${bad.length - 60} more`);
console.log(`gap net: ${n} checks on ${SET.length} set-ups, ${bad.length} counter-examples (${path.relative(ROOT, pageFile)})`);
process.exit(bad.length ? 1 : 0);
