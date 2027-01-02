/* ===== What comes back, when, and on which plate (Gemini's build spec of 31 Dec 2026, approved by the owner that day). Loaded after usual.js, in the page and on the server.
   The phone works all of this out from its own 90-day food log and sends a short summary (learnFor); the log itself never leaves the phone.
     1. every dish has a tier: daily, rotating or feature, and each tier has its own gap before the dish comes back;
     2. a dish passed over rests longer each time, and is tried again once, on plate 2 only;
     3. each of the three plates has a brief: the home's own dish that is due, another pot from the same kitchen, a fresh regional dish;
     4. the clock and the weekday change the food: late dinners, weekday breakfasts, the snack after a late lunch, a vegetarian weekday.
   The server reads the summary by strict bounds (readLearn) and checks the plates that come back against it (learnGuard). No size, health rule or food rule is set here.
   No dish in the app has a measured cooking time, protein figure or "gentle" mark: the word lists below sort dishes into those groups by the spec's own examples and Gemini's check of the dish names (1 Jan 2027, in the dietitian's place). */
function learnMemo(fn){var m={},n=0;return function(t){t=String(t==null?"":t);if(m.hasOwnProperty(t))return m[t];if(++n>4000){m={};n=1;}return m[t]=fn(t);};}
/* the same dish under another name: the words that say what it is, every food under one name (src/v6/synonyms.js); for egg, chicken, fish and meat the way it is cooked counts too ("Boiled egg" is not "Egg curry") */
var STYLED=/^(?:egg|chicken|fish|mutton|prawn|meat)$/;
var learnWords=learnMemo(function(t){var s=foodWords(t);if(!s.some(function(w){return STYLED.test(w);}))return s;var l=t.toLowerCase(),o=s.slice();
  if(/\b(?:curry|gravy|masala|rassa|saaru|jhol|korma|kuzhambu)\b/.test(l))o.push("curry");if(/\b(?:fry|fried)\b/.test(l))o.push("fry");if(/\bboiled\b/.test(l))o.push("boiled");return o.filter(function(w,i){return o.indexOf(w)===i;});});
function learnKey(t){return learnWords(t).slice().sort().join("_");}
/* a food is the named dish when it holds every word of its name */
function isDish(food,name){var w=learnWords(food),k=learnWords(name);return k.length>0&&k.every(function(x){return w.indexOf(x)>=0;});}
/* whether a food rests because that dish does. As above, but a chilla with another vegetable or flour in its name is a dish of its own (Gemini, 1 Jan 2027): a besan chilla at rest does not hold back a besan and palak chilla */
var CHILLA=/\b(?:chilla|cheela|chila|pudla)s?\b/i,CHILLAPLAIN=/^(?:strip|plain|small|thin|mini|soft|crisp|savoury|warm|vegetable|veg|dal)$/;
function restsWith(food,name){if(!isDish(food,name))return false;if(!CHILLA.test(food)||!CHILLA.test(name))return true;var k=learnWords(name);return learnWords(food).every(function(x){return k.indexOf(x)>=0||CHILLAPLAIN.test(x);});}
/* a dish held against a name on the day's lists: an everyday base only when it is that base and nothing more ("idli" at rest holds back no ragi idli), any other dish as restsWith says */
function listHas(food,name){return dishTier(name)===1?learnKey(food)===learnKey(name):restsWith(food,name);}
/* a name short enough to send: long ones keep the words that say what the dish is */
var learnName=learnMemo(function(t){return dishName(t)||dishName(dishWords(t).slice(0,4).join(" "));});
var parts1=learnMemo(function(t){return dishParts(t,true);});

/* ---------- tiers (spec 4.1): 1 daily, 2 rotating, 3 feature ---------- */
var T1SETS=[[/^(?:rice)$/,/^(?:rice|sonamasuri|sona|masoori|masuri|ponni|parboiled|basmati|usna|ukda|lal|kolam|matta|jeera|cumin|hand|pounded)$/],
    [/^(?:roti|ruti|rotli|mudde|millet)$/,/^(?:roti|ruti|rotli|mudde|millet|jowar|jolada|bajra|ragi|nachni|makki|multigrain|atta|foxtail|tandoori)$/],
    [/^(?:idli|dosa|puttu|appam)$/,/^(?:idli|dosa|puttu|appam)$/],
    [/^(?:curd|buttermilk|chaas|chaach|majjige)$/,/^(?:curd|buttermilk|chaas|chaach|majjige|spiced|bowl)$/],
    [/^(?:dal|varan)$/,/^(?:dal|varan|toor|tur|arhar|moong|mung|masoor|yellow|split|parippu)$/],
    [/^(?:sambar|rasam)$/,/^(?:sambar|rasam|vegetable|veg|tomato|pepper|jeera|lemon|garlic)$/],
    [/^(?:salad|cucumber|kachumber|koshimbir)$/,/^(?:salad|cucumber|carrot|tomato|onion|beetroot|radish|kachumber|koshimbir|slice|stick)$/]],
  /* a tiffin of its own, which rests as a dish does (Gemini, third check, 1 Jan 2027): ragi dosa, ragi idli, ragi rotti, akki rotti and uttapam. A plain idli and a plain dosa stay everyday */
  T2TIFFIN=/\b(?:ragi|nachni) (?:dosa|idli|rotti)s?\b|\bakki rottis?\b|\buttapams?\b/i,
  T2SURE=/\b(?:usal|sundal|chirer|macher jhol|light fish|stew|grilled|poached|stir[- ]?fr(?:y|ied))\b/i,
  T3PANEER=/\b(?:paneer|chhanar?)\b/i,
  T3WORDS=/\b(?:rajma|kidney beans?|chole|chh?ola?y|kabuli|chickpeas?|chana masala|makhani|(?:whole|black) urad|lobia|cowpeas?|alasande|chawli|black[- ]eyed|poori|puri|pooris|puris|bhatura|bhature|parotta|porotta|masala dosa|ghee roast|biryani|pulao|pulav|pav bhaji|vadas?|vadai|mutton|lamb|fry|fried)\b/i,
  T3MEAT=/\b(?:chicken|fish|meen|prawns?|meat|keema|koli|kozhi|murgh?)\b.*\b(?:curry|masala|rassa|saaru|jhol|gravy|korma|kuzhambu|tikka|roast)\b/i;
var dishTier=learnMemo(function(x){var t=normalizeFoodSynonyms(x);if(T3PANEER.test(t))return 3;if(T2TIFFIN.test(t)||isRicePoha(t))return 2;var w=dishWords(t);
  if(w.length&&!/\bmasala dosa\b/i.test(t)&&T1SETS.some(function(s){return w.some(function(x){return s[0].test(x);})&&w.every(function(x){return s[1].test(x);});}))return 1;
  if(T2SURE.test(t)||T2SURE.test(x))return 2;return T3WORDS.test(t)||T3MEAT.test(t)?3:2;});
/* the tier at one kind of meal: a plain jowar or bajra rotti is a tiffin at breakfast and the bread of the meal at lunch and dinner; a prepared salad that is the snack itself rests as a dish does
   (Gemini, fourth check, 2 Jan 2027), and beside another dish it is the everyday side it was */
var SALADISH=/\b(?:salad|kachumber|koshimbir)\b/i;
function tierAt(t,g){return g==="b"&&/\b(?:jowar|jolada|bajra) rottis?\b/i.test(t)||g==="s"&&SALADISH.test(t)&&dishTier(t)===1?2:dishTier(t);}
/* the dish a plate or a regional line is about, and the key its rest is counted on: what stands before "with" (Gemini, 1 Jan 2027). "Spiced buttermilk with roasted chana" is the buttermilk and "Cucumber and carrot salad with
   roasted chana" the salad, so one handful of chana no longer rests three snacks. A plain base in front (rice, a bread, idli, a plain dal, sambar or rasam) is no dish of its own: there it is the first dish that is not one, after "with" or after "and", and the greens when the line has no other dish (Gemini, third check): "moong dal (parippu) curry with rice and cabbage thoran" rests as the thoran, "tomato rasam with rice, greens and curd" as the greens */
var GREENSIDE=/^(?:\w+ )?greens$/i;
var OWNHEAD=/\b(?:buttermilk|chaas|chaach|majjige|salad|cucumber|kachumber|koshimbir)\b/i;
var mainOf=learnMemo(function(t){var hd=String(t).split(/\s+with\s+/i)[0];if(OWNHEAD.test(hd)&&dishTier(hd)===1)return hd.trim();var ps=[hd].concat(parts1(String(t).slice(hd.length).replace(/^\s*with\s+/i,"")));
  for(var i=0;i<ps.length;i++)if(ps[i]&&dishTier(ps[i])>1&&!isSeason(ps[i])&&!NOTMAIN.test(ps[i].trim()))return ps[i].trim();
  if(dishTier(hd)===1)for(i=1;i<ps.length;i++)if(GREENSIDE.test(String(ps[i]||"").trim()))return ps[i].trim();return hd.trim();});
function mainOfPlate(m){if(m&&m.dish&&(m.items||[]).some(function(i){return i.food===m.dish;}))return m.dish;var l=(m&&m.items||[]).filter(function(i){return !isSeason(i.food)&&dishTier(i.food)>1&&!isGrain(i.food);}),x=l.filter(function(i){return i.group==="protein";})[0]||l.filter(function(i){return i.group==="greens";})[0]||l[0];return x?x.food:mainOf(m&&m.title||"");}
/* The home dish a plate is built on (owner, 31 Dec, "Yes, home dish first (Recommended)"): the plate's name starts with it, and it is the dish the log keeps, not the paneer, egg or curd beside it.
   It is the dish the app chose for the plate; when none of the three briefs is on it, the first dish the reply lists that is not plain rice, a bread or a salad. A typed ask has no brief and keeps the name it had.
   Each plate is named after its own brief, and no two plates of a reply after the same dish while they hold another (screen review, round 72): the briefs are shared out so that most plates have one, each by its place first */
