const U=require('./u.js');const R={};(async()=>{const br=await U.L.launch();
 // 1. nobody's link: every control
 const W=await U.phone(br,null,{vp:{width:360,height:800},at:U.at(20,'lunch'),meals:U.realMeals('A1-south-veg',1)});await W.open(U.at(20,'lunch'));await W.snap('p28-nolink');
 R.nolink={text:(await W.text()).trim(),controls:await W.pg.evaluate(()=>[...document.querySelectorAll('button,a,input')].filter(e=>e.offsetParent).map(e=>(e.id||e.tagName)+':'+(e.innerText||e.placeholder||'').trim())),title:await W.pg.title(),desc:await W.pg.evaluate(()=>(document.querySelector('meta[name=description]')||{}).content||'none'),og:await W.pg.evaluate(()=>[...document.querySelectorAll('meta[property^="og:"]')].map(m=>m.getAttribute('property')+'='+m.content)),manifest:await W.pg.evaluate(()=>!!document.querySelector('link[rel=manifest]'))};
 // tap whatever exists
 for(const c of ['#tab-build','#tab-rescue','#tab-plate','#myfood'])if(await W.pg.locator(c).isVisible().catch(()=>false)){await W.pg.click(c);await W.pg.waitForTimeout(200);R.nolink[c]=(await W.text()).slice(0,300);}
 await W.cx.close();
 // 2. link opened once, set-up, tab closed, bare address again
 const run=async(cx,first)=>{const pg=await cx.newPage();const sent=[];await pg.route('**/api/**',async r=>{const b=JSON.parse(r.request().postData());sent.push({hasKey:!!b.key,k:new URL(r.request().url()).pathname});const m=b.ctx?U.realMeals('A1-south-veg',1)(b):null;r.fulfill(m||U.js({status:'fail'}));});await pg.goto('https://www.nextplate.in/'+first,{waitUntil:'load'});await pg.waitForTimeout(500);return {pg,sent};};
 const opt={viewport:{width:360,height:800},timezoneId:'Asia/Kolkata',locale:'en-IN',hasTouch:true};
 const setup=async pg=>{for(const s of ['#goal-lose','#diet-veg','#region-s','#setup-next','#health-none','#setup-next','#sex-f','#act-low'])await pg.click(s);await pg.fill('#body-age','45');await pg.fill('#body-cm','158');await pg.fill('#body-kg','70');await pg.click('#setup-next');await pg.waitForTimeout(2000);};
 const cxA=await br.newContext(opt);let a=await run(cxA,'?k=dummy-code');R.first={url:a.pg.url(),said:await a.pg.evaluate(()=>(document.querySelector('#setup-said')||{}).textContent)};await a.pg.screenshot({path:U.SH+'/p20-first.png'});await setup(a.pg);R.first.sent=a.sent.slice();await a.pg.close();
 a=await run(cxA,'');await a.pg.waitForTimeout(800);R.reopen={text:(await a.pg.evaluate(()=>document.querySelector('#app').innerText)).slice(0,200).replace(/\s+/g,' '),sentAnother:a.sent};await a.pg.click('#next').catch(()=>{});await a.pg.close();
 // 3. WhatsApp's browser = its own storage; Chrome = another
 const cxB=await br.newContext(opt);let b=await run(cxB,'');R.chromeAfterWhatsApp_bare=(await b.pg.evaluate(()=>document.querySelector('#app').innerText)).replace(/\s+/g,' ').slice(0,400);await b.pg.close();
 b=await run(cxB,'?k=dummy-code');R.chromeAfterWhatsApp_link=(await b.pg.evaluate(()=>document.querySelector('#app').innerText)).replace(/\s+/g,' ').slice(0,200);await b.pg.close();
 // 4. link with #k and with trailing stop or uppercase K
 for(const f of ['#k=dummy-code','?K=dummy-code','?k=dummy-code.','?k=']){const c=await br.newContext(opt);const x=await run(c,f);R['link '+f]={shows:(await x.pg.evaluate(()=>document.querySelector('#app').innerText)).replace(/\s+/g,' ').slice(0,140),kept:await x.pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('np6')||'{}');return s.k||''})};await c.close();}
 // 5. a code the server refuses, and the daily limit
 for(const [n,st,cd] of [['bad code',401,'no_code'],['bad code2',403,'bad_code'],['limit',429,'day_limit'],['limit2',429,'limit']]){const V=await U.phone(br,{goal:'lose',diet:'veg',region:'s'},{vp:{width:360,height:800},at:U.at(20,'lunch'),meals:()=>U.code(st,cd)});await V.open(U.at(20,'lunch'));R[n]=(await V.text('#v-plate')).replace(/\s+/g,' ').slice(0,330);await V.snap('p28-'+n.replace(/ /g,'_'));await V.cx.close();}
 await br.close();U.save('p28',R);console.log(JSON.stringify(R,null,1));})();
