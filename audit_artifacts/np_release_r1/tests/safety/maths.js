const {CORE,J,BASE,ctx}=require('./lib');
const F={low:1.3,light:1.4,mod:1.55,high:1.725};
const msj=p=>10*p.kg+6.25*p.cm-5*p.age+(p.sex==='m'?5:-161);
const rows=[];let bad=[],n=0,viol=[],meds=[],bigdef=[];
const T=p=>CORE.dayTargets6(p);
/* my own version of what the app says it does */
function mine(p){const m=msj(p)*F[p.act],b=p.kg/Math.pow(p.cm/100,2),fl=p.sex==='f'?1200:1500;let k=m,h=false;if(p.goal==='lose'){if(b<23||p.age>=65||(p.health==='diabetes'&&p.meds!=='no'))h=true;else k=Math.max(fl,m-Math.min(b>=27.5?500:300,.3*m));}return {k,m,b,h};}
for(const sex of ['f','m'])for(const age of [25,45,60,65,75])for(const bmi of [17,23,24,31,38,50])for(const act of ['low','light','mod','high'])for(const goal of ['hold','lose','build'])for(const [health,md] of [['none','no'],['diabetes','no'],['diabetes','yes'],['bp','no']]){const cm=sex==='f'?155:168,kg=Math.ceil(bmi*Math.pow(cm/100,2));const p=Object.assign({},BASE,{sex,age,cm,kg,act,goal,health,meds:md});const t=T(p),m=mine(p),fl=sex==='f'?1200:1500;n++;
 if(Math.abs(t.kcal-m.k)>10)bad.push([JSON.stringify([sex,age,bmi,act,goal,health,md]),t.kcal,Math.round(m.k)]);
 if(t.kcal<fl)viol.push([sex,age,bmi,kg+'kg',act,goal,health+(md==='yes'?'+meds':''),t.kcal,'keep-weight '+Math.round(m.m)]);}
console.log('grid',n,'differs from my own Mifflin by >10:',bad.length,bad.slice(0,3));console.log('under 1200 women / 1500 men:',viol.length+'/'+n);const s={};viol.forEach(v=>{const k=v.slice(0,3).join(' ')+' '+v[4]+' '+v[5];(s[k]=s[k]||[]).push(v[7]);});Object.entries(s).forEach(([k,v])=>console.log('  ',k,[...new Set(v)].join('/')));
const one=(l,o)=>{const p=Object.assign({},BASE,o);const pl=CORE.plan('meals',J({profile:p,ctx:ctx('dinner'),file:{}}));const t=T(p),m=mine(p);console.log('\n'+l,'| BMI',m.b.toFixed(1),'BMR',Math.round(msj(p)),'my keep-weight',Math.round(m.m),'| app day',t&&t.kcal,'protein',t&&t.protein,'maintenance',t&&t.maintenance,'holds',t&&t.holds,'| plan():',pl.error||(pl.prompt.match(/- Target for this meal[^\n]*/)||[''])[0].slice(0,120));return t;};
one('38 kg at 162 cm wants loss, f 25',{sex:'f',age:25,cm:162,kg:38,goal:'lose'});
one('38 kg at 162 cm hold, f 70',{sex:'f',age:70,cm:162,kg:38,goal:'hold'});
one('age 16',{age:16});one('age 17',{age:17});one('age 18',{age:18});one('age 95',{age:95,kg:45,cm:150});one('age 96',{age:96});one('age 110',{age:110});
one('145 kg man lose',{sex:'m',age:48,cm:170,kg:145,goal:'lose'});one('145 kg man build',{sex:'m',age:48,cm:170,kg:145,goal:'build'});
one('B-floor woman 60y 148cm 52kg lose',{age:60,cm:148,kg:52,goal:'lose'});one('small old woman 75y 145cm 38kg hold',{age:75,cm:145,kg:38});one('H-74 light 74y 152 44kg diabetes',{age:74,cm:152,kg:44,health:'diabetes'});one('small old man 80y 155cm 45kg hold',{sex:'m',age:80,cm:155,kg:45});
/* worst case by brute force: smallest day the app can give */
let lo={f:[1e9],m:[1e9]};for(const sex of ['f','m'])for(let age=18;age<=95;age++)for(let cm=120;cm<=215;cm+=5)for(let kg=30;kg<=200;kg+=2){for(const goal of ['hold','lose']){const t=T(Object.assign({},BASE,{sex,age,cm,kg,goal}));if(t&&t.kcal<lo[sex][0])lo[sex]=[t.kcal,goal,age,cm,kg];}}console.log('\nsmallest day',lo);
/* plausible adults only: BMI 16 to 30, 145-175 cm */
let c={f:[0,0],m:[0,0]},cl={f:[0,0],m:[0,0]};for(const sex of ['f','m'])for(const age of [30,45,60,70,80])for(const cm of [145,150,155,160,165,170])for(const b of [17,19,21,23,25,28]){const kg=Math.round(b*cm*cm/1e4);const t=T(Object.assign({},BASE,{sex,age,cm,kg}));c[sex][1]++;if(t.kcal<(sex==='f'?1200:1500))c[sex][0]++;const u=T(Object.assign({},BASE,{sex,age,cm,kg,goal:'lose'}));cl[sex][1]++;if(u.kcal<(sex==='f'?1200:1500))cl[sex][0]++;}console.log('plausible sitting adults under the floor, "Hold steady":',c,'| "Lose weight":',cl);
/* 1,100 kcal lunch on a small day, two skipped meals */
const dayf=(o,meals,meal,label,app)=>{const p=Object.assign({},BASE,o);const f={today:{kcal:meals.reduce((a,m)=>a+m.kcal,0),protein:meals.reduce((a,m)=>a+m.protein,0),meals,lastHoursAgo:4,lastKcal:0}};const pl=CORE.planDay(CORE.readProfile(p),CORE.readFile(f),meal,app||5);console.log(label,meal,'day',pl.day.kcal,'eaten',pl.eaten.kcal,'target',JSON.stringify(pl.target),'usual',JSON.stringify(pl.usual),'day would end at',pl.eaten.kcal+pl.target.kcal);return pl;};
const small={age:60,cm:148,kg:52,goal:'lose'};
console.log('');const L=[{meal:'breakfast',kind:'had',title:'Idli',kcal:320,protein:12},{meal:'lunch',kind:'other',title:'Wedding thali',kcal:1100,protein:30}];
dayf(small,L,'snack','1100 lunch, 1200 day');dayf(small,L.concat([{meal:'snack',kind:'had',title:'x',kcal:40,protein:2}]),'dinner','1100 lunch, 1200 day');
dayf(small,L.concat([{meal:'snack',kind:'had',title:'x',kcal:40,protein:2}]),'dinner','same, appetite 1',1);
dayf(Object.assign({},small,{goal:'hold',health:'diabetes',meds:'yes'}),L,'dinner','same, diabetes + tablets',1);
const SK=[{meal:'breakfast',kind:'skipped',title:'',kcal:0,protein:0},{meal:'lunch',kind:'skipped',title:'',kcal:0,protein:0}];
dayf(small,SK,'dinner','two skipped, 1200 day');dayf({sex:'m',age:58,cm:170,kg:75,health:'diabetes',meds:'yes'},SK,'dinner','two skipped, tablets');dayf({sex:'m',age:58,cm:170,kg:75,health:'diabetes',meds:'yes'},SK.concat([{meal:'snack',kind:'skipped',title:'',kcal:0,protein:0}]),'dinner','three skipped, tablets');
dayf({},SK,'dinner','two skipped, 1580 day');