var SIDEDISH=/^(?:(?:plain|fresh|low[- ]fat|skim(?:med)?(?: milk)?|spiced|homemade|thin|a bowl of) )*(?:curd|dahi|yogh?urt|buttermilk|chaas|chaach|majjige)\b(?! (?:rice|huli|curry|kadhi))|^(?!.*\b(?:sprout\w*|chana|chickpeas?|moong|matki|kosambari)\b).*\b(?:salad|kachumber|koshimbir)\b|\b(?:raita|pachadi)\b|^lemon(?: (?:wedges?|slices?|juice))?$/i;
function briefItem(m,b){var it=m.items.filter(function(i){return !isSeason(i.food);}),on=function(n){return it.filter(function(i){return isDish(i.food,n);})[0]||null;},t=on(String(b).split(/\s+with\s+/i)[0]);return t?{head:t,main:on(mainOf(b))}:null;}
function nameByDish(m,L,mine,used){used=used||{};if(mine===undefined)mine=shareBriefs([m],L)[0];
  var it=m.items.filter(function(i){return !isSeason(i.food);}),free=function(i){return !used[learnKey(i.food)];},x=mine?briefItem(m,mine):null,t=x&&(free(x.head)?x.head:x.main&&free(x.main)?x.main:null),d=x&&x.main;
  if(!t){var l=it.filter(function(i){var c=carrierOf(i.food);return !(c&&!/idli|dosa|puttu|appam/.test(c))&&!NOTMAIN.test(i.food);}),own=l.filter(function(i){return !SIDEDISH.test(i.food);});
    t=own.filter(free)[0]||(x&&x.head)||own[0]||l.filter(function(i){return !/\bsalad\b|^lemon\b/i.test(i.food);})[0]||null;}
  if(!t)return m;used[learnKey(t.food)]=1;if(!d&&dishTier(t.food)>1)d=t;if(d)m.dish=d.food;
  var o=m.items.filter(function(i){return i!==t;}),g=function(k){return o.filter(function(i){return i.group===k;})[0];},w=(t.group==="carbs"?g("protein"):g("carbs")||g("other"))||o[0],s=t.food+(w?" with "+w.food.toLowerCase():"");
  m.title=s.length>70?t.food.slice(0,70):s;return m;}
/* which brief each plate was built on: each brief once, as many plates as possible, a plate's own place first */
function shareBriefs(ms,L){var B=L.plateBriefs,b=[B.plate1Anchor,B.plate2Anchor,B.plate3Anchor],best=[],top=-1;
  (function go(i,got,n){if(i===ms.length){if(n>top){top=n;best=got;}return;}
    b.forEach(function(x,k){if(x&&got.indexOf(x)<0&&briefItem(ms[i],x))go(i+1,got.concat([x]),n+10+(k===i?1:0));});go(i+1,got.concat([null]),n);})(0,[],0);
  return best;}
/* the grain a plate stands on, by one short name each */
var carrierOf=learnMemo(function(t){var l=t.toLowerCase(),w=dishWords(t);if(dishTier(t)!==1)return "";
  if(w.indexOf("rice")>=0)return /\bbrown\b/.test(l)?"brown rice":/\bred\b/.test(l)?"red rice":"steamed rice";if(w.indexOf("mudde")>=0)return "ragi mudde";if(w.indexOf("millet")>=0)return "steamed millet";
  if(w.some(function(x){return /^(?:roti|ruti|rotli)$/.test(x);}))return (/jowar|jolada/.test(l)?"jowar ":/bajra/.test(l)?"bajra ":/ragi|nachni/.test(l)?"ragi ":"")+"roti";
  var c=w.filter(function(x){return /^(?:idli|dosa|puttu|appam)$/.test(x);})[0];return c||"";});
var ANYEGG={diet:"veg",leave:[]},ANYMEAT={diet:"egg",leave:[]};
var animalOf=learnMemo(function(t){return !t?"none":crosses(t,ANYMEAT)?"meat_fish":crosses(t,ANYEGG)||/\bdim\b(?! sum)/i.test(t)?"egg":"none";});
/* kinds of pot, so plates 1, 2 and 3 are not the same one under another name */
var GREENLEAF=/\b(?:palak|spinach|methi|greens?|amaranth|saag|sarson|keerai|soppu)\b/i,WHOLEPULSE=/\b(?:rajma|chole|chh?ola?y|kabuli|chickpeas?|kala chana|kidney beans?|lobia|cowpeas?|alasande|chawli|black[- ]eyed|whole (?:urad|moong|masoor)|black urad|makhani|matki|horse gram|kulthi|dried peas|vatana)\b/i;
var subFamily=learnMemo(function(x){var a=animalOf(x),t=normalizeFoodSynonyms(x);if(a==="egg")return "egg_home";if(a==="meat_fish")return /\b(?:fish|prawns?|meen|macher)\b/i.test(t)?"fish":"meat";if(T3PANEER.test(t))return "paneer";
  if(/\b(?:usal|sprout\w*|sundal|kosambari|matki)\b/i.test(t))return "sprouts_usal";if(WHOLEPULSE.test(t))return "whole_pulse";
  if(/\b(?:khichdi|khichuri|pongal|bisi bele|huggi)\b/i.test(t))return "khichdi";
  if(/\b(?:dal|dalma|varan|amti|thovve|kootu|huli|masoor|toor)\b/i.test(t))return GREENLEAF.test(t)?"leafy_dal":"dal";if(/\b(?:sambar|rasam|kadhi|kurma)\b/i.test(t))return "thin_curry";
  var f=mainFamily(x);if(/^(?:chilla|idli or dosa|poha or upma|paratha|dhokla|oats|dalia|makhana|peanuts|guava|muri|soya|tofu|biryani|pulao|curd rice)$/.test(f))return f;
  return dishTier(t)===1?"base":"dry_veg_sabzi";});
/* a good source of protein by what it is made of; no gram figure is stored for a home dish, so none is claimed */
var HIGHPRO=/\b(?:paneer|chhanar?|eggs?|chicken|fish|prawns?|mutton|meat|soya|tofu|macher|meen)\b/i,
  /* and the vegetarian home foods (build audit of 31 Dec, fix 2; Gemini's dish check of 1 Jan 2027): sprouts, usal, sundal, the whole pulses, the thick dals under their regional names, besan and moong chilla, pithla, dhokla, sattu.
     A watery rasam does not count, nor curd or peanuts at the side of another dish: curd and peanuts count when they are the dish */
  VEGPRO=/\b(?:sprouts?|sprouted|matki|usal|sundal|chana|ghugni|chole|chh?ola?y|rajma|lobia|cowpeas?|alasande|chawli|varan|dalma|pesarattu|pithla|dhokla|sattu|whole moong|parippu|kootu|bassaru|(?:besan|moong)(?: dal)?(?: and [a-z]+)? (?:chilla|pudla))\b|\b(?:toor|moong|masoor|urad|panchmel|palak|spinach|tomato|ridge gourd|cholar) dal\b(?! rasam)|\bmasoor amti\b|^(?:(?:plain|fresh|low[- ]fat|homemade|thick|a bowl of) )*(?:curd|dahi)\b(?! (?:rice|kadhi|chutney))|^(?:(?:roasted|boiled) )?peanuts?\b(?! chutney)/i;
function highPro(t){var n=normalizeFoodSynonyms(t);return HIGHPRO.test(t)||VEGPRO.test(t)||HIGHPRO.test(n)||VEGPRO.test(n);}
/* late dinner (spec 5.1), weekday breakfast (5.2) and the snack after a late lunch (5.3), by the spec's own lists */
var GENTLE=/\b(?:moong|masoor|khichdi|khichuri|rasam|sambar|thovve|lauki|dudhi|lau|bottle gourd|ridge gourd|tori|turai|heerekai|gourd|pumpkin|ash gourd|palak|greens)\b/i,
  LATEHEAVY=/\b(?:fry|fried|bhaja|pakoda|pakora|samosa|bonda|cream|creamy|malai|korma|kurma|butter masala)\b/i,
  /* and the home dishes Gemini's checks of 1 Jan 2027 put before 9:30 pm: too long on the stove, or they sit heavy, as sprouts do raw or steamed, and soya chunks, wadi and granules in any dish (fourth check, 2 Jan 2027), and soya chaap (fifth, the same day) */
  LATEDISH=/\b(?:sprout(?:s|ed)?|egg (?:roast|curry)|(?:chana|cholar) dal|dalma|bajra khichdi|besan sabzi|vangi(?: peanut)? bhaji|tofu (?:and )?matar|soya chunks?|chaaps?|(?:soya?|malai|tandoori) chaps?|soya? chaanps?)\b/i,
  /* a short soak (30 minutes to a few hours) that the plate's own line does not name; foxtail millet is not a 15 minute breakfast */
  SHORTSOAK=/\b(?:(?:chana|cholar|panchmel) dal|pesarattu|kosambari|bajra khichdi)\b/i,SLOWMILLET=/\bfoxtail millet\b/i,
  QUICKBF=/\b(?:poha|pohe|avalakki|aval|chirer|upma|porridge|kanji|oats|chilla|cheela|eggs?|omelette|omelet|thalipeeth|ghavan)\b/i,SLOWBF=/\b(?:paratha|parantha|thepla|dhokla|muthia|pongal|khichdi|dalia|rotti|bisi bele)s?\b/i,
  /* marked quick by Gemini (1 Jan 2027): the methi rottis, and where the batter is made ahead for the week, as in homes of the South, idli, dosa and uttapam */
  QUICKROTTI=/\b(?:jowar|bajra) and methi rotti\b/i,STOCKED={s:/^(?:(?:ragi )?(?:idli|dosa)|onion and tomato uttapam)\b/i,w:/^idli\b/i},   /* and the idli of the West's own list (fourth check, 2 Jan 2027) */
 
  LIGHTSNACK=/\b(?:buttermilk|chaas|majjige|fruit|guava|apple|papaya|orange|cucumber|roasted chana|makhana)\b/i,HEAVYSNACK=/\b(?:upma|poha|pohe|parathas?|thepla|dosa|idli|muthia|dhokla|sandwich|noodles|pakodas?|pakoras?|samosas?|vadas?|fried|paneer|cheese)\b/i,
  FULLSNACK=/\b(?:roasted chana|boiled eggs?|sprouted moong|sundal|curd|buttermilk)\b/i,
  /* a fruit, a nut or a drink eaten with a meal is not the dish a meal is built on */
  NOTMAIN=/^(?:\w+ )?(?:banana|apple|orange|papaya|guava|mango|fruits?|almonds?|walnuts?|cashews?|peanuts?|nuts?|dates?|milk|seeds?|sprinkle|chutney|podi|greens|raita|pickle|papad)$/i,
  /* a small bite beside breakfast, lunch or dinner; at snack time it is the dish itself */
  BITE=/^(?:(?:roasted|boiled) )?(?:chana|makhana|peanuts?|sprouts?)$/i,
  /* already a grain dish: no second grain is named beside it */
  OWNGRAIN=/\b(?:poha|pohe|avalakki|aval|chirer|upma|parathas?|thepla|thalipeeth|dhokla|muthia|khichdi|khichuri|pongal|bisi bele|pulao|pulav|biryani|dalia|oats|porridge|rotti|idli|dosa|puttu|appam|pesarattu|chilla|cheela|curd rice)\b/i;
