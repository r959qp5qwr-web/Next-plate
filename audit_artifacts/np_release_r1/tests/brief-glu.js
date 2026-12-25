const fs=require('fs');const {CORE}=require('./lib');
for(const f of ['A','B']){const x=JSON.parse(fs.readFileSync(__dirname+'/../raw/'+f+'.json','utf8'));for(const r of (Array.isArray(x)?x:Object.values(x))){if(!r.tune)continue;const g=((r.tune.reply||r.tune).alchemy||{}).glucose;const m=r.reply.meals[0];if(!g){console.log(r.id,r.day,r.meal,'no glucose option');continue}
const b={protein:m.protein,carbs:m.carbs,fats:m.fats,fiber:m.fiber},a={protein:m.protein+g.deltaProtein,carbs:m.carbs+g.deltaCarbs,fats:m.fats+g.deltaFats,fiber:m.fiber+g.deltaFiber};
const B=CORE.riseOf(b),A=CORE.riseOf(a);console.log(r.id,r.day,r.meal,'carbs',g.deltaCarbs,'fibre',g.deltaFiber,'prot',g.deltaProtein,'idx',B.idx,'->',A.idx,A.idx<B.idx?'lower':'NOT LOWER',g.add_item||g.addItem||'',g.note||'');}}
