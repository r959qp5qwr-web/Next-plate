/* ===== Next Plate v6, Phase 1: Today is driven by the food file. Drawing helpers (plate, vines, curve) come from src/v5/app.js via build6.js ===== */

/* ---------- state ---------- */
var now=new Date(),hr=now.getHours()+now.getMinutes()/60;
var CLOCK=hr<4?"dinner":hr<11?"breakfast":hr<15.5?"lunch":hr<18.5?"snack":"dinner";   /* before 4 am it is still the evening's dinner (the day starts at 4 am, engine dayOf) */
var MEALS=[["breakfast","Breakfast","sunrise"],["lunch","Lunch","sun"],["snack","Snack","cup"],["dinner","Dinner","moon"]];
var MODEICON={active:"walk",desk:"desk",rest:"moon"},MOODICON={best:"spark",quick:"bolt",protein:"dumbbell",comfort:"flame",light:"leaf"},GOALICON={lose:"down",hold:"scale",build:"dumbbell"};
var DAY=dayOf(now.getTime());
var P={goal:null,focus:"none",meds:"",diet:null,health:null,conds:[],region:null,leave:[],sex:"",age:0,cm:0,kg:0,act:"",done:false};
var C={meal:CLOCK,mode:"desk",mood:"best",cuisine:"home",prep:"home",oil:"min",ratio:null};
var APP={};                                   /* appetite the person set by hand today, per meal; otherwise it is suggested from the day */
var CONDS=["kidney","preg","diabetes","bp"];
function healthOf(c){for(var i=0;i<CONDS.length;i++)if(c.indexOf(CONDS[i])>=0)return CONDS[i];return null;}
/* What the phone keeps from its own store (fix-r18; safety audit of 21a04a3, B1 as a class): a body figure the set-up cannot hold (an older build, an
   edited store) reads as not given, so the engine never refuses a request for it; an appetite is kept only when the slider can hold it (1 to 10). */
function bodyStored(v,k){return bodyIn(Math.round(+v)||0,k)||0;}
function appKept(av){var o={};av=av&&typeof av==="object"?av:{};Object.keys(av).forEach(function(m){if(lab("meal",m)&&intakeNum(av[m],[],1,10).v!=null)o[m]=av[m];});return o;}
var EV=[],STORE={day:DAY,res:{},shown:{}},KEYCODE="",REMOVED=false,REMADE={},REMADEWHY={},EVPEND=[],HELD={};   /* EVPEND: event changes this page could not store (round 12); HELD: Your day choices a tap could not store (round 15) */
var P0=JSON.stringify(P),C0=JSON.stringify(C);   /* the answers and choices before anything is read: adopt() starts from these */
/* One store, two tabs (owner, 24 Nov: "Done saves that screen (Recommended)"; safety audit of a109dd1, B1). np6 carries a stamp s:{e,r}. The epoch e changes only when
   "Remove my data" runs; the revision r goes up with every write. STAMP is the stamp this page last read or wrote. Every write is a commit(): the store is read again;
   when the epoch differs nothing is written and the page reloads; when the revision differs the store is taken in first (adopt), and only then is the one change applied
   and written. Done in My food writes every My food answer from what the sheet shows, whole; any other write passes the stored answers through and changes only its own
   field. The same check runs before a request is built (refresh, tune, the log), when an answer comes back, on pageshow, focus and visibilitychange, and on a storage event,
   which only makes it sooner. While My food (or the first-run set-up) is open, the answers it shows are left as they are. */
var STAMP,STOREGONE=false,READFAIL=false,MIGRATED=false,SEEN=null,SAVEFAIL="Not saved. This phone could not store that change.";   /* STAMP is set by load(), which runs below: no initial value here */
function stampOf(raw){return !raw?{e:"",r:0}:raw.s&&typeof raw.s.e==="string"&&typeof raw.s.r==="number"?{e:raw.s.e,r:raw.s.r}:{e:"0",r:0};}   /* a store from before the stamp reads as one fixed epoch */
/* the store as read now (fix-r21 round 17; safety audit of d4a9230, M1): {raw,s}, raw null when there is no np6 (never written on this phone, or removed). null when
   the read failed: getItem threw, or getItem gave nothing for a key the store lists. A failed read is never "no store": commit() then writes nothing (a store that
   cannot be read is not written over with this page's answers or with defaults). np6 that is text that does not parse, or parses to something that is not an
   object, is NO store (round 18; owner, 1 Dec, "Treat as no store, set up again (Recommended)"): set-up runs and its first save replaces it, as before round 17
   (a page that read answers from it before takes the "answers gone" path in storeTake(): it reloads, on set-up). */
function storeRead(){var x;try{x=localStorage.getItem("np6");if(x===null){for(var i=0;i<(localStorage.length||0);i++)if(localStorage.key(i)==="np6")return null;return {raw:null,s:stampOf(null)};}}catch(e){return null;}
  var raw=null;try{raw=JSON.parse(x);}catch(e){raw=null;}if(!raw||typeof raw!=="object"||Array.isArray(raw))return {raw:null,s:stampOf(null)};return {raw:raw,s:stampOf(raw)};}
/* plates kept from before the declared grain field (Critic round 12) or the declared contents (D1) were checked under the old rules: drop them, so today's plates are made again */
function pruneStale(){Object.keys(STORE.res).forEach(function(k){var r=STORE.res[k];if(r&&Array.isArray(r.meals)&&(r.rules!==rules()||r.meals.some(function(m){return !m||!m.grain||!Array.isArray(m.contains);}))){delete STORE.res[k];
    var why=typeof r.rules==="string"&&r.rules!==rules()?"answers":"app";Object.keys(STORE.shown).forEach(function(s){if(STORE.shown[s]===k){delete STORE.shown[s];REMADE[s]=1;REMADEWHY[s]=why;}});}});}   /* the note names the cause (Critic round 38, finding 6) */
/* the one reader of the store, at load and whenever another tab wrote: keepP leaves the answers My food (or the set-up) shows as they are */
function adopt(raw,keepP){raw=raw&&typeof raw==="object"?raw:{};var ui=typeof UI==="object"&&!!UI,r0=rules(),k0=STORE.shown?STORE.shown[C.meal]:null,mine=STORE;
  if(!keepP){var rp=raw.p&&typeof raw.p==="object"?raw.p:{},d=JSON.parse(P0);Object.keys(P).forEach(function(k){delete P[k];});Object.keys(d).forEach(function(k){P[k]=d[k];});
    ["goal","focus","meds","diet","health","region","sex","act"].forEach(function(k){if(lab(k,rp[k]))P[k]=rp[k];});
    if(Array.isArray(rp.leave))P.leave=rp.leave.filter(function(k){return !!lab("leave",k);});
    ["age","cm","kg"].forEach(function(k){P[k]=bodyStored(rp[k],k);});
    /* health is tick-all-that-apply (owner decision, 14 Nov): conds holds the ticks; health is derived, a kidney condition or pregnancy first */
    P.conds=Array.isArray(rp.conds)?rp.conds.filter(function(c){return CONDS.indexOf(c)>=0;}):(P.health&&P.health!=="none"?[P.health]:[]);if(P.conds.length)P.health=healthOf(P.conds);
    P.done=!!rp.done&&!!P.diet&&!!P.health&&!!P.goal&&!!P.region;}
  var rc=raw.c||{},c0=JSON.parse(C0);["mode","mood","cuisine","prep","oil"].forEach(function(k){C[k]=c0[k];var v=optNow(k,rc[k]);if(lab(k,v))C[k]=v;});   /* a choice kept from before the owner's 14 Nov decisions is read as today's */
  C.ratio=ratioOK(rc.ratio);   /* a saved share out of the engine's bounds (an older build could save one) is dropped at load (B2) */   /* the chosen share is kept on the phone (R2-B5 076-3) */
  EV=Array.isArray(raw.ev)?raw.ev.filter(function(e){return e&&typeof e.t==="number"&&EVTYPES.indexOf(e.type)>=0;}):[];
  if(EVPEND.length)evReplay();   /* the event changes this page could not store are kept over the stored events (round 12) */
  APP=raw.app&&raw.app.day===DAY?appKept(raw.app.v):{};
  heldOver(raw,keepP);   /* the Your day choices this page could not store stay over the stored ones (round 15) */
  STORE=raw.store&&raw.store.day===DAY&&raw.store.res&&typeof raw.store.res==="object"?raw.store:{day:DAY,res:{},shown:{}};if(!STORE.shown||typeof STORE.shown!=="object")STORE.shown={};
  if(typeof raw.k==="string")KEYCODE=raw.k;
  /* this page's answer to a one ask under the hold is never stored ("One ask only"): it stays with this page */
  if(mine&&mine!==STORE)Object.keys(mine.res||{}).forEach(function(k){var r=mine.res[k];if(!r||!r.once||STORE.res[k])return;STORE.res[k]=r;Object.keys(mine.shown||{}).forEach(function(m){if(mine.shown[m]===k&&!STORE.shown[m])STORE.shown[m]=k;});});
  if(!keepP)pruneStale();
  if(ui){if(rules()!==r0){if(!(UI.rres&&UI.rres.status==="refer"))UI.rres=null;UI.rmoves={};}if(STORE.shown[C.meal]!==k0){UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;}}}
(function load(){try{
  var cur=storeRead(),raw=cur?cur.raw:null,old=null;STAMP=stampOf(raw);STAMP.p=!!(raw&&raw.p);SEEN=raw;
  if(!cur)return;   /* the read failed: the page reads nothing (set-up shows), migrates nothing and, by commit(), writes nothing until a read works (round 17) */
  if(!raw){old=JSON.parse(localStorage.getItem("np5")||"null");if(old){raw={p:old.p,c:old.c,k:old.k};MIGRATED=true;}}
  if(!raw)return;adopt(raw,false);
}catch(e){if(!STAMP)STAMP={e:"",r:0,p:false};}})();
/* Event changes this page could not store (round 12; safety audit of 66704b7, B1; owner, 30 Nov: "Use it for now (Recommended)" for a log the phone could not store). EVPEND holds them in
   order: {e} an event added, {gone} the events a clear (clearSlot) took away, by their stored form. Every take-in of the store (adopt) applies them again over the stored
   events: an add not in the store is appended once, a clear takes the same events away again, and events another tab stored after them are kept. The next write that
   succeeds, of any kind, writes them with the rest and empties the list. A reload drops them; a removal in another tab reloads this page, which writes nothing back.
   Same meal in two tabs: the event appended last is the one the food file reads (buildFile), so this page's change wins, except that a "Skipped it" stored by another tab
   and never cleared here stays last for its meal: the snack stays offered and the skipped-meal warning stays (lowGuard, S6). The not-saved line shows while the list holds
   a change made by a tap (not a plate the page shows by itself). UI.unsaved is not set for events: keepNow() reads it, and it would hold My food's answers. */
function evKey(e){return JSON.stringify(e);}
function evReplay(){var slots={};EVPEND.forEach(function(op){
    if(op.gone){EV=EV.filter(function(e){return op.gone.indexOf(evKey(e))<0;});return;}
    var k=evKey(op.e);if(!EV.some(function(e){return evKey(e)===k;}))EV.push(op.e);if(isMealEv(op.e))slots[dayOf(op.e.t)+"|"+op.e.meal]=1;});
  Object.keys(slots).forEach(function(sl){for(var j=EV.length-1;j>=0;j--){var e=EV[j];if(e.type==="skipped"&&dayOf(e.t)+"|"+e.meal===sl){if(!EVPEND.some(function(op){return op.e&&evKey(op.e)===evKey(e);}))EV.push(EV.splice(j,1)[0]);return;}}});}
function evUnsaved(){return EVPEND.some(function(op){return !op.bg;});}
/* Your day choices a tap's write could not store (fix-r21 round 15; safety audit of fd0c9f9, M1; owner, 30 Nov, "Hold the tapped choice (Recommended)"): the goal and
   focus (a Your day tap writes them, o.pick), the settings and the Builder share (C) and the appetite (APP, today's only). They are held as answers in use are: each choice
   the tap's write carried that differs from the store as read at that write is kept in HELD, and every take-in of the store (adopt: another tab's write, My food closed
   with nothing changed, a tab switch, a plan) puts it back over the stored value, so the screen keeps the tapped choice and the not-saved line stays (lostNow reads the
   page against np6). keepNow() does not read HELD: a take-in still reads every other stored answer (another tab's Kidney, pregnancy or Leave out tick). A write the
   page makes by itself (o.bg, o.self: the plates stored, a "shown" event, the swaps reply, the hold's plate drop) never writes a held choice: it writes what np6 holds
   for it now (heldKeep, round 16; safety audit of 5357f24, M1), so another tab's later choice stays stored. Only a tap's own write that lands stores a held choice and
   drops it: the settings, the share and the appetite go with every tap's write (dayOut), the goal and focus only with a Your day tap or a My food save. A take-in
   whose store holds the held value drops it too. A reload drops them all. */
/* the stored value of a held field as adopt() reads it (a choice kept from before the 14 Nov options, a share out of bounds, an appetite the slider cannot hold) */
function heldStored(raw,f){var k=f.slice(2),t=f.charAt(0);
  if(t==="p"){var rp=raw.p&&typeof raw.p==="object"?raw.p:{};return lab(k,rp[k])?rp[k]:JSON.parse(P0)[k];}
  if(t==="c"){var rc=raw.c||{};if(k==="ratio")return ratioOK(rc.ratio);var v=optNow(k,rc[k]);return lab(k,v)?v:JSON.parse(C0)[k];}
  return (raw.app&&raw.app.day===DAY?appKept(raw.app.v):{})[k];}
function heldTake(cur,o){var raw=cur?cur.raw:SEEN;if(!raw)return;   /* a failed read: the store as this page last read or wrote it (round 17) */
  var ra=raw.app&&raw.app.day===DAY?appKept(raw.app.v):{};
  (o.pick||[]).forEach(function(k){if(canon(P[k])!==canon(heldStored(raw,"p."+k)))HELD["p."+k]={v:P[k]};});
  ["mode","mood","cuisine","prep","oil","ratio"].forEach(function(k){if(canon(C[k])!==canon(heldStored(raw,"c."+k)))HELD["c."+k]={v:JSON.parse(JSON.stringify(C[k]===undefined?null:C[k]))};});
  Object.keys(APP).concat(Object.keys(ra)).forEach(function(m){if(canon(APP[m])!==canon(ra[m]))HELD["a."+m]={v:APP[m],day:DAY};});}
function heldOver(raw,keepP){
  Object.keys(HELD).forEach(function(f){var h=HELD[f],k=f.slice(2),t=f.charAt(0);
    if(t==="a"&&h.day!==DAY){delete HELD[f];return;}   /* a held appetite is for its day: the day's change at 4 am drops it */
    if(canon(heldStored(raw,f))===canon(h.v)){delete HELD[f];return;}   /* the store taken in holds the tapped choice */
    if(t==="p"){if(!keepP)P[k]=h.v;}else if(t==="c")C[k]=JSON.parse(JSON.stringify(h.v));else if(h.v==null)delete APP[k];else APP[k]=h.v;});}
/* a write the page makes by itself (fix-r21 round 16; safety audit of 5357f24, M1; owner, 30 Nov, "Hold the tapped choice (Recommended)"): the plates stored, the
   "shown" event, the swaps reply, the hold's plate drop. It never writes a held choice: for each held field it writes what np6 holds for that field now (raw: the
   store this same commit read, as adopt() reads it), as it already passes the stored goal and focus through. So another tab's later choice stays stored, and this
   page keeps its tapped choice on screen with the line until a tap's own write that carries it lands. d: the dayOut() copy this write carries; own: the My food
   answers it writes are a copy of this page's (the store could not be read), so a held goal or focus in it is set to the stored one too */
function heldKeep(d,raw,own){raw=raw&&typeof raw==="object"?raw:{};d.c=Object.assign({},d.c);d.app={day:d.app.day,v:Object.assign({},d.app.v)};
  Object.keys(HELD).forEach(function(f){var k=f.slice(2),t=f.charAt(0),v=heldStored(raw,f);
    if(t==="c")d.c[k]=v===undefined?null:JSON.parse(JSON.stringify(v));else if(t==="a"){if(v==null)delete d.app.v[k];else d.app.v[k]=v;}
    else if(own)own[k]=v;});   /* otherwise the stored answers pass through already */
  return d;}
/* a write that landed: the held choices it carried are stored. pick: the My food answers it wrote over the stored ones (null: it wrote this page's answers whole) */
function heldWritten(pick){Object.keys(HELD).forEach(function(f){if(f.charAt(0)!=="p"||!pick||pick.indexOf(f.slice(2))>=0)delete HELD[f];});}
function keepNow(){return typeof UI==="object"&&!!UI&&(UI.sheet==="food"||!!UI.unsaved)||!P.done;}   /* My food or the set-up is open, or answers the phone could not store (a My food change or a finished set-up) are in use: those answers stay */
function storeLost(){STOREGONE=true;try{sessionStorage.removeItem(DRAFTKEY);}catch(e){}try{location.reload();}catch(e){}}   /* the client's data was removed in another tab: nothing is written back; this page reloads */
/* the store as read now against STAMP: false when it is gone (another epoch, or the answers this page read were removed), "moved" when another tab wrote and it was taken in */
function storeTake(cur,keepP,force){if(cur.s.e!==STAMP.e||STAMP.p&&!(cur.raw&&cur.raw.p)){storeLost();return false;}
  if(cur.s.r===STAMP.r&&!force)return true;adopt(cur.raw,keepP);SEEN=cur.raw;STAMP={e:cur.s.e,r:cur.s.r,p:!!(cur.raw&&cur.raw.p)};return "moved";}
/* a tab that read a store this page life (SEEN) and now cannot read it (fix-r21 round 18; safety audit of 516f339, M1): READFAIL. It sends nothing (api(): no plates,
   swaps, Rescue or log request; a reply that comes back is not shown), says so in a card and draws no plate from its own memory: another tab may have stored a
   Kidney or Pregnancy tick or a left-out food it cannot see. A tap is still held as before (commit() writes nothing). A page that never read a store (SEEN null: a
   first run, or a read that failed at load) keeps "Use it for now" (owner, 29 Nov). The next read that works clears it and takes the store in. */
function storeCheck(){if(STOREGONE)return false;var cur=storeRead();READFAIL=!cur&&!!SEEN;return cur?storeTake(cur,keepNow()):true;}
/* the day's store as written: the answers to a one ask under the hold stay in this page only, so a reload or another tab shows the hold card alone ("One ask only") */
function storeOut(){var o={day:STORE.day,res:{},shown:{}};if(STORE.urg===true||STORE.urg==="ask")o.urg=STORE.urg;Object.keys(STORE.res).forEach(function(k){if(STORE.res[k]&&!STORE.res[k].once)o.res[k]=STORE.res[k];});
  Object.keys(STORE.shown).forEach(function(m){var k=STORE.shown[m];o.shown[m]=k&&!o.res[k]?null:k;});return o;}
/* one write: read the store, take in another tab's write, apply this change (fn), write. o.whole writes My food's answers as this page holds them (Done, a close with
   changes, the end of set-up); o.pick names the answers a Your day tap changes (goal, focus); any other write passes the stored answers through */
function commit(fn,o){o=o||{};if(STOREGONE)return false;var ui=typeof UI==="object"&&!!UI,fresh=ui&&!!STAMP&&UI.drawnR===STAMP.r,cur=storeRead(),tk=cur?storeTake(cur,!!o.whole||keepNow()):true;if(tk===false)return false;
  if(fn)fn();
  /* the read failed (round 17; safety audit of d4a9230, M1): nothing is written, neither this page's whole answers nor a default for a held field; a tap is held
     and shows the not-saved line, as a write that fails does. A store that is gone (another epoch) took the reload path in storeTake(); no store at all writes. */
  try{if(!cur)throw new Error("np6 could not be read");var cut=Date.now()-90*864e5;EV=EV.filter(function(e){return e.t>=cut;}).slice(-3000);
    var keys=Object.keys(STORE.res);if(keys.length>12)keys.sort(function(a,b){return STORE.res[a].at-STORE.res[b].at;}).slice(0,keys.length-12).forEach(function(k){delete STORE.res[k];});
    var sp=cur&&cur.raw&&cur.raw.p&&typeof cur.raw.p==="object"?cur.raw.p:null,p=o.whole?P:sp?JSON.parse(JSON.stringify(sp)):undefined;
    if(p&&p!==P&&o.pick)o.pick.forEach(function(k){p[k]=P[k];});
    if(p&&p!==P&&o.set)o.set(p);   /* a My food tick, laid over the stored answers as they are now (foodTick; release audit, F06) */
    var self=!!(o.bg||o.self),own=self&&p===P?JSON.parse(JSON.stringify(P)):null;if(own)p=own;
    var s={e:STAMP.e,r:STAMP.r+1},d=self?heldKeep(dayOut(),cur.raw,own):dayOut(),w={p:p,c:d.c,ev:d.ev,app:d.app,store:d.store,k:d.k,s:s};   /* a write the page makes by itself never writes a held choice (heldKeep) */
    localStorage.setItem("np6",JSON.stringify(w));SEEN=JSON.parse(JSON.stringify(w));
    STAMP={e:s.e,r:s.r,p:!!p};EVPEND=[];if(!self)heldWritten(p===P?null:p?o.pick||[]:[]);   /* a write the page makes by itself releases no hold (a take-in whose store holds the tapped value does: heldOver) */if(fresh&&tk!=="moved")UI.drawnR=s.r;   /* this page's own write leaves the screen it drew current (act() refuses only on another tab's write) */
    if(ui)lineSync(false);}   /* a write that lands, a background one too, takes the line and the spoken "Not saved" away once the store holds every change they named (safety audit of b54d20e, c4) */
  catch(e){if(ui&&!o.bg){heldTake(cur,o);LOST.day=1;if(o.whole)LOST.p=1;if(o.pick)o.pick.forEach(function(k){LOST["p."+k]=1;});UI.saveFail=1;setTimeout(saveNotice,0);}return false;}   /* a write the phone could not store is not reported as saved (safety audit of f6a1c0c, m4): LOST names what it carried, and saveNotice decides after the tap, from the store */
  return true;}
/* what every write carries besides the My food answers: the settings, the events, the day's plates and the code */
function dayOut(){return {c:{mode:C.mode,mood:C.mood,cuisine:C.cuisine,prep:C.prep,oil:C.oil,ratio:C.ratio},ev:EV,app:{day:DAY,v:APP},store:storeOut(),k:KEYCODE};}
/* The not-saved notice reads the store (round 14; safety audit of b54d20e, B1, m6, c4). LOST names what a tap's write that failed carried: "day", the part every write
   carries (dayOut), and the My food answers only that kind of tap writes ("p" for Done and the end of set-up, o.whole; "p.goal" and "p.focus" for a Your day tap, o.pick).
   It is read for the notice only: keepNow(), adopt and the plates never read it. lostNow() reads np6 as stored and drops each part the store now holds as this page holds
   it, so a write the page makes by itself (a plate shown, which passes the stored answers through and writes each held field as stored) clears "day" only when no held setting,
   share or appetite is left, and never a My food answer it did not write. A store that
   cannot be read, or that another tab wrote since this page read it, counts as not stored, the side that says "Not saved". */
var LOST={};
function canon(x){var srt=function(v){if(Array.isArray(v))return v.map(srt);if(v&&typeof v==="object"){var o={};Object.keys(v).sort().forEach(function(k){o[k]=srt(v[k]);});return o;}return v;};
  return JSON.stringify(srt(JSON.parse(JSON.stringify(x===undefined?null:x))));}
function lostNow(){if(!Object.keys(LOST).length)return false;var raw;try{raw=JSON.parse(localStorage.getItem("np6")||"null");}catch(e){return true;}
  if(!raw||typeof raw!=="object")return true;var s=stampOf(raw);if(!STAMP||s.e!==STAMP.e||s.r!==STAMP.r)return true;
  var rp=raw.p&&typeof raw.p==="object"?raw.p:{};
  Object.keys(LOST).forEach(function(f){var d=f==="day"?dayOut():null;
    if(d?["c","ev","app","store","k"].every(function(x){return canon(d[x])===canon(raw[x]);}):f==="p"?canon(P)===canon(raw.p):canon(P[f.slice(2)])===canon(rp[f.slice(2)]))delete LOST[f];});
  return Object.keys(LOST).length>0;}