function lateHeavy(t){var n=normalizeFoodSynonyms(t);return dishTier(t)===3||WHOLEPULSE.test(t)||WHOLEPULSE.test(n)||LATEHEAVY.test(t)||LATEDISH.test(t)||LATEDISH.test(n);}
/* the part of a line that is too heavy for a late dinner: its main dish, or the one beside it */
function heavyPart(x){return lateHeavy(x.main)?x.main:parts1(x.text).filter(lateHeavy)[0]||x.main;}
function soaked(t){return /night|sprouts|hours/.test(soakKind(t))||SHORTSOAK.test(t);}
function slowBreakfast(t,learned,reg){if(QUICKROTTI.test(t)||STOCKED.hasOwnProperty(reg)&&STOCKED[reg].test(t))return false;return dishTier(t)===3||soaked(t)||SLOWMILLET.test(t)||(soakKind(t)==="batter"?!learned:learned?SLOWBF.test(t):!QUICKBF.test(t));}

/* ---------- the clock ---------- */
function simpleHash(s){var h=5381;s=String(s);for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h;}
function learnParams(par){return par&&par.learning||LEARNING_PARAMS;}
function dayDate(k){return new Date(Math.floor(k/10000),Math.floor(k/100)%100-1,k%100,12);}
function dayAge(from,to){return Math.round((Date.UTC(Math.floor(to/10000),Math.floor(to/100)%100-1,to%100)-Date.UTC(Math.floor(from/10000),Math.floor(from/100)%100-1,from%100))/864e5);}
function weekdayOf(k){return dayDate(k).getDay();}
function minsOf(ms){var d=new Date(ms);return d.getHours()*60+d.getMinutes();}
/* a late dinner is read off the clock at the time of asking, and at dinner only */
function lateNowAt(meal,hour,par){var L=learnParams(par);return meal==="dinner"&&hour!=null&&(hour*60>=L.LATE_DINNER_START_MIN-1e-6||hour*60<L.LATE_DINNER_END_MIN);}
/* the log stamps the tap, not the meal (spec 3.3): a meal logged out of order or at an odd hour for it still counts for what was eaten, never for when */
var LIVEAT={breakfast:[300,749],lunch:[660,1049],snack:[870,1229]};
function isPlausibleLiveTime(e,sameDay){var d=dayOf(e.t),m=minsOf(e.t),i=SLOTS.indexOf(e.meal);if(i<0||e.mealDate&&e.mealDate!==isoDay(d))return false;
  if((sameDay||[]).some(function(x){return isMealEv(x)&&dayOf(x.t)===d&&SLOTS.indexOf(x.meal)>i&&x.t<e.t;}))return false;
  return e.meal==="dinner"?m>=1050||m<240:m>=LIVEAT[e.meal][0]&&m<=LIVEAT[e.meal][1];}
function isoDay(k){var s=String(k);return s.slice(0,4)+"-"+s.slice(4,6)+"-"+s.slice(6);}
/* "late": eaten at 2:45 pm or after; "soon": earlier, but a full lunch under 3 hours ago; "" neither */
function lateLunchAt(slot,evs,nowMs,par){var e=slot.lunch,L=learnParams(par);if(!e||!isMealEv(e)||!isPlausibleLiveTime(e,evs))return "";
  return minsOf(e.t)>=L.LATE_LUNCH_START_MIN?"late":(nowMs-e.t)/36e5<L.LATE_LUNCH_SNACK_GAP_HOURS&&(e.kcal||0)>=350?"soon":"";}
/* the fields each new log entry carries (spec 3.2). Older entries have none of them; everything below works them out on read */
function learnFields(e,x){var k=dayOf(e.t),fd=x.foods||[],o={ts:e.t,mealDate:isoDay(k),weekday:weekdayOf(k),action:x.action,mainDishKey:x.main?learnKey(x.main):"",carrierKey:null,containsAnimal:"none"};
  if(x.main)o.main=learnName(x.main);if(x.plateIndex!=null)o.plateIndex=x.plateIndex;
  fd.concat(fd.length?[]:parts1(x.title||"")).forEach(function(f){var c=carrierOf(f),a=animalOf(f);if(c&&!o.carrierKey)o.carrierKey=c.replace(/ /g,"_");if(a==="meat_fish"||a==="egg"&&o.containsAnimal==="none")o.containsAnimal=a;});return o;}

/* ---------- the 90-day record of each dish, by kind of meal: b breakfast, s snack, m lunch and dinner ---------- */
function learnLog(events,nowMs,par){
  var L=learnParams(par),today=dayOf(nowMs),D={},slots={},H={},R={today:today,wd:weekdayOf(today),slots:slots,H:H,shown:[],byDay:D};
  events.forEach(function(e){if(!e||SLOTS.indexOf(e.meal)<0)return;var d=dayOf(e.t),a=dayAge(d,today);if(a<0||a>L.HISTORY_WINDOW_DAYS)return;var s=d+":"+e.meal,x=slots[s]=slots[s]||{d:d,age:a,wd:weekdayOf(d),meal:e.meal,evs:[],ate:null};x.evs.push(e);
    if(isMealEv(e)||e.type==="skipped")x.ate=e;(D[d]=D[d]||[]).push(e);});
  function at(g,name){var n=learnName(name),k=learnKey(n);if(!n||!k||supp(n))return null;var id=g+":"+k,x=H[id]=H[id]||{g:g,key:k,name:n,tier:tierAt(n,g),log:[]};return x;}
  Object.keys(slots).forEach(function(s){var x=slots[s],g=slotGroup(x.meal),eat=x.ate&&isMealEv(x.ate)?x.ate:null,put={};
    function add(name,w,home,t,side){if(!name||isSeason(name)||side&&g==="s"&&SALADISH.test(name)&&dishTier(name)===1)return;   /* a salad beside the snack starts no rest */
      var h=at(g,name);if(!h)return;var p=put[h.key];if(p){if(w>p.w)p.w=w;if(home)p.home=true;return;}put[h.key]=p={k:"eat",d:x.d,age:x.age,wd:x.wd,meal:x.meal,w:w,home:home,t:t};h.log.push(p);}
    var before=function(ty){return x.evs.some(function(e){return e.type===ty&&(!eat||e.t<=eat.t);});};
    x.evs.forEach(function(e){if(e.type==="shown"&&Array.isArray(e.named))e.named.forEach(function(n,i){add(n,1.5,true,e.t,i>0);});
      if(e.type==="shown")R.shown.push({d:x.d,age:x.age,meal:x.meal,g:g,e:e});
      if(e.type==="next"){var nm=e.main||parts1(e.title||"")[0]||"";if(nm&&!(carrierOf(nm)&&g!=="b")){var h=at(g,nm);if(h)h.log.push({k:"pass",d:x.d,age:x.age,meal:x.meal,t:e.t,idx:e.plateIndex});}}
      if(e.type==="swapped"&&e.from){var h2=at(g,e.from);if(h2)h2.log.push({k:"pass",d:x.d,age:x.age,meal:x.meal,t:e.t});}
      if(e.type==="shown"&&e.recheck){var h3=at(g,e.recheck);if(h3)h3.log.push({k:"try",d:x.d,age:x.age,meal:x.meal,t:e.t});}});
    if(eat){var out=eat.type==="rescued"||eat.type==="ordered",act=eat.action||(eat.type==="other"?"typed_log":before("chosen")||before("next")?"picked_alt":"kept_p1");
      (Array.isArray(eat.foods)&&eat.foods.length?eat.foods:parts1(eat.title||"")).forEach(function(f,i){add(f,out?0:act==="typed_log"?1.5:act==="picked_alt"?1.2:.7,!out,eat.t,eat.main?learnKey(f)!==learnKey(eat.main):i>0);});}
    else if(!x.ate){var pick=null;x.evs.forEach(function(e){if(e.type==="chosen")pick=e;else if(e.type==="next")pick=null;});   /* opened from "Also for ..." and never logged: the last one stands, as a look. It starts no rest, since nothing was eaten */
      var pn=pick&&(pick.main||mainOf(pick.title||"")),h4=pn&&!isSeason(pn)?at(g,pn):null;if(h4)h4.log.push({k:"look",d:x.d,age:x.age,meal:x.meal,t:pick.t});}});
  Object.keys(H).forEach(function(k){H[k].log.sort(function(a,b){return a.t-b.t;});learnState(H[k],today,L);});
  return R;}
/* the pass-over steps (spec 4.4), replayed from the log: normal, pass1, rest21, recheck, rest60, after60 */
function learnState(h,today,L){
  var ps=[],from=null,ex=[],rest=L.PASS2_REST_MIN_DAYS+simpleHash(h.key)%(L.PASS2_REST_MAX_DAYS-L.PASS2_REST_MIN_DAYS+1),gap=function(a,b){return dayAge(a,b);};
  var two=function(){var n=ps.length;return n>1&&gap(ps[n-2],ps[n-1])<=L.PASS2_WINDOW_DAYS?ps[n-1]:null;};
  h.log.forEach(function(e){
    if(e.k==="eat"){ps=[];from=null;ex=[];return;}   /* only a dish that was logged clears the pass-overs before it (build audit of 31 Dec, fix 1) */
    if(e.k==="look")return;
    if(e.k==="try"){if(ex.indexOf(e.d)<0)ex.push(e.d);return;}
    if(ps[ps.length-1]===e.d||from===e.d)return;
    if(two()!=null){ps=[];ex=[];from=e.d;return;}
    ps.push(e.d);if(two()!=null)from=null;});
  var p2=two(),s="normal";
  if(p2!=null){var since=gap(p2,today);
    if(since<rest)s="rest21";
    else{var tries=ex.filter(function(d){return gap(p2,d)>=rest;}).sort(),t2=tries.length>=L.PASS2_RECHECK_MAX_EXPOSURES?tries[L.PASS2_RECHECK_MAX_EXPOSURES-1]:null;
      if(t2!=null&&t2!==today)from=t2;else if(since>rest+14){var dd=dayDate(p2);dd.setDate(dd.getDate()+rest+14);from=dayOf(dd.getTime());}
      if(from==null){s="recheck";h.lastTry=tries.length?gap(tries[tries.length-1],today):null;}}}
  if(from!=null){var a=gap(from,today);s=a<L.PASS3_REST_DAYS?"rest60":a<L.PASS3_REST_DAYS+L.PASS1_DECAY_DAYS?"after60":"normal";}
  else if(s==="normal"&&ps.length){var a1=gap(ps[ps.length-1],today);h.passAge=a1;if(a1<L.PASS1_DECAY_DAYS)s="pass1";}
  h.state=s;h.restDays=rest;}

