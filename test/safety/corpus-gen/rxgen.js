// tiny random string generator for a regex source (subset): alternation, groups, classes, quantifiers, escapes; lookarounds and \b dropped
let seed=12345; const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}; const pick=a=>a[Math.floor(rnd()*a.length)];
function parse(src){let i=0;
 function alt(){const bs=[seq()];while(src[i]==='|'){i++;bs.push(seq());}return {t:'alt',bs};}
 function seq(){const it=[];while(i<src.length&&src[i]!=='|'&&src[i]!==')'){let a=atom();if(a===null)continue;a=quant(a);it.push(a);}return {t:'seq',it};}
 function quant(a){const c=src[i];let min=1,max=1;if(c==='?'){min=0;max=1;i++;}else if(c==='*'){min=0;max=3;i++;}else if(c==='+'){min=1;max=3;i++;}else if(c==='{'){const m=/^\{(\d+)(,(\d*))?\}/.exec(src.slice(i));if(m){min=+m[1];max=m[2]?(m[3]?+m[3]:min+3):min;i+=m[0].length;}else return a;}else return a;if(src[i]==='?')i++;return {t:'q',a,min,max};}
 function cls(){i++;let neg=false;if(src[i]==='^'){neg=true;i++;}const ch=[];while(src[i]!==']'){let c=src[i];if(c==='\\'){i++;const e=src[i];if(e==='s')ch.push(' ');else if(e==='w')ch.push(...'abcdefghijklmnopqrstuvwxyz');else if(e==='d')ch.push(...'0123456789');else ch.push(e);i++;continue;}
   if(src[i+1]==='-'&&src[i+2]!==']'&&src[i+2]!==undefined){const a=c.charCodeAt(0),b=src[i+2].charCodeAt(0);for(let k=a;k<=b&&k-a<200;k++)ch.push(String.fromCharCode(k));i+=3;continue;}ch.push(c);i++;}i++;
   if(neg)return {t:'lit',v:'x'};return {t:'set',ch};}
 function atom(){const c=src[i];
  if(c==='('){i++;let look=false;if(src[i]==='?'){if(src[i+1]===':'){i+=2;}else if(src[i+1]==='='||src[i+1]==='!'){look=true;i+=2;}else if(src[i+1]==='<'){look=true;i+=3;}}const g=alt();i++;return look?null:g;}
  if(c==='['){return cls();}
  if(c==='\\'){i++;const e=src[i];i++;if(e==='b'||e==='B')return null;if(e==='s')return {t:'set',ch:[' ']};if(e==='w')return {t:'set',ch:[...'abcdefghijklmnopqrstuvwxyz']};if(e==='d')return {t:'set',ch:[...'0123456789']};if(e==='u'){const h=src.slice(i,i+4);i+=4;return {t:'lit',v:String.fromCharCode(parseInt(h,16))};}return {t:'lit',v:e};}
  if(c==='^'||c==='$'){i++;return null;}
  if(c==='.'){i++;return {t:'set',ch:[...'abc ']};}
  i++;return {t:'lit',v:c};}
 const r=alt();return r;}
function gen(n,wq){if(n.t==='alt')return gen(pick(n.bs),wq);if(n.t==='seq')return n.it.map(x=>gen(x,wq)).join('');if(n.t==='lit')return n.v;if(n.t==='set')return pick(n.ch);
 if(n.t==='q'){const k=n.min+Math.floor(rnd()*(Math.min(n.max,n.min+ (wq?1:3))-n.min+1));let s='';for(let j=0;j<k;j++)s+=gen(n.a,wq);return s;}}
function topAlts(src){const n=parse(src);return n;}
module.exports={parse,gen,setSeed:s=>{seed=s;}};
