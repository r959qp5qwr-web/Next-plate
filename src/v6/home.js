/* ===== Everyday home dishes by region and meal (release audit, F19), dish families for variety, and foods that need soaking (F48, F50).
   The dishes are examples for the model and the turn in the rotation; the model still writes every plate (SPEC-v5 D1). Drafted with Gemini on 26 Dec.
   155 lines were written by Claude on 31 Dec at the owner's word ("You write them, Claude"). All 240 were checked by Gemini on 1 Jan 2027, in the dietitian's place (owner: "There is no dietician, use Gemini"); 92 lines are its wording.
   No dietitian has checked them. No line says koshimbir or ambali: both are often made with curd, and the name alone does not tell a client who leaves out milk (screen review, round 73). ===== */
var HOMEDISH={
  s:{breakfast:["idli with vegetable sambar","dosa with vegetable sambar","wheat rava (suji) upma with curd","lemon poha (avalakki) with roasted chana","pesarattu (soaked green gram dosa) with coconut chutney",
      "ragi rotti with greens","broken wheat upma with peas and carrot","steamed rice puttu with kala chana curry","foxtail millet upma with beans and carrot","ragi dosa with vegetable sambar",
      "oats upma with vegetables","onion and tomato uttapam with vegetable sambar","akki rotti with vegetable sambar","rava dosa with vegetable sambar","ven pongal with vegetable sambar"],
    lunch:["vegetable sambar with rice, beans poriyal and curd","ragi mudde with greens and toor dal huli","moong dal kootu with rice and cabbage poriyal","fish curry (meen kuzhambu) with rice and beans poriyal","chicken saaru with rice and cucumber salad",
      "kala chana huli with rice and gourd palya","bottle gourd moong dal kootu with rice and cucumber salad","drumstick sambar with rice and carrot poriyal","spinach toor dal (palakura pappu) with rice and beetroot poriyal","tomato toor dal (tomato pappu) with rice and ivy gourd poriyal",
      "ash gourd huli with rice and beans palya","toor dal bassaru with ragi mudde and greens palya","brinjal palya with jowar roti and toor dal thovve","moong dal (parippu) curry with rice and cabbage thoran","ridge gourd toor dal (beerakaya pappu) with rice and carrot poriyal"],
    snack:["soaked moong dal and cucumber kosambari with lemon","kala chana sundal","spiced buttermilk with roasted chana","boiled egg with cucumber","roasted peanuts with cucumber",
      "cucumber and carrot salad with roasted chana","puffed rice (mandakki) with tomato, cucumber and peanuts","green gram (pachai payaru) sundal with grated coconut","guava slices with roasted chana","steamed corn with cucumber salad",
      "boiled peanuts with lemon","white peas (pattani) sundal with cucumber and coconut","vegetable moong dal soup","steamed sweet potato with peanuts","horse gram (kollu) sundal with onion and cucumber"],
    dinner:["chapati with vegetable kurma and moong dal","tomato rasam with rice, greens and curd","egg roast with chapati and cabbage poriyal","cowpea (alasande) curry with rice and ridge gourd palya","moong dal thovve with chapati and beans palya",
      "amaranth palya with rice and tomato rasam","moong dal with chapati and snake gourd poriyal","idli with moong dal sambar and carrot poriyal","broken wheat khichdi with moong dal and cucumber salad","toor dal with rice and bottle gourd palya",
      "pumpkin moong dal kootu with rice and beans poriyal","masoor dal with rice and beetroot poriyal","methi palya with jowar roti and toor dal thovve","radish sambar with rice and cabbage palya","ragi dosa with vegetable sambar and cucumber salad"]},
  n:{breakfast:["methi paratha with curd","broken wheat (dalia) upma with peas and roasted chana","besan chilla with mint chutney","egg bhurji with roti","vegetable poha with curd",
      "moong dal chilla with coriander mint chutney","barnyard millet (sama) upma with peas and carrot","vegetable oats with peas and carrot","oats chilla with tomato chutney","besan and palak chilla with tomato chutney",
      "bajra and besan chilla with tomato chutney","soya bhurji with roti and tomato","whole wheat chana sattu paratha with tomato chutney","moong dal and methi chilla with tomato chutney","matar poha with lemon and peanuts"],
    lunch:["toor dal tadka with rice, bhindi sabzi and salad","rajma with rice and cucumber salad","vegetable curd kadhi with rice and beans sabzi","chicken curry with roti and tori sabzi","egg curry with roti and lauki sabzi",
      "moong dal with roti and palak sabzi","masoor dal with rice and tori sabzi","panchmel dal with roti and gobi matar sabzi","toor dal with roti and baingan bharta","moong dal with jowar roti and tinda sabzi",
      "soya chunks curry with rice and cucumber salad","lobia (rongi) curry with rice and pumpkin (kaddu) sabzi","masoor dal with bajra roti and gajar matar sabzi","toor dal with rice and karela sabzi","moong dal with rice and cabbage peas sabzi"],
    snack:["roasted chana with buttermilk","sprouted moong salad with onion, tomato and lemon","roasted makhana with buttermilk","guava with curd","boiled egg with cucumber",
      "cucumber and tomato salad with roasted chana","murmura (puffed rice) chaat with peanuts","kala chana salad with cucumber, tomato and lemon","corn chaat with cucumber salad","tomato and moong dal soup",
      "boiled lobia (black-eyed pea) salad with cucumber and lemon","roasted makhana with spiced roasted chana","boiled kabuli chana salad with cucumber, tomato and lemon","sweet potato (shakarkandi) chaat with peanuts","salted chana sattu drink with lemon and cucumber"],
    dinner:["palak moong dal with rice and cabbage sabzi","lauki chana dal with roti and salad","paneer bhurji with roti and cucumber salad","moong dal khichdi with curd","masoor dal with rice and beans sabzi",
      "moong dal with jowar roti and lauki sabzi","masoor dal with roti and methi sabzi","broken wheat (dalia) and moong dal khichdi with cucumber salad","toor dal with roti and mixed vegetable sabzi","moong dal with roti and parwal sabzi",
      "capsicum besan sabzi with bajra roti and moong dal","masoor dal khichdi with cucumber salad","moong dal with rice and chaulai saag","toor dal with rice and mushroom matar sabzi","soya tofu and matar sabzi with rice and cucumber salad"]},
  w:{breakfast:["vegetable pohe with roasted chana and lemon","whole wheat methi thepla with curd","jowar and besan thalipeeth with curd","steamed besan dhokla with green chutney","moong dal chilla with coriander mint chutney",
      "wheat rava (suji) upma with vegetables and peanuts","rice ghavan (instant rice crepe) with coconut chutney","vermicelli (sevai) upma with peas","masala oats with peas and carrot","jowar pohe with peanuts",
      "nachni (ragi) and besan chilla with tomato chutney","sprouted matki pohe with lemon and coriander","dudhi thepla with green chutney","broken wheat (dalia) khichdi with peas and moong dal","dudhi muthia with green chutney"],
    lunch:["toor dal with rotli, dudhi shaak and kachumber","matki usal with jowar bhakri and kachumber","besan pithla with jowar bhakri and bhendi bhaji","fish curry with rice and cabbage bhaji","chicken rassa with jowar bhakri and cucumber salad",
      "varan with rice and tondli bhaji","toor dal with rice and gavar peanut bhaji","moong dal with bajra bhakri and methi bhaji","ringan shaak with rotli and toor dal","chana dal amti with rice and cabbage bhaji",
      "toor dal with jowar bhakri and cauliflower peas bhaji","dudhi chana dal with rotli and kachumber","radish (mula) bhaji with jowar bhakri and toor dal","moong dal with rotli and padwal bhaji","turiya moong dal with rotli and kachumber"],
    snack:["spiced buttermilk with roasted chana","steamed whole wheat and besan methi muthia with tomato chutney","chawli (black-eyed pea) usal with cucumber and lemon","sprouted moong with lemon","boiled egg with cucumber",
      "kurmura bhel with tomato, cucumber and peanuts","cucumber and tomato kachumber with roasted chana","roasted chana (futana) with cucumber and tomato","boiled kala chana usal with onion and lemon","green peas (vatana) usal with cucumber and lemon",
      "corn with lemon and cucumber salad","boiled peanuts with lemon","vegetable moong dal soup","roasted makhana with spiced roasted chana","sweet potato with peanuts"],
    dinner:["moong dal khichdi with curd kadhi","masoor amti with jowar bhakri and vangi peanut bhaji","whole moong shaak with rotli and salad","toor dal with jowar bhakri and palak bhaji","egg curry with jowar bhakri and kachumber",
      "toor dal with rice and dodka bhaji","pumpkin (lal bhopla) bhaji with jowar bhakri and moong dal","masoor dal khichdi with kachumber","toor dal with rotli and cabbage peas bhaji","bajra khichdi with moong dal and kachumber",
      "mixed vegetable shaak with rotli and moong dal","shevga amti with rice and kachumber","palak moong dal with rice and carrot kachumber","tomato saar with rice, moong dal and beetroot kachumber","moong dal with rotli and karela bhaji"]},
  e:{breakfast:["ruti with cholar dal","vegetable chirer pulao (poha)","chakuli pitha (rice and urad dal crepe) with vegetable dalma","boiled egg with ruti and cucumber","whole wheat ruti with green papaya (pepe) potol tarkari and curd",
      "besan chilla with tomato chutney","moong chilla with cucumber","vegetable oats with peas and carrot","mandia (ragi) and besan chilla with tomato chutney","broken wheat (dalia) khichuri with moong dal and vegetables",
      "idli with vegetable sambar","oats chilla with cucumber","whole wheat chana sattu paratha with tomato chutney","rice flour rotti with moong dal and kumro (pumpkin) tarkari","besan and spinach chilla with cucumber salad"],
    lunch:["masoor dal with rice and potol bhaja","macher jhol (light fish curry) with rice and greens","dalma with rice and greens","chhana (milk cottage cheese) dalna with rice and greens","soya chunk tarkari with rice and beans",
      "moong dal with rice and bhindi bhaja","cholar dal with rice and kumro tarkari","masoor dal with rice and jhinge tarkari","toor dal with rice and potol tarkari","santula with rice and moong dal",
      "lau moong dal with rice and greens","begun tarkari with rice and toor dal","phulkopi jhol with rice and masoor dal","moong dal with rice and beans gajar tarkari","masoor dal with rice and uchhe tarkari"],
    snack:["muri with cucumber, tomato and roasted chana","kala chana ghugni with cucumber, onion and lemon","guava with plain curd","boiled egg with cucumber","sprouted moong with lemon",
      "roasted makhana with cucumber","roasted chana with cucumber","yellow peas (matar) ghugni with cucumber and lemon","corn with lemon and cucumber salad","boiled peanuts with lemon",
      "vegetable moong dal soup","boiled chhola (kala chana) makha with cucumber, tomato and lemon","cucumber, tomato and onion salad with roasted chana","sweet potato with peanuts","salted chana sattu drink with lemon and cucumber"],
    dinner:["moong dal with ruti and cabbage tarkari","chicken jhol with ruti and lau","moong dal khichuri with beans","egg curry with ruti and lau ghonto","dalma with ruti and salad",
      "masoor dal with rice and green papaya (pepe) tarkari","mixed vegetable tarkari with ruti and moong dal","masoor dal khichuri with cauliflower","palak shaak with rice and masoor dal","begun pora with rice and masoor dal",
      "lau chana dal with ruti and cucumber salad","beans tarkari with ruti and toor dal","phulkopi peas tarkari with rice and moong dal","moong dal with ruti and kumro shaak","toor dal with rice and mulo tarkari"]}};