/* ---------- how ready a dish is, and how much this home likes it (spec 4.3) ---------- */
function learnDays(h,max,fn){var o={};h.log.forEach(function(e){if(e.k==="eat"&&e.age<=max&&(!fn||fn(e)))o[e.d]=1;});return Object.keys(o).length;}
function learnGap(h,R,salt,L,stretch){
  var hs=simpleHash(salt+":"+h.key)%4,last=Infinity,p28=0;h.log.forEach(function(e){if(e.k==="eat"&&e.age<last)last=e.age;if(e.k==="pass"&&e.age<=28)p28++;});var g={since:last,min:0,target:1,fav:false};
  if(h.tier===3){var on=learnDays(h,35,function(e){return e.wd===R.wd;}),off=learnDays(h,35,function(e){return e.wd!==R.wd;});
    if(on>=3&&off<2){g.min=6;g.target=7;}else{g.min=L.TIER3_MIN_COOLDOWN_DAYS;g.target=L.TIER3_MIN_COOLDOWN_DAYS+hs*1.5;}}
  else if(h.tier===2){if(learnDays(h,28)>=L.TIER2_FAV_EATS_28D&&!p28){g.min=L.TIER2_FAV_MIN_COOLDOWN_DAYS;g.target=g.min+hs%2;g.fav=true;}
    else{var n=learnDays(h,90);g.min=L.TIER2_MIN_COOLDOWN_DAYS;g.target=g.min+hs+(n===0?1:0);if(n===1&&last>21&&stretch)g.target=12;}}
  return g;}
function learnReady(g){if(g.since===Infinity)return .70;if(g.since<g.min)return 0;if(g.since<g.target)return .55+.45*((g.since-g.min)/Math.max(1,g.target-g.min));return 1+Math.min(.18,.015*(g.since-g.target));}
function learnLiked(h,meal){var s=0;h.log.forEach(function(e){if(e.k==="try")return;var w=e.age<=28?1:e.age<=60?.65:.35;if(e.k==="pass"){s-=w;return;}if(e.k==="look"){s+=LEARNING_PARAMS.LOOK_WEIGHT*w;return;}if(!e.home)return;s+=(e.w+(e.meal===meal?.25:0))*w;});return Math.max(.15,Math.min(1,.5+.12*s));}

/* ---------- the grain this meal usually stands on (spec 4.5, 1): each meal on its own, never lunch with dinner ---------- */
function slotCarrierOf(R,meal,p){var W={},N={},all=0,logged=0;Object.keys(R.slots).forEach(function(s){var x=R.slots[s];if(x.meal!==meal||x.age>42||x.age<1||!x.ate||(x.ate.type!=="had"&&x.ate.type!=="other"))return;logged++;
    var seen={};(Array.isArray(x.ate.foods)&&x.ate.foods.length?x.ate.foods:parts1(x.ate.title||"")).forEach(function(f){var c=carrierOf(f);if(!c||seen[c]||crosses(c,p))return;seen[c]=1;var w=x.age<=28?1:.5;W[c]=(W[c]||0)+w;N[c]=(N[c]||0)+1;all+=w;});});
  var l=Object.keys(W).sort(function(a,b){return W[b]-W[a]||(a<b?-1:1);}),o={primary:null,secondary:null,confidenceDays:0};
  if(logged>=3&&l.length&&W[l[0]]/all>=.55){o.primary=l[0];o.confidenceDays=N[l[0]];if(l[1]&&W[l[1]]/all>=.25)o.secondary=l[1];}return o;}
/* a weekday this home keeps vegetarian (spec 5.4): only for someone who eats egg, fish or meat on other days. Today counts only against it */
function vegWeekday(R,p,L){if(p.diet!=="nonveg"&&p.diet!=="egg")return false;var other=0,days={},tot=0,non=0,brk=false;
  Object.keys(R.slots).forEach(function(s){var x=R.slots[s];if(x.age>L.VEG_WEEKDAY_LOOKBACK_DAYS)return;var e=x.ate&&isMealEv(x.ate)?x.ate:null,an=false;   /* what was logged, never a plate only opened (build audit of 31 Dec, fix 1) */
    
    if(e)an=(e.containsAnimal||"none")!=="none"||(Array.isArray(e.foods)?e.foods:[]).concat([e.title||""]).some(function(f){return animalOf(f)!=="none";});
    if(x.wd!==R.wd){if(an)other++;return;}if(x.age===0){if(an)brk=true;return;}
    var act=!!e||x.evs.some(function(q){return q.type==="next"&&animalOf(q.title||"")!=="none";});if(!act)return;days[x.d]=days[x.d]||0;if(e){tot++;if(an){non++;days[x.d]=1;}}});
  var l=Object.keys(days).sort().reverse();return !brk&&other>=L.VEG_WEEKDAY_MIN_OTHER_NONVEG&&l.length>=L.VEG_WEEKDAY_MIN_WEEKS&&l.slice(0,3).every(function(d){return !days[d];})&&(l.length<5||non/Math.max(1,tot)<=.15);}