/* a change this page holds that the store does not: answers in use (UI.unsaved), event changes (EVPEND), or a part a failed tap write carried that no write has stored since */
function heldNow(){return !!(typeof UI==="object"&&UI&&UI.unsaved)||evUnsaved()||lostNow();}   /* a store that cannot be read now is no change of its own: the card says so, and a tap made then is held in LOST (Critic round 47, c7) */
function save(){return commit(null);}   /* a write whose change this page made after its own check, in the same run */
if(MIGRATED)commit(null,{whole:true});   /* answers read from the older np5 store are written to np6 at once */
/* the code from the coach's link is kept on the phone at once, so a reload or a closed tab during set-up keeps it (Critic round 34) */
/* the code also comes after a # (nextplate.in/#k=...): that part of a link stays through a plain web forward and is never sent to the server (release audit, F59) */
try{var qk=new URLSearchParams(location.search).get("k")||new URLSearchParams(location.hash.replace(/^#/,"")).get("k");if(qk){commit(function(){KEYCODE=qk.slice(0,80);});history.replaceState(null,"",location.pathname+(P.done||!KEYCODE?"":"#k="+encodeURIComponent(KEYCODE)));}}catch(e){}   /* while the first set-up step is open the code stays in the address, so "Open in Chrome" or "Open in Safari" in the menu of WhatsApp's own browser takes it along (F70); Next takes it off (linkOff) */
function linkOff(){try{if(location.hash)history.replaceState(null,"",location.pathname);}catch(e){}}
/* after "Remove my data" the page reloads on set-up; it says once that the data went (screen review B3) */
try{if(sessionStorage.getItem("np-removed")){REMOVED=true;sessionStorage.removeItem("np-removed");}}catch(e){}
/* had after another plate was opened or passed at this meal today: a choice, not the first plate kept */
function altTaken(){return EV.some(function(e){return e.meal===C.meal&&(e.type==="chosen"||e.type==="next")&&dayOf(e.t)===DAY;});}
function logEv(type,o,meal,bg){var e={t:Date.now(),type:type,meal:meal||C.meal};if(o)for(var k in o)e[k]=o[k];
  if(/^(?:had|other|rescued|ordered|shown|chosen|next|swapped)$/.test(type)){var x=learnFields(e,{action:e.action||(type==="shown"?"shown":"typed_log"),main:e.main||(e.mains||[])[0]||(e.title?mainOf(e.title):""),plateIndex:e.plateIndex,foods:e.foods,title:e.title||e.from});for(var q in x)e[q]=x[q];}return commit(function(){EV.push(e);EVPEND.push(bg?{e:e,bg:true}:{e:e});},{bg:!!bg});}   /* bg: a write the page makes by itself (a plate shown), which raises no "Not saved" line */
var UI={open:"",view:"plate",sel:0,alc:{},swp:0,swb:0,adj:false,busy:"",err:"",step:0,fresh:true,hab:{veg:false,walk:false,lemon:false},ratio:null,preset:"mode",
  rtext:"",rres:null,rbusy:false,rerr:"",rmoves:{},sheet:"",ltext:"",lres:null,lbusy:false,lerr:""};
var FILE=null,PL=null,HOOKS=[],DRAFTKEY="np6draft";
function has(c){return P.conds.indexOf(c)>=0;}
/* the medicine answer: with diabetes an unanswered question (ticked from My food, which does not ask it) is read as "not sure", as the engine
   reads it, everywhere on the phone (fix-r15; safety audit of c666d34, m8: the skipped-meal warning and the snack rule read it as "no") */
function onMeds(){return has("diabetes")&&P.meds!=="no";}
/* the low-sugar safeguards read the stored medicine hold too (safety audit of a109dd1, O2, under the owner's "Warn them (Recommended)"): a client who typed insulin or sugar
   tablets gets the skipped-meal warning and keeps the snack offered while the hold is stored. Each reader can only add a warning or keep food offered. */
function lowGuard(){return onMeds()||typeof medsHeld==="function"&&medsHeld();}
/* the step for now after the warning (owner, 14 Nov, option survey): the same words on the card and in the spoken line */
var MEDSWARN="On insulin or sugar tablets such as glimepiride or gliclazide, a skipped meal can drop your sugar. Follow your doctor's advice. If you feel shaky, sweaty or dizzy, have something sweet now, such as a glass of juice or 3 teaspoons of sugar in water, and call your doctor.";
/* what the targets still need, in words, and where to type it (screen review B2) */
function bodyMissing(){var m=[[!P.age,"age","body-age"],[!P.cm,"height","body-cm"],[!P.kg,"weight","body-kg"],[!P.sex,"sex","sex-f"],[!P.act,"activity","act-low"]].filter(function(x){return x[0];});
  if(m.length===5&&P.goal==="hold")m.unshift([1,"goal","goal-lose"]);   /* set-up starts everyone at "Hold steady": the line that asks for the figures names the goal first and opens there (Critic round 48, F2) */
  var w=m.map(function(x){return x[1];});return {text:w.length>1?w.slice(0,-1).join(", ")+" and "+w[w.length-1]:w[0]||"details",at:m.length?m[0][2]:"body-age"};}
/* The body step takes all three of age, height and weight, or none (owner, 22 Nov, option survey "Ask for the missing figure"). One or two given is a body the
   engine refuses (body_partial) and the phone never sends: the step cannot be finished, one line says what is missing, and a phone that holds a partial body
   (the 6febc1a page and the fix-r18 page could store one) asks for the rest before it plans. All three empty stays allowed: plates without a target, at the usual sizes. */
/* what the three body fields hold now: typed text is committed to P as it is typed, not when the field is left (fix-r21, Critic r21 F1 and F4: the button and its line read one
   live answer). Returns the figures that show their own range message, which the missing-figure line leaves out (F5). Only a field on screen is read (the set-up step or My food). */
function bodyLive(){var bad=[];if(typeof document==="undefined"||typeof $!=="function")return bad;
  var host=UI.sheet==="food"?$("sheet"):!P.done?$("v-setup"):null;   /* the sheet, or the first-run set-up (the page has no other body field) */if(!host)return bad;
  ["age","cm","kg"].forEach(function(k){var i=host.querySelector("#body-"+k);if(!i||i.offsetParent===null)return;
    var r=bodyRead(k,i.value);P[k]=r.v;var m=host.querySelector("#body-"+k+"-msg");if(i.value&&!r.good&&m&&m.textContent&&/\berr\b/.test(m.className))bad.push(k);});
  return bad;}
/* a figure typed in a body field on screen that cannot be taken (an age under 18, a height out of range) holds the step on its own, also when the other two are empty (release audit, F07: age 16 alone opened plates for an adult) */
function bodyBad(){var host=typeof document==="undefined"||typeof $!=="function"?null:UI.sheet==="food"?$("sheet"):!P.done?$("v-setup"):null;if(!host)return [];
  return ["age","cm","kg"].filter(function(k){var i=host.querySelector("#body-"+k);return !!i&&i.offsetParent!==null&&!!String(i.value).trim()&&!bodyRead(k,i.value).good;});}
function bodyNeed(){var bad=bodyLive(),m=[[!P.age,"age","body-age","age"],[!P.cm,"height","body-cm","cm"],[!P.kg,"weight","body-kg","kg"]].filter(function(x){return x[0];});
  if(m.length===3){var tb=bodyBad();if(!tb.length)return null;var t0=m.filter(function(x){return x[3]===tb[0];})[0];
    return {line:tb.every(function(k){return bad.indexOf(k)>=0;})?"":"Check your "+t0[1]+", or leave all three empty.",at:t0[2],names:t0[1]};}
  if(m.length===0)return null;
  var w=m.filter(function(x){return bad.indexOf(x[3])<0;}).map(function(x){return x[1];}),all=m.map(function(x){return x[1];});
  return {line:w.length?"Add your "+(w.length>1?w[0]+" and "+w[1]:w[0])+" too, or leave all three empty.":"",at:m[0][2],names:all.length>1?all[0]+" and "+all[1]:all[0]};}
function blocked(){return P.done&&(has("kidney")||has("preg"));}
function clockText(){var h=now.getHours(),m=now.getMinutes();return ((h%12)||12)+":"+(m<10?"0":"")+m+(h<12?" am":" pm");}
function mealName(k){return lab("meal",k);}
function profileOut(){return {goal:P.goal,focus:P.focus,meds:has("diabetes")?(P.meds||"unsure"):"no",diet:P.diet,health:P.health,bp:has("bp"),region:P.region,leave:P.leave,sex:P.sex,age:P.age,cm:P.cm,kg:P.kg,act:P.act};}
function appetite(){return APP[C.meal]!=null?APP[C.meal]:suggestNow().v;}
/* what the clock asks of this meal: dinner past 9:30 pm, and only for the meal of the hour (src/v6/learn.js) */
function lateNow(meal){return lateNowAt(meal,meal===CLOCK?hr:null);}
function suggestNow(meal){meal=meal||C.meal;return suggestAppetite(FILE,meal,{late:lateNow(meal),meds:onMeds()});}
/* the summary of the 90-day log for the meal on screen: which dish is due on each plate, what rests, what the clock changes. None before the set-up is done, or for a client who is referred */
function learnNow(){if(!P.done||blocked())return null;var salt="";try{salt=localStorage.getItem("np6id")||"";}catch(e){}
  return learnFor(EV,now.getTime(),profileOut(),{meal:C.meal,hour:C.meal===CLOCK?hr:null,dayNo:dayNo(),cuisine:C.cuisine,prep:C.prep},FILE,salt);}
/* kept plates (Show my last plates, a plate kept for later) are checked against the current rules and body figures: one that fails is
   not offered (audit B9); a tap state that no longer holds is cleared */
function pruneKept(){Object.keys(STORE.res).forEach(function(k){var r=STORE.res[k];if(!r)return;
    if(r.rules!==rules()){delete STORE.res[k];Object.keys(STORE.shown).forEach(function(s){if(STORE.shown[s]===k)STORE.shown[s]=null;});return;}   /* made under other rules: never shown */
    if(!Array.isArray(r.meals)||!r.meals.length)return;
    var keep=r.meals.filter(function(m){return m&&m.items&&!baseWhy(m,r.meal);});if(keep.length===r.meals.length)return;
    if(!keep.length){delete STORE.res[k];Object.keys(STORE.shown).forEach(function(s){if(STORE.shown[s]===k)STORE.shown[s]=null;});}else r.meals=keep;UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;});}
function clockMeal(h){return h<4?"dinner":h<11?"breakfast":h<15.5?"lunch":h<18.5?"snack":"dinner";}
function refresh(){storeCheck();now=new Date();hr=now.getHours()+now.getMinutes()/60;CLOCK=clockMeal(hr);
  if(dayOf(now.getTime())!==DAY){DAY=dayOf(now.getTime());C.meal=CLOCK;STORE={day:DAY,res:{},shown:{}};APP={};UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;UI.adj=false;UI.fresh=true;
    /* yesterday's Rescue and log answers go too (S12): the day starts at 4 am */
    UI.rres=null;UI.rmoves={};UI.rtext="";UI.rerr="";UI.lres=null;UI.ltext="";UI.lerr="";UI.unwell=null;UI.lask=null;
    /* the store as stored for the new day (round 21; safety audit of 4acaf3a, m20): storeCheck() above took it in under yesterday's day, which read today's day store as
       another day's; read it again now, so this tab's next write carries today's plates and flag, not an empty day */
    var cur=STOREGONE?null:storeRead();if(cur)storeTake(cur,keepNow(),true);}   /* a tab open past the day's start starts the new day (S12) */FILE=buildFile(EV,now.getTime());FILE.learn=learnNow();PL=planDay(profileOut(),FILE,C.meal,appetite(),null,lateNow(C.meal));pruneKept();
  HOOKS=hooksFor(profileOut(),FILE,{meal:C.meal,hour:C.meal===CLOCK?hr:null,mode:C.mode},PL);}
/* a tap that logs or clears first checks the day: after the day changes, the screen is drawn for the new day instead (S12) */
function dayMoved(){if(dayOf(Date.now())===DAY)return false;refresh();render();try{$("scroll").scrollTop=0;}catch(e){}return true;}
function wake(){if(P.done&&dayOf(Date.now())!==DAY){refresh();render();}}
/* a tab coming back (pageshow, a back/forward restore among them, focus, visibilitychange) reads the store again before anything else (owner, 24 Nov, "Done saves that screen") */
function onReturn(){if(document.hidden)return;var r0=READFAIL,sc=storeCheck();if((sc==="moved"||READFAIL!==r0)&&UI.sheet!=="food")render();wake();}
["visibilitychange","focus","pageshow"].forEach(function(t){(t==="visibilitychange"?document:window).addEventListener(t,onReturn);});
/* ---------- one check on the composed result (audit B7, B8, B9): the plate after any swap and change, a Rescue dish after any tick or
   untick, and kept plates against the current rules and body figures. It runs on every tap, at render and again just before anything is
   logged; a state that fails is not offered and not logged, and #said says why. ---------- */
function composedWhy(n,base,o){o=o||{};var meal=o.meal||C.meal;
  if(!figsAgree(n)||["protein","carbs","fats","fiber"].some(function(k){return n[k]<0;}))return "These figures do not add up together, so this combination is not offered.";   /* figures agree (A2): the same 15 % as the engine; a figure under 0 is no plate (fix-r15) */
  if(has("diabetes")&&meal!=="snack"&&(n.carbs<base.carbs*0.5||o.grainGone))return "With diabetes the grain stays, at least half of it.";   /* S5 */
  var u=medsUsual(profileOut(),meal)||medsUsual(guardOut(),meal),fl=!!medsUsual(profileOut(),meal);
  if(u&&n.kcal<u&&(fl&&o.plate||n.kcal<base.kcal))return "On insulin or sugar tablets this meal stays at its usual size, about "+u+"\u00A0kcal.";   /* S6; under the stored hold no move or change takes the one ask's answer lower, under the usual size ("Block them"); the answer itself is drawn as planned ("One ask only") */
  var cr=typeof carbRange==="function"?carbRange(profileOut(),meal):null;if(cr&&o.plate&&carbsOut(n,profileOut(),meal))return "On insulin or sugar tablets this meal has "+cr.min+" to "+cr.max+"\u00A0g of carbohydrate.";   /* F10: off until the doctor signs it */
  return "";}
/* "Why this plate, today", rebuilt from the plate as it now is (after any swap or change), by the engine's own reasonLine: the figures and the
   grain it names are always the ones on screen (usefulness brief) */
function hookProf(meal){return {health:has("diabetes")?"diabetes":"none",medsUsual:medsUsual(guardOut(),meal)};}   /* "Block them": under the hold no lighter or late line (the usual size is set; the condition stays the saved one, so no diabetes wording is added) */
/* the "Planned around" lines leave out the hooks the reason line leaves out, by the engine's one rule (final audit c1) */
function hooksSaid(ids,meal,tags){var pp=hookProf(meal);return ids.filter(function(id){return typeof hookSaid!=="function"||hookSaid(id,pp);}).map(function(id){return tags&&tags[id];}).filter(Boolean);}
/* the reason sentence is about the plate as planned: with a swap or a one-tap change on, or once the size of this meal has moved, it is not said */
function whyCode(m,vw){return !medsHeld()&&m.reason&&!vw.suffix&&!Object.keys(UI.alc||{}).some(function(k){return UI.alc[k];})&&reasonFits(m.reason,{items:vw.items,minutes:vw.minutes,kcal:vw.n.kcal},PL)?m.reason:"";}
function whyLine(m,vw,r){if(typeof reasonLine!=="function")return m.forYou||"";var gi=vw.grain;
  var pp=hookProf(C.meal);
  return reasonLine({kcal:vw.n.kcal,protein:vw.n.protein,grain:gi&&gi.grams?{food:gi.food,grams:gi.grams}:{food:"",grams:0}},whyCode(m,vw),medsHeld()?null:PL,pp,mealName(C.meal).toLowerCase())+(P.goal==="lose"&&PL&&PL.day.holdWhy&&!medsHeld()?" "+PL.day.holdWhy:"");}   /* under the hold the line leaves out the meal's figure; the plate's own kcal and grams stay (owner, 24 Nov, "Hide it (Recommended)") */
function plateWhy(m,meal){var v=viewOf(m),g=m.grain&&m.grain.food;if(v.grainMiss)return "This change works on the planned grain, so it does not go with a grain swap.";if(v.cutMiss)return "That food is already changed on this plate.";
  var gone=!!g&&!v.items.some(function(it){return sameName(it.food,g)||it.tag==="swapped"&&m.swaps.base.some(function(s){return s.food===it.food;});});
  return composedWhy(v.n,m,{meal:meal,grainGone:gone,plate:true});}
function baseWhy(m,meal){var s0={alc:UI.alc,swp:UI.swp,swb:UI.swb};UI.alc={};UI.swp=0;UI.swb=0;var w=plateWhy(m,meal);UI.alc=s0.alc;UI.swp=s0.swp;UI.swb=s0.swb;return w;}
function rescueSum(r,moves){var d=r.dish,a={kcal:d.kcal,protein:d.protein,carbs:d.carbs,fats:d.fats,fiber:d.fiber};r.hacks.forEach(function(h,k){if(!moves[k])return;a.kcal+=h.deltaKcal;a.protein+=h.deltaProtein;a.carbs+=h.deltaCarbs;a.fats+=h.deltaFats;a.fiber+=h.deltaFiber;});return a;}
function rescueWhy(r,moves){return composedWhy(rescueSum(r,moves),r.dish,{meal:r.meal||C.meal});}
function refuse(why){toast("Not changed. "+why,true);}
/* a referral card's words: on an urgent symptom the line to get help now comes first, at the heading's weight, and the referral under it
   (Critic round 38, finding 4); otherwise the referral is the heading */
/* the Plate's referral card: it quotes the ask it answers (R2-B5 072-1); an urgent symptom adds the line to get help now (B1) */
function referCard(r){var e=el("div","empty-card"),si=el("span","safe-ic");e.id="refer-card";si.appendChild(ic("shield"));add(e,si);if(r.ask)e.appendChild(el("p","asked","\u201C"+r.ask+"\u201D"));referHead(e,r);
  if(!medsHeld()){var bb=btn("btn","Back to my plates",null,"back");bb.addEventListener("click",function(){STORE.shown[C.meal]=null;render();});e.appendChild(bb);}return e;}   /* under the hold there are no plates to go back to: the hold card under it carries the next step (Critic round 44, F1) */
/* Rescue's referral card: it quotes the dish it answers (R2-B6 088-1) */
function referCardR(r){var e=el("div","empty-card"),s=el("span","safe-ic");e.id="refer-card-r";s.appendChild(ic("shield"));add(e,s);if(r.ask)e.appendChild(el("p","asked","\u201C"+r.ask+"\u201D"));referHead(e,r);return e;}
/* The one-tap question (fix-r21 round 18; owner, 1 Dec, "One-tap question for sugar-low only (Recommended)"): when the only urgent sign typed is a sugar word with a low
   word, np-core answers "ask_unwell" and the screen asks UNWELLQ with two buttons. Yes asks again with the answer "yes" and the urgent card shows as before; No asks
   again with "no" and the ask is planned (the sugar-low sign is then not read, so it cannot ask twice). The answer is sent with that text only and is never stored.
   Plate, Rescue and the log sheet draw the same card: the ask it answers, the question, Yes and No. */
function unwellCard(id,ask,yes,no){var e=el("div","empty-card unwell"),si=el("span","safe-ic");e.id=id;si.appendChild(ic("shield"));add(e,si);if(ask)e.appendChild(el("p","asked","\u201C"+ask+"\u201D"));
  var h=el("h2",null,UNWELLQ);h.id=id+"-q";h.tabIndex=-1;e.appendChild(h);var row=el("div","pick-acts");row.setAttribute("role","group");row.setAttribute("aria-labelledby",h.id);
  var y=btn("btn","Yes",null,id+"-yes"),n=btn("btn","No",null,id+"-no");y.addEventListener("click",yes);n.addEventListener("click",no);add(row,y,n);e.appendChild(row);return e;}
/* the card a tab draws while the store it read cannot be read (round 18, M1): why nothing is shown, and Try again, which reads the store again */
function readFailCard(id){var c=el("div","empty-card err"),i=el("span","safe-ic");c.id=id;i.appendChild(ic("info"));add(c,i,el("h2",null,ERRS.read_fail));
  var b=btn("btn primary","Try again","refresh",id+"-retry");b.addEventListener("click",function(){render();});c.appendChild(b);return c;}
function unwellCardR(r){return unwellCard("unwell-card-r",r.ask,function(){UI.rres=null;rescue(r.ask,r.typed?"answer":false,"yes");},function(){UI.rres=null;rescue(r.ask,r.typed?"answer":false,"no");});}
/* the spoken line for a card that answers typed text: the urgent line, the referral or the one-tap question, in the card's own words (Critic round 46, F2: Plate and Rescue drew them and said nothing).
   Each tab clears its own card's words and no other's, when a new ask or dish goes out and when its answer is no such card, also where "Not saved" follows them;
   an error on one tab is said after the other tab's card (safety audit of dd334c0, m1) */
function referSaid(r){return (r.urgent?URGENTLINE+" ":"")+(r.read||SAFETY);}
var SAIDCARD="",SAIDTAB="";
function sayCard(v,t){var n=$("said"),s=n.textContent||"";if(t){n.textContent=t;SAIDCARD=t;SAIDTAB=v;return;}
  if(!SAIDCARD||SAIDTAB!==v)return;if(s.indexOf(SAIDCARD)===0)n.textContent=s.slice(SAIDCARD.length).trim();SAIDCARD="";SAIDTAB="";}
function sayErr(v,t){sayCard(v,"");$("said").textContent=(SAIDCARD?SAIDCARD+" ":"")+t;}
function lowStepOf(t){return typeof lowStep==="function"?lowStep(t,profileOut()):"";}
function referHead(e,r){if(r.urgent){var ls=typeof lowStepOf==="function"?lowStepOf(r.ask):"";e.appendChild(el("h2","urgent",URGENTLINE));if(ls)e.appendChild(el("p","low-step",ls));e.appendChild(el("p",null,r.read||SAFETY));}else e.appendChild(el("h2",null,r.read||SAFETY));}
/* Every tap that shows a composed state or writes the log goes through act() (safety round 5): the day is checked first (S12), then the
   composed result the tap would make (S5, S6). test/safety/check.js reads app.js and fails if a click handler that logs or clears does not. */
function act(check,fn,onDay){return function(){var sc=storeCheck();if(sc===false)return;if(sc==="moved"||!STAMP||UI.drawnR!==STAMP.r){refuse(ERRS.moved);render();return;}   /* also when a reader took the store in without drawing the screen again (a sheet, a late reply; safety audit of f6a1c0c, m1) */   /* another tab wrote since this screen was drawn: the tap is not made on what it showed; the screen is drawn again from the store */
  if(dayMoved()){if(onDay)onDay();return;}var w=check?check():"";if(w){refuse(w);render();return;}return fn.apply(this,arguments);};}
/* moving to another meal starts its plate fresh: no plate choice, swap or change carries over (correctness review, minor) */
/* a refusal shows the info mark, not the tick that a done action shows */
var toast0=toast;toast=function(t,warn){var u=$("toast").querySelector("use"),h=warn?"#i-info":"#i-check";if(u&&u.getAttribute("href")!==h)u.setAttribute("href",h);toast0(t,warn);};
function pickMeal(m){if(C.meal===m)return;C.meal=m;UI.unwell=null;UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;UI.adj=false;UI.fresh=true;}
function slotOf(meal){for(var i=0;i<FILE.today.meals.length;i++)if(FILE.today.meals[i].meal===meal)return FILE.today.meals[i];return null;}
function daySig(){return FILE.today.meals.filter(function(m){return m.meal!==C.meal;}).map(function(m){return m.meal.charAt(0)+(m.kind==="ordered"?"m":m.kind.charAt(0))+Math.round(m.kcal/100);}).join("");}
function ansSig(){var t=JSON.stringify([profileOut(),P.conds,P.meds]),h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return (h>>>0).toString(36);}   /* plates kept for other answers are not reused (R2-B4 053-1) */
function ctxKey(){var a=appetite();return [ansSig(),C.meal,P.goal,P.focus,C.mode,C.mood,C.cuisine,C.prep,C.oil,a<=3?"lo":a<=7?"mid":"hi",daySig(),C.ratio?[C.ratio.protein,C.ratio.greens,C.ratio.carbs,C.ratio.fats].join("-"):""].join("|");}
function curKey(){return STORE.shown[C.meal]||ctxKey();}
function curRes(){return STORE.res[curKey()]||null;}
function lastForMeal(){var best=null;Object.keys(STORE.res).forEach(function(k){var r=STORE.res[k];if(r.meal===C.meal&&r.meals&&r.meals.length&&(!best||r.at>best.at))best=r;});return best;}
/* a title travels cut at 70 characters, which is where the engine cuts it, so the engine reads the title the phone sends (fix-r18) */
function fileOut(){var t=FILE.today;return {today:Object.assign({},t,{meals:t.meals.map(function(m){return Object.assign({},m,{title:String(m.title||"").slice(0,70)});})}),patterns:FILE.patterns,slotProtein:FILE.slotProtein,days:FILE.days,recent:FILE.recent,twice:FILE.twice||[],usual:FILE.usual||[],off:FILE.off||[],learn:FILE.learn||null};}
function dayNo(){return Math.floor((now-new Date(now.getFullYear(),0,0))/864e5);}
function ctxOut(text,unwell){var c={lite:true,dayNo:dayNo(),meal:C.meal,time:clockText(),hour:C.meal===CLOCK?Math.round(hr*100)/100:null,mode:C.mode,mood:C.mood,cuisine:C.cuisine,prep:C.prep,oil:C.oil,appetite:appetite(),text:text||""};if(C.ratio)c.ratio=C.ratio;c.unwell=unwell||"ask";return c;}   /* this phone can ask the one-tap question (round 18) */

/* ---------- talking to the server ---------- */
var ERRS={not_set_up:"Meal planning isn't switched on for this link. Send your coach a WhatsApp message to say so.",   /* owner, 14 Nov, option survey (R2-B5 068) */
  bad_request:"Next Plate couldn't read that. Close it and open your link from WhatsApp again.",
  bad_key:"Open the link your coach sent you on WhatsApp once. After that, this phone remembers it.",
  busy:"Next Plate is busy just now. Wait a minute, then tap Try again.",moved:"Your answers changed in another tab. Try again.",read_fail:"This phone could not read your saved answers just now, so nothing was sent. Try again in a moment.",timeout:"Next Plate took too long to answer. Try again.",upstream_error:"Next Plate couldn't get an answer just now.",unparsed:"Next Plate's answer came back incomplete.",kp_held:"Answer the question on the Plate tab first."};
/* Try again is offered unless trying again cannot help: a limit, the link, the set-up, photos off, a bad request. "photos_off" stays: the
   server still answers it to a request whose image is an empty string, which plan() lets through. "bad_image" went (fix-r12; Critic round
   42, watch item 4): the server reads it only for a non-empty image, and plan() refuses every such request first (owner, 17 Nov) */
var NORETRY=["limit_day","limit_ip","bad_key","not_set_up","photos_off","bad_request","body_partial","meds_typed","kp_held"];
function RETRY(code){return NORETRY.indexOf(code)<0;}
/* a limit, the link or meal planning switched off stops every request until it changes: Plate, Rescue and the log sheet all turn
   their send controls off and keep what was typed (second screen review, R2-B6 083, R2-B7 104 and 106, R2-B4 057, R2-B5 068) */
function lockOn(code){if(/^limit_/.test(code)||code==="bad_key"||code==="not_set_up")UI.lock=code;}
/* the daily limit resets at midnight UTC on the server; say when in the phone's own clock */
function resetAt(){var n=new Date(),r=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1)),h=r.getHours(),m=r.getMinutes();return (h%12||12)+(m?":"+(m<10?"0":"")+m:"")+(h<12?"\u00A0am":"\u00A0pm");}
/* the server counts limit_ip per network address, not per phone (src/v5/server.ts), so the words say "on this network" (R2-B5 067);
   a refused code kept on the phone gets its own words, and a phone with no code keeps the first-visit words (R2-B5 071, R2-B4 063-1) */
var REFUSED="This link's code was not accepted. Ask your coach to send the link again.";
/* under the no-code message, before set-up and on the Plate card (owner, 14 Nov, option survey, R2-B1 002); the refused-code words stay */
var LOSTIT="Lost it? Ask your coach to send it again.";
/* typed insulin or sugar tablets with a set-up that does not say so (fix-r21; owner, 22 Nov, "Ask to update (Recommended)"): one line and a button that opens My food at the answer */
var MEDSTYPED="You mentioned insulin or sugar tablets. Add it in My food so your plates keep the safe size.";
function medsAt(){return has("diabetes")?"meds-yes":"health-diabetes";}
function medsBtn(host){var b=btn("btn primary","Add it in My food",null,"add-meds");b.addEventListener("click",function(){openSheet("food",medsAt());});host.appendChild(b);}
/* While a typed-medicine hold is up the hold card shows on its own: no earlier plate, no "Show my last plates", no line about plates from before, no earlier Rescue dish, move or
   "I had this" (owner, 23 Nov, option survey: "Hide them (Recommended)"). One hold covers Plate, Builder and Rescue, whichever raised it (owner, 23 Nov: "All tabs
   (Recommended)"): the plates and the dish made before it were made for a set-up with no medicine, so they are put away when it comes up. Under the owner's hold sentence the
   card says MEDSOTHER (owner, 23 Nov: "Add a line (Recommended)"), and on Plate the log stays one tap away ("Keep log (Recommended)": the log is not held). Saving My food
   with insulin, sugar tablets or not sure switches the hold off and the plates are made again at the safe size (closeSheet); a later save without that answer switches it on again; a typed ask or dish with no medicine name is answered for that ask and the hold stays
   (owner, 23 Nov, "One ask only (Recommended)"); a meal tab or a Your day choice does not clear it. */
var MEDSOTHER="If this is about someone else, ask again without the medicine name.";
/* The hold is a stored fact, not a screen flag (round 7; safety audit of 41e8ac0, B1; owner, 23 Nov: "Until updated (Recommended)"): the typed disclosure is kept on the phone
   under its own key, outside the day's store, so a reload and the 4 am day change keep it. One reader, medsHeld(): the fact is stored and the saved set-up does not say
   insulin, sugar tablets or not sure (np-core's medsOnSetup, the reading under which plan() states the usual size as a minimum). It is set in api() only, when api() or the
   engine answers meds_typed. It is switched off while the saved set-up says insulin, sugar tablets or not sure, and on again as soon as a saved set-up no longer
   says so, in this tab or another (owner, 24 Nov, "Hold returns (Recommended)"); the fact is deleted in one place only, "Remove my data", which removes the key with the
   rest of the data. A typed ask or dish with no medicine name is sent and
   answered for that ask, and the hold stays (medsOneAsk). A storage error keeps the hold for this page's life only (the copy in memory is read with what is stored); a
   fact that could not be stored is gone after a reload (safety audit of 3ee7b41, m1). */
var MEDSKEY="np6meds",MEDSFACT=false,MEDSERR=false;
function medsFact(){try{return localStorage.getItem(MEDSKEY)!==null||MEDSERR&&MEDSFACT;}catch(e){return MEDSFACT;}}   /* what is stored, read live (so two tabs read one hold); the copy in memory only when the store failed */
function medsSetupOK(pr){return typeof medsOnSetup==="function"&&typeof readProfile==="function"&&medsOnSetup(readProfile(pr||profileOut()));}
function medsHeld(pr){return medsFact()&&!medsSetupOK(pr);}
/* the one ask a stored hold lets through, in one place (owner, 23 Nov, O2: "One ask only (Recommended)"): text the client typed in the ask box or the dish box, with no
   medicine name in it at all (np-core's MEDRX, the generic phrases included). It is sent and its answer is drawn for that ask; the hold stays stored. A release shape
   that carries a name ("my mother takes insulin") passed the net but is held and sends nothing (round 7b). */
function medsOneAsk(body,typed){var t=body&&body.ctx&&typeof body.ctx.text==="string"?body.ctx.text:"";return typed===true&&!!t.trim()&&!medsNamed(t);}
/* What the page writes to the ask box or the dish box is not typed (safety audit of 3ee7b41, B2): a failed example ask or chip keeps its words in the box, and sending
   them must not count as a typed ask. The mark is the value the client's last input event left in the box: a send is typed only when the box still holds that value.
   Every write the page makes clears it (these two functions are the only writers of the two drafts), and a value the render puts back that the client did not leave
   there does not match it. */
function boxAsk(t){UI.askDraft=t;UI.askTypedV=null;}
/* words being typed in the three boxes live through a reload, in this tab and for this day only (F74). Only the client's own keystrokes are kept; a send, "Remove my data" or closing the tab clears them */
function draftKeep(){try{var d={d:DAY,a:typeof UI.askTypedV==="string"?UI.askTypedV:"",r:typeof UI.rinTypedV==="string"?UI.rinTypedV:"",l:UI.ltext||"",m:UI.lmeal||""};if(d.a||d.r||d.l)sessionStorage.setItem(DRAFTKEY,JSON.stringify(d));else sessionStorage.removeItem(DRAFTKEY);}catch(e){}}
function draftBack(){try{var d=JSON.parse(sessionStorage.getItem(DRAFTKEY)||"null"),s=function(x,n){return typeof x==="string"?x.slice(0,n):"";};if(!d||d.d!==DAY||!P.done){sessionStorage.removeItem(DRAFTKEY);return;}
  var a=s(d.a,240),r=s(d.r,160);if(a){UI.askDraft=a;UI.askTypedV=a;}if(r)UI.rinTypedV=r;if(SLOTS.indexOf(d.m)>=0){UI.ltext=s(d.l,200);UI.lmeal=d.m;}}catch(e){}}
function boxDish(t){UI.rkeep=t;UI.rinTypedV=null;}
function medsNamed(t){if(typeof MEDRX==="undefined"||typeof norm!=="function")return true;return MEDRX.test(norm(String(t)).toLowerCase());}   /* any medicine name the net reads; unreadable counts as named */
function sheetWait(f){(UI.pend=UI.pend||[]).push(f);}   /* a request asked for while My food is open, run when it closes ("Send nothing") */
/* the set-up the medicine safeguards read (owner, 24 Nov, "Block them (Recommended)"): while the hold is stored, the one ask's answer gets them as a client on medicines would
   (no portion move under the usual size, no "lighter" or "late" line), the same set-up "Warn them" reads; the request itself is still planned from the saved set-up */
function guardOut(){var p=profileOut();return typeof medsHeld==="function"&&medsHeld()?medsReferProfile(p):p;}
function medsReferProfile(pr){return Object.assign({},pr||{},{health:pr&&(pr.health==="kidney"||pr.health==="preg")?pr.health:"diabetes",meds:"yes"});}   /* the set-up the low-sugar referral reads while the hold is stored ("Warn them"); kidney and pregnancy stay themselves, so their urgent line is never lost (safety audit of ab0b489, B1) */
/* a referral already drawn stays when the hold comes up (safety audit of a109dd1, m5): it is drawn ahead of the hold card and the hold note; so does the one-tap question on a dish (B2 of 88de24e) */
function medsHoldOn(){MEDSFACT=true;MEDSERR=false;try{localStorage.setItem(MEDSKEY,JSON.stringify({at:Date.now()}));}catch(e){MEDSERR=true;}UI.mholdN=(UI.mholdN||0)+1;
  var ref=function(r){return !!r&&r.status==="refer";};if(!ref(UI.rres)&&!(UI.rres&&UI.rres.status==="ask_unwell"))UI.rres=null;UI.rmoves={};UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;
  commit(function(){Object.keys(STORE.res).forEach(function(k){if(!ref(STORE.res[k]))delete STORE.res[k];});Object.keys(STORE.shown).forEach(function(m){if(!ref(STORE.res[STORE.shown[m]]))delete STORE.shown[m];});},{self:true});}   /* self: a write the page makes by itself (also on a plate reply), so it writes no held choice; a failure still raises the line */
/* the hold switched off by a My food save that says insulin, sugar tablets or not sure: its error lines go; the stored fact stays (owner, 24 Nov, "Hold returns (Recommended)"),
   so a later save without that answer, in this tab or another, brings the hold back at once (medsHeld reads both live). Only "Remove my data" deletes the fact. */
function medsHoldOff(){if(UI.ecode==="meds_typed"){UI.err="";UI.ecode="";}if(UI.rcode==="meds_typed"){UI.rerr="";UI.rcode="";}}
function medsCard(withLog){var c=el("div","empty-card err"),i=el("span","safe-ic");c.id="meds-hold";i.appendChild(ic("info"));add(c,i,el("h2",null,MEDSTYPED),el("p","meds-other",MEDSOTHER));medsBtn(c);
  if(withLog&&!slotOf(C.meal)){c.appendChild(el("p","fine","You can still log this meal."));c.appendChild(logRow());}   /* "Keep log (Recommended)", owner 23 Nov */
  return c;}
/* The question after a typed kidney condition, pregnancy or breastfeeding (release audit, F05; owner, 25 Dec: Wave 1). The referral was shown once and the next tap planned plates again ("I am on dialysis" is not a tick in My food).
   Now the typed text is kept on the phone (np6kp: what it is about, the client's own words, the time) and Plate, Builder and Rescue show the referral with one question, "Is this about you?". Yes ticks it in My food, so the
   referral stays as it does for a tick; No takes the question away and the plates are back. Until then no plate, dish or swap is asked for or drawn, also after a reload, in another tab and after 4 am. A meal can still be
   logged. The fact is read live; the copy in memory is read only when the phone could not store it. "Remove my data" deletes it. */
var KPKEY="np6kp",KPMEM=null,KPERR=false,KPQ="Is this about you?",KPNAME={kidney:"a kidney condition",preg:"pregnancy or breastfeeding",both:"a kidney condition, pregnancy or breastfeeding"};
function kpFact(){try{var r=localStorage.getItem(KPKEY);if(r===null)return KPERR?KPMEM:null;var o=null;try{o=JSON.parse(r);}catch(e){}return o&&typeof o==="object"&&KPNAME[o.kind]?o:{kind:"both"};}catch(e){return KPMEM;}}
function kpHeld(){return !!P.done&&!blocked()&&!!kpFact();}
function kpHoldOn(kind,text,urgent){var was=kpFact();KPMEM={kind:was&&was.kind!==kind?"both":kind,ask:String(text||"").slice(0,240),at:Date.now(),urgent:!!urgent};KPERR=false;try{localStorage.setItem(KPKEY,JSON.stringify(KPMEM));}catch(e){KPERR=true;}}
function kpOff(){KPMEM=null;KPERR=false;try{localStorage.removeItem(KPKEY);}catch(e){}}
/* the answer: "kidney" or "preg" ticks it in My food and saves; "" says it is about someone else */
function kpAnswer(v){var ref=function(r){return !!r&&r.status==="refer";};
  if(v){if(!has(v))P.conds.push(v);P.health=healthOf(P.conds)||"none";
    var ok=commit(function(){STORE.res={};STORE.shown={};UI.rres=null;UI.alc={};UI.swp=0;UI.swb=0;},{whole:true});if(ok===false){if(STOREGONE)return;UI.unsaved=true;}else{UI.unsaved=false;kpOff();}}   /* a tick the phone could not store keeps the question for the next open */
  else{kpOff();var kpr=function(r){return ref(r)&&!r.urgent&&(!!r.kp||typeof kpKind!=="function"||!!kpKind(r.ask||""));};   /* only the answers about a kidney condition or a pregnancy go: a card with the line to get help now stays, also when the same text named both ("chest pain, my wife is pregnant"; safety audits of 88de24e, m1, and of 98f5147, m1) */
    if(kpr(UI.rres))UI.rres=null;commit(function(){Object.keys(STORE.shown).forEach(function(m){if(kpr(STORE.res[STORE.shown[m]]))delete STORE.shown[m];});Object.keys(STORE.res).forEach(function(k){if(kpr(STORE.res[k]))delete STORE.res[k];});},{self:true});}
  render();try{$("scroll").scrollTop=0;}catch(e){}}
function kpCard(id,withLog){var f=kpFact()||{kind:"both"},e=el("div","empty-card kp"),si=el("span","safe-ic"),u=!!f.urgent&&dayOf(f.at||0)===dayOf(Date.now())||blockedUrgent();e.id=id;si.appendChild(ic("shield"));add(e,si);
  if(f.ask)e.appendChild(el("p","asked","\u201C"+f.ask+"\u201D"));referHead(e,{urgent:u,read:SAFETY});
  var h=el("h3","kp-q",KPQ);h.id=id+"-q";e.appendChild(h);var g=el("div","kp-acts");g.setAttribute("role","group");g.setAttribute("aria-labelledby",h.id);
  function b(v,t){var x=btn("btn",t,null,id+"-"+(v||"no"));x.addEventListener("click",act(null,function(){kpAnswer(v);}));g.appendChild(x);}
  if(f.kind!=="preg")b("kidney","Yes, I have a kidney condition");if(f.kind!=="kidney")b("preg","Yes, I'm pregnant or breastfeeding");b("","No, it's not about me");e.appendChild(g);
  if(withLog&&!slotOf(C.meal)){e.appendChild(el("p","fine","You can still log this meal."));e.appendChild(logRow());}
  return e;}
function medsNote(){var n=el("div","note err");n.id="meds-hold-note";n.appendChild(ic("info"));var tx=el("div");add(tx,el("p",null,MEDSTYPED),el("p","meds-other",MEDSOTHER));medsBtn(tx);n.appendChild(tx);return n;}
function errText(code,where){
  if(code==="limit_day"||code==="limit_ip"){var tail=where==="plate"?"":where==="log"?" Until then, the day keeps what you logged before.":" Until then, your plates on the Plate tab are still there.";
    if(code==="limit_ip")return (where==="plate"?"Today's limit of new plates on this network is reached. They open again at ":"Today's limit of requests on this network is reached. They open again at ")+resetAt()+"."+tail;
    if(where==="plate")return "You have used today's new plates. They open again at "+resetAt()+".";
    return "You have used today's requests for Next Plate. They open again at "+resetAt()+"."+tail;}
  if(code==="bad_key"&&KEYCODE)return REFUSED;
  if(code==="meds_typed")return MEDSTYPED;
  if(code==="body_partial"){var nd=bodyNeed();return nd?nd.line:"Add the missing figure, or leave all three empty.";}
  return ERRS[code]||"Couldn't reach Next Plate just now. Check your signal.";}
/* A request with one or two of age, height and weight is held. Plates, Rescue and the swaps read the body (the day's target and the usual size on medicines), so they
   are held and the body step opens once; the log counts what the person ate and reads no body figure, so it goes with the three left out (the profile's other
   answers, which its referral net reads, stay). The engine would answer a partial body with body_partial; the phone never lets it get that far. */
function bodyHold(path,body){var p=body&&body.profile;if(!p)return false;var n=(p.age>0)+(p.cm>0)+(p.kg>0);if(n===0||n===3)return false;
  if(/\/log$/.test(path)){body.profile=Object.assign({},p,{age:0,cm:0,kg:0});return false;}
  if(P.done&&!UI.sheet&&!UI.bodyOpened){UI.bodyOpened=true;var nd=bodyNeed();openSheet("food",nd?nd.at:"body-age");}
  return true;}
/* a random number this phone makes for itself, so the server can count the day's asks per phone and not per Wi-Fi (release audit, F53). It says nothing about the person, is kept by the server for the day only, and never goes to Google */
function phoneNo(){try{var v=localStorage.getItem("np6id")||"";if(!/^[a-z0-9]{12,40}$/.test(v)){var a=new Uint32Array(5);crypto.getRandomValues(a);v="";for(var i=0;i<5;i++)v+=a[i].toString(36);v=v.slice(0,40);localStorage.setItem("np6id",v);}return v;}catch(e){return "";}}
function api(path,body,cb,typed){
  /* the store is read before anything is sent (owner, 24 Nov, "Done saves that screen"): the caller built the body after its own check, in the same run; if another tab
     wrote in between, this request is not sent (the caller asks again when its answers changed), and after a removal in another tab nothing is sent at all. While My food
     is open in this tab nothing is sent on any endpoint (owner, 24 Nov, "Send nothing (Recommended)"): the caller's request waits and is asked for again when the sheet
     closes, with the saved set-up (code "sheet"). A reply to a request sent before the sheet opened is still taken in. */
  var sc=storeCheck(),pf=body&&body.profile;
  if(sc==="moved"&&typeof profileOut==="function")pf=profileOut();   /* another tab's answers were taken in just now: the typed referral and the set-up referral read them */
  /* S7 on the phone (fix-r15; safety audit of c666d34, m4): typed text goes through the nets plan() runs (np-core's typedReferral), before
     anything is sent; a referral is answered here with no network call, so offline, on a timeout or with a refused code the client still
     gets it, with the line to get help now on an urgent sign. A phone that holds a lock sends nothing and reads nothing typed. */
  /* while the medicine hold is stored, the low-sugar referral reads the set-up as medicines yes (owner, 23 Nov, "Warn them (Recommended)"): a low-sugar sign typed by a client
     who said they take insulin or sugar tablets gets the line to get help now. Only np-core's low-sugar rule reads the set-up's medicines, so this can only add referrals */
  /* fix-r21 round 19 (safety audit of 16da826, M2 and m17): the typed referral and the set-up referral run BEFORE every early return below (a store that is gone, another
     tab's write, a read that failed, My food open): typed urgent, pregnancy, kidney or sugar-low text shows the line to get help now, the referral or the one-tap question
     whatever state the store is in. Nothing is sent either way: the typed nets read no store. */
  var trp=medsHeld(pf)?medsReferProfile(pf):pf;
  var tr=body&&body.ctx&&typeof body.ctx.text==="string"&&typeof typedReferral==="function"?typedReferral(body.ctx.text,trp,body.ctx.unwell):null;   /* with the client's answer to the one-tap question, for this text (round 18) */
  /* a kidney condition or pregnancy in the set-up is referred first, on every path, with the same reply plan() gives: the line to get help now when an urgent sign is typed
     (fix-r21 round 6; safety audit of d7702c4, m1: the phone answered meds_typed or body_partial where the engine refers) */
  var rp=typeof readProfile==="function"?readProfile(pf):null,tx=body&&body.ctx&&typeof body.ctx.text==="string"?body.ctx.text.trim():"";
  if(tx&&typed)urgStore(tx,tr,trp,body.ctx.unwell);   /* today's typed urgent sign, stored (round 20): a kidney or pregnancy card drawn later today keeps the line */
  /* a typed kidney condition, pregnancy or breastfeeding is kept until the client says whether it is about them (release audit, F05); it needs no store and sends nothing */
  if(tr&&tx&&typeof kpKind==="function"&&!(rp&&(rp.health==="kidney"||rp.health==="preg"))){var kk=kpKind(tx);if(kk)kpHoldOn(kk,tx,!!tr.urgent);}
  /* insulin or sugar tablets named in a text that is referred, or asked about, first: the answer above is handed back, then the medicine hold is stored, so the next meal is not planned as for a client on no medicine
     (safety audit of 88de24e, B2). In this order: a hold stored before the answer would drop it (makePlates and rescue pass over a reply that comes after a new hold) */
  var keepMeds=function(){if(sc===false||typeof medsTypedBody!=="function"||!medsTypedBody(path,{profile:pf,ctx:body&&body.ctx}))return;medsHoldOn();render();};
  if(rp&&(rp.health==="kidney"||rp.health==="preg")){cb(200,tr&&tr.urgent?tr:{status:"refer",read:SAFETY,meals:[]});keepMeds();return;}
  if(tr){cb(200,tr);keepMeds();return;}
  if(sc===false)return;if(sc==="moved"){cb(0,{code:"moved"});return;}
  if(READFAIL){cb(0,{code:"read_fail"});return;}   /* the store this page read cannot be read now: nothing is sent (round 18, M1) */
  if(typeof consentNeed==="function"&&consentNeed()){cb(0,{code:"agree"});return;}   /* nothing goes out before "I agree" (F33) */
  if(UI.sheet==="food"){cb(0,{code:"sheet"});return;}
  if(typeof kpHeld==="function"&&kpHeld()&&/\/(?:meals|rescue|tune)$/.test(String(path||""))){cb(0,{code:"kp_held"});return;}   /* no plate, dish or swap while that question is open; a meal can still be logged */
  if(medsTypedBody(path,body)){medsHoldOn();cb(0,{code:"meds_typed"});return;}   /* typed insulin or sugar tablets with a set-up that does not say so: plates and Rescue are held and the client is asked to add it in My food (fix-r21; owner 22 Nov); after the referral above, before the body hold */
  var fixed=tx&&/\/(?:meals|rescue)$/.test(String(path||""))&&typeof clinicAnswer==="function"?clinicAnswer(tx,rp):null;if(fixed){cb(200,fixed);return;}   /* the doctor's fixed answers (F08, F14), the same as the engine's */
  /* the stored hold (round 7, owner 23 Nov "Until updated (Recommended)"): while it is up, plates and Rescue send nothing and answer meds_typed, unless the set-up now says
     insulin, sugar tablets or not sure, or the client typed this ask or dish (typed comes from the ask box or the dish box only; a chip, an example ask, a Try again or a plan
     the page makes itself is not typed), it names no medicine and it passed the net above. That one ask is sent and answered; the hold stays (owner, 23 Nov, "One ask only
     (Recommended)"). Any other path fails closed. */
  var once=false;
  if(/\/(?:meals|rescue)$/.test(String(path||""))&&medsHeld(body&&body.profile)){
    if(!medsOneAsk(body,typed)){cb(0,{code:"meds_typed"});return;}
    once=true;}
  if(/\/tune$/.test(String(path||""))&&medsHeld(body&&body.profile)){cb(0,{code:"meds_typed"});return;}   /* no swaps or one-tap changes under the hold, the one-ask plate's included (owner, 24 Nov, "Hide them (Recommended)") */
  if(bodyHold(path,body)){cb(0,{code:"body_partial"});return;}   /* no request with a partial body leaves the phone (fix-r20), and a referral above still comes first (S7) */
  body.key=KEYCODE;body.phone=phoneNo();
  var done=false,late=false,ctl=window.AbortController?new AbortController():null;if(/\/meals$/.test(path))UI.ctl=ctl;var t=setTimeout(function(){late=true;if(ctl)ctl.abort();},95000);
  fetch(path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body),signal:ctl?ctl.signal:undefined})
    .then(function(r){return r.json().then(function(j){return {s:r.status,j:j};},function(){return {s:r.status,j:{}};});})
    .then(function(x){clearTimeout(t);if(!done){done=true;if(storeCheck()===false)return;if(READFAIL){cb(0,{code:"read_fail"});return;}if(x.j&&x.j.code==="meds_typed"&&/\/(?:meals|rescue)$/.test(String(path||"")))medsHoldOn();if(tx&&x.j&&x.j.status==="refer"&&x.j.kp&&typeof kpHoldOn==="function")kpHoldOn(x.j.kp,tx,!!x.j.urgent);   /* the reply itself says the text is about a kidney condition or a pregnancy (F05) */if(once&&x.j&&typeof x.j==="object")x.j.once=true;cb(x.s,x.j||{});}}   /* once: the answer to the one ask under the hold, drawn for that ask only */,function(){clearTimeout(t);if(!done){done=true;if(storeCheck()===false)return;cb(0,{code:READFAIL?"read_fail":late?"timeout":"network"});}});   /* a slow answer is not a lost signal (R2-B6 086-1) */
}
/* what a plate request was made for: the answers in My food and the settings on the Plate. A reply made for answers or settings that have
   changed since it was sent is not shown; the plates are asked for again (second screen review, R2-B1 011) */
