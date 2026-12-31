/* ===== Everyday home dishes by region and meal (release audit, F19), dish families for variety, and foods that need soaking (F48, F50).
   The dishes are examples for the model and the turn in the rotation; the model still writes every plate (SPEC-v5 D1). Drafted with Gemini on 26 Dec, for the dietitian to check on Sheet B. ===== */
var HOMEDISH={
  s:{breakfast:["idli with vegetable sambar","dosa with vegetable sambar","vegetable upma with curd","lemon poha (avalakki) with roasted chana","pesarattu with coconut chutney","ragi rotti with greens"],
    lunch:["vegetable sambar with rice, beans poriyal and curd","ragi mudde with greens and toor dal huli","moong dal kootu with rice and cabbage poriyal","fish curry (meen kuzhambu) with rice and beans poriyal","chicken saaru with rice and cucumber salad","kala chana huli with rice and gourd palya"],
    snack:["moong dal and cucumber kosambari","kala chana sundal","spiced buttermilk with roasted chana","boiled egg with cucumber","roasted peanuts with cucumber"],
    dinner:["chapati with vegetable kurma and moong dal","tomato rasam with rice, greens and curd","egg roast with chapati and cabbage poriyal","cowpea (alasande) curry with rice and ridge gourd palya","moong dal thovve with chapati and beans palya"]},
  n:{breakfast:["methi paratha with curd","vegetable dalia","besan chilla with mint chutney","egg bhurji with roti","vegetable poha with curd"],
    lunch:["toor dal tadka with rice, bhindi sabzi and salad","rajma with rice and cucumber salad","vegetable kadhi with rice and beans sabzi","chicken curry with roti and tori sabzi","egg curry with roti and lauki sabzi","moong dal with roti and palak sabzi"],
    snack:["roasted chana with buttermilk","sprouted moong chaat","roasted makhana with buttermilk","guava with curd","boiled egg with cucumber"],
    dinner:["palak dal with roti and cabbage sabzi","lauki chana dal with roti and salad","paneer bhurji with roti and cucumber salad","moong dal khichdi with curd","masoor dal with roti and beans sabzi"]},
  w:{breakfast:["vegetable pohe with lemon","methi thepla with curd","jowar thalipeeth with curd","steamed besan dhokla with green chutney","moong chilla with green chutney"],
    lunch:["toor dal with rotli, dudhi shaak and kachumber","matki usal with jowar bhakri and cucumber koshimbir","pithla with bhakri and bhendi bhaji","fish curry with rice and cabbage bhaji","chicken rassa with bhakri and salad","varan with rice and tondli bhaji"],
    snack:["spiced buttermilk with roasted chana","steamed methi muthia","chawli usal","sprouted moong with lemon","boiled egg with cucumber"],
    dinner:["moong dal khichdi with kadhi","masoor amti with jowar bhakri and vangi bhaji","whole moong shaak with rotli and salad","toor dal with bhakri and palak bhaji","egg curry with bhakri and cucumber koshimbir"]},
  e:{breakfast:["ruti with cholar dal","vegetable chirer pulao (poha)","vegetable suji upma","boiled egg with ruti and cucumber","ruti with papaya and potol tarkari and curd"],
    lunch:["masoor dal with rice and potol bhaja","macher jhol (light fish curry) with rice and greens","dalma with rice and greens","chhanar dalna with rice and greens","soya chunk tarkari with rice and beans","moong dal with rice and bhindi bhaja"],
    snack:["muri with cucumber, tomato and roasted chana","kala chana ghugni","guava with plain curd","boiled egg with cucumber","sprouted moong with lemon"],
    dinner:["moong dal with ruti and cabbage tarkari","chicken jhol with ruti and lau","moong dal khichuri with beans","egg curry with ruti and lau ghonto","dalma with ruti and salad"]}};
var HOMEKEY={north:"n",south:"s",west:"w",east:"e"};
function homeRegion(c,p){return HOMEKEY[c&&c.cuisine]||(p&&HOMEDISH[p.region]?p.region:"n");}
/* the dish family of a plate, by its main food: "Besan chilla", "Moong chilla" and "Oats chilla" are one family, and so are idli and dosa. The family name reads as itself, so a phone may send it back */
var DISHFAM=[["chilla",/\b(?:chilla|cheela|chila|pudla)s?\b/],["idli or dosa",/\b(?:idli|idly|dosa|dosai|uttapam|pesarattu|adai|appam|paniyaram|paddu)s?\b/],["poha or upma",/\b(?:poha|pohe|avalakki|chirer|upma|uppittu)\b/],
  ["paratha",/\b(?:paratha|parantha|thepla|thalipeeth|rotti)s?\b/],["khichdi",/\b(?:khichdi|khichuri|pongal)\b/],["dhokla",/\b(?:dhokla|khaman|muthia|muthiya)\b/],["sprouts",/\b(?:sprouted|kosambari)\b/],["lobia",/\b(?:cowpea|chawli|alasande|lobia)s?\b/],["paneer",/\bchhanar? /],
  /* the names homes in each region use (with Gemini's dish list of 26 Dec): fish, chicken and egg dishes count as those, whatever they are called */
  ["fish",/\b(?:meen|macher|machher|machli|rui|rohu|katla|bangda|surmai|pomfret|ilish|hilsa|sardine|prawn|prawns|chingri)\b/],["chicken",/\b(?:koli|kozhi|murgh|murgir|kombdi)\b/],["egg",/\b(?:motte|mutta|anda|dimer|dim(?! sum)|omelette|omelet)\b/],
  ["khichdi",/\b(?:huggi|bisi bele)\b/],["dal",/\b(?:thovve|musur|bassaru)\b/],["moong",/\b(?:mug|hesaru)\b/]],
  FAMSAME={rajma:"rajma or chana",chole:"rajma or chana",chana:"rajma or chana",usal:"rajma or chana",sundal:"rajma or chana",ghugni:"rajma or chana",matki:"rajma or chana",kootu:"dal",huli:"dal",varan:"dal",amti:"dal",dalma:"dal",eggs:"egg",moong:"moong",peanuts:"peanuts"};
