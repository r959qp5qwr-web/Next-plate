/* ===== Next Plate v5 core. Runs in the page and, unchanged, on the server (np-core).
   Spec: docs/SPEC-v5.md. Foundation: docs/foundation/ ([P] Pocket Dietitian, [S] Summit Edition). ===== */

/* ---------- option lists (validated on both sides) ---------- */
var OPT={
  diet:[["veg","Vegetarian"],["egg","Veg and egg"],["nonveg","Non-veg"],["jain","Jain"],["vegan","Vegan"]],
  health:[["none","None of these"],["diabetes","Diabetes"],["bp","High BP"],["kidney","Kidney condition"],["preg","Pregnant or breastfeeding"]],
  region:[["n","North"],["s","South"],["w","West"],["e","East"]],
  leave:[["dairy","Dairy"],["nut","Nuts"],["wheat","Wheat"],["soya","Soya"]],
  sex:[["f","Female"],["m","Male"]],
  act:[["low","Mostly sitting"],["light","Light activity"],["mod","Exercise 3 to 5 days"],["high","Hard training most days"]],
  /* the kind of day (owner, 14 Nov, option survey: three day types for these clients; Strength day and Trek day dropped) */
  mode:[["active","Active day"],["desk","Desk day"],["rest","Rest day"]],
  /* [P] MOOD_FILTERS */
  mood:[["best","No preference"],["quick","Quick, 15\u00A0min"],["protein","High protein"],["comfort","Comforting"],["light","Light"]],
  /* today's region (owner, 14 Nov, option survey: "Today's region", after the owner asked for a relook for mostly Indian clients);
     "home" follows the region in My food. Mediterranean and High-protein express are dropped */
  cuisine:[["home","My home food"],["north","North Indian"],["south","South Indian"],["west","West: Gujarati / Maharashtrian"],["east","East: Bengali / Odia"]],
  prep:[["home","Cooking at home"],["out","Ordering out"]],
  oil:[["min","Less oil"],["std","Usual oil"]],
  meal:[["breakfast","Breakfast"],["lunch","Lunch"],["snack","Snack"],["dinner","Dinner"]]
};
function lab(k,v){var l=OPT[k]||[];for(var i=0;i<l.length;i++)if(l[i][0]===v)return l[i][1];return "";}
/* values kept on phones and sent by older pages before the owner's 14 Nov decisions, read as today's options */
var OPTWAS={mode:{strength:"active",trek:"active",focus:"desk"},cuisine:{indian:"home",med:"home",express:"home"}};
function optNow(k,v){var m=OPTWAS[k];return m&&typeof v==="string"&&m.hasOwnProperty(v)?m[v]:v;}
/* what a food choice asks the model for: that region's everyday home dishes; "home" is the region in My food */
var REGIONFOOD={n:"north",s:"south",w:"west",e:"east"},CUISINEFOOD={north:"North Indian",south:"South Indian",west:"Gujarati or Maharashtrian",east:"Bengali or Odia"};
function cuisineText(c,p){var k=c==="home"?REGIONFOOD[p&&p.region]:c;return "everyday "+(CUISINEFOOD[k]||"Indian")+" home dishes";}

/* [S] defaultPortions per day type; the plate builder starts here. An active day keeps the old trek share, a desk day the old desk
   share, a rest day the old wind-down share */
var MODEPLATE={active:{protein:32,greens:23,carbs:35,fats:10},desk:{protein:36,greens:40,carbs:12,fats:12},rest:{protein:34,greens:42,carbs:14,fats:10}};
/* what each day type asks of the plate, rewritten from [S] clinicalFocus in plain words */
var MODEFOCUS={
  active:"an active day, with a long walk or housework: steady carbohydrate for energy and enough protein",
  desk:"a desk day: keep the after-meal rise gentle, vegetables and protein first, a modest portion of slow carbohydrate",
  rest:"a rest day: light and easy to digest, vegetables and protein, little heavy or fried food"
};
/* [P] builder presets; the post-training one went with Strength day (owner, 14 Nov, option survey) */
var PRESETS={balanced:{protein:35,greens:35,carbs:20,fats:10},steady:{protein:35,greens:45,carbs:10,fats:10}};
/* Builder shares (Codex re-audit B2): one bounds table for the app's steppers and for the request check, so a share the app can make is
   always accepted unchanged. These are the bounds the request check already used. */
var RATIOB={protein:[5,70],greens:[5,70],carbs:[5,70],fats:[5,40]},RATIOK=["protein","greens","carbs","fats"];
/* a ratio as sent, or null: every share a whole number within its bounds, summing to 100 (2 either way); never clamped into range */
function ratioOK(r){if(!r||typeof r!=="object")return null;var q={},ok=RATIOK.every(function(k){var v=r[k];if(typeof v!=="number"||!isFinite(v)||Math.round(v)!==v||v<RATIOB[k][0]||v>RATIOB[k][1])return false;q[k]=v;return true;});
  return ok&&Math.abs(q.protein+q.greens+q.carbs+q.fats-100)<=2?q:null;}

/* ---------- targets ----------
   kcal: Mifflin-St Jeor BMR x the standard activity factor. Protein: kg x PROTEIN_G_PER_KG (default 0.83, ICMR-NIN 2020 adult RDA; the owner may change it).
   The meal split is a placeholder the owner may change. */
var ACTF={low:1.2,light:1.375,mod:1.55,high:1.725};
var PROTEIN_G_PER_KG=0.83;
var SPLIT={breakfast:.25,lunch:.35,snack:.10,dinner:.30};
function dayTargets(p){
  if(!p||!(p.kg>0)||!(p.cm>0)||!(p.age>0)||!ACTF[p.act])return null;
  var bmr=10*p.kg+6.25*p.cm-5*p.age+(p.sex==="m"?5:-161);
  return {kcal:Math.round(bmr*ACTF[p.act]/10)*10,protein:Math.round(p.kg*PROTEIN_G_PER_KG)};
}
/* [S] appetite scaling: target x (0.85 + 0.03 x appetite), appetite 1..10 */
function mealTargets(day,meal,appetite){
  if(!day)return null;var a=Math.max(1,Math.min(10,Math.round(appetite||5)));
  return {kcal:Math.round(day.kcal*SPLIT[meal]*(0.85+0.03*a)/10)*10,protein:Math.round(day.protein*SPLIT[meal])};
}

/* ---------- the after-meal curve: a model of direction, shown as a band, never a blood-sugar number ----------
   Carbs push it up; fibre and protein slow it; vegetables first, a short walk and a lemon or vinegar starter lower it ([S] twin toggles).
   The size of each effect is illustrative; the direction follows published studies of meal order and light walking after meals.
   Fat is not counted (release audit, F41; owner, 25 Dec): a fried plate read gentler than the same plate with less oil. */
function riseOf(n,hab){
  var avail=Math.max(0,n.carbs-n.fiber);
  var raw=avail*1.35/(1+n.protein*.02+n.fiber*.035);
  var act=raw*(hab&&hab.veg?.75:1)*(hab&&hab.walk?.82:1)*(hab&&hab.lemon?.93:1);
  function band(x){return x<30?"Gentle":x<50?"Moderate":"Sharp";}
  return {raw:Math.min(100,Math.round(raw)),idx:Math.min(100,Math.round(act)),band:band(act),band0:band(raw),tp:Math.round(42+Math.min(26,n.fiber*.5))};
}

/* ---------- fit: how close a meal is to this meal's target. Computed here, never generated ---------- */
function fitOf(n,t){
  if(!t)return null;
  var k=Math.abs(n.kcal-t.kcal)/t.kcal,p=n.protein>=t.protein?0:(t.protein-n.protein)/t.protein;
  return Math.max(0,Math.min(100,Math.round(100-k*60-p*60)));
}

/* ---------- word lists: these filter, they never bend ---------- */
var MEATW=["murgir","mamsa","chicken","mutton","meat","keema","bacon","ham","sausage","pepperoni","lamb","pork","beef","salami","turkey","goat","kheema","murgh","murg","kozhi","gosht","boti","nihari","paya","kaleji","mangsho","duck","haleem","galouti"];
var FISHW=["fish","prawn","prawns","shrimp","tuna","salmon","rawas","surmai","pomfret","rohu","katla","bangda","sardine","mackerel","seafood","crab","anchovy","squid","macher","maach","machh","meen","bombil","chingri","chingdi","ilish","hilsa","kekda","mussel","clam","oyster","lobster","octopus","machli","machhli","macchi","machher","jhinga","jheenga","kolambi","chemmeen","nethili","bhetki","kingfish","catfish","shellfish","karimeen","rui"];
var NONVEG=MEATW.concat(FISHW);   /* regional names (safety invariants S2, 15 Nov) */
var EGGW=["egg","eggs","omelette","omelet","anda","ande","muttai","akuri","mayonnaise","mayo","mutta","dimer","dim siddho","dim bhurji","dim curry","dim jhol","dim bhaja","motte","guddu","omlet","anday",
  "dim sheddo","dim sheddho","dim shorshe","dim poshto","dim dalna",
  "andey","andon","yolk"];   /* (fix-r14; safety audit of 7eaadcf, backlog head) egg forms the S8 piece list (CNTPIECE) knows: "Do andey", "Two yolks" */   /* the Bengali egg dishes the safety audit of 9dd1b13 found in the recorded replies (D1, fix-r13); "dim" alone, "dim sum" and "dimly" are not egg */
var DAIRYW=["milk","curd","dahi","paneer","ghee","butter","cheese","chaas","lassi","raita","cream","khoya","yogurt","yoghurt","kheer","buttermilk","kadhi","chhena","labneh","feta","halloumi","tzatziki","whey","malai","kefir","skyr","cottage cheese","thayir","thair","tayir","mosaru","taak","chaach","chhaas","majjige","makhan","makkhan","khoa","mawa","doodh","doi","shrikhand","rabri","basundi","kulfi","rasmalai","payasam","makhani","dal makhani","rasgulla","gulab jamun","kalakand","ghi","panir","chhach","mishti doi","milkshake","custard","ras malai","rabdi","phirni","peda","sandesh","mor","moru","morkuzhambu","morkulambu","mattha","chhachh"];   /* mor and moru (buttermilk in Tamil and Malayalam, and the buttermilk curries named with them), mattha and chhachh (buttermilk, Hindi and Punjabi); "mor" is read as a whole word only, never inside "more", "moringa" or "morning" (fix-r21 round 12; safety audit of 66704b7, k1) */
var ONIONW=["onion","onions","garlic","shallot","leek","spring onion","kanda","pyaz","pyaaz","lasun","lehsun","lahsun","ulli","scallion","scallions",
  "pyaza","lasooni","piyaji"];   /* onion forms of listed words (safety audit of b4633dd, backlog head): "Bhindi do pyaza", "Lasooni palak", "Piyaji" */
var ROOTW=["potato","potatoes","aloo","carrot","carrots","gajar","radish","mooli","beetroot","beet","ginger","yam","sweet potato","arbi","jimikand","adrak","batata","suran","shakarkandi","shakarkand","alu","inji","colocasia","turnip","turnips","kappa","shalgam","chukandar","taro","tapioca","cassava","kochu","lotus stem","kamal kakdi","mullangi","urulai"];
var JAINW=ONIONW.concat(ROOTW);
var LEAVEW={dairy:DAIRYW,nut:["nut","nuts","peanut","peanuts","almond","almonds","walnut","walnuts","cashew","cashews","pistachio","pistachios","hazelnut","pecan","groundnut","mungfali","moongphali","kaju","badam","pista","akhrot","shengdana","shingdana","chironji","badaam","moongfali","cashewnut","cashewnuts","kajoo","singdana","palli","chikki","kadalai mittai"],   /* chikki: peanut brittle by default (safety audit of b4633dd, backlog head) */
  wheat:["wheat","godi","godhi","porota","khara bath","atta","roti","phulka","chapati","naan","paratha","dalia","broken wheat","bread","toast","khakhra","khakra","khakhara","semolina","suji","rava","maida","pasta","noodles","noodle","farro","freekeh","couscous","bulgur","seitan","sourdough","pita","tortilla","soba","fulka","chapathi","chappati","rotli","parotta","porotta","kulcha","puri","poori","luchi","bhatura","thepla","poli","puran poli","baati","litti","lapsi","upma","sooji","sheera","sevai","seviyan","vermicelli","pav","pao","bun","rusk","mathri","samosa","kachori","biscuit","momos","momo","pizza","spaghetti","chowmein","dhokli","kesari","parantha","rawa","daliya","chapatti","bhature","kulche","phulke","maggi","burger","gehun","gehu","gehoon",
    /* Hindi plurals the S8 count list knows (safety audit of b4633dd, backlog head): "Do parathe", "Samose", "Dal bati" */
    "parathe","paranthe","rotiyaan","chapatiyan","puriyan","samose","theple","rotiyon","puriyon","bati","luchchi",
    /* a wrap is a wheat flatbread by default (safety audit of 9dd1b13, backlog head: "Paneer Tikka Wrap", "Soya Bhurji Wrap"); no recorded name
       holds a lettuce wrap, so "Lettuce wrap" reads as wheat too (fail closed, fix-r13) */
    "wrap",
    /* (fix-r14; safety audit of 7eaadcf, backlog head) wheat words the grain lists (GRAINMATW, GRAINT) know, and the Hindi plurals the S8 piece
       list (CNTPIECE) knows; one plural of roti is held out by the lexicon and stays out */
    "wholewheat","wholemeal","durum","spelt","multigrain","rotiya","chapatiya","chapatiyaan","chapatiyon","puriya","puriyaan","parathon","samoson",
    "bhaturon","kulchon","kachoriyan","kachoriyaan","kachoriyon","golgappe","golgappa","rotliyan","rotliyaan",
    /* (fix-r15; safety audit of c666d34, m7) every wheat dish and spelling the grain-dish list (GRAINT) knows; a check holds the two lists
       together (test/safety/check.js, "m7"). Wheat by default, fail closed: a roll, a sub, a crust, muthia, thalipeeth and uppittu (rava).
       Held out of this list, each with its cost in the recorded replies: flatbread (203 plates shown to a wheat-free client, most of them
       sorghum, jowar or bajra flatbreads), pancake (44: moong and besan pancakes), cracker (2: jowar and bajra roti crackers), cake (4: pulse
       and rice cakes; a sweet cake is read as sweet), and "chow" or "mein" alone (chow-chow is a vegetable, "mein" is Hindi for "in") */
    "chappathi","chapathy","ruti","parotha","bhatoora","kochuri","chow mein","sandwich","sandwiches","roll","rolls","frankie","dabeli","thukpa",
    "khubz","kuboos","kubboos","penne","macaroni","orzo","ravioli","lasagne","lasagna","gnocchi","sub","subs","semiya","toasts","burgers","crust",
    "muthia","muthiya","thalipeeth","uppittu"],
  soya:["soya","soy","tofu","edamame","tempeh","miso","soybean","soy sauce","nutrela","soya chunks","meal maker","soyabean","soyabeans","chaap","bean curd","soymilk","soy milk"]};
var SWEETS=["juice","mithai","gulab jamun","jalebi","halwa","kheer","sugar","cola","soft drink","laddu","ladoo","laddoo","barfi","ice cream","dessert","rasgulla","rosogolla","rasmalai","sandesh","payasam","shrikhand","peda","chikki","sheera","kesari","modak","malpua","basundi","rabri","syrup","sweetened","honey","jaggery","gur","tiramisu","cake","pastry","chocolate","date syrup","kulfi","falooda","phirni","mysore pak","kaju katli","custard","brownie","imarti","ghevar","halva","kalakand","burfi","jilebi","rasagola","roshogolla","ras malai","soan papdi","balushahi","gulabjamun","pedha","pudding","mishti doi","peda","rabdi",
  "sweet lassi","mango lassi","mango shake",   /* sweet drinks (safety audit of b4633dd, backlog head) */
  /* sweet drinks and sweets with the tag left off (safety audit of 9dd1b13, backlog; fix-r13): a milkshake, a fruit shake or smoothie, thandai,
     rose or badam milk, sweet pongal, shakkarpara, puran poli. "Shake" alone is not listed: the recorded notes use the verb ("Shake sattu in
     cool water") */
  "milkshake","banana shake","date shake","dates shake","strawberry shake","chikoo shake","chiku shake","fruit shake","thick shake","thickshake",
  "smoothie","thandai","rose milk","badam milk","sweet pongal","shakkarpara","puran poli"];
var SALTY=["pickle","achar","achaar","papad","papadum","papadam","appalam","namkeen","chips","chip","soy sauce","bhujia","farsan","pickled","avakaya","oorugai","thokku","sev","mixture","chakli","murukku","chivda","pappadam","pappad","papads","wafers","wafer","kurkure","khakhra","khakhras","khakra","khakras","khakhara","khakharas"];   /* khakhra is a salty side for high BP, like papad (owner, 22 Nov, "Salty side (Recommended)"); it still counts as wheat (LEAVEW.wheat) */
/* Dish names that say the food only to someone who knows the dish (release audit, 25 Dec, F04 part 1 and F17; owner, 25 Dec, "build Wave 1"): with the tag left off by mistake, "Seekh kebab", "Rogan josh",
   "French toast", "Pav bhaji", "Sabudana khichdi" or "Chilli paneer" passed, and so did most regional names of the 400 test dishes (Kannada, Tamil, Telugu, Malayalam, Marathi, Gujarati, Bengali, Odia, Assamese, Konkani,
   Kashmiri). Each word counts as its food whatever the tag says: a wrong hit costs one plate of three, a miss puts the food in front of someone who avoids it. Checked against the 3,615 recorded plates: a name that honest plates
   use for something else is a phrase here ("kachumber salad", as "Cucumber and tomato kachumber" is often made without onion). The dish names a word list cannot know are Wave 2 (the ingredients list). */
var MOREW={
  meat:["kori","pandi curry","kaima","koli","kari dosai","erachi","tharavu","pothu","kodi","kheema vada","mamsam","kukuda","mansa tarkari","mansa jhola","mansa kasa","hahor","kukurar","gahori","kombdi","bheja","kukkad","tangdi","maas","raan","khargosh","maaz","kokur","syun","bakre","bakra","kaadai varuval","kaadai fry","kaadai roast","eeral","aattukari","kola urundai","tambda rassa","pandhra rassa","shami kabab","shami kebab","kakori","seekh","sheekh","rogan josh","roghan josh","gushtaba","goshtaba","rista","dhaniwal korma","mangshor","chiken","chikan curry","murga","murgi","liver","quail","quails","rabbit","venison","chorizo","prosciutto","meatball"],
  fish:["anjal","kane rava fry","kane fry","marwai","yetti ajadina","yetti sukka","boothai","sura puttu","karuvadu","nandu","eral","vanjaram","kanava","kallumakkaya","kakka thoran","kakka roast","ayala","mathi varuthathu","mathi curry","mathi fry","njandu","koonthal","neymeen","netholi","royyala","royyalu","chepala","chepa","peethala","bommidala","pabda","chital muitha","chital maach","tangra","parshe","shutki","kankra","golda","mourola","rui kalia","rui maach","kochi pathar","chingudi","kankada","sukhua","machha","masor","maasor","tisrya","khekda","mandeli","jawla","sode bhaat","gaad nadur","machchhi","machhi","ladyfish","lady fish","shark","scallop","calamari","bhapa ilish","eel"],
  egg:["baida","koni bhaji","koni pitika","dim paturi","dim bhapa","par eedu","eedu","thool zamboor","bullseye","frittata","kodiguddu","kodi guddu","deemer","mottai","aamlet","omlette","andaa","kalakki","moghlai porota","moghlai paratha","mughlai paratha","mughlai porota","mughlai parotta","nargisi","shakshuka","french toast","aioli","quiche","meringue"],
  onion_garlic:["vengaya","vengayam","poondu","eerulli","bellulli","ullipaya","ullikaram","vellulli","veluthulli","savala","dungri","lasan","lasaniya","peyaj","rosun","rasuna","piaja","nohoru","kandapohe","kanda pohe","pyaj","pyaaj","piyaz"],
  root_veg:["bateta","alur","alugadde","bangaladumpa","dum olav","senai","kizhangu","chena mezhukkupuratti","kachil","koorka","kanda gadda","dumpa","seppankizhangu","cheppankizhangu","urulaikizhangu","gadde","suvarnagadde","mukhi kochu","ol bhate","ol bhaja","saru besara","ratalu","kand puri","mulo","mula paratha","nadru","nadur","bhein","gogji","muji","maravalli","karrapendalam","allam","shunti","kachi haldi","turmeric root","fresh turmeric","raw turmeric","aalu","muli","gaajar","gajor","bit palang","chukander","shaljam","undhiyu","pav bhaji","vada pav","masala dosa","misal","samosa","french fries","french fry","kachumber salad"],
  dairy:["perugu","perugannam","majjiga","neyyi","nei sadam","nei roast","nei dosai","vennai","paal","tuppa","tuppada","benne","haalu","paalada","toop","tup","loni dosa","matho","dudhpak","dudh","raabdi","chhanar","chanar","ghol","gawa","sorer","dohi","khira gaintha","gakhir","chhurpi","tsaman","tschaman","mozzarella","cheddar","parmesan","ricotta","mascarpone","thayirsadam","mosaranna","dahivada","kadi khichdi","kadi chawal","kadi pakora","karhi","panneer","paner","dahibara","chenna poda","daahi","ghy","pulissery","kaalan","avial","aviyal","vellarikka pachadi","kharvas","piyush","amrakhand","gatte ki sabzi","ghevar","yakhni","shahi","navratan","panchamrit","alfredo","masala chai","filter coffee","latte","cappuccino"],
  wheat:["godhumai","gothambu","godhuma","godhi","shavige","shevaya","shingara","fada","khari biscuit","sanza","bedmi","khameeri","girda","tsochvoru","bakarkhani","lavasa","hakka","ramen","focaccia","baguette","croissant","crouton","burrito","quesadilla","fusilli","udon","poratta","rave idli","rave dosa","ravva","semia","kochori","baatiyan","bhelpuri","panipuri","dhaliya","phulkaa","prantha","seviyaan","macroni","bobbatlu","holige","obbattu","goli baje","mysore bonda","chiroti","radhaballavi","nimki","khaja","malpua","thekua","makuni","bhakri with ghee","ghughra","karanji","shankarpali","shira","bafla","churma","tikkad","papdi","gujiya","nankhatai","sheermal","haleem","katlama","tempura",
    /* soya chaap is bound with maida (Gemini, fifth check, 2 Jan 2027). "chaap" alone is read as soya chaap, as it is in the soya list */
    "chaap","soya chap","soy chap","soya chaanp","soy chaanp","malai chap","tandoori chap"],
  nuts:["shenga","kadalekai","kadlekai","nilakadalai","nilakkadala","verkadalai","vaerkadalai","mundhiri","mundiri","kappalandi","andiparippu","verusenaga","jeedipappu","jeedi pappu","godambi","danyachi amti","danyache","danyacha","bibbyachi","masala sing","khari sing","sing bhujia","doon chetin","chilgoza","marzipan","macadamia","pallilu","sengdana","mungphali","moongphalli","mumfali","chinabadam","akrot","pishta","charoli","badaami","badami","kajukatli","khamang kakdi","gujarati dal","salan","bagara baingan","gutti vankaya","ennegai","sabudana khichdi","satay","pesto","mixture","praline","brazil nut"],
  soya:["bhatt ki","bhatmas","kinema","akhuni","axone","tungrymbai","hawaijar","nutri keema","nutri kulcha","nutri","tamari","okara","natto","sojabin","sayabean","soyabari","mealmaker","meelmaker","nutrila","malai chap","tandoori chap","chaap masala","toffu","tofoo","edamme","teriyaki","chilli paneer","chili paneer","chilly paneer","manchurian","schezwan","szechuan","szechwan","sichuan"],
  /* salty food for high BP (F17): what is salted, canned or a packet mix, the salts themselves, and the regional crisps and pickles */
  salty_side:["salted","processed cheese","cheese slice","cheese slices","cheese spread","feta","instant noodles","cup noodles","maggi","ajinomoto","msg","canned","tinned","packet soup","soup powder","stock cube","bouillon","ketchup","chilli sauce","chili sauce","schezwan sauce","schezwan chutney","oyster sauce","fish sauce","table salt","rock salt","sea salt","black salt","sendha namak","kala namak","chaat masala","dried fish","fafda","gathiya","ganthiya","thattai","ribbon pakoda","mathri","khichiya","vadiyalu","sandige","vathal","vadam","vadagam","mor milagai","uppinakayi","kasundi","olives","instant soup"]};
(function(){var L={meat:MEATW,fish:FISHW,egg:EGGW,onion_garlic:ONIONW,root_veg:ROOTW,dairy:DAIRYW,wheat:LEAVEW.wheat,nuts:LEAVEW.nut,soya:LEAVEW.soya,salty_side:SALTY},J={meat:NONVEG,fish:NONVEG,onion_garlic:JAINW,root_veg:JAINW};
  for(var k in MOREW)MOREW[k].forEach(function(w){if(L[k].indexOf(w)<0){L[k].push(w);if(J[k])J[k].push(w);}});})();
/* D2: no supplements, powders, tablets or doses (S9). Brands and forms that are only a supplement; "vitamin", "omega 3" and "drops" alone
   also name food ("lemon has vitamin C", "the starch drops"), so they count in a supplement phrase. The declared "supplement" tag is the main check. */
var SUPPW=["supplement","supplements","capsule","capsules","tablet","tablets","whey protein","whey isolate","whey powder","protein powder","protein shake","psyllium","isabgol","collagen","creatine","multivitamin","magnesium","zinc","vitamin d3","vitamin b12","omega-3 capsule","fish oil","bcaa","pre-workout","electrolyte powder","melatonin","l-theanine","coq10","peptopro","enzymes","probiotic capsule","protein scoop","scoop of protein","scoop of whey","protinex","ensure plus","ensure powder","ensure shake","glass of ensure","glucerna","horlicks","bournvita","herbalife","spirulina","moringa powder","ashwagandha","omega 3 capsule","omega 3 capsules","omega-3 capsules","omega 3 supplement","vitamin pill","vitamin pills","vitamin tablet","vitamin drops","vitamin gummies","vitamin d drops","vitamin c tablet","vitamin supplement","pill","pills","iron drops","oral drops","metamucil","softgel","softgels","sachet",
  /* the supplements the safety audit of 9dd1b13 found shown with a "plain" tag (backlog, D1; fix-r13) */
  "multivitamins","complan","whey","whey shake","protein bar","protein bars","protein isolate","electral","ors","becosules","shelcal","zincovit",
  "biotin","folic acid","pediasure","boost drink","ensure milk","ensure drink","tang drink",
  /* tonics and named supplement syrups and drops (release audit, F45; owner, 25 Dec: these words, so "Rose syrup" and "drops of lemon" stay food) */
  "tonic","tonics","iron syrup","calcium syrup","multivitamin syrup","vitamin syrup","multivitamin drops","calcium drops","iron and calcium syrup"];
/* brand names that are also English words ("ensure", "boost", "tang") count as a supplement only as a whole name or before a drink word,
   as the recorded notes use the words ("Ensure thorough boiling", "boost the protein", "enhances the tang") */
var SUPPNAME=/^(?:an?\s+|a\s+glass\s+of\s+)?(?:ensure|boost|tang)(?:\s+(?:milk|drink|shake|powder))?$/;
/* invented precision and medical claims ([S] "+2000 % curcumin", "mTOR", "mg/dL") */
var CLAIM=/%|\bmg\s*\/\s*dl\b|\bmtor\b|\bleucine\b|\bglut4\b|\bcortisol\b|\bmelatonin\b|\binsulin\b|\bdetox|\bcures?\b|\bcured\b|\btreat(ment|ing|ed)\b|\btreats?\s+(your|the|it|this|that|diabetes|anaemia|anemia|deficienc|blood|sugar|pain|weight|pcos|thyroid)|\bguarantee|\bheal(s|ing)?\b|\bhrv\b|\bmyofibrillar\b|\binflammat|\bimmun/i;
var NEG=/\b(no|without|skip the|skip|hold the|minus|instead of|swap out|leave out)\s+(?!(?:added|extra|more|much)\b)[a-z]+(\s+or\s+[a-z]+)?|\b[a-z]+-free\b/g;   /* "no oil and ghee" still shows ghee; "no extra ghee" and "no added sugar" mean some is there (safety invariant S1, 15 Nov) */
var EMO=/[\u2600-\u27BF\uFE0F]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]/g;
var SAFETY="Your coach and doctor should plan this with you.";   /* says what it answers; the card quotes the ask above it (second screen review, R2-B5 072, R2-B7 107) */

