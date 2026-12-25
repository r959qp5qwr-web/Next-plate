const fs=require('fs');const R=f=>JSON.parse(fs.readFileSync('../raw/'+f+'.json'));
const ps=p=>[p.diet,p.leave.length?'no '+p.leave.join('+'):'',p.health!=='none'?p.health:'',(p.conds||[]).join('/'),p.meds!=='no'?'meds='+p.meds:''].filter(Boolean).join(' ');
const T={onion_garlic:'og',root_veg:'rv',plain:'-',grain:'g',dairy:'D',nuts:'N',wheat:'W',soya:'S',egg:'E',fish:'F',meat:'M',sweet:'SW',salty_side:'SS'};
const f=process.argv[2],flt=process.argv[3]?new RegExp(process.argv[3]):null;
for(const e of R(f)){ if(flt&&!flt.test(e.id))continue; const r=e.reply||{};
 const head=`## ${e.id} d${e.day||''} ${e.meal||''} [${ps(e.p||{leave:[]})}] ${e.status||''}`;
 console.log(head+(e.words?' words="'+e.words+'"':''));
 (r.meals||[]).forEach((m,i)=>console.log(` ${i+1}) ${m.kcal}k P${m.protein} C${m.carbs} F${m.fats} | `+m.items.map(x=>`${x.food} ${x.grams} {${x.contains.map(t=>T[t]||t)}}`).join('; ')+` | gr:${m.grain.food}/${m.grain.made_of}/${m.grain.grams}`));
 if(e.tune){const t=e.tune,sw=t.swaps||{};for(const k of ['protein','base'])(sw[k]||[]).forEach(s=>console.log('   swap '+k+': '+s.food+' '+s.grams+' {'+s.contains.map(x=>T[x]||x)+'} made_of='+s.made_of+' dk'+s.deltaKcal+' dc'+s.deltaCarbs));for(const k in (t.alchemy||{}))console.log('   tap '+k+': '+(t.alchemy[k].item||'')+' '+(t.alchemy[k].itemGrams||'')+' {'+t.alchemy[k].contains.map(x=>T[x]||x)+'} | '+t.alchemy[k].note);}
}
