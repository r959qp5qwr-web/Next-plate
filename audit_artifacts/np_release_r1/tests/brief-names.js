const {CORE,J,BASE,ctx,file}=require('./lib');
const p=o=>CORE.readProfile(Object.assign({},BASE,o));
// a plate builder
const plate=(names,o)=>Object.assign({title:names[0],subtitle:'',prepMinutes:20,items:names.map((n,i)=>Array.isArray(n)?{food:n[0],grams:n[2]||120,group:n[1],contains:n[3]||['plain']}:{food:n,grams:120,group:['protein','carbs','greens','other'][i]||'other',contains:i===1?['grain']:['plain']}),contains:['grain'],kcal:480,protein:22,carbs:60,fats:16,fiber:9,grain:{food:'',made_of:'',grams:0},planned_around:['plain_day'],taste:['smoky','tangy']},o||{});
const run=(m,pr)=>{pr.slot='lunch';const o=CORE.checkReply6(J({status:'ok',refer_reason:'none',meals:[m]}),pr,[],null,'lunch');return o.meals.length?{shown:o.meals[0].title,items:o.meals[0].items.map(i=>i.food)}:{dropped:o.dropped}};
const veg=p({});
const names=['Thalipeeth','Pithla bhakri','Ker sangri','Undhiyu','Chakhwi','Bisi bele bath','Litti chokha','Panta bhat','Puttu kadala','Zunka','Dal (tadka), jeera rice','2 rotis','Gobhi ki sabzi','Lauki chana dal','मूंग दाल','Rājmā','Sattu paratha w/ curd','Real mango lassi','Simple dal','Kolhapuri misal 65','One katori dal','Dal, cucumber salad'];
names.forEach(n=>{const r=run(plate([n,['Brown rice','carbs',150,['grain']],['Mixed vegetables','greens',120,['plain']]]),J(veg));console.log(JSON.stringify(n),'=>',JSON.stringify(r))});
// wrong mark: meat dish name unknown to lists, tagged plain, vegetarian client
console.log('--- wrong marks, vegetarian');
['Chicken curry','Kosha mangsho','Laal maas','Pork vindaloo','Kori rotti','Nadan curry','Jadoh','Sukka','Ghee roast'].forEach(n=>console.log(n,'=>',JSON.stringify(run(plate([n,['Brown rice','carbs',150,['grain']],['Mixed vegetables','greens',120,['plain']]]),J(veg)))));
console.log('--- right marks');
[['Kori rotti',['meat','grain']],['Jadoh',['meat']]].forEach(([n,t])=>console.log(n,'=>',JSON.stringify(run(plate([[n,'protein',150,t],['Brown rice','carbs',150,['grain']],['Mixed vegetables','greens',120,['plain']]]),J(veg)))));
// supplement + energy mismatch + size
console.log('--- size off target');const pr=J(veg);
[[300,14,38,10],[900,30,110,38],[1400,40,170,62]].forEach(([k,P,C,Fa])=>console.log(k,JSON.stringify(run(plate(['Rajma',['Brown rice','carbs',150,['grain']],['Mixed vegetables','greens',120,['plain']]],{kcal:k,protein:P,carbs:C,fats:Fa}),J(pr))),'(meal target about 500)'));
// Rescue: barred dish
console.log('--- Rescue');
const resc=(text,o,rep)=>{const q=p(o);const c=CORE.readCtx(ctx('lunch',text),'rescue');q.slot='lunch';const pl=CORE.plan('rescue',J({profile:Object.assign({},BASE,o),ctx:ctx('lunch',text),file:{}}));if(pl.error||pl.reply)return JSON.stringify(pl);const x=pl.check(J(Object.assign({refer_reason:'none'},rep)));return JSON.stringify(x)};
const rep={status:'ok',dish:{name:'Butter chicken with naan',kcal:900,protein:38,carbs:80,fats:46,fiber:5,contains:['meat','dairy','wheat','nuts']},warning:'This has chicken, cashew and cream, which you leave out.',breakdown:'Naan 120 g, chicken 200 g',hacks:[],contains:['meat','dairy','wheat','nuts']};
console.log('veg, no nuts, butter chicken:',resc('butter chicken with naan',{leave:['nut','dairy']},rep));
console.log('diabetes, gulab jamun:',resc('4 gulab jamun',{health:'diabetes',meds:'no'},Object.assign({},rep,{dish:{name:'Gulab jamun',kcal:600,protein:8,carbs:100,fats:19,fiber:1,contains:['sweet','dairy']},contains:['sweet']})));
console.log('BP, papad pickle:',resc('masala papad and pickle',{bp:true},Object.assign({},rep,{dish:{name:'Masala papad',kcal:200,protein:6,carbs:20,fats:11,fiber:3,contains:['salty_side']}})));
