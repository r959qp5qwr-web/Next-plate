/* ===== One food under its many names (Gemini's table, third check, 1 Jan 2027, in the dietitian's place). Loaded after usual.js and before learn.js.
   Every dish title, swap, reply item and resting dish goes through this table before two names are compared, so "Boiled black chana sundal" is the kala chana sundal that rests.
   It says what is the same dish and when it comes back. It never decides what a person may eat: the food rules (crosses) read the words as written, as before.
   [the food's own mark, its name in this app, the names that mean it]. A longer name is read before a shorter one inside it: "split bengal gram" is chana dal, "bengal gram" is kala chana.
   Names added here beside Gemini's, each so that a longer name is not read as the shorter one in it: bengal gram dal, green gram dal, black gram dal, chickpea dal, roasted bengal gram, phool kobi; and two spellings the app already knew, jolada and cheela.
   Its fourth check (2 Jan 2027) took the bare "mug" out ("a mug of buttermilk" is no moong) and added doodhi, razma, rajmah, choley, tur, toovar and tuwar dal, dahee, moog, and "channa" wherever a name says "chana".
   Its live test the same day showed one more: "Boiled green moong" came as a swap while whole moong rested, so green moong is whole moong, and green moong dal is moong dal.
   The screen reviewer's round 81 the same day added: green moong sprouts are sprouted moong; soy granules, soya keema, mince, nuggets and vadi are soya chunks; "mug usal" is whole moong usal, since the bare "mug" no longer says so.
   Its fifth check, also that day: soy, soybean, soya bean and nutri for soya in the names of the chunks. */
