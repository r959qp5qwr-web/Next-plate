const {CORE,J,BASE,ctx,file}=require('./lib');
const p=o=>CORE.readProfile(Object.assign({},BASE,o));
const M=(meal,kcal,protein,kind)=>({meal,kind:kind||'ours',title:'X',kcal,protein,carbs:0,fats:0,fiber:0});
const F=(ms,o)=>{const f=file(ms);Object.assign(f.today,{protein:ms.reduce((a,m)=>a+m.protein,0)},o||{});f.patterns=[];f.slotProtein={};f.days=[];f.recent=[];return f;};
const q=p({goal:'lose',kg:72});const d=CORE.dayTargets6(q);
const T=(n,ms,meal,a,pp)=>{const x=CORE.planDay(pp||q,F(ms),meal,a||5);console.log(n,'| target',x.target.kcal,x.target.protein,'usual',x.usual.kcal,x.usual.protein,'left',x.left.kcal,x.left.protein,'assumed',x.assumed,'eaten',x.eaten.kcal)};
console.log('day',d.kcal,d.protein);
T('dinner, nothing logged at all',[], 'dinner');
T('lunch, breakfast not logged',[], 'lunch');
T('dinner after skipping B and L (snack unlogged)',[M('breakfast',0,0,'skipped'),M('lunch',0,0,'skipped')],'dinner');
T('snack after skipping B and L',[M('breakfast',0,0,'skipped'),M('lunch',0,0,'skipped')],'snack');
T('dinner after skipping B, L and S',[M('breakfast',0,0,'skipped'),M('lunch',0,0,'skipped'),M('snack',0,0,'skipped')],'dinner');
T('dinner after 1800 kcal day',[M('breakfast',500,10),M('lunch',1100,20),M('snack',200,2)],'dinner');
for(const a of [1,3,5,8,10])T('lunch appetite '+a,[M('breakfast',330,23)],'lunch',a);
const dm=p({health:'diabetes',meds:'yes',kg:72});T('diabetes meds dinner after 1800+',[M('breakfast',600,10),M('lunch',1200,20)],'dinner',5,dm);
// hooks under a hold
const H=(n,o,c,ms)=>{const pr=p(o),cx=CORE.readCtx(ctx(c||'dinner',null,{hour:22,time:'10:00 pm'}),'meals'),f=CORE.readFile(F(ms||[]))||F(ms||[]);const pl=CORE.planDay(pr,f,cx.meal,5);const h=CORE.hooksFor(pr,f,cx,pl);console.log(n,'|',h.map(x=>x.id+(CORE.hookSaid(x.id,pr)?'':'(not told)')+': '+x.tag).join(' ; '))};
H('BMI 16.8 lose',{goal:'lose',kg:42});H('age 70 lose',{goal:'lose',age:70,kg:72});H('diabetes tablets lose',{goal:'lose',health:'diabetes',meds:'yes',kg:72});H('B12 vegan',{focus:'b12',diet:'vegan'});
console.log(CORE.focusText(p({focus:'b12',diet:'vegan'})));
// small adults on hold steady
for(const [a,c,k,s] of [[80,145,38,'f'],[75,150,40,'f'],[70,152,45,'f'],[68,150,48,'f'],[30,150,40,'f'],[75,158,45,'m'],[65,165,50,'m']]){const x=CORE.dayTargets6(p({age:a,cm:c,kg:k,sex:s,goal:'hold'}));console.log(s,a,c,k,'BMI',x.bmi.toFixed(1),'day',x.kcal)}