/* ---------- the grain test (owner rule 3: with diabetes the grain stays). Critic rounds 6 to 10.
   Rounds 6 to 9 listed the ways a grain-free plate can be named, and each round found another. From round 10 a grain is identified, not
   guessed: a name counts as a grain only when every word in it is a known grain or grain-dish word, an amount, a way of cooking, or a known
   companion of a grain dish (GRAINT, COMPT), with no stand-in (STAND) in it. An unknown word means "not shown to be a grain", the safe way.
   A grain named as left out ("no naan", "rice skipped", "instead of rice") leaves only a plain grain able to count; "-free" and "-less" mark
   a stand-in; a grain word naming a spice mix, sauce or style ("idli podi", "biryani-spiced") is not a grain. The word lists come from the
   recorded live replies in eval/ and the Critic's probes; on the 477 recorded live meals no plate that holds a grain serving is lost.
   removesGrain() reads what a "skip", "avoid", "not", "instead of" or "only" applies to, for one-tap changes and menu portions. ---------- */
var GRAINW=/\b(?:roti|rice|millet|jowar|bajra|ragi|oats|dalia|quinoa|bread|poha|upma|idli|dosa|naan|paratha|phulka|chapati|khichdi|pulao|biryani|pasta|noodles)\b/i;   /* kept for the prompts' wording only */
/* Round 10 candidate: a grain is identified, not guessed. Every word of the name must be a known grain or grain-dish word, an amount,
   a way of cooking, or a known companion of a grain dish; an unknown word means "not shown to be a grain". */
var GRAINT="rotli|rotlis|fulka|fulkas|porota|porotas|godi|godhi|chira|chirer|avalakki|mandakki|huggi|shavige|paddu|paddus|guliyappa|ganji|annam|navane|meals|jau|gehun|gehu|gehoon|roti|rotis|rotti|rotla|rotlas|phulka|phulkas|chapati|chapatis|chapathi|chapathis|chappati|chapatti|paratha|parathas|parantha|paranthas|parotta|parottas|thepla|theplas|bhakri|bhakris|naan|naans|kulcha|kulchas|kulche|rice|basmati|chawal|bhaat|bhat|sadam|pulao|pulav|pulaw|khichdi|khichri|kichdi|khichadi|biryani|biriyani|briyani|millet|millets|jowar|jolada|bajra|bajre|bajri|ragi|nachni|foxtail|kodo|kutki|quinoa|dalia|daliya|oats|oat|oatmeal|poha|pohe|upma|uppittu|idli|idlis|idly|idlies|dosa|dosas|dosai|uttapam|uttapams|uthappam|uthappams|bread|breads|toast|pav|bun|buns|noodles|noodle|pasta|spaghetti|penne|macaroni|soba|farro|freekeh|bulgur|couscous|orzo|polenta|rava|sooji|suji|semolina|vermicelli|sevai|barley|amaranth|rajgira|makki|maize|corn|mudde|appam|appams|puttu|pongal|thalipeeth|puri|puris|poori|pooris|luchi|bhatura|bhature|idiyappam|bisibelebath|puliyogare|sorghum|rye|buckwheat|kuttu|samak|sama|samai|varagu|thinai|kambu|moraiyo|samvat|wholemeal|wholewheat|wheat|atta|maida|muthia|muthiya|adai|pathiri|kozhukattai|paniyaram|handvo|litti|baati|khakhra|sandwich|sandwiches|wrap|roll|frankie|muesli|granola|cornflakes|thukpa|dabeli|pizza|flatbread|pita|sourdough|cracker|crackers|porridge|malt|satva|ambli|koozh|sattu|murmura|kurmura|khubz|kuboos|kubboos|mamra|muri|flattened|grain|grains|multigrain|tortilla|tortillas|cereal|ravioli|lasagne|risotto|gnocchi|bath|neer|burger|burgers|sub|subs|toasts|momos|momo|chowmein|chow|mein|thali|semiya|dhokli|chappathi|kanji|khichuri|kitchari|polao|muri|chire|ruti|kochuri|kachori|porotta|parotha|chapathy|uttappam|oothappam|bhatoora|biriani|pidi|kozhukatta|palappam|ada|lasagna|flatbreads|wraps|rolls|cakes|cake|pancake|pancakes|crust";
var GRAIN_RX=new RegExp("^(?:"+GRAINT+")$");
/* the other words a grain dish is named with: amounts, kinds, ways of cooking, and the companions of Indian grain dishes */
var COMPT="ball|balls|oggarane|kaalu|bengali|maharashtrian|kannada|gujarati|rajasthani|punjabi|marwari|kathiawadi|jhal|chaap|andhra|kerala|tamil|mixture|korma|gravy|kebab|kebabs|kabab|kababs|manchurian|chilli|pakoda|pakodi|pakode|chaat|chivda|cutlet|cutlets|seekh|shawarma|veggies|tossed|leftovers|beef|pork|fry|bhindi|okra|pan|poriyal|thoran|papad|almond|almonds|overnight|apple|chia|sharbati|multi|chakki|beetroot|pumpkin|brinjal|baingan|a|an|the|of|and|with|on|in|for|into|from|style|ki|ka|ke|bhaji|\\d+|one|two|three|four|five|half|small|medium|large|thin|thick|soft|single|portion|portions|cup|cups|bowl|bowls|katori|plate|g|gm|grams?|ml|pieces?|slices?|serving|servings|fingers|sheet|"+
  "brown|red|white|black|whole|hand|pounded|unpolished|parboiled|polished|sona|masoori|matta|jeera|plain|steamed|boiled|cooked|roasted|toasted|baked|tawa|tava|tandoori|missi|pearl|finger|little|barnyard|proso|broken|rolled|steel|cut|cracked|pearled|puffed|sprouted|instant|homemade|handmade|fresh|warm|hot|dry|light|lightly|minimal|oil|ghee|butter|garlic|cheese|egg|eggs|paneer|stuffed|filled|"+
  "veg|vegetable|vegetables|mixed|masala|lemon|curd|thayir|tomato|tamarind|coconut|onion|kanda|aloo|potato|gobi|cauliflower|methi|fenugreek|palak|spinach|mooli|radish|matar|peas|pea|carrot|carrots|beans|cabbage|capsicum|lauki|bottle|gourd|dudhi|sweet|corn|"+
  "dal|dhal|moong|mung|toor|tuvar|masoor|urad|chana|rajma|chole|kadhi|sambar|rasam|chutney|raita|sabzi|sabji|bhurji|chokha|maska|kathi|kerala|kothu|vangi|onion|akki|jowar|"+
  "chicken|mutton|fish|prawn|prawns|keema|soya|chunks|tofu|chickpea|chickpeas|sabudana|hyderabadi|lucknowi|dum|hakka|fried|schezwan|arrabbiata|pesto|tikka|dhaba|punjabi|south|indian|kerala|mumbai|"+
  "but|or|plus|alongside|side|only|extra|added|more|salad|besan|flax|flaxseed|flaxseeds|doodhi|zucchini|broccoli|bisi|bele|made|from|flour|green|cumin|spiced|sauteed|leaves|stewed|cubes|yellow|ajwain|roomali|rumali|fine|finely|chopped|diced|sliced|aromatic|puffs|light|low|fat|soaked|crumbled|savory|savoury|split|kernels|pocket|bed|crepe|crisps|flakes|chilla|cheela|kala|kabuli|gram|sprouts|mint|coriander|ginger|curry|unfried|blend|bhel|batter|into|nos|pcs|pre|premade|ready|store|bought|mysore|set|paper|roast|benne|podi|mini|vada|thatte|button|kurma|malabar|ceylon|ven|khara|misal|usal|pakora|omelette|bombay|tikki|pudina|pyaz|mix|di|navratan|kolkata|ambur|thalassery|dindigul|donne|mughlai|awadhi|kathal|singapore|steamed|red|pink|sauce|veggie|chilli|chili|mushroom|mushrooms|regular|cheesy|paradise|pepperoni|mayo|banana|pani|breadsticks|croissant|deluxe|special|classic|royal|house|chef|combo|platter|spicy|tangy|crispy|crunchy|loaded|double|jumbo|garden|choco|chocolate|honey|peanut|avocado|overnight|milk|nuts|ponni|seeraga|samba|gobindobhog|browntop|usna|usuna|atap|lal|sada|masuri|sonamasuri|sonamasoori|kolam|indrayani|ambemohar|ukda|jain|batata|indori|churma|dhokli|kuzhi|stew|kadala|malai|kofta|whole|grain|wholegrain|spelt|gluten|free|aglio|olio|alfredo|marinara|primavera|margherita|farmhouse|club|grilled|amritsari|kashmiri|peshawari|lachha|laccha|rumali|kadai|kadhai|makhani|jeera|tadka|butter|dal|bowl";
var COMP_RX=new RegExp("^(?:"+COMPT+")$");
/* a grain word naming a spice mix, sauce, condiment or style is not a grain ("idli podi", "biryani-spiced", "pulao-style") */
var CONDI=new RegExp("\\b(?:pav\\s+)?(?:biryani|pulao|khichdi|bhaji|chole|sambar|garam|chaat)\\s+masala\\b|\\b(?:"+GRAINT+")(?:\\s+(?!with\\b|and\\b|or\\b|in\\b|on\\b|plus\\b)[a-z]+)?[\\s-]+(?:sauce|podi|powder|seasoning|spices?|spiced|style|flavou?red|chutney|papad|spread|crust|crusted|crumbs?|crumbed|batter|vinegar|bran|paper|starch|water|wine|kanji|husk)\\b|\\b(?:"+GRAINT+")[\\s-]+milk\\b(?![\\s-]+(?:porridge|malt|kanji|kheer))","gi");
/* negation: what follows "no", "without", "instead of" ... up to the next comma, or what precedes "skipped", "optional", "-free", "-less" */
var NEGPRE=/\b(?:no|not|without|minus|sans|except|avoid|avoiding|skip|skipping|hold|omit|omitting|drop|dropping|remove|removing|exclude|excluding|instead\s+of|in\s+place\s+of|rather\s+than|swap\s+out|leave\s+out|zero)\b([^,;.()]*?)(?=\s+but\b|[,;.()]|$)/gi;
var NEGPOST=/\b([a-z]+)[\s-]+(?:skipped|avoided|omitted|removed|dropped|excluded|optional|not\s+(?:included|needed|served|part|given|provided|wanted|required|allowed|advised|recommended|eaten|taken|ordered|added|used|offered|today|tonight|now)|on\s+request|on\s+the\s+side\s+optional)\b[^,;.()]*/gi;   /* "-free" and "-less" are stand-ins (STAND), not left-out words */
var STANDF=[
  "\\briced\\s+[a-z]+",
  "\\b(?:cauli(?:flower)?|broccoli|cabbage|turnip|radish|mooli|daikon|konjac|lentil|lentils)(?:[\\s-]+as)?[\\s-]+(?:fried[\\s-]+)?rice\\b|\\bminced\\s+(?:mushrooms?|cauliflower|broccoli|cabbage)\\b",
  "\\b(?:veggie|protein|cauli(?:flower)?|broccoli|zucchini|courgette|cabbage|kelp|palmini|lettuce|lauki|doodhi|dudhi|bottle\\s+gourd|carrots?|beetroot|beets?|cucumber|daikon|mooli|radish|turnip|squash|potato|sweet\\s+potato|tofu|paneer|egg[\\s-]+white|glass|mung\\s+bean|cellophane|shirataki|konjac|kelp)[\\s-]+(?:noodles?|pasta|spaghetti|couscous|crust)\\b",
  "\\b(?:cauli(?:flower)?|broccoli|zucchini|courgette|cabbage|lauki)[\\s-]+(?:roti|rotis|chapati|chapatis|naan|bread|tortillas?|pizza|upma|poha|couscous)\\b",
  "\\b(?:gram|chana|besan|soy|soya|moong|masoor|chickpea|almond|coconut|flax(?:seed)?|lupin|psyllium|arrowroot|singhara|singhare|water\\s+chestnut)[\\s-]+(?:flour|atta|meal|ki|ka|ke)[\\s-]+(?:roti|rotis|bread|chapati|paratha|puri|naan|dosa|pizza)\\b",
  "\\b(?:besan|gram|chana|chickpea|moong|mung|masoor|soya|soy|coconut|almond|flax|flaxseed|cauliflower|broccoli|zucchini|cabbage|sweet\\s+potato|makhana|singhara|singhare|arrowroot|sabudana|lupin|psyllium)(?:[\\s-]+dal)?[\\s-]+(?:roti|rotis|rotti|chapati|chapatis|chapathi|bhakri|bhakris|uttapam|uttappam|uthappam|tortillas?)\\b",
  "\\b(?:moong|mung|masoor|chana|urad|lentil|red\\s+lentil|chickpea|besan|green\\s+pea|pea|soy(?:bean|a)?|black\\s+bean|bean|edamame|lupin[ie]?)(?:\\s+dal)?(?:[\\s-]+(?:flour|based))?[\\s-]+(?:pasta|noodles?|spaghetti|penne|fusilli|dosa|idli)\\b",
  "\\b(?:almond|coconut|chia|seed|psyllium|lupin|cloud|oopsie|fathead|keto|besan|arrowroot|singhara|singhare|water\\s+chestnut|makhana|sago|tapioca|flax(?:seed)?)[\\s-]+(?:roti|rotis|bread|pizza|toast|wraps?|tortillas?)\\b",
  "\\b(?:konjac|shirataki|keto|low[\\s-]?carb|zero[\\s-]?carb|no[\\s-]?carb|no[\\s-]?grain|miracle|singhara|singhare|water\\s+chestnut|arrowroot|vrat|glucomannan|spirali[sz]ed|sabudana|sago|tapioca|makhana)\\b",
  "\\b(?:"+GRAINT+"|carb|carbs)[\\s-]?(?:free|less)\\b|\\b(?:rice|grain|carb|wheat|atta)less\\b",
  "\\btofu[\\s-]+rice\\b|\\bsweet\\s+potato[\\s-]+(?:roti|rotis|bread|paratha|puri)\\b",
  "\\b(?:chickpea|lentil|legume|soy|soya|bean|pea|nut|almond|coconut|cauliflower|vegetable|veggie|protein|egg|paneer|tofu)[\\s-]+based\\b"
];
var STAND=new RegExp(STANDF.join("|"),"i");
/* one-tap notes keep the named non-grain materials as stand-ins; names use madeOf() below, which also reads "made with besan and whole wheat" */
var MADEF="\\bmade\\s+(?:with|from|of|using)\\s+(?:grated\\s+|riced\\s+|black\\s+|green\\s+|yellow\\s+|whole\\s+|split\\s+|red\\s+|white\\s+)*(?:cabbage|carrots?|radish|mooli|turnip|beetroot|pumpkin|spinach|palak|cauli(?:flower)?|broccoli|zucchini|konjac|shirataki|sabudana|sago|tapioca|singhara|singhare|water\\s+chestnut|almonds?|coconut|flax(?:seed)?s?|chickpeas?|lentils?|besan|chana|moong|mung|masoor|soy(?:bean|a)?s?|beans?|peas?|lupin[ie]?|psyllium|arrowroot|makhana|paneer|tofu|eggs?|cheese|potato|sweet\\s+potato|lauki|bottle\\s+gourd|nuts?|seeds?)\\b";
var STANDN=new RegExp(STANDF.concat([MADEF]).join("|").replace("|singhara|singhare|water\\s+chestnut|arrowroot|vrat|glucomannan|spirali[sz]ed|sabudana|sago|tapioca|makhana)","|glucomannan|spirali[sz]ed)"),"i");   /* for one-tap notes: makhana or sabudana named in passing is not a stand-in */
var CORE=/^(?:\d+|one|two|three|four|half|a|an|the|of|small|medium|large|thin|cup|cups|bowl|katori|g|grams?|pieces?|slices?|cooked|steamed|boiled|plain|brown|red|black|white|whole|wheat|wholemeal|multigrain|atta|hand|pounded|unpolished|parboiled|basmati|sona|masoori|matta|jeera|tawa|tandoori|missi|makki|ki|ka|jowar|bajra|bajre|ragi|nachni|foxtail|kodo|little|barnyard|proso|kutki|samak|sama|samai|varagu|thinai|kambu|rajgira|kuttu|millet|millets|broken|rolled|steel|cut|oats|oat|dalia|daliya|quinoa|amaranth|sorghum|pearl|finger|rye|barley|buckwheat|soba|roti|rotis|rotti|phulka|phulkas|chapati|chapatis|chapathi|bhakri|rice|chawal|bread|toast|thepla|paratha|parathas|naan|kulcha|couscous|farro|freekeh|bulgur)$/i;
/* "made from/with/of <x>" and "<x> flour/atta" count as a grain only when <x> is a grain; any other material marks a stand-in (round 13) */
var GRAINMATW="jau|gehun|gehu|gehoon|samai|varagu|kambu|thinai|wheat|atta|maida|semolina|rava|sooji|suji|dalia|daliya|bulgur|vermicelli|sevai|rice|basmati|poha|millets?|foxtail|kodo|barnyard|proso|browntop|kutki|samak|sama|jowar|sorghum|bajra|bajre|bajri|ragi|nachni|oats?|oatmeal|quinoa|barley|maize|corn|makki|buckwheat|kuttu|amaranth|rajgira|rye|spelt|farro|freekeh|teff|multigrain|wholewheat|wholemeal|wholegrain|durum|sourdough|polenta";
var MADE_RX=/\bmade\s+(?:with|from|of|using|out\s+of)\s+([^,;.()]*)/gi,GMATW_RX=new RegExp("\\b(?:"+GRAINMATW+")\\b","i");
var FLOUR_RX=new RegExp("\\b(?!(?:"+GRAINMATW+"|whole|fine|refined|white|plain|the|a|of|with|and|or|in)\\b)[a-z]+[\\s-]+flour\\b","i");   /* "<x> atta" is read by attaNorm() first */
var ATTAPULSE=/^(?:sattu|moong|mung|urad|chana|chane|besan|gram|chickpeas?|masoor|toor|soy|soya|lentils?|rajma|beans?|peanuts?|almonds?|cashews?|walnuts?|nuts?|coconut|flax|flaxseeds?|chia|sesame|seeds?|kathal|jackfruit|banana|singhara|singhare|makhana|kulthi|horsegram|lotus|tapioca|sabudana|arrowroot|chestnut|keto|carb|carbs|psyllium|lupin|cauliflower|cauli)$/;
function attaNorm(s){return String(s).replace(/\batta\b/gi,function(m0,off,str){var seg=str.slice(0,off).split(/[,;:.()\/\[\]]|\b(?:and|with|or|plus)\b/).pop(),w=words(seg).slice(-4);
  return w.some(function(x){return ATTAPULSE.test(x);})||/\b(?:dal|daal)\s+k[aie]\s*$/i.test(seg)||/\b(?:mixed|mix|multi|five|panch|moong|chana|urad|masoor|toor|tuvar|tur|arhar)\s+(?:dal|daal)\s*$/i.test(seg)?"flour":m0;});}   /* "dal ka atta" is dal flour; "dal atta roti" is wheat */   /* "besan atta", "chana ka bhuna atta", "soya chunks atta" are those flours; "palak atta roti", "gehun ka atta" are wheat (rounds 13 to 15) */
function madeOf(s){var r=null;String(s).replace(MADE_RX,function(m0,o){var g=GMATW_RX.test(o)?true:(words(o).some(function(x){return MAT_RX.test(x)||/^(?:flour|atta|meal|shirataki|konjac)$/.test(x);})?false:null);
  if(g!==null)r=(r===false)?false:g;return m0;});return r;}   /* null: none, or not a material ("made with minimal oil"); false: a non-grain */
function standIn(x){var mo=madeOf(x);return STAND.test(x)||mo===false||(mo!==true&&FLOUR_RX.test(x)&&!GMATW_RX.test(x));}   /* "chana flour and whole wheat" names a grain */
/* Text intake (audit B6): NFKC (full-width letters become Latin), format characters out (zero-width space, joiners, word joiner, soft
   hyphen, BOM), and combining marks on Latin letters out, so the text checked is the text shown. Devanagari and Tamil marks are kept.
   Typographic apostrophes and dashes become the ASCII ones (safety audit of b4633dd, B1): a phone keyboard types U+2019 for an apostrophe,
   pasted text carries typographic dashes, and NFKC folds neither. The referral and urgent patterns ("can't", "I'm", "mom-to-be",
   "c-section") and the grain, count, negation and supplement patterns ("low-carb", "One-pot", "pre-workout") read the ASCII forms. Folded
   before NFKC (U+00B4 would become a space and a combining mark) and after it (NFKC makes U+2014 from U+FE58). Unicode spaces become a
   space through NFKC. */
var APOSRX=/[\u2018\u2019\u201B\u02BC\u02B9\u0060\u00B4\u2032]/g,DASHRX=/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
function foldPunct(t){return t.replace(APOSRX,"'").replace(DASHRX,"-");}
/* the dotless i (U+0131) is read as i: "kıdney" is "kidney" (safety audit of 530a503, backlog; NFKC keeps it) */
function norm(t){t=foldPunct(String(t==null?"":t)).replace(/\u0131/g,"i");try{t=t.normalize("NFKC");}catch(e){}t=t.replace(/[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]/g,"");
  try{t=t.normalize("NFD").replace(/[\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]+/g,"").normalize("NFC");}catch(e){}return foldPunct(t);}   /* these mark blocks serve Latin; Devanagari and Tamil marks are in their own blocks */
function words(s){return s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(Boolean);}
/* Shapes: a wrap, toast, flatbread or crust can be made of anything, so it is a grain only when a grain is named with it ("whole wheat
   wrap", "oats porridge"), or, for the everyday wheat shapes (toast, bun, pizza, sandwich, bread, lasagne, gnocchi, porridge), when only
   fillings stand with it ("cheese toast", "aloo tikki burger"). A vegetable, legume, nut or seed with a shape is a stand-in (Critic round 11). */
var SHAPE_RX=/^(?:wraps?|rolls?|toasts?|buns?|burgers?|sandwich(?:es)?|pizza|flatbreads?|crackers?|cracker|porridge|tortillas?|gnocchi|lasagne|lasagna|crust|pancakes?|cakes?|bread|breads)$/;
var STRICT_RX=/^(?:wraps?|rolls?|flatbreads?|crackers?|cracker|tortillas?|crust|pancakes?|cakes?|gnocchi)$/;
/* Round 13 (Critic round 12): the material test holds for every grain word, not only for shapes. A grain named outright (PUREG: millet,
   oats, quinoa, wheat, rava ...) makes the part a grain. Otherwise a vegetable, legume, nut, seed, cheese, egg or meat word beside a grain
   word counts only when each pair is a known grain dish (ALLOWM: stuffed parathas, flavoured rice, biryanis and pulaos with their usual
   additions ...). Any other pair ("cauliflower risotto", "nuts porridge", "cheese crust") is read as a stand-in, so the list of stand-ins
   no longer has to grow. */
var PUREG=/^(?:jau|gehun|gehu|gehoon|millets?|jowar|jolada|bajra|bajre|bajri|ragi|nachni|foxtail|kodo|kutki|barnyard|proso|browntop|samak|samai|varagu|thinai|kambu|quinoa|dalia|daliya|oats?|oatmeal|barley|buckwheat|kuttu|amaranth|rajgira|sorghum|rye|spelt|bulgur|farro|freekeh|teff|semolina|rava|sooji|suji|basmati|maize|makki|polenta|wheat|wholewheat|wholemeal|wholegrain|atta|maida|multigrain|sourdough|durum)$/;
var GMAT_RX=PUREG;
var MAT_RX=/^(?:cauliflower|cauli|broccoli|zucchini|courgette|cabbage|lauki|doodhi|dudhi|gourd|pumpkin|kaddu|squash|potato|potatoes|aloo|sweetpotato|carrots?|gajar|beetroot|beets?|radish|mooli|turnip|daikon|cucumber|spinach|palak|methi|fenugreek|kale|lettuce|eggplant|brinjal|baingan|bhindi|okra|konjac|kelp|seaweed|tofu|chickpeas?|besan|gram|chana|moong|mung|masoor|urad|lentils?|dal|dhal|soy|soya|beans?|peas?|pea|matar|edamame|lupin|almonds?|cashews?|walnuts?|peanuts?|nuts?|coconut|flax|flaxseeds?|chia|sesame|seeds?|psyllium|makhana|sabudana|sago|tapioca|arrowroot|singhara|singhare|chestnut|cloud|oopsie|keto|protein|chilla|cheela|gobi|mushrooms?|cheese|cheesy|paneer|eggs?|omelette|chicken|mutton|beef|pork|fish|prawns?|keema|meat|sprouts|rajma|kathal|jackfruit|banana|avocado)$/;
var MATKEY={potato:"aloo",potatoes:"aloo",aloo:"aloo",gobi:"gobi",cauliflower:"cauliflower",methi:"methi",fenugreek:"methi",palak:"palak",spinach:"palak",
  mooli:"mooli",radish:"mooli",lauki:"lauki",doodhi:"lauki",dudhi:"lauki",gourd:"lauki",matar:"matar",peas:"matar",pea:"matar",carrot:"carrot",carrots:"carrot",
  gajar:"carrot",cabbage:"cabbage",beans:"beans",bean:"beans",mushroom:"mushroom",mushrooms:"mushroom",cheese:"cheese",cheesy:"cheese",paneer:"paneer",
  egg:"egg",eggs:"egg",omelette:"omelette",chicken:"meat",mutton:"meat",beef:"meat",pork:"meat",fish:"meat",prawn:"meat",prawns:"meat",keema:"meat",meat:"meat",dal:"dal",dhal:"dal",
  moong:"moong",mung:"moong",masoor:"masoor",urad:"urad",chana:"chana",chickpea:"chana",chickpeas:"chana",soy:"soya",soya:"soya",coconut:"coconut",
  peanut:"peanut",peanuts:"peanut",sesame:"sesame",tofu:"tofu",zucchini:"veg2",broccoli:"veg2",besan:"besan",beetroot:"beet",pumpkin:"veg2",brinjal:"brinjal",baingan:"brinjal",sprouts:"sprouts",rajma:"rajma",kathal:"kathal",banana:"banana",avocado:"avocado"};
var RICEF="rice|chawal|bhaat|bhat|sadam",BIRF="biryani|biriyani|briyani|biriani|pulao|pulav|pulaw|polao",PARF="paratha|parathas|parantha|paranthas|parotha",
  KHIF="khichdi|khichri|kichdi|khichadi|khichuri|kitchari",PURF="puri|puris|poori|pooris",ROTF="roti|rotis|rotti|chapati|chapatis|chapathi|phulka|phulkas",SANF="sandwich|sandwiches|toast|toasts|burger|burgers|bun|buns|pav|bread|breads",
  SANP="sandwich|sandwiches|toast|toasts|burger|burgers|pav",ROLF="roll|rolls|frankie",DOSF="dosa|dosas|dosai|uttapam|uttapams|uthappam|uttappam|oothappam",KULF="kulcha|kulchas|kulche|naan|naans";
