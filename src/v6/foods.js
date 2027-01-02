/* ===== The stored food table (release audit, F20). Written by docs/data/foods-from-usda.py from USDA FoodData Central, SR Legacy, April 2018 (public domain, CC0): do not edit by hand.
   [USDA food id, the whole names that match, then per 100 g as served: kcal, protein, carbohydrate, fat, fibre] ===== */
var COOKED100=[
  [168878,"steamed rice|steamed white rice|white rice|boiled rice|plain rice|cooked rice",130,2.7,28.2,0.3,0.4],
  [169759,"parboiled rice|steamed parboiled rice|boiled parboiled rice",123,2.9,26.1,0.4,0.9],
  [173263,"steamed brown rice|brown rice|cooked brown rice|boiled brown rice",147,3.1,31.3,0.8,1.7],
  [168871,"steamed millet|cooked millet|foxtail millet|steamed foxtail millet",119,3.5,23.7,1,1.3],
  [170287,"cooked dalia|plain dalia|boiled dalia",83,3.1,18.6,0.2,4.5],
  [171844,"roti|chapati|phulka|whole wheat roti|whole wheat chapati|wheat roti|rotli|ruti",297,11.2,46.4,7.5,4.9],
  [172421,"boiled lentils|boiled masoor",116,9,20.1,0.4,7.9],
  [174257,"boiled moong|boiled green gram|boiled whole moong",105,7,19.1,0.4,7.6],
  [172437,"boiled toor dal",121,6.8,23.2,0.4,6.7],
  [173757,"boiled chickpeas|boiled chana|boiled kabuli chana",164,8.9,27.4,2.6,7.6],
  [173740,"boiled rajma|boiled kidney beans",127,8.7,22.8,0.5,6.4],
  [175209,"boiled lobia|boiled chawli|boiled cowpeas",117,8.1,20.3,0.7,3.6],
  [174271,"boiled soybeans",172,18.2,8.4,9,6],
  [169137,"steamed moong sprouts|boiled moong sprouts",21,2,4.2,0.1,0.8],
  [169957,"moong sprouts|sprouted moong",30,3,5.9,0.2,1.8],
  [172475,"tofu|firm tofu|plain tofu",144,17.3,2.8,8.7,2.3],
  [171284,"plain curd|curd|dahi|plain dahi|plain yogurt",61,3.5,4.7,3.2,0],
  [170886,"low fat curd|low fat dahi",63,5.2,7,1.6,0],
  [173424,"boiled egg|boiled eggs|hard boiled egg|hard boiled eggs",155,12.6,1.1,10.6,0],
  [172183,"boiled egg whites|boiled egg white|egg whites|egg white",52,10.9,0.7,0.2,0],
  [172186,"poached egg|poached eggs",143,12.5,0.7,9.5,0],
  [172185,"plain omelette|omelette|plain omelet",154,10.6,0.6,11.7,0],
  [171477,"roasted chicken breast|grilled chicken breast",165,31,0,3.6,0],
  [171478,"boiled chicken breast|poached chicken breast",151,29,0,3,0],
  [174185,"grilled rohu|grilled fish|roasted rohu",162,22.9,0,7.2,0],
  [171994,"grilled mackerel|grilled bangda",201,25.7,0,10.1,0],
  [175177,"grilled tilapia",128,26.1,0,2.6,0],
  [168463,"steamed spinach|boiled spinach|steamed palak|boiled palak",23,3,3.8,0.3,2.4],
  [169257,"boiled mustard greens",26,2.6,4.5,0.5,2],
  [169976,"steamed cabbage|boiled cabbage",23,1.3,5.5,0.1,1.9],
  [170397,"steamed cauliflower|boiled cauliflower",23,1.8,4.1,0.5,2.3],
  [169141,"steamed beans|boiled beans|steamed green beans|steamed french beans",35,1.9,7.9,0.3,3.2],
  [169261,"steamed okra|steamed bhindi",22,1.9,4.5,0.2,2.5],
  [169229,"steamed brinjal|boiled brinjal",35,0.8,8.7,0.2,2.5],
  [169233,"steamed lauki|boiled lauki|steamed bottle gourd",15,0.6,3.7,0,1.2],
  [168415,"steamed ridge gourd|boiled ridge gourd",56,0.7,14.3,0.3,2.9],
  [168394,"boiled bitter gourd|steamed bitter gourd",19,0.8,4.3,0.2,2],
  [168449,"steamed pumpkin|boiled pumpkin",20,0.7,4.9,0.1,1.1],
  [170484,"boiled drumstick",36,2.1,8.2,0.2,4.2],
  [170394,"steamed carrots|boiled carrots|steamed carrot",35,0.8,8.2,0.2,3],
  [170420,"steamed peas|boiled peas|boiled green peas",84,5.4,15.6,0.2,5.5],
  [169146,"boiled beetroot|steamed beetroot",44,1.7,10,0.2,2],
  [170438,"boiled potato|boiled potatoes|boiled aloo",87,1.9,20.1,0.1,1.8],
  [168409,"cucumber|sliced cucumber|cucumber slices",15,0.7,3.6,0.1,0.5],
  [170457,"tomato|sliced tomato|tomato slices",18,0.9,3.9,0.2,1.2],
  [170000,"sliced onion|onion slices",40,1.1,9.3,0.1,1.7],
  [170393,"carrot sticks|raw carrot",41,0.9,9.6,0.2,2.8],
  [169276,"sliced radish|radish slices",16,0.7,3.4,0.1,1.6],
  [171688,"apple|sliced apple",52,0.3,13.8,0.2,2.4],
  [173944,"banana",89,1.1,22.8,0.3,2.6],
  [173044,"guava|sliced guava",68,2.5,14.3,0.9,5.4],
  [169926,"papaya|sliced papaya",43,0.5,10.8,0.3,1.7],
  [169097,"orange",47,0.9,11.8,0.1,2.4],
  [173806,"roasted peanuts",587,24.4,21.3,49.7,8.4],
  [170158,"roasted almonds",598,21,21,52.5,10.9],
  [170571,"roasted cashews",574,15.3,32.7,46.4,3],
  [170557,"roasted pumpkin seeds",574,29.8,14.7,49,6.5],
  [171314,"ghee",900,0,0,100,0]];
