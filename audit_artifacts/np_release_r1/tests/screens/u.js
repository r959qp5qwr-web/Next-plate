// UX reviewer helpers: live page (GET only), every /api call answered on this machine. No AI call can leave: CAP=0 and routes below.
process.env.CAP='0';
const L=require('../../live.js'),fs=require('fs'),D=__dirname,SH=D+'/shots';fs.mkdirSync(SH,{recursive:true});
const A=Object.values(JSON.parse(fs.readFileSync(D+'/../../raw/A.json'))),C=Object.values(JSON.parse(fs.readFileSync(D+'/../../raw/C.json')));
const js=x=>({status:200,contentType:'application/json',body:JSON.stringify(x)}),code=(s,c)=>({status:s,contentType:'application/json',body:JSON.stringify({code:c})});
const strip=j=>{const {raw,prompt,ms,...p}=JSON.parse(JSON.stringify(j));return p;};
// a real saved plate for (client,day) by meal
const realMeals=(id,day)=>b=>{const x=A.find(a=>a.id===id&&a.day===day&&a.meal===b.ctx.meal);return x?js(strip(x.reply)):null;};
const realTune=(id,day)=>b=>{const x=A.find(a=>a.id===id&&a.day===day&&a.tune&&a.meal===b.slot);return x?js(strip(x.tune)):js({status:'fail'});};
const rescueR=C.find(x=>x.id==='R01').reply,logR=C.find(x=>x.id==='G01').reply;
async function phone(br,prof,o={}){ // o:vp,at,meals(b),tune(b),rescue(b),log(b),zoom
  const W=await L.client(br,'ux',prof,Object.assign({live:false},o));
  W.sent=[];
  await W.pg.route('**/api/**',async r=>{let b={};try{b=JSON.parse(r.request().postData());}catch(e){}const k=new URL(r.request().url()).pathname.slice(5);W.sent.push({k,b});if(o.delay)await new Promise(z=>setTimeout(z,o.delay));
    const f=o[k];if(f===null)return;let x=f?f(b):null;if(!x){if(k==='meals')return r.fallback();x=k==='rescue'?js(strip(rescueR)):k==='log'?js(strip(logR)):js({status:'fail'});}
    if(x==='abort')return r.abort('connectionreset');if(x==='hang')return;return r.fulfill(x);});
  W.errs=[];W.pg.on('pageerror',e=>W.errs.push(String(e).slice(0,200)));
  W.snap=async n=>{await W.pg.screenshot({path:SH+'/'+n+'.png'});return n;};
  W.snapAll=async n=>{const s=await W.pg.evaluate(()=>{const q=document.querySelector('#sheet:not([hidden]) .sheet-card')||document.querySelector('#scroll');return q.scrollHeight;});const v=W.pg.viewportSize();await W.pg.setViewportSize({width:v.width,height:Math.min(6000,s+240)});await W.pg.waitForTimeout(150);await W.pg.screenshot({path:SH+'/'+n+'.png'});await W.pg.setViewportSize(v);await W.pg.waitForTimeout(80);return n;};
  return W;}
// Text-only zoom as Android WebView does it (setTextZoom: every font size and px line height times f, boxes in px unchanged).
const zoomFn=f=>{const R=(s)=>s.replace(/(font(?:-size)?\s*:\s*)([^;}]+)/g,(m,p,v)=>p+v.replace(/([\d.]+)(px|vw)/g,(q,n,u)=>(+n*f).toFixed(2)+u)).replace(/(line-height\s*:\s*)([\d.]+)px/g,(m,p,n)=>p+(+n*f).toFixed(2)+'px').replace(/(--(?:cap)\s*:\s*)([^;}]+)/g,(m,p,v)=>p+v.replace(/([\d.]+)px/g,(q,n)=>(+n*f).toFixed(2)+'px'));
  document.querySelectorAll('style').forEach(s=>{if(!s.dataset.z){s.dataset.z=1;s.textContent=R(s.textContent);}});
  const base=16*f;document.documentElement.style.fontSize=base+'px';};
const save=(n,x)=>fs.writeFileSync(D+'/'+n+'.json',JSON.stringify(x,null,1));
module.exports={L,A,C,js,code,strip,phone,zoomFn,save,realMeals,realTune,D,SH,at:L.at};
