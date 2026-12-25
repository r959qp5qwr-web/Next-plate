// focus order, names, roles, what is spoken, keyboard: real accessibility tree from Chromium
const U=require('./u.js');const R={};(async()=>{const br=await U.L.launch();
 const W=await U.phone(br,null,{vp:{width:360,height:800},at:U.at(20,'lunch'),meals:U.realMeals('A1-south-veg',1),tune:U.realTune('A1-south-veg',1),delay:700});
 await W.pg.addInitScript(()=>{try{if(!localStorage.getItem('np6'))localStorage.setItem('np6','{"k":"audit"}');}catch(e){}});await W.open(U.at(20,'lunch'));
 const cd=await W.cx.newCDPSession(W.pg);
 const tree=async n=>{const {nodes}=await cd.send('Accessibility.getFullAXTree');const a=nodes.filter(x=>!x.ignored&&x.role&&!/InlineTextBox|StaticText|generic|none|LineBreak/.test(x.role.value)).map(x=>({r:x.role.value,n:(x.name&&x.name.value||'').slice(0,90),d:(x.description&&x.description.value||'').slice(0,60),p:(x.properties||[]).filter(p=>/checked|disabled|expanded|pressed|level|modal|live/.test(p.name)).map(p=>p.name+'='+p.value.value).join(',')}));
  const c=a.filter(x=>/button|radio$|checkbox|textbox|spinbutton|slider|link|switch/.test(x.r));R[n]={controls:c.length,noName:c.filter(x=>!x.n).length,headings:a.filter(x=>x.r==='heading').map(x=>x.p.match(/level=(\d)/)?.[1]+' '+x.n),groupsNoName:a.filter(x=>/^(radiogroup|group|form|region|dialog)$/.test(x.r)).map(x=>x.r+': '+(x.n||'(NO NAME)')),images:a.filter(x=>/image|img/.test(x.r)).map(x=>x.n||'(no name)'),controlsList:c.map(x=>x.r+' | '+x.n+(x.d?' | desc '+x.d:'')+(x.p?' | '+x.p:'')),landmarks:a.filter(x=>/main|navigation|banner|status/.test(x.r)).map(x=>x.r+' '+x.n)};};
 const q=async s=>{await W.pg.evaluate(s=>document.querySelector(s).click(),s);await W.pg.waitForTimeout(250);};
 const act=()=>W.pg.evaluate(()=>{const e=document.activeElement;return e===document.body?'BODY (nothing)':(e.id?'#'+e.id:e.tagName)+' '+(e.getAttribute('aria-label')||e.innerText||'').trim().slice(0,30);});
 const tabs=async(n,k)=>{const o=[];await W.pg.evaluate(()=>{document.activeElement.blur();});for(let i=0;i<k;i++){await W.pg.keyboard.press('Tab');o.push(await act());}R[n+'-taborder']=o;};
 await tree('setup1');await tabs('setup1',19);
 // focus kept after a tap by keyboard?
 const kb=async s=>{await W.pg.focus(s);await W.pg.keyboard.press('Enter');await W.pg.waitForTimeout(250);return s+' -> '+await act();};
 R.focusAfter=[];for(const s of ['#goal-lose','#diet-veg','#region-s','#setup-next'])R.focusAfter.push(await kb(s));
 await tree('setup2');R.focusAfter.push(await kb('#health-diabetes'));R.focusAfter.push(await kb('#health-diabetes'));R.focusAfter.push(await kb('#health-none'));R.focusAfter.push(await kb('#setup-next'));
 await tree('setup3');for(const [i,v] of [['age','45'],['cm','158'],['kg','77']])await W.pg.fill('#body-'+i,v);R.focusAfter.push(await kb('#sex-f'));R.focusAfter.push(await kb('#act-low'));
 // spoken line log
 await W.pg.evaluate(()=>{window.__said=[];const s=document.querySelector('#said');new MutationObserver(()=>window.__said.push(s.textContent)).observe(s,{childList:true,characterData:true,subtree:true});});
 R.focusAfter.push(await kb('#setup-next'));R.saidWhileWaiting=await W.pg.evaluate(()=>[document.querySelector('#said').textContent,[...document.querySelectorAll('[aria-live],[role=status],[aria-busy]')].map(e=>(e.id||e.className)+': '+e.textContent.slice(0,60))]);
 await W.idle(9000);R.saidWhenPlateCame=await W.pg.evaluate(()=>window.__said.slice());R.focusWhenPlateCame=await act();
 await tree('plate');await tabs('plate',40);R.focusAfter.push(await kb('#next'));R.focusAfter.push(await kb('#have'));R.saidAfterHave=await W.pg.evaluate(()=>window.__said.slice());
 R.focusAfter.push(await kb('#tab-build'));await tree('builder');R.focusAfter.push(await kb('#st-protein-p'));R.saidAfterStep=await W.pg.evaluate(()=>window.__said.slice());
 R.focusAfter.push(await kb('#tab-rescue'));await tree('rescue');R.focusAfter.push(await kb('#myfood'));await tree('myfood');await W.pg.keyboard.press('Escape');await W.pg.waitForTimeout(200);R.focusAfter.push('Escape in My food -> '+await act());
 await q('#tab-plate');await q('#meal-dinner');await W.idle(5000);R.focusAfter.push(await kb('#log-other'));await tree('log');
 R.focusAfter.push('log textbox focus -> '+await act());
 const arrows=await W.pg.evaluate(()=>{const e=document.querySelector('#meal-lunch');return !!e;});await W.pg.keyboard.press('Escape');await W.pg.focus('#meal-dinner');await W.pg.keyboard.press('ArrowRight');await W.pg.waitForTimeout(150);R.radioArrow='meal tabs are role=radio; arrow key moves to: '+await act();
 U.save('a11y',R);for(const k in R){const v=R[k];if(v&&v.controls!=null)console.log('##',k,'controls',v.controls,'noName',v.noName,'\n  headings',v.headings.join(' / '),'\n  groups',v.groupsNoName.join(' ; '),'\n  img',v.images.join(' ; '),'\n  land',v.landmarks.join(' ; '));else console.log('##',k,JSON.stringify(v));}
 console.log(R.setup3.controlsList.join('\n'));console.log(R.plate.controlsList.join('\n'));await br.close();})();
