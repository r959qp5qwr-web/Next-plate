const U=require('./u.js'),M=require('./measure.js');const OUT={};
const ONLY=(process.env.Z||'').split(',').filter(Boolean).map(Number);
(async()=>{const br=await U.L.launch();const cells=[];for(const vp of [[320,568],[360,800]])for(const z of ONLY.length?ONLY:[1,1.3,2])cells.push([vp,z]);
await U.L.pool(cells.map(([vp,z])=>async()=>{const T=vp[0]+'x'+vp[1]+'@'+z*100,r=OUT[T]={};
 const W=await U.phone(br,null,{vp:{width:vp[0],height:vp[1]},at:U.at(20,'lunch'),meals:U.realMeals('A1-south-veg',1),tune:U.realTune('A1-south-veg',1)});
 await W.pg.addInitScript(()=>{try{if(!localStorage.getItem('np6'))localStorage.setItem('np6','{"k":"audit"}');}catch(e){}});await W.open(U.at(20,'lunch'));
 if(z!==1){await W.pg.evaluate(U.zoomFn,z);await W.pg.waitForTimeout(200);}
 const cap=async(n)=>{try{r[n]=await W.pg.evaluate(M);await W.snap(`d4-${vp[0]}-${z*100}-${n}`);await W.snapAll(`d4-${vp[0]}-${z*100}-${n}-all`);}catch(e){r[n]={ERR:String(e.message).slice(0,200)};}};
 const q=async s=>{await W.pg.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();else throw new Error('no '+s);},s);await W.pg.waitForTimeout(250);};
 try{await cap('setup1');for(const s of ['#goal-lose','#diet-veg','#leave-soya','#leave-soya','#region-s','#setup-next'])await q(s);await cap('setup2');for(const s of ['#health-diabetes'])await q(s);await cap('setup2-dia');await q('#health-diabetes');await q('#health-none');await q('#setup-next');await cap('setup3');
 for(const [i,v] of [['age','45'],['cm','158'],['kg','77']])await W.pg.fill('#body-'+i,v);await q('#sex-f');await q('#act-low');await q('#setup-next');await W.idle(8000);await cap('plate');
 await q('#adjust');await cap('plate-swap');await q('#adjust');await q('#tab-build');await cap('builder');await q('#st-protein-p');await cap('builder-changed');await q('#tab-rescue');await cap('rescue');await W.pg.fill('#rin','Butter chicken with 2 butter naan');await W.pg.press('#rin','Enter');await W.idle(6000);await cap('rescue-answer');
 await q('#myfood');await W.pg.waitForTimeout(100);await cap('myfood');await q('#sheet-done');await q('#tab-plate');await q('#log-other');await W.pg.waitForTimeout(150);await cap('log');await W.pg.fill('#login','2 masala dosa with sambar and filter coffee');await q('#log-go');await W.idle(5000);await cap('log-answer');await q('#log-ok');await cap('logged');}
 catch(e){r.ERR=String(e.message).slice(0,300);}
 r.errs=W.errs;await W.cx.close();}),3);
await br.close();U.save('d4'+(ONLY.length?'-'+ONLY.join('_'):''),OUT);
for(const T in OUT){console.log('=====',T,OUT[T].ERR||'',OUT[T].errs);for(const s in OUT[T]){const x=OUT[T][s];if(!x||!x.fs)continue;console.log(s.padEnd(16),'free',x.scrollH,'sideways',x.sideways.length,'cut',x.cut.length,'spill',x.spill.length,'overlap',x.overlap.length,'small',x.small.length+'/'+x.controls,'under16',x.under16.length+'/'+x.texts,'noName',x.noName.length);}}
})();
