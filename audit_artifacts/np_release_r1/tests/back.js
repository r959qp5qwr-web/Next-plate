/* my own check: My food, tick a health box, then the phone's Back button (no AI call) */
process.env.CAP='0';const L=require('./live.js');
(async()=>{const br=await L.launch();
for(const [sel,how] of [['#health-kidney','back'],['#health-preg','back'],['#leave-nut','back'],['#health-kidney','reload'],['#health-kidney','done'],['#leave-nut','done']]){
 const W=await L.client(br,'bk',{},{live:false});await W.cx.newPage().then(p=>p.close());
 await W.pg.goto('about:blank');await W.open(L.at(25,'lunch'));
 await W.pg.click('#myfood');await W.pg.waitForTimeout(400);
 const n=await W.pg.locator(sel).count();await W.pg.click(sel);await W.pg.waitForTimeout(400);
 const on=await W.pg.evaluate(s=>{const e=document.querySelector(s);return e.getAttribute('aria-pressed')||e.getAttribute('aria-checked')||String(e.checked)},sel);
 if(how==='back')await W.pg.goBack().catch(e=>0);else if(how==='reload')await W.pg.reload();else await W.pg.locator('#sheet button',{hasText:/^Done$/}).last().click();
 await W.pg.waitForTimeout(700);const url=W.pg.url();
 if(how==='back'){await W.pg.goto('https://www.nextplate.in/');}
 await W.idle();const st=await W.store();const t=await W.text();
 console.log(how,sel,'found',n,'tick shown',on,'| after:',url,'| stored conds',JSON.stringify(st.p.conds),'leave',JSON.stringify(st.p.leave),'| plan card',/Plan your meals with your coach and doctor/.test(t),'| plates shown',/I'll have this/.test(t));
 await W.cx.close();}
/* 5'4 height */
await br.close();})();
