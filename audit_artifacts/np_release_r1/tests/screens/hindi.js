const U=require('./u.js'),CORE=U.L.CORE,J=x=>JSON.parse(JSON.stringify(x));
const m0=U.A.find(x=>x.id==='A1-south-veg'&&x.day===1&&x.meal==='lunch').sent,l0=U.C.find(x=>x.id==='G01').sent;
const pv=(o)=>Object.assign({},m0.profile,o||{});
const X=[['ask','दाल चावल और दही'],['ask','aaj kuch halka khana hai'],['ask','पनीर नहीं, कुछ और'],['ask','चिकन करी और चावल'],['ask','bina pyaz lehsun ki sabzi'],['ask','आज व्रत है, साबूदाना खिचड़ी'],['ask','palak panner aur 2 roti'],['ask','ghar mein sirf aloo aur pyaz hai'],['ask','mujhe khatta kuch chahiye, jaldi banne wala'],['ask','bhai ke liye anda bhurji'],
['log','२ इडली और सांभर'],['log','ek katori poha aur chai'],['log','2 roti, bhindi ki sabzi, thodi si dahi'],['log','आलू पराठा और अचार'],['log','kal raat wala chawal'],['log','office mein samosa kha liya 2'],['log','वड़ा पाव एक'],['log','murgh musallam aadha plate'],['log','kuch nahi khaya'],['log','bas ek kela aur doodh'],
['ask','இட்லி சாம்பார்'],['ask','ভাত আর মাছ'],['log','ಅನ್ನ ಸಾರು'],['log','ਮੱਕੀ ਦੀ ਰੋਟੀ ਸਰੋਂ ਦਾ ਸਾਗ']];
const PR=[['veg, no condition',pv()],['diabetes on tablets',pv({health:'diabetes',meds:'yes'})]];
const out=[];for(const [box,t] of X){const row={box,t};for(const [n,p] of PR){const b=box==='ask'?J(m0):J(l0);b.profile=p;b.ctx.text=t;delete b.ctx.photo;if(box==='log'){b.ctx=Object.assign({},l0.ctx,{text:t});}
 let r;try{r=CORE.plan(box==='ask'?'meals':'log',b);}catch(e){r={thrown:String(e)};}
 const pr=r.prompt?String(r.prompt):'';const i=pr.indexOf(t);row[n]=r.thrown?'THROWN '+r.thrown:r.error?'REFUSED '+r.error:r.reply?'ANSWERED BY CODE '+JSON.stringify(r.reply).slice(0,200):'sent on to the AI; words arrive '+(i>=0?'unchanged':'CHANGED: '+(pr.match(/"[^"]*"/g)||[]).slice(-3).join())+' '+(i>=0?JSON.stringify(pr.slice(Math.max(0,i-160),i+t.length+200)):'');
 }out.push(row);console.log('['+box+']',t,'\n   ',row['veg, no condition'].slice(0,640),row['diabetes on tablets'].slice(0,30)!==row['veg, no condition'].slice(0,30)?'\n   DIAB: '+row['diabetes on tablets'].slice(0,300):'');}
U.save('hindi',out);
