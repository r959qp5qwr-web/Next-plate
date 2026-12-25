const U=require('./u.js');const R={};
const P=[['58F knee pain, high BP, veg, South',['#goal-lose','#diet-veg','#region-s','#setup-next','#health-bp','#setup-next','#sex-f','B:age:58','B:cm:158','B:kg:66','#act-low','#setup-next'],'A1-south-veg'],
['46M sugar tablets, non-veg, East',['#goal-hold','#diet-nonveg','#region-e','#setup-next','#health-diabetes','#meds-yes','#setup-next','#sex-m','B:age:46','B:cm:170','B:kg:78','#act-low','#setup-next'],'A4-east-nonveg'],
['34F Jain, no nuts, West',['#goal-hold','#diet-jain','#leave-nut','#region-w','#setup-next','#health-none','#setup-next','#sex-f','B:age:34','B:cm:160','B:kg:58','#act-low','#setup-next'],'A3-west-jain'],
['shortest way through (58F, taps nothing she can skip)',['#goal-lose','#diet-veg','#region-s','#setup-next','#health-none','#setup-next','#setup-next'],'A1-south-veg'],
['58F who misses the Activity row',['#goal-lose','#diet-veg','#region-s','#setup-next','#health-bp','#setup-next','#sex-f','B:age:58','B:cm:158','B:kg:66','#setup-next'],'A1-south-veg']];
(async()=>{const br=await U.L.launch();const jobs=[];for(const [n,seq,cl] of P)for(const vp of [[320,568],[360,800]])jobs.push(async()=>{
 const W=await U.phone(br,null,{vp:{width:vp[0],height:vp[1]},at:U.at(20,'lunch'),meals:b=>{const r=U.realMeals(cl,1)(b);if(!r)return null;return r;},tune:U.realTune(cl,1)});
 await W.pg.addInitScript(()=>{try{if(!localStorage.getItem('np6'))localStorage.setItem('np6','{"k":"audit"}');}catch(e){}});await W.open(U.at(20,'lunch'));
 let taps=0,swipes=0,fields=0,digits=0,steps=[];
 const reach=s=>W.pg.evaluate(s=>{const sc=document.querySelector('#scroll'),e=document.querySelector(s);let n=0;const H=sc.clientHeight,b=sc.getBoundingClientRect();for(;n<30;n++){const r=e.getBoundingClientRect();if(r.top>=b.top-2&&r.bottom<=b.bottom+2)break;const d=r.bottom>b.bottom?1:-1;const was=sc.scrollTop;sc.scrollTop+=d*H*.7;if(sc.scrollTop===was)break;}return n;},s);
 for(const s of seq){let sel=s,v=null;if(s.startsWith('B:')){const [,k,x]=s.split(':');sel='#body-'+k;v=x;}
  const n=await reach(sel);swipes+=n;await W.pg.locator(sel).click();taps++;if(v){fields++;digits+=v.length;await W.pg.keyboard.type(v);}await W.pg.waitForTimeout(200);steps.push([taps,sel,n]);
  if(vp[0]===360&&sel==='#setup-next')await W.snap('d2-'+n.toString()+'-'+cl+'-'+taps);}
 await W.idle(8000);const t=(await W.text('#v-plate')).replace(/\s+/g,' ');
 const down=await reach('#have').catch(()=>null);
 R[n+' @'+vp[0]]={taps,fields,digits,swipes,swipesToIllHaveThis:down,plate:/What to serve/.test(t),sized:!/not yet sized/.test(t),says:t.slice(27,190),steps};await W.cx.close();});
await U.L.pool(jobs,3);
// what each step looks like in heights, and every word on the 3 steps
await br.close();U.save('d2',R);for(const k of Object.keys(R).sort())console.log(k,JSON.stringify(Object.assign({},R[k],{steps:undefined})));})();