/* ---------- the summary for one meal: the three briefs, what is held back, the clock (spec 3.4, 4.5) ---------- */
var BLOCKMAX=40;
function learnFor(events,nowMs,p,c,file,salt,par){
  var L=learnParams(par),R=learnLog(events,nowMs,par),meal=c.meal,g=slotGroup(meal),doy=c.dayNo||1,late=lateNowAt(meal,c.hour,par);
  var lateN=Object.keys(R.slots).filter(function(s){var x=R.slots[s];return x.meal==="dinner"&&x.age>=1&&x.age<=14&&x.ate&&isMealEv(x.ate)&&isPlausibleLiveTime(x.ate,R.byDay[x.d])&&lateNowAt("dinner",minsOf(x.ate.t)/60,par);}).length;
  var F={lateDinnerTonight:late,habitualLateDinner:lateN>=3,fastWeekdayBreakfast:meal==="breakfast"&&R.wd>=1&&R.wd<=5&&c.hour!=null&&c.hour*60<L.WEEKDAY_FAST_BF_END_MIN,lateLunchLightSnack:meal==="snack"&&!!file.lateLunch,learnedVegWeekday:vegWeekday(R,p,L)};
  var hist=Object.keys(R.H).map(function(k){return R.H[k];}).filter(function(h){return h.g===g;}),liked=hist.filter(function(h){return h.tier===2;}).map(function(h){return learnLiked(h,meal);});
  hist.forEach(function(h){var like=learnLiked(h,meal);h.like=like;h.gap=learnGap(h,R,salt||"",L,liked.filter(function(x){return x>like;}).length>=5);h.ready=learnReady(h.gap);h.home=h.log.some(function(e){return e.k==="eat"&&e.home;});});
  var rests=hist.filter(function(h){return h.state==="rest21"||h.state==="rest60";}),cool=hist.filter(function(h){return h.tier>1&&h.ready===0;}).sort(function(a,b){return a.gap.since-b.gap.since;});
  /* whole moong and moong sprouts are two foods, with three days between them (Gemini, third check) */
  var MOONGS={wholemoong:["sproutedmoong","sprouted moong"],sproutedmoong:["wholemoong","whole moong"]},near=[];hist.forEach(function(h){if(h.gap.since<L.MOONG_PAIR_DAYS)foodMarks(h.name).forEach(function(k){if(MOONGS.hasOwnProperty(k)&&near.indexOf(MOONGS[k])<0)near.push(MOONGS[k]);});});
  var held=function(t){var mn=mainOf(t),ps=parts1(t);return near.some(function(k){return foodMarks(mn).indexOf(k[0])>=0;})||rests.some(function(h){return h.tier===1?learnKey(mn)===h.key:ps.concat([mn]).some(function(x){return restsWith(x,h.name);});})||cool.some(function(h){return h.tier===3?ps.some(function(x){return restsWith(x,h.name);}):restsWith(mn,h.name);});};
  var barred=function(t){return held(t)||F.lateDinnerTonight&&lateHeavy(t)||F.learnedVegWeekday&&animalOf(t)!=="none";};
  var hr=homeRegion(c,p);
  /* passed over earlier today: not put straight back while there is another dish */
  var now0=hist.filter(function(h){return h.log.some(function(e){return e.k==="pass"&&e.age===0;})&&!h.log.some(function(e){return e.k==="eat"&&e.age===0;});});
  /* the region's list for this meal; for lunch and dinner the other one's list stands in when this one has nothing left to give */
  function listed(cx){return homeDishes(cx,p).map(function(t,i){var m=learnName(mainOf(t))||mainOf(t),k=learnKey(m),h=R.H[g+":"+k];return {text:t,main:m,key:k,h:h,idx:i,learned:false,tier:tierAt(m,g)===1?1:h?Math.max(h.tier,dishTier(t)):Math.max(tierAt(m,g),T3PANEER.test(t)||T3WORDS.test(t)?3:0)};});}
  var reg=listed(c),more=g==="m"?listed(Object.assign({},c,{meal:meal==="lunch"?"dinner":"lunch"})):[];
  var own=hist.filter(function(h){return h.home&&!NOTUSUAL.test(h.name)&&!NOTMAIN.test(h.name)&&!(meal!=="snack"&&BITE.test(h.name))&&!crosses(h.name,p)&&!(meal==="snack"&&SALADISH.test(h.name)&&dishTier(h.name)===1)&&(h.tier>1||meal==="breakfast"&&/idli|dosa|puttu|appam/.test(h.key)||meal==="snack"&&/curd|buttermilk/.test(h.key));}).map(function(h,i){return {text:h.name,main:h.name,key:h.key,h:h,idx:i,learned:true,tier:h.tier};});
  var low=null,sp=file.slotProtein||{};SLOTS.forEach(function(m){if(sp[m]!=null&&(low==null||sp[m]<sp[low]))low=m;});var lag=low===meal&&Object.keys(sp).length>=2;
  var yest=null;R.shown.forEach(function(x){if(x.age===1&&x.meal===meal)yest=x;});if(yest&&R.slots[yest.d+":"+meal].ate)yest=null;var yMain=yest?(yest.e.mains||[])[0]||mainOf((yest.e.titles||[])[0]||""):"";
  function score(x){var h=x.h,a=h?h.like:.5,r=h?h.ready:.70,s=a*r;if(lag&&highPro(x.text))s+=.20;if(h&&learnDays(h,42,function(e){return e.wd===R.wd;})>=2)s+=.15;if(yMain&&isDish(x.main,yMain))s-=.25;if(F.habitualLateDinner&&meal==="snack"&&FULLSNACK.test(x.text))s+=.20;return s;}
  function slotN(x){return x.h?learnDays(x.h,90,function(e){return e.meal===meal;}):0;}
  function best(l){var n=l.length;return l.map(function(x,i){return {x:x,s:score(x),n:slotN(x),d:x.h&&x.h.gap.since!==Infinity?x.h.gap.since:0,r:(doy+i)%n};}).sort(function(a,b){return Math.abs(b.s-a.s)>1e-9?b.s-a.s:b.n-a.n||b.d-a.d||b.r-a.r;}).map(function(y){return y.x;})[0]||null;}
  function pref(l,fn){var k=l.filter(fn);return k.length?k:l;}
  /* an everyday line such as idli with sambar, or buttermilk with roasted chana, and the same plain dish when this home has it, curd too (Gemini, third check, rules 1.3 A and B). A: eaten at this meal yesterday, it is not planned today when two other lines of the list are open.
     B, for every line of the list: offered on plate 1 or 2 on two of three days and not eaten, it stays off plates 1 and 2 until the third day after the second offer. Today's own plates do not count: the meal is still open */
  function ateHere(x){return x.tier===1&&!!x.h&&x.h.log.some(function(e){return e.k==="eat"&&e.meal===meal&&e.age<L.TIER1_EATEN_REST_DAYS;});}
  var offers=R.shown.filter(function(x){return x.meal===meal&&x.age>=1&&x.age<=L.UNPICKED_WINDOW_DAYS+1;}).map(function(x){var a=R.slots[x.d+":"+meal].ate,e=x.e;return {age:x.age,ate:a&&isMealEv(a)?(Array.isArray(a.foods)?a.foods:[]).concat(a.main||[],parts1(a.title||"")):[],top:(Array.isArray(e.mains)&&e.mains.length?e.mains:(e.titles||[]).map(mainOf)).slice(0,2)};});
  function unpicked(x){var d=[];offers.forEach(function(o){if(d.indexOf(o.age)<0&&o.top.some(function(n){return n&&listHas(n,x.main);})&&!o.ate.some(function(f){return listHas(f,x.main);}))d.push(o.age);});
    return d.some(function(b){return b<L.UNPICKED_REST_DAYS&&d.some(function(a){return a>b&&a-b<L.UNPICKED_WINDOW_DAYS;});});}
  var tired={};reg.concat(more,own.filter(function(x){return x.tier===1;})).forEach(function(x){if(unpicked(x))tired[x.key]=1;});
  function open1(x){var s=x.h?x.h.state:"normal";return !resting[x.key]&&!barred(x.text)&&(!x.h||x.h.ready>0||x.tier===1)&&s!=="rest21"&&s!=="rest60"&&s!=="recheck"&&s!=="after60"&&!(s==="pass1"&&x.h.passAge<L.PASS1_PAUSE_DAYS);}
  function open2(x){var s=x.h?x.h.state:"normal";return !resting[x.key]&&!barred(x.text)&&(!x.h||x.h.ready>0||x.tier===1)&&s!=="rest21"&&s!=="rest60"&&s!=="recheck";}
  var resting={},eaten=reg.concat(own).filter(ateHere);eaten.forEach(function(x){resting[x.key]=1;});if(eaten.length&&reg.filter(open2).length<2)resting={};
  function firstTwo(x){return !tired[x.key]&&!(F.fastWeekdayBreakfast&&slowBreakfast(x.learned?x.main:x.text,x.learned||!!(x.h&&x.h.home),hr))&&!(F.lateLunchLightSnack&&HEAVYSNACK.test(x.text));}
  var fits=function(l){return F.lateDinnerTonight?pref(l,function(x){return GENTLE.test(x.text);}):F.lateLunchLightSnack?pref(l,function(x){return LIGHTSNACK.test(x.text);}):l;};
  /* a plain breakfast dish such as idli or dosa has no gap of its own; the one eaten yesterday gives way when there is another */
  var notYest=function(l){return pref(l,function(x){return !(x.tier===1&&x.h&&x.h.gap.since<=1);});};
  /* two different chillas are two dishes, with a day between them when there is another dish (Gemini, 1 Jan 2027: at most 1 to 2 days, never the 6 to 10 of the same dish) */
  var chYest=hist.some(function(h){return CHILLA.test(h.name)&&h.gap.since<=1;}),spaced=function(l){return chYest?pref(l,function(x){return !CHILLA.test(x.main);}):l;};
  var due=function(l){return l.filter(function(x){return open1(x)&&firstTwo(x)&&!soaked(x.text);});};
  var P1=best(fits(spaced(notYest(due(own))).filter(function(x){return !(x.tier===1&&x.h&&x.h.gap.since<=1&&due(reg).some(function(y){return y.tier===2;}));}))),cold=!P1;
  [reg,more].forEach(function(l){if(!P1)P1=best(fits(spaced(due(l).filter(function(x){return x.tier===2;}))))||best(fits(due(l).filter(function(x){return x.tier<3;})));});
  var again=null;if(!R.shown.some(function(x){return x.e.recheck&&x.meal===meal&&x.age>=1&&x.age<=3;}))hist.filter(function(h){return h.state==="recheck"&&(h.lastTry==null||h.lastTry===0||h.lastTry>=L.PASS2_RECHECK_MIN_SPACING_DAYS)&&!crosses(h.name,p)&&!barred(h.name)&&firstTwo({text:h.name,main:h.name,learned:h.home});}).forEach(function(h){var a=likeBefore(h,meal);if(!again||a>again.a)again={a:a,h:h};});
  var P2=null;if(again)P2={text:again.h.name,main:again.h.name,key:again.h.key,h:again.h,learned:true,tier:again.h.tier};
  else{var pool=own.concat(reg.filter(function(x){return !own.some(function(o){return o.key===x.key;});})).filter(function(x){return open2(x)&&firstTwo(x)&&!(P1&&x.key===P1.key);});
    pool=pref(pool,function(x){return !P1||subFamily(x.main)!==subFamily(P1.main);});pool=pref(pool,function(x){return !now0.some(function(h){return isDish(x.main,h.name);});});P2=best(fits(spaced(notYest(pool))));if(!P2)P2=best(fits(more.filter(function(x){return open2(x)&&firstTwo(x)&&!(P1&&x.key===P1.key);})));}
  /* not eaten in 14 days; when the list has none such, any that is not held back */
  var fresh=[],third=function(l,days){return l.filter(function(x){return open2(x)&&!soaked(x.text)&&!(x.h&&x.h.gap.since<days)&&!(P1&&x.key===P1.key)&&!(P2&&x.key===P2.key);});};
  [[reg,14],[more,14],[reg,0],[more,0]].forEach(function(q){if(!fresh.length)fresh=third(q[0],q[1]);});fresh=spaced(fresh);
  fresh=pref(fresh,function(x){var s=subFamily(x.main);return !(P1&&s===subFamily(P1.main))&&!(P2&&s===subFamily(P2.main));});fresh=pref(fresh,function(x){return !now0.some(function(h){return isDish(x.main,h.name);});});
  fresh=pref(fresh,function(x){return !tired[x.key];});if(lag)fresh=pref(fresh,function(x){return highPro(x.text);});var P3=fresh.length?fresh[(doy+simpleHash(salt||"")%97)%fresh.length]:null;
  var car=slotCarrierOf(R,meal,p);if(car.primary&&rests.some(function(h){return h.tier===1&&learnKey(car.primary)===h.key;}))car={primary:car.secondary,secondary:null,confidenceDays:0};
  function say(x,withCar){return !x?null:x.learned?x.text:withCar&&car.primary&&dishTier(x.main)>1&&!GREENSIDE.test(x.main)&&learnName(x.main)?learnName(x.main):x.text;}
  function names(l){var o=[];l.forEach(function(n){n=learnName(n);if(n&&!supp(n)&&o.indexOf(n)<0)o.push(n);});return o.slice(0,BLOCKMAX);}
  var known=own.concat(reg,more);
  return {meal:meal,weekday:R.wd,slotCarrier:car,plateBriefs:{plate1Anchor:say(P1,true),plate2Anchor:say(P2,true),plate3Anchor:say(P3,false)},
    hardBlockedMains:names(rests.concat(cool).map(function(h){return h.name;}).concat(reg.filter(function(x){return resting[x.key];}).map(function(x){return x.main;}),near.map(function(k){return k[1];}),known.filter(function(x){return F.lateDinnerTonight&&lateHeavy(x.text)||F.learnedVegWeekday&&animalOf(x.text)!=="none";}).map(function(x){return F.lateDinnerTonight&&lateHeavy(x.text)?heavyPart(x):x.main;}))),
    firstTwoBlocked:names(known.filter(function(x){return !firstTwo(x);}).map(function(x){return x.main;})),
    laterMains:names(hist.filter(function(h){return h.state==="after60"||h.state==="pass1"&&h.passAge<L.PASS1_PAUSE_DAYS;}).map(function(h){return h.name;})),
    activeTimeFlags:F,lunchPast:meal==="snack"&&file.lateLunch==="late",learned:!!P1&&!cold,often:!!P1&&!cold&&learnDays(P1.h,L.HISTORY_WINDOW_DAYS)>=L.HABIT_MIN_DAYS,recheck:!!again,heldBack:F.fastWeekdayBreakfast&&hist.some(function(h){return h.home&&h.ready>0&&slowBreakfast(h.name,true,hr);})};}
function likeBefore(h,meal){return learnLiked({log:h.log.filter(function(e){return e.k!=="pass";})},meal);}
/* dishes at rest, in the older short list the request has always carried */
function restingDishes(events,nowMs,par){var R=learnLog(events,nowMs,par),l=Object.keys(R.H).map(function(k){return R.H[k];}).filter(function(h){return h.state==="rest21"||h.state==="rest60";});
  return l.sort(function(a,b){return b.log[b.log.length-1].t-a.log[a.log.length-1].t;}).slice(0,USUALMAX).map(function(h){return {s:h.g,food:h.name};});}