/* Who a dish on the lists is not offered to (Gemini in the dietitian's place, 1 Jan 2027, line by line): the name does not say that homes often make it with that food, or it is not for a client with diabetes.
   The last five are not in its table: the reason it gave for the same dish on another line covers them, so they are held back until it says otherwise */
var NOTFOR={
  "lemon poha (avalakki) with roasted chana":["nut"],
  "rava dosa with vegetable sambar":["diabetes","dairy","nut","wheat"],
  "ven pongal with vegetable sambar":["dairy","nut"],
  "puffed rice (mandakki) with tomato, cucumber and peanuts":["diabetes"],
  "steamed corn with cucumber salad":["diabetes"],
  "steamed sweet potato with peanuts":["diabetes"],
  "chapati with vegetable kurma and moong dal":["dairy","nut","wheat"],
  "methi paratha with curd":["dairy","wheat"],
  "vegetable poha with curd":["dairy","nut"],
  "matar poha with lemon and peanuts":["diabetes","nut"],
  "panchmel dal with roti and gobi matar sabzi":["dairy","wheat"],
  "murmura (puffed rice) chaat with peanuts":["diabetes","nut","wheat"],
  "corn chaat with cucumber salad":["diabetes"],
  "sweet potato (shakarkandi) chaat with peanuts":["diabetes","nut"],
  "steamed besan dhokla with green chutney":["dairy","nut"],
  "vermicelli (sevai) upma with peas":["diabetes","wheat"],
  "dudhi thepla with green chutney":["dairy","nut","wheat"],
  "dudhi muthia with green chutney":["dairy","nut","wheat"],
  "varan with rice and tondli bhaji":["dairy","nut"],
  "ringan shaak with rotli and toor dal":["nut","wheat"],
  "kurmura bhel with tomato, cucumber and peanuts":["diabetes","nut","wheat"],
  "corn with lemon and cucumber salad":["diabetes"],
  "sweet potato with peanuts":["diabetes"],
  "toor dal with rice and dodka bhaji":["nut"],
  "bajra khichdi with moong dal and kachumber":["dairy"],
  "ruti with cholar dal":["diabetes","dairy","nut","wheat"],
  "vegetable chirer pulao (poha)":["diabetes","dairy","nut"],
  "dalma with rice and greens":["dairy"],
  "cholar dal with rice and kumro tarkari":["diabetes","dairy","nut"],
  "santula with rice and moong dal":["dairy"],
  "muri with cucumber, tomato and roasted chana":["diabetes"],
  "dalma with ruti and salad":["dairy","wheat"],
  "steamed whole wheat and besan methi muthia with tomato chutney":["dairy"],
  "chakuli pitha (rice and urad dal crepe) with vegetable dalma":["dairy"],
  "vegetable pohe with roasted chana and lemon":["nut"],
  "sprouted matki pohe with lemon and coriander":["nut"],
  "chicken rassa with jowar bhakri and cucumber salad":["nut"]};
function dishNotFor(d,p){var l=NOTFOR.hasOwnProperty(d)?NOTFOR[d]:[];return l.some(function(k){return k==="diabetes"?p.health==="diabetes":(p.leave||[]).indexOf(k)>=0||k==="dairy"&&p.diet==="vegan";});}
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
function homeDishes(c,p){return HOMEDISH[homeRegion(c,p)][c.meal].filter(function(d){return !crosses(d,p)&&!dishNotFor(d,p);});}
/* foods that need soaking, sprouting or a batter made before the day. Said on the plate in one line; no hours are given (a signed sheet fills those). "night": overnight; "hours": a few hours */
var SOAKNOT=/\b(?:roasted|puffed|popped|canned|tinned|split|flour|besan|chunks?|granules|sauce|oil|milk|tofu|instant)\b/i,
  SOAKW=[["batter",/\b(?:idli|idly|dosa|dosai|uttapam|appam|paniyaram|paddu|pesarattu|adai|chakuli)s?\b/i,/\b(?:rava|sooji|suji|semolina|oats|wheat|instant|ragi|besan)\b/i],["sprouts",/\b(?:sprouts?|sprouted|matki|moth beans?)\b/i],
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