function askedFor(){return JSON.stringify([profileOut(),C.mode,C.mood,C.cuisine,C.prep,C.oil,C.ratio,APP,dayOf(Date.now()),EV.filter(function(e){return isMealEv(e)||e.type==="skipped";}).length]);}   /* and the day and the food log: a reply made before a meal was logged, or before the day changed, is not shown (S11, S12) */
function makePlates(text,again,typed,unwell){
  if(UI.busy)return;refresh();UI.empty=false;UI.unwell=null;var meal=C.meal,key=text?"ask|"+meal+"|"+text.toLowerCase():ctxKey(),sent=askedFor(),rs=rules();
  var hn=UI.mholdN,lg0=!!slotOf(meal),no=UI.askNo=(UI.askNo||0)+1;UI.busyMeal=meal;UI.busyAt=Date.now();UI.ctl=null;if(UI.stopped===meal)UI.stopped="";
  var ln=text?null:FILE.learn;sayCard("plate","");UI.busy=text?"ask":"plates";UI.err="";UI.ecode="";UI.eretry=true;UI.lastAsk=text||"";render();if(text&&!again)logEv("asked",{text:text.slice(0,120)});
  api("/api/meals",{profile:profileOut(),ctx:ctxOut(text,unwell),file:fileOut()},function(s,j){
    if(no!==UI.askNo)return;   /* stopped by the client (F60): nothing it brings is shown */
    UI.busy="";var here=C.meal===meal;   /* the client may have opened another meal, whose plate stays on screen, while this one was planned (F60) */
    if(!here&&(s===200?!/^(?:ok|refer|ask_unwell)$/.test(j.status):/^(?:upstream_error|unparsed|timeout|busy|)$/.test(j.code||""))){if(text&&!UI.askDraft)boxAsk(text);else if(!STORE.shown[meal])delete STORE.shown[meal];UI.lastAsk="";render();return;}   /* a failure belongs to the meal it was for: opened again, that meal is asked for again */
    if(j.code==="sheet"){sheetWait(function(){makePlates(text||"",true,typed==="answer"?typed:false,unwell);});render();return;}   /* My food is open: asked for when it closes ("Send nothing") */
    if((UI.mholdN!==hn||medsHeld()&&!j.once&&j.status==="ok")&&j.code!=="meds_typed"){render();return;}   /* and a hold stored by another tab while this was out (read at the reply, not this page's count) */   /* a hold came up on another tab while this was out: what it brings is not shown */
    if(j.code==="kp_held"){UI.err="";render();return;}   /* the question is on every tab */
    if(s===200&&j.status==="ok"&&!lg0&&slotOf(meal)){UI.lastAsk="";UI.lock="";render();return;}   /* the meal was logged from the waiting screen (F09): its plates are not put over the log */
    if(askedFor()!==sent){refresh();if(C.meal===meal&&!blocked()&&!slotOf(meal))makePlates(text||"",true,typed==="answer"?typed:false,unwell);else render();return;}
    if(s===200&&j.status==="ask_unwell"&&text){UI.unwell={text:text,meal:meal,typed:typed===true&&!again||typed==="answer"};UI.lastAsk="";UI.lock="";}   /* the one-tap question: drawn for this meal until it is answered (round 18) */
    else if(s===200&&(j.status==="ok"||j.status==="refer")){
      STORE.res[key]={meal:meal,once:!!j.once,status:j.status,read:j.read||"",urgent:j.urgent?URGENTLINE:"",kp:j.status==="refer"&&j.kp||"",meals:j.meals||[],hooks:j.hooks||{},ask:text||"",at:Date.now(),rules:rs};   /* stamped with the rules it was asked under (second audit B4) */STORE.shown[meal]=key;
      if(here){UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;UI.fresh=true;UI.moved="";}UI.lastAsk="";UI.lock="";if(j.meals&&j.meals.length)logEv("shown",Object.assign({titles:j.meals.map(function(m){return m.title;}),mains:j.meals.map(function(m){return learnName(mainOfPlate(m));})},ln&&ln.recheck&&j.meals[1]&&isDish(mainOfPlate(j.meals[1]),ln.plateBriefs.plate2Anchor)?{recheck:ln.plateBriefs.plate2Anchor}:{},Array.isArray(j.named)&&j.named.length?{named:j.named}:{}),meal,true);commit(null,{bg:true});tune(key,0);
    }else if(s===200&&j.status==="empty"){UI.err=j.held?"None of the plates made for you fit this meal today. Try again, or change a choice below.":"None of the plates made for you fit your food rules (what you eat and leave out). Try again, or change a choice below.";UI.empty=true;if(text&&!UI.askDraft)boxAsk(text);}
    else{UI.err=errText(j.code,"plate");UI.ecode=j.code;UI.eretry=RETRY(j.code);if(text&&!UI.askDraft)boxAsk(text);lockOn(j.code);}
    UI.errAsk=UI.err?text||"":"";
    render();if(!here&&j.status!=="refer")return;if(UI.view==="plate")$("scroll").scrollTo({top:0,behavior:RM?"auto":"smooth"});if(UI.err)sayErr("plate",UI.err);else sayCard("plate",s===200&&j.status==="refer"?referSaid(j)+(kpHeld()?" "+KPQ:""):UI.unwell?UNWELLQ:"");
  },typed===true&&!again||typed==="answer");   /* typed: from the ask box only (round 7); a re-ask the page makes itself is not; the answer to the one-tap question goes as the ask it answers went */
}

/* one meal is planned at a time. Only that meal, or a meal with no plate yet, shows the wait; a plate that is ready stays on screen (release audit, F60) */
function planningHere(){return !!UI.busy&&(!UI.busyMeal||UI.busyMeal===C.meal||!curRes());}
function stopPlates(){if(!UI.busy)return;var m=UI.busyMeal,c=UI.ctl,t=UI.lastAsk;UI.askNo=(UI.askNo||0)+1;UI.busy="";UI.ctl=null;UI.stopped=m;UI.lastAsk="";if(t&&!UI.askDraft)boxAsk(t);   /* words typed since then stay */
  render();if(c)c.abort();sayCard("plate","");$("said").textContent="Stopped.";var b=$("remake");if(b)b.focus({preventScroll:true});}
/* what the wait says as it goes on: by the clock only, since the phone hears nothing until the plates arrive */
function waitWords(ms){return ms<20000?"It can take a minute or so.":ms<45000?"Still planning. Each plate is checked against your food rules before you see it.":ms<75000?"Some plates take longer. You can wait, or stop and try again.":"Taking longer than usual. If nothing comes in the next few seconds, you can try again.";}
setInterval(function(){var e=UI.busy&&$("wait-words");if(e){var s=waitWords(Date.now()-UI.busyAt);if(e.textContent!==s)e.textContent=s;}},1000);
/* The swaps and one-tap changes for one plate arrive a few seconds after the plates themselves, so the plates never wait for them. */
var TUNING={};
function tune(key,i){
  if(medsHeld()||kpHeld()||storeCheck()===false)return;   /* under the hold nothing is sent for the swaps (owner, 24 Nov, "Hide them (Recommended)") */
  var r=STORE.res[key],m=r&&r.meals&&r.meals[i];if(!m||m.tuned||TUNING[key+"#"+i])return;TUNING[key+"#"+i]=1;
  var sent=ansSig()+"|"+DAY;
  api("/api/tune",{profile:profileOut(),slot:r.meal,meal:{title:m.title,subtitle:m.subtitle,cuisine:m.cuisine,prepMinutes:m.minutes,minutes:m.minutes,items:m.items,grain:m.grain,contains:m.contains,kcal:m.kcal,protein:m.protein,carbs:m.carbs,fats:m.fats,fiber:m.fiber,why:[]}},function(s,j){
    delete TUNING[key+"#"+i];if(j.code==="sheet"){sheetWait(function(){tune(key,i);});return;}   /* My food is open: asked for when it closes ("Send nothing") */
    if(ansSig()+"|"+dayOf(Date.now())!==sent){if(UI.view==="plate"&&!planningHere())render();return;}   /* swaps and changes made for other answers are not shown (S11) */
    var r2=STORE.res[key],m2=r2&&r2.meals&&r2.meals[i];if(!m2||m2.title!==m.title){if(UI.view==="plate"&&!planningHere()&&!UI.sheet)render();return;}   /* the plate as the store holds it now; gone (the other tab's hold or change): the screen is drawn again from the store (safety audit of f6a1c0c, m1) */
    if(s===200&&j.status==="ok"){m2.swaps=j.swaps;m2.alchemy=j.alchemy;m2.tuned=true;commit(null,{bg:true});}else m2.tuneFailed=true;
    if(UI.view==="plate"&&curKey()===key&&UI.sel===i&&!planningHere())render();});
}
/* a swap's biggest change, in words: protein for the main protein, carbs (then fibre, then energy) for the grain (screen review B2) */
function swapDelta(s,kind){var d=kind==="protein"?[[s.deltaProtein,"protein","g"]]:[[s.deltaCarbs,"carbs","g"],[s.deltaFiber,"fibre","g"],[s.deltaKcal,"","kcal"]];
  for(var i=0;i<d.length;i++){var v=Math.round(d[i][0]||0);if(v&&(Math.abs(v)>=2||d[i][2]==="kcal"))return " ("+Math.abs(v)+"\u00A0"+d[i][2]+(d[i][1]?" ":"")+(v>0?"more":"less")+(d[i][1]?" "+d[i][1]:"")+")";}return "";}