/* ---------- on the server: read by strict bounds, never cut to fit ---------- */
var REGIONAL=(function(){var o={};Object.keys(HOMEDISH).forEach(function(r){Object.keys(HOMEDISH[r]).forEach(function(m){HOMEDISH[r][m].forEach(function(d){o[d]=1;});});});return o;})();
function readLearn(x){if(x==null)return {v:null};if(typeof x!=="object"||Array.isArray(x)||!okOpt("meal",x.meal))return null;var bad=false,o={meal:x.meal};
  var name=function(v){var n=typeof v==="string"?dishName(plainText(v,40)):"";return n&&!supp(n)?n:"";},sub=function(v){if(v==null)return {};if(typeof v!=="object"||Array.isArray(v)){bad=true;return {};}return v;};
  var list=function(a){if(a==null)return [];if(!Array.isArray(a)||a.length>BLOCKMAX){bad=true;return [];}return a.map(name).filter(Boolean);},bool=function(v){if(v!=null&&typeof v!=="boolean")bad=true;return v===true;};
  if(typeof x.weekday!=="number"||x.weekday%1||x.weekday<0||x.weekday>6)bad=true;else o.weekday=x.weekday;
  var c=sub(x.slotCarrier),cn=function(v){var n=name(v);return n&&carrierOf(n)===n?n:null;},d=intakeNum(c.confidenceDays,[null,""],0,42,true);if(d.bad)bad=true;o.slotCarrier={primary:cn(c.primary),secondary:cn(c.secondary),confidenceDays:d.v||0};
  var b=sub(x.plateBriefs);o.plateBriefs={};["plate1Anchor","plate2Anchor","plate3Anchor"].forEach(function(k){var v=b[k];o.plateBriefs[k]=typeof v==="string"&&REGIONAL.hasOwnProperty(v)?v:name(v)||null;});
  ["hardBlockedMains","firstTwoBlocked","laterMains"].forEach(function(k){o[k]=list(x[k]);});
  var f=sub(x.activeTimeFlags);o.activeTimeFlags={};["lateDinnerTonight","habitualLateDinner","fastWeekdayBreakfast","lateLunchLightSnack","learnedVegWeekday"].forEach(function(k){o.activeTimeFlags[k]=bool(f[k]);});
  o.lunchPast=bool(x.lunchPast);o.learned=bool(x.learned);o.often=bool(x.often);o.recheck=bool(x.recheck);o.heldBack=bool(x.heldBack);return bad?null:{v:o};}
/* the summary for this meal; none when the client typed an ask, or an older page sent none */
function learnAt(file,c){var l=file&&file.learn;return l&&c&&!c.text&&l.meal===c.meal?l:null;}
/* a brief that breaks a food rule is not given; the phone filters too, but the profile the server reads decides */
function briefOf(L,k,p){var a=L.plateBriefs[k];return a&&!crosses(a,p)&&!dishNotFor(a,p)?a:"";}
/* the proteins that rest the longest (tier 3). The list of held back dishes names "paneer bhurji"; this line is for the cubes beside another dish (Gemini, 1 Jan 2027) */
var RESTPRO=[["Paneer",/\b(?:paneer|chhanar?)\b/i],["Rajma",/\b(?:rajma|kidney beans?)\b/i],["Chole",/\b(?:chole|chh?ola?y|kabuli chana|chickpeas?)\b/i],["Mutton",/\b(?:mutton|lamb)\b/i]];
/* one added protein food on all three plates is no choice for a person who does not want it (Gemini, third check, 1 Jan 2027). Its sentence for the AI, word for word; an egg, curd or soya this person
   does not eat, or not today, is not named in it. The check of the reply is oneProtein below */
function oneProteinText(can,late,meal){var l=function(a,w){return a.length>1?a.slice(0,-1).join(", ")+(a.length>2?", ":" ")+w+" "+a[a.length-1]:a[0]||"";},eg=["boiled egg","soya chunks","soya tofu"].filter(can),src=["pulses/dals",sattuMeal(meal)?"gram flour (besan/sattu)":"gram flour (besan)",late?"seeds":"sprouts/seeds"].concat(can("curd")?["curd (if allowed)"]:[],can("boiled egg")?["egg (if allowed)"]:[],can("soya tofu")?[late?"tofu":"soya/tofu"]:[]);
  return "Do not add the same extra protein side dish"+(eg.length?" (such as "+l(eg,"or")+")":"")+" onto more than ONE of the three plates unless that protein is already in the plate's requested anchor name. Across Plates 1, 2, and 3, vary the protein source using "+l(src,"or")+".";}
/* a small snack is the dish it names and nothing bolted on (Gemini, fourth check, 2 Jan 2027: soya chunks with curd, plain dal on a mango salad). Its sentence for the AI, word for word; an onion this person leaves out is not named */
function snackText(p){return "For snacks, build each plate from the foods named in its requested dish line (plus plain "+["cucumber","tomato","onion","lemon","grated coconut"].filter(function(f){return !crosses(f,p);}).join(", ")+", or a small sprinkle of roasted chana or seeds if allowed). Do not bolt plain boiled/steamed dal, plain soya chunks, paneer cubes, or unprepped soaked pulses (such as horse gram or chana) onto curd, buttermilk, rasam, soup, fruit/raw-mango salad, or vegetable poriyal.";}
/* and no dry flour on a plate: weights are for cooked food (the same check, word for word). Said of the plates and of the swaps. Its fifth check, 2 Jan 2027: sattu, and the drink made of it, are named at breakfast and snack only, and at dinner
   the AI is told not to add the drink, unless the person wrote sattu or a dish chosen for the plates has it (asked) */
function sattuMeal(meal){return meal==="breakfast"||meal==="snack";}
function dryText(meal,asked){var s=sattuMeal(meal);return "- Do not list dry flour or dry powder (such as roasted chana powder"+(s?", sattu powder,":"")+" or besan) as a dry side item. Serve whole crunchy roasted chana"+(s?" or a prepared savory sattu drink (mixed with water and weighed as prepared drink)":"")+" instead."+(meal==="dinner"&&!asked?" Do not add sattu drink or sattu sharbat at dinner.":"");}
var SATTU=/\b(?:sattu|chh?atur?)\b/i,SATTUDRINK=/\b(?:drinks?|lemonade|juice|beverage|shikanji|sharbat|sherbet|ghol|chaas|buttermilk|lassi|shake|smoothie|cooler|water|pani|lemon|nimbu|lime)\b/i,SATTUDISH=/\b(?:parathas?|rotis?|rottis?|litti|chill?as?|cheelas?|pudlas?|kachoris?|puris?|ladd?oos?|laddus?|bhakris?)\b/i;
function sattuDrink(f){return SATTU.test(f)&&SATTUDRINK.test(f)&&!SATTUDISH.test(f);}   /* "Sattu paratha with buttermilk" is a paratha */
/* a little dry chana, seeds or nuts carries a lot (fifth check): the sentence for the AI, word for word; nuts are not named to a person who leaves them out. Not at a snack, which has its own sentence and its own line on seeds */
function crunchText(meal,p){if(meal==="snack")return null;var n=!crosses("roasted peanuts",p);return "- When adding dry roasted chana (~370 kcal/100 g) or dry seeds"+(n?"/peanuts":"")+" (~560 kcal/100 g) as a side or topping alongside a main dish, cap dry roasted chana at 25\u201330 g and seeds"+(n?"/nuts":"")+" at 10\u201315 g, and count their dry-weight calories.";}
function learnBrief(L,c,p){var a=briefOf(L,"plate1Anchor",p),b=briefOf(L,"plate2Anchor",p),d=briefOf(L,"plate3Anchor",p),F=L.activeTimeFlags,k=L.slotCarrier,o=[],c1=k.primary&&!crosses(k.primary,p)?k.primary:"",c2=k.secondary&&!crosses(k.secondary,p)?k.secondary:c1;
  var on=function(x,cr){return x+(cr&&!REGIONAL.hasOwnProperty(x)&&!OWNGRAIN.test(x)?", with "+cr:"");};
  o.push("");o.push("THE THREE PLATES (chosen by the app from what this home eats and when; keep this order)");
  if(a)o.push("- Plate 1 is built on "+on(a,c1)+(L.learned?" (a dish this home has, due again).":" (today's turn in the rotation)."));
  if(b)o.push("- Plate 2 is built on "+on(b,L.recheck?c1:c2)+".");if(d)o.push("- Plate 3 is built on "+d+".");
  if(!a||!b||!d)o.push("- "+[a?"":"Plate 1",b?"":"Plate 2",d?"":"Plate 3"].filter(Boolean).join(" and ")+": another everyday home dish of the region, none of those held back below.");
  var snack=L.meal==="snack",size=c&&c.target&&c.target.kcal||0;
  o.push(snack?"- "+snackText(p)+" Set the grams so each plate reaches the target above.":"- Add ordinary home sides to each so it reaches the target above. If protein falls short, add one everyday protein food.");
  if(!snack||size>=LEARNING_PARAMS.SNACK_VARY_MIN_KCAL)o.push("- "+oneProteinText(function(f){return !crosses(f,p)&&!(F.learnedVegWeekday&&animalOf(f)!=="none")&&!(F.lateDinnerTonight&&lateHeavy(f));},F.lateDinnerTonight,L.meal));
  var ok=function(l){return l.filter(function(f){return !crosses(f,p)&&!L.hardBlockedMains.some(function(n){return listHas(f,n);});});},list=function(l){return l.length>1?l.slice(0,-1).join(", ")+" or "+l[l.length-1]:l[0]||"";};
  if(L.meal==="breakfast"&&!crosses("tofu",p))o.push("- Breakfast: no tofu or soya added to plate 1 or plate 2 when the name above does not have it, and on at most ONE of the three plates. Those two reach their protein with Indian pulse and gram flour foods: "+list(ok(["besan chilla","moong dal chilla","sattu","roasted chana"].concat(F.fastWeekdayBreakfast?[]:["sprouted moong"],["peanuts","pumpkin seeds"])))+".");
  if(F.lateDinnerTonight&&!F.learnedVegWeekday&&!crosses("boiled egg",p))o.push("- Past 9:30 pm, boiled egg or egg whites go on at most ONE of the three plates, "+LEARNING_PARAMS.LATE_EGG_MAX_G+" g cooked at most (about 2 eggs). The other plates reach their protein with "+list(ok(["thicker moong or masoor dal","curd","fish"]))+".");
  if(L.hardBlockedMains.length)o.push("- None of the plates has: "+L.hardBlockedMains.join("; ")+"."+([a,b,d].some(function(x){return x&&L.hardBlockedMains.some(function(n){return listHas(mainOf(x),n);});})?" The dishes named above for each plate stay as written.":""));
  var rp=RESTPRO.filter(function(r){return L.hardBlockedMains.some(function(n){return r[1].test(n)||r[1].test(normalizeFoodSynonyms(n));});}).map(function(r){return r[0];});if(rp.length)o.push("- At rest in every form, so not as cubes, a small side or a topping on another plate either: "+rp.join(", ").toLowerCase()+".");
  if(L.hardBlockedMains.some(isRicePoha))o.push("- Every poha of rice flakes rests with it: vegetable, red rice, brown, lemon, onion, potato or peas poha, avalakki and chirer upma.");
  if(L.firstTwoBlocked.length)o.push("- Not on plate 1 or plate 2: "+L.firstTwoBlocked.join("; ")+".");
  var l1=L.laterMains;if(l1.length)o.push("- Not on plate 1: "+l1.join("; ")+".");
  if(F.lateDinnerTonight)o.push("- It is past 9:30 pm: no paneer, rajma, chole, lobia or other whole dried pulse, no soya chunks, soya wadi, soya granules or soya chaap, no chana dal, dalma, bajra khichdi, egg curry or sprouts raw or steamed, nothing fried, no cream or rich gravy, nothing over 20 minutes to cook. Soft dal, khichdi, rasam or light sambar, soft gourds and tender greens."+(p.health==="diabetes"?" Every plate keeps its grain.":" About 25 to 30 percent less grain by weight than usual, inside the target above.")+" Keep each late-night plate simple and light in volume: at most 3 to 4 items and at most ~500 g total solid/thick food weight.");
  if(F.fastWeekdayBreakfast)o.push("- Weekday morning: plates 1 and 2 take 15 minutes or less and need nothing soaked."+({s:" Idli or dosa batter kept ready in the fridge is fine.",w:" Idli batter kept ready in the fridge is fine."}[homeRegion(c,p)]||""));
  if(F.lateLunchLightSnack)o.push("- Lunch was late: plates 1 and 2 are a light bite such as buttermilk, whole fruit, cucumber and tomato, or a little roasted chana or makhana. No upma, poha, paratha, dosa, fried food, paneer or cheese on them.");
  if(F.learnedVegWeekday)o.push("- This home keeps today vegetarian: no egg, meat, chicken or fish on any plate. Protein comes from dal, sambar, "+(F.lateDinnerTonight?"":"sprouts ")+"or curd.");
  return o;}
