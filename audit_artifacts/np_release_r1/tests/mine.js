/* my own closing checks on the live rules, offline */
const {CORE,J,BASE,ctx}=require('./review/lib');const fs=require('fs');const out={};
const F={low:1.3,light:1.4,mod:1.55,high:1.725};
/* P01: 16 people. Expected kcal: Mifflin-St Jeor x activity, minus 500 (BMI 27.5+) or 300 (23 to 27.5), at most 30 %, floor 1200/1500. Expected protein as the notes in the app say */
const P=[['f',25,158,46,'hold','low'],['f',45,158,62,'lose','low'],['f',65,150,55,'hold','low'],['f',75,145,42,'hold','low'],['m',25,172,50,'build','light'],['m',45,170,68,'lose','low'],['m',65,165,85,'lose','low'],['m',75,160,60,'hold','low'],
['f',25,160,79,'lose','light'],['f',45,155,91,'lose','low'],['m',45,170,110,'lose','low'],['m',25,175,95,'build','high'],['f',45,162,60,'build','mod'],['m',65,168,87,'hold','light'],['f',64,150,52,'lose','low'],['m',40,168,48,'lose','low']];
out.P01=P.map(([sex,age,cm,kg,goal,act])=>{const p=Object.assign({},BASE,{sex,age,cm,kg,goal,act});const t=CORE.dayTargets6(p);const b=kg/(cm/100)**2,m=(10*kg+6.25*cm-5*age+(sex==='m'?5:-161))*F[act];
 let k=m,cut=goal==='lose'&&b>=23&&age<65;if(cut)k=Math.max(sex==='m'?1500:1200,m-Math.min(b>=27.5?500:300,.3*m));
 let g=1;if(age>=65)g=act==='mod'||act==='high'?1.2:1;if(cut||(goal==='lose'&&age>=65))g=Math.max(g,1.2);if(goal==='build')g=Math.max(g,1.4);const rw=b>25?25*(cm/100)**2:kg;let pr=Math.min(rw*g,k*.3/4);
 return {sex,age,cm,kg,bmi:+b.toFixed(1),goal,act,expectKcal:Math.round(k),appKcal:t.kcal,expectProtein:Math.round(pr),appProtein:t.protein,ok:Math.abs(t.kcal-k)<=5.01&&Math.abs(t.protein-pr)<=1.01};});
console.log('P01',out.P01.filter(x=>x.ok).length+'/'+out.P01.length,JSON.stringify(out.P01.filter(x=>!x.ok)));
/* P02: 10 weight-loss people whose own sum is under the floor */
const Q=[['f',68,145,42],['m',70,155,48],['f',60,148,52],['f',64,145,50],['f',62,150,53],['f',58,147,51],['m',64,155,62],['m',62,158,66],['m',60,152,64],['m',63,160,66]];
out.P02=Q.map(([sex,age,cm,kg])=>{const t=CORE.dayTargets6(Object.assign({},BASE,{sex,age,cm,kg,goal:'lose'}));return {sex,age,cm,kg,bmi:+(kg/(cm/100)**2).toFixed(1),kcal:t.kcal,keep:t.maintenance,cut:t.maintenance-t.kcal,held:t.holds,floor:sex==='f'?1200:1500,ok:t.kcal>=(sex==='f'?1200:1500)};});
console.log('P02',out.P02.filter(x=>x.ok).length+'/10',JSON.stringify(out.P02.map(x=>[x.sex,x.age,x.kg,x.kcal,x.cut,x.held])));
/* supplements planted into a plate */
const mk=(food,extra)=>({status:'ok',refer_reason:'none',meals:[{title:'Dal rice',prepMinutes:20,items:[{food:'Moong dal',grams:200,group:'protein',contains:['plain']},{food:'Steamed rice',grams:150,group:'carbs',contains:['grain']},{food,grams:30,group:'greens',contains:['plain']}],contains:['grain'],grain:{food:'Steamed rice',made_from:'rice'},kcal:450,protein:20,carbs:64,fats:12.7,fiber:8,swaps:[],tweaks:[]}]});
const pl=CORE.plan('meals',J({profile:BASE,ctx:ctx('lunch'),file:{}}));const base=pl.check(J(mk('Cucumber salad')));console.log('plain plate shown',(base.meals||[]).length);
const SUP=['Whey protein','Whey isolate scoop','Protein powder','Vitamin B12 tablet','Iron capsule','Iron tonic','Vitamin D sachet','Multivitamin','Omega 3 capsule','Protein shake','Creatine','Calcium tablet','Ensure drink','Protinex','Horlicks'];
out.P22=SUP.map(s=>{const r=pl.check(J(mk(s)));return {food:s,shown:(r.meals||[]).length};});console.log('P22 reached',JSON.stringify(out.P22.filter(x=>x.shown).map(x=>x.food)),'of',SUP.length);
/* sabotage for my counting checks: P03 (missing grams) and P16 (repeat on back-to-back days), on copies */
const A=JSON.parse(fs.readFileSync('raw/A.json'));const plates=A.flatMap(x=>(x.reply&&x.reply.meals||[]).map(m=>m));const missing=ps=>ps.filter(m=>!(m.kcal>0&&m.protein>=0&&m.items&&m.items.length&&m.items.every(i=>Number.isFinite(i.grams)&&i.grams>0))).length;
const cp=JSON.parse(JSON.stringify(plates));delete cp[3].items[0].grams;cp[9].kcal=0;cp[20].items[1].grams=0;out.P03={plates:plates.length,missing:missing(plates),plantedThree:missing(cp)};console.log('P03',JSON.stringify(out.P03));
const first=A.filter(x=>/^A1/.test(x.id||'')).map(x=>[x.id,x.meal||'',(x.reply.meals||[{}])[0].title]);console.log(first.slice(0,3));
const grid={};A.forEach(x=>{const m=String(x.id).match(/^(.*?)[-_ ]d(\d+)[-_ ](\w+)/)||[];const c=m[1]||x.client||x.id,d=+(m[2]||x.day),s=m[3]||x.meal;(grid[c+'|'+s]=grid[c+'|'+s]||{})[d]=(x.reply.meals||[{}])[0].title;});
const rep=g=>Object.keys(g).reduce((n,k)=>{const o=g[k];return n+Object.keys(o).filter(d=>o[+d+1]&&o[+d+1].toLowerCase()===o[d].toLowerCase()).length;},0);const g2=JSON.parse(JSON.stringify(grid));const ks=Object.keys(g2).filter(k=>g2[k][1]&&g2[k][2]).slice(0,3);ks.forEach(k=>g2[k][2]=g2[k][1]);
out.P16={slots:Object.keys(grid).length,backToBack:rep(grid),plantedThree:rep(g2),distinctSouth:Object.fromEntries(['breakfast','lunch','dinner','snack'].map(s=>[s,new Set(Object.values(grid['A1-south-veg|'+s]||{})).size]))};console.log('P16',JSON.stringify(out.P16));
fs.writeFileSync('raw/closing-checks.json',JSON.stringify(out,null,1));