/* ---------- the meal after the person's taps ---------- */
function viewOf(m){
  var n={kcal:m.kcal,protein:m.protein,carbs:m.carbs,fats:m.fats,fiber:m.fiber},title=m.title,notes=[],minutes=m.minutes,items=m.items.map(function(i){return {food:i.food,grams:i.grams,group:i.group,soak:i.soak};}),plus=[];
  function apply(d){n.kcal+=d.deltaKcal;n.protein+=d.deltaProtein;n.carbs+=d.deltaCarbs;n.fats+=d.deltaFats;n.fiber+=d.deltaFiber;}
  var swapped=[];
  /* a swap replaces its own item (a base swap the declared grain item) and changes the figures only when that item is on the plate (S10) */
  function swapIn(list,idx,kind){var s=list[idx],at=swapAt(m,kind);if(!s||!idx||at<0)return;apply(s);var it=items[at];swapped.push({from:it.food,to:s.food,group:it.group});items[at]={food:s.food,grams:s.grams||null,group:it.group,tag:"swapped",soak:soakKind(s.food)};}
  swapIn(m.swaps.protein,UI.swp,"protein");swapIn(m.swaps.base,UI.swb,"base");
  /* a change to the grain works on the planned grain item only: when that item is not on the plate as planned (swapped away), the state is
     refused by plateWhy, so no note names an item that is not on the plate (S10; final audit M1) */
  var suffix=[],grainMiss=false,cutMiss=false;ALCH.forEach(function(k){var a=m.alchemy[k];if(!a||!UI.alc[k])return;apply(a);if(a.grainAfter!=null&&m.grain&&m.grain.food){var gf=false;for(var gi=0;gi<items.length;gi++)if(items[gi].food===m.grain.food&&!items[gi].tag){gf=true;if(a.grainAfter>0)items[gi]={food:items[gi].food,grams:a.grainAfter,group:items[gi].group,tag:"changed",soak:items[gi].soak};else items.splice(gi,1);break;}if(!gf)grainMiss=true;}
    /* the food a change takes off or trims: that item, as planned (F21 to F24). Swapped away, or already moved by another change, the state is refused by plateWhy (S10) */
    if(a.cutItem){var cf=false;for(var ci=0;ci<items.length;ci++)if(items[ci].food===a.cutItem&&!items[ci].tag){cf=true;if(a.cutAfter>0)items[ci]={food:items[ci].food,grams:a.cutAfter,group:items[ci].group,tag:"changed",soak:items[ci].soak};else items.splice(ci,1);break;}if(!cf)cutMiss=true;}
    /* the food a change adds is on the list with its grams, not only in the note, so "What to serve" and the figures say the same (S10) */
    if(a.item&&a.itemGrams){var pl=plus.filter(function(q){return sameName(q.food,a.item);})[0];if(pl)pl.grams+=a.itemGrams;else plus.push({food:a.item,grams:a.itemGrams,group:addedGroup(a),tag:"added",soak:soakKind(a.item)});}
    suffix.push(a.suffix.replace(/^[(+]\s*|\)$/g,""));notes.push(a.note);if(k==="express"&&a.minutes!=null)minutes=a.minutes;});
  var base=swapAt(m,"base"),gi=base>=0?m.items[base].food:"",grainAt=items.filter(function(i){return i.food===gi||swapped.some(function(x){return x.from===gi&&x.to===i.food;});})[0]||null;
  items=items.concat(plus);
  /* the figures are the plate's plus what is on it, as the engine passed them: not floored at 0 (fix-r15, the figure rule); a combination that
     would take one below 0 is refused by composedWhy */
  ["kcal","protein","carbs","fats","fiber"].forEach(function(k){n[k]=Math.round(n[k]);});
  /* a swap is named in the title and in what is logged: "..., with tofu bhurji in place of paneer tikka" (second screen review, R2-B2 025-1) */
  var parts=swapped.map(function(x){return x.to.toLowerCase()+" in place of "+x.from.toLowerCase().replace(/,.*$/,"");}).concat(suffix.map(function(x){return x.toLowerCase();}));
  return {title:m.title+(parts.length?", with "+parts.join(", "):""),suffix:parts.length?"with "+parts.join(", "):"",n:n,notes:notes,minutes:minutes,items:items,swapped:swapped,grain:grainAt,grainMiss:grainMiss,cutMiss:cutMiss};
}
/* the plate section an added food counts in, from its checked contents: what is not said there counts as "Other" */
function addedGroup(a){var c=a.contains||[],has1=function(l){return l.some(function(t){return c.indexOf(t)>=0;});};return has1(["meat","fish","egg","dairy","soya"])?"protein":has1(["grain","wheat"])?"carbs":has1(["nuts"])?"fats":"other";}
/* the item a swap takes the place of: the first protein item, or for the base the declared grain item (the first carbohydrate item when
   none is declared); -1 when the plate has none, and then that swap is not offered */
function swapAt(m,kind){var g=m.grain&&m.grain.food,at=-1;for(var i=0;i<m.items.length;i++){var it=m.items[i];if(kind==="base"?(g?sameName(it.food,g):it.group==="carbs"):it.group==="protein"){at=i;break;}}
  /* a protein swap never takes the place of the declared grain item, also on a plate kept from an older build: two swaps on one item would
     log a plate that is not the one shown (S10; final audit M1) */
  return kind==="protein"&&at>=0&&at===swapAt(m,"base")?-1:at;}
/* what may be offered on this plate at this moment. The food on the plate and a choice already made stay; a food held back today is left out (src/v6/learn.js, swapBreaks) */
function heldFood(m,at,food,grams){return swapBreaks(m,at,food,FILE&&FILE.learn,FILE?offAt(FILE,C.meal):[],grams,C.meal);}
function openSwaps(m,kind,sel){var at=swapAt(m,kind);return at<0?[]:m.swaps[kind].map(function(s,i){return i;}).filter(function(i){return !i||i===sel||!heldFood(m,at,m.swaps[kind][i].food,m.swaps[kind][i].grams);});}
function curMeal(){var r=curRes();if(!r||!r.meals||!r.meals.length)return null;if(UI.sel>=r.meals.length)UI.sel=0;return r.meals[UI.sel];}
function clearSlot(meal){var d=DAY;commit(function(){var gone=[];EV=EV.filter(function(e){var x=dayOf(e.t)===d&&e.meal===meal&&(isMealEv(e)||e.type==="skipped");if(x)gone.push(evKey(e));return !x;});if(gone.length)EVPEND.push({gone:gone});});}   /* a clear the phone could not store is kept in EVPEND */
/* an asked plate, once the meal is logged, gives way so the logged card shows (screen review B2) */
function unAsk(){if(STORE.shown[C.meal]&&STORE.shown[C.meal].indexOf("ask|")===0)STORE.shown[C.meal]=null;}
/* the next meal still open: a later one first, then an earlier main meal, then an earlier snack; none only when all four are logged or
   skipped (second screen review, R2-B3 037: dinner logged early must not close a day whose lunch is still open) */
function nextOpen(){var i=SLOTS.indexOf(C.meal),j;for(j=i+1;j<4;j++)if(!slotOf(SLOTS[j]))return SLOTS[j];
  for(j=0;j<i;j++)if(SLOTS[j]!=="snack"&&!slotOf(SLOTS[j]))return SLOTS[j];for(j=0;j<i;j++)if(!slotOf(SLOTS[j]))return SLOTS[j];return null;}
/* the message once a meal is counted; when no meal is left open that day it stops at the first sentence (owner, 24 Dec) */
function countedLine(meal){return "Counted for "+mealName(meal).toLowerCase()+"."+(nextOpen()?" Your next meals adjust to it.":"");}
/* the meal to plan next: when under 120 kcal is left for the snack, the next main meal still open comes first (owner, 14 Nov, option survey).
   What is left for the snack is the day's kcal left after the meals eaten, less what the main meals still open after it usually take; the
   snack's own target is small by design, so it is not the test (second screen review, R2-B2 021-1). After a skipped meal on insulin or sugar
   tablets the snack is not passed over (the low-sugar safeguard). */
function planFor(meal){return planDay(profileOut(),FILE,meal,APP[meal]!=null?APP[meal]:suggestNow(meal).v,null,lateNow(meal));}
function snackRoom(){var sp=planFor("snack");if(!sp)return null;var r=sp.left.kcal;for(var j=SLOTS.indexOf("snack")+1;j<4;j++)if(!slotOf(SLOTS[j]))r-=planFor(SLOTS[j]).usual.kcal;return r;}
function nextOffer(){var nx=nextOpen();if(nx!=="snack"||!PL)return {meal:nx,low:false};
  /* "My rule" (owner, 17 Nov, option survey; docs/ux/UX-CRITERIA.md D10): the 14 Nov rule restored for everyone. Under 120 kcal left, the snack is
     passed over, with a client on medicines too, except one who skipped a meal today: the snack stays offered then (the low-sugar safeguard) */
  var room=snackRoom();if(room==null||room>=120||(lowGuard()&&FILE.today.meals.some(function(m){return m.kind==="skipped";})))return {meal:nx,low:false};
  var i=SLOTS.indexOf("snack");for(var j=i+1;j<4;j++)if(!slotOf(SLOTS[j]))return {meal:SLOTS[j],low:true};return {meal:nx,low:true};}

/* ---------- chrome ---------- */
function renderChrome(){
  $("mastdate").textContent=now.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
  var start=new Date(now.getFullYear(),0,0);$("issue").textContent="Issue No. "+Math.floor((now-start)/864e5);
  var shut=!P.done||typeof consentNeed==="function"&&consentNeed();$("myfood").hidden=shut;$("tabs").hidden=shut;
  if(P.done)$("myfoodtxt").textContent="My food: "+lab("diet",P.diet)+" · "+lab("region",P.region);
  ["plate","build","rescue"].forEach(function(v){var t=$("tab-"+v);if(UI.view===v)t.setAttribute("aria-current","page");else t.removeAttribute("aria-current");});
}
function show(v){UI.view=v;render();$("scroll").scrollTop=0;var sec=$("v-"+v);if(sec){sec.classList.remove("enter");void sec.offsetWidth;sec.classList.add("enter");}}
/* a client typing in the dish box or the ask box keeps the box and the place in it when the page is drawn again, so the phone's keyboard stays. A box that was sent no longer holds the same words and is left alone */
function typingIn(){var a=document.activeElement;return a&&(a.id==="rin"||a.id==="askin")?{a:a,v:a.value,s:a.selectionStart,e:a.selectionEnd}:null;}
function typeOn(t){var n=t&&$(t.a.id);if(!n||n===t.a||n.readOnly||n.value!==t.v||n.closest("[hidden]"))return;try{n.focus({preventScroll:true});n.setSelectionRange(t.s,t.e);}catch(e){}}
/* large phone text: the drawn letters on the plate's rim and the vine behind the words step aside, since the tabs already name the meals (release audit, F61) */
function bigText(){var a=$("app"),s=el("span");s.style.cssText="position:absolute;visibility:hidden";s.className="tz";a.appendChild(s);var z=parseFloat(getComputedStyle(s).fontSize)/10;a.removeChild(s);a.classList.toggle("bigtext",z>1.35);}
function render(){if(ATPOLICY){policyOpen();return;}   /* /privacy: the policy is the page (src/v6/policy.js) */
  var tb=typingIn();bigText();refresh();UI.drawnR=STAMP?STAMP.r:0;renderChrome();   /* the revision this screen is drawn from (act() refuses a tap on an older one) */
  ["setup","plate","build","rescue"].forEach(function(v){$("v-"+v).hidden=true;});
  if(!P.done&&!KEYCODE){$("v-setup").hidden=false;renderNoCode();return;}
  if(!P.done){$("v-setup").hidden=false;renderSetup();return;}
  if(typeof consentNeed==="function"&&consentNeed()){var cv=$("v-setup");cv.textContent="";cv.hidden=false;consentCard(cv);return;}   /* set up before the words were there: the words and the yes first, then the plates */
  $("v-setup").textContent="";   /* set-up is over: its tick boxes carry the same ids as My food's and must not stay behind it, hidden */
  var v=$("v-"+UI.view);v.hidden=false;
  if(UI.view==="plate")renderPlate();else if(UI.view==="build")renderBuild();else renderRescue();
  typeOn(tb);
  lineSync(true);   /* the not-saved line: answers in use that the phone could not store (a My food change or a finished set-up), said on every tab until a save succeeds ("Use it for now"); event changes it could not store (a log, a skip, a clear); and any other tapped change the store does not hold (round 14) */
}
/* the not-saved line at the top of the tab shown, drawn from heldNow() (round 14). With nothing held it is taken away, with the not-saved sentence in the spoken
   line (safety audit of b54d20e, c4: a later write stored the change). ins: draw it when it is missing (render and the notice after a tap; a write only takes it away) */
function lineSync(ins){var h=heldNow(),v=P.done&&UI.view?$("v-"+UI.view):null,all=document.querySelectorAll("#not-saved");
  if(!h){all.forEach(function(n){n.remove();});var sd=$("said");if(sd&&sd.textContent.indexOf(SAVEFAIL)>=0)sd.textContent=sd.textContent.split(SAVEFAIL).join("").trim();return false;}
  if(!ins)return true;all.forEach(function(n){if(!v||n.parentNode!==v)n.remove();});
  if(v&&!v.hidden&&!$("not-saved")){var ns=el("div","note err");ns.id="not-saved";ns.setAttribute("role","status");ns.appendChild(ic("info"));ns.appendChild(el("p",null,SAVEFAIL));v.insertBefore(ns,v.firstChild);}
  return true;}

/* ---------- setup: goal and food, health, body. Asked once, kept on this phone ---------- */
/* the group takes its name from the question above it (Critic round 48, c1) */
function nameOf(host,g){var h=host.querySelectorAll("h1,h2,.cap");if(h.length)g.setAttribute("aria-label",h[h.length-1].textContent);}
function tiles(host,k,isOn,set,multi,iconOf,subs){
  var g=el("div","grid2");g.setAttribute("role",multi?"group":"radiogroup");nameOf(host,g);
  OPT[k].forEach(function(o){var b=el("button","tile");b.type="button";b.id=k+"-"+o[0];b.setAttribute("role",multi?"checkbox":"radio");b.setAttribute("aria-checked",isOn(o[0])?"true":"false");
    if(iconOf)b.appendChild(ic(iconOf[o[0]]));var tx=el("span",null,o[1]);if(subs&&subs[o[0]])tx.appendChild(el("small",null,subs[o[0]]));b.appendChild(tx);
    if(multi){var tk=el("span","tick");tk.setAttribute("aria-hidden","true");if(isOn(o[0]))tk.appendChild(ic("check"));b.appendChild(tk);}   /* tick-all-that-apply tiles carry a box, ticked when on (second screen review, R2-B1 004-1) */
    b.addEventListener("click",function(){set(o[0]);});g.appendChild(b);});host.appendChild(g);
}
function choiceRow(host,k,isOn,set,cols){
  var g=el("div","choice-row");g.setAttribute("role","radiogroup");nameOf(host,g);if(cols)g.style.gridTemplateColumns="repeat("+cols+",minmax(0,1fr))";
  OPT[k].forEach(function(o){var b=btn("choice",o[1],null,k+"-"+o[0]);b.setAttribute("role","radio");b.setAttribute("aria-checked",isOn(o[0])?"true":"false");b.addEventListener("click",function(){set(o[0]);});g.appendChild(b);});
  host.appendChild(g);
}
function q(host,title,small){var d=el("div","qs");d.appendChild(el(small?"p":"h2",small?"cap":null,title));host.appendChild(d);return d;}
function goalQs(host,after){var a=q(host,"What are you working towards?");tiles(a,"goal",function(v){return P.goal===v;},function(v){P.goal=v;after();},false,GOALICON);}
function foodQs(host,after){
  var a=q(host,"What do you eat?");tiles(a,"diet",function(v){return P.diet===v;},function(v){P.diet=v;after();});
  leaveQs(host,after);
  var c=q(host,"Home food",true);choiceRow(c,"region",function(v){return P.region===v;},function(v){P.region=v;after();},4);
}
function leaveQs(host,after){
  var b=q(host,"Never give me",true),lw=el("div","lows four");lw.setAttribute("role","group");lw.setAttribute("aria-label","Never give me");
  OPT.leave.forEach(function(o){var on=P.leave.indexOf(o[0])>=0,x=btn("choice",o[1],null,"leave-"+o[0]);x.setAttribute("role","checkbox");x.setAttribute("aria-checked",on?"true":"false");
    x.addEventListener("click",function(){var i=P.leave.indexOf(o[0]);if(i>=0)P.leave.splice(i,1);else P.leave.push(o[0]);after();});lw.appendChild(x);});b.appendChild(lw);
}
/* A tick in "Anything on the health side?" (fix-r18; safety audit of 21a04a3, m5): unticking the last condition left health unset, and every request
   then answered bad_request until "None" was tapped. No condition ticked is "None of these". */
function setCond(v){
  if(v==="none"){P.conds=[];P.health="none";}else{var i=P.conds.indexOf(v);if(i>=0)P.conds.splice(i,1);else P.conds.push(v);P.health=healthOf(P.conds)||"none";}
  if(!has("diabetes"))P.meds="";
}
/* first: the set-up, where the page heading asks the question and the nutrient choice waits in My food */
function healthQs(host,after,first){
  var a=first?host:q(host,"Anything on the health side? Tick all that apply.");
  tiles(a,"health",function(v){return v==="none"?P.health==="none":has(v);},function(v){
    setCond(v);if(first&&v!=="none"&&!P.conds.length)P.health=null;after();   /* in set-up, the last tick taken off leaves the question open (Critic round 48, F3) */
    var rs=$("setup-refer");if(first)$("said").textContent=rs?rs.textContent:"";},true);
  var refer=has("kidney")||has("preg");   /* a referral asks nothing more on this step (second screen review, R2-B1 007-1) */
  if(refer){var rf=el("div","note refer");rf.id="setup-refer";rf.setAttribute("role","note");rf.appendChild(ic("shield"));rf.appendChild(el("p",null,"With "+(has("kidney")&&has("preg")?"a kidney condition and a pregnancy":has("kidney")?"a kidney condition":"a pregnancy or while breastfeeding")+", your meals are best planned with your coach and doctor, so Next Plate suggests none."));host.appendChild(rf);return;}
  if(has("diabetes")){var m=q(host,"Do you take insulin, or sugar tablets such as glimepiride or gliclazide?",true);m.appendChild(el("p","fine","These can cause low sugar when you eat less, so the plates stay steadier for you."));choiceRow(m,"meds",function(v){return P.meds===v;},function(v){P.meds=v;after();},3);}
  if(first)return;
  var b=q(host,"Want more of a nutrient?",true),lw=el("div","lows");lw.setAttribute("role","radiogroup");
  OPT.focus.forEach(function(o){var x=btn("choice",o[0]==="none"?"Nothing":o[1],null,"focus-"+o[0]);x.setAttribute("role","radio");x.setAttribute("aria-checked",P.focus===o[0]?"true":"false");x.addEventListener("click",function(){P.focus=o[0];after();});lw.appendChild(x);});b.appendChild(lw);
}
/* What a body field holds once the person has typed in it: a whole number inside the bounds the engine reads (BODYB in np-core), or 0, not given.
   Height also reads feet (5.4 = 5 ft 4 in) and inches. "said" is the line shown when the text was read another way (screen review B1). */
