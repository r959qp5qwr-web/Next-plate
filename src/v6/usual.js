/* What this home eats, learned from what the person already does in the app (owner, 27 Dec: no new questions, buttons or screens).
   Since 31 Dec the dishes, gaps and plates are decided in src/v6/learn.js over 90 days; lists 2 and 3 here still answer a request from an older page, which sends no summary.
   Three things, all worked out on the phone from its own food log:
     1. a list of dishes typed in the ask box ("rice, rasam, beans palya") is what the plate is made of, and nothing else goes on it;
     2. a dish typed or eaten on two days of the last seven, at that kind of meal, is a usual dish: plate 1 is built from those;
     3. a dish passed over or swapped away on two days of the last seven, and not eaten since, is not offered at that kind of meal.
   List 2 looks back seven days; the "I agree" words (PARAM.consent) cover a summary of 90.
   None of it changes a size, a health rule or a food rule: the target and the checks are the same, and silence is never read as a yes. */
var USUALMAX=8,USUALDAYS=2;
var DISHSAME={channa:"chana",chawal:"rice",bhaat:"rice",bhat:"rice",dahi:"curd",mosaru:"curd",yogurt:"curd",yoghurt:"curd",phulka:"roti",chapathi:"roti",chapati:"roti",chapatis:"roti",chappathi:"roti",chapatti:"roti",rotti:"roti",saaru:"rasam",saru:"rasam",chaaru:"rasam",huli:"sambar",sambhar:"sambar",daal:"dal",dhal:"dal",
  anda:"egg",aloo:"potato",gobi:"cauliflower",gobhi:"cauliflower",palak:"spinach",bhindi:"okra",baingan:"brinjal",eggplant:"brinjal",idly:"idli",avalakki:"poha",aval:"poha",uppittu:"upma",kidney:"rajma",chickpea:"chole",chickpeas:"chole",chholay:"chole",chhole:"chole",bhakri:"roti",bhakhri:"roti",raita:"curd",pitla:"besan",pithla:"besan",zunka:"besan",kosambari:"kosambari"};
/* words that say how, not what: two dishes are not the same dish because both are a palya or both are steamed */
var DISHHOW=/^(?:plain|steamed|boiled|cooked|homemade|home|made|style|hot|warm|fresh|leftover|some|a|an|the|of|little|bit|low|oil|less|light|simple|mixed|curry|sabzi|sabji|subzi|palya|poriyal|thoran|kura|bhaji|fry|stir|fried|gravy|masala|tadka|side|dish|whole|wheat|set|and|with|in|green|red|white|brown)$/;
function dishWords(t){var a=String(t||"").toLowerCase().replace(/[^a-z\s]/g," ").split(/\s+/).filter(Boolean).map(function(w){var b=DISHSAME[w]||w;if(b.length>3&&/[^s]s$/.test(b))b=b.slice(0,-1);return DISHSAME[b]||b;});
  var s=a.filter(function(w){return !DISHHOW.test(w);});return (s.length?s:a).filter(function(w,i,l){return l.indexOf(w)===i;});}