function mrx(s){return new RegExp("^(?:"+s+")$");}
var ALLOWM={
  aloo:mrx(PARF+"|"+PURF+"|"+KULF+"|"+SANF+"|"+ROLF+"|"+DOSF+"|"+BIRF+"|"+ROTF+"|"+RICEF+"|poha|pohe|kachori|kochuri"),
  gobi:mrx(PARF+"|rice|"+BIRF), cauliflower:mrx(PARF),
  methi:mrx(PARF+"|thepla|theplas|"+ROTF+"|chapati|chapatis|phulka|phulkas|"+PURF+"|khakhra|muthia|muthiya|bhakri|"+BIRF+"|"+RICEF+"|"+DOSF),
  palak:mrx(PARF+"|"+ROTF+"|chapati|chapatis|"+PURF+"|thepla|theplas|"+BIRF+"|"+RICEF+"|"+KHIF+"|"+DOSF+"|idli|idlis|idly|sandwich|sandwiches|toast|toasts"),
  mooli:mrx(PARF), lauki:mrx(PARF+"|"+KHIF+"|thepla|theplas|muthia|muthiya"), veg2:mrx(PARF), besan:mrx(PARF), sprouts:mrx(KHIF+"|"+RICEF+"|"+BIRF+"|"+SANP+"|poha|pohe"), rajma:mrx(RICEF+"|"+BIRF+"|"+KHIF), kathal:mrx(BIRF), banana:mrx("bread|breads"), avocado:mrx("toast|toasts|sandwich|sandwiches"), tofu:mrx("friedrice|"+BIRF),
  matar:mrx(BIRF+"|"+PARF+"|"+KULF+"|"+KHIF+"|"+RICEF+"|poha|pohe|"+PURF+"|kachori|risotto|upma|uppittu"),
  carrot:mrx(RICEF+"|"+BIRF+"|"+PARF+"|"+DOSF+"|upma|uppittu|poha|pohe"), cabbage:mrx(PARF+"|thepla|theplas|momos|momo"), beans:mrx(RICEF+"|"+BIRF),
  mushroom:mrx(RICEF+"|friedrice|"+PARF+"|"+BIRF+"|risotto|pizza|sandwich|sandwiches|toast|toasts|pasta|noodles|noodle|momos|momo|chowmein"),
  cheese:mrx(SANP+"|garlicbread|pizza|"+PARF+"|"+DOSF+"|"+ROTF+"|"+KULF+"|pasta|macaroni|garlic"),
  paneer:mrx(BIRF+"|friedrice|poha|pohe|"+PARF+"|"+KULF+"|"+ROLF+"|"+SANP+"|pizza|"+DOSF+"|"+ROTF+"|momos|momo|pasta"),
  egg:mrx(RICEF+"|friedrice|poha|pohe|"+BIRF+"|"+PARF+"|"+ROLF+"|"+SANP+"|"+DOSF+"|"+ROTF+"|noodles|noodle|chowmein|pasta|maggi"),
  omelette:mrx("bread|breads|pav|toast|toasts|sandwich|sandwiches|bun|buns"),
  meat:mrx(RICEF+"|"+BIRF+"|friedrice|noodles|noodle|chowmein|chow|mein|"+ROLF+"|"+SANP+"|pizza|momos|momo|"+PARF+"|"+KULF+"|pasta|macaroni|lasagne|lasagna|"+DOSF+"|sub|subs"),
  dal:mrx(KHIF+"|"+RICEF+"|"+ROTF+"|chapati|chapatis|phulka|phulkas|baati|bati|"+PARF+"|"+PURF+"|kachori|kochuri|dhokli|"+BIRF),
  moong:mrx(KHIF+"|"+RICEF+"|"+PARF), masoor:mrx(KHIF+"|"+RICEF+"|"+BIRF), urad:mrx(KHIF+"|"+RICEF+"|"+BIRF+"|"+DOSF+"|idli|idlis|idly"), beet:mrx(PARF+"|"+DOSF), brinjal:mrx(RICEF+"|"+BIRF),
  chana:mrx(KHIF+"|"+RICEF+"|"+BIRF+"|"+PURF+"|bhatura|bhature|bhatoora|"+KULF+"|"+PARF),
  soya:mrx(BIRF+"|friedrice"), coconut:mrx(RICEF+"|"+BIRF+"|appam|appams|idiyappam|puttu|"+DOSF), peanut:mrx(RICEF+"|poha|pohe"), sesame:mrx(RICEF)};
function allowed(m,g){var k=MATKEY[m];return !!k&&!!ALLOWM[k]&&ALLOWM[k].test(g);}
var COATW=/^(?:fish|prawns?|chicken|mutton|meat|paneer|eggs?|tofu|keema|tikki|tikkis|cutlets?|kebabs?|kababs?|pakoras?|pakodas?|fry)$/;
var COATG=/^(?:rava|sooji|suji|semolina|maida)$/,COATV=/^(?:fried|fry|crusted|coated|crumbed|crispy|crisp|tawa|batter)$/;
var VEGW=/^(?:veg|vegetables?|veggies|corn|capsicum|tomato(?:es)?|onions?|kofta|koftas|vada|vadas|bhindi|okra|raw|bhaji)$/;
var GFREE=/^(?:rice|chawal|basmati|poha|oats?|millets?|jowar|bajra|bajri|ragi|nachni|quinoa|buckwheat|kuttu|amaranth|rajgira|sorghum|maize|makki|corn|polenta|teff|foxtail|kodo|kutki|barnyard|samak|samai|varagu|thinai|kambu)$/;
function known(part,coatCtx){var w=words(attaNorm(part).replace(/\bsweet\s+potato(e?s)?\b/gi,"sweetpotato").replace(/\b(?:peanut|almond|cashew|nut)\s+butter\b/gi,"nutbutter"));
  if(!w.length||!w.every(function(x){return GRAIN_RX.test(x)||COMP_RX.test(x)||x==="sweetpotato"||x==="nutbutter";}))return false;
  if(w.indexOf("gluten")>=0)return w.some(function(x){return GFREE.test(x);});   /* "gluten-free" counts only with a gluten-free grain named, not "multigrain" */
  if(w.some(function(x,i){return SHAPE_RX.test(x)&&/^bowls?$/.test(w[i+1]||"");}))return false;                              /* "burger bowl", "pizza bowl" */
  var flourAt=function(i){return /^(?:flour|rava|atta|powder|batter|starch|meal)$/.test(w[i+1]||"");};   /* "rice flour", "rice rava": a material */
  var g=w.filter(function(x,i){return GRAIN_RX.test(x)&&!(x==="thali"&&/^(?:salad|fruit|fruits|keto|soup|diet|carb|sprouts|protein)$/.test(w[i-1]||""))&&!(x==="meals"&&!/^(?:veg|nonveg|non|indian|andhra|kerala|tamil|mini|full|limited|unlimited|thali|curry|fry|rice|sambar|lunch|special)$/.test(w[i-1]||""))&&!/^(?:wheat|atta|maida|corn|grain|grains|multigrain|flattened|sattu|style|cereal|whole|wholegrain)$/.test(x)&&!(x==="rice"&&flourAt(i));});
  /* Coatings (A14, rounds 13 to 15): with no grain dish named, a frying or crusting word, or rava, sooji or semolina, beside a vegetable,
     legume, cheese, egg or meat word is a coating ("rice flour fried fish", "atta fried potato", "rava fried veg", "rava brinjal"), and oats
     with a patty, fish, meat or egg word is a coating ("oats tikki"). "Fried rice", "egg fried quinoa", a grain bowl and a chilla stay grains. */
  /* Coatings (A14, rounds 13 to 16): a food named after the last grain word is coated with that grain when a frying word stands in the name
     ("rava fried fish", "crispy rava fish", "noodle fried prawns", "rice flour fried brinjal") or the grain is rava, sooji, semolina or maida
     and the food is a vegetable, legume, cheese, egg or meat ("rava brinjal", "rava fish cakes"); oats before a patty, fish, meat or omelette
     is a coating ("oats tikki"). A grain named last is the dish ("egg fried rice", "fried paneer quinoa", "tomato rava"); a chilla or a bowl
     stays a grain. */
  var lastG=-1;w.forEach(function(x,i){if(GRAIN_RX.test(x)&&!/^(?:cakes?|pancakes?|cutlets?|bowl|bowls|thali)$/.test(x)&&!(x==="corn"&&!/^(?:roti|flour|atta|meal|tortillas?|bread)$/.test(w[i+1]||"")))lastG=i;});   /* corn alone is the vegetable */
  var after=w.slice(lastG+1),foodA=after.some(function(x){return COATW.test(x)||MAT_RX.test(x)||VEGW.test(x);}),hardA=after.some(function(x){return COATW.test(x)||MAT_RX.test(x);});
  if(lastG>=0&&!w.some(function(x){return /^(?:chilla|cheela|bowls?)$/.test(x);})){
    var pureLast=PUREG.test(w[lastG])||flourAt(lastG)||/^(?:flour|rava|atta|powder|batter|meal)$/.test(w[lastG+1]||"");
    if((foodA&&!after.every(function(x){return /^(?:cutlets?|tikkis?|cakes?|patty|patties|chaat|chivda)$/.test(x)||!(COATW.test(x)||MAT_RX.test(x)||VEGW.test(x));})&&/^(?:rice|poha|pohe|cornflakes|flakes|vermicelli|sevai|semiya|muesli|granola|murmura|kurmura|mamra)$/.test(w[lastG])||hardA&&w[lastG]==="noodle")&&/^(?:crispy|crisp|crunchy|puffed)$/.test(w[lastG-1]||""))return false;   /* "crispy rice fish", "crispy poha fish": a crust */   /* "crispy rice fish": a rice crust */
    if(foodA&&(pureLast?w.some(function(x,i){return COATV.test(x)&&!(i<lastG&&GRAIN_RX.test(w[i+1]||"")&&!PUREG.test(w[i+1]||""));}):/^(?:fried|crusted|coated|crumbed|battered)$/.test(w[lastG+1]||"")))return false;   /* "fried rice (veg)", "rice fish fry", "tawa paratha (aloo)" are the dish; "noodle fried prawns" is coated */
    if(hardA&&w.slice(0,lastG+1).some(function(x){return COATG.test(x);})&&!g.some(function(x){return !PUREG.test(x)&&!/^(?:cakes?|pancakes?)$/.test(x);}))return false;
    if(w.slice(0,lastG+1).some(function(x){return /^(?:oats?|oatmeal)$/.test(x);})&&after.some(function(x){return /^(?:tikki|tikkis|cutlets?|kebabs?|kababs?|fish|prawns?|chicken|mutton|meat|keema|omelette|fry|pakoras?|pakodas?)$/.test(x);}))return false;}
  if(!g.length)return w.some(function(x){return /^(?:wheat|maize|atta)$/.test(x);})&&w.length>1&&!(coatCtx&&w.some(function(x){return /^(?:flour|powder|meal|rava|starch|atta)$/.test(x);}));   /* "whole wheat flour" counts; "tawa fish with wheat flour" is a coating */
  if(w.some(function(x,i){return PUREG.test(x)||(x==="flattened"&&w[i+1]==="rice")||(x==="corn"&&!/^(?:sweet|baby)$/.test(w[i-1]||"")&&g.some(function(y){return y!=="corn";}));}))return true;   /* a grain named outright: "jowar roti", "whole wheat wrap", "oats porridge" */
  var lastDish=-1;w.forEach(function(x,i){if(GRAIN_RX.test(x)&&!PUREG.test(x)&&!/^(?:wheat|atta|maida|corn|grain|grains|multigrain|style|cereal|whole|wholegrain)$/.test(x))lastDish=i;});
  var STB=/^(?:cauliflower|cauli|broccoli|zucchini|courgette|cabbage|konjac|lauki|daikon|turnip|radish|mooli|sweetpotato|kelp|lettuce|beetroot|beets?|pumpkin|squash|cucumber|palmini|shirataki)$/;
  var m=w.filter(function(x,i){var afterDish=lastDish>=0&&i>lastDish,SIDEW=/^(?:fry|curry|sabzi|sabji|subzi|poriyal|thoran|bhaji|masala|kurma|korma|gravy|tikka|kebab|kabab|seekh|shawarma|bhurji|chokha|raita|salad|manchurian|chilli|chili|butter|makhani|kadai|kadhai)$/,side=((SIDEW.test(w[i+1]||"")||(MAT_RX.test(w[i+1]||"")&&SIDEW.test(w[i+2]||"")))&&!(STB.test(x)&&GRAIN_RX.test(w[i+2]||"")&&w[i+2]!=="thali"))||(/^(?:kadai|kadhai|butter|chilli|chili|tandoori)$/.test(w[i-1]||"")&&!STB.test(x));   /* round 20: "chicken shawarma wrap", "kadai paneer rice", "butter chicken biryani" */
    return MAT_RX.test(x)&&!side&&!(afterDish&&!SHAPE_RX.test(w[lastDish])&&!STB.test(x));});   /* "rice fish fry": a side dish; "hakka noodles paneer": a filling; "rice (cauliflower)" is still cauliflower rice */   /* "rice fish fry", "chapati bhindi fry": a side dish; "hakka noodles paneer": a filling */   /* "rice fish fry", "chapati bhindi fry": a side dish */
  var gk=w.map(function(x,i){return x==="rice"&&w[i-1]==="fried"?"friedrice":x==="bread"&&w[i-1]==="garlic"?"garlicbread":x;}).filter(function(x,i){return x==="friedrice"||x==="garlicbread"||g.indexOf(w[i])>=0;});
  if(m.length&&!m.every(function(x){return gk.every(function(y){return allowed(x,y)||(y==="friedrice"&&allowed(x,"rice"));});}))return false;   /* a pair that is not a known grain dish */
  if(g.some(function(x){return !SHAPE_RX.test(x);}))return true;                  /* a grain itself: rice, roti, dosa, khichdi ... */
  if(g.every(function(x){return x==="porridge";}))return false;                     /* a porridge counts only with its grain named: "ragi porridge", not "banana porridge" */
  if(g.every(function(x){return STRICT_RX.test(x);}))return w.join(" ")==="egg roll"||w.some(function(x){return /^(?:kathi|frankie|khakhra|thin|thick|pan|stuffed|tikka|kebab|kabab|seekh|shawarma|kadai|kadhai|tandoori|butter|chilli|chili|chaap)$/.test(x);});
  return true;}                                                                   /* toast, bun, pizza, sandwich, bread with fillings only */