function mainFamily(title){
  var t=String(title||"").toLowerCase().replace(/[^a-z\s]/g," ").replace(/\s+/g," "),one=function(x){
    if(/\brajma or chana\b/.test(x))return "rajma or chana";for(var i=0;i<DISHFAM.length;i++)if(DISHFAM[i][1].test(x))return DISHFAM[i][0];
    var m=/\b(rajma|chole|chana (?!dal\b)|usal|sundal|ghugni|matki|paneer|tofu|egg|eggs|chicken|fish|mutton|prawn|kadhi|dal|dalma|sambar|rasam|kootu|huli|varan|amti|biryani|pulao|oats|dalia|soya|sprouts|curd rice|rice|roti|millet|quinoa|soba|pithla|makhana|peanuts|guava|muri|lobia|moong|salad|soup|sandwich|wrap)\b/.exec(x+" ");
    var w=m?m[1].trim():/\bchana\b(?! dal)/.test(x)?"chana":"";return FAMSAME.hasOwnProperty(w)?FAMSAME[w]:w;};
  return one(t.split(" with ")[0])||one(t);}
/* the dishes this person may have at this meal, by the food rules */
function homeDishes(c,p){return HOMEDISH[homeRegion(c,p)][c.meal].filter(function(d){return !crosses(d,p);});}
/* foods that need soaking, sprouting or a batter made before the day. Said on the plate in one line; no hours are given (the dietitian fills those on Sheet B). "night": overnight; "hours": a few hours */
var SOAKNOT=/\b(?:roasted|puffed|popped|canned|tinned|split|flour|besan|chunks?|granules|sauce|oil|milk|tofu|instant)\b/i,
  SOAKW=[["batter",/\b(?:idli|idly|dosa|dosai|uttapam|appam|paniyaram|paddu|pesarattu|adai)s?\b/i,/\b(?:rava|sooji|suji|semolina|oats|wheat|instant|ragi|besan)\b/i],["sprouts",/\b(?:sprouts?|sprouted|matki|moth beans?)\b/i],
    ["night",/\b(?:rajma|kidney beans?|chole|chholay|kabuli chana|chickpeas?|kala chana|black chana|bengal gram(?! dal)|kadale(?! bele)|whole urad|dal makhani|soybeans?|horse gram|kulthi|kollu|hurali|dried peas|white peas|yellow peas|vatana|ghugni|sundal|whole moong|whole green gram|green gram(?! dal))\b/i],
    ["hours",/\b(?:lobia|chawli|black[- ]eyed (?:peas?|beans?)|cowpeas?|alasande|sabudana|sago)\b/i]];
function soakKind(food,made){var ps=[String(food||"")].concat(String(made||"").split(","));
  for(var i=0;i<SOAKW.length;i++)for(var j=0;j<ps.length;j++)if(SOAKW[i][1].test(ps[j])&&!SOAKNOT.test(ps[j])&&!(SOAKW[i][2]&&SOAKW[i][2].test(ps.join(" "))))return SOAKW[i][0];
  return "";}
function soakLine(items){var o=["batter","night","sprouts","hours"],best=null;(items||[]).forEach(function(it){var k=o.indexOf(it&&it.soak||"");if(k>=0&&(!best||k<best.k))best={k:k,food:it.food};});
  return best?best.food+[" needs ready batter. From scratch, start the day before."," needs overnight soaking first."," needs ready sprouts. From scratch, start a day or two before."," needs a few hours of soaking first."][best.k]:"";}
/* the prompt's lines on home food: what a home in that region cooks for this meal on a weekday */
function homeText(p,file,c){if(c.text)return null;var all=homeDishes(c,p),av=tiredOf(file,c.meal),off=offAt(file,c.meal),l,ln;all=all.filter(function(d){return !isOff(d,off);});ln=learnAt(file,c);l=all.filter(function(d){return ln?learnShows(ln,d):!av[mainFamily(d)];});if(l.length<2&&!ln)l=all;
  if(!l.length)return "- Plan what a home in that region cooks on an ordinary weekday, not restaurant dishes.";   /* no dish on the list fits what they leave out */
  return "- What homes in that region cook for "+lab("meal",c.meal).toLowerCase()+" on an ordinary weekday, for example: "+l.join("; ")+". Plan dishes of that kind, not restaurant dishes."+(c.meal==="breakfast"?" No lunch or dinner curry with rice at breakfast.":"")+
    (c.prep==="home"?" They cook soon: at most one plate, and never the first, needs a food soaked overnight. prepMinutes is the whole cooking time after any soaking.":"");}
/* families had lately: today, the last three days, and any family already had twice in the last seven days at this kind of meal */
function tiredOf(file,meal){var o={};(file.recent||[]).concat(file.today.meals.map(function(m){return m.title;})).forEach(function(t){var f=mainFamily(t);if(f)o[f]=1;});
  (file.patterns||[]).forEach(function(x){if(x.id==="repeat"&&x.slot===slotGroup(meal))o[x.food]=1;});(file.twice||[]).forEach(function(k){if(k.charAt(0)===slotGroup(meal))o[k.slice(2)]=1;});return o;}