var FOODAT={};COOKED100.forEach(function(r){r[1].split("|").forEach(function(n){FOODAT[n]=r;});});
function tableRow(food){var k=String(food||"").toLowerCase().replace(/[^a-z ]/g," ").replace(/\s+/g," ").trim();return FOODAT.hasOwnProperty(k)?FOODAT[k]:null;}   /* the whole name, never a part of it */
/* the plate's figures against the table's. Nothing happens while any limit in PARAM.table is empty (Sheet B). With all four filled: where the table knows enough of the plate's weight, figures near
   the table stay as they are; further off, the table's figures take their place, if the plate still keeps its usual size on tablets (S6); far off, the plate is not offered. */
function tableCheck(items,n,p){var L=PARAM.table;if(!L||["kcalOff","proteinOff","dropOff","cover"].some(function(k){return typeof L[k]!=="number"||!isFinite(L[k]);}))return {};
  var all=0,known=0,s=[0,0,0,0,0];items.forEach(function(it){all+=it.grams;var r=tableRow(it.food);if(!r)return;known+=it.grams;for(var i=0;i<5;i++)s[i]+=r[i+2]*it.grams/100;});
  if(!all||!known||known/all<L.cover)return {};
  var t={},up=all/known;["kcal","protein","carbs","fats","fiber"].forEach(function(k,i){t[k]=Math.round(s[i]*up);});
  var dk=Math.abs(n.kcal-t.kcal)/Math.max(t.kcal,1),dp=Math.abs(n.protein-t.protein)/Math.max(t.protein,1);
  if(dk<=L.kcalOff&&dp<=L.proteinOff)return {};
  if(dk>L.dropOff||!figsAgree(t)||p.medsUsual&&t.kcal<p.medsUsual)return {drop:"table"};
  return {n:t};}
