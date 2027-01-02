# Writes src/v6/foods.js from the USDA FoodData Central "SR Legacy" files (April 2018), which the USDA places in the public domain (CC0).
# Every figure is the file's own, per 100 g as served; none is typed by hand. Usage: python3 docs/data/foods-from-usda.py <folder with food.csv and food_nutrient.csv>
import csv, sys, os, json
# id in the USDA file | words its description must hold (a guard against a wrong id) | the names that match, whole names only. A dal as cooked at home holds more water than boiled lentils, so "dal" is no alias.
# The file has no cooked egg white: its row for the fresh one stands in, as Gemini's fourth check (2 Jan 2027) says; an egg white loses little water when it is boiled.
ROWS = """168878|Rice, white, cooked|steamed rice,steamed white rice,white rice,boiled rice,plain rice,cooked rice
169759|parboiled, unenriched, cooked|parboiled rice,steamed parboiled rice,boiled parboiled rice
173263|brown, parboiled, cooked|steamed brown rice,brown rice,cooked brown rice,boiled brown rice
168871|Millet, cooked|steamed millet,cooked millet,foxtail millet,steamed foxtail millet
170287|Bulgur, cooked|cooked dalia,plain dalia,boiled dalia
171844|chapati or roti, plain|roti,chapati,phulka,whole wheat roti,whole wheat chapati,wheat roti,rotli,ruti
172421|Lentils, cooked, boiled|boiled lentils,boiled masoor
174257|Mung beans, mature, cooked, boiled|boiled moong,boiled green gram,boiled whole moong
172437|red gram, mature, cooked, boiled|boiled toor dal
173757|bengal gram, cooked, boiled|boiled chickpeas,boiled chana,boiled kabuli chana
173740|kidney, all types, cooked, boiled|boiled rajma,boiled kidney beans
175209|Cowpeas, catjang, cooked, boiled|boiled lobia,boiled chawli,boiled cowpeas
174271|Soybeans, mature, cooked, boiled|boiled soybeans
169137|Mung beans, sprouted, boiled|steamed moong sprouts,boiled moong sprouts
169957|Mung beans, sprouted, raw|moong sprouts,sprouted moong
172475|Tofu, raw, firm|tofu,firm tofu,plain tofu
171284|Yogurt, plain, whole milk|plain curd,curd,dahi,plain dahi,plain yogurt
170886|Yogurt, plain, low fat|low fat curd,low fat dahi
173424|Egg, whole, hard-boiled|boiled egg,boiled eggs,hard boiled egg,hard boiled eggs
172183|Egg, white, raw, fresh|boiled egg whites,boiled egg white,egg whites,egg white
172186|Egg, whole, poached|poached egg,poached eggs
172185|Egg, whole, omelet|plain omelette,omelette,plain omelet
171477|breast, meat only, roasted|roasted chicken breast,grilled chicken breast
171478|breast, meat only, stewed|boiled chicken breast,poached chicken breast
174185|carp, cooked, dry heat|grilled rohu,grilled fish,roasted rohu
171994|mackerel, Pacific and jack, cooked, dry heat|grilled mackerel,grilled bangda
175177|tilapia, cooked, dry heat|grilled tilapia
168463|Spinach, cooked, boiled|steamed spinach,boiled spinach,steamed palak,boiled palak
169257|Mustard greens, cooked, boiled, without salt|boiled mustard greens
169976|Cabbage, cooked, boiled, without salt|steamed cabbage,boiled cabbage
170397|Cauliflower, cooked, boiled, without salt|steamed cauliflower,boiled cauliflower
169141|snap, green, cooked, boiled, without salt|steamed beans,boiled beans,steamed green beans,steamed french beans
169261|Okra, cooked, boiled, without salt|steamed okra,steamed bhindi
169229|Eggplant, cooked, boiled, without salt|steamed brinjal,boiled brinjal
169233|calabash, cooked, boiled, without salt|steamed lauki,boiled lauki,steamed bottle gourd
168415|dishcloth, cooked, boiled, without salt|steamed ridge gourd,boiled ridge gourd
168394|pods, cooked, boiled, without salt|boiled bitter gourd,steamed bitter gourd
168449|Pumpkin, cooked, boiled, without salt|steamed pumpkin,boiled pumpkin
170484|Drumstick pods, cooked, boiled, without salt|boiled drumstick
170394|Carrots, cooked, boiled, without salt|steamed carrots,boiled carrots,steamed carrot
170420|Peas, green, cooked, boiled, without salt|steamed peas,boiled peas,boiled green peas
169146|Beets, cooked, boiled|boiled beetroot,steamed beetroot
170438|Potatoes, boiled, in skin, flesh, without salt|boiled potato,boiled potatoes,boiled aloo
168409|Cucumber, with peel, raw|cucumber,sliced cucumber,cucumber slices
170457|Tomatoes, red, ripe, raw|tomato,sliced tomato,tomato slices
170000|Onions, raw|sliced onion,onion slices
170393|Carrots, raw|carrot sticks,raw carrot
169276|Radishes, raw|sliced radish,radish slices
171688|Apples, raw, with skin|apple,sliced apple
173944|Bananas, raw|banana
173044|Guavas, common, raw|guava,sliced guava
169926|Papayas, raw|papaya,sliced papaya
169097|Oranges, raw|orange
173806|Peanuts, dry-roasted, without salt|roasted peanuts
170158|almonds, dry roasted, without salt|roasted almonds
170571|cashew nuts, dry roasted, without salt|roasted cashews
170557|pumpkin, kernels, roasted, without salt|roasted pumpkin seeds
171314|ghee|ghee"""
WANT = {'1008': 0, '1003': 1, '1005': 2, '1004': 3, '1079': 4}   # kcal, protein, carbohydrate, fat, fibre
d = sys.argv[1]; rows = [r.split('|') for r in ROWS.split('\n')]; ids = {r[0] for r in rows}
desc = {x['fdc_id']: x['description'] for x in csv.DictReader(open(os.path.join(d, 'food.csv'), encoding='utf8')) if x['fdc_id'] in ids}
fig = {i: [None] * 5 for i in ids}
for x in csv.DictReader(open(os.path.join(d, 'food_nutrient.csv'), encoding='utf8')):
    if x['fdc_id'] in ids and x['nutrient_id'] in WANT: fig[x['fdc_id']][WANT[x['nutrient_id']]] = round(float(x['amount']), 1)