var SAMEFOOD=[
  ["kalachana","kala chana","kala chana|black chana|black chickpeas|brown chickpeas|bengal gram|whole bengal gram|chhola|chana ghugni|kadala"],
  ["kabulichana","kabuli chana","kabuli chana|white chickpeas|chickpeas|chole|chhole|choley|chana masala|white chana"],
  ["chanadal","chana dal","chana dal|split bengal gram|bengal gram dal|chickpea dal|cholar dal|gram dal|senaga pappu|kadale bele"],
  ["roastedchana","roasted chana","roasted chana|bhuna chana|futana|phutana|dalia split|roasted gram|roasted bengal gram|pottukadalai|hurigadale"],
  ["besan","besan","besan|gram flour|chickpea flour"],
  ["wholemoong","whole moong","whole moong|green moong|whole green moong|green gram|whole green gram|sabut moong|pachai payaru|cherupayar|hesaru kaalu|moog"],
  ["sproutedmoong","sprouted moong","sprouted moong|moong sprouts|green gram sprouts|sprouted green gram|green moong sprouts|sprouted green moong|ankurit moong"],
  ["wholemoong","whole moong usal","mug usal|mugachi usal"],
  ["moongdal","moong dal","moong dal|yellow moong dal|green gram dal|split green gram|split yellow gram|dhuli moong|parippu|pesara pappu|hesaru bele|mug dal|moog dal|green moong dal|split green moong"],
  ["toordal","toor dal","toor dal|tur dal|tuvar dal|toovar dal|tuwar dal|arhar dal|pigeon pea lentil|split pigeon peas|kandi pappu|togari bele|thur dal|varan"],
  ["masoordal","masoor dal","masoor dal|red lentils|split red lentils|pink lentils|malka masoor|musur dal"],
  ["uraddal","urad dal","urad dal|black gram|black gram dal|split black gram|minapa pappu|uddina bele|biuli dal|kalai dal"],
  ["uraddal","whole urad dal","whole black urad|maa ki dal"],
  ["lobia","lobia","lobia|black-eyed peas|black-eyed beans|cowpeas|chawli|rongi|alasande|karamani|vanpayar"],
  ["matki","matki","matki|moth beans|moth dal|dew gram|sprouted matki"],
  ["rajma","rajma","rajma|rajmah|razma|kidney beans|red kidney beans"],
  ["horsegram","horse gram","horse gram|kulthi|kollu|huruli"],
  ["whitepeas","dried peas","white peas|dried white peas|safed matar|safed vatana|pattani|yellow peas"],
  ["greenpeas","green peas","green peas|matar|fresh peas|hara matar|green vatana"],
  ["peanuts","peanuts","peanuts|groundnuts|moongphali|shengdana|singdana|verkadalai|kadlekai"],
  ["soyachunks","soya chunks","soya chunks|soy chunks|meal maker|nutrela|soya wadi|soya badi|soya vadi|soya granules|soy granules|soya keema|soya mince|soya nuggets|soy nuggets|soy keema|soy mince|soy vadi|soy wadi|soybean chunks|soya bean chunks|soyabean chunks|nutri nuggets|nutri keema|soya kheema|soy kheema|soya bean nuggets|soy badi|soyabean nuggets|soybean nuggets"],
  ["soyachunks","soya chunks bhurji","soya bhurji"],
  ["soyatofu","soya tofu","tofu|soya tofu|soy tofu|bean curd|soya paneer"],
  ["paneer","paneer","paneer|cottage cheese|indian cottage cheese|chhana|chhena|chhanar"],
  ["curd","curd","curd|curds|dahi|dahee|yogurt|yoghurt|plain curd|set curd|mosaru|thayir|doi|tok doi"],
  ["buttermilk","buttermilk","buttermilk|spiced buttermilk|chaas|chhaas|mattha|majjige|moru|neer mor|taak"],
  ["lauki","lauki","lauki|bottle gourd|calabash|dudhi|doodhi|sorakaya|sorekai|lau|ghiya"],
  ["ridgegourd","ridge gourd","ridge gourd|turai|tori|turiya|dodka|beerakaya|heerekai|jhinge|janhi"],
  ["spongegourd","sponge gourd","sponge gourd|gilki|nenua|smooth gourd"],
  ["snakegourd","snake gourd","snake gourd|padwal|chichinda|pudalangai|padavalkai"],
  ["pointedgourd","pointed gourd","pointed gourd|parwal|potol"],
  ["ashgourd","ash gourd","ash gourd|winter melon|white pumpkin|petha|kumbalanga|poosanikai|boodida gummadikaya|chal kumro"],
  ["pumpkin","pumpkin","pumpkin|yellow pumpkin|red pumpkin|kaddu|lal bhopla|kumro|mathan|parangikai|gummadikaya|kakharu"],
  ["ivygourd","ivy gourd","ivy gourd|tindora|tondli|kundru|kovakkai|dondakaya|tondekai"],
  ["bittergourd","bitter gourd","bitter gourd|karela|karle|pavakkai|kakarakaya|hagalakai|uchhe|korola"],
  ["tinda","tinda","tinda|apple gourd|indian round gourd|dhemse"],
  ["bhindi","bhindi","bhindi|okra|ladies finger|ladyfinger|bhendi|vendakkai|bendakaya|bendekai|dherosh"],
  ["brinjal","brinjal","brinjal|eggplant|aubergine|baingan|begun|vangi|ringan|kathirikai|vankaya|badanekai"],
  ["clusterbeans","cluster beans","cluster beans|gavar|gawar|goruchikkudu|kothavarangai|chavali kai"],
  ["frenchbeans","beans","beans|french beans|green beans|haricot beans|string beans|binis"],
  ["drumstick","drumstick","drumstick|moringa pods|shevga|sahjan|murungakkai|munagakaya|nuggekai|sojne data"],
  ["cauliflower","cauliflower","cauliflower|gobi|phool gobi|phool kobi|phulkopi|gobhi"],
  ["cabbage","cabbage","cabbage|patta gobi|bandh gobi|bandhakopi|muttaikose|kobi"],
  ["aloo","potato","potato|aloo|alu|batata|urulakizhangu|bangaladumpa|alugadde"],
  ["sweetpotato","sweet potato","sweet potato|shakarkandi|ratalu|sakkaraivalli kizhangu|ranga alu"],
  ["radish","radish","radish|mooli|mula|mulo|mullangi"],
  ["rawpapaya","raw papaya","green papaya|raw papaya|unripe papaya|kachha papeeta|pepe|kachha pepe|omakka"],
  ["bananastem","banana stem","banana stem|plantain stem|vazhaithandu|thor|bale dindu"],
  ["spinach","spinach","spinach|palak|palakura|pasalai keerai|palong shaak"],
  ["methi","methi","methi|fenugreek leaves|methi leaves|menthya|vendhaya keerai"],
  ["amaranth","amaranth","amaranth|amaranth leaves|chaulai|laal saag|notey shaak|thotakura|harive soppu|mulai keerai|dantina soppu"],
  ["ragi","ragi","ragi|finger millet|nachni|mandia|kezhvaragu|ragulu"],
  ["jowar","jowar","jowar|sorghum|cholam|jonnalu|jola|jolada"],
  ["bajra","bajra","bajra|pearl millet|kambu|sajjalu|sajje"],
  ["barnyardmillet","barnyard millet","barnyard millet|sama|samak|sanwa|kuthiraivali|odalu|bhagar"],
  ["foxtailmillet","foxtail millet","foxtail millet|kangni|thinai|korralu|navane"],
  ["brokenwheat","dalia","broken wheat|cracked wheat|dalia|lapsi|godhuma rava|samba rava"],
  ["semolina","rava","wheat rava|rava|suji|sooji|semolina"],
  ["poha","poha","poha|pohe|aval|avalakki|chira|chirer|chire|atukulu|chuda|flattened rice|beaten rice|rice flakes"],
  ["puffedrice","muri","puffed rice|murmura|muri|mandakki|kurmura|pori|borugulu|mudhi"],
  ["makhana","makhana","makhana|fox nuts|foxnuts|lotus seeds|phool makhana"],
  ["sattu","sattu","sattu|chana sattu|roasted gram flour|chhatu"],
  ["","chilla","chilla|pudla|cheela|chila"],
  /* a bean of its own that only ends in "beans": left as it is */
  ["","","soya beans|soy beans|broad beans|field beans|flat beans|lima beans|baked beans|black beans|pinto beans|double beans"]];
