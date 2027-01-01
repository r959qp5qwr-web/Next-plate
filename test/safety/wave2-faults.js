// Three planted faults for each Wave 2 rule (owner, 26 Dec: "3-fault sabotage proofs on new rules"). Each fault is put into a copy of the built page, and
// test/safety/wave2.js must then fail. A fault that goes unseen means the rule is not held by a test. The page itself is never changed.
// usage: node test/safety/wave2-faults.js [hosted/v6/index.html]
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const PAGE = process.argv[2] || path.join(__dirname, '../../hosted/v6/index.html'), src = fs.readFileSync(PAGE, 'utf8'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'np-faults-'));
const F = {
  'what a dish is made of (F04)': [['Array.isArray(m.items)&&m.items.every(function(i){return i&&typeof i.made_with==="string";})?m:null', 'true?m:null'], ['w==null||w.trim().length<2)madeBad=true', 'false)madeBad=true'], ['return w||"";}).join(" ; ").replace(/,/g," ; ")', 'return "";}).join(" ; ")']],
  'more protein (F23)': [['return x.deltaProtein>=8&&', 'return x.deltaProtein>=3&&'], ['k2<=Math.round(n.kcal*1.15)+15&&', ''], ['if(!less&&!more)return false;', '']],
  'gentler on sugar (F22)': [['(x.deltaCarbs<=-5||x.deltaCarbs<=-2&&x.deltaFiber>=3)&&riseOf', 'riseOf'], ['&&riseOf(addN(n,x),null).raw<riseOf(n,null).raw', ''], ['if(k==="glucose")return ', 'if(k==="glucose")return true||']],
  '10-minute version (F21)': [['x.minutes<=12&&x.minutes<=minutes-5', 'x.minutes<=minutes-5'], ['return minutes>12&&x.minutes>=1&&x.minutes<=12&&x.minutes<=minutes-5&&', 'return x.minutes<=12&&'], ['if(k==="express")return ', 'if(k==="express")return true||']],
  'easy on the gut (F24)': [['if(x.item&&HARDGUT.test(x.item)||x.deltaFats>2)return false;', 'if(x.deltaFats>2)return false;'], ['HARDGUT.test(x.item)||x.deltaFats>2)', 'HARDGUT.test(x.item))'], ['return !!x.cutItem||!!x.item&&SOFTGUT.test(x.item)&&x.deltaFats<=0;', 'return true;']],
  'the food taken off is on the plate and is no grain (S5, S10)': [['if(ch.length!==1||ca.v==null||ca.v>=ch[0].grams)return;', 'if(!ch.length)return;'], ['if(dg&&sameName(cut.food,dg.food)||isGrain(cut.food)||cut.contains.indexOf("grain")>=0||cut.contains.indexOf("wheat")>=0)return;', ''], ['if(ca.v===0&&items.length-1+(item?1:0)<3)return;', '']],
  'swaps within 15 % (F28)': [['.filter(function(s){return swapNear(s,n);})', ''], ['Math.max(Math.round(n.kcal*EGAP),EGAPK)', 'Math.max(Math.round(n.kcal*.4),EGAPK)'], ['Math.max(Math.round(n.kcal*EGAP),EGAPK)', 'Math.round(n.kcal*EGAP)']],
  'home dishes and dish families (F19)': [['HOMEKEY[c&&c.cuisine]||(p&&HOMEDISH[p.region]?p.region:"n")', '"n"'], ['if(k.charAt(0)===slotGroup(meal))o[k.slice(2)]=1;', ''], ['filter(function(d){return !crosses(d,p)&&!dishNotFor(d,p);})', 'slice()'], ['!crosses(d,p)&&!dishNotFor(d,p)', '!crosses(d,p)']],
  'soaking (F48, F50)': [['if(k)it.soak=k;', ''], ['!SOAKNOT.test(ps[j])&&', ''], ['["night",/', '["hours",/']],
  'the USDA table waits for its limits (F20)': [['if(!L||["kcalOff","proteinOff","dropOff","cover"].some(function(k){return typeof L[k]!=="number"||!isFinite(L[k]);}))return {};', 'L={kcalOff:.1,proteinOff:.1,dropOff:.2,cover:.1};'], ['if(dk>L.dropOff||', 'if('], ['known/all<L.cover', 'false']],
  'the slots wait for Sheets A and B (F02, F08, F10, F12, F14)': [['lowStep:"",', 'lowStep:"eat something",'], ['carbs:{min:null,max:null}', 'carbs:{min:10,max:40}'], ['answers:[],', 'answers:[{words:["testmed"],line:"x"}],']],
  'a regional grain is a grain': [['var GRAINT="rotli|rotlis|', 'var GRAINT="'], ['chira|chirer|avalakki|', ''], ['"murgir",', '']],
  'a regional rice name is rice': [['browntop|usna|usuna|', 'browntop|usuna|'], ['atap|lal|sada|', 'atap|sada|'], ['sonamasuri|sonamasoori|', 'sonamasoori|']],
  'the nuts in the client\'s own dish (F03)': [['(?:bis+[ie] ?bel+[ae]|', '(?:'], ['return !q.off.nut&&NUTDISH', 'return NUTDISH'], ['||own.parts.some(function(q){return !q.off.nut&&NUTDISH.test(q.name.toLowerCase().replace(/[^a-z]+/g," "));})', '']]
};
const jobs = []; let bad = 0;
for (const [rule, l] of Object.entries(F)) l.forEach(([a, b], i) => { const c = src.split(a).length - 1; if (c < 1) { bad++; console.log(`FAIL ${rule}, fault ${i + 1}: its place in the code was not found, so it was not tried`); return; } jobs.push({ rule, i, page: src.split(a).join(b) }); });
const seen = {}; let at = 0, busy = 0;
const next = () => { while (busy < 4 && at < jobs.length) { const j = jobs[at++], f = path.join(DIR, at + '.html'); fs.writeFileSync(f, j.page); busy++;
  cp.execFile('node', [path.join(__dirname, 'wave2.js'), f], (e) => { busy--; fs.unlinkSync(f); if (e) seen[j.rule] = (seen[j.rule] || 0) + 1; else { bad++; console.log(`FAIL ${j.rule}, fault ${j.i + 1}: wave2.js did not see it`); } next(); }); }
  if (!busy && at === jobs.length) { fs.rmdirSync(DIR); for (const r of Object.keys(F)) console.log(`${seen[r] === 3 ? 'ok  ' : 'FAIL'} ${seen[r] || 0} of 3 planted faults seen: ${r}`); console.log(bad ? bad + ' planted fault(s) not seen' : `all ${jobs.length} planted faults were seen`); process.exit(bad ? 1 : 0); } };
cp.execFile('node', [path.join(__dirname, 'wave2.js'), PAGE], (e, o) => { if (e) { console.log('FAIL the page as it is does not pass wave2.js\n' + o); process.exit(1); } next(); });