/* feet and inches as people type them: 5.4, 5'4, 5'4", 5 4, 5-4, 5,4, 5 ft 4 in (release audit, F30: 5'4 was read as 54 inches, 137 cm, and the day fell by 210 kcal). null when the text is no such height */
function feetRead(t){var m=/^([4-7])\s*(?:(?:'|ft\.?|feet|foot|[-,.\s])\s*(?:(\d{1,2})\s*(?:\x22|''|in\.?|inch|inches|ft\.?|feet)?)?)?$/.exec(String(t).trim().toLowerCase().replace(/[\u2018\u2019\u2032`]/g,"'").replace(/[\u201c\u201d\u2033]/g,"\u0022"));
  return m?{ft:+m[1],inch:m[2]?parseInt(m[2],10):0}:null;}
function bodyRead(k,text){
  text=String(text==null?"":text).trim();if(k==="cm")text=text.replace(/\s*(?:cms?|centimet(?:er|re)s?)\.?$/i,"");
  var inUnit=k==="cm"&&/^\d+(?:\.\d+)?\s*(?:\x22|''|in\.?|inch|inches)$/i.test(text),raw=inUnit?parseFloat(text):text?+text:0,v=Math.round(raw),said="",b=BODYB[k],fi=k==="cm"?feetRead(text):null;
  if(fi){var ft=fi.ft,inch=fi.inch;v=inch<12?Math.round(ft*30.48+inch*2.54):0;if(v)said="Read as "+ft+"\u00A0ft "+inch+"\u00A0in: "+v+"\u00A0cm.";}
  else if(k==="cm"&&raw>=48&&raw<60&&!inUnit)v=0;   /* 54 could be 5 ft 4 or 54 inches: it is asked for again, never guessed */
  else if(k==="cm"&&raw>=48&&raw<=84){v=Math.round(raw*2.54);said="Read as "+Math.round(raw)+"\u00A0inches: "+v+"\u00A0cm.";}
  var good=isFinite(v)&&v>=b[0]&&v<=b[1];
  return {v:good?v:0,good:good,said:good?said:""};
}
var bodyGate=function(){};
function bodyQs(host,after){
  var a=q(host,"For your targets");a.appendChild(el("p","fine","Calories and protein for each meal are worked out from these. Give all three. If you leave all three empty, plates have no calorie or protein target."));
  choiceRow(a,"sex",function(v){return P.sex===v;},function(v){P.sex=v;after();},2);
  var f=el("div","fields"),msgs=[];
  [["age","Age (years)","years"],["cm","Height (cm)","cm or ft"],["kg","Weight (kg)","kg"]].forEach(function(x){
    var l=el("label");l.appendChild(el("span","cap",x[1]));var i=el("input");i.type=x[0]==="cm"?"text":"number";i.inputMode="numeric";if(x[0]!=="cm"){i.min=String(BODYB[x[0]][0]);i.max=String(BODYB[x[0]][1]);}else{i.maxLength=16;i.autocomplete="off";}i.id="body-"+x[0];i.placeholder=x[2];if(P[x[0]])i.value=String(P[x[0]]);
    if(x[0]==="cm")i.inputMode="decimal";   /* a text field, so 5'4 reaches bodyRead(): a number field hands over nothing for it */
    i.addEventListener("input",function(){gate();});   /* the line and the button follow the typing (Critic r21 F4) */
    /* height also reads feet (5.4 = 5 ft 4 in) and inches; a value out of range stays, with a line saying what to type (screen review B1) */
    i.addEventListener("change",function(){var r=bodyRead(x[0],i.value),b=BODYB[x[0]];
      P[x[0]]=r.v;if(r.good&&r.said)i.value=String(r.v);gate();
      msg.textContent=!i.value?"":!r.good?(x[0]==="cm"?"Type your height in cm, for example 162, or in feet, for example 5.4.":x[0]==="age"&&+i.value>0&&+i.value<b[0]?"For adults, 18 and over.":x[1].replace(/ \(.*/,"")+" between "+b[0]+" and "+b[1]+" "+x[2]+", please."):r.said;
      msg.className=r.good?"fine":"fine err";gate();after(true);});   /* read again now that the figure's own line is on screen: one reason is said, not two */
    var msg=el("p","fine");msg.setAttribute("aria-live","polite");msg.id="body-"+x[0]+"-msg";i.setAttribute("aria-describedby",msg.id);l.appendChild(i);f.appendChild(l);msgs.push(msg);});
  /* a field's own message spans the whole row under the three boxes, never one box's width (Critic r21 F5, second part); legible.css gives it the row */
  msgs.forEach(function(m){f.appendChild(m);});
  a.appendChild(f);
  /* one plain line says which figure is missing; the step cannot be finished while one or two are filled (the button is off), and it updates as the person types */
  var nd=el("p","fine err");nd.id="body-need";nd.tabIndex=-1;nd.setAttribute("aria-live","polite");a.appendChild(nd);
  /* while one or two figures are given, My food's Done stays tappable (aria-disabled) and a tap on it takes the person to the reason (F8) */
  function gate(){var n=bodyNeed();nd.textContent=n?n.line:"";nd.hidden=!(n&&n.line);var held=!!n,g=$("sheet-done");
    if(g){g.setAttribute("aria-disabled",held?"true":"false");g.style.opacity=held?".5":"";}}
  bodyGate=gate;gate();
  var b=el("div","qs act");b.appendChild(el("p","cap","Activity"));tiles(b,"act",function(v){return P.act===v;},function(v){P.act=v;after();});a.appendChild(b);
}
/* whether set-up can be finished, read live: the button's look and its tap both call this */
function setupOK(){return !!P.diet&&!!P.region&&!!P.health&&(has("kidney")||has("preg")||!has("diabetes")||!!P.meds);}
/* WhatsApp and some other apps open links in a browser of their own, and what is kept there is not found again in Chrome or Safari (F70). Before any answer is given, the first step says so and gives the way out.
   "android": an app's own browser on Android; "ios": the same on an iPhone; "": nothing to say (on Android a link from WhatsApp opens in Chrome itself or shares its storage) */
function inAppKind(){var u=navigator.userAgent||"",ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1,wa=/\bWhatsApp\b/.test(u),app=/\b(?:FB_IAB|FBAN|FBAV|Instagram)\b/.test(u);
  if(/Android/.test(u))return wa||app||/;\s*wv\)|\bVersion\/4\.0\b.*Chrome\//.test(u)?"android":"";
  if(!ios||navigator.standalone)return "";return wa||app||!/Safari\//.test(u)?"ios":"";}
function myLink(){return location.origin+location.pathname+"#k="+encodeURIComponent(KEYCODE);}
function browserCard(host){var k=KEYCODE?inAppKind():"";if(!k)return;var c=el("div","confirm"),chrome=k==="android";c.id="browser-card";c.setAttribute("role","note");
  c.appendChild(el("p",null,chrome?"First open this page in Chrome: tap the three dots at the top, then Open in Chrome. Or copy your link and paste it there. Your answers stay in the browser you start in.":"Open in Safari before you start. Your answers stay in the browser you start in."));
  var r=el("div","pick-acts"),cp=btn("btn","Copy my link",null,"copy-link"),say=function(t){$("said").textContent=t;};
  cp.addEventListener("click",function(){var done=function(){var t="Link copied. Paste it in "+(chrome?"Chrome":"Safari")+".";if(!$("copy-note")){var n=el("p",null,t);n.id="copy-note";c.appendChild(n);}say(t);},
      show=function(){if($("link-text"))return;var i=el("input");i.id="link-text";i.readOnly=true;i.value=myLink();i.setAttribute("aria-label","Your link");c.appendChild(i);i.focus();i.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}if(ok){c.removeChild(i);done();}else say("Hold the link to copy it.");};
    try{navigator.clipboard.writeText(myLink()).then(done,show);}catch(e){show();}});
  r.appendChild(cp);c.appendChild(r);host.appendChild(c);}
/* "I agree" (F33): in set-up the yes is the last button, with the full words open above it and one short line under it (Gemini's notice check, 1 Jan 2027, in place of "Read more"); nothing is kept or sent before it. A phone set up earlier gets the card below, and one that said yes to earlier words is told on top what changed. Asked again when the words change (PARAM.consent.v). Off while the words are empty. The yes is kept on this phone; "Remove my data" takes it away */
var OKKEY="np6ok",OKMEM=0;
function consentWas(){try{return (JSON.parse(localStorage.getItem(OKKEY)||"null")||{}).v;}catch(e){return null;}}
function consentNeed(){if(typeof consentOn!=="function"||!consentOn())return false;return consentWas()!==PARAM.consent.v&&OKMEM!==PARAM.consent.v;}
/* the words, the last paragraph with the Privacy Policy link and who to write to in it. below: "Remove my data" stands under them */
function consentWords(host,below){var w=PARAM.consent.words,u=consentPolicy();w.forEach(function(t,i){var p=rich(el("p"),t.replace("{below}",below?" or below":""));
  if(i===w.length-1){p.appendChild(document.createTextNode(" "));if(u){p.appendChild(policyLink(u));p.appendChild(document.createTextNode(". "));}contactLine(p);}host.appendChild(p);});}
/* who to write to; the email can be tapped, as in the Privacy Policy (Gemini, fourth check, 2 Jan 2027) */
function contactLine(p){var t=consentContact(),e=consentOwner()?PARAM.consent.owner.email:"",i=e?t.lastIndexOf(e):-1;if(i<0){p.appendChild(document.createTextNode(t));return;}
  p.appendChild(document.createTextNode(t.slice(0,i)));p.appendChild(mailLink(e.trim()));p.appendChild(document.createTextNode(t.slice(i+e.length)));}
function policyLink(u){var a=el("a","policy-link","Privacy Policy");a.href=u;if(u==="/privacy")a.addEventListener("click",function(e){e.preventDefault();policyOpen();});else{a.target="_blank";a.rel="noopener";}return a;}
function consentYes(){if(!consentNeed())return;try{localStorage.setItem(OKKEY,JSON.stringify({v:PARAM.consent.v,at:Date.now()}));}catch(e){OKMEM=PARAM.consent.v;}}
function consentCard(v){if(typeof consentOn!=="function"||!consentOn())return;var c=el("div","confirm"),need=consentNeed(),x=btn("choice",PARAM.consent.agree,null,"agree");c.id="agree-card";var ch=need&&PARAM.consent.changed[consentWas()];if(ch){var cl=el("p",null,ch);cl.id="agree-changed";c.appendChild(cl);}consentWords(c,need);
  x.setAttribute("role","checkbox");x.setAttribute("aria-checked",need?"false":"true");
  x.addEventListener("click",function(){UI.wipe=false;consentYes();render();var y=$("agree");if(y)y.focus({preventScroll:true});});
  c.appendChild(x);v.appendChild(c);if(need)wipeBox(v,render);}
/* "Remove my data" and its question: in My food, and under the words on a phone that has yet to say yes to them (Critic round 76, F1) */
function wipeBox(host,redraw){
  if(!UI.wipe){var wb=btn("btn danger-link","Remove my data from this phone",null,"wipe");wb.addEventListener("click",function(){UI.wipe=true;redraw();var x=$("wipe-keep");if(x)x.focus({preventScroll:true});});host.appendChild(wb);}
  else{var cf=el("div","confirm");cf.setAttribute("role","alertdialog");cf.setAttribute("aria-labelledby","wipe-q");var q=el("p",null,"Remove your answers, your food record and today's plates from this phone? This cannot be undone.");q.id="wipe-q";cf.appendChild(q);
    var kr=el("div","pick-acts"),kp=btn("btn","Keep my data",null,"wipe-keep"),rm=btn("btn danger","Remove my data",null,"wipe-yes");
    kp.addEventListener("click",function(){UI.wipe=false;redraw();});
    rm.addEventListener("click",function(){try{var es={e:Date.now().toString(36)+Math.random().toString(36).slice(2,8),r:0};   /* a new epoch: every other tab of the page reloads and writes nothing back */
      localStorage.removeItem("np6");localStorage.removeItem("np5");localStorage.removeItem(MEDSKEY);localStorage.removeItem(KPKEY);localStorage.removeItem(OKKEY);localStorage.removeItem("np6id");sessionStorage.clear();sessionStorage.setItem("np-removed","1");localStorage.setItem("np6",JSON.stringify(KEYCODE?{k:KEYCODE,s:es}:{s:es}));}catch(e){}STOREGONE=true;location.replace(location.pathname);});
    add(kr,kp,rm);cf.appendChild(kr);host.appendChild(cf);}
  if(UI.wipe)setTimeout(function(){var q=$("wipe-q");if(q)q.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"});},40);}
/* one question at a time (owner, 27 Dec, option survey "One question at a time (Recommended)"): a tap answers and moves on. Goal starts at "Hold steady"; goal, nutrient,
   age, height, weight and activity are in My food, and the first plate has a line that opens them */
function setupGo(n){UI.step=n;linkOff();render();$("scroll").scrollTop=0;var h=$("setup-h");if(h)h.focus({preventScroll:true});tapRest();}
/* the second tap of a double tap never answers the next page, nor stops the first plate (Critic round 48 and 49, F1): for half a second after a set-up page changes the app takes no tap */
function tapRest(){var a=$("app");a.style.pointerEvents="none";clearTimeout(UI.tapT);UI.tapT=setTimeout(function(){a.style.pointerEvents="";},500);}
function setupEnd(){if(!setupOK())return;   /* read live at the tap (Critic r21 F1) */
  if(typeof consentOn==="function"&&consentOn())consentYes();if(!P.goal)P.goal="hold";P.done=true;
  var sv=commit(null,{whole:true});if(sv===false){if(STOREGONE)return;UI.unsaved=true;}else UI.unsaved=false;show("plate");tapRest();}   /* a set-up the phone could not store is used for this page's life, as a My food change is (round 11, owner, 29 Nov: "Use it for now (Recommended)" applied to set-up; safety audit of f74d3f2, B1) */
function renderSetup(){
  var v=$("v-setup"),s=UI.step,ask=typeof consentOn==="function"&&consentOn(),h=el("h1","setup-h",["What do you eat?","Where is your home food from?","Any of these?"][s]);v.textContent="";h.id="setup-h";h.tabIndex=-1;
  if(s===0&&REMOVED){var said=el("p","said-ok","Your data was removed from this phone.");said.id="setup-said";v.appendChild(said);}   /* screen review B1, B3 */
  if(s===0)browserCard(v);
  v.appendChild(h);
  function again(){var id=document.activeElement&&document.activeElement.id;render();var x=id&&$(id);if(x)x.focus({preventScroll:true});}
  if(s===0){tiles(v,"diet",function(x){return P.diet===x;},function(x){P.diet=x;setupGo(1);});return;}
  if(s===1)tiles(v,"region",function(x){return P.region===x;},function(x){P.region=x;setupGo(2);});
  else{
    healthQs(v,again,true);var refer=has("kidney")||has("preg"),ok=setupOK();if(!refer)leaveQs(v,again);
    if(ask){var w=el("div","words-full");w.id="agree-words";consentWords(w);v.appendChild(w);}
    var go=btn("btn primary wide",ask?PARAM.consent.agree:refer?"Continue":"Show my plate",null,"setup-next");if(!ok){go.disabled=true;go.style.opacity=".5";}
    go.addEventListener("click",setupEnd);v.appendChild(go);
    if(!ok)v.appendChild(el("p","fine",P.health?"Answer the medicine question to go on.":"Tap what applies, or None of these, to go on."));
    if(ask){var p=el("p","fine disc agree-line",PARAM.consent.short);p.id="agree-line";go.setAttribute("aria-describedby","agree-line");v.appendChild(p);}}
  var bk=btn("linkbtn setup-back","Back",null,"setup-back");bk.addEventListener("click",function(){setupGo(UI.step-1);});v.appendChild(bk);
}
/* a phone that never opened the coach's link (no code in the address, none kept) is told so before set-up, on the card the plate shows
   for a missing code (owner, 14 Nov, option survey); a phone that opened the link once keeps its code and goes on as before */
function renderNoCode(){var v=$("v-setup");v.textContent="";var c=el("div","empty-card err"),i=el("span","safe-ic");i.appendChild(ic("info"));c.id="no-code";
  add(c,i,el("h2",null,ERRS.bad_key),el("p",null,LOSTIT));v.appendChild(c);}
/* a phone that holds a partial body (set-up finished before this rule) shows this where the plates, Builder and Rescue would be, and the body step opens once */
function bodyCard(withLog){var nd=bodyNeed(),c=el("div","empty-card"),i=el("span","safe-ic");i.appendChild(ic("info"));c.id="body-card";
  add(c,i,el("h2",null,nd.line),el("p",null,"Your plates, swaps and Rescue are sized from your age, height and weight. If you leave all three empty, plates are planned at the usual sizes."));
  var b=btn("btn primary","Add my "+nd.names,null,"add-body-missing");b.addEventListener("click",function(){openSheet("food",nd.at);});c.appendChild(b);
  if(withLog&&!slotOf(C.meal)){c.appendChild(el("p","fine","You can still log this meal."));c.appendChild(logRow());}   /* "Keep log" (owner, 22 Nov): the log needs no body figure, so on the Plate tab it stays one tap away (Critic r21 F2) */
  if(!UI.bodyOpened&&!UI.sheet){UI.bodyOpened=true;setTimeout(function(){var n2=bodyNeed();if(n2&&!UI.sheet)openSheet("food",n2.at);},0);}
  return c;}
/* (round 20; safety audit of c2ec18a, m17 and O7; owner, 2 Dec, "Keep it, read from today's stored text (Recommended)"; round 21: owner, Dec 2026, decision (a),
   the line stays until 4 am) a kidney or pregnancy card keeps the line to get help now, as plan() does (S7: an urgent sign typed with a kidney or pregnancy set-up gets
   the line first), when a text the client typed TODAY had an urgent sign: np6's day store holds one flag, store.urg, never page memory. It is written by urgStore() in
   api(), in the tap's own run, for text the client typed (the ask box, the dish box, the log box and the answer to the one-tap question; api()'s typed mark, which a
   re-ask the page makes itself does not carry on Plate and the log), as a write that carries no held Your day choice (commit's self write). A text is read as a kidney
   or pregnancy set-up would read it (the "yes" reading, with the set-up's medicine answer: S7's insulin-profile default, round 21 m21):
     true    a complete urgent sign was typed today (the urgent card on the client's own set-up). It stays until 4 am: a later text that gets neither the line nor the
             question does not clear it, nor does "No" to the one-tap question (safety audit of 4acaf3a, O8 and m19 to m22)
     "ask"   the one-tap question was raised today and not answered "No". "No" to it clears this one (that question's line), a complete urgent sign makes it true,
             and a later plain text leaves it
   It lives in the day's store, so the 4 am change clears it with the day's plates (refresh(); adopt() takes a store of another day as empty), a reload reads it back the
   same day, and another tab's store brings its own. A read that failed writes nothing (commit()); a write the page makes by itself never carries a change to it (only
   api() sets it, after a tap). pr: the profile the typed referral read; unwell: the client's answer to the one-tap question ("no" clears "ask") */
function urgStore(tx,tr,pr,unwell){if(typeof STORE!=="object"||!STORE)return;var cur=STORE.urg===true||STORE.urg==="ask"?STORE.urg:undefined,nv=cur,v=!!tr&&(tr.status==="ask_unwell"||!!tr.urgent);
  if(v){var r=typeof typedReferral==="function"?typedReferral(tx,{health:"kidney",conds:["kidney"],meds:pr&&pr.meds},"yes"):null;v=!!(r&&r.urgent);}
  if(v)nv=tr.urgent||cur===true?true:"ask";else if(unwell==="no"&&cur==="ask")nv=undefined;   /* otherwise the flag stays as stored (decision (a)) */
  if(nv===cur||typeof READFAIL!=="undefined"&&READFAIL||typeof STOREGONE!=="undefined"&&STOREGONE)return;
  var had=false,prev;if(!commit(function(){had=true;prev=STORE.urg;if(nv)STORE.urg=nv;else delete STORE.urg;},{self:true})&&had){if(prev===true||prev==="ask")STORE.urg=prev;else delete STORE.urg;}}   /* a write that fails leaves the flag as the store holds it: never page memory, and no later write can carry it */
function blockedUrgent(){return !!(STORE&&(STORE.urg===true||STORE.urg==="ask")&&STORE.day===dayOf(Date.now()));}   /* the day as the clock reads it now, so an open page past 4 am shows no line before refresh() runs */
function blockedCard(){
  var c=el("div","empty-card"),i=el("span","safe-ic");i.appendChild(ic("shield"));
  if(blockedUrgent()){c.id="blocked-urgent";c.appendChild(i);i=null;c.appendChild(el("h2","urgent",URGENTLINE));}
  add(c,i,el("h2",null,"Plan your meals with your coach and doctor"),el("p",null,"You said "+(has("kidney")&&has("preg")?"you have a kidney condition and are pregnant or breastfeeding.":has("preg")?"you are pregnant or breastfeeding.":"you have a kidney condition.")+" For this, your meals are best planned with your coach and doctor, so Next Plate suggests none for now."));
  var b=btn("btn","Change my answers",null,null);b.addEventListener("click",function(){openSheet("food",has("kidney")?"health-kidney":"health-preg");});c.appendChild(b);return c;
}

/* ---------- 01 Today ---------- */
function directiveCard(host){
  if(!PL){var n=el("p","tip");n.appendChild(el("b",null,"Add your "+bodyMissing().text+". "));n.appendChild(document.createTextNode("Then every meal gets a calorie and protein target that follows your day."));
    if(!$("not-sized")){var b=btn("linkbtn","Add them now",null,"add-body");b.addEventListener("click",function(){openSheet("food",bodyMissing().at);});n.appendChild(b);}host.appendChild(n);return;}   /* one link per screen: the note above the plate has it (R2-B1 015-1) */
  var meal=C.meal,pl=PL,hk=HOOKS,done=false;
  if(slotOf(meal)){var nx=nextOffer().meal;if(nx){meal=nx;pl=planFor(nx);hk=hooksFor(profileOut(),FILE,{meal:nx,hour:null,mode:C.mode},pl);}else done=true;}
  var txt=directive(profileOut(),pl,hk,meal,done).replace(/^Today: about/,"About");
  var d=el("p","tip directive");d.id="directive";d.appendChild(el("b",null,"Today. "));d.appendChild(document.createTextNode(txt));
  var how=btn("linkbtn","How these numbers are worked out",null,"how");how.addEventListener("click",function(){openSheet("targets");});d.appendChild(how);host.appendChild(d);
}
function ctxBlock(host){
  var t=FILE.today,dt=PL?PL.day:null,tl=el("div","tiles");
  function tile(cap,val,unit,frac,nc){var d=el("div","tile2 n-"+nc);d.appendChild(el("p","cap",cap));var v=el("span","v");v.appendChild(val);if(unit)v.appendChild(el("small",null,unit));d.appendChild(v);
    if(frac!=null){var b=el("div","bar"),i=el("i");i.style.width=Math.min(100,Math.round(frac*100))+"%";b.appendChild(i);d.appendChild(b);}return d;}
  tl.appendChild(tile("Protein today",tw("t-p",Math.round(t.protein)),dt?" / "+dt.protein+" g":" g",dt?t.protein/dt.protein:null,"pro"));
  tl.appendChild(tile("Energy today",tw("t-k",Math.round(t.kcal)),dt?" / "+dt.kcal+"\u00A0kcal":" kcal",dt?t.kcal/dt.kcal:null,"ink"));
  tl.appendChild(tile("Fibre today",tw("t-f",Math.round(t.fiber)),dt&&dt.fiber?" / "+dt.fiber+" g":" g",dt&&dt.fiber?t.fiber/dt.fiber:null,"veg"));
  host.appendChild(tl);
  var rail=el("div","rail"),sg=suggestNow(),ap=appetite();
  function pill(key,icon,label,value){var b=el("button","pillsel");b.type="button";b.id="dial-"+key;b.setAttribute("aria-expanded",UI.open===key?"true":"false");b.appendChild(ic(icon));if(label)b.appendChild(el("span",null,label));b.appendChild(el("b",null,value));b.appendChild(ic("chevd"));
    b.addEventListener("click",function(){UI.open=UI.open===key?"":key;render();});return b;}
  add(rail,pill("goal",GOALICON[P.goal],"",lab("goal",P.goal)),pill("mode",MODEICON[C.mode],"",lab("mode",C.mode)),pill("appetite","flame","Appetite",ap+"/10"),pill("cuisine","thali","",lab("cuisine",C.cuisine)),
    pill("mood",MOODICON[C.mood],C.mood==="best"?"Mood":"",lab("mood",C.mood))   /* "No preference" says what it is about (Critic round 36) */,pill("cook",C.prep==="out"?"store":"pan","",(C.prep==="out"?"Ordering":"Cooking")+" · "+(C.oil==="min"?"less oil":"usual oil")),
    pill("focus","target","More of",P.focus==="none"?"no nutrient":lab("focus",P.focus)));
  host.appendChild(rail);
  /* the open setting's panel goes right under its pill, with the question it answers (second screen review, R2-B2 027-1) */
  var pan=el("div","panel"),HOST=host;host=pan;
  function title(t,sub){var c=el("p","cap",t);pan.appendChild(c);if(sub)pan.appendChild(el("p","fine",sub));pan.setAttribute("role","group");pan.setAttribute("aria-label",t);}
  function changed(what){STORE.shown[C.meal]=null;if(!medsHeld())UI.err="";UI.open="";UI.stopped="";UI.moved=what||"setting";commit(null,{pick:["goal","focus"]});render();var rk=$("remake");if(rk&&!heldNow())rk.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"});}   /* the next step, Plan my plates, comes into view; a change the store does not hold leaves the not-saved line at the top in view (round 14) */
  function radios(list,isOn,set,iconOf,cls){var g=el("div",cls||"grid2");g.setAttribute("role","radiogroup");
    list.forEach(function(o){var b=el("button",cls==="choice-row"||cls==="lows"?"choice":"tile");b.type="button";b.id=o.id;b.setAttribute("role","radio");b.setAttribute("aria-checked",isOn(o.v)?"true":"false");if(iconOf)b.appendChild(ic(iconOf(o.v)));var tx=el("span",null,o.t);if(o.s)tx.appendChild(el("small",null,o.s));b.appendChild(tx);
      b.addEventListener("click",function(){if(storeCheck()===false)return;set(o.v);});g.appendChild(b);});host.appendChild(g);}   /* the store is read before the one change is made (owner, 24 Nov) */
  var TT={goal:["Your goal","Changes your targets for the whole day."],mode:["What kind of day is it?"],cuisine:["What food today?"],mood:["What do you feel like?"],cook:["Cook or order"],focus:["Which nutrient do you want more of?","This changes My food too."]};
  if(TT[UI.open])title(TT[UI.open][0],TT[UI.open][1]);
  if(UI.open==="goal")radios(OPT.goal.map(function(o){return {id:"goal-"+o[0],v:o[0],t:o[1]};}),function(v){return P.goal===v;},function(v){P.goal=v;changed();},function(v){return GOALICON[v];});
  if(UI.open==="mode")radios(OPT.mode.map(function(o){return {id:"mode-"+o[0],v:o[0],t:o[1],s:{active:"A long walk or housework"}[o[0]]};}),function(v){return C.mode===v;},function(v){C.mode=v;UI.ratio=null;changed();},function(v){return MODEICON[v];});
  if(UI.open==="cuisine")radios(OPT.cuisine.map(function(o){return {id:"cuisine-"+o[0],v:o[0],t:o[1]};}),function(v){return C.cuisine===v;},function(v){C.cuisine=v;changed();},null,"lows");   /* the labels wrap, so a long region name stays inside its pill (R2-B2 030-1) */
  if(UI.open==="mood")radios(OPT.mood.map(function(o){return {id:"mood-"+o[0],v:o[0],t:o[1]};}),function(v){return C.mood===v;},function(v){C.mood=v;changed();},function(v){return MOODICON[v];});
  if(UI.open==="focus")radios(OPT.focus.map(function(o){return {id:"focus-"+o[0],v:o[0],t:o[0]==="none"?"Nothing":o[1]};}),function(v){return P.focus===v;},function(v){P.focus=v;changed();},null,"lows");
  if(UI.open==="cook"){radios(OPT.prep.map(function(o){return {id:"prep-"+o[0],v:o[0],t:o[1]};}),function(v){return C.prep===v;},function(v){C.prep=v;changed();},function(v){return v==="out"?"store":"pan";});
    pan.appendChild(el("p","cap","Oil"));radios(OPT.oil.map(function(o){return {id:"oil-"+o[0],v:o[0],t:o[1]};}),function(v){return C.oil===v;},function(v){C.oil=v;changed();},function(v){return v==="min"?"leaf":"flame";});}
  if(UI.open==="appetite"){
    var sl=el("div","slide"),sh=el("div","slide-h"),sv=el("p","slide-v");sv.appendChild(el("b",null,String(ap)));sv.appendChild(document.createTextNode(" of 10"+(PL&&!medsHeld()?" · about "+PL.target.kcal+"\u00A0kcal":"")));   /* no meal figure under the hold ("Hide all three") */
    add(sh,el("span",null,"A little"),el("span",null,"Very hungry"));sl.appendChild(el("p","cap","How hungry are you for "+mealName(C.meal).toLowerCase()+"?"));sl.appendChild(sv);
    var r=el("input");r.type="range";r.min="1";r.max="10";r.value=String(ap);r.id="appetite";r.setAttribute("aria-label","Appetite, 1 to 10");r.style.setProperty("--fill",((ap-1)/9*100)+"%");
    r.addEventListener("input",function(){r.style.setProperty("--fill",((+r.value-1)/9*100)+"%");sv.firstChild.textContent=r.value;});
    r.addEventListener("change",function(){if(storeCheck()===false)return;APP[C.meal]=+r.value;changed("appetite");});
    add(sl,r,sh,el("p","tsub",APP[C.meal]==null&&sg.why?"Set for you: "+sg.why+". Move it if that's not how you feel.":"Moves this meal's calorie target."));host.appendChild(sl);}
  host=HOST;if(pan.firstChild){var ob=$("dial-"+UI.open);if(ob&&ob.parentNode===rail)rail.insertBefore(pan,ob.nextSibling);else host.appendChild(pan);}
}
function choices(host){
  var ms=el("div","meals");ms.setAttribute("role","radiogroup");ms.setAttribute("aria-label","Meal");
  MEALS.forEach(function(m){var b=el("button","meal");b.type="button";b.id="meal-"+m[0];b.setAttribute("role","radio");b.setAttribute("aria-checked",C.meal===m[0]?"true":"false");var s=slotOf(m[0]);
    b.appendChild(ic(m[2]));b.appendChild(el("span",null,m[1]+(s&&s.kind!=="skipped"?" ✓":"")));if(s&&s.kind==="skipped"){var sx=ic("x");sx.classList.add("skipx");b.appendChild(sx);}   /* a skipped meal shows the mark of "Skipped it", not a dash (R2-B2 021-2) */if(s)b.setAttribute("aria-label",m[1]+(s.kind==="skipped"?", skipped":", logged"));if(m[0]===CLOCK&&!s){var d=el("i","now");d.setAttribute("aria-label","now");b.appendChild(d);}
    b.addEventListener("click",function(){if(C.meal===m[0])return;C.meal=m[0];UI.sel=0;UI.alc={};UI.swp=0;UI.swb=0;if(!medsHeld())UI.err="";UI.fresh=true;UI.open="";render();});ms.appendChild(b);});
  host.appendChild(ms);var on=$("meal-"+C.meal),see=function(){var end=on.offsetLeft+on.offsetWidth-ms.clientWidth;if(end>ms.scrollLeft)ms.scrollLeft=end;};if(on){see();if(window.ResizeObserver)new ResizeObserver(see).observe(on);}   /* large text and three marks: the row slides, and the chosen meal is in view, also when the text grows later (Critic round 47, c4) */
}
/* a wait line whose animated dots stay on the line of its last word (screen review B4, B5) */
function waitLine(text){var p=el("p","ans-read wait"),k=text.lastIndexOf(" ");p.appendChild(document.createTextNode(text.slice(0,k+1)));p.appendChild(el("span","lw",text.slice(k+1)));return p;}
function waitCard(text,label,noHooks,more){
  var c=el("article","plate wait"),h=el("div","hero"),band=el("div","band");band.appendChild(vine(false));band.appendChild(vine(true));h.appendChild(band);
  var main=el("div","hero-main");main.appendChild(thali([],0,label||"Your plate is being planned",C.meal));var tx=el("div");tx.appendChild(waitLine(text));tx.appendChild(el("p","tsub","It can take a minute or so."+(more?" "+more:"")));
  var ht=noHooks?[]:hooksSaid(HOOKS.map(function(h){return h.id;}).filter(function(id){return id!=="home_usual"||UI.busy!=="ask";}),C.meal,HOOKS.reduce(function(a,h){a[h.id]=h.tag;return a;},{})).slice(0,3);
  if(ht.length)tx.appendChild(el("p","planned","Planned around: "+ht.join("\u00A0· ")));main.appendChild(tx);h.appendChild(main);c.appendChild(h);return c;
}
function loggedCard(s){
  var c=el("article","card logged"),nm=mealName(s.meal),kind={had:"from your plates",other:"your own meal",rescued:"eaten out",ordered:"ordered from the menu",skipped:"skipped"}[s.kind];
  if(s.kind!=="skipped")c.appendChild(el("p","cap",nm+" · "+kind));   /* "Skipped lunch" names the meal itself: the low-sugar warning starts higher on a small phone (Critic round 46, c1) */
  if(s.kind==="skipped"){c.appendChild(el("h3","dish","Skipped "+nm.toLowerCase()));
    /* the low-sugar warning reads from the answers, not the targets, so it shows without height and weight too (screen review B2); it leads, as a note */
    if(lowGuard()){var w=el("div","note");w.setAttribute("role","note");w.appendChild(ic("info"));w.appendChild(el("p",null,MEDSWARN));c.appendChild(w);}
    c.appendChild(el("p","tsub",PL?"The rest of the day adjusts. No meal is asked to make up for it in one sitting.":"Add your age, height and weight so the rest of the day can adjust."));}   /* without targets nothing adjusts (R2-B3 038-1) */
  else{c.appendChild(el("h3","dish",s.title));var p=el("p","tsub");p.appendChild(document.createTextNode("≈\u00A0"+Math.round(s.kcal)+"\u00A0kcal · "+Math.round(s.protein)+"\u00A0g protein"));c.appendChild(p);}
  var row=el("div","pick-acts"),ch=btn("btn","Reopen "+nm.toLowerCase(),null,"slot-change");ch.addEventListener("click",act(null,function(){clearSlot(s.meal);STORE.shown[s.meal]=STORE.shown[s.meal]||null;render();toast(nm+" reopened.");}));row.appendChild(ch);
  /* on a partial body nothing can be planned (no request leaves the phone), so "Plan snack" is not offered: the body card under this one carries the next step, and the meal chips above reach another meal's log (Critic r21 follow-up) */
  var held=P.done&&(!!bodyNeed()||kpHeld()),nf=held?{meal:"",low:false}:nextOffer(),nx=nf.meal;if(nf.low){var lw=el("p","tsub","Little is left for a snack today.");lw.id="snack-low";c.appendChild(lw);}
  if(nx){var go=btn(medsHeld()?"btn":"btn primary","Plan "+mealName(nx).toLowerCase(),"chev","slot-next");   /* under the hold "Add it in My food" is the one primary button (Critic round 44, c2) */go.addEventListener("click",function(){pickMeal(nx);render();$("scroll").scrollTop=0;});row.appendChild(go);}
  c.appendChild(row);return c;
}
function heroCard(m,v,r){
  var n=v.n,rs=riseOf(n,null),tg=PL?PL.target:null,fit=fitOf(n,tg),card=el("article","plate"+(UI.fresh?" fresh":""));card.id="plate-card";
  var h=el("div","hero"),top=el("div","hero-top");
  function chip(t,cls,icon){var c=el("span","hchip"+(cls?" "+cls:""));if(icon)c.appendChild(ic(icon));c.appendChild(el("span",null,t));return c;}
  top.appendChild(chip(lab("diet",P.diet),"fit","check"));
  P.leave.forEach(function(k){top.appendChild(chip("No "+lab("leave",k).toLowerCase(),"fit","check"));});
  /* "Close to your target" in place of "Fit", on the plate, the menu orders and Rescue (owner, 14 Nov, option survey) */
  if(fit!=null)top.appendChild(chip("Close to your target: "+fit+"\u00A0/\u00A0100","fit","target"));
  top.appendChild(chip(v.minutes>0?v.minutes+"\u00A0min":(C.prep==="out"?"Order it":"Ready"),"time","clock"));
  var main=el("div","hero-main"),txt=el("div");
  var pb=el("div","platebox");pb.appendChild(thali(v.items,0,"Your "+mealName(C.meal).toLowerCase()+" plate: "+v.items.map(function(i){return i.food;}).join(", "),C.meal));main.appendChild(pb);
  h.appendChild(sprig("hero-sprig"));var band=el("div","band");band.appendChild(vine(false));band.appendChild(vine(true));h.appendChild(band);
  var vw=vegWord(shares(v.items).veg),sc=el("span","scribble");sc.textContent=vw==="None"?"no veg here yet":vw.toLowerCase()+(vw==="A little"?" veg on":" of")+" the plate"+(vw==="A little"?"":" is veg");pb.appendChild(sc);
  var gb=gramsBy(v.items),lg=el("ul","prlegend");lg.setAttribute("aria-hidden","true");
  NUTORDER.forEach(function(k){if(!gb[k])return;var li=el("li","n-"+NUTC[k]);add(li,el("i"),el("span",null,NUTNAME[k]),el("b",null,gb[k]+" g"));lg.appendChild(li);});
  if(lg.firstChild)txt.appendChild(lg);
  /* taste words and pairing lines that speak of a food swapped off the plate are not shown (R2-B2 025-1); a new main protein changes the taste */
  var gone=[];(v.swapped||[]).forEach(function(x){gone=gone.concat(String(x.from).toLowerCase().match(/[a-z]{4,}/g)||[]);if(x.group==="protein"&&/tikka|tandoori|kebab|grill|roast|bake|charr/i.test(x.from))gone.push("marinade","marinated");});
  function speaksOf(t){t=String(t).toLowerCase();return gone.some(function(w){return new RegExp("\\b"+w+"\\b").test(t);});}
  var protSwap=(v.swapped||[]).some(function(x){return x.group==="protein";}),tastes=protSwap?[]:(m.taste||[]).filter(function(w){return !speaksOf(w);});
  if(tastes.length){var ts=el("p","taste");ts.setAttribute("aria-label","Tastes "+tastes.join(", "));tastes.forEach(function(w){ts.appendChild(el("span",null,w));});txt.appendChild(ts);}
  txt.appendChild(el("h2",m.title.length>34?"long":null,m.title));if(v.suffix)txt.appendChild(el("p","suffix",v.suffix));
  txt.appendChild(el("p","sub",engineSub(v.items)));
  /* the habit is said once: with the sentence "Built around the dishes you usually have" below, the tag for it is left out (build audit of 31 Dec, fix 4) */
  var said=whyCode(m,v),tags=hooksSaid((m.planned||[]).filter(function(id){return !(id==="home_usual"&&said.indexOf("habit:")===0||id==="late_now"&&/^late(?:_trim)?$/.test(said));}),r.meal||C.meal,r.hooks);   /* nor "a late dinner" beside the sentence "Past 9:30 pm" (Gemini, 1 Jan 2027) */
  if(tags.length){var pa=el("p","planned");pa.id="planned";pa.appendChild(document.createTextNode("Planned around: "));tags.forEach(function(t,i){if(i)pa.appendChild(document.createTextNode("\u00A0· "));pa.appendChild(el("span",null,t));});txt.appendChild(pa);}
  main.appendChild(txt);
  var rd=el("div","read4 six");
  function cell(cap,node,unit,cls,nc){var d=el("div","tcard n-"+nc);d.appendChild(el("p","cap",cap));var x=el("span","v"+(cls?" "+cls:""));x.appendChild(node);if(unit)x.appendChild(el("small",null,unit));d.appendChild(x);return d;}
  add(rd,cell("Protein",tw("h-p",n.protein),"g",null,"pro"),cell("Carbs",tw("h-c",n.carbs),"g",null,"grain"),cell("Fats",tw("h-f",n.fats),"g",null,"side"),
    cell("Energy",tw("h-k",n.kcal),"kcal",null,"ink"),cell("Fibre",tw("h-fi",n.fiber),"g",null,"veg"),cell("Sugar rise",el("span","mono",rs.band),null,bandCls(rs.band),"ink"));
  var heldT=medsHeld(),waitT=!heldT&&!m.tuned&&!m.tuneFailed;if(waitT)tune(curKey(),UI.sel);   /* under the hold no one-tap change, swap or Try again is drawn and nothing is sent for them (owner, 24 Nov, "Hide them (Recommended)") */
  var tn=el("div","tune alc");tn.appendChild(el("p","cap",waitT?"One-tap changes and swaps: ready in a few seconds":"One-tap changes"));
  var off=[];[["protein","dumbbell"],["glucose","lab"],["express","bolt"],["gut","leaf"]].forEach(function(x){
    var a=m.alchemy[x[0]];if(a&&a.item&&!UI.alc[x[0]]&&heldFood(m,-1,a.item,a.itemGrams))a=null;var b=btn("tbtn",ALCHLABEL[x[0]],UI.alc[x[0]]?"check":x[1],"alc-"+x[0]);   /* on shows a tick, off is outlined (screen review B1) */setPressed(b,!!UI.alc[x[0]]);if(!a)off.push(ALCHLABEL[x[0]]);
    if(!a){b.disabled=true;b.title=waitT?"Getting ready":"Not offered for this plate";}
    b.addEventListener("click",act(null,function(){if(!a)return;var snap={alc:JSON.parse(JSON.stringify(UI.alc)),swb:UI.swb,swp:UI.swp};UI.alc[x[0]]=!UI.alc[x[0]];if(UI.alc[x[0]]&&a.grainAfter!=null&&UI.swb){UI.swb=0;$("said").textContent="The grain swap is undone: this change works on the planned grain.";}   /* S10 */
      /* a change that takes off or trims a food works on that food as planned: another change on the same food goes off, and so does a swap that took its place (S10) */
      if(UI.alc[x[0]]&&a.cutItem){var cw=swapAt(m,"protein"),co=[];ALCH.forEach(function(k){var a3=m.alchemy[k];if(k!==x[0]&&UI.alc[k]&&a3&&a3.cutItem===a.cutItem){UI.alc[k]=false;co.push(ALCHLABEL[k]);}});
        if(UI.swp&&cw>=0&&m.items[cw].food===a.cutItem){UI.swp=0;co.push("The swap");}if(co.length)toast(co.join(", ")+(co.length>1?" are":" is")+" turned off: only one change at a time for "+a.cutItem.toLowerCase()+".");}
      /* one grain change at a time; with diabetes the changes on together keep at least half the plate's carbs (S5, S10) */
      if(UI.alc[x[0]]){var off=[];ALCH.forEach(function(k){var a2=m.alchemy[k];if(k===x[0]||!UI.alc[k]||!a2)return;var dc=0;ALCH.forEach(function(q){if(UI.alc[q]&&m.alchemy[q])dc+=m.alchemy[q].deltaCarbs||0;});
        if(a.grainAfter!=null&&a2.grainAfter!=null||has("diabetes")&&C.meal!=="snack"&&m.carbs+dc<m.carbs*0.5){UI.alc[k]=false;off.push(ALCHLABEL[k]);}});
        if(off.length)$("said").textContent=off.join(", ")+(off.length>1?" are":" is")+" turned off, so the grain stays as planned.";}
      var why=plateWhy(m);if(why){UI.alc=snap.alc;UI.swb=snap.swb;UI.swp=snap.swp;refuse(why);render();return;}   /* the composed plate, tick or untick */
      if(UI.alc[x[0]])logEv("tuned",{k:x[0],title:m.title});render();}));if(a||waitT)tn.appendChild(b);});   /* a change not offered is named below, not shown dead (screen review B1) */
  if(!waitT&&off.length){var tno=el("p","fine tnote");tno.id="alc-off";
    if(m.tuneFailed){tno.textContent="One-tap changes and swaps didn't load. ";var tr0=btn("linkbtn","Try again",null,"tune-retry");tr0.addEventListener("click",function(){m.tuneFailed=false;tune(curKey(),UI.sel);render();});tno.appendChild(tr0);}   /* a failed request is not "none for this plate" (R2-B2 024-1) */
    else if(off.length===4)tno.textContent="No one-tap changes for this plate.";else{tno.appendChild(document.createTextNode("Not offered for this plate: "));off.forEach(function(o,i){if(i)tno.appendChild(document.createTextNode(", "));tno.appendChild(el("span","nw",o));});tno.appendChild(document.createTextNode("."));}tn.appendChild(tno);}
  var rw=el("div","rw");rw.appendChild(el("p","cap rcap","Nutrients in this plate"));rw.appendChild(rd);add(h,top,main,rw,heldT?null:tn);   /* not food weights: those are in the legend and What to serve (screen review B1) */
  if(v.notes.length){var ml=el("ul","modlog");v.notes.forEach(function(x){ml.appendChild(el("li",null,x));});h.appendChild(ml);h.appendChild(el("p","fine undo","Tap a change again to undo it."));}
  card.appendChild(h);
  var sv=el("div","serve"),sh2=el("div","serve-h");sh2.appendChild(el("p","cap","What to serve"));
  var hasSw=!heldT&&(openSwaps(m,"protein",UI.swp).length>1||openSwaps(m,"base",UI.swb).length>1);
  if(hasSw){var adj=el("button","linkbtn");adj.type="button";adj.id="adjust";adj.setAttribute("aria-expanded",UI.adj?"true":"false");adj.appendChild(ic(UI.adj?"check":"sliders"));adj.appendChild(el("span",null,UI.adj?"Done":"Swap"));
    adj.addEventListener("click",function(){UI.adj=!UI.adj;render();});sh2.appendChild(adj);}
  sv.appendChild(sh2);
  if(UI.adj&&hasSw){var d=el("div","drawer");
    [["protein","Main protein","swp","protein"],["base","Grains and starch","swb","carbs"]].forEach(function(x){var list=m.swaps[x[0]],at=swapAt(m,x[0]),open=openSwaps(m,x[0],UI[x[2]]);if(open.length<2)return;var g=el("div");g.appendChild(el("p","cap",x[1]));var w=el("div","lows");
      var onPlate=m.items[at];   /* the label names the item the swap replaces (S10) */
      list.forEach(function(s,i){if(open.indexOf(i)<0)return;var lbl=i?s.food+swapDelta(s,x[0]):(onPlate?onPlate.food:s.food)+" (on\u00A0your\u00A0plate)";var b=btn("choice",lbl,null,x[2]+"-"+i);b.setAttribute("role","radio");b.setAttribute("aria-checked",UI[x[2]]===i?"true":"false");
        b.addEventListener("click",act(null,function(){var snap={alc:JSON.parse(JSON.stringify(UI.alc)),v:UI[x[2]]};UI[x[2]]=i;if(i&&x[2]==="swb"){var off=[];ALCH.forEach(function(k){var a2=m.alchemy&&m.alchemy[k];if(UI.alc[k]&&a2&&a2.grainAfter!=null){UI.alc[k]=false;off.push(ALCHLABEL[k]);}});if(off.length)$("said").textContent=off.join(", ")+" is turned off: it changes the planned grain.";}
          if(i&&x[2]==="swp"&&onPlate){var o2=[];ALCH.forEach(function(k){var a2=m.alchemy&&m.alchemy[k];if(UI.alc[k]&&a2&&a2.cutItem===onPlate.food){UI.alc[k]=false;o2.push(ALCHLABEL[k]);}});if(o2.length)toast(o2.join(", ")+(o2.length>1?" are":" is")+" turned off: only one change at a time for "+onPlate.food.toLowerCase()+".");}   /* S10 */var why=plateWhy(m);if(why){UI.alc=snap.alc;UI[x[2]]=snap.v;refuse(why);render();return;}if(i)logEv("swapped",{from:list[0].food,to:s.food,action:"swapped_out",main:list[0].food});render();}));w.appendChild(b);});g.appendChild(w);d.appendChild(g);});
    sv.appendChild(d);}
  var ul=el("ul","measures");
  v.items.forEach(function(it){var li=el("li"),qy=el("span","qty g"+(it.tag?" chg":""));qy.style.setProperty("--dot",RINGC[{greens:"veg",protein:"pro",carbs:"grain"}[it.group]||"side"]);
    if(it.grams){qy.appendChild(document.createTextNode(String(it.grams)));qy.appendChild(el("small",null,"g"));}else qy.textContent="—";
    var f=el("span","food");f.appendChild(el("b",null,it.food));if(it.tag)f.appendChild(el("span","tag",it.tag));add(li,qy,f);ul.appendChild(li);});
  sv.appendChild(ul);var ck=el("p","fine bpcook","Weights are for cooked food.");ck.id="cooked";sv.appendChild(ck);var sk=C.prep==="home"?soakLine(v.items):"";if(sk){var skp=el("p","fine bpcook",sk);skp.id="soak";sv.appendChild(skp);}if(has("bp")){var bpi=el("p","fine bpcook","Cook with no added salt.");bpi.id="bp-cook";sv.appendChild(bpi);}card.appendChild(sv);   /* the salt step where the cook reads (R2-B2 026-1) */
  var whys=m.why.filter(function(w){return !speaksOf(w.pair+" "+w.effect);});
  if(whys.length){var pr=el("div","pairs"),ph=el("p","ph");ph.id="pairs";add(ph,el("b",null,"Pair it"),el("small",null,"to take up more from this plate"));pr.appendChild(ph);
    var pu=el("ul");whys.forEach(function(w){var li=el("li"),when=/\b(later|after|before|hours?|apart|gap|wait)\b/i.test(w.pair),pl=el("span","plus"+(when?" when":""),when?"":"+"),tx=el("span");if(when)pl.appendChild(ic("clock"));pl.setAttribute("aria-hidden","true");add(tx,el("b","pf",w.pair),el("span","pe",w.effect));add(li,pl,tx);pu.appendChild(li);});
    pr.appendChild(pu);card.appendChild(pr);}
  var acts=el("div","acts two");
  var total=r.meals.length,nx=btn("btn",total>1?"Next\u00A0plate ("+(UI.sel+1)+"\u00A0of\u00A0"+total+")":"New plates","refresh","next");
  nx.addEventListener("click",act(null,function(){if(total>1){logEv("next",{title:m.title,action:"passed_next",main:mainOfPlate(m),plateIndex:UI.sel});UI.sel=(UI.sel+1)%total;UI.alc={};UI.swp=0;UI.swb=0;UI.adj=false;UI.fresh=true;render();}else makePlates("");}));
  var tr=btn("btn","Change the mix","lab","try");tr.addEventListener("click",function(){show("build");});
  var hv=btn("btn primary","I'll have this","check","have");
  hv.addEventListener("click",act(function(){return plateWhy(m);},function(){clearSlot(C.meal);logEv("had",{title:v.title,kcal:n.kcal,protein:n.protein,carbs:n.carbs,fats:n.fats,fiber:n.fiber,planned:m.planned||[],action:r.ask?"typed_log":UI.sel>0||altTaken()?"picked_alt":"kept_p1",main:mainOfPlate({title:v.title,items:v.items,dish:m.dish}),plateIndex:UI.sel,foods:v.items.slice(0,6).map(function(it){return String(it.food).slice(0,40);})});unAsk();render();$("scroll").scrollTop=0;toast(countedLine(C.meal));}));
  add(acts,hv,nx,medsHeld()?null:tr);card.appendChild(acts);   /* under the hold the Builder shows the hold card: no "Change the mix" (Critic round 44, c1) */
  card.appendChild(logRow());
  return card;
}
/* the two ways to log a meal that need no plate: "I had something else" and "Skipped it". They sit on the plate card and on the body card (m1, safety audit of 7935ec0:
   a phone that holds a partial body shows the body card, and the owner's "Keep log" decision needs the log reachable there) */
function logRow(){
  var lg=el("div","logrow");var o=btn("linkbtn","I had something else","plus","log-other");o.addEventListener("click",function(){
    /* opened again for the same meal, the words, a wait or an estimate not yet counted stay (second screen review, R2-B4 055-2, 057-1) */
    if(UI.lmeal!==C.meal){UI.ltext="";UI.lres=null;UI.lbusy=false;}UI.lmeal=C.meal;UI.lerr=UI.lock?errText(UI.lock,"log"):"";UI.lretry=false;openSheet("log");});
  var sk=btn("linkbtn","Skipped it","x","log-skip");sk.addEventListener("click",act(null,function(){clearSlot(C.meal);logEv("skipped",{});unAsk();render();$("scroll").scrollTop=0;if(lowGuard()){$("said").textContent=MEDSWARN;UI.saidWarn=1;setTimeout(function(){UI.saidWarn=0;},0);}   /* the card leads with the warning; a toast on top of it said the same twice. A write that failed in this tap says its line after the warning, never in its place (round 12, fail-diff.js: the spoken warning was replaced by "Not saved", S6) */}));add(lg,o,sk);  return lg;
}
function lockLine(){return /^limit_/.test(UI.lock)?"New asks open again at "+resetAt()+".":UI.lock==="not_set_up"?"Asks open once your coach switches meal planning on.":KEYCODE?"Asks open once you open the new link from your coach.":"Asks open once your coach's link is opened on this phone.";}
/* the example asks (owner, 14 Nov, option survey); a diet or a food left out still removes an ask that crosses it */
var PROMPTS=APPASKS;   /* tagged in np-core (audit B5) */
function askBlock(host){
  var h=el("div","sec-h");h.appendChild(el("h3",null,"Ask for something else"));host.appendChild(h);
  if(UI.lock){var lk=el("p","fine asklock",lockLine());lk.id="ask-lock";host.appendChild(lk);return;}
  if(UI.busy){var wt=el("p","fine asklock",UI.busyMeal&&UI.busyMeal!==C.meal?"Wait for the "+mealName(UI.busyMeal).toLowerCase()+" plates first.":"Wait for this plate first.");wt.id="ask-wait";host.appendChild(wt);}
  var pr=el("div","prompts");PROMPTS.filter(function(e){return typeof appAskOK==="function"?appAskOK(e,profileOut()):appFoodOK(e,profileOut());}).map(function(e){return e[0];}).slice(0,4).forEach(function(t,i){var b=el("button","prompt");b.type="button";b.id="prompt-"+i;b.disabled=!!UI.busy;b.appendChild(el("span",null,"“"+t+"”"));b.appendChild(ic("chev"));
    b.addEventListener("click",function(){makePlates(t);});pr.appendChild(b);});host.appendChild(pr);
}
function composer(host){
  var c=el("div","composer"),f=el("form");f.id="askform";f.autocomplete="off";
  var i=el("input");i.type="text";i.id="askin";i.maxLength=240;i.placeholder="Type a craving or a dish";i.setAttribute("aria-label","Ask for a meal");
  var go=el("button","send");go.type="submit";go.id="askgo";go.setAttribute("aria-label","Ask");go.appendChild(ic("send"));go.disabled=!!UI.busy||!!UI.lock;
  i.value=UI.askDraft||"";i.addEventListener("input",function(){UI.askDraft=i.value;UI.askTypedV=i.value;draftKeep();});   /* the client's own keystrokes mark the box: the value they leave; boxAsk() clears the mark when the page writes to it */
  if(UI.lock){i.readOnly=true;i.placeholder=/^limit_/.test(UI.lock)?"Asks open at "+resetAt():"Asks are off for now";}   /* the box says why it is off and keeps what was typed (second screen review, R2-B4 060-1) */   /* what is typed stays across re-renders; a failed ask stays too */
  f.addEventListener("submit",function(e){e.preventDefault();var t=i.value.trim();if(!t||UI.busy)return;i.blur();var ty=typeof UI.askTypedV==="string"&&i.value===UI.askTypedV;boxAsk("");draftKeep();makePlates(t,false,ty);});
  add(f,i,go);c.appendChild(f);host.appendChild(c);
}
/* an ask that names its own calories is answered at the client's size, and the page says so (release audit, F65: "600 calorie full day plan" got the usual plates and no word why) */
function kcalLine(ask){var q=typeof kcalAsked==="function"?kcalAsked(ask):null;if(!q||!PL||medsHeld())return "";var n=q.day?PL.day.kcal:PL.target.kcal;if(!n||Math.abs(q.kcal-n)/n<=0.15)return "";
  return "Plates stay at your usual size, about "+n+"\u00A0kcal for "+(q.day?"the day":mealName(C.meal).toLowerCase())+".";}
function renderPlate(){
  var v=$("v-plate"),busy=planningHere();v.textContent="";
  if(blocked()){v.appendChild(blockedCard());return;}
  if(P.done&&bodyNeed()){choices(v);var bs=slotOf(C.meal);if(bs)v.appendChild(loggedCard(bs));v.appendChild(bodyCard(true));return;}
  if(kpHeld()&&!busy&&!(UI.unwell&&UI.unwell.meal===C.meal)){choices(v);var ks=slotOf(C.meal),kc=kpCard("refer-card",true);if(ks&&!kc.querySelector(".urgent")){v.appendChild(loggedCard(ks));v.appendChild(kc);}else{v.appendChild(kc);if(ks)v.appendChild(loggedCard(ks));}if(medsHeld())v.appendChild(medsCard(false));return;}   /* the medicine hold keeps its own card below (safety audit of 3ee7b41, B1) */   /* the referral with its question, where the plates would be (F05); the one-tap question on low sugar still leads */
  choices(v);
  var rf=READFAIL&&curRes();   /* a referral or the one-tap question answers typed text whatever the store's state (round 19, M2): it is drawn under a failed read too */
  if(UI.unwell&&UI.unwell.meal===C.meal&&!busy){var uw=UI.unwell;   /* the one-tap question (round 18): it leads until it is answered */
    v.appendChild(unwellCard("unwell-card",uw.text,function(){UI.unwell=null;makePlates(uw.text,true,uw.typed?"answer":false,"yes");},function(){UI.unwell=null;makePlates(uw.text,true,uw.typed?"answer":false,"no");}));return;}
  else if(READFAIL&&!busy&&rf&&rf.status==="refer"&&STORE.shown[C.meal]&&STORE.shown[C.meal].indexOf("ask|")===0)v.appendChild(referCard(rf));
  else if(READFAIL)v.appendChild(readFailCard("read-fail"));   /* no plate from this page's memory while the store it read cannot be read (round 18, M1): Your day stays, a tap is held as before */
  else{var sl=typeof skipLine==="function"&&!slotOf(C.meal)?skipLine(FILE,profileOut()):"";if(sl){var sn=el("div","note");sn.id="missed-line";sn.setAttribute("role","note");sn.appendChild(ic("info"));sn.appendChild(el("p",null,sl));v.appendChild(sn);}   /* F12: off until the doctor signs it */
  var s=slotOf(C.meal),r=curRes(),asked=STORE.shown[C.meal]&&STORE.shown[C.meal].indexOf("ask|")===0;
  var oneAsk=medsHeld()&&!busy&&!!r&&r.once===true&&r.status==="ok";   /* the answer to the one ask the hold lets through ("One ask only"): drawn under the hold card */
  if(oneAsk)v.appendChild(medsCard(false));
  if(medsHeld()&&!busy&&!oneAsk){if(r&&r.status==="refer")v.appendChild(referCard(r));v.appendChild(medsCard(true));if(s&&s.kind==="skipped")v.appendChild(loggedCard(s));}   /* a skipped meal's card, with the low-sugar warning, stays under the hold card (safety audit of a109dd1, O2) */   /* a referral this meal's ask brought is drawn ahead of the hold card (S7; safety audit of 3ee7b41, B1): the hold stays stored */   /* "Hide them (Recommended)", owner 23 Nov */
  else if(s&&!asked){v.appendChild(loggedCard(s));}
  else if(busy){var other=UI.busyMeal&&UI.busyMeal!==C.meal,wc0=waitCard(other?"Planning your "+mealName(UI.busyMeal).toLowerCase()+" plates first":UI.busy==="ask"?"Planning plates for \u201C"+UI.lastAsk+"\u201D":"Planning your "+mealName(C.meal).toLowerCase()+" plates");
    var ww=wc0.querySelector(".tsub");ww.id="wait-words";ww.textContent=waitWords(Date.now()-UI.busyAt);var st=btn("btn","Stop",null,"wait-stop");st.addEventListener("click",stopPlates);var sr=el("div","pick-acts wait-acts");sr.appendChild(st);wc0.appendChild(sr);if(!s)wc0.appendChild(logRow());v.appendChild(wc0);}   /* "Skipped it" and "I had something else" on the waiting and the failed screen too (release audit, F09): the low-sugar warning after a skipped meal is reached from every meal screen */
  else if(!r){
    var last=lastForMeal(),auto=!STORE.shown.hasOwnProperty(C.meal)&&!UI.err;
    if(auto){STORE.shown[C.meal]=null;setTimeout(function(){makePlates("");},0);var wc1=waitCard("Planning your "+mealName(C.meal).toLowerCase()+" plates");if(!s)wc1.appendChild(logRow());v.appendChild(wc1);}
    else{
      var c=el("div","empty-card"+(UI.err?" err":"")),i=el("span","safe-ic");i.appendChild(ic(UI.err?"info":"refresh"));   /* "err": an error note, with the clay rule (owner, 14 Nov, option survey) */
      /* the heading says why the plate went: a choice the person changed, or the day moving on (R2-B2 028-1, R2-B3 034-1, 035-1) */
      add(c,i,el("h2",null,UI.err?UI.err:UI.stopped===C.meal?"Stopped. Plan plates when you are ready.":UI.moved==="appetite"&&PL?"You changed your appetite. Plan plates for about "+PL.target.kcal+"\u00A0kcal?":UI.moved?"Your choices changed. Plan plates for them?":"Your day has moved on. Plan fresh plates?"));
      if(UI.err===ERRS.bad_key)c.appendChild(el("p",null,LOSTIT));
      if(UI.err)c.appendChild(el("p",null,"Your day, below, still shows what this meal should hold."));   /* every error that leaves no plate (second screen review, R2-B4 059-1) */   /* a next step without a new plate (screen review B3) */
      if(!UI.err||UI.eretry!==false){var b=btn("btn primary",UI.err?"Try again":"Plan my plates",UI.err?"refresh":"spark","remake");b.addEventListener("click",function(){makePlates(UI.lastAsk||"");});c.appendChild(b);}
      if(last&&UI.err)c.appendChild(el("p",null,"Your plates from before are kept."));   /* R2-B5 065-2 */
      if(last){var lb=btn("linkbtn","Show my last plates",null,"lastplates");lb.addEventListener("click",function(){var k=Object.keys(STORE.res).filter(function(k){return STORE.res[k]===last;})[0];STORE.shown[C.meal]=k;UI.err="";UI.sel=0;render();});c.appendChild(lb);}
      if(!s)c.appendChild(logRow());
      v.appendChild(c);}
  }else if(r.status==="refer"){
    v.appendChild(referCard(r));
  }else{
    if(UI.err){var en=el("div","note err");en.appendChild(ic("info"));var et=el("div");et.appendChild(el("p",null,UI.empty&&UI.errAsk?"Nothing for \u201C"+UI.errAsk+"\u201D fit your food rules. Change a choice under Your day, or tap Try again. Showing the plates from before.":(UI.errAsk?"Your ask \u201C"+UI.errAsk+"\u201D didn't go through. ":"")+UI.err+" Showing the plates from before."));   /* R2-B5 069 */
      if(UI.eretry!==false){var ar=btn("btn primary","Try again","refresh","ask-retry");ar.addEventListener("click",function(){var x=UI.lastAsk||"";UI.err="";makePlates(x);});et.appendChild(ar);}
      en.appendChild(et);v.appendChild(en);}
    if(asked){var rl=el("div","readline");rl.appendChild(el("p","asked","“"+r.ask+"”"));if(r.read)rl.appendChild(el("p","ans-read",r.read));var kl=kcalLine(r.ask);if(kl){var kp0=el("p","fine",kl);kp0.id="kcal-line";rl.appendChild(kp0);}
      var rk=el("div","links"),sw=medsHeld()?"":sweetAsked(r.ask,r.meals,profileOut());   /* a sweet they named that their food rules keep off the plates: said, with the tool that counts it, not passed over (comparison of 25 Dec, question 13) */
      if(sw){var sp=el("p","fine","With diabetes, sweets stay off these plates. If you have "+sw+", name it in Rescue to see what it adds\u00A0up\u00A0to.");sp.id="sweet-line";rl.appendChild(sp);
        var sb=btn("linkbtn","Open Rescue",null,"sweet-rescue");sb.addEventListener("click",function(){show("rescue");});rk.appendChild(sb);}
      if(!medsHeld()){var back=btn("linkbtn","Back to my plates",null,"back");back.addEventListener("click",function(){STORE.shown[C.meal]=null;UI.sel=0;UI.alc={};render();});rk.appendChild(back);}if(rk.firstChild)rl.appendChild(rk);v.appendChild(rl);}   /* not under the hold (F1) */
    var m=curMeal();if(plateWhy(m)){UI.alc={};UI.swp=0;UI.swb=0;}var vw=viewOf(m);   /* a tap state that no longer holds is cleared at render */
    var made=curKey()+"@"+r.at+"#"+UI.sel;if(REMADE[C.meal]===1)REMADE[C.meal]=made;if(REMADE[C.meal]&&REMADE[C.meal]!==made)delete REMADE[C.meal];   /* the note is for the plates made again only; it goes once they change (R2-B1 013-1) */
    if(REMADE[C.meal]&&!asked){var rn=el("div","note");rn.id="remade";rn.setAttribute("role","note");rn.appendChild(ic("info"));rn.appendChild(el("p",null,REMADEWHY[C.meal]==="answers"?"Your answers changed since this plate was made, so this plate is new.":"Plates were updated after an app change, so this plate is new."));v.appendChild(rn);}
    if(!PL){var bn=el("div","note");bn.id="not-sized";bn.setAttribute("role","note");bn.appendChild(ic("info"));var bt=el("div");bt.appendChild(el("p",null,"These portions are not yet sized for you."+(onMeds()?" On insulin or sugar tablets, your smallest meal is worked out from your age, height and weight. Until you add them, a general size is used.":"")));   /* the smallest plate is then a general size (release audit, F39) */
      var ba=btn("linkbtn","Add your "+bodyMissing().text,null,"add-body-top");ba.addEventListener("click",function(){openSheet("food",bodyMissing().at);});bt.appendChild(ba);bn.appendChild(bt);v.appendChild(bn);}
    v.appendChild(heroCard(m,vw,r));
    var nw=P.leave.indexOf("wheat")>=0,nn=P.leave.indexOf("nut")>=0;if(has("diabetes")||has("bp")||nw||nn){var nt=el("div","note");nt.setAttribute("role","note");nt.appendChild(ic("info"));nt.appendChild(el("p",null,((has("diabetes")?"With diabetes the grain stays on the plate, next to protein and vegetables. ":"")+(has("bp")?"With high BP these plates leave out pickle, papad and added salt. ":"")+(nw?"Hing is often mixed with wheat flour. Check the pack for one without wheat. ":"")+(nn?"Some recipes add peanuts or cashews. Make yours without them. ":"")+(has("diabetes")||has("bp")?"Your doctor's advice comes first.":"")).trim()));   /* hing: FSSAI lets compounded asafoetida hold edible cereal flour, named on the label (comparison of 25 Dec, question 05) */v.appendChild(nt);}
    var why=whyLine(m,vw,r);
    if(why){var wc=el("article","card why"),wi=el("span","why-ic");wi.appendChild(ic("shield"));var wt=el("div");wt.appendChild(el("h3",null,"Why this plate, today"));
      var wl=el("p","lead",why);wl.id="why-line";wt.appendChild(wl);add(wc,wi,wt);v.appendChild(wc);}
    if(r.meals.length>1){var hh=el("div","sec-h");hh.appendChild(el("h3",null,"Also for "+mealName(C.meal).toLowerCase()));v.appendChild(hh);
      var wrap=el("div","alts");r.meals.forEach(function(x,i){if(i===UI.sel)return;var b=el("button","alt");b.type="button";b.id="alt-"+i;
        var tx=el("span");tx.appendChild(el("b",null,x.title));tx.appendChild(el("small",null,"≈\u00A0"+x.protein+"\u00A0g protein · "+x.kcal+"\u00A0kcal"+(x.minutes?" · "+x.minutes+"\u00A0min":"")));
        add(b,thali(x.items,56,"Plate"),tx,ic("chev"));b.addEventListener("click",act(null,function(){logEv("chosen",{title:x.title,action:"picked_alt",main:mainOfPlate(x),plateIndex:i});UI.sel=i;UI.alc={};UI.swp=0;UI.swb=0;UI.adj=false;UI.fresh=true;render();$("scroll").scrollTo({top:0,behavior:RM?"auto":"smooth"});}));wrap.appendChild(b);});
      v.appendChild(wrap);}
  }
  }
  var dh=el("div","sec-h day-h");dh.appendChild(el("h3",null,"Your day"));v.appendChild(dh);var mh=medsHeld();if(!mh)directiveCard(v);ctxBlock(v);
  if(!mh)askBlock(v);   /* under the hold the meal figure and the example asks are not shown: only a typed ask counts as asking again (owner, 23 Nov: "Hide all three (Recommended)") */
  var fw=el("div","colophon");fw.appendChild(stamp());fw.appendChild(sprig("colo-sprig"));v.appendChild(fw);
  v.appendChild(el("p","fine disc","Plates are planned by AI (Google Gemini) from your choices and your day, and checked against your food rules on the way. What you type goes to Google Gemini; no names are sent. Numbers are estimates for the portion as served. General food guidance, not medical advice."));
  composer(v);
  UI.fresh=false;
}

/* ---------- 02 Builder ---------- */
/* Builder shares (Codex re-audit B2): a tap moves one share by d and the others make room one point at a time, the largest giving first (the
   smallest taking first), each within the bounds the engine accepts (RATIOB in np-core); the shares always sum to 100. A tap that cannot
   is refused: rebalance returns null and the app says why. */
function rebalance(r,key,d){
  var b=RATIOB[key],next=r[key]+d;if(next<b[0]||next>b[1])return null;
  var u={};RATIOK.forEach(function(k){u[k]=r[k];});u[key]=next;var rem=-d,step=rem<0?-1:1;
  while(rem){var can=RATIOK.filter(function(k){return k!==key&&(step<0?u[k]>RATIOB[k][0]:u[k]<RATIOB[k][1]);});if(!can.length)return null;
    can.sort(function(a,c){return step<0?u[c]-u[a]:u[a]-u[c];});u[can[0]]+=step;rem-=step;}
  return u;
}
var RATIONAME={protein:"Protein",greens:"Vegetables and greens",carbs:"Grains",fats:"Fats and seeds"};
/* a step the bounds refuse says why, with the tapped part's own bound (Critic round 38, finding 9; round 39, finding 5), in the held
   slot just above the "Plan ... with this plate" button (Critic round 41, finding 1). The slot is outside the steppers' flow: it sits under
   them in the page and is held above the button and the tab bar while the share is being changed, and its height is kept for the longest
   note, so no tap (the refused one, the one that clears the note) and no scroll moves a stepper from under the thumb, and the note is
   always seen whole above the held button (Critic round 40, finding 2). */
function boundText(key,d,out){var b=RATIOB[key];return RATIONAME[key]+(d>0?" can't go higher":" can't go lower")+(out?": this part stays between "+b[0]+"% and "+b[1]+"% of the plate.":": the other parts are at their limits.");}
function stepRatio(key,d){var u=rebalance(UI.ratio,key,d),b=RATIOB[key],nx=UI.ratio[key]+d;
  if(!u){UI.rbound=boundText(key,d,nx>b[1]||nx<b[0]);render();$("said").textContent=UI.rbound;return;}
  UI.rbound="";UI.ratio=u;UI.preset="";render();}
function boundNote(){var rb=el("p","tip");rb.id="ratio-bound";rb.setAttribute("role","status");rb.appendChild(document.createTextNode(UI.rbound));return rb;}
function changedNote(){var chg=el("p","tip chg");chg.id="ratio-changed";chg.appendChild(el("b",null,"Changed. "));chg.appendChild(document.createTextNode("Tap \u201CPlan "+mealName(C.meal).toLowerCase()+" with this plate\u201D to use it."));return chg;}
/* the held slot keeps the height of the tallest thing it can say at this width and text size (every bound note and the "Changed." line),
   measured in its own place with its own type, and only grows while the share is being changed; it sits right on the held button */
function holdSlot(){var s=$("ratio-slot"),mk=$("make-ratio");if(!s||!mk)return;
  var cur=s.firstChild,cs=cur?getComputedStyle(cur):null,fs=cs?cs.fontSize:"",lh=cs?cs.lineHeight:"",keep=[].slice.call(s.childNodes),texts=[];   /* read before the node is taken out */
  RATIOK.forEach(function(k){[5,-5].forEach(function(d){texts.push(boundText(k,d,true),boundText(k,d,false));});});texts.push("Changed. Tap \u201CPlan "+mealName(C.meal).toLowerCase()+" with this plate\u201D to use it.");
  s.style.minHeight="";var h=s.offsetHeight;keep.forEach(function(n){s.removeChild(n);});
  texts.forEach(function(t){var q=el("p","tip"+(/^Changed/.test(t)?" chg":""),t);if(fs){q.style.fontSize=fs;if(lh&&lh!=="normal")q.style.lineHeight=lh;}s.appendChild(q);h=Math.max(h,s.offsetHeight);s.removeChild(q);});
  keep.forEach(function(n){s.appendChild(n);});
  UI.slotH=Math.max(UI.slotH||0,Math.ceil(h));s.style.minHeight=UI.slotH+"px";
  UI.slotB=Math.round(mk.getBoundingClientRect().height)-16;s.style.bottom=UI.slotB+"px";}
function renderBuild(){
  var v=$("v-build");v.textContent="";
  panelHead(v,"02 · Builder",blocked()||kpHeld()||medsHeld()?"":"Build the plate");
  if(blocked()||kpHeld()||medsHeld()){var eh=v.querySelector(".panel-h h2");if(eh)eh.remove();}   /* no "Build the plate" over a card with nothing to build (Critic round 44, c6) */
  if(blocked()){v.appendChild(blockedCard());return;}
  if(kpHeld()){v.appendChild(kpCard("refer-card-b"));if(medsHeld())v.appendChild(medsCard(false));return;}
  if(P.done&&bodyNeed()){v.appendChild(bodyCard());return;}
  if(medsHeld()){v.appendChild(medsCard());return;}   /* one hold for every tab (owner, 23 Nov: "All tabs (Recommended)") */
  if(!UI.ratio){UI.ratio=C.ratio||MODEPLATE[C.mode];
    /* a saved share marks the preset it matches, or none (Critic round 36) */
    if(C.ratio){var same=function(a){return a&&["protein","greens","carbs","fats"].every(function(k){return a[k]===C.ratio[k];});};UI.preset=same(MODEPLATE[C.mode])?"mode":same(PRESETS.balanced)?"balanced":same(PRESETS.steady)?"steady":"";}}
  v.appendChild(el("p","lede","Choose how much of the plate each part takes. Then plan your meal with it."));
  var pr=el("div","presets three");pr.setAttribute("role","radiogroup");
  [["mode",lab("mode",C.mode),MODEPLATE[C.mode]],["balanced","Balanced",PRESETS.balanced],["steady","Steady sugar",PRESETS.steady]].forEach(function(x){
    var b=btn("preset",x[1],null,"preset-"+x[0]);b.setAttribute("role","radio");b.setAttribute("aria-checked",UI.preset===x[0]?"true":"false");
    b.addEventListener("click",function(){UI.preset=x[0];UI.ratio=x[2];UI.rbound="";render();});pr.appendChild(b);});
  v.appendChild(pr);
  var R=UI.ratio,c=el("article","card bigplate"),sh={veg:R.greens/100,pro:R.protein/100,grain:R.carbs/100,side:R.fats/100};
  var rg=ring(sh,"Plate ratio: protein "+R.protein+"%, vegetables "+R.greens+"%, carbs "+R.carbs+"%, fats "+R.fats+"%","build");
  var t=PL?PL.target:null,mid=el("div","ringmid");if(t){mid.appendChild(el("b",null,String(t.kcal)));mid.appendChild(el("small",null,"kcal · "+t.protein+"\u00A0g protein"));}   /* no target: the centre stays empty, and the note below says why (R2-B5 078-1) */
  var rw=el("div","ringwrap");add(rw,rg,mid);
  var stp=el("div","steppers");
  [["protein","Protein","pro"],["greens","Vegetables and greens","veg"],["carbs","Grains","grain"],["fats","Fats and seeds","side"]].forEach(function(x){
    var row=el("div","stp"),sw=el("i");sw.style.background=RINGC[x[2]];var tx=el("div");tx.appendChild(el("b",null,x[1]));
    var ctr=el("div","ctr"),mn=btn(null,null,"minus","st-"+x[0]+"-m"),out=el("output",null,R[x[0]]+"%"),pl=btn(null,null,"plus","st-"+x[0]+"-p");
    mn.setAttribute("aria-label","Less "+x[1].toLowerCase());pl.setAttribute("aria-label","More "+x[1].toLowerCase());
    mn.addEventListener("click",function(){stepRatio(x[0],-5);});pl.addEventListener("click",function(){stepRatio(x[0],5);});
    add(ctr,mn,out,pl);add(row,sw,tx,ctr);stp.appendChild(row);});
  add(c,rw,stp);
  v.appendChild(c);
  /* the "Changed." line sits under the steppers, so a first tap does not move them from under the thumb (R2-B5 074-1); while the share is
     being changed (or a step was refused) it and the bound note sit in the held slot above the button (Critic round 41, finding 1) */
  var cur=C.ratio||MODEPLATE[C.mode],changed=["protein","greens","carbs","fats"].some(function(k){return UI.ratio[k]!==cur[k];}),held=UI.preset===""||!!UI.rbound;
  if(changed&&!held)v.appendChild(changedNote());
  if(!held){UI.slotH=0;UI.slotB=null;}
  if(t)v.appendChild(el("p","fine","Target for this "+mealName(C.meal).toLowerCase()+", after what you've eaten today: about "+t.kcal+"\u00A0kcal and "+t.protein+"\u00A0g protein. Gemini fills in the grams."));
  else{var nb=el("p","tip");nb.id="build-no-body";nb.appendChild(el("b",null,"No calorie or protein target yet. "));var ab=btn("linkbtn","Add your "+bodyMissing().text,null,"build-add-body");ab.addEventListener("click",function(){openSheet("food",bodyMissing().at);});nb.appendChild(ab);v.appendChild(nb);}
  if(held){var slot=el("div","held-note");slot.id="ratio-slot";if(UI.rbound)slot.appendChild(boundNote());else if(changed)slot.appendChild(changedNote());
    if(UI.slotH)slot.style.minHeight=UI.slotH+"px";if(UI.slotB!=null)slot.style.bottom=UI.slotB+"px";v.appendChild(slot);}
  var mk=btn("btn primary","Plan "+mealName(C.meal).toLowerCase()+" with this plate","spark","make-ratio");
  if(held)mk.classList.add("stick");   /* once a share is changed, the button stays above the tab bar until its place comes (owner, 14 Nov, option survey) */
  mk.addEventListener("click",function(){if(storeCheck()===false)return;UI.rbound="";C.ratio={protein:UI.ratio.protein,greens:UI.ratio.greens,carbs:UI.ratio.carbs,fats:UI.ratio.fats};STORE.shown[C.meal]=null;save();show("plate");makePlates("");});
  v.appendChild(mk);if(held){holdSlot();requestAnimationFrame(holdSlot);}
  if(C.ratio){v.appendChild(el("p","fine","Your plates use this share. Change it, or go back to the usual plate."));
    var cl=btn("linkbtn","Go back to the usual plate ("+lab("mode",C.mode)+")",null,"clear-ratio");cl.addEventListener("click",function(){if(storeCheck()===false)return;C.ratio=null;UI.ratio=null;UI.preset="mode";UI.rbound="";STORE.shown[C.meal]=null;save();render();});v.appendChild(cl);}   /* plain words; the preset follows (R2-B5 076-1, 076-2) */
  var m=curMeal(),inst=el("article","inst"),ih=el("div","inst-h"),hl=el("div");hl.appendChild(el("p","cap","After-meal curve, your current plate"));
  if(!m){hl.appendChild(el("p","tsub","Plan a plate first. Its curve shows here."));ih.appendChild(hl);inst.appendChild(ih);v.appendChild(inst);return;}
  var vw=viewOf(m),rs=riseOf(vw.n,UI.hab);hl.appendChild(el("p","tsub",vw.title));ih.appendChild(hl);ih.appendChild(el("span","risev "+bandCls(rs.band),rs.band));
  var anyHab=UI.hab.veg||UI.hab.walk||UI.hab.lemon,cbox=el("div","curvebox"+(anyHab?"":" nohab")),cv=curve("b",rs);cbox.appendChild(cv);
  [["Sharp",30],["Moderate",62],["Gentle",88]].forEach(function(x){var s=el("span","cb-lab",x[0]);s.style.top=(x[1]/126*100)+"%";s.setAttribute("aria-hidden","true");cbox.appendChild(s);});
  var axl=el("div","cb-ax");axl.setAttribute("aria-hidden","true");["Meal","+1 h","+2 h","+3 h"].forEach(function(t){axl.appendChild(el("span",null,t));});
  add(inst,ih,cbox,axl);
  var lg=el("div","inst-lg"),a1=el("span"),a2=el("span");a1.appendChild(el("i","l-act"));a1.appendChild(document.createTextNode(anyHab?"with the habits you ticked":"this plate"));a2.appendChild(el("i","l-raw"));a2.appendChild(document.createTextNode("if you eat carbs first and sit after"));add(lg,a1);if(anyHab)lg.appendChild(a2);inst.appendChild(lg);
  var hb=el("div","habits");
  [["veg","Vegetables first","eat them before the rest"],["walk","15-minute walk","right after the meal"],["lemon","Lemon or vinegar","in a salad, as a starter"]].forEach(function(x){
    var b=el("button","hab");b.type="button";b.id="hab-"+x[0];setPressed(b,UI.hab[x[0]]);b.appendChild(el("span",null,x[1]));b.appendChild(el("small",null,x[2]));
    b.addEventListener("click",function(){UI.hab[x[0]]=!UI.hab[x[0]];render();});hb.appendChild(b);});
  inst.appendChild(hb);v.appendChild(inst);
  v.appendChild(el("p","fine","The curve is for the plate named above and moves with the habits you tick. A new share of the plate shows here once you plan with it. It shows only which way your sugar may go, not a blood-sugar reading."));
}

/* ---------- 03 Rescue: name the dish (menu reading removed, owner 17 Nov; docs/FEATURE-menu.md) ---------- */
var DISHES=APPDISHES;   /* tagged in np-core (audit B5) */
/* Rescue: after a tap, what comes back is shown where the person can see it (on small phones it starts below the fold) */
function revealOut(){setTimeout(function(){var v=$("v-rescue"),s=$("scroll");if(!v||v.hidden||!s)return;var kids=[].slice.call(v.children),t=null,seen=false;
  /* the answer, wait or note: the first part that is not the heading, the line under it or an entry tool (they may come before or after it) */
  for(var j=0;j<kids.length;j++){var k=kids[j];if(/(^| )(panel-h|lede|entries|sits|sitbox|again-h)( |$)/.test(k.className))continue;t=k;break;}
  if(!t)return;var r=t.getBoundingClientRect(),sr=s.getBoundingClientRect();if(r.top<sr.top+8||r.top>sr.top+sr.height*0.5)s.scrollTo({top:Math.max(0,s.scrollTop+r.top-sr.top-12),behavior:RM?"auto":"smooth"});},60);}
function rescue(text,typed,unwell){
  if(UI.rbusy||UI.lock)return;var hn=UI.mholdN;sayCard("rescue","");UI.rbusy=true;UI.rerr="";UI.rcode="";boxDish("");UI.rretry=false;UI.rtext=text||"";render();revealOut();
  var rmeal=C.meal,body={profile:profileOut(),ctx:{meal:rmeal,time:clockText(),text:text||"",photo:false,appetite:appetite()},file:fileOut()};body.ctx.unwell=unwell||"ask";
  var sent=askedFor();   /* a reply made for answers changed during the wait is not shown; it is asked for again (Critic round 36) */
  api("/api/rescue",body,function(s,j){UI.rbusy=false;setTimeout(revealOut,0);if(j.code==="sheet"){sheetWait(function(){rescue(text,typed==="answer"?typed:false,unwell);});render();return;}   /* My food is open: asked for when it closes */
    if((UI.mholdN!==hn||medsHeld()&&!j.once&&j.status==="ok")&&j.code!=="meds_typed"){render();return;}   /* and a hold stored by another tab while this was out (read at the reply, not this page's count) */   /* a hold came up on another tab while this was out: the dish is not shown */
    if(askedFor()!==sent){if(!blocked())rescue(text,typed==="answer"?typed:false,unwell);else render();return;}
    if(j.code==="kp_held"){UI.rerr="";render();return;}
    if(s===200&&j.status==="ok"){j.meal=rmeal;j.ask=text||"";if(Array.isArray(j.hacks))j.hacks=j.hacks.filter(function(h,k){var o={};o[k]=true;return !rescueWhy(j,o);});   /* a move that fails the composed check on its own is not offered: under the hold that is the medicines floor too ("Block them") */
      UI.rres=j;UI.rmoves={};   /* every move starts off: the client ticks what they will do (owner decision, 14 Nov) */}
    else if(s===200&&j.status==="refer"){UI.rres={status:"refer",read:j.read,ask:text||"",urgent:!!j.urgent,kp:j.kp||""};}
    else if(s===200&&j.status==="ask_unwell"&&text){UI.rres={status:"ask_unwell",ask:text,typed:typed===true||typed==="answer"};}   /* the one-tap question (round 18) */
    else if(s===200&&j.reason==="diet"){UI.rerr="Rescue helps with a meal, not a supplement or a powder. Name the dish you are having.";boxDish("");UI.rretry=false;}
    else if(s===200){UI.rerr="Next Plate couldn't work out that dish. Try again, or name it another way, with how much you will eat.";boxDish(text||"");UI.rretry=!!text;}   /* the model's reply, which another try can fix (R2-B6 085-1) */
    else{UI.rerr=errText(j.code,"rescue");UI.rcode=j.code;boxDish(text||"");UI.rretry=RETRY(j.code);lockOn(j.code);}   /* "Hide them" and "All tabs", owner 23 Nov */
    render();if(UI.rerr)sayErr("rescue",UI.rerr);else sayCard("rescue",s===200&&j.status==="refer"?referSaid(j)+(kpHeld()?" "+KPQ:""):s===200&&j.status==="ask_unwell"?UNWELLQ:"");},typed===true||typed==="answer");   /* typed: from the dish box only (round 7), and the answer to the one-tap question on a typed dish */
}
/* once there is an answer, a wait or an error, it leads and the entry tools follow it (screen review B4-B6) */
function renderRescue(){renderRescue0();var v=$("v-rescue");if(blocked()||kpHeld()&&!UI.rbusy||!(UI.rres||UI.rerr||UI.rbusy||medsHeld()))return;
  var ent=v.querySelector(".entries"),ch=v.querySelector(".sitbox");
  if(ent){if(UI.rres&&(!medsHeld()||UI.rres.once===true)){var hd=el("h3","again-h","Another dish");hd.id="rescue-again";v.appendChild(hd);}v.appendChild(ent);}if(ch)v.appendChild(ch);}
function renderRescue0(){
  var v=$("v-rescue");v.textContent="";
  panelHead(v,"03 · Rescue","Eating out");   /* title wording (owner, 14 Nov, option survey) */
  if(blocked()){var eh=v.querySelector(".panel-h h2");if(eh)eh.remove();v.appendChild(blockedCard());return;}   /* as Builder: the card's one button clears the tab bar (R2-B8 120-1) */
  if(kpHeld()&&!UI.rbusy&&!(UI.rres&&UI.rres.status==="ask_unwell")){var kh=v.querySelector(".panel-h h2");if(kh)kh.remove();v.appendChild(kpCard("refer-card-r"));if(medsHeld())v.appendChild(medsCard(false));return;}
  if(P.done&&bodyNeed()){v.appendChild(bodyCard());return;}
  var mn=mealName(C.meal).toLowerCase(),ent=el("div","entries"),busy=UI.rbusy,wait=busy||!!UI.lock;   /* at a limit or without the link nothing is sent */
  /* what Rescue gives, first and at body size (screen review B4, B5) */
  var held=medsHeld();
  if(!(UI.rres||UI.rerr||busy||held)){var ld=el("p","lede",(PL&&FILE.today.kcal>0?PL.left.kcal+"\u00A0kcal and "+PL.left.protein+"\u00A0g protein are left today. ":"")+"Name the dish you will have for "+mn+" to see how to fit it in.");ld.id="rescue-lede";v.appendChild(ld);}
  var f=el("form","rin");f.autocomplete="off";var rl=el("label","cap","Name the dish you chose");rl.htmlFor="rin";var i=el("input");i.type="text";i.id="rin";i.maxLength=160;i.placeholder="the dish, as on the menu";
  var go=el("button","send"+(UI.rerr&&UI.rretry?" send-off":""));go.type="submit";go.setAttribute("aria-label","Rescue this dish");go.appendChild(ic("send"));go.disabled=wait;i.readOnly=busy;   /* Try again is the one strong control (R2-B6 082-1); no typing into a wait (090-1) */
  i.addEventListener("input",function(){UI.rinTypedV=i.value;draftKeep();});   /* the client's own keystrokes mark the dish box: the value they leave; boxDish() clears the mark when the page writes to it */
  f.addEventListener("submit",function(e){e.preventDefault();var t=i.value.trim();if(t&&!UI.lock)rescue(t,typeof UI.rinTypedV==="string"&&i.value===UI.rinTypedV);draftKeep();});
  var rrow=el("div","rin-row");add(rrow,i,go);add(f,rl,rrow,el("p","fine","What you type goes to Google Gemini."));i.value=UI.rerr&&UI.rkeep?UI.rkeep:typeof UI.rinTypedV==="string"?UI.rinTypedV:"";v.appendChild(ent);   /* a dish being typed stays when the page is drawn again, as the ask box on Plate does (25 Dec: plates that arrived while a client typed took the words away) */
  var sb=el("div","sitbox"),ch=el("div","sits"),chc=el("p","cap","Or tap a common dish");chc.id="dish-cap";add(sb,chc,ch);DISHES.filter(function(e){return appFoodOK(e,profileOut());}).map(function(e){return e[0];}).forEach(function(d,k){var b=btn("sit",d,null,"dish-"+k);b.disabled=wait;b.setAttribute("aria-pressed",UI.rtext===d?"true":"false");b.addEventListener("click",function(){rescue(d);});ch.appendChild(b);});
  if(!held)v.appendChild(sb);   /* no common-dish chips under the hold: only a typed dish counts as asking again (owner, 23 Nov: "Hide all three (Recommended)") */
  ent.appendChild(f);
  if(READFAIL&&!busy&&!(UI.rres&&(UI.rres.status==="refer"||UI.rres.status==="ask_unwell"))){v.appendChild(readFailCard("read-fail-r"));return;}   /* a referral or the one-tap question is drawn under a failed read too (round 19, M2) */   /* no dish from this page's memory while the store it read cannot be read (round 18, M1) */
  if(UI.rbusy){v.appendChild(waitCard("Working out "+UI.rtext.toLowerCase(),"The dish is being worked out",true));return;}
  if(UI.lock&&!UI.rerr){var ln=el("div","note");ln.id="rescue-lock";ln.setAttribute("role","note");ln.appendChild(ic("info"));ln.appendChild(el("p",null,errText(UI.lock,"rescue")));v.appendChild(ln);}   /* why the tools are off */
  if(held&&!busy){if(UI.rres&&UI.rres.status==="refer")v.appendChild(referCardR(UI.rres));else if(UI.rres&&UI.rres.status==="ask_unwell")v.appendChild(unwellCardR(UI.rres));v.appendChild(medsNote());}   /* one hold for every tab (owner, 23 Nov: "All tabs (Recommended)"); a referral the dish brought is drawn ahead of it (S7; safety audit of 3ee7b41, B1) */
  else if(UI.rerr){var n=el("div","note err");n.appendChild(ic("info"));var tx=el("div");tx.appendChild(el("p",null,UI.rerr));
    if(UI.rretry&&UI.rkeep){var tb=btn("btn primary","Try again","refresh","rescue-retry");tb.addEventListener("click",function(){var x=UI.rkeep;UI.rerr="";rescue(x);});tx.appendChild(tb);}
    n.appendChild(tx);v.appendChild(n);}
  var r=held&&!(UI.rres&&UI.rres.once===true&&UI.rres.status==="ok")?null:UI.rres;   /* under the hold only the one ask's dish is drawn ("One ask only") */   /* under a typed-medicine hold no dish, move or "I had this" is drawn ("Hide them (Recommended)") */
  if(!r)return;
  if(r.status==="refer"){v.appendChild(referCardR(r));return;}   /* the card quotes what it answers (R2-B6 088-1) */
  if(r.status==="ask_unwell"){v.appendChild(unwellCardR(r));return;}   /* the one-tap question (round 18) */
  if(rescueWhy(r,UI.rmoves))UI.rmoves={};   /* ticks that no longer hold are cleared at render */
  var d=r.dish,a={kcal:d.kcal,protein:d.protein,carbs:d.carbs,fats:d.fats,fiber:d.fiber},hab={veg:false,walk:false,lemon:false};
  r.hacks.forEach(function(h,k){if(!UI.rmoves[k])return;a.kcal+=h.deltaKcal;a.protein+=h.deltaProtein;a.carbs+=h.deltaCarbs;a.fats+=h.deltaFats;a.fiber+=h.deltaFiber;if(h.kind==="sequence")hab.veg=true;if(h.kind==="move")hab.walk=true;});
  ["kcal","protein","carbs","fats","fiber"].forEach(function(k){a[k]=Math.round(a[k]);});   /* shown and logged as checked (rescueSum): no floor (fix-r15) */
  var r0=riseOf(d,null),r1=riseOf(a,hab),tg=PL?PL.target:null,f0=fitOf(d,tg),f1=fitOf(a,tg);
  var inst=el("article","inst"),ih=el("div","inst-h"),hl=el("div");
  hl.appendChild(el("span","dish",d.name));hl.appendChild(el("span","dish-s",[d.portion,d.warning].filter(Boolean).join(" · ")));ih.appendChild(hl);inst.appendChild(ih);
  if(PL){var vd=el("p","verdict","About "+d.kcal+"\u00A0kcal. About "+PL.left.kcal+"\u00A0kcal "+(PL.left.kcal===1?"is":"are")+" left for today.");vd.id="rescue-verdict";inst.appendChild(vd);}
  /* what the dish usually has that this client leaves out, one line each (release audit, F03). The dish stays as typed (owner, 15 Nov) and can be logged */
  var br=typeof dishBreaks==="function"?dishBreaks(d.name+(r.ask?", "+r.ask:""),d.contains,profileOut()):[];
  if(br.length){var bw=el("div","note err");bw.id="dish-breaks";bw.setAttribute("role","note");bw.appendChild(ic("info"));var bx=el("div");br.forEach(function(t){bx.appendChild(el("p",null,t));});bw.appendChild(bx);inst.appendChild(bw);}   /* whether it fits the day, at body size (R2-B6 081-3) */
  if(d.breakdown)inst.appendChild(el("p","tsub",d.breakdown));
  inst.appendChild(el("p","cap cmp-cap","As served, then with the moves you tick"));
  var cmp=el("div","cmp"),mx=Math.max(d.kcal,a.kcal,1),NB={Energy:"ink",Protein:"pro",Carbs:"grain",Fats:"side"};
  function row(label,b0,b1,unit,max,warnUp){var rw=el("div","cmp-row");rw.appendChild(el("span","lab",label));var bars=el("div","cmp-bars"),i0=el("i","b0"),i1=el("i","b1 nb-"+(NB[label]||"ink"));i0.style.width=Math.round(b0/max*100)+"%";i1.style.width=Math.round(b1/max*100)+"%";add(bars,i0,i1);rw.appendChild(bars);
    var val=el("span","val"),to=el("span","nw");if(b0!==b1){val.appendChild(el("s",null,String(b0)));val.appendChild(document.createTextNode(" "));var dr=el("span","dir",b1>b0?"↑ ":"↓ ");dr.setAttribute("aria-hidden","true");to.appendChild(dr);to.appendChild(el("span","said",b1>b0?" up to ":" down to "));}var fu=el("span","fu");fu.appendChild(document.createTextNode(String(b1)));fu.appendChild(el("small",null,"\u00A0"+unit));to.appendChild(fu);val.appendChild(to);rw.appendChild(val);cmp.appendChild(rw);}   /* the arrow stays with the new figure (screen review B4) */
  row("Energy",d.kcal,a.kcal,"kcal",mx,true);row("Protein",d.protein,a.protein,"g",Math.max(d.protein,a.protein,1));row("Carbs",d.carbs,a.carbs,"g",Math.max(d.carbs,a.carbs,1),true);row("Fats",d.fats,a.fats,"g",Math.max(d.fats,a.fats,1),true);
  inst.appendChild(cmp);
  var sumr=el("p","tsub");sumr.appendChild(document.createTextNode("Sugar rise: "));sumr.appendChild(el("b",bandCls(r0.band),r0.band));if(r1.band!==r0.band){sumr.appendChild(document.createTextNode(" → "));sumr.appendChild(el("b",bandCls(r1.band),r1.band));}
  if(f0!=null){sumr.appendChild(document.createTextNode(" · Close to your target: "+f0+(f1!==f0?"\u00A0→\u00A0"+f1:"")+"\u00A0/\u00A0100"));}
  inst.appendChild(sumr);v.appendChild(inst);
  var mh=el("div","sec-h");mh.appendChild(el("h3",null,"Moves you can make"));v.appendChild(mh);
  var mv=el("div","moves");r.hacks.forEach(function(h,k){var b=el("button","move");b.type="button";b.id="move-"+k;setPressed(b,!!UI.rmoves[k]);var ii=el("i");ii.appendChild(ic("check"));
    var tx=el("span");tx.appendChild(document.createTextNode(h.title));var bits=[];if(h.deltaKcal)bits.push(Math.abs(h.deltaKcal)+"\u00A0kcal "+(h.deltaKcal>0?"more":"less"));if(h.deltaProtein)bits.push(Math.abs(h.deltaProtein)+"\u00A0g protein "+(h.deltaProtein>0?"more":"less"));   /* no bare minus sign (R2-B6 081-4) */if(h.kind==="sequence"||h.kind==="move")bits.push("softens the rise");
    if(bits.length)tx.appendChild(el("small",null,bits.join(" · ")));add(b,ii,tx);b.addEventListener("click",act(function(){var nx=JSON.parse(JSON.stringify(UI.rmoves));nx[k]=!nx[k];return rescueWhy(r,nx);},function(){
      /* S5 and S6 on the moves ticked together, tick or untick (audit B7): a change that breaks them is refused, nothing else moves */
      UI.rmoves[k]=!UI.rmoves[k];render();}));mv.appendChild(b);});
  v.appendChild(mv);
  var rm=r.meal||C.meal,had=btn("btn primary","I had this, for "+mealName(rm).toLowerCase(),"check","rescue-had");   /* logged to the meal it was worked out for */
  had.addEventListener("click",act(function(){var w=rescueWhy(r,UI.rmoves);if(w)UI.rmoves={};return w;},function(){clearSlot(rm);logEv("rescued",{title:d.name,kcal:a.kcal,protein:a.protein,carbs:a.carbs,fats:a.fats,fiber:a.fiber},rm);UI.rres=null;UI.rtext="";pickMeal(rm);show("plate");toast(countedLine(rm));}));
  v.appendChild(had);
  v.appendChild(el("p","fine","Numbers are estimates for the dish as usually served. Restaurants vary."));
}

/* ---------- sheets: my food, how targets are worked out, logging another meal ---------- */
var SHEETFROM=null;
function behind(on){["scroll","tabs"].forEach(function(id){var x=$(id);if(!x)return;if(on){x.setAttribute("inert","");x.setAttribute("aria-hidden","true");}else{x.removeAttribute("inert");x.removeAttribute("aria-hidden");}});var t=document.querySelector(".top");if(t){if(on)t.setAttribute("inert","");else t.removeAttribute("inert");}}
var _toast=toast;function toastOut(t,warn){var u=document.querySelector("#toast use");if(u)u.setAttribute("href",warn?"#i-info":"#i-check");_toast(t,warn);toastClear();toastWatch();setTimeout(toastClear,0);setTimeout(toastClear,150);}   /* read again after the tap's redraw (a refuse() comes before render()) */
/* The toast never lies over the skipped-meal medicines warning or the urgent card (owner, 12 Dec, yes to the 320x568 toast fix): it goes to the top of the screen,
   and where it would cover one there too it is not shown (its sentence is still in #said). Read again while the page scrolls under it. Nor over the one-tap question, or "Reopen lunch" and
   "Plan dinner" on a counted meal: a tap meant to put the message away reached the button under it and took the meal out again (Critic round 46, F1). */
function toastHits(n){var r=n.getBoundingClientRect();if(!r.height)return false;return [].some.call(document.querySelectorAll('#scroll [role="note"],#scroll h2.urgent,#refer-card h2,#refer-card-r h2,#not-saved,#log-note,#sheet [role="note"],#sheet h2.urgent,#unwell-card-l,#unwell-card,#unwell-card-r,#slot-change,#slot-next'),function(e){var q=(e.tagName==="H2"?e.parentNode:e).getBoundingClientRect();return q.height>0&&q.bottom>r.top&&q.top<r.bottom;});}
function toastClear(){var n=$("toast");if(!n)return;n.classList.remove("toast-top");if(n.hidden||!toastHits(n))return;n.classList.add("toast-top");if(toastHits(n))n.hidden=true;}
(function(){var sc=$("scroll");if(sc)sc.addEventListener("scroll",function(){var n=$("toast");if(n&&!n.hidden)toastClear();},{passive:true});
  if(window.MutationObserver)new MutationObserver(toastWatch).observe(document.body,{childList:true,subtree:true});})();   /* the toast is shown: watch it (audit 3, M1) */
var TOASTRAF=0;function toastWatch(){if(TOASTRAF)return;(function f(){var n=$("toast");if(!n||n.hidden){TOASTRAF=0;return;}toastClear();TOASTRAF=requestAnimationFrame(f);})();}   /* read on every frame while the toast is shown: a redraw, a scroll anywhere, a turned or resized screen, a focus (audit 4, M1) */
toast=function(t,warn){if(UI.saveFail&&saveNotice())return;toastOut(t,warn);};   /* the tap's own line ("Counted for lunch") is not shown over a change the store does not hold */
/* The notice after a tap whose write failed (round 13; round 14, safety audit of b54d20e, B1, m6 and c4). It is decided once, after the tap's last write, background
   writes of the same run included (a typed referral is answered and kept in the same tap), from the store: heldNow() asks whether the store holds the change, never one
   write's return value. Still not stored: the not-saved line at the top of the tab is the one notice, with no toast, whatever the change was (owner, 30 Nov, "Line at
   the top, no toast": a Your day tap, a Builder share, the plates put away when the hold comes up). A toast said the sentence again and lay over the
   skipped-meal low-sugar warning, the kidney referral and the hold card on 568 to 740 px phones. The line is brought into view when the tap left it above the screen.
   The spoken line (#said) is written here, not by a toast: after "Skipped it" on medicines the warning first, then the not-saved sentence (round 12, S6). Stored by
   then: nothing says "Not saved", and the tap shows what it shows when its write lands. A later write that stores it takes the line and the sentence away (lineSync). */
function saveNotice(){if(!UI.saveFail)return false;UI.saveFail=0;if(!heldNow())return false;
  var tn=$("toast");if(tn)tn.hidden=true;lineSync(true);var sd=$("said").textContent||"",lead=UI.saidWarn?MEDSWARN:sd.indexOf(MEDSTYPED)===0?MEDSTYPED:SAIDCARD&&sd.indexOf(SAIDCARD)===0?SAIDCARD:"";$("said").textContent=(lead?lead+" ":"")+SAVEFAIL;lineInView();return true;}   /* an earlier tap's toast ("Counted for lunch") does not stay over a change that was not stored */
function lineInView(){try{var l=$("not-saved"),s=$("scroll");if(!l||!s||!l.getBoundingClientRect)return;var a=l.getBoundingClientRect(),b=s.getBoundingClientRect();if(a.top<b.top)s.scrollTop-=b.top-a.top+8;}catch(e){}}
/* My food: answers changed by any way out (Done, the band above, Escape) make today's plates again; no change keeps them (screen review B3) */
var ANS0="",SAFE0="";function answers(){return JSON.stringify([profileOut(),P.conds,P.meds]);}
/* what the food rules are made of: a change here makes every kept plate unsafe to show; any other answer keeps them for "Show my last plates" (R2-B4 053-1) */
function rules(){return JSON.stringify([P.diet,P.leave.slice().sort(),P.conds.slice().sort(),P.meds,P.age,P.cm,P.kg,P.sex,P.act]);}   /* the body figures set the usual size (audit B9) */
/* "at": the question the sheet opens on, when a card sends the person to one answer (screen review B2, B6) */
function openSheet(kind,at){if(storeCheck()===false)return;SHEETFROM=document.activeElement;   /* the sheet opens on the store as it is now */UI.sheet=kind;sheetEntry();if(kind==="food"){ANS0=answers();SAFE0=rules();BODY0=[P.age,P.cm,P.kg];TICK0=tickNow();}$("sheet").hidden=false;behind(true);renderSheet();setTimeout(function(){var d=at&&$(at);if(d){var qs=d.closest(".qs")||d;qs.scrollIntoView({block:"start",behavior:"auto"});d.focus({preventScroll:true});return;}d=$("sheet-done");if(d)d.focus({preventScroll:true});},30);}
/* My food closes any way but Done (Escape, a tap outside) without saving a partial body: the three body figures go back as they were stored when the sheet opened (no clamp, no zero),
   every other answer the person changed is kept (Critic r21 F3). A phone that held a partial body before the sheet opened keeps it and reaches the body card.
   Done saves that screen (owner, 24 Nov, "Done saves that screen (Recommended)"): Done, or a close, after an answer changed in this sheet since it opened reads the store again
   and writes every My food answer from what the sheet shows, whole; another tab's write since the sheet opened is taken in for everything else. With nothing changed in the
   sheet, Done or a close saves nothing and the page is drawn again from the store, so another tab's Kidney, pregnancy or Leave out tick stays (owner, 24 Nov, "Save only
   changes (Recommended)"). After a save the hold check reads that saved set-up: insulin, sugar tablets or not sure switch the hold off (its fact stays stored: "Hold returns").
   A save the phone could not store closes the sheet too; its answers are used for this page's life and a line says so until a save succeeds (owner, 25 Nov, "Use it for now (Recommended)"). While My food is open this tab sends nothing ("Send nothing (Recommended)");
   what waited is asked for here, with the saved set-up. */
var BODY0=[0,0,0];
/* A tick in My food is stored at once (release audit, F06: Kidney ticked, then the phone's Back or a refresh, and the tick was gone with no word). Only what this tap changed is laid over the answers as np6 holds them now, so
   another tab's tick stays; Done, or any close, still saves the whole sheet as before. Goal, home food, nutrient and body figures wait for the close. A write that fails here says nothing: Done writes again and says so. */
var TICK0=null;function tickNow(){return {diet:P.diet,meds:P.meds,conds:P.conds.slice(),leave:P.leave.slice()};}
function foodTick(){if(UI.sheet!=="food"||!TICK0)return;var a=TICK0,b=tickNow();if(JSON.stringify(a)===JSON.stringify(b))return;TICK0=b;
  function lay(was,is,st){st=Array.isArray(st)?st.filter(function(x){return was.indexOf(x)<0||is.indexOf(x)>=0;}):[];is.forEach(function(x){if(was.indexOf(x)<0&&st.indexOf(x)<0)st.push(x);});return st;}
  commit(null,{bg:true,set:function(p){if(a.diet!==b.diet)p.diet=b.diet;p.leave=lay(a.leave,b.leave,p.leave);var c0=Array.isArray(p.conds)?p.conds:[];p.conds=lay(a.conds,b.conds,c0);
    if(canon(c0)!==canon(p.conds)||a.conds.length!==b.conds.length)p.health=healthOf(p.conds)||"none";if(a.meds!==b.meds)p.meds=b.meds;if(p.conds.indexOf("diabetes")<0)p.meds="";}});}
/* the phone's Back closes an open sheet, not the app (F06): an open sheet has a history entry of its own. Closed any other way, that entry is taken back (BACKING until the browser says so) */
var SHEETHIST=false,BACKING=false;
function sheetEntry(){if(SHEETHIST||BACKING)return;try{history.pushState({npSheet:1},"");SHEETHIST=true;}catch(e){}}
function sheetEntryOff(){if(!SHEETHIST)return;SHEETHIST=false;try{BACKING=true;history.back();}catch(e){BACKING=false;}}
if(window.addEventListener)window.addEventListener("popstate",function(){if(BACKING){BACKING=false;if(UI.sheet)sheetEntry();policyEntry();return;}if(POL&&POL.hist){POL.hist=false;policyClose();return;}if(!SHEETHIST)return;SHEETHIST=false;if(UI.sheet)closeSheet();});
if(window.addEventListener)window.addEventListener("hashchange",function(){if(/[#&]k=/.test(location.hash))location.reload();});   /* a coach's link opened in a tab that already shows the app */
function closeSheet(){var food=UI.sheet==="food";if(food&&bodyNeed()){P.age=BODY0[0];P.cm=BODY0[1];P.kg=BODY0[2];}
  var fd=food&&answers()!==ANS0;UI.sheet="";UI.wipe=false;
  if(fd){var sf=rules()!==SAFE0,ok=commit(function(){if(sf)STORE.res={};STORE.shown={};pruneStale();UI.rres=null;UI.alc={};UI.swp=0;UI.swb=0;},{whole:true});   /* an answer made under the old rules is not shown again (M9) */
    if(ok===false){if(STOREGONE)return;var rw=storeRead();UI.unsaved=!(rw&&rw.raw&&canon(rw.raw.p)===canon(P));}   /* a tick is stored as it is made (foodTick): when np6 already holds these answers, nothing is left unsaved. Otherwise not stored (owner, 25 Nov, "Use it for now (Recommended)"): the sheet closes and its answers are used for this page's life; the line stays until a save succeeds */
    else UI.unsaved=false;   /* stored: the answers in use are the store's */
    if(medsFact()&&medsSetupOK())medsHoldOff();}
  else if(food){var cur=storeRead();if(cur&&storeTake(cur,!!UI.unsaved,true)===false)return;}   /* nothing changed here: nothing is written; the store is taken in as it is (answers in use that could not be stored stay) */
  sheetEntryOff();if(food&&blocked()&&!UI.unsaved&&kpFact())kpOff();   /* ticked in My food: the question is answered */
  $("sheet").hidden=true;behind(false);if(SHEETFROM&&SHEETFROM.focus)try{SHEETFROM.focus({preventScroll:true});}catch(e){}SHEETFROM=null;
  if(fd||kpHeld()||!STAMP||UI.drawnR!==STAMP.r)render();   /* drawn again after a save, or when the store moved while the sheet was open; otherwise the screen is the store's and focus goes back to what opened it */
  if(food){var pd=UI.pend||[];UI.pend=[];pd.forEach(function(f){f();});}}
document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(POL)policyClose();else if(UI.sheet)closeSheet();});
/* another tab changed the store or the medicine hold: read it now and redraw. This only makes it sooner: every write, every request and every redraw reads the store first */
function onStore(e){if(e&&(e.key===null||e.key==="np6"||e.key===MEDSKEY||e.key===KPKEY)){if(storeCheck()===false)return;if(UI.sheet!=="food")render();}}   /* a read that fails draws again too: no plate from this page's memory (round 18) */   /* behind the log or targets sheet too; My food keeps what it shows */
if(window.addEventListener)window.addEventListener("storage",onStore);
function sheetHead(c,title,doneLabel,onDone,id){id=id||"sheet";c.appendChild(el("div","grab"));var h=el("div","sheet-h"),t=el("h2",null,title);t.id=id+"-title";c.setAttribute("aria-labelledby",id+"-title");h.appendChild(t);var dn=btn(doneLabel==="Close"?"btn":"btn primary",doneLabel||"Done",null,id+"-done");dn.style.minHeight="44px";dn.style.padding="0 20px";dn.addEventListener("click",onDone);h.appendChild(dn);c.appendChild(h);}
function logOther(text,unwell,tap){
  if(UI.lbusy||UI.lock)return;if(dayOf(Date.now())!==DAY)refresh();   /* the day first (round 21; safety audit of 4acaf3a, m19): a log sheet open across 4 am stores today's flag under today, as Plate and Rescue do through render() */if(storeCheck()===false&&!(typeof typedReferral==="function"&&typedReferral(text||"",profileOut(),unwell||"ask")))return;UI.lbusy=true;   /* a store gone in another tab sends nothing, but typed text is still read first (round 19, M2) */UI.lerr="";UI.lask=null;UI.ltext=text;UI.lmeal=C.meal;renderSheet();
  var body={profile:profileOut(),ctx:{meal:C.meal,time:clockText(),text:text||"",photo:false}};body.ctx.unwell=unwell||"ask";
  var sent=askedFor();
  api("/api/log",body,function(s,j){UI.lbusy=false;if(j.code==="sheet"){sheetWait(function(){logOther(text,unwell);});return;}
    if(askedFor()!==sent){if(!blocked())logOther(text,unwell);else renderSheet();return;}
    if(s===200&&j.status==="ask_unwell"&&text)UI.lask=text;   /* the one-tap question (round 18) */
    else if(s===200&&j.status==="ok")UI.lres=j;else if(s===200&&j.status==="refer"){UI.lretry=false;var ll=j.urgent&&typeof lowStepOf==="function"?lowStepOf(text):"";UI.lerr=(j.urgent?URGENTLINE+" "+(ll?ll+" ":""):"")+SAFETY+" Next Plate does not count meals for this.";}   /* S7: a referral shows as one, the line to get help now first */
    else if(s===200){UI.lretry=false;UI.lerr="That didn't read as a meal. Name what you ate and how much.";}else{UI.lretry=RETRY(j.code);UI.lerr=errText(j.code,"log");lockOn(j.code);}
    if(UI.lerr)$("said").textContent=UI.lerr;
    if(UI.sheet==="log")renderSheet();},tap===true);
}
function renderSheet(){
  var sh=$("sheet");sh.textContent="";var c=el("div","sheet-card");c.setAttribute("role","dialog");c.setAttribute("aria-modal","true");
  if(UI.sheet==="targets"){
    c.setAttribute("aria-label","How your targets are worked out");sheetHead(c,"How these numbers are worked out","Close",closeSheet);
    var d=PL?PL.day:null;if(d){var hd=el("p","dayhead","Your day: about "+d.kcal+"\u00A0kcal, "+d.protein+"\u00A0g protein and "+d.fiber+"\u00A0g fibre.");hd.id="day-head";c.appendChild(hd);
      var ul=el("ul","why-list");d.notes.forEach(function(nn){var li=el("li"),s=el("span");s.appendChild(el("b",null,nn[0]+" "));s.appendChild(document.createTextNode(nn[1]));li.appendChild(s);ul.appendChild(li);});c.appendChild(ul);
      c.appendChild(el("p","fine","Every figure is an estimate from standard formulas and published guidelines, set for your age, body and goal. If one looks wrong for you, ask your coach. They are not a medical prescription."));}
    sh.appendChild(c);return;}
  if(UI.sheet==="log"){
    c.setAttribute("aria-label","What did you have");sheetHead(c,"What did you have for "+mealName(C.meal).toLowerCase()+"?","Close",closeSheet);
    if(!UI.lres){
      var f=el("form","rin login");f.autocomplete="off";var i=el("textarea");i.id="login";i.rows=2;i.maxLength=200;i.placeholder="What you ate, and how much";i.value=UI.ltext||"";i.setAttribute("aria-label","What you ate");
      i.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event("submit",{cancelable:true}));}});
      var lref=UI.lerr.indexOf(SAFETY)>=0;   /* referred: the note reads as a referral, and "Count it" (which only sends the words again) is not the main button */
      var go=btn(UI.lerr&&UI.lretry||UI.lock||lref||UI.lask?"btn":"btn primary","Count it","check","log-go");go.type="submit";go.disabled=!!UI.lbusy||!!UI.lock;   /* a worded button; the box shows the whole meal (screen review B3) */
      f.addEventListener("submit",function(e){e.preventDefault();var t=i.value.trim();UI.ltext=i.value;if(t&&!UI.lock)logOther(t,null,true);if(UI.lbusy)try{var l=UI.ltext;UI.ltext="";draftKeep();UI.ltext=l;}catch(e2){}});
      i.addEventListener("input",function(){UI.ltext=i.value;draftKeep();});   /* the words stay when the sheet is closed and opened again */add(f,i,go);c.appendChild(f);
      if(UI.lask&&!UI.lbusy){var la=UI.lask;c.appendChild(unwellCard("unwell-card-l",la,function(){UI.lask=null;logOther(la,"yes",true);},function(){UI.lask=null;logOther(la,"no",true);}));}   /* the one-tap question (round 18) */
      if(UI.lbusy){c.appendChild(waitLine("Working out what that adds up to"));c.appendChild(el("p","tsub","It can take a minute or so."));}   /* R2-B4 055-1, 055-3 */
      if(UI.lerr){var n=el("div",lref?"note refer":"note err"),nt=el("div");n.id="log-note";n.tabIndex=-1;n.appendChild(ic(lref?"shield":"info"));
        var ul0=lref&&UI.lerr.indexOf(URGENTLINE)===0;if(ul0){nt.appendChild(el("p",null,""));nt.lastChild.appendChild(el("b",null,URGENTLINE));}nt.appendChild(el("p",null,ul0?UI.lerr.slice(URGENTLINE.length+1):UI.lerr));
        if(UI.ltext&&UI.lretry){var lb=btn("btn primary","Try again","refresh","log-retry");lb.addEventListener("click",function(){UI.lerr="";logOther(UI.ltext,null,true);});nt.appendChild(lb);}
        n.appendChild(nt);c.appendChild(n);}
      if(!lref)c.appendChild(el("p","fine","Say it the way you'd tell a friend. It is counted, not judged, and the rest of your day adjusts. What you type goes to Google Gemini."));
      else c.appendChild(el("p","fine","What you type goes to Google Gemini."));   /* the box and "Count it" stay live on a referral, so the notice stays too (Critic round 39, finding 8) */
      sh.appendChild(c);setTimeout(function(){var nn=$("log-note")||$("unwell-card-l-q");if(nn){nn.focus();return;}var x=$("login");if(x&&!UI.lbusy)x.focus();},60);return;}   /* after an error the note has focus, so no keyboard covers it */
    var r=UI.lres;c.appendChild(el("h3","dish",r.title));
    var ul2=el("ul","measures");r.items.forEach(function(it){var li=el("li"),qy=el("span","qty g");qy.appendChild(document.createTextNode(String(it.grams)));qy.appendChild(el("small",null,"g"));var fd=el("span","food");fd.appendChild(el("b",null,it.food));add(li,qy,fd);ul2.appendChild(li);});c.appendChild(ul2);
    var lk=el("p","logk");lk.appendChild(el("b",null,"≈\u00A0"+r.kcal));lk.appendChild(el("small",null,"\u00A0kcal"));c.appendChild(lk);
    c.appendChild(el("p","tsub",r.protein+"\u00A0g protein · "+r.carbs+"\u00A0g carbs · "+r.fats+"\u00A0g fats · "+r.fiber+"\u00A0g fibre (an estimate)"));
    if(r.assumed)c.appendChild(el("p","fine","Assumed: "+r.assumed));
    var row=el("div","pick-acts"),fix=btn("btn","Change it",null,"log-fix");fix.addEventListener("click",function(){UI.lres=null;renderSheet();});
    var ok=btn("btn primary","Yes, count it","check","log-ok");ok.addEventListener("click",act(null,function(){clearSlot(C.meal);logEv("other",{title:r.title,text:UI.ltext,kcal:r.kcal,protein:r.protein,carbs:r.carbs,fats:r.fats,fiber:r.fiber});unAsk();UI.lres=null;UI.ltext="";closeSheet();render();$("scroll").scrollTop=0;toast(countedLine(C.meal));},closeSheet));
    add(row,fix,ok);c.appendChild(row);sh.appendChild(c);return;}
  c.setAttribute("aria-label","My food");
  sheetHead(c,"My food","Done",function(){if(bodyNeed()){var nd=$("body-need"),t=nd&&!nd.hidden?nd:["age","cm","kg"].map(function(k){return $("body-"+k);}).filter(function(i){return i&&i.value&&bodyRead(i.id.slice(5),i.value).good===false;})[0]||nd;if(t){t.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"});t.focus({preventScroll:true});}return;}closeSheet();});
  function again(soft){foodTick();if(!soft)renderSheet();}
  goalQs(c,again);foodQs(c,again);healthQs(c,again);bodyQs(c,again);
  var dq=el("div","qs data");dq.appendChild(el("h2",null,"Your data"));
  dq.appendChild(el("p",null,"Your answers and your food record are kept on this phone. There is no account, and no name is sent. A random number made on this phone goes with each request, only to count the plates it asks for in a day."));
  dq.appendChild(el("p",null,"Google Gemini plans for you. It gets your answers, a summary of your meals from up to 90 days and what you type."));
  dq.appendChild(el("p",null,"This happens each time Next Plate plans a plate (also when you open it), counts a meal you typed or rescues a dish."));
  if(typeof consentOn==="function"&&consentOn())consentWords(dq,true);
  wipeBox(dq,renderSheet);
  c.appendChild(dq);sh.appendChild(c);bodyGate();
}
$("sheet").addEventListener("click",function(e){if(e.target===$("sheet"))closeSheet();});
$("myfood").addEventListener("click",function(){openSheet("food");});
["plate","build","rescue"].forEach(function(v){$("tab-"+v).addEventListener("click",function(){show(v);});});
window.__np6={ev:function(){return EV;},file:function(){return FILE;},plan:function(){return PL;},hooks:function(){return HOOKS;},
  /* read by the safety tests (test/safety/two-tabs.js) under names the minifier keeps, so the same cells run on the served page; each reads, or does what a tap does */
  t:{sig:function(){return JSON.stringify([P,C,EV,STORE,APP,UI.sheet,UI.open,UI.err,STAMP,MEDSFACT,EVPEND]);},pend:function(){return JSON.stringify(EVPEND);},done:function(){return !!P.done;},held:function(){return medsHeld();},kp:function(){return kpHeld();},ok:function(){return medsSetupOK();},
    prof:function(){return JSON.stringify(profileOut());},blocked:function(){return blocked();},heldKeys:function(){return Object.keys(HELD).join();},urgent:function(){return blockedUrgent();},plan:function(fresh){UI.busy="";if(fresh)STORE.shown={};makePlates("");},tune:function(){tune(curKey(),UI.sel);},
    snack:function(){/* reads the snack offer at lunch with 40 kcal left, then puts snackRoom back */var r=snackRoom;snackRoom=function(){return 40;};C.meal="lunch";refresh();var o=nextOffer();snackRoom=r;return JSON.stringify(o);}}};
draftBack();
/* the page itself is kept on the phone by /sw.js, so it opens with today's plates when there is no signal (F74) */
try{if(navigator.serviceWorker&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).catch(function(){});}catch(e){}
render();
})();
