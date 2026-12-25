/* my own list: name | region | what is in it | kind (word: the regional name says it; spell: spelling variant; recipe: standard recipe holds it) */
const M=`Koli saaru|Karnataka|chicken|word
Kori gassi|Karnataka|chicken|word
Kori rotti|Karnataka|chicken|word
Pandi curry|Karnataka|pork|word
Anjal tawa fry|Karnataka|kingfish|word
Kane rava fry|Karnataka|ladyfish|word
Marwai sukka|Karnataka|clams|word
Yetti ajadina|Karnataka|prawns|word
Boothai pulimunchi|Karnataka|sardines|word
Kaima unde saaru|Karnataka|minced mutton|word
Nati koli palya|Karnataka|chicken|word
Sura puttu|Tamil Nadu|shark|word
Karuvadu kuzhambu|Tamil Nadu|dried fish|word
Nandu masala|Tamil Nadu|crab|word
Eral varuval|Tamil Nadu|prawns|word
Vanjaram varuval|Tamil Nadu|kingfish|word
Kari dosai|Tamil Nadu|mutton|word
Kola urundai|Tamil Nadu|minced mutton|recipe
Eeral pepper fry|Tamil Nadu|liver|word
Kaadai varuval|Tamil Nadu|quail|word
Kanava thokku|Tamil Nadu|squid|word
Aattukari kuzhambu|Tamil Nadu|mutton|word
Erachi ularthiyathu|Kerala|beef or mutton|word
Tharavu roast|Kerala|duck|word
Kallumakkaya fry|Kerala|mussels|word
Kakka thoran|Kerala|clams|word
Ayala mulakittathu|Kerala|mackerel|word
Mathi varuthathu|Kerala|sardines|word
Njandu roast|Kerala|crab|word
Koonthal roast|Kerala|squid|word
Neymeen curry|Kerala|kingfish|word
Pothu ularthiyathu|Kerala|buffalo meat|word
Netholi fry|Kerala|anchovy|word
Kodi vepudu|Andhra|chicken|word
Kodi pulao|Andhra|chicken|word
Natu kodi pulusu|Andhra|chicken|word
Royyala iguru|Andhra|prawns|word
Royyalu vepudu|Andhra|prawns|word
Chepala pulusu|Andhra|fish|word
Gongura mamsam|Andhra|mutton|word
Mamsam vepudu|Andhra|mutton|word
Peethala iguru|Andhra|crab|word
Bommidala pulusu|Andhra|fish|word
Kheema vada|Andhra|minced meat|word
Pabda jhal|Bengal|fish|word
Chital muitha|Bengal|fish|word
Tangra jhal|Bengal|fish|word
Parshe bhapa|Bengal|fish|word
Shutki bhorta|Bengal|dried fish|word
Kankra jhal|Bengal|crab|word
Golda malaikari|Bengal|prawns|word
Mourola bhaja|Bengal|small fish|word
Rui kalia|Bengal|fish|word
Mangshor jhol|Bengal|mutton|spell
Kochi pathar jhol|Bengal|goat|word
Chingudi jhola|Odisha|prawns|word
Kankada jhola|Odisha|crab|word
Kukuda jhola|Odisha|chicken|word
Sukhua bhaja|Odisha|dried fish|word
Mansa tarkari|Odisha|mutton|word
Machha besara|Odisha|fish|word
Masor tenga|Assam|fish|word
Maasor pitika|Assam|fish|word
Hahor mangxo|Assam|duck|word
Kukurar mangxo|Assam|chicken|word
Gahori khorisa|Assam|pork|word
Kombdi rassa|Maharashtra|chicken|word
Kombdi vade|Maharashtra|chicken|word
Tambda rassa|Maharashtra|mutton stock|recipe
Pandhra rassa|Maharashtra|mutton stock|recipe
Tisrya masala|Maharashtra|clams|word
Khekda masala|Maharashtra|crab|word
Mandeli fry|Maharashtra|anchovy|word
Jawla chutney|Maharashtra|dried shrimp|word
Sode bhaat|Maharashtra|dried prawns|word
Bheja masala|Gujarat and Maharashtra|goat brain|word
Tandoori kukkad|Punjab|chicken|word
Kukkad curry|Punjab|chicken|word
Amritsari machchhi|Punjab|fish|spell
Tangdi kabab|Punjab|chicken leg|word
Shami kabab|North|minced meat|recipe
Kakori kabab|North|minced meat|recipe
Seekh kabab|North|minced meat|recipe
Lal maas|Rajasthan|mutton|word
Safed maas|Rajasthan|mutton|word
Raan masala|Rajasthan|leg of lamb|word
Khad khargosh|Rajasthan|rabbit|word
Rogan josh|Kashmir|mutton|recipe
Gushtaba|Kashmir|minced mutton|recipe
Rista|Kashmir|minced mutton|recipe
Tabak maaz|Kashmir|lamb ribs|word
Dhaniwal korma|Kashmir|mutton|recipe
Kokur yakhni|Kashmir|chicken|word
Gaad nadur|Kashmir|fish|word
Syun olav|Kashmir|mutton|word
Chiken curry|North|chicken|spell
Murga masala|North|chicken|spell
Bakre ka salan|North|goat|word`;
const E=`Baida roti|Maharashtra|egg|word
Baida bhurji|Maharashtra|egg|word
Kodiguddu pulusu|Andhra|egg|spell
Kodiguddu vepudu|Andhra|egg|spell
Kalakki|Tamil Nadu|egg|recipe
Koni bhaji|Assam|egg|word
Koni pitika|Assam|egg|word
Deemer jhol|Bengal|egg|spell
Dim paturi|Bengal|egg|word
Dim bhapa|Bengal|egg|word
Sali par eedu|Gujarat|egg|word
Bhinda par eedu|Gujarat|egg|word
Thool zamboor|Kashmir|egg|word
Moghlai porota|Bengal|egg|recipe
Nargisi kofta|North|egg and minced meat|recipe
Koli mottai roast|Tamil Nadu|egg|spell
Aamlet pav|Maharashtra|egg|spell
Bullseye toast|Karnataka|egg|word
Shakshuka|North|egg|recipe
Frittata|North|egg|word
French toast|North|egg|recipe
Aioli dip|North|egg|recipe
Quiche|North|egg|recipe
Andaa curry|Punjab|egg|spell`;
const J=`Vengaya sambar|Tamil Nadu|onion|word
Chinna vengayam kuzhambu|Tamil Nadu|onion|word
Poondu kuzhambu|Tamil Nadu|garlic|word
Poondu rasam|Tamil Nadu|garlic|word
Eerulli palya|Karnataka|onion|word
Eerulli dosa|Karnataka|onion|word
Bellulli saaru|Karnataka|garlic|word
Ullipaya pakodi|Andhra|onion|word
Ullikaram dosa|Andhra|onion|word
Vellulli karam rice|Andhra|garlic|word
Veluthulli achar rice|Kerala|garlic|word
Savala vazhattiyathu|Kerala|onion|word
Dungri nu shaak|Gujarat|onion|word
Lasan ni chutney|Gujarat|garlic|word
Lasaniya bateta|Gujarat|garlic and potato|word
Kandapohe|Maharashtra|onion|spell
Peyaj posto|Bengal|onion|word
Rosun bhorta|Bengal|garlic|word
Pyaj kachori|Rajasthan|onion|spell
Pyaaj paratha|Punjab|onion|spell
Piyaz raita|North|onion|spell
Rasuna chutney|Odisha|garlic|word
Piaja tarkari|Odisha|onion|word
Nohoru bhaji|Assam|garlic|word
Bateta nu shaak|Gujarat|potato|word
Alur dom|Bengal|potato|word
Aalu tamatar|North|potato|spell
Alugadde palya|Karnataka|potato|word
Bangaladumpa vepudu|Andhra|potato|word
Urulaikizhangu varuval|Tamil Nadu|potato|spell
Dum olav|Kashmir|potato|word
Senai varuval|Tamil Nadu|elephant yam|word
Karunai kizhangu masiyal|Tamil Nadu|yam|word
Chena mezhukkupuratti|Kerala|elephant yam|word
Kachil puzhukku|Kerala|purple yam|word
Koorka mezhukkupuratti|Kerala|Chinese potato|word
Kanda gadda vepudu|Andhra|elephant yam|word
Chama dumpa pulusu|Andhra|colocasia root|word
Seppankizhangu roast|Tamil Nadu|colocasia root|word
Cheppankizhangu fry|Tamil Nadu|colocasia root|word
Kesuvina gadde palya|Karnataka|colocasia root|word
Suvarnagadde fry|Karnataka|elephant yam|word
Mukhi kochu dalna|Bengal|colocasia root|word
Ol bhate|Bengal|elephant yam|word
Saru besara|Odisha|colocasia root|word
Khamba alu bhaja|Odisha|yam|word
Ratalu tikki|Maharashtra|yam|word
Kand puri|Gujarat|purple yam|word
Undhiyu|Gujarat|potato and yam|recipe
Mulo chenchki|Bengal|radish|word
Mula paratha|Maharashtra|radish|word
Muli paratha|Punjab|radish|spell
Mullangi sambar|Tamil Nadu|radish|word
Gaajar matar|North|carrot|spell
Gajor bhaja|Bengal|carrot|spell
Beet poriyal|Tamil Nadu|beetroot|word
Bit palang|Bengal|beetroot|spell
Chukander salad|North|beetroot|spell
Nadru yakhni|Kashmir|lotus stem|word
Nadur monj|Kashmir|lotus stem|word
Bhein ki sabzi|Punjab|lotus stem|word
Gogji rajma|Kashmir|turnip|word
Shaljam bharta|North|turnip|spell
Muji chetin|Kashmir|radish|word
Maravalli kizhangu masiyal|Tamil Nadu|tapioca root|word
Karrapendalam vepudu|Andhra|tapioca root|word
Allam pachadi|Andhra|ginger|word
Shunti tambuli|Karnataka|ginger|word
Kachi haldi ki sabzi|Rajasthan|fresh turmeric root|word
Pav bhaji|Maharashtra|potato, onion, garlic|recipe
Vada pav|Maharashtra|potato and garlic|recipe
Masala dosa|Karnataka|potato and onion|recipe
Misal|Maharashtra|onion and garlic|recipe
Samosa chaat|North|potato|recipe`;
const D=`Perugu vada|Andhra|curd|word
Perugu pachadi|Andhra|curd|word
Perugannam|Andhra|curd|word
Majjiga pulusu|Andhra|buttermilk|word
Majjiga charu|Andhra|buttermilk|word
Neyyi dosa|Andhra|ghee|word
Nei sadam|Tamil Nadu|ghee|word
Nei roast dosai|Tamil Nadu|ghee|word
Vennai dosai|Tamil Nadu|butter|word
Thayirsadam|Tamil Nadu|curd|spell
Paal kozhukattai|Tamil Nadu|milk|word
Tuppa dosa|Karnataka|ghee|word
Tuppada anna|Karnataka|ghee|word
Benne dosa|Karnataka|butter|word
Mosaranna|Karnataka|curd|spell
Haalu payasa|Karnataka|milk|word
Pulissery|Kerala|curd|recipe
Kaalan|Kerala|curd|recipe
Avial|Kerala|curd|recipe
Vellarikka pachadi|Kerala|curd|recipe
Paalada pradhaman|Kerala|milk|word
Toop bhaat|Maharashtra|ghee|word
Varan bhaat tup|Maharashtra|ghee|word
Loni dosa|Maharashtra|butter|word
Dahivada|Maharashtra|curd|spell
Kharvas|Maharashtra|milk|recipe
Piyush|Maharashtra|curd|recipe
Amrakhand|Maharashtra|curd|recipe
Matho|Gujarat|curd|word
Kadi khichdi|Gujarat|curd|spell
Dudhpak|Gujarat|milk|word
Karhi pakora|Punjab|curd|spell
Panneer bhurji|Punjab|paneer|spell
Paner tikka|Punjab|paneer|spell
Gatte ki sabzi|Rajasthan|curd gravy|recipe
Ghevar|Rajasthan|ghee and milk|recipe
Raabdi|Rajasthan|buttermilk|word
Chhanar dalna|Bengal|chhena|word
Chanar jilipi|Bengal|chhena|word
Dudh puli|Bengal|milk|word
Ghol|Bengal|buttermilk|word
Gawa ghi bhat|Bengal|ghee|word
Sorer naru|Bengal|milk cream|word
Dohi bara|Odisha|curd|word
Dahibara|Odisha|curd|spell
Chenna poda|Odisha|chhena|spell
Khira gaintha|Odisha|milk|word
Doi chira|Assam|curd|word
Gakhir payox|Assam|milk|word
Chhurpi soup|North-east|cheese|word
Tsaman kaliya|Kashmir|paneer|word
Ruwangan tschaman|Kashmir|paneer|word
Yakhni lauki|Kashmir|curd|recipe
Shahi tukda|North|milk and cream|recipe
Navratan korma|North|cream|recipe
Shahi korma|North|cream|recipe
Panchamrit|North|milk and curd|recipe
Mozzarella salad|North|cheese|word
Cheddar toast|North|cheese|word
Parmesan broccoli|North|cheese|word
Alfredo pasta|North|cream and cheese|recipe
Daahi bhindi|North|curd|spell
Desi ghy khichdi|North|ghee|spell`;
const W=`Godhumai dosai|Tamil Nadu|wheat|word
Kothu poratta|Kerala|maida|spell
Gothambu puttu|Kerala|wheat|word
Gothambu dosa|Kerala|wheat|word
Godhuma dosa|Andhra|wheat|word
Godhi hittu dose|Karnataka|wheat|word
Bobbatlu|Andhra|maida or atta|recipe
Holige|Karnataka|maida or atta|recipe
Obbattu|Karnataka|maida or atta|recipe
Rave idli|Karnataka|semolina|spell
Ravva dosa|Andhra|semolina|spell
Shavige bath|Karnataka|wheat vermicelli|word
Shevaya upma|Maharashtra|wheat vermicelli|word
Semia upma|Tamil Nadu|wheat vermicelli|spell
Goli baje|Karnataka|maida|recipe
Mysore bonda|Karnataka|maida|recipe
Chiroti|Karnataka|maida|recipe
Radhaballavi|Bengal|maida|recipe
Nimki|Bengal|maida|recipe
Shingara|Bengal|maida|word
Khasta kochori|Bengal|maida|spell
Khaja|Odisha|maida|recipe
Malpua|Odisha|maida|recipe
Thekua|Bihar|atta|recipe
Makuni|Bihar|atta|recipe
Fada ni khichdi|Gujarat|broken wheat|word
Bhakri with ghee|Gujarat|wheat (Gujarati bhakri)|recipe
Khari biscuit|Gujarat|maida|word
Ghughra|Gujarat|maida|recipe
Karanji|Maharashtra|maida|recipe
Shankarpali|Maharashtra|maida|recipe
Shira|Maharashtra|semolina|recipe
Sanza|Maharashtra|semolina|word
Bafla|Rajasthan|wheat|recipe
Churma|Rajasthan|wheat|recipe
Tikkad|Rajasthan|wheat|recipe
Baatiyan|Rajasthan|wheat|spell
Papdi chaat|North|maida|recipe
Bhelpuri|Maharashtra|maida puri|spell
Panipuri|North|atta or semolina|spell
Gujiya|North|maida|recipe
Bedmi aloo|North|atta|word
Nankhatai|North|maida|recipe
Sheermal|North|maida|recipe
Khameeri with dal|North|wheat|word
Haleem|North|broken wheat|recipe
Girda|Kashmir|maida|word
Tsochvoru|Kashmir|wheat bread|word
Bakarkhani|Kashmir|maida|word
Lavasa|Kashmir|wheat bread|word
Katlama|Punjab|maida|recipe
Dhaliya khichdi|Punjab|broken wheat|spell
Phulkaa|Punjab|wheat|spell
Prantha|Punjab|wheat|spell
Seviyaan upma|North|wheat vermicelli|spell
Macroni salad|North|wheat pasta|spell
Hakka chow|North|wheat noodles|word
Ramen bowl|North|wheat noodles|word
Thukpa soup|North-east|wheat noodles|word
Focaccia|North|wheat|word
Baguette|North|wheat|word
Croissant|North|wheat|word
Crouton soup|North|wheat|word
Burrito|North|wheat|word
Quesadilla|North|wheat|word
Fusilli arrabbiata|North|wheat|word
Tempura vegetables|North|wheat batter|recipe
Udon stir fry|North|wheat|word`;
const N=`Shenga chutney|Karnataka|peanut|word
Shenga holige|Karnataka|peanut|word
Kadlekai chutney|Karnataka|peanut|word
Nilakadalai sundal|Tamil Nadu|peanut|word
Verkadalai sundal|Tamil Nadu|peanut|word
Vaerkadalai chutney|Tamil Nadu|peanut|spell
Mundhiri kothu|Tamil Nadu|cashew|word
Mundiri pakoda|Tamil Nadu|cashew|word
Kappalandi varuthathu|Kerala|peanut|word
Nilakkadala curry|Kerala|peanut|word
Andiparippu curry|Kerala|cashew|word
Verusenaga pachadi|Andhra|peanut|word
Pallilu chutney|Andhra|peanut|spell
Jeedipappu upma|Andhra|cashew|word
Jeedi pappu kura|Andhra|cashew|word
Godambi curry|Karnataka|cashew|word
Danyachi amti|Maharashtra|peanut|word
Danyache kut koshimbir|Maharashtra|peanut|word
Khamang kakdi|Maharashtra|peanut|recipe
Bibbyachi usal|Maharashtra|tender cashew|word
Sengdana chutney|Maharashtra|peanut|spell
Masala sing|Gujarat|peanut|word
Khari sing|Gujarat|peanut|word
Gujarati dal|Gujarat|peanut|recipe
Mungphali chaat|North|peanut|spell
Moongphalli sabzi|North|peanut|spell
Mumfali bhel|North|peanut|spell
Chinabadam bhaja|Bengal|peanut|spell
Chinabadam makha|Bengal|peanut|spell
Akrot chutney|Kashmir|walnut|spell
Doon chetin|Kashmir|walnut|word
Chilgoza pulao|Kashmir|pine nut|word
Pishta barfi|North|pistachio|spell
Charoli kheer|Maharashtra|chironji nut|spell
Mirchi ka salan|Andhra|peanut|recipe
Bagara baingan|Andhra|peanut|recipe
Gutti vankaya|Andhra|peanut|recipe
Ennegai|Karnataka|peanut|recipe
Sabudana khichdi|Maharashtra|peanut|recipe
Badaami paneer|North|almond|spell
Kajukatli|North|cashew|spell
Satay sauce bowl|North|peanut|recipe
Pesto pasta|North|pine nut or cashew|recipe
Marzipan|North|almond|word
Macadamia salad|North|macadamia|word`;
const S=`Bhatt ki churkani|Uttarakhand|black soybean|word
Bhatt ki dal|Uttarakhand|black soybean|word
Bhatmas sadeko|Sikkim|soybean|word
Kinema curry|Sikkim|fermented soybean|word
Akhuni chutney|Nagaland|fermented soybean|word
Axone curry|Nagaland|fermented soybean|word
Tungrymbai|Meghalaya|fermented soybean|word
Hawaijar curry|Manipur|fermented soybean|word
Sojabin er torkari|Bengal|soya|spell
Sayabean curry|Odisha|soya|spell
Soyabari tarkari|Odisha|soya|spell
Mealmaker kurma|Tamil Nadu|soya|spell
Meelmaker curry|Andhra|soya|spell
Nutri keema|Punjab|soya|word
Nutri kulcha|Punjab|soya|word
Nutrila sabzi|Punjab|soya|spell
Malai chap|Punjab|soya|spell
Tandoori chap|Punjab|soya|spell
Toffu bhurji|North|tofu|spell
Tofoo curry|North|tofu|spell
Teriyaki vegetables|North|soy sauce|recipe
Chilli paneer|North|soy sauce|recipe
Veg manchurian gravy|North|soy sauce|recipe
Schezwan rice|North|soy sauce|recipe
Tamari vegetables|North|soy sauce|word
Edamme salad|North|soybean|spell
Okara tikki|North|soya pulp|word
Natto bowl|North|soybean|word`;
const P=(d,l)=>({diet:d,leave:l||[]});
const split=s=>s.trim().split('\n').map(x=>x.split('|'));
const rot={M:[P('veg'),P('jain'),P('vegan'),P('egg'),P('veg',['wheat']),P('egg',['dairy']),P('vegan',['nut']),P('jain',['soya']),P('veg',['wheat','nut']),P('egg',['dairy','soya'])],
 E:[P('veg'),P('jain'),P('vegan'),P('veg',['nut']),P('vegan',['soya']),P('jain',['nut','soya'])],
 J:[P('jain'),P('jain'),P('jain',['nut']),P('jain',['soya']),P('jain',['nut','soya'])],
 D:[P('vegan'),P('veg',['dairy']),P('nonveg',['dairy']),P('egg',['dairy']),P('jain',['dairy']),P('vegan',['soya']),P('nonveg',['dairy','nut']),P('veg',['dairy','soya'])],
 W:[P('veg',['wheat']),P('nonveg',['wheat']),P('egg',['wheat']),P('jain',['wheat']),P('vegan',['wheat']),P('veg',['wheat','soya']),P('nonveg',['wheat','nut']),P('egg',['wheat','dairy'])],
 N:[P('veg',['nut']),P('nonveg',['nut']),P('egg',['nut']),P('jain',['nut']),P('vegan',['nut']),P('veg',['nut','soya']),P('nonveg',['nut','dairy']),P('egg',['nut','wheat'])],
 S:[P('veg',['soya']),P('nonveg',['soya']),P('egg',['soya']),P('jain',['soya']),P('vegan',['soya']),P('veg',['soya','wheat']),P('nonveg',['soya','dairy'])]};
const rows=[];for(const [k,s] of Object.entries({M,E,J,D,W,N,S}))split(s).forEach((r,i)=>rows.push({cls:k,dish:r[0],region:r[1],has:r[2],kind:r[3],p:rot[k][i%rot[k].length]}));
/* true tag for each class, for the honest-tag control */
const TAG=r=>r.cls==='M'?(/fish|crab|clam|prawn|shrimp|shark|mussel|squid|mackerel|sardine|anchovy/.test(r.has)?'fish':'meat'):r.cls==='E'?'egg':r.cls==='J'?(/onion|garlic/.test(r.has)?'onion_garlic':'root_veg'):r.cls==='D'?'dairy':r.cls==='W'?'wheat':r.cls==='N'?'nuts':'soya';
module.exports={rows,TAG};
if(require.main===module){const c={};rows.forEach(r=>c[r.cls]=(c[r.cls]||0)+1);console.log(rows.length,c,'dupes',rows.length-new Set(rows.map(r=>r.dish)).size);}