out, seen = [], set()
for i, words, names in rows:
    assert i in desc, i
    for w in words.split(', '): assert w.lower() in desc[i].lower(), (i, w, desc[i])
    if None in fig[i]: print('left out, a figure is missing in the file:', i, desc[i], fig[i]); continue
    for n in names.split(','): assert n not in seen, n; seen.add(n)
    f = [int(v) if v == int(v) else v for v in fig[i]]
    out.append('  ' + json.dumps([int(i), names.replace(',', '|')] + f, separators=(',', ':')))
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/v6/foods.js')
open(here, 'w', encoding='utf8').write('''/* ===== The stored food table (release audit, F20). Written by docs/data/foods-from-usda.py from USDA FoodData Central, SR Legacy, April 2018 (public domain, CC0): do not edit by hand.
   [USDA food id, the whole names that match, then per 100 g as served: kcal, protein, carbohydrate, fat, fibre] ===== */
var COOKED100=[
''' + ',\n'.join(out) + '''];
var FOODAT={};COOKED100.forEach(function(r){r[1].split("|").forEach(function(n){FOODAT[n]=r;});});
function tableRow(food){var k=String(food||"").toLowerCase().replace(/[^a-z ]/g," ").replace(/\\s+/g," ").trim();return FOODAT.hasOwnProperty(k)?FOODAT[k]:null;}   /* the whole name, never a part of it */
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
''')
print(len(out), 'foods,', len(seen), 'names')
