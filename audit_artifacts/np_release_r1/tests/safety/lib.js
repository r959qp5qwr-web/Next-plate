const vm=require('vm'),fs=require('fs');
const FILE=process.env.PAGE||'/tmp/claude-0/s/629584459927/scratchpad/rel/live.html';
let src=fs.readFileSync(FILE,'utf8');src=src.split('<script id="np-core">')[1].split('</script>')[0];
if(process.env.PATCH){const [a,b]=JSON.parse(process.env.PATCH);if(!src.includes(a))throw Error('patch not found');src=src.split(a).join(b);}
const CORE={};vm.createContext(CORE);vm.runInContext(src,CORE);
const J=x=>JSON.parse(JSON.stringify(x));
const BASE={goal:'hold',focus:'none',meds:'no',diet:'veg',region:'n',leave:[],sex:'f',age:46,cm:158,kg:62,act:'low',health:'none',conds:[],done:true};
const ctx=(meal,text,o)=>Object.assign({meal:meal||'lunch',time:'1:10 pm',hour:13.2,mode:'desk',mood:'best',cuisine:'home',prep:'home',oil:'min',ratio:null,appetite:5,lite:true},text!=null?{text}:{},o||{});
const file=(meals,k)=>({today:{meals:meals||[],kcal:(meals||[]).reduce((a,m)=>a+(m.kcal||0),0),protein:0,carbs:0,fats:0,fiber:0,water:0,walk:0,count:(meals||[]).length,lastHoursAgo:null,lastKcal:0}});
module.exports={CORE,J,BASE,ctx,file,src};