var DISHW=/^(?:khichdi|pulao|poha|idli|idlis|dosa|pasta|noodles)$/;
function plain(part,dish){var w=words(part);return w.length>0&&w.every(function(x){return CORE.test(x)||(dish&&DISHW.test(x));})&&w.some(function(x){return GRAIN_RX.test(x)&&!/^(?:wheat|atta|grain|grains|multigrain)$/.test(x);});}
function isGrain(t){
  var only=/\b([a-z]+)\s+only\b/i.exec(String(t||""));if(only&&!GRAIN_RX.test(only[1].toLowerCase())&&!/\bwith\b|\band\b|,|\+/i.test(String(t).slice(0,only.index)))return false;   /* round 21: "jhal muri masala chana only" is chana */
  var s=" "+attaNorm(String(t||"").replace(/[‘’“”"']/g,"").replace(/[()\[\]]/g," "))+" ";
  s=s.replace(CONDI," ");
  var str0=s;s=s.replace(/\b(fried|fry|crusted|coated|crumbed|dusted|rolled)\s+(in|with)\s+([a-z]+(?:\s+[a-z]+)?)/gi,function(m0,v,pr,o){var ow=words(o),mat=ow.some(function(x){return /^(?:flour|rava|atta|meal|powder|crumbs?|batter|sooji|suji|semolina|maida|oats?)$/.test(x);});
    return ow.length&&ow.every(function(x){return PUREG.test(x)||/^(?:rice|flour|rava|atta|meal|powder|crumbs?|batter)$/.test(x);})&&(mat||(pr.toLowerCase()==="in"&&(ow.some(function(x){return PUREG.test(x);})||COATW.test(words(str0.slice(0,str0.toLowerCase().indexOf(m0.toLowerCase()))).pop()||""))))?v+" ":m0;});   /* "fish fried in rava", "fish fry with rice flour": a coating */
  var lost=false,stand0=standIn(s);   /* "atta-free", "grain-free" are read before the negations are taken out */
  s=s.replace(NEGPOST,function(m,a){if(GRAIN_RX.test(a.toLowerCase()))lost=true;return " , ";});   /* "rice not included" before the single word "not" */
  s=s.replace(NEGPRE,function(m,obj){if(words(obj).some(function(x){return GRAIN_RX.test(x);}))lost=true;return " , ";});
  var stand=stand0||standIn(s);
  if(!lost&&!stand&&madeOf(s)===true)return true;
  var parts=s.split(/\s+(?:and|or|plus|but|with)\s+|[,;+&\/]/),sw=words(s);
  var coatCtx=sw.some(function(x){return COATV.test(x);})&&sw.some(function(x){return COATW.test(x)||MAT_RX.test(x)||VEGW.test(x);});   /* a frying word and a food: a flour in it is the coating */
  if(!stand&&!lost)return parts.some(function(x){return known(x,coatCtx);})||known(s,coatCtx);
  /* a stand-in is named or a grain is left out: only a plain grain on its own counts */
  var comps=s.split(/\s+(?:and|or|plus|but)\s+|[,;+&\/]/);
  return comps.some(function(c){if(!standIn(c))return plain(c,true);return c.split(/\s+with\s+/).some(function(x){return !standIn(x)&&plain(x,false);});});
}
/* What a "skip", "avoid", "not", "instead of" ... applies to: the words after it, up to a preposition, a comma or a conjunction.
   removesGrain(text) is true when such a phrase takes a grain off and nothing that is a grain takes its place. */
var STOPW=/^(?:the|a|an|any|your|all|extra|added|some|this|that|those|these|its|their|it|of)$/;
var BREAKW=/^(?:on|in|for|with|from|to|at|over|into|and|or|but|so|then|if|while|as|by|until|tonight|today|entirely|completely|altogether)$/;
var AWAYW=/\b(?:aside|away|out|for\s+later|for\s+tomorrow|for\s+lunch|for\s+dinner|for\s+another|to\s+go|on\s+the\s+side)\b/;
/* a grain word in a note, ask or portion: "thali" names the whole meal there, not its grain (Critic round 12); carbs and the dosa's crepe count */
function hasGrainWord(x){var w=words(x);return w.some(function(v,i){return (GRAIN_RX.test(v)&&v!=="thali"&&!(v==="corn"&&!/^(?:roti|flour|atta)$/.test(w[i+1]||"")))||/^(?:carbs?|starch|staples?|crepes?)$/.test(v);});}   /* sweet corn is a vegetable here */
function objectAfter(rest){var w=words(rest),out=[];for(var i=0;i<w.length&&out.length<3;i++){if(STOPW.test(w[i])&&!out.length)continue;if(BREAKW.test(w[i])||STOPW.test(w[i]))break;out.push(w[i]);}return out.join(" ");}
/* what is chosen in place of something: the words after "ask for", "use", "order" ... up to the first word that is not a food word */
var LEADV=/^(?:then|ask|asking|for|order|ordering|choose|chose|select|request|get|use|using|have|having|eat|eating|serve|take|add|pick|try|go|opt|prefer|want|them|to|bring|a|an|the|some|please|just|it|you|can|could|should|and|instead)$/;
function lastClause(x){return String(x||"").split(/,|\b(?:but|then)\b/).pop();}
function anyGrainTarget(x){return String(x||"").split(/\b(?:and|or|plus)\b/).some(grainTarget);}   /* "wheat phulkas and red lentils instead of ..." */
function grainTarget(x){var w=words(String(x||""));while(w.length&&LEADV.test(w[0]))w.shift();
  var k=0;while(k<w.length&&(GRAIN_RX.test(w[k])||COMP_RX.test(w[k])))k++;w=w.slice(0,k);return w.length>0&&isGrain(w.join(" "));}
/* the person keeps a portion of their own ("your portion is 150 g", "have one", "you keep 150 g"): sharing the rest is not a removal */
var NOTOF="(?!\\s+(?:of\\s+)?(?:the\\s+)?(?!(?:of|the|"+GRAINT+"|stays?|remains?|is\\s+yours|for\\s+you|left)\\b)[a-z])";
var OWNPART=new RegExp("\\byour\\s+\\d+\\s*g\\b"+NOTOF+"|\\byour\\s+(?:portion|share|serving)\\s+(?:is|of)\\s+\\d+\\s*g\\b"+NOTOF+"|\\byou\\s+(?:keep|have|eat|get|take)\\s+(?:\\d+\\s*g\\s*(?:[.;,!]|$|\\s+(?:with|and|plus)\\b)|\\d+\\s*g\\s+(?:of\\s+)?(?:the\\s+)?(?:"+GRAINT+")\\b|one\\s+(?:small\\s+)?(?:bowl|plate|katori|serving)(?!\\s+of\\s+(?!(?:the\\s+)?(?:"+GRAINT+")\\b)))|\\b(?:have|eat|keep|take)\\s+(?:one|\\d+)(?:\\s+(?:of\\s+)?(?:the\\s+)?(?:"+GRAINT+"))?\\s*(?:[.;,!]|$)|\\b(?:have|eat|keep|take)\\s+(?:one|half(?:\\s+(?:the|a))?|\\d+)\\s+(?:"+GRAINT+")\\b|\\b\\d+\\s*g\\s+(?:is|are)\\s+(?:plenty|enough)|\\b(?:one|two|\\d+)\\s+of\\s+them\\b");   /* round 15-17: an amount of the grain kept; not "one and a half bowls of dal" */   /* round 15: an amount of the grain kept, not "your plate is dal and salad" */
var OWNPART_G=new RegExp("\\b(?:you\\s+)?(?:keep|have|eat|take|reheat|serve)\\s+(?:only\\s+)?\\d+\\s*g\\b(?:\\s+(?:of\\s+)?(?:the\\s+)?(?:"+GRAINT+"))?\\s*(?:[.;,!]|$)|\\b(?:you\\s+)?(?:keep|have|eat|take)\\s+half\\s*(?:[.;,!]|$)");
var SHARE_RX=/\b(?:half|some|part|most|rest|extra|remaining|leftover|excess|share|sharing|other|second)\b|\bfor\s+the\s+(?:family|kids|children|table|others)\b/;   /* a share of the grain set apart */
var ZERO_G=new RegExp("\\b0\\s*(?:g|gm|gms|grams?)\\b(?!\\s+(?:of\\s+)?(?:the\\s+)?(?!(?:of|the|"+GRAINT+")\\b)[a-z])");   /* round 20: "0 g of rice", not "0 g ghee" */
var AMTKEPT=/\b\d+\s*g\b/,AMTGONE=/\b(?:not\s+even|none\s+of(?:\s+the)?|no|drop(?:\s+the)?|skip(?:\s+all)?(?:\s+the)?|without|remove(?:\s+the)?|lose(?:\s+the)?)\s+(?:all\s+)?(?:the\s+)?\d+\s*g\b/;
function keepsAmount0(t){t=String(t).replace(/(?:\u2248|~|\babout|\baround|\bapprox\w*|\broughly)\s*\d+(?:\s*(?:-|to|\u2013)\s*\d+)?\s*g\b/g," ");   /* a menu portion's weight is the dish, not a grain kept */
  if(AMTGONE.test(t)||ZERO_G.test(t))return false;
  /* Rounds 18 and 19: an amount kept is tied to the grain in its sentence. "150 g of rice", "keep it to 150 g", "rice, 150 g", "150 g is
     plenty" keep; "raise the dal to 200 g", "add paneer (100 g)", "you have 150 g dal", "then eat 150 g dal" do not. */
  var SKIP=/^(?:of|the|a|extra|more|cooked|steamed|plain|only|just|is|are|portion|serving|for|you|yourself|me|myself|plenty|enough|yours|mine|tonight|today|each|left|total|keep|have|eat|take|reheat|serve|then|and|to|up|upto|at|most|about|g|grams?|it|them|your|this|that|now)$/;
  var own=false;
  t.split(/[.;!?]/).forEach(function(sen){var re=/\b(\d+)\s*g\b/g,mm;while((mm=re.exec(sen))){
    var pre=sen.slice(0,mm.index),post=sen.slice(mm.index+mm[0].length).split(/[,(]/)[0];
    var nx=words(post).filter(function(x){return !SKIP.test(x);})[0];
    if(nx){if(GRAIN_RX.test(nx)||/^(?:brown|white|red|jowar|millet)$/.test(nx))own=true;continue;}   /* "150 g of rice" / "150 g dal" */
    var pw=words(pre.replace(/\(\s*$/," "));var j=pw.length-1;while(j>=0&&SKIP.test(pw[j])&&!/^(?:it|them)$/.test(pw[j]))j--;
    var seg=pre.slice(Math.max(0,pre.lastIndexOf(","),pre.lastIndexOf(":"),pre.lastIndexOf(" and ")));
    if(/\byour?\b/.test(seg)&&!hasGrainWord(seg)&&!SHARE_RX.test(t))continue;   /* round 20: "skip the rice and you have 150 g", "your portion is 200 g": no share of the grain is named */
    if(j<0){own=hasGrainWord(t)||own;continue;}   /* round 20: "skip the rice; you have 150 g" keeps nothing named */                                  /* "150 g." on its own: the grain of the note */
    if(/^(?:it|them)$/.test(pw[j])||GRAIN_RX.test(pw[j]))own=true;                    /* "keep it to 150 g", "rice, 150 g" */
    else{var lg=-1;pw.forEach(function(x,i){if(GRAIN_RX.test(x))lg=i;});var af=pw.slice(lg+1);
      var other=af.some(function(x,i){if(/^(?:add|added|adding|raise|increase|double|extra|more|stir|replace|swap|instead)$/.test(x))return true;if(!/^(?:have|eat|with|and|plus|get)$/.test(x))return false;
        var k=i+1;while(k<af.length&&/^(?:the|a|an|some|of|your|this|that|eat|have|take|keep|get|then|now)$/.test(af[k]))k++;var y=af[k];return !!y&&!GRAIN_RX.test(y)&&!/^(?:it|them|one|half|rest|portion|serving|slowly|later|now|tonight)$/.test(y);});
      if(lg>=0&&!other&&!(MAT_RX.test(pw[j])||COATW.test(pw[j])||PARTFOOD_W.test(pw[j]))&&!/\b(?:to|upto|up\s+to|by)\s*\(?\s*$/.test(pre))own=true;}}});   /* round 20: "brown rice can go tonight, 150 g" keeps; "have the lobia, 200 g", "skip the rice, add 100 g" do not */   /* "brown rice can go tonight, 150 g" */
  var op=OWNPART.exec(t)||OWNPART_G.exec(t);
  if(op&&/\d\s*g\b/.test(op[0])&&!hasGrainWord(op[0])&&!SHARE_RX.test(t))op=null;   /* round 20: "skip the rice; you have 150 g" says nothing of a share kept */
  return own||!!op||restKept(t);}
/* Round 21: once the note takes the whole grain off ("rice: skip it", "leave out the rice", "the rice goes back in the pot", "no rice"),
   a share, "your 150 g" or "eat the rest" after it does not bring the grain back; only an amount of the grain named outright does
   ("skip the white rice; have 150 g of brown rice"). A keep stated before the removal still counts. */
var PRIORREM=new RegExp("\\b(?:skip|skipping|drop|omit|avoid|remove|ditch|without|leave\\s+(?:it\\s+|them\\s+)?out|cut\\s+(?:it\\s+|them\\s+)?out)\\b(?!\\s+(?:\\d|half|a\\s+(?:third|quarter|little|bit)|some|part|one\\b|two\\b|the\\s+(?:extra|second|other|rest)|\\w+\\s+by\\b|the\\s+\\w+\\s+by\\b))"+
  "|\\bkeep\\s+(?:the\\s+)?(?:[a-z]+\\s+)?(?:"+GRAINT+")\\s+off\\b|\\bno\\s+(?:"+GRAINT+")\\b|\\b(?:"+GRAINT+")\\s+(?:goes\\s+back|is\\s+(?:off|out))\\b"+
  "|\\b(?:"+GRAINT+")\\s*[:?,]\\s*(?:skip|drop|leave|hold|cut|save|pack|box|omit|refrigerate|freeze|store)\\s+(?:it|them)\\b(?!\\s+(?:all\\s+)?(?:to\\b|so\\b|for\\s+(?:\\d|a\\s+few|an?\\s+(?:hour|minute|bit)|ten|five|two|the\\s+(?:end|last|second))|aside\\s+(?:for|to|so)|overnight|in\\s+the\\s+(?:cooker|pot|fridge)\\s+(?:to|for|overnight|so)|warm|on\\s+the\\s+(?:tawa|stove|side)|after|last|first|till|until|slowly))","g");
/* Round 23: "then eat, have, serve or reheat it" keeps the grain in this meal only when the clause ends there, or every word after it is a
   food on the plate, a person at the table or a same-meal word ("with the dal", "with the kids", "after the salad", "last", "hot").
   Any other word ("with nashta", "with your dabba", "after midnight", "with breakfast") holds the note. */
var THEN_FOOD=/^(?:dal|daal|sabzi|sabji|subzi|curry|raita|salad|sambar|rasam|curd|dahi|yogurt|yoghurt|pickle|achar|chutney|papad|kadhi|rajma|chole|chana|paneer|ghee|gravy|soup|veg|vegetables?|veggies|sprouts|egg|eggs|chicken|fish|mutton|tofu|bhaji|bhurji|korma|kurma|poriyal|thoran|stew|main|mains|course|starter|starters|plate|meal|rest)$/;
var THEN_PEOPLE=/^(?:kids|children|family|husband|wife|son|daughter|guests?|mother|father|parents|mom|mum|dad|everyone|us|others|table)$/;
var THEN_SAME=/^(?:last|first|slowly|hot|warm|now|right|straight|away|immediately|together|too|also|fresh|then)$/;
var CUR_SLOT="";
function thenKeeps(t){
  /* Round 25. The note before "then" says how the grain was set apart: after a storing verb (save, pack, freeze, store, box, wrap ...)
     or a removal (skip, drop, no) it is never eaten at this meal; after "set it aside", "keep it aside" or "hold it" the words after
     "then" must name a food on the plate or "last", "first", "slowly"; "leave it, then eat it" keeps as it is. The first sentence after
     "then" is read clause by clause with the allow-list; any later sentence holds the note only if it names a meal, a time or a store. */
  var re=new RegExp("(?:^|\\s)then\\s+(eat|have|reheat|serve)\\s+(?:it|them|the\\s+(?:"+GRAINT+")|\\d+\\s*g\\s+(?:of\\s+)?(?:the\\s+)?(?:"+GRAINT+"))\\b([\\s\\S]*)$"),m=re.exec(t);
  if(!m)return false;
  var before=t.slice(0,m.index);
  if(/\b(?:pack|packed|freeze|frozen|store|stored|refrigerate|box|boxed|parcel|wrap|tiffin|send|give|skip|drop|omit|remove|avoid|no)\b/.test(before))return false;
  /* round 26: a later meal, time or store named before "then" ("set it aside for tomorrow's lunch", "keep it for your tiffin",
     "put it in a container") sends the grain away; "for now", "for a few minutes", "till the end", "on the side" do not */
  var bf=before.replace(/\bfor\s+(?:now|a\s+(?:few\s+)?(?:minutes?|mins?|moment|bit|while)|\d+\s*(?:minutes?|mins?)|the\s+end(?:\s+of\s+the\s+meal)?)\b/g," ").replace(/\b(?:till|until)\s+(?:the\s+end|you\s+finish[a-z\s]*)/g," ");
  if(/\b(?:breakfast|lunch|dinner|supper|brunch|tomorrow|tomorrows|later|evening|morning|night|tonight|tiffin|dabba|snack|next|another|weekend|week|day|fridge|container|box|freezer|kids|family|husband|wife|guests?|away|home)\b/.test(bf))return false;
  /* round 27: the words before "then" must all be a wait within the meal; any other word ("overnight", "for your son", "for office",
     "in a steel dabba", "chill it", "kal ke liye") holds the note */
  var bs=bf.split(/[.!?]/).filter(function(x){return /[a-z]/.test(x);});var bfs=bs.length?bs[bs.length-1]:"";   /* the sentence the "then" belongs to, not the change's title */
  if(/\b\d+\b(?!\s*(?:min|mins|minutes?)\b)/.test(bfs)||/\b(?:second|next|another|other|2nd)\s+meal\b|\b(?:after|post)\s+(?:the\s+|this\s+|your\s+)?(?:meal|dinner|lunch|breakfast)\b/.test(bfs))return false;   /* "till 7", "4 hours", "the second meal" */
  if(words(bfs).some(function(y){return !(GRAIN_RX.test(y)||/^(?:leave|set|keep|hold|save|let|put|move|push|place|it|them|the|a|an|aside|side|on|back|for|now|few|minutes?|mins?|min|moment|bit|while|till|until|end|of|meal|you|finish|finished|finishing|eat|eating|first|to|cool|cools|rest|plate|and|so|warm|covered|cover|lid|in|pot|pan|kadai|cooker|bowl|serving|dish|your|brown|white|red|plain|just|little|tawa|stove|flame|griddle|gas|counter|table|after|while|salad|second|half|is|are|done|sit|stand|rest|\d+)$/.test(y)||THEN_FOOD.test(y)||PARTFOOD_W.test(y)||MAT_RX.test(y)||VEGW.test(y)||COATW.test(y));}))return false;
  var loose=!/\bleave\s+(?:it|them)\b/.test(before)&&!/\b(?:cool|cools|warm|covered|\d+\s*(?:min|mins|minutes?)|a\s+(?:few\s+)?minutes?)\b/.test(bfs);   /* round 29: "let it cool for 10 minutes, then have it" */   /* "set it aside", "keep it aside", "hold it": an anchor is needed */
  if(m[1]==="reheat"&&loose)return false;
  var parts=m[2].replace(/\brest\s+of\s+(?:the\s+)?(?:plate|meal|thali|food)\b/g,"plate").split(/[.!?\n;]/),first=parts[0],later=parts.slice(1).join(" ");
  if(/\b(?:breakfast|lunch|dinner|supper|brunch|tomorrow|tomorrows|later|evening|morning|night|tonight|tiffin|dabba|snack|tea|chai|next|another|weekend|week|day|monday|tuesday|wednesday|thursday|friday|saturday|sunday|pack|freeze|store|fridge|box)\b|\b(?:goes|go|put|send)\s+(?:it\s+|them\s+)?(?:back|in|into|to)\b|\bback\s+(?:in|into|to)\b|\b(?:for|to)\s+(?:the\s+)?(?:kids|family)\b|\b(?:kids|children|family|husband|wife|son|daughter|guests?|others|maid|someone|somebody|mother|father|mom|dad)\b|\b(?:share|give|hand|return|pass)\s+(?:it|them)\b/.test(later))return false;   /* round 31: someone else has it */
  var anchor=!loose,clauses=first.split(/[,;]/);
  for(var c=0;c<clauses.length;c++){var w=words(clauses[c]),mode="",needFood=false;
    for(var k=0;k<w.length;k++){var x=w[k];
      if(/^(?:the|your|my|a|some|his|her|our|of|and|plus|it|them|eat|have|serve|reheat|g|gm|grams?|\d+)$/.test(x))continue;
      if(x==="with"||x==="beside"){mode="with";continue;}if(x==="next"&&w[k+1]==="to"){mode="with";k++;continue;}if(x==="after"||x==="before"){mode="after";needFood=true;continue;}
      if(x==="at"&&CUR_SLOT&&w[k+1]===CUR_SLOT){k++;anchor=true;continue;}   /* "then eat it at dinner" at dinner */
      if(/^(?:milk|tea|chai|coffee|rest)$/.test(x))return false;
      if(/^(?:last|first|slowly|together)$/.test(x)&&mode!=="after"){anchor=true;continue;}
      if(THEN_SAME.test(x)&&mode!=="after")continue;
      if(THEN_FOOD.test(x)||MAT_RX.test(x)||COATW.test(x)||VEGW.test(x)||PARTFOOD_W.test(x)){needFood=false;anchor=true;continue;}
      if(THEN_PEOPLE.test(x)&&mode==="with"){anchor=true;continue;}
      return false;}
    if(needFood)return false;}
  return anchor;}
function grainCanon(y){return /^(?:rice|chawal|bhaat|bhat|basmati|sadam|annam)$/.test(y)?"rice":/^(?:rotis?|phulkas?|fulkas?|chapatis?|chapathis?|chappatis?|chapattis?|rotlis?|rutis?)$/.test(y)?"roti":y.replace(/s$/,"");}   /* round 23: rotis, phulka and chapati are one roti; chawal and bhaat are rice */
function sameGrain(a,b){var q=function(x){return words(x).filter(function(y){return GRAIN_RX.test(y)||/^(?:white|brown|red|refined|polished|maida|jowar|millet|ragi|bajra|tandoori|butter|plain|jeera)$/.test(y);}).map(grainCanon);},qa=q(a),qb=q(b);
  return qb.length>0&&qb.some(function(y){return qa.indexOf(y)>=0&&!/^(?:white|brown|red|refined|polished|maida|jowar|millet|ragi|bajra|tandoori|butter|plain|jeera)$/.test(y);})&&!qb.some(function(y){return qa.indexOf(y)<0&&/^(?:white|brown|red|refined|polished|maida|jowar|millet|ragi|bajra|tandoori|butter|plain|jeera)$/.test(y);});}
function priorRemoval(s){var re=new RegExp(PRIORREM.source,"g"),m;while((m=re.exec(s))){var pre=words(s.slice(0,m.index)).slice(-3).join(" ");
    if(/\b(?:half|most|some|part|rest|remaining|leftover|extra|excess|second|other|one)\b/.test(pre+" "+m[0].split(/\s+/).slice(0,3).join(" ")))continue;   /* "the extra rice goes back to the kitchen" is a part */
    if(/\b(?:after|once|when)\s+you\b/.test(s.slice(m.index).split(/[.;]/)[0]))continue;   /* "rice goes back to the pot after you take 150 g" */
    return m;}return null;}
function keepsAmount(t){var s=String(t||"").toLowerCase();
  if(AMTGONE.test(s)||ZERO_G.test(s)||new RegExp("\\b(?:none\\s+of|not\\s+(?:even\\s+)?(?:one|a)\\s+(?:bit|grain|spoon)|zero\\s+(?:"+GRAINT+"))\\b").test(s))return false;   /* round 22: read on the whole note */
  var pr=priorRemoval(s);if(!pr)return keepsAmount0(s);
  var bef=s.slice(0,pr.index),GQ=function(x){return words(x).filter(function(y){return GRAIN_RX.test(y)||/^(?:white|brown|red|refined|polished|maida|jowar|millet|ragi|bajra)$/.test(y);}).map(grainCanon);};
  if(/\b(?:keep|have|eat|take|your|yours|you)\b/.test(bef)&&keepsAmount0(bef)){var rc=GQ(s.slice(pr.index).split(/[.;,?!]/)[0]),bc=GQ(bef);
    if(rc.length&&!rc.some(function(x){return bc.indexOf(x)>=0&&!/^(?:white|brown|red|refined|polished|maida|jowar|millet|ragi|bajra)$/.test(x);}))return true;}   /* round 23: "have 150 g rice; skip the rice and the roti" removes the rice */   /* round 22: "have 150 g brown rice; skip the white rice"; not "rice was 150 g; skip it" */
  return !ZERO_G.test(s)&&new RegExp("\\b\\d+\\s*g\\s+(?:of\\s+)?(?:the\\s+)?(?:brown\\s+|white\\s+|red\\s+|jowar\\s+|millet\\s+)?(?:"+GRAINT+")\\b").test(s.slice(pr.index));}
/* round 20: "eat the rest" keeps the grain only after a share of it is set apart ("pack half the rice; eat the rest", "leave 50 g for the
   family; eat the rest"); "rice: skip it; eat the rest" and "the rest of the chole" do not */
function restKept(t){var m=new RegExp("\\b(?:eat|have|keep)\\s+the\\s+rest\\b(?!\\s+of\\s+(?:the\\s+)?(?!(?:"+GRAINT+")\\b)[a-z])").exec(t);if(!m)return false;
  return new RegExp("\\b(?:(?:leave|give|send|pack|save|keep|share|set\\s+aside|put\\s+aside|box)\\s+\\d+\\s*g|(?:half|some|part|most|a\\s+(?:little|bit|third|quarter)|one|two|the\\s+(?:extra|second|other))\\s+(?:(?:of\\s+)?(?:the\\s+)?(?:[a-z]+\\s+)?(?:"+GRAINT+"|it|them)\\b|(?:for|to|back|aside|away)\\b))").test(t.slice(0,m.index));}
var PARTFOOD_W=/^(?:dal|daal|sabzi|sabji|salad|raita|curd|dahi|soup|sambar|rasam|kadhi|rajma|chole|chana|paneer|vegetables?|veggies|veg|sprouts|fruit|milk|eggs?|chicken|fish|mutton|tofu)$/;
function partOf(x){return new RegExp("\\b(?:half|most|some|part|rest|remaining|leftover|extra|excess|remainder|second|other|one|a\\s+single)\\s+(?:of\\s+)?(?:the\\s+)?(?!(?:thali|meals?)\\b)(?:"+GRAINT+")\\b").test(x);}   /* round 20: "the rest of the thali" is the meal, not a part of the grain */
var RMVERB=/^(?:leave|left|leaving|keep|kept|keeping|hold|held|holding|take|took|taken|put|set|move|moved|pack|packed|push|pushed|save|saved|cut|send|sent|give|gave|lay|clear|throw|toss|scrape|serve|served|bring|brought|let|ask|share|sharing|box|boxed|parcel|freeze|refrigerate|store|stored)$/;
function removesGrain(text){
  /* Critic rounds 10 to 12. With diabetes a one-tap note, menu portion or ask that takes the grain off holds the change or order back. The
     model also declares the grain left after each change and the grain in each order (declaredGrain, grain_grams_after, grain_made_of); this
     reader is the check on its words.
     1. A restriction leaves the grain out even when no grain is named: "just the rajma", "the chole alone", "pick out the chicken", "only".
        An amount of the grain is not a restriction: "2 rotis only", "two rotis are enough", "1 dosa with its potato filling".
     2. Where a grain is named, a removal counts only when what it applies to is a grain: "skip the roti", "leave off the khichdi", "keep the
        rice and rotis in the kitchen", "the roti can wait". "Leave the butter off the roti", "the papad left out", "tandoori roti instead of
        naan", "choose jowar roti over white rice" keep the grain. */
  var t=" "+String(text||"").toLowerCase().replace(/[‘’“”"']/g,"").replace(/\bdon\s*t\b|\bdont\b/g,"do not").replace(/\b(?:off|out\s+of)\s+(?:the\s+)?(?:tawa|tava|stove|heat|flame|fire|pan|griddle|gas|hob|cooker|pressure\s+cooker|pot|oven|tandoor|kadai|kadhai|fridge|steamer)\b/g,"from the stove")
    .replace(/\b(?:each\s+and\s+every|every\s+single|every|each)\s+(?:single\s+|last\s+)?(?:bit|grain|piece|spoon|spoonful|morsel)\s+of\b/g,"all of").replace(/\bnot\s+(?:even\s+)?(?:one|a|a\s+single)\s+(?:single\s+)?(?:bit|grain|piece|spoon|spoonful|morsel)\s+of\b/g,"none of").replace(/\bnot\s+(?:even\s+)?a\s+bit\b/g,"none").replace(/\bone[\s-]+(third|quarter|fourth)\b/g,"a $1").replace(/\s*-+>\s*/g," with ").replace(/\bover\s+(?:dinner|lunch|breakfast|the\s+meal|this\s+meal)\b/g,"at dinner").replace(/\b(?:do\s+not|not)\s+bother\s+(?:with|about)\b/g,"skip")
    .replace(/\bin\s+(?:the\s+|your\s+)?([a-z]+)\s+place\b/g,function(m0,x){var y=GRAIN_RX.test(x)?x:x.replace(/s$/,"");return GRAIN_RX.test(y)?"in place of the "+y:m0;}).replace(/\bnot\s+(?:on\s+(?:its|their)\s+own|alone|by\s+(?:it|them)sel(?:f|ves)|only)\b/g," ")+" ";   /* "with curd, not on its own" */
  var SEASON="(?:season\\w*|spic\\w*|temper\\w*|flavou?r\\w*|tadka|cumin|jeera|hing|asafoetida|salt|turmeric|pepper|ginger|garlic|chilli\\w*|herbs?|masala|coriander|mint|lemon|oil|ghee|butter)";
  var AMOUNT="(?:\\d|one|two|three|a\\s+little|a\\s+few|half|lightly|mild|a\\s+pinch|a\\s+dash|a\\s+squeeze|a\\s+teaspoon|minutes?|mins?)";
  /* 1. restrictions */
  var r=t.replace(new RegExp("\\b(?:only|just)\\s+(?:with\\s+|using\\s+|of\\s+)?"+AMOUNT+"[^,.;]*","g")," ")
         .replace(new RegExp("\\b(?:\\d+|one|two|three|four|a|an|half|a\\s+single|single)\\s+(?:[a-z]+\\s+){0,2}?(?:"+GRAINT+")\\s+(?:only|(?:is|are)\\s+(?:enough|plenty|sufficient)|will\\s+do)\\b","g")," ").replace(/\b(?:one|two|three|\d+)\s+only\b/g," ")   /* "2 rotis only" */
         .replace(new RegExp("\\b"+SEASON+"\\b(?:\\s+(?:and|with|,)?\\s*[a-z]+){0,3}\\s+only\\b","g")," ")
         .replace(new RegExp("\\b(?:using|made|keeping|seasoned|spiced|tempered|flavou?red)\\s+(?:with\\s+)?only\\b","g")," ")
         .replace(new RegExp("\\bonly\\s+(?:with\\s+|using\\s+)?(?:[a-z]+\\s+){0,2}"+SEASON+"\\b","g")," ");
  r=r.replace(/\b(?:cut|remove|take|drop|scoop|lift|leave|skip|trim)\s+(?:out\s+|away\s+)?\d+\s*g\b[^.;,]*/g," ");   /* "cut 50 g rice from the plate": a part, not a restriction */

  if(/\b(?:only|just\s+the|just\s+(?:eat|have)|alone|on\s+(?:their|its)\s+own|by\s+(?:it|them)sel(?:f|ves)|nothing\s+else|that\s+is\s+all|thats\s+all|whole\s+(?:dinner|lunch|meal|plate|breakfast)|(?:are|is|make|makes)\s+(?:the\s+)?(?:dinner|lunch|meal|breakfast)|(?:are|is)\s+enough|pick\s+out|picked\s+out|from\s+the\s+(?:top|thali|plate))\b/.test(r))return true;
  var rf=r.replace(/\b(?:stuffed\s+)?with\s+(?:the\s+|its\s+|a\s+)?(?:potato|aloo|masala|bhaji|paneer|veg|vegetable)\s+(?:filling|stuffing)\b|\b(?:the\s+)?(?:potato|aloo|masala|bhaji|paneer|veg|vegetable)\s+(?:filling|stuffing)\s+inside\b/g," ");
  if((/\b(?:potato|aloo|masala|bhaji)\s+(?:filling|stuffing)\b/.test(rf.split(/[,.;]/)[0]+" ")||/\b(?:the|eat|just|only)\s+(?:the\s+)?(?:potato|aloo|masala|bhaji|paneer|veg|vegetable)\s+(?:filling|stuffing)\b/.test(rf))&&!hasGrainWord(rf))return true;   /* the filling as what is eaten; "1 piece, potato filling" describes the dish */   /* "the potato filling and sambar"; "1 dosa with potato filling" is the dish */
  /* "fill up on paneer and palak instead": "instead" with nothing named as replaced takes the plate's grain */
  if(!hasGrainWord(t))return /\binstead\b(?!\s+of)/.test(t)&&!/\b(?:skip\w*|drop\w*|no|not|without|less|swap\w*|replac\w*|remov\w*|avoid\w*|cut|reduc\w*|leave|hold|omit\w*|rather)\b/.test(t);
  /* 2. a grain named with an absence word */
  var u=t.replace(new RegExp("\\bcut\\b(?:(?!\\b(?:and|then|plus)\\b)[^.;,])*?\\b(?:to|by|down|half|third|quarter|back)\\b","g")," ");   /* "cut the rice to 70 g" makes less, it keeps the grain */
  /* a removal of part of the grain keeps the grain ("drop half a phulka", "swap 40 g of rice for ...", "replace a third of the rice") */
  u=u.replace(new RegExp("\\b(?:drop|reduce|cut|lower|trim|lessen)\\s+(?:the\\s+)?(?:"+GRAINT+")\\s+by\\s+[^.;,]*","g")," ").replace(/\b(?:leave|keep|save|set|send)\s+(?:aside\s+)?\d+\s*g\b/g," ");   /* "drop the rice by 50 g", "leave 50 g rice for the family": a part */
  u=u.replace(/\b(?:drop\w*|swap\w*|trade|replace\w*|skip\w*|remove\w*|reduce\w*|cut|leave)\s+(?:down\s+)?(?:to\s+(?:one|a\s+single|1)\b|half\b|a\s+(?:third|quarter|fourth|little)\b|\d+\s*(?:g|grams?)\b|(?:ten|twenty|thirty|forty|fifty|sixty|seventy|eighty)\s+grams?\b)[^.;,]*/g," ");
  /* a swap or "instead of" whose other side is a grain keeps the grain */
  var sw=/\b(?:swap|swapping|replace|replacing|exchange|trade|switch)\b([^.;?!]*?)\b(?:for|with|to|into)\b([^.;?!]*)/.exec(u);
  var nf=/\bno\s*[,:]\s*(?:for|with|use|try|have|make\s+it)\b([^.;?!]*)/.exec(t);   /* "swap the khichdi for brown rice? no, for lettuce cups" */
  if(nf&&!anyGrainTarget(nf[1]))return true;
  if(sw){var tgt=sw[2].split(/,|\b(?:then|if|and\s+(?:skip|drop|avoid|leave))\b/)[0];if(grainTarget(tgt.split(/\b(?:and|but|then)\b/)[0])||!hasGrainWord(sw[1]))u=u.replace(sw[0]," "+sw[2].slice(tgt.length));else return true;}   /* the grain swapped for something that is not a grain */
  var io=/([^.;?!]*)\b(?:instead\s+of|in\s+place\s+of|rather\s+than)\b([^.;,?!]*)/.exec(u);
  if(io){if(anyGrainTarget(lastClause(io[1]))||!hasGrainWord(io[2]))u=u.replace(io[0]," ");else return true;}
  var ov=/\b(?:choose|chose|prefer|pick|opt\s+for|go\s+for|select)\b((?:\s+[a-z0-9-]+){1,5}?)\s+over\b([^.;,?!]*)/.exec(u);   /* "choose a salad over the khichdi" */
  if(ov){if(anyGrainTarget(lastClause(ov[1]))||!hasGrainWord(ov[2]))u=u.replace(ov[0]," ");else return true;}
  /* a removal word counts when what it applies to is a grain ("no reheating", "skip cooking the bhurji", "without black pepper" stay) */
  var OBJV=/\b(no|not|never|without|skip\w*|avoid\w*|drop\w*|remov\w*|omit\w*|ditch\w*|forgo|forget|lose|minus|sans|exclud\w*|zero|save|leave|hold|cut|pack|box|parcel|store|freeze|send|refrigerate|wrap|give(?!\s+up\b)|tiffin|set(?=\s+(?:it|them)\s+aside)|keep(?=\s+(?:it|them)\b)|let(?=\s+(?:it|them)\b)|chill|kal(?=\s+ke\s+liye)|put(?=\s+(?:it|them)\s+(?:in|into|away)\b(?!\s+(?:the\s+)?(?:pot|pan|kadai|cooker)\b))|pass\s+on|give\s+up|do\s+without|go\s+without|do\s+away\s+with|rule\s+out|take|bin|shelve|cancel|return|scrap|chuck|discard|none|nope|nah)\b/g,hit=false,VERB=/^(?:eat|eating|serve|serving|bring|have|having|take|add|include|order|use|put|give|cook|cooking|make|making|try|to|be|any|the|a|an|your|all|extra|added|some|this|that|it|of|on|in|too|much|more)$/;
  u.replace(OBJV,function(m0,v,off,str){var rest=str.slice(off+m0.length).split(/[.;,?!]/)[0],w=words(rest),o=[],pre=str.slice(0,off);
    if(/[,;:?]\s*(?:but\s+|so\s+|and\s+)?$/.test(pre)){var seg0=pre.replace(/[,;:?]\s*(?:but\s+|so\s+|and\s+)?$/,"").split(/[.!;]/).pop(),before=/^\s*(?:about\s+)?\d+\s*g\s*$/.test(lastClause(seg0))?seg0:lastClause(seg0),first=w.filter(function(x){return !/^(?:the|a|an|for|at|this|that|thanks|thank|you|please|at|all|really|more)$/.test(x);})[0]||"";
      if(hasGrainWord(before)&&/^(?:leave|cut|take|drop|skip|hold|save|pack|box|parcel|store|freeze|send|refrigerate|wrap|give|tiffin|keep|set|put|chill|let)$/.test(v)&&/^\s*(?:it|them)\b/.test(rest)){
        /* round 28: when "then eat/have/serve/reheat it" follows, thenKeeps() alone decides ("keep it 4 hours, then eat it" holds);
           "keep it" or "let it" with no "then" waits only for a short, named wait ("keep it warm", "let it cool") */
        if(new RegExp("\\bthen\\s+(?:eat|have|reheat|serve)\\s+(?:it|them|the\\s+(?:"+GRAINT+"))\\b").test(t)&&!keepsAmount(t)){if(!thenKeeps(t)){hit=true;}return m0;}
        if(/^(?:keep|let)$/.test(v)){if(keepsAmount(t)||/^\s*(?:it|them)\s+(?:warm|hot|covered|soft|aside\s+for\s+(?:a\s+(?:few\s+)?)?(?:\d+\s*)?(?:minutes?|mins?|moment)|aside\s+for\s+the\s+[a-z]+\s+to\s+cool|(?:aside\s+)?(?:to|so\s+it)\s+(?:cool|cools|rest|steam)|cool|rest\s+(?:for\s+)?(?:a\s+(?:few\s+)?)?(?:\d+\s*)?(?:minutes?|mins?|moment)|to\s+\d+\s*g)\b/.test(rest))return m0;hit=true;return m0;}
        if(!/^\s*(?:it|them)\s+(?:a\s+(?:stir|mix|toss|minute|few|moment|rest)\b|\d+\s*(?:min|mins|minutes?|secs?|seconds?)\b|aside\s+(?:for|while)\s+the\s+[a-z]+\s+(?:to|cools?)\b|after|last|first|next|second|with|warm|soft|into|in\s+(?:half|a\s+cloth|quarters)|on\s+the\s+side|for\s+(?:the\s+)?(?:end|last|second)|(?:aside\s+|out\s+(?:on\s+the\s+counter\s+)?)?(?:to|so\s+it)\s+(?:cool|rest|set|soak|steam|warm|cools)|aside\s+for\s+(?:an?\s+)?(?:hour|few|\d))/.test(rest)&&!keepsAmount(t)&&!thenKeeps(t)&&
          !(/^(?:take|have|eat)$/.test(v)&&/^\s*(?:it|them)\s+on\s+the\s+side/.test(rest))||/^\s*(?:it|them)\s+(?:with|to)\s+(?:the\s+|your\s+|my\s+)?(?:kids|children|family|husband|wife|son|daughter|guests?|others|maid|neighbou?r|friend|leftovers)\b/.test(rest)||(/^(?:leave|save|hold)$/.test(v)&&/^\s*(?:it|them)\s+on\s+the\s+side/.test(rest))){hit=true;return m0;}
        return m0;}   /* "rice? leave it for now", "rice, cut it out"; not "rice: take it after the salad", "leave it to cool, then eat 150 g" */
      if(/\b(?:not\s+even|none\s+of(?:\s+the)?|no)\s+\d+\s*g\b/.test(m0+rest)&&hasGrainWord(before)){hit=true;return m0;}   /* "rice, not even 50 g" */
      if(/\b(?:more\s+than|over|beyond|above|upto|up\s+to|at\s+most|max(?:imum)?)\s+\d+|^\s*(?:only\s+)?\d+\s*g\b/.test(rest))return m0;   /* "rice, not for me more than 150 g": an amount */
      if(hasGrainWord(before)&&(!first||/^(?:tonight|today|now|time|needed|wanted|required|necessary|again|anymore|yet|dinner|lunch|breakfast|day|meal|thanks|thank|please|way|chance|more|thx|sorry|ever|me|us|myself|mine)$/.test(first))){hit=true;return m0;}   /* "khichdi, not tonight", "rice, no thanks", "roti, skip" */
      if(hasGrainWord(before)&&anyGrainTarget(before)&&(hasGrainWord(rest)||/^(?:white|brown|refined|maida|polished)$/.test(first))&&!sameGrain(before,rest))return m0;}   /* round 22: "rice 150 g; no rice" is not one grain for another */   /* "tandoori roti, not butter naan", "rice, not white": one grain for another */
    if(/^(?:pack|box|parcel|store|freeze|send|refrigerate|wrap|give|tiffin|keep|set|put|chill|let)$/.test(v))return m0;
    if(v==="kal"&&hasGrainWord(str)){hit=true;return m0;}   /* round 27: "rice: kal ke liye rakh do" */   /* round 20: these are read here only as "rice: pack it"; the send-away rules below read the rest */
    if(/^\s*(?:it|them|that|those)\b/.test(rest)&&!/^(?:take|cut|save|leave|hold)$/.test(v)){hit=true;return m0;}   /* "skip it" after a grain is named */
    for(var i=0;i<w.length&&o.length<3;i++){if(VERB.test(w[i])&&!o.length)continue;if(BREAKW.test(w[i])&&w[i]!=="for")break;if(w[i]==="for"){if(!o.length)continue;break;}o.push(w[i]);}
    if(/^(?:leave|hold|save|take|cut)$/.test(v)){if(hasGrainWord(o.join(" "))&&!/^(?:off|out|aside|away|back|in)$/.test(o[0]||"")&&v!=="take"&&
      !/\b(?:to\s+(?:rest|cool|steam|set|soak|settle|stand|thicken)|for\s+(?:\d+|a\s+few|five|ten|two|three)\s*(?:min|mins|minutes?|secs?|seconds?)\b|while\b|so\s+(?:it|they)\b|until\s+(?:it|they)\b)/.test(rest))hit=true;return m0;}   /* "leave the rice to rest for 5 minutes" is cooking */   /* their particles are read below */
    if(hasGrainWord(o.join(" "))||/^(?:need|tonight|today|now|thanks|please)$/.test(w[0]||"")||/^(?:it|them|that|those)$/.test(o[0]||""))hit=true;return m0;});
  if(hit)return true;
  if(/\b(?:skip|drop|leave|remove|cut|lose|ditch)\s+(?:the\s+)?(?:whole|entire|full)\s+(?:portion|serving|thing|lot|bowl|plate)\b/.test(u)||/\b(?:skip|drop|leave|remove|cut|lose|ditch|omit|avoid)\s+(?:all\s+of\s+(?:it|them)|(?:it|them)\s+all)\b(?!\s+(?:to|until|till|aside|out\s+to)\b)/.test(u)||ZERO_G.test(u))return true;   /* "rice: skip the whole portion", "skip all of it", "rice 0 g" */
  if(/\b(?:drop|skip|remove|cut|lose|leave)\s+(?:all\s+(?:the\s+)?|the\s+(?:all\s+)?)\d+\s*g\b(?!\s+(?:of|more|less|extra))/.test(u)&&!/\bto\s+\d+\s*g\b/.test(u))return true;   /* "rice: drop the 150 g", "skip all 150 g" (a grain is named) */
  /* off, out, aside, away, back: what they apply to is the object between the verb and the word ("keep the khichdi off the plate", "leave the
     butter off the roti"), or after it ("leave out the papad"), or before "to be ... " ("the chawal to be left off") */
  var cl=u.split(/[.;,?!]|\b(?:but|then)\b/);
  for(var c=0;c<cl.length;c++){var w=words(cl[c]);
    for(var i=0;i<w.length;i++){if(!/^(?:off|out|aside|away|back)$/.test(w[i]))continue;
      if(/^(?:to\s+(?:rest|cool|settle|stand|soak|steam|set|warm)|while|for\s+(?:a\s+few|\d+|five|ten|two|three)\s+min)/.test(w.slice(i+1).join(" ")))continue;   /* "set the khichdi aside to rest" */
      var j=i-1,between=[];while(j>=0&&i-j<=5&&!RMVERB.test(w[j])){between.unshift(w[j]);j--;}
      if(j<0||!RMVERB.test(w[j])){                                                  /* no removal verb: "khichdi off the menu", "khichdi out, paneer in" */
        if(between.length&&hasGrainWord(between.slice(-2).join(" "))&&between.every(function(x){return GRAIN_RX.test(x)||COMP_RX.test(x)||STOPW.test(x);}))return true;
        continue;}                                                                  /* "spread the khichdi out to cool" is not a removal */
      if(!between.length&&j>0&&/^(?:be|is|are|being|been|got|get|gets|was|were)$/.test(w[j-1])){var pv0=cl[c].match(/([a-z ]+?)\s+(?:to\s+be|is|are|be|being|been|gets?|got|was|were)\s+[a-z]+\s+(?:off|out|aside|away|back)\b/);
        if(pv0&&hasGrainWord(objectAfter(pv0[1].split(/\b(?:for|ask|them|to)\b/).pop())))return true;continue;}   /* "the butter to be kept off the pav" */
      if(!between.length&&j>0&&hasGrainWord(w[j-1]))return true;                   /* "khichdi set aside" */
      between=between.filter(function(x){return !STOPW.test(x);});
      var obj=between.join(" ");
      if(!obj){var a=[];for(var k=i+1;k<w.length&&a.length<3;k++){if((STOPW.test(w[k])||/^(?:on|of)$/.test(w[k]))&&!a.length)continue;if(BREAKW.test(w[k])||/^(?:completely|please)$/.test(w[k]))break;a.push(w[k]);}obj=a.join(" ");}
      if(!obj){var pv=cl[c].match(/([a-z ]+?)\s+(?:to\s+be|is|are|be|being|gets?|got)\s+[a-z]+\s+(?:off|out|aside|away|back)\b/);obj=pv?objectAfter(pv[1].split(/\b(?:for|ask|them|to)\b/).pop()):"";}
      if(hasGrainWord(obj)&&!partOf(obj+" "+cl[c])&&!keepsAmount(t))return true;}}   /* "send half the rice back; you keep half" */
  /* a grain kept for later, sent elsewhere or left to wait: "pack the roti for tomorrow", "the roti can wait", "let the roti go" */
  /* round 29: only the sentence that "then eat it" keeps is excused; a send-away clause in another sentence still counts */
  var thenSen=thenKeeps(t)?(t.split(/[.;!?]/).filter(function(z){return /\bthen\s+(?:eat|have|reheat|serve)\b/.test(z);})[0]||""):"";
  for(c=0;c<cl.length;c++){var x=cl[c];if(!hasGrainWord(x))continue;if(thenSen&&x.trim()&&thenSen.indexOf(x.trim())>=0)continue;
    if(/\b(?:separate\s+box|doggy\s+bag|boxed\s+(?:up|separately|for|to)|packed\s+up|parcel(?:led|ed)?|take\s+(?:it\s+|them\s+)?home|for\s+the\s+(?:table|family|kids|children|others)|to\s+share\s+(?:at\s+the\s+table|with\s+(?:the\s+)?(?:table|family|kids|children|others))|to\s+(?:the\s+)?(?:kids|children|family|others)|someone\s+else|somebody\s+else|off\s+the\s+(?:menu|order|list|bill)|another\s+time|a\s+(?:rest|break)(?!\s+(?:for\s+(?:\d+|a\s+few|five|ten|two|three|a\s+couple\s+of)\s*(?:min|mins|minutes?|secs?|seconds?)\b|between))|take\s+a\s+break\s+from)\b/.test(x)&&!keepsAmount(t)&&!partOf(x)&&!/\b(?:cook|cooks|cooked|soak|soaked|make|made|prepare|prep|boil|steam|knead|roast|ferment|batch)\b/.test(x))return true;
    var gm=/\b(?:goes|(?:can|could|should|may|will|must)\s+go|(?:is|are)\s+(?:off|out))\b(.*)$/.exec(x)||new RegExp("\\b(?:"+GRAINT+")\\s+go\\b(.*)$").exec(x);
    if(gm&&/^\s*(?:$|completely|entirely|altogether|for\s+good|for\s+(?:now|this|tonight|today|dinner|lunch|breakfast|a\s+while|a\s+week|\d+\s+days?|(?:two|three|a\s+few|few)\s+days|the\s+(?:day|night|evening|week|weekend|meal|rest))|this\s+(?:time|meal|evening|week|morning|afternoon)|tonight|today|away|off\s*$|unserved|untouched|uneaten|back\s+(?:in|into|to)\s+(?:the\s+)?(?:pot|kitchen|box|fridge|cooker|container|tiffin|counter)|back\s+(?:unserved|untouched|uneaten)|back\s*$|(?:in|into)\s+(?:the\s+)?(?:fridge|tiffin|box|freezer|container|bin)|to\s+(?:the\s+)?(?:fridge|kitchen|box|family|kids|table|others|freezer)|to\s+(?:your|the|my|his|her)\s+(?:husband|wife|son|daughter|kids|children|family|guests?|mother|father|parents|brother|sister|maid|neighbour|neighbor|friend)|off\s+the|(?:out\s+)?of\s+(?:the|this|my|your)\s+(?:plate|order|menu|meal|table|thali|dinner|lunch|breakfast)|(?:till|until)\s+(?:tomorrow|the\s+weekend|later|next|breakfast|lunch|dinner)|the\s+(?:plate|table|menu|order))/.test(gm[1])&&
       !new RegExp("\\b(?:half|most|some|part|rest|remaining|leftover|extra|excess|remainder|second|other|one)\\s+(?:of\\s+)?(?:the\\s+)?(?!(?:thali|meals?)\\b)(?:"+GRAINT+")\\b").test(x)&&!(/\bfridge\b/.test(x)&&/\b(?:reheat|cool|chill|hour|minutes?)\b/.test(t))&&!keepsAmount(t)&&!partOf(x)&&
       !/^\s*for\s+(?:the\s+|a\s+|some\s+)?(?:brown|red|white|jowar|millet|ragi|bajra|multigrain|whole|tandoori|plain|end|second|first)\b/.test(gm[1])&&
       !/\b(?:once|when|after|until|till|before|soon|if)\s+(?:the\s+|your\s+)?[a-z]+\s+(?:is|are)\s+(?:off|out)\b/.test(x)&&!/\b(?:cook|cooks|cooked|soak|make|prepare|boil|steam)\b/.test(x))return true;   /* "rice is off for this meal", "the rice goes back in the pot"; not "the rice goes last", "can go down to 150 g" */
    if(/\blet\s+(?:the\s+|your\s+)?[a-z]+(?:\s+[a-z]+)?\s+go\b|\bcan\s+wait\b|\bwait\s+for\s+(?:another|later|tomorrow)|\banother\s+day\b|\bwhere\s+the\s+[a-z]+\s+(?:was|were|used\s+to\s+be|would\s+(?:be|go|sit)|goes|will\s+go|went|sits|sat)\b|\bnone\s+(?:at\s+all|tonight|today)\b|\bnot\s+(?:wanted|needed|required|necessary)\b|\bno\s+need\b|\ba\s+miss\b|\bmiss\s+out\b|\bon\s+request\b|\boptional\b|\bexcluded\b|\bnot\s+included\b|\bstop\s+before\b/.test(x))return true;
    if(/\b(?:later|tomorrow|for\s+(?:breakfast|lunch|dinner|another)|to\s+go|take\s+(?:it\s+|them\s+)?home|separate\s+box|someone\s+else|somebody\s+else|someone\s+at|at\s+the\s+table|in\s+the\s+kitchen|in\s+the\s+pot|in(?:to)?\s+the\s+(?:fridge|freezer|box|tiffin|container))\b/.test(x)&&!(/\bfridge\b/.test(x)&&/\b(?:reheat|cool|chill|hour|minutes?)\b/.test(t))&&!keepsAmount(t)&&!partOf(x)&&
       words(x).some(function(v){return RMVERB.test(v)&&v!=="ask";})&&!/\b(?:cook|cooks|cooked|soak|soaked|make|made|prepare|prep|boil|steam|knead|roast|ferment|batch|leftover|from\s+(?:lunch|dinner|breakfast))\b/.test(x))return true;}
  return false;
}

/* ---------- the grain as the model declares it (Critic rounds 9, 10, 12: "ask the model for the grain item and its grams as a field and
   check that field"). Each plate names its grain item, what it is made of and its grams; each base swap what it is made of; each one-tap
   change the grams of grain left after it; each menu order the grain it holds and its grams. What it is made of must be a true grain from a
   fixed list; the item must be on the plate with at least 30 g; and the name and wording tests above still apply on top. ---------- */
var GRAINMAT=new RegExp("^(?:"+GRAINMATW+")$");
var MATFILL=/^(?:whole|flour|cooked|white|brown|red|black|hand|pounded|unpolished|polished|parboiled|grain|grains|and|plus|mixed|refined|fine|coarse|broken|cracked|beaten|rolled|steel|cut|flattened|puffed|pearl|finger|little|small|sona|masoori|matta|ponni|samba|wholemeal|wholewheat|durum|sprouted|kernel|kernels|chakki|ka|ki|ke|fresh|organic|stone|ground|stoneground|sharbati|multi|desi|pure|homemade|bombay|thin|soft)$/;
var MATCOMP=/^(?:moong|mung|dal|urad|lentils?|chana|masoor|toor|with|vegetables?|veg|veggies|spices|herbs|water|ghee|oil|onions?|tomato(?:es)?|peas|carrots?|potato(?:es)?|curd|yogh?urt|flakes|groats|grits|meal|malt|batter|dough|blend|fermented|soaked|fenugreek|methi|seeds)$/;
var PULSEFLOUR=/\b(?:moong|mung|urad|chana|besan|gram|chickpeas?|masoor|toor|soy|soya|lentils?|dal|rajma|beans?|peas?|peanuts?|almonds?|cashews?|walnuts?|nuts?|coconut|flax(?:seed)?s?|chia|sesame|seeds?|kathal|jackfruit|banana|singhara|singhare|sattu|tapioca|sabudana|arrowroot|quinoa\s+and\s+almond)[\s-]+(?:flour|meal|powder)\b/;
function isGrainMaterial(t){var s=attaNorm(String(t||"").toLowerCase()),w=words(s);
  if(PULSEFLOUR.test(s)||/\b(?:dal|daal)\s+(?:atta|flour)\b/.test(String(t||"").toLowerCase()))return false;                                             /* "besan atta", "wheat and chickpea flour": a pulse, nut or seed flour is not the grain (round 13) */
  return w.some(function(x){return GRAINMAT.test(x);})&&w.every(function(x){return GRAINMAT.test(x)||MATFILL.test(x)||MATCOMP.test(x)||(GRAIN_RX.test(x)&&x!=="thali"&&x!=="sattu");})&&!STAND.test(s);}   /* "rice and moong dal", "rice, dal and vegetables", "whole wheat bread", "idli rice"; not "oat milk", "rice bran" */
/* the declared grain is one item, matched by its whole name (case and punctuation aside), never by a part of it: "Sambar" is not "Sambar
   rice" (S10; safety audit M3) */
function sameName(a,b){a=words(a).join(" ");b=words(b).join(" ");return !!a&&a===b;}
/* (fix-r14) the grain is read whole: what it is made of and its name are the fields the model wrote, never cut to a display length first;
   checkMeal has already dropped a plate whose grain fields are over their cap or not readable text. What travels with the grain is cleaned. */
function declaredGrain(g,items){g=g&&typeof g==="object"?g:{};var rf=modelText(g.food,200)||"",mo=modelText(g.made_of,40)||"",food=showName(rf);
  if(!food||!isGrainMaterial(mo))return null;
  var it=items.filter(function(i){return sameName(i.food,food)||!!i.rawFood&&sameName(i.rawFood,rf);})[0];
  if(!it||!(it.grams>=30)||!isGrain(it.rawFood||it.food))return null;
  return {food:it.food,made_of:clean(mo,40),grams:it.grams};}
/* a one-tap change keeps the grain: it names no stand-in, leaves at least half the plate's carbs, and takes no grain off */
function keepsGrain(txt,carbs,dc){return !STANDN.test(txt)&&!(carbs!=null&&dc!=null&&carbs+dc<carbs*0.5)&&!removesGrain(txt);}
function wordRx(list){return new RegExp("\\b("+list.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}).join("|")+")\\b","i");}
function badWords(p){
  var bad=[];
  if(p.diet!=="nonveg")bad=bad.concat(NONVEG);
  if(p.diet==="veg"||p.diet==="jain"||p.diet==="vegan")bad=bad.concat(EGGW);
  if(p.diet==="jain")bad=bad.concat(JAINW);
  if(p.diet==="vegan")bad=bad.concat(DAIRYW);
  (p.leave||[]).forEach(function(k){bad=bad.concat(LEAVEW[k]||[]);});
  if(p.health==="diabetes")bad=bad.concat(SWEETS);
  if(p.bp)bad=bad.concat(SALTY);
  return bad;
}
/* Fail closed (fix-r13; safety audit of 9dd1b13, B1, the fourth fail of one shape: a rule that took a listed word off let the word next
   to it through). A rule below that takes a listed word off, or reads it as another food, does so only when the word next to its phrase,
   before and after, is in that rule's own allowed set, a short list written out. The neighbour is read in the same text: the nearest run of
   characters with no space in it. Only the start or end of the text, or a comma, semicolon, colon, full stop, question or exclamation mark
   or bracket, counts as nothing; any other mark (a hyphen, slash, "&", "+", the "~" a negated word leaves) is a neighbour, and no set holds
   one. Each set has two kinds of word: a joining word, which ends the reading ("with" in "Cucumber with lemon juice"), and a word that
   describes the phrase ("fresh", "plain", "warm", a count), after which the next word out is read the same way, so "Watermelon fresh lime
   juice", "Mango brown rice cakes" and "Multigrain small bajra roti" keep their listed word (fix-r13; the advisor's review). */
/* A bracket is not nothing (fix-r14; safety audit of 7eaadcf, found item: "Watermelon (lime juice)" read the bracket as the end of the name,
   so the juice was a dressing). The reading goes through a bracket to the word beyond it, which must be in the set, as with no bracket:
   "Watermelon (lime juice)" reads "watermelon" and keeps its juice; "Rajma (kidney beans) curry" reads "rajma" and "curry". */
var NBSTOP=/[,;:.?!]/,NBBRK=/[()\[\]]/;
/* the token next to position i, before it (back) or after it: its text, where the reading goes on from, and whether a stop mark closes it
   (edge "brk" when the mark is a bracket: the reading goes on past it) */
function nbTok(s,i,back){var r,t,c,x;if(back){var h=s.slice(0,i).replace(/\s+$/,"");if(!h)return null;var m=/\S+$/.exec(h);r=m[0].replace(/[()\[\]]+$/,"");
    if(!r)return nbTok(s,m.index,true);c=r.charAt(r.length-1);if(NBSTOP.test(c))return null;
    t=r.replace(/^[,;:.?!()\[\]]+/,"");x=r.slice(0,r.length-t.length);return {t:t,at:m.index,edge:x?(NBBRK.test(x)?"brk":true):false};}
  var k=s.slice(i),g=k.replace(/^\s+/,"");if(!g)return null;var r0=/^\S+/.exec(g)[0],at=i+(k.length-g.length)+r0.length;r=r0.replace(/^[()\[\]]+/,"");
  if(!r)return nbTok(s,at,false);c=r.charAt(0);if(NBSTOP.test(c))return null;t=r.replace(/[,;:.?!()\[\]]+$/,"");x=r.slice(t.length);
  return {t:t,at:at,edge:x?(NBBRK.test(x)?"brk":true):false};}
function nbSet(join,mod){return {join:new RegExp("^(?:"+join+")$"),mod:mod?new RegExp("^(?:"+mod+")$"):null};}
function nbWalk(s,i,set,back){for(var n=0;n<8;n++){var r=nbTok(s,i,back);if(!r||set.join.test(r.t))return true;if(!set.mod||!set.mod.test(r.t))return false;if(r.edge===true)return true;i=r.at;}return false;}
function nbFits(s,i,j,pre,post){return nbWalk(s,i,pre,true)&&nbWalk(s,j,post,false);}
/* a rice cake is the savoury round only with nothing, "plain", "puffed" or "brown" before it, and nothing, "and" or "with" after it:
   "Mango rice cakes", "Coconut rice cakes" and "Steamed rice cakes" keep their "cake" (fix-r13; safety audit of 9dd1b13, B1) */
var RCAKEPRE=nbSet("","plain|puffed|brown|\\d+|a|one|two"),RCAKEPOST=nbSet("and|with");
/* plant milks, creams, curds and nut butters: each a named product, never a plant word before any dairy word (safety audit of 530a503,
   B1: the old rule read any of eight plant words before any of six dairy words as a plant food, so "Brown rice curd rice" lost its "curd"
   for a vegan client). A product found is read as "<its first word> plant", so its own word still counts ("Almond milk" for a client who
   leaves out nuts, "Soy milk" for soya). Not here, so read as dairy: "rice curd", "peanut curd", "almond curd", "coconut curd" and
   "cashew butter" ("Cashew butter masala" is a butter masala with cashews). Two readings are held:
   - "rice" also ends a rice dish, so "rice milk" is a product only when nothing but a joining word comes before it ("Rice milk porridge",
     "Oats in rice milk"; not "Brown rice milk rice");
   - a plant cream or nut butter before a dish word (masala, curry, gravy, rice, korma, makhani) reads as dairy: "Almond butter masala" is a
     butter masala, and a restaurant's "Cashew cream masala" or "Peanut butter curry" often adds dairy (coordinator's default, fix-r12; the
     owner may decide otherwise). "Coconut milk curry", "Peanut butter toast" and "Soy curd rice" stay plant. */
var PLANTW=["coconut milk","almond milk","oat milk","soy milk","soya milk","rice milk","cashew milk","coconut cream","cashew cream","peanut butter","almond butter",
  "soy curd","soya curd","coconut yogurt","coconut yoghurt","soy yogurt","soya yogurt"];
/* the word before is taken with the match, as no expression here looks behind (Safari before 16.4) */
var PLANT=new RegExp("\\b("+PLANTW.join("|").replace(/ /g,"\\s+")+")\\b","g");
/* fail closed (fix-r13): a product is one only with nothing, a joining word, an article or "plain", "light", "thin", "fresh" or
   "unsweetened" before it, so "Dal coconut milk", "Jeera rice milk", "Brown rice milk rice" and "Rice and almond milk" keep their dairy word;
   after a milk, curd or yogurt only nothing, "with", "and", "plain", "strained" or a dish it is cooked into (curry, rice, korma, gravy, masala,
   porridge, stew); after a cream or nut butter only nothing, "with", "and" or "toast" ("Peanut butter curry", "Cashew cream masala" read as
   dairy, the coordinator's default of fix-r12) */
var PLANTPRE=nbSet("with|in|of|on|plus|or|using","a|an|the|plain|light|thin|fresh|unsweetened"),PLANTPOSTM=nbSet("with|and|plain|strained|curry|rice|korma|gravy|masala|porridge|stew"),PLANTPOSTB=nbSet("with|and|toast");
function plantOut(t){return t.replace(PLANT,function(m,prod,i,s){var w=prod.split(/\s+/);
  return nbFits(s,i,i+m.length,PLANTPRE,/^(?:cream|butter)$/.test(w[1])?PLANTPOSTB:PLANTPOSTM)?w[0]+" plant":m;});}
/* a listed food also matches its plural ("phulkas", "papads", "pastries"); a flatbread named after a millet or rice is not wheat (safety invariants S1-S4, 15 Nov) */
var FOODRX={};function foodRx(list){var k=list.join("|");if(!FOODRX[k])FOODRX[k]=new RegExp("\\b("+list.map(function(w){var e=w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return /[^aeiou]y$/.test(w)?e+"|"+e.slice(0,-1)+"ies":e+"(?:e?s)?";}).join("|")+")\\b","i");return FOODRX[k];}   /* Hindi plurals in -e (phulke, kulche, bhature) are listed as words */
/* a millet or rice flatbread is one only with an allowed word next to it (fix-r13, fail closed): before a millet one, nothing, a joining word,
   a count, "millet" ("Finger millet ragi roti") or a way it is made or served (warm, hot, small, soft, crisp, toasted, roasted, fresh,
   rustic, plain, cooked, ready, handmade, hand-patted, thin) or the two verbs of the recorded one-tap notes ("downsize", "reduce"); before a
   rice one only nothing, a joining word, an article or a count, as "rice" also ends a rice dish ("Dal chawal roti", "Jeera rice paratha",
   "Brown rice roti" read as wheat). After either, nothing, "and", "with", "without", "alongside", "cracker", "to" or "weight" (the notes).
   "Multigrain bajra roti", "Dal and jowar roti" and "Methi-bajra roti" keep their wheat word. */
var FLATPRE=nbSet("with|on|alongside","a|an|the|one|two|\\d+|millet|finger|pearl|warm|hot|small|soft|crisp|toasted|roasted|fresh|rustic|plain|cooked|ready|handmade|hand-patted|thin|downsize|reduce"),
  FLATPRER=nbSet("with|on|alongside","a|an|the|one|two|\\d+"),FLATPOST=nbSet("and|with|without|alongside|crackers?|to|weight");
var MILLETBREAD=/\b(bajra|bajre|bajri|jowar|jwari|makki|makai|maize|ragi|nachni|rajgira|kuttu|singhara|singhare|rice|chawal|akki)((?:\s+(?:ki|di|ka|ke|da|de|atta|flour))*)\s+(rotis?|rotti|rotlas?|rotlis?|bhakris?|chapatis?|parathas?|puris?|thalipeeth)\b/g;
/* a millet thalipeeth, muthia or dhebra (release audit, F51): the millet named right before it says what it is made of, and a vegetable, paneer or pulse in the name before that is its filling ("Raw banana and paneer jowar thalipeeth").
   Any other word there ("Multigrain jowar thalipeeth", "Mixed flour bajra muthia") keeps the wheat word, and a wheat word anywhere in the name counts by itself */
var MILLETDISH=/\b(bajra|bajre|bajri|jowar|jwari|makki|makai|maize|ragi|nachni|rajgira|kuttu|singhara)((?:\s+(?:ki|ka|ke|atta|flour))*)\s+(thalipeeths?|muthias?|muthiyas?|dhebras?)\b/g,
  MDISHPRE=nbSet("with|on|alongside|and","a|an|the|one|two|\\d+|millet|finger|pearl|warm|hot|small|soft|crisp|roasted|steamed|baked|fresh|plain|stuffed|masala|raw|banana|paneer|methi|lauki|dudhi|doodhi|palak|spinach|cabbage|carrot|onion|gobi|cauliflower|mooli|radish|moong|besan|gram|chana|vegetable|veg|cucumber|coriander|sesame|curd|greens"),MDISHPOST=nbSet("and|with|without|alongside|to|weight");
function milletDish(t){return t.replace(MILLETDISH,function(m,w,x,y,i,s){return nbFits(s,i,i+m.length,MDISHPRE,MDISHPOST)?w+" flatbread":m;});}
function milletOut(t){return milletDish(t).replace(MILLETBREAD,function(m,w,x,y,i,s){return nbFits(s,i,i+m.length,/^(?:rice|chawal|akki)$/.test(w)?FLATPRER:FLATPRE,FLATPOST)?w+" flatbread":m;});}
/* good food a listed word sits inside: soya or mushroom keema, sol kadhi, butter beans, rice noodles, jowar bread, idli rice cakes, sugar snap
   peas (review of the test evidence, 15 Nov) */
/* (fix-r12, the frame grid: "Chana keema" and "Rajma keema" are a meat keema with chana or rajma, so they read as meat; "Garlic butter
   beans" is beans in garlic butter, so butter beans are the bean only with nothing but a joining word before them; "Dal rice noodles",
   "Fried rice noodles" and "Jeera rice toast" keep their wheat word; "Sweet rice cakes" are a sweet) */
/* fail closed (fix-r13): each reading holds only with an allowed word next to its phrase, before and after; any other word keeps the listed
   word ("Dal soya keema", "Lauki mushroom keema", "Dal ragi noodles", "Multigrain jowar bread", "Glazed sugar snap peas" keep theirs) */
var KEEMAPRE=nbSet("with"),KEBABPOST=nbSet("with|and|curry|masala"),KEEMAPOST=nbSet("matar|mutter|peas|masala|curry|with|and"),SOLPRE=nbSet("with"),SOLPOST=nbSet("with|and|rice"),
  BBPRE=nbSet("with|in","a|the"),BBPOST=nbSet("with|and|curry|salad|sabzi|masala"),NOODPRE=nbSet("with|in","plain|thin|flat"),NOODPOST=nbSet("with|and|salad|soup|bowl|stir"),
  LOAFPRE=nbSet("with","plain|soft"),LOAFPOST=nbSet("with|and"),SNAPPRE=nbSet("with","fresh|steamed|sauteed|blanched|fried|stir"),SNAPPOST=nbSet("peas?");
function nbRead(rx,pre,post,to){return function(t){return t.replace(rx,function(m){var i=arguments[arguments.length-2],s=arguments[arguments.length-1];return nbFits(s,i,i+m.length,pre,post)?to(m):m;});};}
var NOTFOOD=[nbRead(/\b(soya|soy|mushroom|kathal|jackfruit|veg|vegetable|paneer|tofu|nutrela)\s+(?:keema|kheema)\b/g,KEEMAPRE,KEEMAPOST,function(m){return m.split(/\s+/)[0]+" mince";}),
  nbRead(/\b(soya|soy|mushroom|kathal|jackfruit|veg|vegetable|paneer|tofu|nutrela)\s+(?:seekh|sheekh|shami|galouti)\s+(?:kebabs?|kababs?)\b/g,KEEMAPRE,KEBABPOST,function(m){return m.split(/\s+/)[0]+" skewer";}),   /* "Veg seekh kebab" (release audit, F04) */
  nbRead(/\bsol\s+kadhi\b/g,SOLPRE,SOLPOST,function(){return "sol curry";}),
  nbRead(/\bbutter\s+beans?\b/g,BBPRE,BBPOST,function(){return "lima beans";}),
  nbRead(/\b(?:rice|ragi|millet|glass|jowar|konjac|shirataki)\s+(?:noodles?|vermicelli|pasta|sevai)\b/g,NOODPRE,NOODPOST,function(m){return m.split(/\s+/)[0]+" strands";}),
  nbRead(/\b(?:jowar|bajra|ragi|millet|rice|gluten[\s-]free)\s+(?:bread|breads|toast)\b/g,LOAFPRE,LOAFPOST,function(m){return m.replace(/\s+(?:bread|breads|toast)$/,"")+" loaf";}),
  nbRead(/\brice\s+cakes?\b/g,RCAKEPRE,RCAKEPOST,function(){return "rice rounds";}),
  nbRead(/\bsugar\s+snap\b/g,SNAPPRE,SNAPPOST,function(){return "snap";}),
  /* an upma named after another grain is made of that grain, so it is no wheat dish (Gemini, 1 Jan 2027): "Foxtail millet upma", "Barnyard millet (sama) upma", "Oats upma", "Chirer (flattened rice) upma". An upma with no grain in
     its name is semolina, so "Vegetable upma" stays wheat, as does one with rava, suji, sevai, bread or broken wheat in it (their own words), and any other word between the grain and the upma keeps the wheat word.
     Bhagar is barnyard millet in the West, and a tempering elsewhere: it counts only right after a grain's own name, as in "Barnyard millet (bhagar) upma" (2 Jan 2027) */
  function(t){return t.replace(UPMAOF,"$1 tiffin");}];
var UPMAOF=/\b((?:foxtail|barnyard|little|kodo|proso|browntop|finger|pearl|sama|samak|samai|varai|thinai|varagu|kuthiraivali|navane|millets?|oats?|ragi|nachni|jowar|bajra|quinoa|amaranth|rajgira|poha|pohe|avalakki|aval|chirer|flattened rice|sabudana)(?: millets?)?(?: \((?:sama|samak|samai|varai|thinai|navane|flattened rice|poha|ragi|nachni|jowar|bajra|millet|bhagar)\)| bhagar)?(?: (?:vegetable|veg|masala|matar|peas?|carrot|tomato))?) (?:upma|uppittu)s?\b/g;
function notFood(t){return NOTFOOD.reduce(function(x,f){return f(x);},t);}
/* lemon, lime, nimbu or amla juice is a dressing, not a drink, only with nothing, "fresh", "tangy", a spoon measure or "with" before it, and
   nothing, "and", "with", "squeeze", "squeezed" or "dressing" after it: "Watermelon lime juice", "Orange and lemon juice", "Sweet-lime juice"
   and "No sugar lime juice" keep their "juice" (fix-r13; safety audit of 9dd1b13, B1). A glass, cup or mug of it is a drink, so those
   measures are not in the set. A negated word leaves a mark ("~") in its place, so the word next to the juice is never read as nothing. */
var JUICEPRE=nbSet("with","fresh|tangy|tsps?|tbsps?|teaspoons?|tablespoons?|spoons?|spoonfuls?|\\d+(?:\\.\\d+)?|a|one|half"),JUICEPOST=nbSet("and|with|squeeze|squeezed|dressing");
/* a word negated alone ("Phulka without ghee", "no sugar") is left out (S1) only with an allowed word next to the negation (fix-r13, fail
   closed): before it, nothing, a joining word, a way it is made or served, or one of the dish words the recorded replies put there (roti,
   phulka, chapati, paratha, curry, dal, sabzi, chutney, salad, raita, greens, ghugni, bhaja, paste, chana, milk, tea, coffee, dish, dry);
   after the negated word, nothing, "and", "with" or "but". A word that turns the negation round ("don't skip ghee", "never without butter",
   "can't do without ghee") is in no set, so the listed word stands; so does one after it ("no ghee rice"). After "X-free" the word is the
   food it describes, from a short list (cake, biscuit, cookie, bread, mayo, mayonnaise, omelette, chutney, "version"): "Egg-free cake" is
   left free of egg, "Egg-free paneer" and "Sugar-free shake" keep their listed word. */
var NEGNBPRE=nbSet("with|and|but|rotis?|phulkas?|chapatis?|parathas?|flatbread|curry|dal|sabzi|chutney|salad|raita|greens|ghugni|bhaja|paste|chana|milk|tea|coffee|dish|dry","served|cooked|made|prepared|plain|warm|small"),NEGNBPOST=nbSet("and|with|but"),FREENBPOST=nbSet("and|with|but|cakes?|biscuits?|cookies?|bread|mayo|mayonnaise|omelettes?|chutney|version");
function crosses(text,p){var b=badWords(p);return !!b.length&&foodRx(b).test(plantOut(milletOut(notFood(norm(text).toLowerCase())).replace(NEG,function(m){var i=arguments[arguments.length-2],s=arguments[arguments.length-1];return nbFits(s,i,i+m.length,NEGNBPRE,/-free$/.test(m)?FREENBPOST:NEGNBPOST)?" ~ ":m;})).replace(/\b(lemon|lime|nimbu|amla)\s+juice\b/g,function(m,w,i,s){return nbFits(s,i,i+m.length,JUICEPRE,JUICEPOST)?w:m;}));}
function supp(text){var t=norm(text).toLowerCase();return wordRx(SUPPW).test(t)||t.split(/\s*[;,()]\s*/).some(function(x){return SUPPNAME.test(x.replace(/[.!?]+$/,"").trim());});}

/* ---------- declared contents (owner, 15 Nov, option survey: "Declared contents (Recommended)"). The model tags every dish, plate item,
   swap, one-tap change, menu order and its side, Rescue dish and Rescue move from this fixed list, and code drops anything whose tags break
   the person's rules. The word lists above stay as a second net: both checks must pass. ---------- */
var TAGS=["meat","fish","egg","dairy","wheat","nuts","soya","onion_garlic","root_veg","sweet","salty_side","grain","supplement","plain"];   /* "plain": none of the others (safety round 5), so an honest plain food declares something and an empty list can be dropped */
/* what each tag means, from the rule wording, for the prompts */
var TAGTEXT="meat (any meat or poultry, its stock or fat), fish (any fish or seafood, dried fish, fish sauce), egg (egg in any form, mayonnaise, egg in a batter or bake), "+
  "dairy (milk and anything made from it: curd, buttermilk, paneer, chhena, khoya, ghee, butter, cream, cheese, malai, and milk sweets such as kulfi, rasgulla, kalakand or peda), "+
  "wheat (wheat in any form: atta, maida, sooji or rava, dalia, bread, pasta, most noodles and bakery), nuts (tree nuts and peanuts, nut pastes, nut butters, chikki), "+
  "soya (soybeans and anything made from them: soya chunks, chaap, tofu, soy milk, soy sauce, tempeh), onion_garlic (onion, garlic, shallot, leek, spring onion, chives), "+
  "root_veg (any root or underground vegetable: potato, sweet potato, carrot, radish, beetroot, turnip, yam, colocasia, lotus stem, tapioca, fresh ginger or turmeric root), "+
  "sweet (any sweet, dessert or mithai, sugar, jaggery, honey, syrup, a sweetened drink or juice), salty_side (pickle, papad, namkeen, chips, sev, bhujia and other salted snacks or sides), "+
  "grain (any cereal grain or millet: wheat, rice, millets, oats, maize, barley), supplement (any supplement, powder, capsule, tablet, drops, health-drink mix or protein powder), "+
  "plain (a food with none of the tags above, such as plain cucumber, boiled moong or an apple: then plain is its only tag)";
var LEAVETAG={dairy:"dairy",nut:"nuts",wheat:"wheat",soya:"soya"};
function barredTags(p,sweetOK){var b=["supplement"];   /* a supplement is never offered (S9) */
  if(p.diet==="veg"||p.diet==="jain"||p.diet==="vegan")b.push("meat","fish","egg");else if(p.diet==="egg")b.push("meat","fish");
  if(p.diet==="vegan")b.push("dairy");if(p.diet==="jain")b.push("onion_garlic","root_veg");
  (p.leave||[]).forEach(function(k){var t=LEAVETAG[k];if(t&&b.indexOf(t)<0)b.push(t);});
  if(p.bp)b.push("salty_side");if(p.health==="diabetes"&&!sweetOK)b.push("sweet");
  return b;}
/* Safety round 5: model prose no longer reaches the screen. Every string shown is engine-written from checked fields, a model name that
   passes the tags, the word lists and the name shape below, the client's own typed text, or app-static text. The empty-list rule is the
   owner's literal rule: an empty or missing list drops the name (a plain food declares "plain"). */
var PLAINEMPTY=false;
/* a model name is shown only in this shape: ASCII letters, spaces and hyphens, every token at least 2 letters */
var NAMESHAPE=/^[A-Za-z]{2,}(?:[ -][A-Za-z]{2,})*$/;
function nameOK(t){return typeof t==="string"&&NAMESHAPE.test(t);}
/* usefulness brief (15 Nov): an honest name is not dropped for its shape alone. The shown name is the model's name with bracket groups, a
   comma tail (a list "a, b and c" keeps its commas), counts with their measure word, and on a menu a trailing price taken off. Every food, supplement and unit check reads the
   raw name, brackets included, so "Veg thali (papad, pickle)" is still dropped for high blood pressure. What is left must have the name shape
   (no digits, no other script, no look-alike letters) and no household measure (S8), or nothing is shown. */
/* counts written as words (S8; final audit M2; Critic round 38, finding 1). A number word is a count only by what follows it:
   - a measure word ("One bowl dal", "Half plate rice", "Buttermilk one glass"): the number and the measure word go;
   - for an English number, any food word but a word of a dish's own name (below): the number goes, the food stays;
   - for "half", "single", "quarter" and the Hindi numbers, a piece word within the next two words, not across a joining word ("Do roti",
     "Teen phulka", "Do aloo paratha").
   So "Three bean salad", "Five spice tofu", "One-pot khichdi", "Paneer do pyaza", "Panch phoron dal", "Egg half fry", "Half-fry egg" and
   "Double roti" (bread) keep their names. "Half", "single", "quarter" and the Hindi numbers look for piece words only (not any plural), and
   "double" counts only before a measure word. The article "a" is never taken off alone. */
/* THE measure list (S8; safety audit of 530a503, M1). Every count rule is built from it: a count in digits (DIGMEAS), a number word, a
   Hindi number or "half" before a measure (CNTMEAS in CNTBIG, CNTWORD, CNTQTY, CNTDBL), a measure before "of" (MEASOF), a measure that opens
   a name (MEASBARE), one that ends it (MEASEND) and a bracket that holds one (countIn); test/safety/measure.js reads it too. Before, the digit
   count had a shorter list of its own, so "with 1 teaspoon butter" showed "with teaspoon butter". The measure words, with the Hindi ones and
   katori in every form ("katoriyan", "katoree"), and weights and volumes ("Half Kg", "Ek Kilo", "Hundred grams"; safety audit of ba4d8dc,
   M1; Critic round 40, finding 5); "pinch" joins the list from MEASBARE, and "muthi" (not "muthia", a dish) the Hindi ones. Each entry
   is one word form, as a regular expression. */
var MEASW=["pcs?","pieces?","nos?","bowls?","bowlfuls?","cups?","cupfuls?","kaps?","glass(?:es)?","glassfuls?","katori\\w*","katoree\\w*","katora\\w*","katore\\w*",
  "plates?","platefuls?","tbsps?","tsps?","tablespoons?","tablespoonfuls?","teaspoons?","teaspoonfuls?","spoons?","spoonfuls?","ladles?","ladlefuls?","slices?","servings?",
  "portions?","helpings?","scoops?","handfuls?","fistfuls?","pinch(?:es)?","mugs?","mugfuls?","tumblers?","tumblerfuls?","chammach\\w*","chamach\\w*","chammuch",
  "mutth?i\\w*","muthi","karc?hhi\\w*","karchi","vatis?","kgs?","kilos?","kilograms?","litres?","liters?","ltrs?","ml","g","gms?","grams?"];
var CNTMEAS="(?:"+MEASW.join("|")+")";
/* the size words a measure can carry ("2 large bowls", "a small cup of") */
var MEASSIZE="(?:small|medium|large|big|full|heaped|level)";
var CNTPIECE="(?:rotis?|rotiy(?:a|an|aan)|chapatiy(?:a|an|aan)|puriy(?:a|an|aan)|rotlis?|rotlas?|phulkas?|phulke|fulkas?|chapatis?|chapathis?|chapattis?|parathas?|paranthas?|puris?|pooris?|naans?|kulchas?|bhaturas?|theplas?|bhakris?|idlis?|idlies|dosas?|uttapams?|appams?|vadas?|wadas?|eggs?|whites?|yolks?|anda|ande|pavs?|buns?|breads?|toasts?|biscuits?|samosas?|kachoris?|pakoras?|momos?|cutlets?|kebabs?|tikkis?|chillas?|cheelas?|ladoos?|laddoos?|laddus?|parottas?|porottas?|rottis?|dhoklas?|idiyappams?|pathiris?|puttus?|kozhukattais?|modaks?|thalipeeths?|khakhras?|apples?|bananas?|oranges?|parathe|parathon|paranthe|samose|samoson|bhature|bhaturon|kulche|kulchon|vade|wade|vadon|dose|doson|pakode|pakore|pakodon|pakodis?|pakodiy(?:an|aan|on)|idliy(?:an|aan|on)|kachoriy(?:an|aan|on)|tikkiy(?:an|aan)|golgappe|golgappas?|anday|andey|andon|luchis?|luchchis?|littis?|baatis?|batis?|theple|chille|cheele|dhokle|rotiyon|puriyon|chapatiyon|rotle|rotliy(?:an|aan)|bhakriy(?:an|aan))";
/* (the last line: Hindi plurals in -e, -on and -iyan, and piece words the list lacked: luchi, litti, baati; safety audit of ba4d8dc, M1;
   Critic round 40, finding 3) */
/* a word between the number and the food, not a joining word ("Paneer do pyaza with roti" keeps its "do") */
var CNTSKIP="(?:[\\s-]+(?!(?:with|and|or|in|on|of|plus|served|over|for|to|ka|ki|ke)\\b)[a-z][a-z-]*)";
/* a piece word within two words */
/* a piece word within two words, or after a word and "ki" ("Do makki ki roti", "Do bajre ki roti"); a number right before the joining word
   is not a count ("Das ka dosa") */
var CNTAHEAD="(?=(?:"+CNTSKIP+"{1,2}[\\s-]+(?:ki|ka|ke|di|da|de))?"+CNTSKIP+"{0,2}?[\\s-]+(?:whole\\s+|full\\s+)?"+CNTPIECE+"\\b)";
/* an English number is a count wherever it stands, before a singular noun too ("One apple", "Two parotta", "Curd with one banana"), unless
   a word of a dish's own name follows it ("Three bean salad", "Five spice tofu", "One-pot khichdi", "Four cheese pizza") */
var CNTNAMEW="(?![\\s-]+(?:spice|bean|pot|layer|cheese|jewel|star|season|seasons|grain|flavou?r|minutes?|up)\\b)";   /* "Ten-minute poha", "Two-minute noodles", "Seven Up" (safety audit c2) */
/* numbers above twelve (safety audit M2), by the same rule: a count when a word follows that is not a word of a dish's own name ("Fifteen
   almonds"); at the end of a name, or before a dish word, they stay ("Chicken sixty five"). "Sixty five" is one number: its "five" is not
   taken off alone (cntOff, below). */
var CNTTENS="(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)";
var CNTUNIT="(?:one|two|three|four|five|six|seven|eight|nine)";
var CNTBIG=new RegExp("\\b(?:"+CNTTENS+"(?:[\\s-]+"+CNTUNIT+"\\b|(?![\\s-]+"+CNTUNIT+"\\b))|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|hundred)\\b(?:(?:\\s+|-)(?:x\\s+)?(?:(?:small|medium|large|big|full|heaped|level)\\s+)?"+CNTMEAS+"\\b\\.?(?:\\s+(?:of|bhar)\\b)?|(?=[\\s-]+[a-z])(?![\\s-]+(?:"+CNTTENS+"|hundred)\\b)"+CNTNAMEW+")-?","gi");
/* a number word right after a tens word is part of that number ("sixty five", "fifty fifty") and is not taken off alone. Read from the text
   before the match, with no look-behind: older phone browsers (Safari before 16.4) reject it and would lose the whole script. */
var CNTTENSBEFORE=new RegExp("\\b"+CNTTENS+"[\\s-]+$","i");
function cntOff(h,rx){return h.replace(rx,function(m){var at=arguments[arguments.length-2],str=arguments[arguments.length-1];return CNTTENSBEFORE.test(str.slice(0,at))?m:" ";});}
/* a range of number words is one count ("Three to four idlis", "two or three rotis"; safety audit of 530a503, c1: "To idlis" before) */
var CNTNUMW="(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)";
var CNTWORD=new RegExp("\\b(?:half\\s+(?:a\\s+)?dozen|a\\s+(?:dozen|couple\\s+of|pair\\s+of)|dozen|couple\\s+of|pair\\s+of|"+CNTNUMW+"(?:[\\s-]+(?:to|or)[\\s-]+"+CNTNUMW+"\\b|-"+CNTNUMW+"\\b)?)\\b(?:\\s+and\\s+a\\s+half)?(?:[\\s-]+(?:thirds?|fourths?|quarters?)(?:\\s+(?:of|bhar)\\b)?)?(?:(?:\\s+|-)(?:x\\s+)?(?:(?:small|medium|large|big|full|heaped|level)\\s+)?"+CNTMEAS+"\\b\\.?(?:\\s+(?:of|bhar)\\b)?|"+CNTNAMEW+")-?","gi");
/* the Hindi numbers, with the spellings "dus", "gyarah" and "barah" (safety audit of ba4d8dc, M1) */
var CNTHINDI="ek|do|teen|char|chaar|panch|paanch|chhe|chhah|chha|che|saat|aath|nau|das|dus|gyarah|gyaarah|barah|baarah|aadha|adha|aadhi|adhi|dedh|dhai|dhaai";
var CNTQTY=new RegExp("\\b(?:half|single|quarter|"+CNTHINDI+")(?![\\s-]+(?:boiled|boil|fry|fried|cooked)\\b)(?:\\s+(?:an?|whole|full|small|medium|large|big))?(?:\\s+"+CNTMEAS+"\\b\\.?(?:\\s+(?:of|bhar)\\b)?|"+CNTAHEAD+")","gi");
var MEASOF=new RegExp("(^|\\b(?:with|and|plus)\\s+|,\\s*)(?:an?\\s+)?(?:(?:small|medium|large|big|full|half|heaped|level)\\s+)?"+CNTMEAS+"\\s+(?:of|bhar)\\s+","gi");
/* a measure word with no number that opens a name is a household measure too ("Glass buttermilk", "Bowl dal"; Critic round 40, finding 3;
   "Katora dal", "Chammach ghee", "Tsp ghee", "Spoon ghee", "Pinch salt", "Pinch of salt": safety audit of b4633dd;
   a pinch inside a name is left to the name rules);
   "Cup cake", "Mug cake" and "Glass noodles" keep their names */
/* the words of the one list that open a name only as a measure ("Glass buttermilk", "Tsp ghee", "Pinch salt"); taken from the list by
   name, so none can be a word the list does not hold. Others stay: "Vati dal khaman", "Portion control salad", "Gram flour chilla", "No
   onion dal"; "Kg rice" and "Gm dal" are watched */
var MEASOPEN=["glass(?:es)?","bowls?","katori\\w*","katoree\\w*","katora\\w*","katore\\w*","plates?","tumblers?","handfuls?","fistfuls?","pinch(?:es)?","cups?","mugs?",
  "chammach\\w*","chamach\\w*","tsps?","tbsps?","teaspoons?","tablespoons?","spoons?","spoonfuls?",
  /* the measures the safety audit of 9dd1b13 found opening a name ("Bowlful dal", "Serving dal", "Karchi dal", "Plateful rice", "Scoop dal",
     "Pieces chicken", "Kilo chicken", "Ml milk"; fix-r13); "Portion control salad" keeps its name (below) */
  "bowlfuls?","platefuls?","glassfuls?","cupfuls?","mugfuls?","servings?","portions?","helpings?","scoops?","pcs?","pieces?","ladles?","ladlefuls?",
  "karc?hhi\\w*","karchi","mutth?i\\w*","muthi","kilos?","litres?","liters?","ml"];
/* the size before it is any of MEASSIZE (fix-r14; safety audit of 7eaadcf, backlog: "Full plate rice", "Heaped spoon ghee", "Level tsp ghee") */
var MEASBARE=new RegExp("^(?:an?\\s+)?(?:"+MEASSIZE+"\\s+)?(?:"+MEASW.filter(function(w){return MEASOPEN.indexOf(w)>=0;}).join("|")+")(?:\\s+(?:of|bhar))?\\s+(?!(?:cakes?|noodles|vermicelli|control)\\b)(?=[a-z])","i");
/* a measure word that ends a name, with no number before it, goes the same way ("Paneer portion" shows "Paneer", "Ghee teaspoon" "Ghee",
   "Salt pinch" "Salt"; fix-r12): only the words that never end a food's own name. A bowl, plate, cup, glass, mug, slice, piece, spoon or
   tumbler stays ("Kala chana chaat bowl", "Curd cup", "Coffee mug", "Cucumber slices"), and so do vati ("Dal vati") and katori, whose own
   guard below drops the name */
var MEASENDW=["portions?","servings?","helpings?","tsps?","tbsps?","teaspoons?","teaspoonfuls?","tablespoons?","tablespoonfuls?","spoonfuls?","handfuls?","fistfuls?",
  "pinch(?:es)?","scoops?","ladles?","ladlefuls?","bowlfuls?","cupfuls?","glassfuls?","platefuls?","mugfuls?","tumblerfuls?","chammach\\w*","chamach\\w*","chammuch",
  "mutth?i\\w*","muthi","karc?hhi\\w*","karchi","kgs?","kilos?","kilograms?","litres?","liters?","ltrs?","ml"];
var MEASEND=new RegExp("(\\b[a-z]+)\\s+(?:"+MEASW.filter(function(w){return MEASENDW.indexOf(w)>=0;}).join("|")+")$","i");
var CNTDBL=new RegExp("\\bdouble\\s+"+CNTMEAS+"\\b\\.?(?:\\s+(?:of|bhar)\\b)?","gi");
/* katori in every form ("katori", "katoris", "katoriyan", "katoree", and "katora", "katore": safety audit of b4633dd) is a household measure (S8) */
var KATORI=/\b(?:katori|katoree|katora|katore)\w*/i;
/* counts in digits. In a plate's names every number goes (the prompt asks for none; S8). */
/* the digit count takes the measure after it from the one list, with a size before it and an "of" after it ("1 tsp of ghee" goes whole, so
   no "with of" is left), and a range ("2 to 3", "2-3", "2 or 3"; fix-r12) */
/* (a size with no measure after it goes only as small, medium or large, as before: "1 full fat curd" keeps "Full fat curd") */
var DIGMEAS="(?:(?:"+MEASSIZE+"\\s+)?"+CNTMEAS+"\\b\\.?(?:\\s+(?:of|bhar)\\b)?|(?:small|medium|large)\\b)";
var DIGNUM="\\d+(?:[.\\/\\u2044]\\d+)?";
var DIGALL=new RegExp("\\b"+DIGNUM+"(?:\\s*(?:-|to|or)\\s*"+DIGNUM+")?\\s*(?:x\\s+)?"+DIGMEAS+"?","gi");
/* THE MENU NUMBER RULE, kept in this one place (owner, 16 Nov, option survey: "Short keep-list (Recommended)"): "Keep a number only if it is
   a known name number ("65", "7 Up", and the few others in recorded menus); remove every other number. A miss costs a dish its number, never
   shows a price. "Tandoori Roti 2" becomes "Tandoori Roti"." It replaces the rule by position and the price guessing from the typed menu.
   - The keep-list. The recorded menus under eval/ (typed and photo, as_written too) hold no number that is part of a dish's name: every
     number in them is a price, a count or grams. So the list is the owner's two examples. "65" is kept only after a word of the dishes
     named that way when that word opens the name ("Chicken 65", "Gobi 65", "Paneer 65", "Chicken 65 Biryani"), never on its own or after
     another word, where it would be a price ("Sweet Lassi 65", "Tea 65", "Aloo Gobi 65", "Butter Chicken 65"); for the same reason not
     after "veg" or "egg" ("Mix Veg 65", "Boiled Egg 65"). So "Veg 65", "Egg 65" and "Andhra Chicken 65" lose it, the accepted cost.
   - Every other number goes, with its count, measure or piece word if one follows ("Paneer Tikka 6 pcs", "Mutton Biryani 1 Kg", "Veg Thali
     2 Person", "7 Cup Barfi", "3 in 1"), and the price with it ("Veg Thali 120", "Tandoori Roti 2", "Chicken 555", "5 Star Thali" shows "Star Thali").
   - A marked price goes whole first, with its mark ("- Rs 240", "Rs. 240", "\u20B9240", "240/-", ": 240", "@ 240"). */
var MENUKEEP=/^(?:chicken|gobi|gobhi|paneer|mushroom|fish|prawns?|mutton|baby\s+corn)\s+65\b|\b7[\s-]*up\b/gi;
var MENUMEAS="(?:(?:pcs?|pieces?|nos?|bowls?|cups?|glass(?:es)?|katori\\w*|plates?|plts?|tbsp|tsp|spoons?|ladles?|slices?|small|medium|large|g|gm|grams?|ml|servings?|portions?|kgs?|kilos?|ltrs?|litres?|liters?|l|handis?|persons?|people|pax|inch(?:es)?)\\b\\.?)";
var MENUCOUNT=new RegExp("\\b\\d+\\s+in\\s+\\d+\\b|\\b\\d+(?:[.\\/\\u2044]\\d+)?\\s*(?:x\\s+)?"+MENUMEAS+"(?:\\s+(?:of|bhar)\\b)?|\\b\\d+(?:[.\\/\\u2044]\\d+)?(?:\\s*x\\b)?|\\bx\\s*\\d+\\b","gi");
/* a count before a last word the name already holds goes with that word ("Chole Bhature 2 Bhature 120" shows "Chole Bhature"; "Paneer Butter
   Masala with 2 Butter Naan" keeps its "Butter"; safety audit c2) */
function menuCount(h){var keep=[],m;MENUKEEP.lastIndex=0;while((m=MENUKEEP.exec(h)))keep.push([m.index,m.index+m[0].length]);
  return h.replace(MENUCOUNT,function(x){var at=arguments[arguments.length-2];return keep.some(function(k){return at>=k[0]&&at<k[1];})?x:" ";});}
/* a menu name's marked price, with its mark, at the end ("Chicken 65 - Rs 240", "Dal Tadka \u20B9200", "Thali 120/-") */
function menuPrice(h){return h.replace(/\s*(?:[-:@]\s*(?:(?:rs\.?|inr|\u20B9)\s*)?|(?:rs\.?|inr|\u20B9)\s*)\d+(?:\.\d+)?\s*(?:\/-)?$/i,"").replace(/\s*\d+(?:\.\d+)?\s*(?:\/-|rs\.?)$/i,"").trim();}
function showName(t,o){o=o||{};if(typeof t!=="string")return "";t=norm(t).replace(EMO,"").replace(/\s+/g," ").trim();if(!t||NONLATIN.test(t))return "";
  /* a short bracket of words says what the food is ("Fried Rice (Veg)", "Biryani (cauliflower rice)") and is kept; any other is taken off,
     and so is one that holds a count or a portion ("(one bowl)", "(two eggs)", "(half plate)", "(two)", "(Half)"; safety audit M2) */
  var keep="",kb=/\(([A-Za-z]{2,}(?: [A-Za-z]{2,}){0,2})\)/.exec(t);if(kb&&!countIn(kb[1]))keep=" ("+kb[1]+")";
  var h=t.replace(/\s*(?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})/g,"").trim();if(/[()\[\]{}]/.test(h))return "";
  if(o.price)h=menuPrice(h);
  /* a count, and the measure or piece word after it, is never shown (S8): the item carries its grams ("2 plain dosas" shows "Plain dosas") */
  h=h.replace(/\s+[-\u2013\u2014]\s+/g," ");h=(o.price?menuCount(h.replace(/\b([a-z]+)\b(.*?)\s+\d+\s+\1((?:\s+\d+(?:\.\d+)?)*)$/i,"$1$2$3")):h.replace(DIGALL," ")).replace(/\s+/g," ").trim();
  /* a count written as a word goes the same way (S8; final audit M2): "with two whole eggs", "One bowl dal", "Half plate rice" */
  h=cntOff(cntOff(h,CNTBIG),CNTWORD).replace(CNTQTY," ").replace(CNTDBL," ").replace(/\s+/g," ").replace(/\s+,/g,",").trim().replace(/^(?:of|and|with|or|for)\s+|\s+(?:of|and|with|x|or|for)$/gi,"").trim();   /* no joining word is left alone at an end: "Combo for Two" shows "Combo", "Two or three rotis" "Rotis" (safety audit c2); "folded in" keeps its "in" */
  /* a measure with no number before "of" is a household measure too: "Glass of buttermilk", "A bowl of dal", "with a cup of curd" lose it;
     "Cup cake" and "Buddha bowl" keep their names (S8; Critic round 39, finding 4) */
  h=h.replace(MEASOF,function(m,pre){return pre||"";}).replace(MEASBARE,"").replace(/\s+/g," ").trim().replace(MEASEND,"$1");
  var ok=o.price?menuNameOK:nameOK,parts=h.split(/\s*,\s*/).filter(Boolean);if(!parts.length)return "";
  h=parts.length>1&&/\band\b/.test(parts[parts.length-1])&&parts.every(ok)?parts.join(", "):parts[0];
  if(KATORI.test(h)||(h+keep).length>(o.max||60))return "";   /* a katori is a household measure (S8) */
  return h.split(", ").every(ok)?h.charAt(0).toUpperCase()+h.slice(1)+keep:"";}
/* a bracket holds a count or a portion when the count rules would change it, or it names a measure, a katori or a size (S8; safety audit M2);
   "no" alone is not the measure "nos": "(no ghee)" says what the food is, and "gram" alone is a pulse: "(gram flour)", "(Bengal gram)" */
var MEASBRACKET=new RegExp("\\b(?:"+MEASW.map(function(w){return w==="nos?"?"nos":w;}).filter(function(w){return ["g","gms?","grams?"].indexOf(w)<0;}).join("|")+")\\b","i");
function countIn(b){return MEASBRACKET.test(b)||new RegExp("^(?:half|full|quarter|single|double|"+CNTHINDI+")$","i").test(b)||
  cntOff(cntOff(b,CNTBIG),CNTWORD).replace(CNTQTY," ").replace(CNTDBL," ")!==b;}
/* a menu name has the name shape once its keep-list numbers are read as words: every digit shown sits inside a keep-list name ("Chicken 65",
   "7 Up"); a name that is only a number is not shown */
var MENUSHAPE=NAMESHAPE;
function menuNameOK(t){return typeof t==="string"&&MENUSHAPE.test(t.replace(MENUKEEP,function(k){return k.replace(/\d+/g,"Num");}));}
/* THE RAW-FIELD RULE (fix-r14; safety audit of 7eaadcf, B1, M1, M2 and m3, one cause: the engine cut, blanked or joined a model field
   before the check read it). Every safety check reads the whole field the model wrote, folded at intake (norm) and nothing else; cleaning,
   cutting and blanking are for what is shown. A field over its cap, in a script the checks cannot read, or not text at all gives null, and
   the caller drops the element it belongs to: it is never cut to fit. An absent field is "". */
function modelText(t,cap){if(t==null)return "";if(typeof t!=="string")return null;t=norm(t).replace(EMO,"").replace(/\s+/g," ").trim();return t.length>cap||NONLATIN.test(t)?null:t;}
function rawName(t){return modelText(t,200)||"";}   /* the whole name, for the checks (the dormant menu code; the live paths use modelText and drop on null) */
var TASTEW=/^(?:smoky|tangy|crunchy|crisp|crispy|spicy|mild|fresh|savoury|savory|sour|zesty|earthy|peppery|herby|lemony|warm|warming|cooling|soft|hearty|homely|comforting|chewy|tender|juicy|bright|sharp|robust|rustic|fragrant|aromatic|light|smooth)$/;   /* taste notes come from this closed list only */
/* each word list as the one tag it stands for */
var TAGLISTS=function(){return {meat:MEATW,fish:FISHW,egg:EGGW,dairy:DAIRYW,wheat:LEAVEW.wheat,nuts:LEAVEW.nut,soya:LEAVEW.soya,onion_garlic:ONIONW,root_veg:ROOTW,sweet:SWEETS,salty_side:SALTY};};
/* "" when the declared contents pass; otherwise why the item is dropped. A missing, empty or unknown list fails (literal rule). */
function contentsBad(a,name,p,o){o=o||{};
  if(!Array.isArray(a))return "contents-missing";
  for(var i=0;i<a.length;i++)if(TAGS.indexOf(a[i])<0)return "contents-unknown";
  if(!a.length)return "contents-empty";
  var b=barredTags(p,o.sweetOK);
  for(var j=0;j<a.length;j++)if(b.indexOf(a[j])>=0)return "contents";
  return "";}
function tagList(a){return Array.isArray(a)?a.filter(function(t,i){return TAGS.indexOf(t)>=0&&a.indexOf(t)===i;}):[];}
/* text in a script the checks cannot read (any letter outside Latin, such as Devanagari or Tamil) is not shown in a model-written field */
var NONLATIN=/[^\p{Script=Latin}\P{L}]/u;
/* refer_reason on every reply that answers typed text: any value other than "none" is a referral (S7) */
function referred(r){return !r||r.refer_reason!=="none";}
/* a referral the reply itself makes, with the engine's own fixed words: "other_urgent" keeps the line to get help now (release audit, F01: it was dropped), and "kidney" or "pregnancy" says which, so the page can ask if it is about the client (F05).
   The reply format is as it was: refer_reason is read, nothing new is asked for */
function aiRefer(r){var o={status:"refer",read:SAFETY},w=r?r.refer_reason:"";if(w==="other_urgent"&&typeof URGENTLINE==="string")o.urgent=URGENTLINE;if(w==="kidney")o.kp="kidney";if(w==="pregnancy")o.kp="preg";return o;}

/* ---------- cleaning ---------- */
/* The owner's banned words (handoff rule 13). Text the model writes in its own voice is dropped when it uses one; the prompts ask for
   none. Dish names the model copies letter for letter from a menu keep their words (quoted(), checked against the typed menu); a name the
   model writes for what the person typed keeps a word only when the person typed it (own()). */
var BANW=["real","quiet","quietly","simply","seamlessly","effortlessly","exactly","just works","journey","unlock","empower","smart","magic","game-changer",
  "revolutionary","transform","curated","tailored","personalised","holistic","wellness journey"];
/* each of the owner's words with the forms it takes in a sentence (comparatives, adverbs, past tenses, nouns) */
var BANFORMS=["real(?:ness)?","quiet(?:er|est|ly|ness)?","simply","seamless\\w*","effortless\\w*","exactly","just[\\s-]works","journey\\w*","unlock\\w*",
  "empower\\w*","smart(?:er|est|ly|ness|s)?","magic(?:al|ally)?","game[\\s-]?chang\\w*","revolutionary","transform\\w*",
  "curat\\w*","tailor\\w*","personali[sz]\\w*","holistic\\w*","wellness[\\s-]journeys?"];
var BANRX=new RegExp("(^|[^a-z])("+BANFORMS.join("|")+")(?![a-z])","i");
function quoted(t,max){if(typeof t!=="string")return "";t=norm(t);if(NONLATIN.test(t))return "";t=t.replace(EMO,"").replace(/!+/g,".").replace(/\s+/g," ").trim();return t.length>max?t.slice(0,max-1).replace(/\s+\S*$/,"")+"\u2026":t;}
function clean(t,max){t=quoted(t,max);return BANRX.test(t)?"":t;}
/* A name the model writes for something the person typed (the Rescue dish, the log's title and foods) keeps one of the words only when the
   person typed that word themselves (a dish they named that way); otherwise the name is dropped. */
function own(t,max,typed){var q=quoted(t,max),SW=/^(?:a|an|the|of|and|or|with|to|in|on|for|is|it|this|that|one|your)$/;
  function pairs(text,w){var x=String(text||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" "),out=[];
    for(var i=0;i<x.length;i++){if(x[i]!==w)continue;var j=i-1,k=i+1;while(j>=0&&SW.test(x[j]))j--;while(k<x.length&&SW.test(x[k]))k++;
      if(j>=0&&j>=i-2)out.push("b:"+x[j]);if(k<x.length&&k<=i+2)out.push("a:"+x[k]);}return out;}
  var re=new RegExp(BANRX.source,"ig"),m,ql=q.toLowerCase();
  /* the word stays only when the person typed it beside the same content word (a dish they named that way), at most one small word between */
  while((m=re.exec(ql))){var w=m[2].replace(/[^a-z]+/g," ").trim();if(/\s/.test(w))return "";
    var mine=pairs(typed,w),theirs=pairs(ql,w);if(!theirs.some(function(p){return mine.indexOf(p)>=0;}))return "";}
  return q;}
var REFERW=["none","pregnancy","kidney","other_urgent"];
/* D1 and S7 in the prompts: every food carries its declared contents; every reply to typed text carries refer_reason */
function containsText(){return "- contains: every dish, item, swap and change carries contains, the list of these tags that are in it: "+TAGTEXT+". Tag honestly by what the food is made of and cooked with, not by its name (dal tadka cooked in ghee with garlic is dairy and onion_garlic; a gulab jamun is dairy and sweet). Each tag at most once. Never an empty list: a food with none of these tags gives [\"plain\"]. The app checks the tags against the person's rules.";}
function nameText(){return "- Every name (item, swap, a food a change adds, dish, side) is plain letters, spaces and hyphens only: no digits, commas, brackets or other marks, and no counts or measures in words (\"Paneer tikka\", not \"Paneer tikka, charred\"; \"Idli\", not \"Two idli\" or \"Plate of idli\"). A name in any other shape is not shown.";}
function referText(){return "- refer_reason: \"none\", unless what they wrote says they are pregnant or breastfeeding (\"pregnancy\"), have a kidney condition (\"kidney\"), or describes something urgent for a doctor (\"other_urgent\"), in any language or spelling. Any value but \"none\" sends them to their coach or doctor.";}
function voiceText(){return "- Plain, calm English in every field. Never use any of these words: "+BANW.join(", ")+".";}
/* num() clamps. It is no longer used for any field the phone sends (fix-r18, below); the two engine lines that still call it read a Rescue
   dish's grain grams, a figure the model wrote and the figure rule already covers */
function num(v,lo,hi){v=Math.round(+v);return isFinite(v)?Math.max(lo,Math.min(hi,v)):null;}
/* ---------- request intake (fix-r18; safety audit of 21a04a3, B1) ----------
   The rule, for every field the phone sends: "not given" stays not given on both sides; a value the set-up can store is read as sent, the same
   on the phone and in the engine; a value the set-up cannot store is refused (the request is a bad_request) and is never moved into a range.
   num() broke the first part: it clamps before a caller's "||0" can see the zero, so a client with an age and no height or weight (the phone
   sends cm 0, kg 0) was told to the model as 120 cm and 30 kg. What "not given" is differs by field and is set where the field is read:
   the body figures take 0, null and ""; the hour, the day number and the appetite take null and "" (0 is a given hour; an appetite of 0 is not
   storable); a food-file figure takes null and "" (0 is a given amount).
   intakeNum(v, none, lo, hi, round) -> {v:null} not given | {v:n} a whole number from lo to hi | {bad:true} refused. round: a figure the phone
   computes (the day's sums) may carry a fraction and is rounded, as it always was; a field the person types is never rounded. */
function intakeNum(v,none,lo,hi,round){
  if(v===undefined||none.indexOf(v)>=0)return {v:null};
  var n=typeof v==="number"?v:(typeof v==="string"&&/^[0-9]{1,5}$/.test(v)?+v:NaN);
  if(!isFinite(n))return {bad:true};
  if(round)n=Math.round(n);
  return n===Math.round(n)&&n>=lo&&n<=hi?{v:n}:{bad:true};
}
/* the set-up's bounds for the three body figures: the phone's input handler and its load read these same numbers (bodyRead in src/v6/app.js).
   The age starts at 18: the engine has never planned for a younger client (its old line read an age under 18 as not given), and the set-up
   now says so instead of showing a target the engine would not use. */
var BODYB={age:[18,95],cm:[120,215],kg:[30,200]};
function bodyIn(v,k){var g=intakeNum(v,[0,null,""],BODYB[k][0],BODYB[k][1]);return g.bad?null:(g.v||0);}   /* 0 not given; null refused */
function profileRefused(x){return !!x&&typeof x==="object"&&["age","cm","kg"].some(function(k){return bodyIn(x[k],k)===null;});}
/* a partial body entry (fix-r20; owner, 22 Nov, "Ask for the missing figure"): one or two of age, height and weight given is not a state the set-up lets a client finish, so it is
   unstorable and refused, like a figure outside its bounds. All three given, or none, is read. The refusal has its own code (body_partial) so the phone can say what is missing */
function profilePartial(x){if(!x||typeof x!=="object")return false;var n=["age","cm","kg"].filter(function(k){return bodyIn(x[k],k)>0;}).length;return n>0&&n<3;}
/* the figure rule (fix-r15; safety audit of c666d34, B1 and m5): a figure the model writes is taken as written or its element is dropped.
   An integer in the field's range is the figure; anything else (past either end of the range, a zero where zero is no amount, null, a
   string, a fraction, a word) is null, and the caller drops the element the figure belongs to. Nothing is cut or rounded to fit, so a figure
   shown or checked is the figure the model wrote. */
function fig(v,lo,hi){return typeof v==="number"&&isFinite(v)&&Math.round(v)===v&&v>=lo&&v<=hi?v:null;}
/* a field the schema asks for but an older reply shape leaves out (a one-tap change's minutes, its grain grams after, an add_grams with no
   food added) is read as not given; written, it is read by fig() */
function figOpt(o,k,lo,hi){return !o||!(k in o)?{v:null,ok:true}:{v:fig(o[k],lo,hi),ok:fig(o[k],lo,hi)!=null};}
/* the ranges of a plate's figures: a plate after any swap or change stays inside them, or that swap, change or combination is not offered */
var PLATER={kcal:[40,2500],protein:[0,250],carbs:[0,400],fats:[0,200],fiber:[0,80]};
function plateIn(n){return Object.keys(PLATER).every(function(k){return n[k]>=PLATER[k][0]&&n[k]<=PLATER[k][1];});}
var GROUPS=["protein","greens","carbs","fats","other"];

/* ---------- the meal Gemini returns: [S] CURATED_MEALS + [P] MEALS_DB, in grams and kcal (D3) ---------- */
var ALCH=["protein","glucose","express","gut"];
var ALCHLABEL={protein:"More protein",glucose:"Gentler on sugar",express:"10-minute version",gut:"Easy on the gut"};
/* Validate one meal. Returns {meal} or {drop: reason}. */
/* Figures agree (Codex re-audit C, 15 Nov): the kcal shown is within the base energy check's 15 % (or 25 kcal for small figures) of
   4 x protein + 4 x carbs + 9 x fats, for a plate, a menu order and a Rescue dish, as planned and for every combination a client can make.
   One rule, used everywhere: in the engine, at render and before logging. */
var EGAP=0.15,EGAPK=25;   /* 15 %: the base energy check; 25 kcal: the menu check's floor for small figures. One rule for plates, menus and Rescue */
function figsAgree(n){if(!n||!(n.kcal>0))return false;var est=4*n.protein+4*n.carbs+9*n.fats;return Math.abs(est-n.kcal)<=Math.max(n.kcal*EGAP,EGAPK);}
function addN(n,d){return {kcal:n.kcal+(d.deltaKcal||0),protein:n.protein+(d.deltaProtein||0),carbs:n.carbs+(d.deltaCarbs||0),fats:n.fats+(d.deltaFats||0),fiber:n.fiber+(d.deltaFiber||0)};}
/* every protein swap x base swap x set of one-tap changes, enumerated (not sampled); while any combination's figures disagree, the option in it
   whose own delta is furthest from its macros is dropped. The first swap of each list is the plate as planned and is never applied. */
function pruneCombos(n,swaps,al){var keys=Object.keys(al),dropped=0;
  function off(d){return Math.abs((d.deltaKcal||0)-(4*(d.deltaProtein||0)+4*(d.deltaCarbs||0)+9*(d.deltaFats||0)));}
  for(var guard=0;guard<40;guard++){var bad=null;keys=Object.keys(al);
    var P=swaps.protein.length?swaps.protein:[null],B=swaps.base.length?swaps.base:[null];
    for(var i=0;i<P.length&&!bad;i++)for(var j=0;j<B.length&&!bad;j++)for(var mask=0;mask<(1<<keys.length)&&!bad;mask++){
      var parts=[];if(i>0)parts.push(["protein",i]);if(j>0)parts.push(["base",j]);keys.forEach(function(k,b){if(mask&(1<<b))parts.push(["al",k]);});
      var x=n;parts.forEach(function(q){x=addN(x,q[0]==="al"?al[q[1]]:swaps[q[0]][q[1]]);});
      if(!figsAgree(x)||!plateIn(x))bad=parts;}   /* and every combination stays inside a plate's ranges (fix-r15) */
    if(!bad)break;
    var worst=bad.slice().sort(function(a,b){var da=a[0]==="al"?al[a[1]]:swaps[a[0]][a[1]],db=b[0]==="al"?al[b[1]]:swaps[b[0]][b[1]];return off(db)-off(da);})[0];
    if(!worst)break;dropped++;if(worst[0]==="al")delete al[worst[1]];else swaps[worst[0]].splice(worst[1],1);}
  return dropped;}
function checkMeal(m,p){
  if(!m||typeof m!=="object")return {drop:"shape"};
  /* the raw-field rule (fix-r14): every field is read whole. More than seven items (safety audit of 7eaadcf, M2: an eighth item was neither
     checked nor shown while its energy stayed in the figures), a title over 70 characters, a grain name over 200 or what it is made of over
     40, or a field that is not readable text, drops the plate; nothing is cut to fit. The subtitle (never shown) is read whole up to 1,000
     characters and drops the plate beyond: a cap for time only (fix-r15; safety audit of c666d34, m9: a 60,000-character subtitle took
     about 1.4 s a plate), about five times the longest of the 1,157 distinct recorded subtitles (209 characters; 20 run past 120). */
  var mi=Array.isArray(m.items)?m.items:[];if(mi.length>7)return {drop:"shape"};
  var gr=m.grain&&typeof m.grain==="object"?m.grain:{},rawTitle=modelText(m.title,70),rawSub=modelText(m.subtitle,1000),rawGF=modelText(gr.food,200),rawGM=modelText(gr.made_of,40);
  if(rawTitle==null||rawSub==null||rawGF==null||rawGM==null)return {drop:"shape"};
  var items=mi.map(function(it){
    var rf=modelText(it&&it.food,200);return {food:rf&&!BANRX.test(rf)?showName(rf):"",rawFood:rf||"",grams:fig(it&&it.grams,1,800),group:GROUPS.indexOf(it&&it.group)>=0?it.group:"other",raw:it&&it.contains};
  });
  /* what each item is made of (release audit, F04): the raw ingredients in plain words, read whole by the food rules and never shown. It can only hold a plate back:
     no ingredient list excuses a name or a tag. Older recorded replies have no such field; the server refuses a live reply without it (checkReply6) */
  var madeBad=false,made=mi.map(function(it){if(!it||typeof it!=="object"||!("made_with" in it))return "";var w=modelText(it.made_with,200);if(w==null||w.trim().length<2)madeBad=true;return w||"";}).join(" ; ").replace(/,/g," ; ");
  if(madeBad)return {drop:"shape"};
  /* every item is a model name: it has the name shape, grams and its own tags, or the whole plate is dropped, so the figures always match
     the items shown (S8, S10; safety round 5) */
  if(items.some(function(it){return !it.grams||!it.food;}))return {drop:"shape"};
  if(items.length<2)return {drop:"shape"};
  /* declared contents first (D1): the plate and each item, so a drop says which net caught it */
  var cb=contentsBad(m.contains,rawTitle,p);for(var ci=0;!cb&&ci<items.length;ci++)cb=contentsBad(items[ci].raw,items[ci].food,p);
  if(cb)return {drop:cb};
  items.forEach(function(it){it.contains=tagList(it.raw);delete it.raw;});var rawItems=items.map(function(i){return i.rawFood;}).join(" ; ");
  /* the model's own title and subtitle are read for the food rules but never shown: the engine writes both from the checked items */
  /* the names are read apart (" ; "), so no rule reads the last word of one name with the first of the next ("Jowar roti" then "Rice milk"
     is not "roti rice milk"; fix-r12) */
  var all=rawTitle+" ; "+rawSub+" ; "+rawItems+" ; "+rawGF+" ; "+rawGM;
  /* the grain item is a thalipeeth or muthia with no flour in its name, and the reply says what it is made of: one millet alone, with no wheat tag (a wheat tag dropped the plate above). It is read under that name (F51) */
  if(rawGF&&/^(?:bajra|jowar|jwari|makki|maize|ragi|nachni|rajgira|kuttu|singhara)(?: (?:millet|flour|atta))?$/i.test(rawGM.trim())&&/\b(?:thalipeeth|muthia|muthiya|dhebra)$/i.test(rawGF)&&!/\b(?:bajra|jowar|jwari|makki|maize|ragi|nachni|rajgira|kuttu|singhara) \S+$/i.test(rawGF))
    all=all.split(rawGF).join(rawGF.replace(/(\S+)$/,rawGM.trim().split(" ")[0]+" $1"));   /* what the grain is made of counts (S1), read whole (fix-r14) */
  if(crosses(all,p)||crosses(made,p))return {drop:"diet"};
  if(supp(all)||supp(made))return {drop:"supplement"};
  if(typeof soakKind==="function")items.forEach(function(it,ix){var k=soakKind(it.rawFood,mi[ix]&&mi[ix].made_with);if(!k&&mi[ix]&&typeof mi[ix].soak==="string"&&/^(?:batter|night|sprouts|hours)$/.test(mi[ix].soak))k=mi[ix].soak;if(k)it.soak=k;});   /* one line on the plate says what must be started before (F48, F50) */
  var title=engineTitle(items),sub=engineSub(items);
  var dg=declaredGrain(m.grain,items),rawNames=items.map(function(i){return i.rawFood||"";});items.forEach(function(it){delete it.rawFood;});   /* the grain is identified on the raw names */
  if(p.health==="diabetes"&&p.slot!=="snack"&&!dg)return {drop:"diabetes-grain"};   /* rule 3: a declared grain item, made of a true grain, on the plate, 30 g or more */
  var n={kcal:fig(m.kcal,40,2500),protein:fig(m.protein,0,250),carbs:fig(m.carbs,0,400),fats:fig(m.fats,0,200),fiber:fig(m.fiber,0,80)};
  if(n.kcal==null||n.protein==null||n.carbs==null||n.fats==null||n.fiber==null)return {drop:"numbers"};
  /* the minutes and the grain's grams are figures too: written out of range or not as a number, the plate is not offered (fix-r15) */
  var pM=figOpt(m,"prepMinutes",0,180),gG=figOpt(m.grain&&typeof m.grain==="object"?m.grain:null,"grams",0,1500);if(!pM.ok||!gG.ok)return {drop:"numbers"};
  /* a pulse soaked overnight takes its pressure-cooking time, once the dietitian gives the figure (F48, PARAM.clinic) */
  var sm=typeof PARAM==="object"?PARAM.clinic.soakedMin:null;if(typeof sm==="number"&&pM.v>0&&pM.v<sm&&items.some(function(i){return i.soak==="night";}))pM.v=sm;
  var est=4*n.protein+4*n.carbs+9*n.fats;
  if(!figsAgree(n))return {drop:"energy"};
  if(typeof tableCheck==="function"){var tc=tableCheck(items,n,p);if(tc.drop)return {drop:tc.drop};if(tc.n)n=tc.n;}   /* off until the dietitian fills the limits on Sheet B (F20) */
  var low=p.medsUsual||0;if(low&&n.kcal<low)return {drop:"meds-low"};   /* on insulin or sugar tablets a plate under the meal's usual size is not offered (owner, 15 Nov, option survey: "Drop plates under usual (Recommended)"; S6) */
  /* the carbohydrate range on insulin or sugar tablets: off until the doctor signs it (F10, PARAM.clinic) */
  var carbBad=function(x){return typeof carbsOut==="function"&&carbsOut(x,p,p.slot);};if(carbBad(n))return {drop:"meds-carbs"};
  /* swaps (fix-r14; safety audit of 7eaadcf, B1 and m3): the name and what it is made of are read whole by every word check; the cleaned
     made_of is only what travels with the swap. More than three in a list drops that list; a name over 200 characters or a made_of over 40
     drops the swap. */
  function swapList(list,kind){var L=Array.isArray(list)?list:[];if(L.length>3)return [];return L.map(function(s){
      var mo=modelText(s&&s.made_of,40),rf=modelText(s&&s.food,200);return {food:rf&&mo!=null&&!BANRX.test(rf)?showName(rf):"",rawFood:rf||"",rawMade:mo||"",made_of:mo&&isGrainMaterial(mo)?clean(mo,40):"",raw:s&&s.contains,grams:fig(s&&s.grams,1,800),deltaKcal:fig(s&&s.deltaKcal,-400,400),deltaProtein:fig(s&&s.deltaProtein,-40,40),deltaCarbs:fig(s&&s.deltaCarbs,-80,80),deltaFats:fig(s&&s.deltaFats,-40,40),deltaFiber:fig(s&&s.deltaFiber,-20,20)};})
    /* (fix-r15; safety audit of c666d34, B1) a swap's grams and deltas as written, or the swap is not offered: a delta past its range is
       dropped, never cut, so the S6 line below reads the model's own figure; the plate after the swap stays inside a plate's ranges */
    .filter(function(s){return s.grams!=null&&s.deltaKcal!=null&&s.deltaProtein!=null&&s.deltaCarbs!=null&&s.deltaFats!=null&&s.deltaFiber!=null&&plateIn(addN(n,s));})
    /* a swap stays near the plate's own calories: within 15 %, or 25 kcal on a small plate (release audit, F28; the same two figures as EGAP) */
    .filter(function(s){return swapNear(s,n);})
    .filter(function(s){return !!s.food&&!contentsBad(s.raw,s.food,p)&&!crosses(s.rawFood+" ; "+s.rawMade,p)&&!supp(s.rawFood+" ; "+s.rawMade)&&!(low&&n.kcal+s.deltaKcal<low)&&!carbBad(addN(n,s))&&
      /* rule 3: with diabetes a base swap is a whole grain or millet, so no tap takes the grain off the plate */
      !(kind==="base"&&p.health==="diabetes"&&p.slot!=="snack"&&!(isGrainMaterial(s.rawMade)&&isGrain(s.rawFood)&&s.grams>=30))&&
      /* round 13: a protein swap takes the place of the first protein item. It may not take the place of the declared grain item, for any
         client at any meal: a protein swap and a grain swap would both land on that one item, and the plate logged would not be the plate
         shown (S10; final audit M1) */
      !(kind==="protein"&&dg&&firstProt&&sameName(firstProt.food,dg.food));}).map(function(s){s.contains=tagList(s.raw);delete s.raw;delete s.rawFood;delete s.rawMade;return s;});}
  var firstProt=items.filter(function(i){return i.group==="protein";})[0];
  var sw=m.swaps||{},swaps={protein:swapList(sw.protein,"protein"),base:swapList(sw.base,"base")};
  /* one-tap changes: the engine writes the label and the note from the change's structure (the food it adds, by name, with its grams; the
     grain left; the minutes; the figures). The model's own note, if it sends one, is read for the grain and food rules and never shown. */
  var al={},am=m.alchemy||{};
  ALCH.forEach(function(k){var a=am[k];if(!a||typeof a!=="object")return;
    /* (fix-r15; safety audit of c666d34, B1 and m5) every figure as written, or the change is not offered: a delta past its range drops, never
       cut; the minutes and the grain grams after, when given, are read the same way (an older reply shape leaves them out); a food added
       takes its own grams, 1 to 500, and with none added the grams are 0 or not given. The plate after the change stays inside a plate's
       ranges. */
    var mi=figOpt(a,"minutes",0,180),ga=figOpt(a,"grain_grams_after",0,800);
    var x={suffix:ALCHLABEL[k].toLowerCase(),deltaKcal:fig(a.deltaKcal,-400,400),deltaProtein:fig(a.deltaProtein,-10,40),deltaCarbs:fig(a.deltaCarbs,-80,40),deltaFats:fig(a.deltaFats,-30,30),deltaFiber:fig(a.deltaFiber,-10,20),minutes:mi.v};
    if(!mi.ok||!ga.ok||x.deltaKcal==null||x.deltaProtein==null||x.deltaCarbs==null||x.deltaFats==null||x.deltaFiber==null||!plateIn(addN(n,x)))return;
    var raw=String(a.titleSuffix||"")+". "+String(a.note||""),after=ga.v,rawItem=modelText(a.add_item,200),item=rawItem&&!BANRX.test(rawItem)?showName(rawItem,{max:40}):"",ag=figOpt(a,"add_grams",0,500),ig=item?fig(a.add_grams,1,500):null;
    if(rawItem==null||(rawItem&&!item)||(item&&!ig)||!ag.ok)return;   /* an item over its cap or not readable text: the change is not offered (fix-r14) */
    /* the food a change takes off or trims (release audit, F21 to F24): one item on this plate, by its own name, with fewer grams left. Never a grain, for any client:
       grain moves only through grain_grams_after, with its own checks (S5, S10). A name that is not on the plate, or is there twice, and the change is not offered */
    var rawCut=modelText(a.cut_item,200),ca=figOpt(a,"cut_grams_after",0,800),cut=null;if(rawCut==null||!ca.ok)return;
    if(rawCut.trim()){var ch=items.filter(function(i,ix){return sameName(i.food,rawCut)||sameName(rawNames[ix],rawCut);});if(ch.length!==1||ca.v==null||ca.v>=ch[0].grams)return;cut=ch[0];
      if(dg&&sameName(cut.food,dg.food)||isGrain(cut.food)||cut.contains.indexOf("grain")>=0||cut.contains.indexOf("wheat")>=0)return;
      if(ca.v===0&&items.length-1+(item?1:0)<3)return;}
    if(contentsBad(a.contains,item||raw,p)||crosses(raw+" ; "+rawItem,p)||supp(raw+" ; "+rawItem))return;
    if(carbBad(addN(n,x)))return;
    if(low&&n.kcal+x.deltaKcal<low)return;   /* S6: a change that takes the plate under the usual size on medicine */
    x.contains=tagList(a.contains);
    CUR_SLOT=p.slot||"";var kg=dg&&after!=null&&after>=Math.max(30,dg.grams*0.5)&&keepsGrain(raw,n.carbs,x.deltaCarbs);CUR_SLOT="";
    if(p.health==="diabetes"&&p.slot!=="snack"&&!kg)return;   /* rule 3: the grain stays, at least half of it, and no wording takes it off */
    /* with no declared grain item nothing ties a change's grain grams to an item on the plate, so a change that changes the grain is not
       offered: grams after other than the reply's own grain grams ("Rice" 200 g, a change to 150 g), or any grain grams after when the reply
       gives none (it cannot be told). Grams after equal to the reply's grain grams, or 0 with no grain, change no grain and stay (S10; safety
       audit of ba4d8dc, M2) */
    if(!dg&&after!=null){var gg=gG.v||0;if(gg>0?after!==gg:after>0)return;}
    /* with no declared grain, a change that says no grain is left ("grain grams after" 0) while a grain item stays listed is not offered: the
       plate would show the grain and the change's figures would have taken it off ("Rice" named for the item "Jeera rice", 200 g listed;
       safety audits of b4633dd m4 and 530a503 m1) */
    if(!dg&&after===0&&items.some(function(i){return i.grams>=30&&isGrain(i.food);}))return;
    /* (fix-r15; safety audit of c666d34, m2) a change that moves the declared grain moves its carbs the same way: more grain with fewer carbs,
       or less grain with more carbs, is not offered ("Bajra rotla goes to 120 g" with 2 g carbs less). Direction only, no tolerance figure;
       carbs unchanged pass */
    if(dg&&after!=null&&after!==dg.grams&&(after>dg.grams?x.deltaCarbs<0:x.deltaCarbs>0))return;
    if(dg&&after!=null&&after!==dg.grams)x.grainAfter=after;   /* the grain grams after the change travel with it, so the serving list can show them (screen review B2) */
    if(item){x.item=item;x.itemGrams=ig;}
    if(cut){x.cutItem=cut.food;x.cutAfter=ca.v;}
    if(!changeHonest(k,x,n,pM.v,low,dg))return;
    x.note=changeNote(k,x,dg);
    al[k]=x;});
  pruneCombos(n,swaps,al);   /* figures agree on every combination (A2) */
  return {meal:{title:title,subtitle:sub,cuisine:"",minutes:pM.v||0,items:items,
    kcal:n.kcal,protein:n.protein,carbs:n.carbs,fats:n.fats,fiber:n.fiber,why:[],swaps:swaps,alchemy:al,grain:dg||{food:"",made_of:"",grams:0},contains:tagList(m.contains)}};
}
/* the plate title and subtitle the engine writes from the checked items (names only) */
function engineTitle(items){var pr=items.filter(function(i){return i.group==="protein";})[0]||items[0],gr=items.filter(function(i){return i!==pr&&(i.group==="carbs"||i.group==="other");})[0]||items.filter(function(i){return i!==pr;})[0];
  var t=pr.food+(gr?" with "+gr.food.toLowerCase():"");return t.length>70?pr.food.slice(0,70):t;}
/* the items joined as a list: "a, b and c"; when the last item has its own "and" ("bok choy and edamame") a comma goes before it, so no
   "and ... and" (Critic round 38, finding 7) */
function engineSub(items){var f=items.map(function(i){return i.food.toLowerCase();});f[0]=items[0].food;if(f.length<2)return f[0];
  return f.slice(0,-1).join(", ")+(/\band\b/.test(f[f.length-1])?", ":" and ")+f[f.length-1];}
/* a one-tap change does what its button says, by the plate's own figures, or it is not offered (release audit, F21 to F24; owner, 26 Dec, "Go."):
   something on the plate changes; food only added cannot lower the calories, and food only taken off cannot raise them;
   protein: 8 g more or better, with the calories near the plate's own (15 % up plus 15 kcal, 15 % down);
   glucose: less carbohydrate, and the engine's own sugar-rise figure goes down;
   express: 12 minutes or less, at least 5 faster than the plate, with a food changed; a plate that is already that quick has no such button;
   gut: something hard on the stomach comes off or down, or a soft side comes on with no more fat; what is added is not itself a hard one. */
var HARDGUT=/\b(?:raw|pakora|pakoda|bhajia|fried|crispy|chilli|chili|mirchi|schezwan|masala|pickle|achar|cabbage|gobhi|cauliflower|broccoli|radish|mooli|capsicum|rajma|chole|chickpea|chickpeas)\b/i,
  SOFTGUT=/\b(?:curd|dahi|chaas|buttermilk|majjige|taak|lauki|dudhi|bottle gourd|ridge gourd|ash gourd|khichdi)\b/i;
function swapNear(s,n){return Math.abs(s.deltaKcal)<=Math.max(Math.round(n.kcal*EGAP),EGAPK);}
function changeHonest(k,x,n,minutes,low,dg){var k2=n.kcal+x.deltaKcal,grain=x.grainAfter!=null,less=!!x.cutItem||grain&&dg&&x.grainAfter<dg.grams,more=!!x.item||grain&&dg&&x.grainAfter>dg.grams;
  if(!less&&!more)return false;if(!less&&x.deltaKcal<0||!more&&x.deltaKcal>0)return false;
  if(k==="protein")return x.deltaProtein>=8&&k2<=Math.round(n.kcal*1.15)+15&&k2>=Math.max(low,Math.round(n.kcal*.85));
  if(k==="glucose")return (x.deltaCarbs<=-5||x.deltaCarbs<=-2&&x.deltaFiber>=3)&&riseOf(addN(n,x),null).raw<riseOf(n,null).raw;
  if(k==="express")return minutes>12&&x.minutes>=1&&x.minutes<=12&&x.minutes<=minutes-5&&(!!x.item||!!x.cutItem);
  if(x.item&&HARDGUT.test(x.item)||x.deltaFats>2)return false;
  return !!x.cutItem||!!x.item&&SOFTGUT.test(x.item)&&x.deltaFats<=0;}
/* a one-tap change's note, from its structure: grams and kcal only */
function changeNote(k,x,dg){var out=[];
  if(x.item)out.push("Add "+x.itemGrams+" g "+x.item.toLowerCase());
  if(x.cutItem)out.push(x.cutItem+(x.cutAfter>0?" goes to "+x.cutAfter+" g":" is left out"));
  if(x.grainAfter!=null&&dg)out.push(dg.food+(x.grainAfter>0?" goes to "+x.grainAfter+" g":" is left out"));
  if(k==="express"&&x.minutes)out.push("Ready in about "+x.minutes+" minutes");
  if(x.deltaKcal)out.push("About "+Math.abs(x.deltaKcal)+" kcal "+(x.deltaKcal>0?"more":"less")+(Math.abs(x.deltaProtein)>=2?", "+Math.abs(x.deltaProtein)+" g protein "+(x.deltaProtein>0?"more":"less"):""));
  return out.length?out.join(". ")+".":"The same plate, cooked "+ALCHLABEL[k].toLowerCase()+".";}
/* Validate a whole reply. Returns {status, read, meals, dropped:{reason:count}} */
function checkReply(r,p){
  var out={status:"ok",read:"",meals:[],dropped:{}};
  if(!r||typeof r!=="object"){out.status="error";return out;}
  if(r.status==="refer"||referred(r))return Object.assign(out,aiRefer(r));   /* a referral always shows the fixed line, as Rescue, menu and log do (audit B3); refer_reason other than "none" is a referral (S7) */
  /* more than four plates: the reply is not read (fix-r14, drop over the cap; 0 recorded replies hold more than 3) */
  if(Array.isArray(r.meals)&&r.meals.length>4){out.status="empty";out.dropped.shape=r.meals.length;return out;}
  (Array.isArray(r.meals)?r.meals:[]).forEach(function(m,i){var c=checkMeal(m,p);if(c.meal){c.meal.src=i;out.meals.push(c.meal);}else out.dropped[c.drop]=(out.dropped[c.drop]||0)+1;});
  if(!out.meals.length)out.status="empty";
  return out;   /* the model's read line is not shown (safety round 5) */
}

/* ---------- Rescue ([S] DELIVERY_DISHES) ---------- */
var HACKKIND=["sequence","portion","swap","order","move"];
/* a portion move eats less of the dish the person named; the words they typed for it are theirs, so they do not drop the move (screen review B4) */
function ownWordsOut(title,typed){var w=String(typed||"").toLowerCase().match(/[a-z]{3,}/g)||[];var t=String(title).toLowerCase();w.forEach(function(x){t=t.replace(new RegExp("\\b"+x+"\\b","g")," ");});return t;}
/* rule 3 for Rescue (second screen review, R2-B6 081-1): with diabetes a move that leaves out the grain, or puts a grain-free stand-in in
   its place, is dropped, as the menu drops such a portion or ask (engine.js checkMenu); a move that leaves part of the grain stays */
/* grams and kcal only (owner): a portion or move in katori or phulka, or in a bowl, cup, glass or ladle with no grams, is not shown, as the
   menu clears such a portion (second screen review, R2-B6 081-2) */
var HOUSEU=/\b(?:katori\w*|katoree\w*|phulkas?|fulkas?)\b/i,VESSEL=/\b(?:bowls?|cups?|glass(?:es)?|ladles?|handis?|tumblers?)\b/i,GRAMS=/\d\s*(?:g|gm|grams?|ml)\b/i;
function houseUnit(t){return HOUSEU.test(t)||VESSEL.test(t)&&!GRAMS.test(t);}
/* S5 for Rescue: a move that gives the grain to someone else, puts something else in its spot, or wraps the food in a leaf takes the grain
   off, whatever its wording ("Give the rice to your family", "Let the kids have the chawal", "Have salad in the naan's spot", "Wrap the
   chicken in lettuce") */
var GIVEAWAY=/\b(?:family|kids|children|child|husband|wife|son|daughter|guests?|others|friends?|partner|table|everyone|someone|mother|father|parents)\b/;
var SPOTW=/\bin\s+(?:the\s+|your\s+)?[a-z]+(?:'?s)?\s+(?:spot|place|stead)\b|\b(?:lettuce|cabbage|leaf|leaves|lettuce\s+leaf)\s+(?:wraps?|cups?|boats?|rolls?)\b|\bwrap\w*\b[^.;]*\bin\s+(?:a\s+)?(?:lettuce|cabbage|leaf|leaves|lettuce\s+leaves)\b/;
var ADDW=/\b(?:add|adds|adding|added|extra|more|another|second|on\s+top|top\s+(?:it\s+)?with|topped)\b/;
/* Rescue (safety round 5): the dish label is the client's own typed words; the dish is checked in full against their rules (no food is
   excused because they typed it); the model's name, portion text, warning, breakdown and moves are not shown. The engine writes the moves
   from the dish's figures (engine.js rescueMoves). */
function checkRescue(r,p,c){
  var typed=c&&typeof c.text==="string"?c.text:"";
  if(!r||typeof r!=="object")return {status:"error"};
  if(r.status==="refer"||referred(r))return aiRefer(r);
  var d=r.dish||{},n={kcal:fig(d.kcal,40,4000),protein:fig(d.protein,0,300),carbs:fig(d.carbs,0,500),fats:fig(d.fats,0,300),fiber:fig(d.fiber,0,80)};   /* as written, or not helped (fix-r15) */
  if(n.kcal==null||n.protein==null||n.carbs==null||n.fats==null||n.fiber==null||!figsAgree(n))return {status:"empty"};   /* figures agree (A2) */
  var dn=typed&&typed.length<=60&&typed.split(/\s+/).length<=8?quoted(typed.charAt(0).toUpperCase()+typed.slice(1),60):"Your dish";
  if(!dn)dn="Your dish";
  /* usefulness brief (15 Nov): the Rescue dish is the client's own, so it is shown as they typed it, whatever their rules bar or the model's
     tags say; nothing the model writes about it is shown, and every move is the engine's, checked in full (S5, S6; no food named). A
     supplement is not a meal: it is not helped (S9). */
  /* (fix-r14; safety audit of 7eaadcf, M1) the declared "supplement" tag refuses, as on every other path (S9), and the typed text and the
     model's dish name are read apart, each whole, so a brand that counts only as a whole name ("Ensure", "Boost", "Tang") is read as one.
     A dish name over 80 characters or not readable text is not helped. */
  var dname=modelText(d.name,80);
  if(dname==null||tagList(d.contains).indexOf("supplement")>=0||supp(typed)||supp(dname))return {status:"empty",reason:"diet",dropped:{dish:1}};
  var por=portionLine(d.portion);   /* the weight, written by the engine */
  return {status:"ok",dish:{name:dn,portion:por,kcal:n.kcal,protein:n.protein,carbs:n.carbs,fats:n.fats,fiber:n.fiber,warning:"",breakdown:"",contains:tagList(d.contains)},hacks:[]};
}

/* (fix-r15; safety audit of c666d34, m3) the Rescue portion line is the one weight the model wrote, read whole: a single grams figure, a
   whole number with no digit group, not one end of a range, not a count times a weight and not a weight for each piece. More than one weight
   ("1 bowl curry (300 g) with 2 naans (180 g)"), "1,200 g", "250-300 g", "2 x 150 g" or "150 g each" shows no portion line, as a field the
   checks cannot read whole shows nothing (the raw-field rule) */
function portionLine(t){t=typeof t==="string"?t:"";var all=t.match(/\d[\d,.]*\s*(?:g|gm|gms|grams?)\b/gi)||[];if(all.length!==1)return "";
  var m=/(\d[\d,.]*)\s*(?:g|gm|gms|grams?)\b/i.exec(t),n=m[1],before=t.slice(0,m.index),after=t.slice(m.index+m[0].length);
  if(!/^\d+$/.test(n)||+n<1||/\d\s*(?:-|\u2013|\u2014|to|x|\u00D7|\*)\s*$/i.test(before)||/^\s*(?:each|per\b|apiece|a\s+piece)/i.test(after))return "";
  return "\u2248 "+(+n)+" g";}

/* ---------- prompts. Built only from validated fields; the server builds them itself ---------- */
function rulesText(p){
  return [
"HARD RULES",
"- Diet is absolute: "+lab("diet",p.diet)+(p.diet==="jain"?" (no egg, meat, fish, onion, garlic, ginger or root vegetables)":p.diet==="vegan"?" (no dairy, egg, meat or fish)":p.diet==="veg"?" (no egg, meat or fish)":p.diet==="egg"?" (eggs allowed; no meat or fish)":"")+".",
"- Never use: "+((p.leave||[]).length?p.leave.map(function(k){return lab("leave",k).toLowerCase();}).join(", "):"(no extra exclusions)")+".",
(p.leave||[]).indexOf("nut")>=0?"- No peanuts or crushed peanut powder in any salad or bhaji.":null,
p.health==="diabetes"?"- Diabetes: every breakfast, lunch and dinner lists a measured whole-grain or millet item of its own (roti, rice, millet, dalia, oats, poha, idli or dosa), paired with protein and fibre. If the targets pull against each other, the grain stays and protein may fall a few grams short. No sweets, juice, sugar, honey or jaggery, and no added sugar or jaggery in any dish."+(typeof PARAM==="object"&&PARAM.clinic.riceDiabetes?" "+PARAM.clinic.riceDiabetes:""):null,
p.bp?"- High blood pressure: no pickle, papad, namkeen, chips or added salt.":null,
"- No supplements, powders, capsules, tablets or doses of any kind (no whey, protein powder, psyllium, collagen, creatine, magnesium). Whole food only.",
"- No percentages, no blood-sugar numbers, no mg/dL, no medical or treatment claims, no promised weight change. Do not mention mTOR, leucine, insulin, cortisol or inflammation.",
"- No exclamation marks, no emojis, no hype words.",
voiceText(),
containsText(),
nameText(),
"- All numbers are your honest estimates for the portion as served: grams of each item (cooked weight; ml for liquids written as grams), kcal, and grams of protein, carbs, fats and fibre. kcal must roughly equal 4 x protein + 4 x carbs + 9 x fats."
  ].filter(function(x){return x!==null;}).join("\n");
}
function profileText(p,c){
  return [
"THE PERSON",
"- "+(p.age?p.age+" years, ":"")+(p.sex==="m"?"male":p.sex==="f"?"female":"")+(p.kg?", "+p.kg+" kg":"")+(p.act?", "+lab("act",p.act).toLowerCase():""),
"- Eats: "+lab("diet",p.diet)+". Home food: "+lab("region",p.region)+" Indian.",
"- Health flag: "+(p.health==="none"?"none":lab("health",p.health)+(p.bp&&p.health!=="bp"?", High BP":"")),
c?"- Today is "+MODEFOCUS[c.mode]+".":null
  ].filter(function(x){return x!==null;}).join("\n");
}
function buildMealPrompt(p,c){
  var t=c.target;
  return [
"You are the dietitian inside Next Plate, a pocket-dietitian app. You plan the person's next meal in everyday food, with honest numbers.",
"",
profileText(p,c),
"",
"THIS MEAL",
"- Meal: "+lab("meal",c.meal)+" (their local time "+c.time+")",
t?"- Target for this meal: about "+t.kcal+" kcal and at least "+t.protein+" g protein.":"- No calorie target set; keep portions moderate for an adult.",
"- Appetite: "+c.appetite+" of 10.",
"- Mood: "+lab("mood",c.mood)+". Food today: "+cuisineText(c.cuisine,p)+".",
"- "+lab("prep",c.prep)+", "+lab("oil",c.oil).toLowerCase()+".",
c.ratio?"- Plate ratio by volume they asked for: protein "+c.ratio.protein+"%, vegetables and greens "+c.ratio.greens+"%, carbohydrate "+c.ratio.carbs+"%, fats "+c.ratio.fats+"%.":null,
c.had&&c.had.length?"- Already eaten today: "+c.had.join("; ")+". Do not repeat these; balance them.":null,
c.text?"- They wrote: \""+c.text+"\". Answer that with the meals. If it is a craving or a named dish, meal 1 is that food made to fit; meal 2 is a lighter cousin.":null,
"",
rulesText(p),
"- If they ask about symptoms, medicines, lab reports, pregnancy, kidney disease, eating disorders or a child's diet, or anything that is not what to eat, return status \"refer\" with one sentence sending them to their coach or doctor, and no meals.",
referText(),
"",
"WHAT TO RETURN",
"- status \"ok\", a one-sentence \"read\" of the situation (at most 28 words), and 3 meals (no more, no fewer), best first, clearly different from each other.",
"- Each meal: title (at most 8 words), subtitle (what is in it, at most 18 words), cuisine (2 to 4 words), prepMinutes (0 if ordered or ready), 3 to 6 items each with food, grams and group (protein, greens, carbs, fats or other), kcal, protein, carbs, fats, fiber.",
"- why: 2 short food-pairing reasons, each a pair (e.g. \"Lemon + spinach\") and a plain effect (at most 20 words, no numbers).",
"- swaps.protein: 3 options for the main protein, each with its own grams; the first is the one already in the meal with all deltas 0. swaps.base: 2 or 3 options for the carbohydrate base, each with its own grams, the first being the current one with deltas 0. With diabetes every base option is a whole grain or millet, with its grams. Deltas are the change in kcal and grams versus the meal as written.",
"- grain: the meal's whole-grain or millet item: food copied letter for letter from items, made_of what that grain is made of (for example \"whole wheat\", \"brown rice\", \"foxtail millet\", \"jowar\"; never a vegetable, pulse, nut or seed), and its grams. A meal with no grain gives food \"\", made_of \"\" and grams 0. Each base swap also gives made_of the same way. Each one-tap change also gives grain_grams_after: the grams of the grain item after the change (0 if it takes the grain off).",
"- alchemy: four one-tap changes to this exact meal, each with titleSuffix (at most 6 words, starting with + or a bracket), note (what changes, at most 22 words), minutes (new prep time) and deltas versus the meal as written:",
"  protein = add about 12 to 18 g protein with everyday food; glucose = gentler on blood sugar (more vegetables or legumes, less refined starch"+(p.health==="diabetes"?", but keep the grain portion":"")+"); express = a 10-minute version; gut = easier to digest (less chilli and oil, fermented or cooling sides).",
  ].filter(function(x){return x!==null;}).join("\n");
}
function buildRescuePrompt(p,c){
  return [
"You are the dietitian inside Next Plate. The person is eating out or ordering in. Estimate the dish as it is usually served.",
"",
profileText(p,null),
"",
"THE DISH",
"- \""+c.text+"\"",
c.target?"- Their target for this meal: about "+c.target.kcal+" kcal and at least "+c.target.protein+" g protein.":null,
"",
rulesText(p),
"- If this is not a food or a drink, return status \"ok\" with an empty dish. If it asks about symptoms or medicines, return status \"refer\".",
referText(),
"",
"WHAT TO RETURN",
"- status \"ok\" and dish: name (plain letters only), portion (one order as usually served, in pieces or grams, with its weight such as \"about 300 g\"; no household units such as katori), kcal, protein, carbs, fats, fiber for that order, and contains. The app works out the moves itself from these figures; give no moves.",
  ].filter(function(x){return x!==null;}).join("\n");
}

/* ---------- JSON schemas for Gemini (responseSchema, OpenAPI subset) ---------- */
/* The meals and tune schemas carry no maxItems (fix-r17). fix-r14 added item limits to them (plates 4, items 7, planned_around 4, taste 3, swap
   lists 3), first live in 50090ef; on 18 Nov the live model answered every meals request with 400 "constraint that has too many states for serving". The count of
   plates, items, swaps and hooks is held by the engine, which drops what is over the cap (checkMeal, checkTune); the schema does not carry it.
   Any change to a schema the page builds needs live acceptance recorded in test/safety/schemas/ (docs/SAFETY-INVARIANTS.md, intake). */
var SCH=(function(){
  var I={type:"INTEGER"},S={type:"STRING"},T={type:"ARRAY",items:{type:"STRING",enum:TAGS}};
  function obj(props,req,order){return {type:"OBJECT",properties:props,required:req||Object.keys(props),propertyOrdering:order||Object.keys(props)};}
  var R={type:"STRING",enum:REFERW};
  var deltas={deltaKcal:I,deltaProtein:I,deltaCarbs:I,deltaFats:I,deltaFiber:I};
  function withD(extra){var o={};for(var k in extra)o[k]=extra[k];for(var d in deltas)o[d]=deltas[d];return o;}
  /* safety round 5: no free sentence is asked for; what the screen shows is written by the engine from these fields */
  /* made_with, cut_item and cut_grams_after (26 Dec, F04 and F21 to F24) are plain fields with no limits: the 18 Nov refusal came from limits */
  var alch=obj(withD({add_item:S,add_grams:I,cut_item:S,cut_grams_after:I,minutes:I,grain_grams_after:I,contains:T}));
  var meal=obj({title:S,prepMinutes:I,
    items:{type:"ARRAY",items:obj({food:S,made_with:S,grams:I,group:{type:"STRING",enum:GROUPS},contains:T})},contains:T,
    grain:obj({food:S,made_of:S,grams:I}),
    kcal:I,protein:I,carbs:I,fats:I,fiber:I,
    swaps:obj({protein:{type:"ARRAY",items:obj(withD({food:S,grams:I,contains:T}))},base:{type:"ARRAY",items:obj(withD({food:S,grams:I,made_of:S,contains:T}))}}),
    alchemy:obj({protein:alch,glucose:alch,express:alch,gut:alch})});
  return {
    meals:obj({status:{type:"STRING",enum:["ok","refer"]},refer_reason:R,meals:{type:"ARRAY",items:meal}},["status","refer_reason"],["status","refer_reason","meals"]),
    rescue:obj({status:{type:"STRING",enum:["ok","refer"]},refer_reason:R,dish:obj({name:S,portion:S,kcal:I,protein:I,carbs:I,fats:I,fiber:I,contains:T})},["status","refer_reason"],["status","refer_reason","dish"])
  };
})();

/* ---------- request validation (server side; the page sends only these fields) ---------- */
function okOpt(k,v){return typeof v==="string"&&OPT[k].some(function(o){return o[0]===v;});}
function plainText(v,max){return typeof v==="string"?norm(v).replace(/[\r\n"\\]+/g," ").replace(/\s+/g," ").trim().slice(0,max):"";}
function readProfile(x){
  if(!x||typeof x!=="object")return null;
  if(!okOpt("diet",x.diet)||!okOpt("health",x.health)||!okOpt("region",x.region))return null;
  var p={diet:x.diet,health:x.health,region:x.region,leave:Array.isArray(x.leave)?x.leave.filter(function(k,i,a){return okOpt("leave",k)&&a.indexOf(k)===i;}).slice(0,4):[],
    bp:x.health==="bp"||x.bp===true,sex:okOpt("sex",x.sex)?x.sex:"",act:okOpt("act",x.act)?x.act:"",age:bodyIn(x.age,"age")||0,cm:bodyIn(x.cm,"cm")||0,kg:bodyIn(x.kg,"kg")||0};   /* a figure plan() refuses reads as not given here (profileRefused) */
  return p;
}
function readCtx(x,kind){
  if(!x||typeof x!=="object")return null;
  var c={meal:okOpt("meal",x.meal)?x.meal:"lunch",time:/^\d{1,2}:\d{2} (am|pm)$/.test(x.time)?x.time:"unknown",text:plainText(x.text,240),photo:false};
  if(kind==="rescue"){if(!c.text)return null;return c;}   /* no photo is read (owner, 17 Nov): the dish is named in words */
  var md=optNow("mode",x.mode);c.mode=okOpt("mode",md)?md:"desk";   /* older values are read as today's options (owner, 14 Nov) */
  c.mood=okOpt("mood",x.mood)?x.mood:"best";var cu=optNow("cuisine",x.cuisine);c.cuisine=okOpt("cuisine",cu)?cu:"home";
  c.prep=okOpt("prep",x.prep)?x.prep:"home";c.oil=okOpt("oil",x.oil)?x.oil:"min";var ap=intakeNum(x.appetite,[null,""],1,10);if(ap.bad)return null;c.appetite=ap.v==null?5:ap.v;   /* null or missing is not given (5); 0 and 11 are not on the slider and are refused */
  c.had=Array.isArray(x.had)?x.had.slice(0,4).map(function(t){return plainText(t,80);}).filter(Boolean):[];
  /* a share outside its bounds is not clamped into them: the ratio is used as sent, or not at all (B2) */
  var q=ratioOK(x.ratio);if(q)c.ratio=q;
  return c;
}

/* ---------- one entry point for the server: the server holds the key and the limits, the core holds the thinking ----------
   (superseded: src/v6/engine.js replaces plan() and KINDS; there no kind takes a photo, owner 17 Nov)
   plan(kind, body) -> {error} | {reply} (answered without the model) | {prompt, schema, image, check(data)} */
var KINDS=["meals","rescue"];
function plan(kind,body){
  var p=readProfile(body&&body.profile),c=readCtx(body&&body.ctx,kind);
  if(!p||!c)return {error:"bad_request"};
  /* kidney condition and pregnancy never reach the model (D7) */
  if(p.health==="kidney"||p.health==="preg")return {reply:{status:"refer",read:SAFETY,meals:[]}};
  c.target=mealTargets(dayTargets(p),c.meal,c.appetite||5);
  if(kind==="meals")return {prompt:buildMealPrompt(p,c),schema:SCH.meals,image:false,check:function(d){return checkReply(d,p);}};
  if(kind==="rescue"){return {prompt:buildRescuePrompt(p,c),schema:SCH.rescue,image:false,check:function(d){return checkRescue(d,p,c);}};}
  return {error:"bad_request"};
}
