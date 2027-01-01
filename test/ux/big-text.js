// Helpers for wave1-screens.js, run in the page. zoom: text-only zoom as Android's in-app browser does it (font sizes and px line heights grow, boxes in px do not).
// cut: words outside the screen or outside a box that hides what does not fit. ink, next: contrast of the words made darker (release audit, F86).
exports.zoom=f=>{const R=s=>s.replace(/(font(?:-size)?\s*:\s*)([^;}]+)/g,(m,p,v)=>p+v.replace(/([\d.]+)(px|vw)/g,(q,n,u)=>(+n*f).toFixed(2)+u)).replace(/(line-height\s*:\s*)([\d.]+)px/g,(m,p,n)=>p+(+n*f).toFixed(2)+'px');
  document.querySelectorAll('style').forEach(s=>{if(!s.dataset.z&&s.textContent.length<4e5&&!/@font-face/.test(s.textContent.slice(0,200))){s.dataset.z=1;s.textContent=R(s.textContent);}});document.documentElement.style.fontSize=16*f+'px';};
exports.cut=()=>{const sheet=document.querySelector('#policy')||document.querySelector('#sheet:not([hidden])'),root=sheet||document.querySelector('#app'),sc=document.querySelector('#scroll'),out=[],W=innerWidth;
  const vis=e=>{for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;}return true;};
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(tw.nextNode()){const n=tw.currentNode,e=n.parentElement;if(!n.nodeValue.trim()||e.closest('svg,#said,.said,style,script,#toast')||!vis(e))continue;
    const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects()){if(q.width<2||q.height<2)continue;let why='';
      let row=null;for(let p=e;p;p=p.parentElement)if(p!==sc&&/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1){row=p;break;}
      if(!row&&(q.left<-1||q.right>W+1))why='off the screen '+Math.round(q.left)+'..'+Math.round(q.right);
      if(!why)for(let p=e;p&&p!==root;p=p.parentElement){const c=getComputedStyle(p);if(p===sc||p.contains(sc)||!/hidden|clip/.test(c.overflowX+c.overflowY))continue;const b=p.getBoundingClientRect();if(q.left<b.left-2||q.right>b.right+2||q.top<b.top-3||q.bottom>b.bottom+3){why='cut by .'+String(p.className).split(' ')[0];break;}}
      if(why){out.push((e.id||e.className||e.tagName)+' "'+n.nodeValue.trim().slice(0,40)+'" '+why);break;}}}
  return out;};
const L='const c=s=>{const a=(s.match(/[\\d.]+/g)||[0,0,0]).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*a[0]+.7152*a[1]+.0722*a[2];},r=(a,b)=>{const x=c(a),y=c(b);return +((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2);};';
// the rim's darkest paper under the names is #DFD5C3; the page's paper is #F2ECE1
exports.ink=new Function(L+"return [...document.querySelectorAll('#plate-card .th-meal')].map(e=>[e.textContent,r(getComputedStyle(e).fill,'rgb(223,213,195)')]).concat([...document.querySelectorAll('.st-txt,.st-mid')].map(e=>[e.textContent.slice(0,10),r(getComputedStyle(e).fill,'rgb(242,236,225)')]));");
exports.next=new Function(L+"const e=document.querySelector('#setup-next');return +getComputedStyle(e).opacity<1?0:r(getComputedStyle(e).color,'rgb(242,236,225)');");