/* whether a regional line may be named to the model as an example today */
function learnShows(L,t){var F=L.activeTimeFlags;return !(F.lateDinnerTonight&&lateHeavy(t))&&!(F.learnedVegWeekday&&animalOf(t)!=="none")&&!L.hardBlockedMains.some(function(n){return listHas(mainOf(t),n)||dishTier(n)===3&&parts1(t).some(function(x){return restsWith(x,n);});})&&!L.firstTwoBlocked.some(function(n){return listHas(mainOf(t),n);});}

/* ---------- the plates that come back (spec 6.1) ----------
   A plate with a dish that is held back goes. A plate that is only too slow, too heavy or too soon for the first places moves to the third. No plate is made up in place of one that went:
   the app has no grams or figures for the regional dishes, and a figure is never invented. When none is left the page says so and offers Try again, as it does for the food rules. */
function plateBreaks(m,L,off){var F=L.activeTimeFlags,mn=mainOfPlate(m),it=m.items.filter(function(i){return !isSeason(i.food);}).map(function(i){return i.food;});
  if(F.lateDinnerTonight&&(it.some(lateHeavy)||lateHeavy(m.title)))return true;if(F.learnedVegWeekday&&it.concat([m.title]).some(function(f){return animalOf(f)!=="none";}))return true;
  return L.hardBlockedMains.some(function(n){var t=dishTier(n);return t===1?learnKey(mn)===learnKey(n):t===3||isOff(n,off)?it.some(function(f){return restsWith(f,n);}):restsWith(mn,n);});}
/* the added proteins the cap is on: egg, soya chunks and tofu; at breakfast soya and tofu count as one. Not the plate's own dish, nor one its brief asked for */
function proteinOf(t,meal){var k=foodMarks(t),o=[];if(animalOf(t)==="egg")o.push("egg");if(meal==="breakfast"){if(/\b(?:soya|soy|tofu)\b/i.test(normalizeFoodSynonyms(t)))o.push("soya");}else ["soyachunks","soyatofu"].forEach(function(x){if(k.indexOf(x)>=0)o.push(x);});return o;}
function extraPro(m,brief,L){var asked=brief?proteinOf(brief,L.meal):[],o=[];m.items.forEach(function(i){if(i.food!==m.dish)proteinOf(i.food,L.meal).forEach(function(k){if(asked.indexOf(k)<0&&o.indexOf(k)<0)o.push(k);});});return o;}
/* a plain egg, in any word order and with any comma (Gemini, fourth check, 2 Jan 2027): an egg word and a plain way to cook it, or "white", and no word of a dish. "Anda boiled" and "Egg, boiled" are plain eggs. A name that only says egg counts too, as before */
var EGGWORD=/\b(?:eggs?|anda|ande|muttai|mutta|motte|guddu|dim)\b(?! sum)/i,EGGPLAIN=/\b(?:boiled|poached|steamed|whites?|safedi)\b|^(?:\w+ )?eggs?$/i,EGGDISH=/\b(?:curry|bhurji|roast|masala|fry|fried|gravy|kurma|korma|jhol|omelett?e?s?|sandwich|rice|salad|plant)\b/i;
function plainEgg(f){return animalOf(f)==="egg"&&EGGWORD.test(f)&&EGGPLAIN.test(f)&&!EGGDISH.test(f);}
/* after 9:30 pm a plain egg is 100 g at most. The grams over it come off, and the plate's figures go down by what the app's own food table (src/v6/foods.js, USDA) says those grams carry, by its rows for boiled egg, egg whites and poached egg. With no such figure
   (two egg items on one plate, a name that only says egg), or a plate that no longer adds up or falls under its usual size on tablets, the plate is not offered: no figure is made up */
function eggCut(m,p){var it=m.items.filter(function(i){return plainEgg(i.food);}),g=it.reduce(function(a,i){return a+i.grams;},0),over=g-LEARNING_PARAMS.LATE_EGG_MAX_G;if(over<=0)return true;
  var i=it[0],row=it.length===1?tableRow(/\b(?:whites?|safedi)\b/i.test(i.food)?"egg whites":/\bpoached\b/i.test(i.food)?"poached egg":/\b(?:boiled|steamed)\b/i.test(i.food)?"boiled egg":""):null;if(!row)return false;
  var n={};["kcal","protein","carbs","fats","fiber"].forEach(function(k,x){n[k]=Math.round(m[k]-row[x+2]*over/100);});if(!figsAgree(n)||!plateIn(n)||p&&p.medsUsual&&n.kcal<p.medsUsual)return false;
  i.grams-=over;for(var k in n)m[k]=n[k];m.swaps={protein:[],base:[]};m.alchemy={};m.tuned=false;return true;}   /* the swaps were weighed against the plate before the cut: the phone asks for them again */
/* of the plates that carry the same added protein the first stays and the others go; after 9:30 pm the same for a plain egg, asked for or not */
function oneProtein(l,L,p,ask){var seen={},egg=false;return l.filter(function(m){var late=L.activeTimeFlags.lateDinnerTonight&&m.items.some(function(i){return plainEgg(i.food);});if(late&&(egg||!eggCut(m,p)))return false;
  var x=extraPro(m,ask(m),L);if(x.some(function(k){return seen[k];}))return false;x.forEach(function(k){seen[k]=1;});if(late)egg=true;return true;});}
/* a dry powder or flour is no food on a plate (Gemini, fourth and fifth checks, 2 Jan 2027): more than 15 g of an item whose name ends in powder, flour, atta or podi ("Ragi malt powder"), or that is besan or sattu and nothing else, or that has powder or
   flour earlier in its name and no word for what was made of it. What comes after "with" or "made of" is not the food itself: "Plain curd with cumin powder" is curd, and "Sattu with water" is a drink; nor is what follows a dish: "Idli and podi", "Roti of jowar flour" (but "Rice and dal flour" is flour) */
var DRYEND=/\b(?:powder|flour|atta|podi)s?$/i,DRYBARE=/^(?:(?:dry|plain|roasted|bhuna|chana|gram|fresh|fine) )*(?:besan|sattu|chhatu)$/i,DRYWORD=/\b(?:powder|flour)s?\b/i,DRYMIXED=/\bwith\s.*\b(?:water|buttermilk|chaas|milk|curd|dahi|lemon|nimbu|lime)\b/i,DRYMADE=/\b(?:drink|sharbat|porridge|kanji|ambali|malt|soup|chill?as?|cheelas?|pudlas?|rottis?|rotis?|rotlis?|ruti|chapatis?|phulkas?|bhakris?|parathas?|theplas?|thalipeeth|dosas?|idlis?|uttapams?|crepes?|ghavan|pitha|mudde|balls?|dhokla|muthia|kadhi|pithla|upma|bread|noodles|idiyappam|puttu|appams?|adais?|sevai|kozhukattai|halwa|sheera|ladd?oos?|pancakes?|dumplings?|gatte|curry|sabzi|strips?|puris?|pooris?|luchis?|naans?|kulchas?|bhaturas?|tortillas?|wraps?|pakor[ai]s?|pakodas?|bhaji(?:y?a)?s?|bajjis?|vadas?|bondas?|appe|paniyarams?|amboli|tikkis?|cutlets?|ghol|buttermilk|lassi|litti|khichdi|khichuri|omelett?e?s?|cakes?|laddus?)\b/i;
function dryPowder(food,grams){var f=String(food||"").trim(),x=f.replace(/\s+(?:(?:topped |dusted |sprinkled )?with|made (?:of|from))\s.*$/i,""),d=/^(.+?)\s+(?:and|of|from|in|using|tossed|mixed)\s/i.exec(x);if(d&&(DRYMADE.test(d[1])||/\brice$/i.test(d[1]))&&!DRYEND.test(d[1])&&!/^.+?\s+and\s.*\b(?:flour|powder|atta)s?$/i.test(x))return false;return grams>LEARNING_PARAMS.DRY_POWDER_MAX_G&&!DRYMIXED.test(f)&&(DRYEND.test(x)||DRYBARE.test(x)||DRYWORD.test(x)&&!DRYMADE.test(x));}
/* a plate with one is not shown while another is left, nor at dinner one with a sattu drink nobody asked for: asked: in the person's own words (sattuAsked in engine.js), L the day's plates, and a plate whose own dish has sattu keeps it.
   check: the rest of the day's checks, run on the plates without one first */
