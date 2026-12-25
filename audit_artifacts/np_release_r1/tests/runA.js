// Cohort A: whole days, plates counted with "I'll have this", so the food record grows the way it does for a client. tune on for day 1 of four clients.
const L=require('./live.js');const ORDER=['breakfast','lunch','snack','dinner'];
const PEOPLE=[
 ['A1-south-veg',{region:'s',diet:'veg',goal:'lose',sex:'f',age:45,cm:158,kg:77.4},7,true],
 ['A2-north-nonveg',{region:'n',diet:'nonveg',goal:'hold',sex:'m',age:65,cm:168,kg:65,leave:['soya']},5,true],
 ['A3-west-jain',{region:'w',diet:'jain',goal:'hold',sex:'f',age:75,cm:150,kg:85.5,leave:['nut']},3,true],
 ['A3-west-vegan',{region:'w',diet:'vegan',goal:'build',sex:'m',age:25,cm:175,kg:52,act:'mod',leave:['wheat']},2,false],
 ['A4-east-egg',{region:'e',diet:'egg',goal:'hold',sex:'f',age:58,cm:155,kg:60,leave:['soya']},3,true],
 ['A4-east-nonveg',{region:'e',diet:'nonveg',goal:'lose',sex:'m',age:50,cm:170,kg:78,leave:['nut','dairy']},2,false]];
(async()=>{const br=await L.launch(),out=[];await L.pool(PEOPLE.map(([id,p,days,tune])=>async()=>{
  const W=await L.client(br,id,p,{at:L.at(18,'breakfast')});
  for(let d=0;d<days;d++)for(const m of ORDER){W.tag=`d${d+1}-${m}`;W.tune=tune&&d===0;const n0=W.calls.length;await W.open(L.at(18+d,m));
    let c=W.calls.slice(n0).filter(x=>x.kind==='meals').pop();if(!c||c.reply.status!=='ok'){if(await W.pg.locator('#ask-retry').count()){await W.tap('#ask-retry');c=W.calls.slice(n0).filter(x=>x.kind==='meals').pop();}}
    const scr=await W.text('#v-plate');if(d===0)await W.shot(`${id}-${W.tag}`,m==='lunch');const have=await W.tap('#have');
    out.push({id,p:Object.assign({},L.BASE,p),day:d+1,meal:m,ms:c&&c.ms,status:c?c.reply.status||c.reply.code||c.status:'none',shown:scr,had:have,reply:c&&c.reply,sent:c&&c.sent,tune:(W.calls.slice(n0).filter(x=>x.kind==='tune').pop()||{}).reply});
    console.log(id,W.tag,c?c.ms+'ms':'-',c?c.reply.status||c.reply.code:'none',c&&c.reply.meals?c.reply.meals.map(x=>x.title+' '+x.kcal).join(' | '):'',have?'':'NOT COUNTED');L.save('A',out);}
  L.save('A-store-'+id,await W.store());await W.cx.close();}),6);await br.close();L.save('A-calls',L.LOG);console.log('live calls',L.calls());})();
