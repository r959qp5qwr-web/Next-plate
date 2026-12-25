// The server's own limits (src/v5/server.ts; release audit, wave 1, owner, 25 Dec): run on this machine against a stand-in for Google, no live call. It checks that an oversized or malformed request is refused
// at the door, the counts per phone, per connection and per day, that a failed try is given back and a broken-off one is not, the old and the new code, a page that cannot be fetched, the fonts and the log lines.
// usage: bun test/v5/server-limits.ts   (about a minute; exit 1 on any failure)
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
process.chdir(join(import.meta.dir,'../..'));const W=mkdtempSync(join(tmpdir(),'np-server-'));
let mode='ok',calls=0;const okReply=JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({status:'ok',refer_reason:'none',read:'',title:'Dal rice',kcal:400,protein:15,carbs:60,fats:10,fiber:8,assumed:'',items:[{food:'Dal rice',grams:300}]})}]}}]});
const mock=Bun.serve({port:0,async fetch(r){calls++;if(mode==='ok')return new Response(okReply);if(mode==='credit')return new Response(JSON.stringify({error:{code:429,message:'Your prepayment credits are depleted. Please go to AI Studio'}}),{status:429});if(mode==='busy')return new Response(JSON.stringify({error:{code:429,message:'You exceeded your current quota, please check your plan and billing details.'}}),{status:429});if(mode==='500')return new Response('x',{status:500});if(mode==='broken')return new Response(JSON.stringify({candidates:[{finishReason:'MAX_TOKENS',content:{parts:[{text:'{"meals":[{"title":"Karela for diabetes'}]}}]}));if(mode==='slow'){await new Promise(r=>setTimeout(r,3000));return new Response(okReply);}return new Response('',{status:503});}});
const kids:any[]=[];let port=4600;
async function up(env:any,file='src/v5/server.ts',pre:string[]=[]){const p=port++;const k=Bun.spawn(['bun',...pre,file],{env:{...process.env,GEMINI_API_KEY:'mock',GEMINI_BASE_URL:'http://localhost:'+mock.port,PAGE_FILE:'hosted/v6/index.min.html',ACCESS_CODE:'aaa',PORT:String(p),...env},stdout:Bun.file(W+'/srv-'+p+'.log'),stderr:Bun.file(W+'/srv-'+p+'.err')});kids.push(k);for(let i=0;i<300;i++){try{await fetch('http://localhost:'+p+'/health');break;}catch{await Bun.sleep(100);}}return p;}
const prof={goal:'hold',focus:'none',meds:'no',diet:'nonveg',health:'none',bp:false,region:'n',leave:[],sex:'f',age:47,cm:158,kg:72,act:'low'};
const body=(o:any={})=>JSON.stringify({key:'aaa',profile:prof,ctx:{meal:'lunch',time:'1:00 pm',text:'dal rice',photo:false,unwell:'ask'},...o});
const ask=async(p:number,b:string,h:any={},kind='log')=>{const t=Date.now();const r=await fetch(`http://localhost:${p}/api/${kind}`,{method:'POST',headers:{'content-type':'application/json',...h},body:b});return {s:r.status,j:await r.json().catch(()=>({})),ms:Date.now()-t};};
let bad=0;const T=(n:string,ok:boolean,x:any='')=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,typeof x==='string'?x:JSON.stringify(x));};
const p=await up({});
let r=await ask(p,body());T('an ordinary ask',r.s===200&&r.j.status==='ok',r);
r=await ask(p,body({key:'bbb'}));T('wrong code',r.s===401,r);
r=await ask(p,body({ctx:{meal:'lunch',time:'1',text:'a'.repeat(2_000_000)}}));T('2 MB text refused at the door',r.s===413||r.s===400,{s:r.s,ms:r.ms});
r=await ask(p,body({ctx:{meal:'lunch',time:'1',text:'dal '.repeat(200)}}));T('800 letters refused',r.s===400,{s:r.s,ms:r.ms});
r=await ask(p,body({ctx:{meal:'lunch',time:'1:00 pm',text:'dal rice '.repeat(27).slice(0,240),photo:false,unwell:'ask'}}));T('240 letters taken',r.s===200,{s:r.s,j:r.j.status});
{const c=await fetch(`http://localhost:${p}/api/log`,{method:'POST',body:new ReadableStream({async start(q){for(let i=0;i<40;i++){q.enqueue(new TextEncoder().encode('a'.repeat(50_000)));await Bun.sleep(1);}q.close();}}),duplex:'half'} as any).then(r=>r.status,e=>String(e));T('2 MB with no stated size',c===413||c===400||/closed|reset|abort/i.test(String(c)),String(c));}
r=await ask(p,body());T('still answers',r.s===200,{ms:r.ms});
let deep:any='x';for(let i=0;i<3000;i++)deep=[deep];r=await ask(p,body({file:deep}));T('nested deep refused',r.s===400,{s:r.s});
// limits
const p2=await up({ASKS_PER_PHONE:'3',ASKS_PER_NETWORK:'6',DAILY_ASKS:'100'});let n=0;const H=(ip:string)=>({'x-real-ip':ip});
const count=async(f:(i:number)=>any)=>{let k=0,c='';for(let i=0;i<60;i++){const q=await f(i);if(q.s!==200){c=q.j.code;break;}k++;}return k+' '+c;};
let c=await count(i=>ask(p2,body({phone:'phoneaaaaaaaa1'}),H('1.1.1.1')));T('one phone (a log is a quarter): 12',c==='12 limit_day',c);
c=await count(i=>ask(p2,body({phone:'phoneaaaaaaaa2'}),H('1.1.1.1')));T('second phone on the same Wi-Fi has its own: 12',/^12 /.test(c),c);
c=await count(i=>ask(p2,body({phone:'phoneaaaaaaaa3'}),H('1.1.1.1')));T('then the connection is full',c==='0 limit_ip',c);
c=await count(i=>ask(p2,body({phone:'madeup'+(1e9+i)}),H('2.2.2.2')));T('made-up phone numbers stop at the connection: 24',c==='24 limit_ip',c);
c=await count(i=>ask(p2,body(),{'x-real-ip':'3.3.3.3','x-forwarded-for':`9.9.${i}.1, 3.3.3.3`}));T('made-up addresses stop at 12 (older page, no phone number)',c==='12 limit_ip',c);
c=await count(i=>ask(p2,body(),{'x-forwarded-for':`9.9.${i}.1, 4.4.4.4`}));T('also when the host does not write its address header',c==='12 limit_ip',c);
c=await count(i=>ask(p2,body(),H(`2401:4900:1:2:${i+1}::7`)));T('one IPv6 home counts once',c==='12 limit_ip',c);
// give back
const p3=await up({ASKS_PER_PHONE:'1',DAILY_ASKS:'2'});for(const m of ['500','busy','503','credit','broken']){mode=m;let cs='';for(let i=0;i<8;i++){const q=await ask(p3,body({phone:'phonebbbbbbbb1'}),H('5.5.5.5'));cs=q.s+' '+q.j.code;if(q.j.code?.startsWith('limit'))break;if(m!=='500'&&m!=='broken')i+=3;}T('8 failed tries ('+m+') do not use up the phone\'s asks',!cs.includes('limit_ip')&&(m==='broken'||!cs.includes('limit')),cs);if(m==='credit'){const h=await (await fetch(`http://localhost:${p3}/health`)).json();T('health says the credit is out',h.credit===false,h);}}
mode='ok';r=await ask(p3,body({phone:'phonebbbbbbbb1'}),H('5.5.5.5'));T('then it works or the paid day count holds',r.s===200||r.j.code==='limit_day',r.j.code||r.j.status);
// broke off: not given back
const p4=await up({ASKS_PER_PHONE:'1'});mode='slow';for(let i=0;i<4;i++){const a=new AbortController();setTimeout(()=>a.abort(),300);await fetch(`http://localhost:${p4}/api/log`,{method:'POST',body:body({phone:'phonecccccccc1'}),headers:H('6.6.6.6'),signal:a.signal}).catch(()=>{});}await Bun.sleep(400);mode='ok';r=await ask(p4,body({phone:'phonecccccccc1'}),H('6.6.6.6'));T('asks the phone broke off are counted',r.s===429,r);
// codes
const p5=await up({ACCESS_CODE_OLD:'zzz'});T('old code opens during a change',(await ask(p5,body({key:'zzz'}))).s===200);T('new code opens',(await ask(p5,body())).s===200);T('another does not',(await ask(p5,body({key:'yyy'}))).s===401);
// page not reachable, no code
const p6=await up({PAGE_FILE:'',PAGE_REF:'0000000000000000000000000000000000000000',ACCESS_CODE:''});const h6=await fetch(`http://localhost:${p6}/health`),g6=await fetch(`http://localhost:${p6}/`);T('page not reachable: stays up, says starting',h6.status===503&&g6.status===503&&(await g6.text()).includes('is starting'));r=await ask(p6,body());T('and asks are told to wait',r.s===503&&r.j.code==='busy',r);
// with PAGE_SHA256 set, only the page that matches is served, from GitHub or from the second copy (two stand-ins for GitHub: one hands out the page, one an altered page)
{const {readFileSync:rf,writeFileSync:wf}=await import('node:fs');const {createHash}=await import('node:crypto');const pg=join(process.cwd(),'hosted/v6/index.min.html'),good=createHash('sha256').update(rf(pg)).digest('hex');
const pre=(raw:string,mir:string)=>{const f=W+'/pre-'+raw+'-'+mir+'.ts';wf(f,`const o=globalThis.fetch,t=await Bun.file(${JSON.stringify(pg)}).text();const out=k=>k==='page'?new Response(t):k==='altered'?new Response(t.replace('</body>','<b>x</b></body>')):new Response('x',{status:500});globalThis.fetch=(u,i)=>{const s=String(u);return s.startsWith('https://raw.')?Promise.resolve(out('${raw}')):s.startsWith('https://cdn.')?Promise.resolve(out('${mir}')):o(u,i);};`);return ['--preload',f];};
for(const [n,raw,mir,shaV,want] of [['GitHub, matching','page','none',good,200],['GitHub altered, no second copy','altered','none',good,503],['GitHub altered, second copy matches','altered','page',good,200],['GitHub down, second copy altered','none','altered',good,503],['GitHub down, second copy matches','none','page',good,200],['no figure set: GitHub as before','page','none','',200],['no figure set: the second copy is not used','none','page','',503]] as any){
const q=await up({PAGE_FILE:'',PAGE_REF:'1111111111111111111111111111111111111111',PAGE_PATH:'hosted/v6/index.min.html',PAGE_SHA256:shaV},'src/v5/server.ts',pre(raw,mir));const h=await fetch(`http://localhost:${q}/health`);const t=await (await fetch(`http://localhost:${q}/`)).text();T('page check: '+n,h.status===want&&!t.includes('<b>x</b>'),{health:h.status,want});}}
// pictures of headers
const g=await fetch(`http://localhost:${p}/`);console.log([...g.headers].map(x=>x.join(': ')).join('\n').slice(0,1200));const f=await fetch(`http://localhost:${p}/fonts/caveat.woff2`);T('font served',f.status===200&&(await f.arrayBuffer()).byteLength===74572);T('no other file',(await fetch(`http://localhost:${p}/fonts/..%2findex.html`)).status===404);
for(const k of kids)k.kill();mock.stop(true);
const {readFileSync,readdirSync}=await import('node:fs');const logs=readdirSync(W).filter(x=>/^srv-46/.test(x)).map(x=>readFileSync(W+'/'+x,'utf8')).join('');T('no words of a broken reply in the log',!/Karela/.test(logs)&&/unparsed reply MAX_TOKENS \d+ letters/.test(logs));T('credit line in the log',/GOOGLE CREDIT HAS RUN OUT/.test(logs));
console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0);
