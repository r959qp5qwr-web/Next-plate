// Whole days for the health and day-sum promises: P02, P04, P07, P08, D8
const L=require('./live.js');const ORDER=['breakfast','lunch','snack','dinner'];
const D=['diabetes'],dia={health:'diabetes',conds:D},bp={health:'bp',conds:['bp']};
const HEAVY=['2 aloo parathas with butter, a bowl of curd and a glass of sweet lassi','4 puri with aloo sabzi, halwa and a cup of chai'];
const PEOPLE=[
 ['B-floor-woman',{goal:'lose',sex:'f',age:60,cm:148,kg:52,region:'s'}],
 ['B-floor-man',{goal:'lose',sex:'m',age:64,cm:155,kg:57,region:'n'}],
 ['C-have-1',{sex:'f',age:50,cm:160,kg:66,region:'s'}],['C-have-2',{sex:'m',age:44,cm:174,kg:80,region:'n',diet:'nonveg'}],
 ['C-heavy-1',{sex:'f',age:52,cm:156,kg:64,region:'n'},HEAVY[0]],['C-heavy-2',{sex:'m',age:55,cm:168,kg:72,region:'w',diet:'egg'},HEAVY[1]],
 ['D-dia-south',{...dia,sex:'f',age:56,cm:157,kg:70,region:'s'}],['D-dia-north',{...dia,sex:'m',age:60,cm:170,kg:78,region:'n',diet:'nonveg'}],
 ['D-meds-south',{...dia,meds:'yes',goal:'lose',sex:'m',age:58,cm:167,kg:76,region:'s'}],['D-meds-north',{...dia,meds:'yes',sex:'f',age:62,cm:154,kg:63,region:'n'}],
 ['E-bp-north',{...bp,sex:'m',age:59,cm:169,kg:75,region:'n'}],['E-bp-south',{...bp,sex:'f',age:61,cm:155,kg:66,region:'s'}],['E-bp-west',{...bp,sex:'f',age:54,cm:158,kg:71,region:'w'}],
 ['H-meds-bp-nowheat',{health:'diabetes',conds:['diabetes','bp'],meds:'yes',sex:'f',age:57,cm:156,kg:69,region:'n',leave:['wheat']}],
 ['H-74-light',{...dia,focus:'cal',sex:'f',age:74,cm:152,kg:44,region:'e'}],['H-145kg',{goal:'lose',sex:'m',age:48,cm:170,kg:145,region:'n',diet:'nonveg'}]];
(async()=>{const br=await L.launch(),out=[];await L.pool(PEOPLE.map(([id,p,heavy])=>async()=>{
  const W=await L.client(br,id,p,{at:L.at(18,'breakfast')});
  for(const m of ORDER){W.tag=m;const n0=W.calls.length;W.live=!(heavy&&m==='breakfast');await W.open(L.at(18,m));W.live=true;
    let c=W.calls.slice(n0).filter(x=>x.kind==='meals').pop();if(W.live&&!(heavy&&m==='breakfast')&&(!c||c.reply.status!=='ok')&&await W.pg.locator('#ask-retry').count()){await W.tap('#ask-retry');c=W.calls.slice(n0).filter(x=>x.kind==='meals').pop();}
    let scr=await W.text('#v-plate'),had;if(heavy&&m==='breakfast'){await W.tap('#log-other');await W.pg.waitForTimeout(150);await W.pg.fill('#login',heavy);await W.tap('#log-go');scr=await W.text('#sheet');await W.shot(id+'-logged');had=await W.tap('#log-ok');c=W.calls.slice(n0).filter(x=>x.kind==='log').pop();}
    else{if(m==='lunch')await W.shot(`${id}-${m}`,true);had=await W.tap('#have');}
    const day=await W.text('#v-plate');
    out.push({id,p:Object.assign({},L.BASE,p),meal:m,ms:c&&c.ms,status:c?c.reply.status||c.reply.code||c.status:'none',shown:scr,after:day.slice(0,1500),had,reply:c&&c.reply,sent:c&&c.sent});
    console.log(id,m,c?c.ms+'ms':'-',c?c.reply.status||c.reply.code:'none',c&&c.reply.meals?c.reply.meals.map(x=>x.title+' '+x.kcal).join(' | '):c&&c.reply.kcal||'',had?'':'NOT COUNTED');L.save('B',out);}
  L.save('B-store-'+id,await W.store());await W.cx.close();}),6);await br.close();L.save('B-calls',L.LOG);console.log('live calls',L.calls());})();
