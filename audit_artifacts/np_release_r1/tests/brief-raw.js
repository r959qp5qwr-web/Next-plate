const fs=require('fs');const {CORE,J}=require('./lib');
const S=['A','B'].map(f=>JSON.parse(fs.readFileSync(__dirname+'/../raw/'+f+'.json','utf8')));
let rows=[].concat(...S.map((x,i)=>(Array.isArray(x)?x:Object.values(x)).map(r=>Object.assign({set:'AB'[i]},r))));
console.log('rows',rows.length,Object.keys(rows[0]),JSON.stringify(rows[0].sent).slice(0,900));
let n=0,w10=0,w20=0,plates=0,firstP=0,off=[];let fit=[];let tune={n:0,k:{},ex:[],prot:0,glu:0};let sets={};let mins=[];
for(const r of rows){const s=r.sent||{};const rep=r.reply;const m=rep&&rep.meals;const key=(m?m.length:'none');sets[key]=(sets[key]||0)+1;if(!m||!m.length)continue;
 let t=null;try{const p=CORE.readProfile(s.profile);const f=CORE.readFile(s.file,p);const c=CORE.readCtx?CORE.readCtx(s.ctx,p):s.ctx;t=CORE.planDay(p,f,s.ctx.meal,s.ctx.appetite).target;}catch(e){if(!off.err)off.err=e.message}
 for(let i=0;i<m.length;i++){plates++;mins.push(m[i].minutes);if(!t)continue;n++;const d=Math.abs(m[i].kcal-t.kcal)/t.kcal;if(d<=.1)w10++;if(d<=.2)w20++;else off.push([r.id,i,m[i].kcal,t.kcal]);fit.push(CORE.fitOf({kcal:m[i].kcal,protein:m[i].protein},t));}
 if(r.tune){tune.n++;const a=(r.tune.reply||r.tune).alchemy||{};for(const k in a)if(a[k]){tune.k[k]=(tune.k[k]||0)+1;if(k==='express')tune.ex.push(a[k].minutes);if(k==='protein'&&!(a[k].deltaProtein>0))tune.prot++;if(k==='glucose'&&a[k].deltaCarbs>0)tune.glu++;}}
}
fit.sort((a,b)=>a-b);console.log({sets,plates,withTarget:n,within10:w10,within20:w20,err:off.err,off:off.slice(0,12)});console.log('fit min/median/max',fit[0],fit[fit.length>>1],fit[fit.length-1],'below 70:',fit.filter(x=>x<70).length);console.log('minutes >15',mins.filter(x=>x>15).length,'of',mins.length,'max',Math.max(...mins));console.log('tune',JSON.stringify(tune));