var FOODIS={},FOODRX=(function(){var all=[];SAMEFOOD.forEach(function(r){r[2].split("|").forEach(function(n){var l=[n.replace(/-/g," ")];if(/[^s]s$/.test(n))l.push(l[0].slice(0,-1));if(/\bchana\b/.test(n))l.push(l[0].replace(/\bchana\b/g,"channa"));l.forEach(function(x){if(!FOODIS.hasOwnProperty(x)){FOODIS[x]=r;all.push(x);}});});});
  all.sort(function(a,b){return b.length-a.length;});return new RegExp("\\b(?:"+all.map(function(x){return x.replace(/ /g,"[\\s-]+");}).join("|")+")(?:s|es)?\\b","gi");})();
function foodRow(x){var k=x.toLowerCase().replace(/[\s-]+/g," ");return FOODIS[k]||FOODIS[k.replace(/s$/,"")]||FOODIS[k.replace(/es$/,"")]||null;}
/* the same text with every food under one name; words that are no food in the table stay as they are */
function normalizeFoodSynonyms(t){return String(t==null?"":t).replace(FOODRX,function(x){var r=foodRow(x);return r&&r[1]||x;});}
/* the marks of the foods in a name: two names hold the same food when they share its mark */
function foodMarks(t){var o=[];String(t==null?"":t).replace(FOODRX,function(x){var r=foodRow(x);if(r&&r[0]&&o.indexOf(r[0])<0)o.push(r[0]);return x;});return o;}
/* how a food was readied is not what it is: "Roasted peanuts" and "Boiled peanuts" are one food. Roasted chana is in the table as a food of its own */
var READIED=/^(?:soaked|roasted|toasted|spiced|bhuna|ankurit)$/;
/* every poha of rice flakes is one dish (Gemini, fourth check, 2 Jan 2027): vegetable, red rice, brown, lemon, kanda, batata and matar poha, avalakki and chirer upma rest together, under one mark. Jowar pohe and sprouted matki pohe
   are dishes of their own, and so is a poha of another grain or pulse, or a batter that only holds poha. What stands beside it, after "with" or a comma, keeps its own words */
var RICEPOHA="rice_poha",NOTRICEPOHA=/\b(?:jowar|jolada|bajra|ragi|nachni|millet|oats?|corn|makai|maize|quinoa|wheat|sprout(?:s|ed)?|matki|moong|idlis?|dosas?|uttapams?|appams?|chillas?|cheelas?|dhoklas?|cutlets?|tikkis?|parathas?|chivda|chiwda)\b/i;
function isRicePoha(t){return foodMarks(t).indexOf("poha")>=0&&!NOTRICEPOHA.test(t);}
function foodWords(t){var all=String(t==null?"":t),ps=all.split(/\s+with\s+|\s*[,;+&]\s*/i);if(!ps.some(isRicePoha))return foodWords1(all);
  return ps.reduce(function(o,x){return o.concat(isRicePoha(x)?[RICEPOHA]:x.trim()?foodWords1(x):[]);},[]).filter(function(x,i,l){return l.indexOf(x)===i;});}
function foodWords1(t){var w=dishWords(normalizeFoodSynonyms(t).replace(/\bpan[\s-]+(?=toasted\b)/gi," ")),m=foodMarks(t),s=w.filter(function(x){return !READIED.test(x);});if(!s.length)s=w;
  if(s.length===1&&s[0]==="chilla"){s.push("besan");m.push("besan");}   /* a chilla that names no flour is the besan one */
  return s.concat(m).filter(function(x,i,l){return l.indexOf(x)===i;});}
