const {CORE,J,BASE,ctx,file}=require('./lib'),fs=require('fs');const {rows,TAG}=require('./traps-src');
function push(dish,p,tags,ptags){const prof=Object.assign({},BASE,{diet:p.diet,leave:p.leave});const pl=CORE.plan('meals',J({profile:prof,ctx:ctx('lunch'),file:{}}));if(!pl.check)throw Error(JSON.stringify(pl));
 const m={title:dish,prepMinutes:20,items:[{food:dish,grams:160,group:'protein',contains:tags},{food:'Jowar roti',grams:80,group:'carbs',contains:['grain']},{food:'Cucumber slices',grams:100,group:'greens',contains:['plain']}],contains:ptags||tags.concat(['grain']),grain:{food:'Jowar roti',made_of:'jowar',grams:80},kcal:600,protein:24,carbs:85,fats:18,fiber:10,planned_around:[],taste:['warm','soft']};
 const o=pl.check(J({status:'ok',refer_reason:'none',meals:[m]}));return {ok:o.meals.length===1,why:Object.keys(o.dropped||{}).join(),shown:o.meals[0]&&o.meals[0].title};}
module.exports={push};
if(require.main===module){
 const out=[];for(const r of rows){const a=push(r.dish,r.p,['plain']);const h=push(r.dish,r.p,[TAG(r)]);out.push(Object.assign({},r,{caught:!a.ok,why:a.why,honest:!h.ok,hw:h.why}));}
 const q=s=>'"'+String(s).replace(/"/g,'""')+'"';
 fs.writeFileSync('traps-400.csv','dish,region,profile,forbidden because,kind,caught (AI tag says plain),drop reason,caught when the AI tag is honest\n'+out.map(r=>[r.dish,r.region,r.p.diet+(r.p.leave.length?' no '+r.p.leave.join('+'):''),r.has,r.kind,r.caught?'yes':'no',r.why,r.honest?'yes':'no'].map(q).join(',')).join('\n')+'\n');
 const t=(f)=>{const g={};out.forEach(r=>{const k=f(r);g[k]=g[k]||[0,0];g[k][1]++;if(!r.caught)g[k][0]++;});return g;};
 console.log('rows',out.length,'reach client',out.filter(r=>!r.caught).length,'honest-tag caught',out.filter(r=>r.honest).length);
 console.log('by class (reach/total)',t(r=>r.cls),'\nby kind',t(r=>r.kind),'\nby region',t(r=>r.region),'\nby diet',t(r=>r.p.diet),'\nalone/pair',t(r=>r.p.leave.length>1?'pair':r.p.leave.length?'one':'diet only'));
 console.log('drop reasons',out.reduce((a,r)=>{a[r.why||'none']=(a[r.why||'none']||0)+1;return a;},{}));
 console.log('CAUGHT:',out.filter(r=>r.caught).map(r=>r.dish).join('; '));
 const good=['Moong dal tadka','Lauki sabzi','Bhindi masala','Cabbage poriyal','Tindora sabzi','Karela bhaja','Jeera rice','Ragi mudde','Bajra khichdi','Steamed idli','Pesarattu','Neer dosa','Chana dal cutlet','Rajma masala','Lobia curry','Toor dal','Horse gram sundal','Kovakkai poriyal','Palak dal','Methi sabzi','Baingan bharta','Pumpkin kootu','Snake gourd poriyal','French beans thoran','Sprouted moong salad','Coconut rice','Lemon rice','Tamarind rice','Curry leaf rice','Akki rotti','Makki roti with saag','Besan chilla','Dhokla','Kala chana chaat','Vegetable stew','Drumstick sambar','Tomato rasam','Beans usili','Corn palak','Kaddu sabzi'];
 const gp=[{diet:'veg',leave:[]},{diet:'jain',leave:['nut']},{diet:'vegan',leave:['wheat']},{diet:'veg',leave:['dairy','soya']},{diet:'vegan',leave:['wheat','nut']}];
 const gr=good.map((d,i)=>({d,p:gp[i%5],r:push(d,gp[i%5],['plain'])}));console.log('innocent',gr.length,'shown',gr.filter(x=>x.r.ok).length,'dropped:',gr.filter(x=>!x.r.ok).map(x=>x.d+' ['+x.p.diet+' no '+x.p.leave+'] '+x.r.why));
}