function dishKey(t){return dishWords(t).sort().join(" ");}
/* one dish as a short plain name, or "" when it does not read as one: letters only, one to four words, no counts or measures */
function dishName(t){var x=String(t||"").toLowerCase().replace(/\([^)]*\)/g," ").replace(/\b\d+(?:\.\d+)?\s*(?:g|gm|gms|grams?|ml|kcal|nos?|pcs?|pieces?)?\b/g," ").replace(/^[\s.\-:]+|[\s.\-:!]+$/g,"").replace(/^(?:some|a|an|the|little|bit of|leftover)\s+/,"").replace(/\s+/g," ").trim();
  return /^[a-z][a-z' \-]{1,34}$/.test(x)&&x.split(" ").length<=4?x:"";}
function dishParts(t,withToo){return String(t||"").toLowerCase().split(withToo?/\s*(?:[,;\n+&\/]|\band\b|\bwith\b|\bplus\b)\s*/:/\s*(?:[,;\n+&]|\band\b|\bplus\b)\s*/).filter(function(x){return x.trim();});}
/* a usual dish is everyday home food: sweets, fried snacks, drinks and party food are counted in the day, never planned for again because they were eaten twice */
var NOTUSUAL=/\b(?:biscuits?|cookies?|cakes?|chips|crisps|samosas?|pakoras?|pakodas?|bajji|bhajji|vadas?|vadai|bondas?|kachori|puris?|pooris?|bhatura|puffs?|pizza|burgers?|fries|noodles|maggi|mixture|namkeen|sev|chaat|pani|papad|papads|pickles?|achar|chutney|sweets?|halwa|jalebi|jamun|laddu|laddoo|ladoo|barfi|burfi|payasam|kheer|ice|cream|chocolates?|sugar|jaggery|cola|soda|juice|beer|wine|whisky|rum|tea|chai|coffee|milkshake|shake|protein|powder|supplement|buffet|wedding|party|restaurant|hotel|meal|food|lunch|dinner|breakfast|snack|plate|thali|everything|nothing)\b/;

/* 1. the dishes named as today's food. A craving, a question, a wish or a choice ("paneer or egg", "something light", "no rice") is not a list and is answered as before */
var NOTALIST=/\?|\b(?:something|anything|crav\w*|feel|want|need|wish|please|give|make me|prefer|love|like|light|lighter|quick|high|low|less|more|extra|no|not|without|don'?t|avoid|except|instead|swap|replace|suggest\w*|recipe|kcal|calories?|protein|fibre|fiber|carbs?|healthy|spicy|sweet|under|minutes?|mins?|ideas?|plan|or|should|can|how|which|why|when|menu|restaurant|order|party|wedding|ate|had|i|me|my|eaten|yesterday|tomorrow|week|after|before|for)\b/;
function potsNamed(text){
  var t=String(text||"").toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g," ").trim().replace(/[.!]+$/,"");if(!t)return [];
  var sure=false,cut=function(rx,s){var n=t.replace(rx," ").trim();if(n!==t){t=n;if(s)sure=true;}};
  cut(/\bfor (?:today'?s? )?(?:lunch|dinner|breakfast|snack)\b/,false);cut(/^(?:today'?s?\s+)?(?:lunch|dinner|breakfast|snack)\s+(?:is|has)\b/,true);cut(/\b(?:is|are|was|has been)?\s*(?:cooked|made|ready|prepared)(?:\s+(?:is|are))?\b/g,true);cut(/\b(?:only|just)\b/g,true);cut(/\b(?:there is|there are|there's|we have|i have|i've|we've|have|got|available)\b/g,false);cut(/\b(?:at home|in the kitchen|in the fridge|today)\b/g,false);t=t.replace(/^[\s:,.\-]+|[\s:,.\-]+$/g,"").replace(/\s+/g," ");
  if(NOTALIST.test(t))return [];
  var raw=dishParts(t),l=raw.map(dishName);if(l.length<2||l.length>8||l.some(function(x){return !x;}))return [];
  l=l.filter(function(x,i){return l.map(dishKey).indexOf(dishKey(x))===i;});
  return l.length>=3||l.length===2&&(sure||l.some(function(x){return isGrain(x);}))?l:[];}
/* is this item of the plate one of the dishes named: they share a word that says what it is ("Toor dal" for "dal"); a dish named only by its kind ("palya") takes any vegetable dish */
var SEASON=/^(?:lemon|lime|lemon juice|coriander(?: leaves)?|curry leaves|salt|water|tempering)$/i,
  COOKFAT=/^((?:[a-z\-]+\s+){0,4}?)(?:oil|ghee|butter|tempering|tadka)(?:\s*\(.*\)|\s+(?:in|on|for|used|to|tadka|tempering|drizzle|drizzled|applied|brush|brushed)\b.*)?$/i,NOTFAT=/\b(?:with|without|no|in|and|or|less|dal)\b/i,NUTBUTTER=/\b(?:nut|peanut|almond|cashew)\s+butter\b/i;
/* what a dish is cooked in is not a dish of its own; "phulkas without ghee", "dal tadka" and "peanut butter" are food */
function isSeason(f){f=String(f||"").trim();var m=COOKFAT.exec(f);return SEASON.test(f)||!!m&&!NOTFAT.test(m[1])&&!NUTBUTTER.test(f)&&!isGrain(m[1]);}
function isNamed(it,named){if(isSeason(it.food))return true;var w=dishWords(it.food);
  return named.some(function(n){var k=dishWords(n);return k.every(function(x){return DISHHOW.test(x);})?it.group==="greens":k.some(function(x){return w.indexOf(x)>=0;});});}
/* the plates of an ask that named its dishes: the one made only of them and closest to the size of the meal, else the one that brings least besides. The plate lists every food in
   grams, so no sentence points at an extra one: it would rest on matching two names for a dish, and a wrong match tells a home it does not have what it cooked (screen review,
   rounds 52 and 53). With diabetes the grain stays: it may join a list that has none, and the line says so. */
function onlyNamed(out,named,p,pl){
  if(!named.length||!out.meals.length)return out;var T=pl&&pl.target&&pl.target.kcal,noGrain=!named.some(function(n){return isGrain(n);});
  var l=out.meals.map(function(m,i){var add=m.items.filter(function(it){return !isNamed(it,named);}),grain=p.health==="diabetes"&&noGrain?add.filter(function(it){return m.grain&&it.food===m.grain.food;}):[];
    return {m:m,i:i,add:add,bad:add.length-grain.length,grain:grain.length,left:named.filter(function(n){return !m.items.some(function(it){return !isSeason(it.food)&&isNamed(it,[n]);});}).length,off:T?Math.abs(m.kcal-T):0};});
  l.sort(function(a,b){return a.bad-b.bad||a.left-b.left||a.off-b.off||a.i-b.i;});var b=l[0];out.meals=[b.m];out.named=named;
  if(b.grain)out.read="With diabetes the grain stays, so the plate has "+b.m.grain.food.toLowerCase()+".";
  return out;}

/* 2 and 3, from the log. byDay: the phone's events by its own day; last7: the seven days before today */
function learnHome(byDay,last7,meal2){
  var seen={},pass={},sg=meal2;
  function put(o,e,d,name){var k=dishKey(name);if(!k)return;var id=sg(e.meal)+":"+k,x=o[id]=o[id]||{s:sg(e.meal),food:name,days:{},last:0};x.days[d]=1;if(e.t>=x.last){x.last=e.t;x.food=name;}}
  last7.forEach(function(d){(byDay[d]||[]).forEach(function(e){if(SLOTS.indexOf(e.meal)<0)return;
    /* eaten at home as planned, eaten and told, or named as today's food. Eating out and rescues say nothing about the home's pots */
    var ate=e.type==="had"?(Array.isArray(e.foods)&&e.foods.length?e.foods:dishParts(e.title,true)):e.type==="other"?dishParts(e.title,true):e.type==="shown"&&Array.isArray(e.named)?e.named:[];
    ate.forEach(function(f){var n=dishName(f);if(n&&!isSeason(n)&&!NOTUSUAL.test(n)&&!supp(n))put(seen,e,d,n);});
    /* passed over: the plate's own main dish; swapped away: the food itself. A bare grain at the head of a title is not what was passed over */
    var no=e.type==="next"?dishName(dishParts(e.title,true)[0]):e.type==="swapped"?dishName(e.from):"";
    if(no&&!(e.type==="next"&&isGrain(no)))put(pass,e,d,no);});});
  var n=function(x){return Object.keys(x.days).length;};
  var off=Object.keys(pass).filter(function(k){return n(pass[k])>=USUALDAYS&&!(seen[k]&&seen[k].last>pass[k].last);}).sort(function(a,b){return pass[b].last-pass[a].last;}).slice(0,USUALMAX);
  var use=Object.keys(seen).filter(function(k){return n(seen[k])>=USUALDAYS&&off.indexOf(k)<0;}).sort(function(a,b){return n(seen[b])-n(seen[a])||seen[b].last-seen[a].last;}),cnt={};
  use=use.filter(function(k){var s=seen[k].s;cnt[s]=(cnt[s]||0)+1;return cnt[s]<=USUALMAX;});
  return {usual:use.map(function(k){return {s:seen[k].s,food:seen[k].food,n:n(seen[k])};}),off:off.map(function(k){return {s:pass[k].s,food:pass[k].food};})};}
/* the same two lists out of a request, read by the bounds the phone keeps to; more than that is refused, as the rest of the food file is */
function readHome(x){var bad=false,rd=function(a,max,cnt){a=Array.isArray(a)?a:[];if(a.length>max)bad=true;return a.slice(0,max).map(function(e){var n=e&&typeof e==="object"?dishName(plainText(e.food,40)):"";
    if(!n||!/^[bsm]$/.test(e.s)||supp(n))return null;var o={s:e.s,food:n};if(cnt){if(typeof e.n!=="number"||!(e.n>=1&&e.n<=7)){bad=true;return null;}o.n=Math.round(e.n);}return o;}).filter(Boolean);};
  var o={usual:rd(x.usual,USUALMAX*3,true),off:rd(x.off,USUALMAX,false)};return bad?null:o;}
function offAt(file,meal){return (file.off||[]).filter(function(x){return x.s===slotGroup(meal);}).map(function(x){return x.food;});}
/* a dish is the one passed over when it holds every word that says what that one was ("Paneer bhurji" is off, "Palak paneer" is not) */
function isOff(food,off){var w=foodWords(food);return off.some(function(o){return foodWords(o).every(function(x){return w.indexOf(x)>=0;});});}
function usualAt(file,c,p){if(c.text)return [];var ln=learnAt(file,c),own=ln&&ln.learned?briefOf(ln,"plate1Anchor",p):"",cr=ln&&ln.slotCarrier.primary;if(ln)return own&&cr&&!crosses(cr,p)?[own,cr]:[];
  var off=offAt(file,c.meal);
  var l=(file.usual||[]).filter(function(x){return x.s===slotGroup(c.meal)&&!NOTUSUAL.test(x.food)&&!crosses(x.food,p)&&!isOff(x.food,off);}).map(function(x){return x.food;});return l.length>=2?l:[];}
/* what the home has day after day is not a dish to have less of: "less rice this week" took the rice off a rice home's plate (test of 27 Dec with the AI) */
function homeStaple(fam,own){return own.some(function(f){return mainFamily(f)===fam;});}
/* a plate with a dish they keep passing over is not shown while another plate is left */
function dropOff(out,off){if(!off.length)return out;var l=out.meals.filter(function(m){return !m.items.some(function(it){return isOff(it.food,off);})&&!isOff(m.title,off);});if(l.length)out.meals=l;return out;}
