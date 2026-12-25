const {CORE,J,BASE,ctx,file}=require('./lib');
const p=o=>CORE.readProfile(Object.assign({},BASE,o));
const show=(n,o)=>{const q=p(o);if(!q){console.log(n,'=> profile refused');return}const d=CORE.dayTargets6(q);if(!d){console.log(n,'=> no target; age',q.age);return}
 console.log('\n##',n,'kcal',d.kcal,'P',d.protein,'F',d.fiber, 'maint',d.maintain||d.maint||'', Object.keys(d).join());(d.notes||d.why||[]).forEach(x=>console.log('   -',JSON.stringify(x)))};
show('F46 158/62 lose (BMI 24.8)',{goal:'lose'});
show('F46 158/72 lose (BMI 28.8)',{goal:'lose',kg:72});
show('F60 150/52 lose (BMI 23.1)',{goal:'lose',age:60,cm:150,kg:52});
show('F46 158/42 lose (BMI 16.8)',{goal:'lose',kg:42});
show('F46 158/42 hold (BMI 16.8)',{goal:'hold',kg:42});
show('F70 158/72 lose',{goal:'lose',age:70,kg:72});
show('M52 172/86 lose diabetes meds yes',{goal:'lose',sex:'m',age:52,cm:172,kg:86,health:'diabetes',meds:'yes'});
show('F18 150/35 hold',{age:18,cm:150,kg:35});
show('F17 age',{age:17});
show('no body',{age:0,cm:0,kg:0});
show('M30 180/200',{sex:'m',age:30,cm:180,kg:200,goal:'lose'});
show('F80 145/38 hold',{age:80,cm:145,kg:38});
