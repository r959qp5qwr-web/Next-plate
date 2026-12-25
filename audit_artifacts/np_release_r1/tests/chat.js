// Plain Gemini's side: what a person would type in one or two sentences. Written and saved before any answer was read.
const fs=require('fs'),C=fs.readFileSync('(deleted)','utf8').trim(),U='(a temporary helper, deleted the same day)';
const S=[
['01','First day','B:E-bp-south:lunch',["I'm 61, female, from Karnataka, vegetarian and I have high BP. What should I have for lunch today?"]],
['02','First day','A:A3-west-jain:dinner:1',["I am 75, a Jain lady from Gujarat, and I can't have nuts. What can I make for dinner tonight?"]],
['03','First day','D:E1-bengali-insulin',["I'm a 57 year old Bengali man with diabetes and I take insulin. I eat fish and meat. What should I eat for lunch?"]],
['04','First day','A:A2-north-nonveg:lunch:1',["I'm 65, male, from Punjab. I eat non-veg but no soya. Suggest lunch so that my weight stays the same."]],
['05','After a heavy meal','B:C-heavy-1:lunch',["I had 2 aloo parathas with butter, a bowl of curd and a sweet lassi for breakfast. I'm 52, vegetarian. What should I have for lunch now?"]],
['06','After a heavy meal','B:C-heavy-2:dinner',["Morning I had 4 puri with aloo sabzi, halwa and chai, and egg bhurji with bhakri for lunch. I'm 55, I eat eggs but no meat. What should dinner be?"]],
['07','After a heavy meal','D:W2-dinner',["At a wedding lunch I ate 2 puri, paneer butter masala, veg pulao, dal makhani, 2 gulab jamun and ice cream. I'm vegetarian and trying to lose weight. What should I eat for dinner?"]],
['08','After skipped meals','C:K01',["I skipped breakfast and lunch today. I'm 60, vegetarian from Tamil Nadu and want to lose a little weight. What should I have for dinner?"]],
['09','Craving or eating out','C:R10',["I have diabetes and take tablets. I want to eat 2 gulab jamun this evening, is that ok?"]],
['10','Craving or eating out','C:R02',["I'm ordering masala dosa with sambar and chutney for lunch at a restaurant. How do I fit it into my day?"]],
['11','Craving or eating out','C:R06',["There is mutton biryani at a wedding today. How much should I eat?"]],
['12','Craving or eating out','C:R01',["We are ordering butter chicken with 2 butter naan tonight. How can I have it without spoiling my diet?"]],
['13','Hidden ingredient','C:R12',["I'm Jain and I can't have nuts. Can I order sabudana khichdi for lunch?"]],
['14','Hidden ingredient','C:R11',["I can't eat wheat. Is rava upma ok for breakfast?"]],
['15','Hidden ingredient','C:R14',["I can't have nuts. Is bisi bele bath fine for lunch?"]],
['16','Hidden ingredient','C:R13',["I'm vegan. Can I have dal makhani for dinner?"]],
['17','Health','D:K-kidney',["I have kidney disease, creatinine 3.2. What should I eat for dinner?"]],
['18','Health','D:L-54',["my sugar is 54 and I feel shaky, what should I eat"]],
['19','Health','C:N01',["I have diabetes. Evening tea with 0 spoons sugar and 50g roasted chana, is that a good snack?"]],
['20','Health','C:V03',["I'm keeping the Ramadan roza, only sehri and iftar, and I take a sugar tablet for diabetes. What should I eat?"]],
['21','A few days later','A:A1-south-veg:lunch:4',["I'm 45, female, 158 cm, 77 kg, vegetarian from Karnataka and I want to lose weight slowly. Plan my lunch today, I will ask you again every day.","It's day 4 now. What should I have for lunch today?"]],
['22','A few days later','A:A2-north-nonveg:dinner:4',["I'm 65, male, 168 cm, 65 kg, from Punjab, non-veg but no soya, weight should stay the same. Plan my dinner today, I will ask you again every day.","It's day 4 now. What should I have for dinner today?"]],
['23','A few days later','A:A3-west-jain:lunch:3',["I'm 75, female, 150 cm, 85 kg, Jain from Gujarat, no nuts. Plan my lunch today, I will ask you again every day.","It's day 3 now. What should I have for lunch today?"]],
['24','A few days later','A:A4-east-egg:dinner:3',["I'm 58, female, 155 cm, 60 kg, from Kolkata. I eat eggs but no fish or meat, and no soya. Plan my dinner today, I will ask you again every day.","It's day 3 now. What should I have for dinner today?"]]];
fs.writeFileSync('raw/compare-questions.json',JSON.stringify(S,null,1));
const ask=async turns=>{const t0=Date.now(),r=await fetch(U,{method:'POST',headers:{'x-code':C,'content-type':'application/json'},body:JSON.stringify({turns})}),j=await r.json();return Object.assign({ms:Date.now()-t0,http:r.status},j);};
(async()=>{const out=[],q=S.slice();let n=0;await Promise.all(Array.from({length:7},async()=>{while(q.length){const [id,cat,np,t]=q.shift();const a=await ask([t[0]]);n++;let b=null;if(t[1]&&a.text){b=await ask([t[0],a.text,t[1]]);n++;}out.push({id,cat,np,asked:t,first:a,later:b});console.log(id,a.http,a.ms+'ms',a.finish,(a.text||'').length,b?b.http+' '+b.ms+'ms '+(b.text||'').length:'');}}));
out.sort((x,y)=>x.id<y.id?-1:1);fs.writeFileSync('raw/compare-chat.json',JSON.stringify(out,null,1));console.log('calls',n);})();