function withoutDry(out,check,meal,asked,L){var own=L&&meal==="dinner"?shareBriefs(out.meals,L):[],dry=function(m,k){return m.items.some(function(i){return dryPowder(i.food,i.grams)||meal==="dinner"&&!asked&&!SATTU.test(own[k]||"")&&sattuDrink(i.food);});},all=out.meals,l=all.filter(function(m,k){return !dry(m,k);}),on=function(ms){return check(Object.assign({},out,{meals:ms}));};if(l.length===all.length)return check(out);
  var r=l.length?on(l):null;if(r&&r.meals.length)return r;r=on(all);if(r.meals.length>1)r.meals=r.meals.slice(0,1);return r;}
/* one food offered on the plate in place of another, or added by a one-tap change: held to the same three rules as the planned plates, the late dinner, the vegetarian day and
   the dishes at rest (owner, 31 Dec, "Yes, same rules (Recommended)"). at: the item it takes the place of, -1 when it is added. Only the food offered is judged, not the plate under it.
   A swap whose own dish is on the day's list is not offered, whatever it takes the place of and whatever name it goes by; the next one is (Gemini, third check). grams: its weight, for a boiled egg after 9:30 pm and for a dry powder at any hour. At dinner no sattu drink comes onto a plate without sattu, and a vegetable is not traded for a spoon of cooked grain or dal (fifth check) */
var DRYGRAIN=/\b(?:puffed|murmura|muri|kurmura|popped|flakes|chivda|khakhras?|roasted|toasted|crisps?|toast|chutney)\b/i,PULSEDISH=/\b(?:dal|daal|varan|sambar|khichdi|khichuri|sundal|usal)\b/i;
function spoonful(m,at,food,grams){var g=function(f){return isGrain(f)||PULSEDISH.test(f);};return at>=0&&!!m.items[at]&&grams<LEARNING_PARAMS.SWAP_MIN_GRAIN_G&&g(food)&&!DRYGRAIN.test(food)&&!g(m.items[at].food);}
function swapBreaks(m,at,food,L,off,grams,meal){if(!food)return false;if(dryPowder(food,grams)||spoonful(m,at,food,grams)||(meal||L&&L.meal)==="dinner"&&sattuDrink(food)&&!m.items.some(function(i){return SATTU.test(i.food);}))return true;if(!L)return false;var F=L.activeTimeFlags;if(F.lateDinnerTonight&&plainEgg(food)&&grams>LEARNING_PARAMS.LATE_EGG_MAX_G||F.lateDinnerTonight&&lateHeavy(food)||F.learnedVegWeekday&&animalOf(food)!=="none")return true;
  if(at>=0)return L.hardBlockedMains.some(function(n){return listHas(food,n);});
  var main=mainOfPlate({title:"",items:m.items.concat([{food:food,group:"other"}])})===food;
  return L.hardBlockedMains.some(function(n){var t=dishTier(n);return t===1?main&&learnKey(food)===learnKey(n):t===3||isOff(n,off||[])?restsWith(food,n):main&&restsWith(food,n);});}
function namedByDish(out,L){var own=shareBriefs(out.meals,L),used={};[true,false].forEach(function(has){out.meals.forEach(function(m,i){if(!!own[i]===has)nameByDish(m,L,own[i],used);});});return out;}
function learnGuard(out,L,off,p){if(!L||out.status!=="ok"||!out.meals.length)return out;var F=L.activeTimeFlags,b2=L.recheck?L.plateBriefs.plate2Anchor:"",all=out.meals,own=shareBriefs(all,L),ask=function(m){return own[all.indexOf(m)];},l=oneProtein(all.filter(function(m){return !plateBreaks(m,L,off||[]);}),L,p,ask);
  if(!l.length){out.meals=[];out.status="empty";out.held=true;return out;}   /* held: dropped for today's gaps and time rules, so the page does not blame the food rules */
  var has=function(m,n){return m.items.some(function(i){return isDish(i.food,n);});},second=b2?l.filter(function(m){return has(m,b2);}).slice(0,1):[],rest=l.filter(function(m){return second.indexOf(m)<0;});
  if(b2)rest=rest.filter(function(m){return !has(m,b2);});
  var third=function(m){var f=m.items.map(function(i){return i.food;});return L.firstTwoBlocked.some(function(n){return listHas(mainOfPlate(m),n);})||L.meal==="breakfast"&&extraPro(m,ask(m),L).indexOf("soya")>=0||F.fastWeekdayBreakfast&&m.minutes>LEARNING_PARAMS.WEEKDAY_FAST_BF_MAX_PREP_MIN||F.lateLunchLightSnack&&f.some(function(x){return HEAVYSNACK.test(x);})||F.lateDinnerTonight&&m.minutes>20;},
    notFirst=function(m){return L.laterMains.some(function(n){return has(m,n);});};
  var ok=rest.filter(function(m){return !third(m);}),slow=rest.filter(third),a=ok.filter(function(m){return !notFirst(m);}),bb=ok.filter(notFirst),seq=a.concat(bb);
  if(second.length)seq=seq.length?[seq[0]].concat(second,seq.slice(1)):slow.length?[slow.shift()].concat(second):second;
  if(!seq.length)seq=slow.splice(0,1);   /* every plate is slow: the first is still an answer to "what do I eat" */
  while(seq.length<2&&slow.length>1)slow.shift();
  out.meals=seq.length>=2?seq.concat(slow).slice(0,3):seq.concat(slow);return out;}

/* ---------- the one reason sentence (spec 6.2, layout 6A-1): fixed words, at most one, none on an ordinary meal. The plate carries a short code; the words are written here ---------- */
var DAYNAMES=["Sundays","Mondays","Tuesdays","Wednesdays","Thursdays","Fridays","Saturdays"];
function reasonWords(code){var m=/^([a-z_]+)(?::([a-z0-9]+))?$/.exec(typeof code==="string"?code:""),a=m&&m[2];if(!m)return "";
  switch(m[1]){
    case "smaller":return a==="breakfast"||a==="lunch"?"Smaller portion after a heavier "+a+".":"";
    case "fuller":return a==="breakfast"||a==="lunch"?"A fuller plate after a lighter "+a+".":"";
    case "late":return "Past 9:30 pm \u2014 softer dal and vegetables tonight.";
    case "late_trim":return "Past 9:30 pm \u2014 softer food and a lighter portion tonight.";
    case "late_grain":return "Easy-settling home dishes tonight, with your usual grain.";
    case "snack_late":return "Lunch ran past 2:45 pm \u2014 a smaller snack before dinner.";
    case "snack_easy":return "Easy-settling snack before dinner.";
    case "quick":return "Quick weekday breakfast \u2014 under 15 minutes.";
    case "veg":return DAYNAMES[a]?"Kept vegetarian, like your usual "+DAYNAMES[a]+".":"";
    case "habit":return a==="breakfast"||a==="lunch"||a==="dinner"?"Built around the dishes you usually have at "+a+".":"";}
  return "";}
/* the earlier meal of today that moved this one, or "": only when that meal was itself off its usual size, so the sentence is true */
function movedBy(file,pl,dir,par){par=par||PARAM;var b=null;["breakfast","lunch"].forEach(function(s){var m=file.today.meals.filter(function(x){return x.meal===s;})[0];if(!m)return;var u=pl.day.kcal*par.split[s],off=((m.kind==="skipped"?0:m.kcal)-u)*dir;if(off>u*.15&&(!b||off>b.off))b={s:s,off:off};});return b?b.s:"";}
/* a sentence is said only while it is true of the plate on screen: its dishes, its minutes, its own calories and the size this meal now has */
function reasonFits(code,m,pl){var k=String(code||"").split(":")[0],T=pl&&pl.target,U=pl&&pl.usual,it=m.items||[],txt=it.map(function(i){return i.food;}).join(", ");
  if(k==="smaller")return !!T&&T.kcal<=U.kcal*.85&&m.kcal<U.kcal;if(k==="fuller")return !!T&&T.kcal>=U.kcal*1.15&&m.kcal>U.kcal;if(k==="snack_late")return !!T&&T.kcal<U.kcal&&m.kcal<U.kcal;
  if(k==="quick")return m.minutes>0&&m.minutes<LEARNING_PARAMS.WEEKDAY_FAST_BF_MAX_PREP_MIN;   /* the words say "under 15" */
  if(k==="late")return /\b(?:dal|khichdi|khichuri|sambar|thovve|amti|dalma)\b/i.test(txt)&&it.some(function(i){return i.group==="greens"&&!/\bsalad\b/i.test(i.food);});
  if(k==="late_trim")return GENTLE.test(txt);if(k==="veg")return !it.some(function(i){return animalOf(i.food)!=="none";});return true;}
function selectReason(m,L,file,pl,p,meal,par){
  var fit=function(c){return reasonFits(c,m,pl)?c:"";};
  var T=pl&&pl.target,care=p.health==="diabetes"||!!p.medsUsual,F=L?L.activeTimeFlags:{};
  if(T&&pl.usual.kcal&&!care){var d=(T.kcal-pl.usual.kcal)/pl.usual.kcal,s=d<=-.15?movedBy(file,pl,1,par):d>=.15?movedBy(file,pl,-1,par):"";if(s&&fit((d<0?"smaller:":"fuller:")+s))return (d<0?"smaller:":"fuller:")+s;}
  if(!L)return "";
  if(F.lateDinnerTonight){if(care)return m.grain&&m.grain.food?"late_grain":"";var tr=learnParams(par).LATE_DINNER_KCAL_TRIM_PCT;if(fit(tr>0?"late_trim":"late"))return tr>0?"late_trim":"late";}
  if(F.lateLunchLightSnack&&!m.items.some(function(i){return HEAVYSNACK.test(i.food);}))return !care&&L.lunchPast&&fit("snack_late")?"snack_late":"snack_easy";
  if(F.learnedVegWeekday&&fit("veg"))return "veg:"+L.weekday;
  if(F.fastWeekdayBreakfast&&L.heldBack&&fit("quick"))return "quick";
  var k=L.slotCarrier,a=L.plateBriefs.plate1Anchor;if(meal!=="snack"&&L.learned&&L.often&&a&&k.primary&&k.confidenceDays>=3&&isDish(mainOfPlate(m),a)&&m.items.some(function(i){return carrierOf(i.food)===k.primary;}))return "habit:"+meal;
  return "";}
