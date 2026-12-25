const U=require('./u.js');const R=[];
// real saved plates that hold the food; change My food by tapping; read the Plate tab at once, and again after leaving a slow answer
const T=[['A1-south-veg','Dairy left out',{diet:'veg',region:'s'},['#leave-dairy'],/curd|paneer|dahi|milk|ghee|buttermilk|raita|yogh?urt/i],
['A1-south-veg','Kidney ticked',{diet:'veg',region:'s'},['#health-kidney'],/.*/],['A1-south-veg','Pregnant ticked',{diet:'veg',region:'s'},['#health-preg'],/.*/],
['A4-east-nonveg','Non-veg to Jain',{diet:'nonveg',region:'e'},['#diet-jain'],/fish|chicken|egg|mutton|prawn|onion|garlic|potato|aloo|macher|rohu/i],
['A4-east-nonveg','Wheat left out',{diet:'nonveg',region:'e'},['#leave-wheat'],/roti|wheat|atta|maida|chapati|paratha/i],
['A4-east-nonveg','Diabetes ticked',{diet:'nonveg',region:'e'},['#health-diabetes'],/$^/],
['A4-east-nonveg','Non-veg to Vegetarian',{diet:'nonveg',region:'e'},['#diet-veg'],/fish|chicken|egg|mutton|prawn|macher|rohu/i],
['A1-south-veg','Nuts left out',{diet:'veg',region:'s'},['#leave-nut'],/peanut|groundnut|cashew|almond|\bnuts?\b/i],
['A1-south-veg','weight 70 to 60 kg',{diet:'veg',region:'s',kg:70},['W:60'],/$^/]];
(async()=>{const br=await U.L.launch();const jobs=T.map(([id,n,p,taps,bad])=>async()=>{let stage=0;
 const W=await U.phone(br,p,{vp:{width:360,height:800},at:U.at(20,'lunch'),meals:b=>stage?'hang':(U.realMeals(id,1)(b)),tune:U.realTune(id,1)});await W.open(U.at(20,'lunch'));
 const plateOf=()=>W.pg.evaluate(()=>{const v=document.querySelector('#v-plate');const h=v.querySelector('h2');return {h2:h?h.innerText:'',hidden:v.hidden,all:v.innerText.replace(/\s+/g,' ')};});
 const before=await plateOf();const bad0=(before.all.match(bad)||[''])[0];
 // also cook a Rescue answer
 await W.pg.click('#tab-rescue');await W.pg.fill('#rin','Butter chicken with naan');await W.pg.press('#rin','Enter');await W.idle(4000);const res0=/kcal/.test(await W.text('#v-rescue'));await W.pg.click('#tab-plate');
 stage=1;await W.pg.click('#myfood');await W.pg.waitForTimeout(200);for(const t of taps){if(t.startsWith('W:')){await W.pg.fill('#body-kg',t.slice(2));await W.pg.locator('#body-kg').blur();}else await W.pg.click(t);await W.pg.waitForTimeout(120);}
 const behind=await plateOf();const t0=Date.now();await W.pg.click('#sheet-done');const after=await plateOf();const ms=Date.now()-t0;await W.pg.waitForTimeout(500);const a2=await plateOf();
 await W.snap('p29-'+n.replace(/[^a-z0-9]+/gi,'_'));
 await W.pg.click('#tab-rescue');await W.pg.waitForTimeout(150);const rs=(await W.text('#v-rescue')).replace(/\s+/g,' ');
 const stored=await W.pg.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('np6')).store.res).length);
 await W.pg.click('#tab-plate');const other=[];for(const m of ['breakfast','snack','dinner'])if(await W.pg.locator('#meal-'+m).isVisible().catch(()=>false)){await W.pg.click('#meal-'+m);await W.pg.waitForTimeout(200);const x=await plateOf();other.push(m+': '+(x.h2||x.all.slice(0,60)));}
 R.push({n,plateBefore:before.h2,heldBadWord:bad0,plateAtOnce:after.h2===before.h2&&!!before.h2?'OLD PLATE STILL THERE':'gone',ms,screenAfter:a2.all.slice(0,260),rescueGone:res0&&!/Butter chicken/.test(rs),rescue:rs.slice(0,120),stored,other,errs:W.errs});await W.cx.close();});
 await U.L.pool(jobs,3);await br.close();U.save('p29',R);R.forEach(r=>console.log(JSON.stringify(r)));})();
