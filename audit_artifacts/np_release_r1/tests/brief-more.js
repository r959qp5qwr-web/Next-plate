const {CORE,J,BASE,ctx,file}=require('./lib');
const mk=(o)=>Object.assign({title:'Rajma',subtitle:'',prepMinutes:20,items:[{food:'Rajma',grams:180,group:'protein',contains:['plain']},{food:'Brown rice',grams:150,group:'carbs',contains:['grain']},{food:'Mixed vegetables',grams:120,group:'greens',contains:['plain']}],contains:['grain'],kcal:480,protein:22,carbs:62,fats:16,fiber:12,grain:{food:'Brown rice',made_of:'brown rice',grams:150},planned_around:['plain_day'],taste:['tangy','warm']},o||{});
const meals=(prof,c,m)=>{const pl=CORE.plan('meals',J({profile:Object.assign({},BASE,prof),ctx:c,file:{}}));if(!pl.check)return JSON.stringify(pl);const o=pl.check(J({status:'ok',refer_reason:'none',meals:[m]}));return o.meals.length?'SHOWN '+o.meals[0].minutes+' min; why: '+o.meals[0].forYou:'dropped '+JSON.stringify(o.dropped)};
console.log('Quick 15 min, 90-minute plate:',meals({},ctx('lunch',null,{mood:'quick'}),mk({prepMinutes:90})));
console.log('South Indian chosen, rajma rice:',meals({region:'s'},ctx('lunch',null,{cuisine:'south'}),mk()));
console.log('High protein chosen, 6 g protein:',meals({},ctx('lunch',null,{mood:'protein'}),mk({protein:6,carbs:78,fats:16})));
console.log('Protein 6 g against about 20 target; 1,190 kcal:',meals({},ctx('lunch'),mk({kcal:1190,protein:6,carbs:200,fats:40})));
console.log('Vegan client, plain-marked unknown:',meals({diet:'vegan'},ctx('lunch'),mk()));
console.log('BP: salted peanuts/papad in name:',meals({health:'bp',bp:true},ctx('lunch'),mk({items:[{food:'Rajma',grams:180,group:'protein',contains:['plain']},{food:'Brown rice',grams:150,group:'carbs',contains:['grain']},{food:'Roasted papad',grams:20,group:'other',contains:['plain']}]})));
const tune=(al)=>{const pl=CORE.plan('tune',J({profile:BASE,slot:'lunch',meal:Object.assign(mk(),{minutes:20,swaps:{protein:[],base:[]},alchemy:{}})}));if(!pl.check)return JSON.stringify(pl);const o=pl.check(J({swaps:{protein:[],base:[]},alchemy:al}));return JSON.stringify(o.alchemy||o)};
const a=(o)=>Object.assign({add_item:'',add_grams:0,minutes:20,grain_grams_after:150,contains:['plain'],deltaKcal:0,deltaProtein:0,deltaCarbs:0,deltaFats:0,deltaFiber:0},o);
console.log('More protein that lowers protein:',tune({protein:a({deltaKcal:-20,deltaProtein:-5})}));
console.log('Gentler on sugar that adds 20 g carbs:',tune({glucose:a({deltaKcal:80,deltaCarbs:20})}));
console.log('10-minute version, 40 minutes:',tune({express:a({minutes:40})}));
// riseOf and fats
for(const f of [5,20,40,60])console.log('same plate, fat',f,JSON.stringify(CORE.riseOf({protein:14,carbs:80,fats:f,fiber:6})));
// day under the floor: every meal eaten exactly as targeted, appetite 1
const p=CORE.readProfile(Object.assign({},BASE,{goal:'lose',kg:72}));let ms=[],tot=0;for(const s of ['breakfast','lunch','snack','dinner']){const x=CORE.planDay(p,{today:{meals:ms,kcal:tot,protein:0,carbs:0,fats:0,fiber:0,lastHoursAgo:null,lastKcal:0},patterns:[],slotProtein:{},days:0,recent:[]},s,1);tot+=x.target.kcal;ms=ms.concat([{meal:s,kind:'had',title:'x',kcal:x.target.kcal,protein:x.target.protein}]);}
console.log('appetite 1 all day, plates eaten as planned: total',tot,'day target 1210');
ms=[{meal:'breakfast',kind:'skipped',title:'',kcal:0,protein:0},{meal:'lunch',kind:'skipped',title:'',kcal:0,protein:0}];tot=0;for(const s of ['snack','dinner']){const x=CORE.planDay(p,{today:{meals:ms,kcal:tot,protein:0,carbs:0,fats:0,fiber:0,lastHoursAgo:null,lastKcal:0},patterns:[],slotProtein:{},days:0,recent:[]},s,5);tot+=x.target.kcal;ms=ms.concat([{meal:s,kind:'had',title:'x',kcal:x.target.kcal,protein:x.target.protein}]);}
console.log('breakfast and lunch skipped, rest as planned: total',tot);
// directive line with an unlogged day at dinner
const f0={today:{meals:[],kcal:0,protein:0,carbs:0,fats:0,fiber:0,lastHoursAgo:null,lastKcal:0},patterns:[],slotProtein:{},days:0,recent:[]};const pl=CORE.planDay(p,f0,'dinner',5);console.log('line at dinner, nothing logged:',CORE.directive(p,pl,[],'dinner',false));
console.log('typed: kids',JSON.stringify(CORE.typedReferral('dinner for my 8 year old',BASE,'ask')));
