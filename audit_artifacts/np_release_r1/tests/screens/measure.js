// runs in the page: geometry facts for what is on screen now
module.exports=()=>{
  const vis=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0)return false;}return true;};
  const sheet=document.querySelector('#sheet:not([hidden])'),sc=document.querySelector('#scroll'),root=sheet||document.querySelector('#app');
  const VW=innerWidth,out={vw:VW,vh:innerHeight,scrollH:sc.clientHeight,sheet:!!sheet};
  const card=sheet&&sheet.querySelector('.sheet-card');
  out.sideways=[[sc,'#scroll'],[document.documentElement,'page'],card&&[card,'.sheet-card']].filter(Boolean).filter(([e])=>e.scrollWidth>e.clientWidth+1).map(([e,n])=>n+' '+e.scrollWidth+'>'+e.clientWidth);
  const name=e=>e.id?'#'+e.id:(e.closest('[id]')?'#'+e.closest('[id]').id+' ':'')+'.'+(e.className&&e.className.baseVal===undefined?String(e.className).trim().split(/\s+/)[0]:'svg')+'<'+e.tagName.toLowerCase()+'>';
  // text rects
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),T=[];
  while(tw.nextNode()){const n=tw.currentNode;if(!n.nodeValue.trim())continue;const e=n.parentElement;if(e.closest('svg,#said,.said,style,script'))continue;if(!vis(e))continue;if(sheet&&!sheet.contains(e))continue;const r=document.createRange();r.selectNodeContents(n);const rs=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1);if(!rs.length)continue;T.push({e,t:n.nodeValue.trim().slice(0,50),rs,fs:parseFloat(getComputedStyle(e).fontSize)});}
  const fixed=e=>{for(let n=e;n&&n.nodeType===1;n=n.parentElement){const p=getComputedStyle(n).position;if(p==='fixed'||p==='sticky')return n;}return null;};
  const inScroll=e=>!!e.closest('#scroll');
  // cut: a text rect out of the screen sideways, or beyond a box that hides its overflow
  out.cut=[];T.forEach(x=>{for(const q of x.rs){if(q.left<-1||q.right>VW+1){let h=null;for(let n=x.e;n;n=n.parentElement){const c=getComputedStyle(n);if(/auto|scroll/.test(c.overflowX)&&n!==sc&&n.scrollWidth>n.clientWidth+1){h=n;break;}}out.cut.push((h?'[inside a sideways-scrolling row '+name(h)+'] ':'')+name(x.e)+' "'+x.t+'" '+Math.round(q.left)+'..'+Math.round(q.right));break;}
      let bad=null;for(let n=x.e;n&&n!==root;n=n.parentElement){const c=getComputedStyle(n);if(/hidden|clip/.test(c.overflowX+c.overflowY)&&n!==sc&&!n.contains(sc)){const b=n.getBoundingClientRect();if(q.left<b.left-2||q.right>b.right+2||q.top<b.top-3||q.bottom>b.bottom+3){bad=n;break;}}}
      if(bad){out.cut.push('clipped by '+name(bad)+': '+name(x.e)+' "'+x.t+'"');break;}}});
  // text past its own button/tile edge
  out.spill=[];T.forEach(x=>{const b=x.e.closest('button,.tcard,.tile2,.hchip,.pillsel,label');if(!b)return;const bb=b.getBoundingClientRect();for(const q of x.rs){if(q.left<bb.left-1||q.right>bb.right+1||q.top<bb.top-4||q.bottom>bb.bottom+4){out.spill.push(name(b)+' "'+x.t+'" by '+Math.round(Math.max(bb.left-q.left,q.right-bb.right,bb.top-q.top,q.bottom-bb.bottom)));break;}}});
  // overlaps of two pieces of text in the same layer
  out.overlap=[];const F=T.map(x=>({x,f:fixed(x.e),i:inScroll(x.e)}));for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if(a.f!==b.f||a.i!==b.i||a.x.e===b.x.e)continue;for(const p of a.x.rs){let hit=false;for(const q of b.x.rs){const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>3&&h>Math.min(p.height,q.height)*.35){out.overlap.push(name(a.x.e)+' "'+a.x.t.slice(0,24)+'" x '+name(b.x.e)+' "'+b.x.t.slice(0,24)+'" '+Math.round(w)+'x'+Math.round(h));hit=true;break;}}if(hit)break;}}
  // tap targets
  const ctl=[...root.querySelectorAll('button,input,textarea,a[href],[role=button],[role=radio],[role=checkbox]')].filter(vis).filter(e=>!sheet||sheet.contains(e));
  out.controls=ctl.length;out.small=ctl.map(e=>{const r=e.getBoundingClientRect();return [name(e),+r.width.toFixed(1),+r.height.toFixed(1)];}).filter(x=>x[1]<43.9||x[2]<43.9);
  // gaps between neighbours < 8 px
  out.tight=0;const R=ctl.map(e=>e.getBoundingClientRect());for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const dx=Math.max(R[i].left,R[j].left)-Math.min(R[i].right,R[j].right),dy=Math.max(R[i].top,R[j].top)-Math.min(R[i].bottom,R[j].bottom);if(dx<4&&dy<4&&dx+dy>-200&&!(dx<0&&dy<0))out.tight++;}
  // type sizes
  const fs={};T.forEach(x=>{fs[x.fs]=(fs[x.fs]||0)+1;});out.fs=fs;out.under16=T.filter(x=>x.fs<15.99).map(x=>x.fs+' '+name(x.e)+' "'+x.t.slice(0,30)+'"');out.texts=T.length;
  // names
  out.noName=ctl.filter(e=>{const l=e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||(e.labels&&e.labels.length&&e.labels[0].innerText)||e.innerText||e.title;return !String(l||'').trim();}).map(name);
  return out;};
