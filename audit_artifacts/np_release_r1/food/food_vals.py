import re
# pattern -> (kcal lo,base,hi), (protein lo,base,hi), source. per 100 g as served. First match wins.
S={'U':'USDA FDC','N':'INDB','I':'IFCT 2017','E':'my estimate'}
T=[
# fats, tempering, tiny
(r'^water$',(0,0,0),(0,0,0),'-'),
(r'cumin seeds and ghee',(700,800,900),(0,0,2),'E (ghee, IFCT fat)'),
(r'flaxseed',(530,534,540),(18,18.3,18.5),'USDA flaxseed'),
(r'sesame roasted lauki',(45,80,110),(1,1.8,2.5),'E'),
(r'tempered curry leaves in sesame oil',(700,800,900),(0,0,1),'E'),
(r'(mustard|sesame|peanut|groundnut) oil|tempering oil|^ghee|oil for cooking',(884,900,900),(0,0,0),'IFCT fat 100 g'),
(r'lemon juice and mustard temper|mustard seed temper|curry leaf temper',(100,300,700),(0,1,4),'E'),
(r'^lemon juice|lemon juice and mint',(25,45,120),(.4,1,4),'E'),
(r'(roasted )?cumin powder',(300,375,375),(15,17.8,17.8),'USDA cumin'),
(r'fresh coriander',(23,25,30),(2,2.1,3),'IFCT'),
(r'^besan$',(329,350,387),(21.5,21.5,22.4),'IFCT 329 / USDA 387'),
(r'dry coconut garlic',(346,480,600),(7,9,12.9),'INDB BFP450 346, IFCT dry coconut 624'),
(r'fresh grated coconut|^grated coconut',(354,409,409),(3.3,3.8,3.8),'IFCT'),
(r'boiled peanut',(300,318,330),(13,13.5,14),'USDA peanuts boiled'),
(r'roasted peanut',(520,560,590),(23.7,24,26),'IFCT 520 / USDA 587'),
(r'peanut mint chutney|peanut chutney',(180,258,300),(8,11.8,12),'INDB ASC385'),
(r'papad',(300,330,371),(20,22,25.5),'E'),
(r'puffed|roasted poha',(340,360,385),(7,7.5,10),'IFCT flakes 354'),
# salads that carry legume names first
(r'sprouted moong and lauki',(35,75,90),(2.5,4.5,6),'E from USDA'),
(r'boiled sundal with toor dal and sprouted',(85,125,150),(5,7.3,9),'USDA 172437 / 174257'),
# paneer
(r'paneer methi thepla',(263,290,346),(8,10,11.5),'INDB ASC105 263 / OSR104 346'),
(r'paneer podi uthappam',(184,205,235),(5.5,8,10),'USDA 2709129'),
(r'paneer stuffed besan chilla',(165,205,225),(9,11.4,13),'INDB BFP047'),
(r'paneer bhurji with beans|paneer methi bhurji|paneer bhurji with tomato',(150,195,235),(8,11.8,14),'IFCT paneer 258'),
(r'paneer bhurji',(176,211,258),(8,12.5,16),'IFCT paneer 258 / INDB ASC195 176'),
(r'paneer scramble',(140,180,220),(12,16,19),'E low-fat paneer'),
(r'low.?fat.*paneer|paneer.*low.?fat',(150,200,258),(16,20,24),'E low-fat paneer; IFCT full-fat 258'),
(r'matar paneer',(110,135,176),(5.5,6.6,9),'INDB ASC191'),
(r'paneer posto',(176,200,235),(7.8,9.5,12),'INDB ASC195 176'),
(r'chhena tarkari',(120,155,180),(6.6,8.8,11),'INDB ASC191/ASC195'),
(r'fresh chhena',(200,250,265),(14,17.5,19),'IFCT paneer 258'),
(r'paneer|chhena',(240,262,299),(15.9,18.9,19),'IFCT 258 / USDA 299'),
# chilla
(r'besan vegetable chilla|besan palak chilla',(110,140,175),(6,7.8,9.5),'INDB OSR100 136'),
(r'besan (chilla|pudla|cheela)',(136,160,190),(7.8,9,10.8),'INDB OSR100 136'),
(r'moong.*(chilla|cheela)',(140,170,190),(7,9.5,12),'INDB BFP046 155'),
# kadhi family
(r'kadhi.*(pakor|pakod)',(85,120,162),(3.5,4.5,6),'E; INDB counts frying oil'),
(r'(toor dal|tuvar|chana dal).*kuzhambu|kuzhambu.*(chana dal|tuvar|toor dal)',(60,90,120),(2.8,4.6,6.3),'E from USDA 172437 + curd'),
(r'(rajma dahi|sundal|moong dal|sprouts dahi|boiled moong sprouts).*kadhi|kadhi with boiled moong',(65,95,125),(3,4.6,6),'E from USDA legumes + curd'),
(r'kuzhambu|kadhi',(45,74,95),(2,2.9,4),'E from IFCT besan + curd'),
# soya, tofu
(r'boiled soya chunks',(95,109,125),(15,17,18),'USDA 174275 / 3'),
(r'soya bhurji',(110,140,170),(8,11,15),'E from USDA 174275'),
(r'soya',(83,105,140),(4,8.5,13),'INDB BFP206 83, BFP204 131'),
(r'tofu podimas',(110,138,165),(9,13,15),'USDA 172475'),
(r'tofu',(130,155,180),(13,16.5,17.3),'USDA 172475'),
# chickpea / kala chana
(r'(kala|white|kabuli)? ?chana sundal|chole sundal|sundal of white chickpeas',(130,155,175),(6.5,8,8.9),'USDA 173757 164, IFCT'),
(r'kala chana (curry|masala|ghugni|usal)',(115,140,164),(5.7,6.5,8.8),'INDB ASC161 141'),
(r'kala chana',(110,125,164),(7,7.8,8.9),'IFCT 287/2.3; USDA 164'),
(r'chickpea|kabuli',(140,164,164),(7.5,8.9,8.9),'USDA 173757'),
(r'lobia (masala|curry)',(105,130,149),(5.5,6.3,7.5),'INDB ASC163 149'),
(r'lobia|cowpea|black eyed',(110,116,125),(7.3,7.7,8.2),'USDA 173759'),
(r'rajma',(105,130,144),(5.5,6.3,8),'INDB ASC165 144'),
(r'moth bean',(55,112,135),(2,7,8.5),'IFCT 309 raw; INDB ASC158 55'),
(r'sprout|moong sprouts',(50,100,122),(4.3,7,9.4),'USDA 169138 50 / 174257 105'),
(r'masoor dal',(63,100,145),(3.2,5.5,8.6),'INDB BFP178 63 / USDA 2707427 145'),
(r'toor dal sundal',(110,125,150),(6,7,8.5),'USDA 172437'),
(r'(?<!ko)sambar(?!i)',(55,85,97),(2.3,3.1,3.4),'INDB ASC167 97'),
(r'rasam',(15,27,35),(.6,1.1,1.5),'INDB BFP176'),
(r'kootu',(50,75,105),(1.8,3,4.2),'INDB BFP172 53'),
# meat, fish, egg
(r'pan-seared rohu',(128,162,175),(20,22.9,25),'USDA carp 174185'),
(r'steamed rohu',(102,125,162),(19.7,22,23),'IFCT 102 raw; USDA 162'),
(r'rohu',(105,115,145),(7.3,10,14),'INDB ASC246 111, BFP223 109'),
(r'chicken breast',(140,151,165),(26,29,31),'USDA 171478'),
(r'keema',(120,145,180),(8.4,13,17),'INDB ASC229 133'),
(r'chicken roast',(129,165,200),(11.8,16,20.5),'INDB BFP212 200, ASC240 129'),
(r'dim kosha gravy',(60,95,130),(1,1.5,2),'E'),
(r'(dim|egg) bhurji',(145,160,200),(10,10.8,13),'INDB ASC059 156'),
(r'egg white',(50,52,52),(10.9,10.9,11),'USDA egg white'),
(r'egg',(143,148,155),(12.6,13.4,13.4),'IFCT'),
# grains
(r'missi roti',(215,250,290),(8,10,12),'E'),
(r'(phulka|atta roti|wheat roti|^roti)',(202,240,297),(5.9,7.8,11.2),'INDB 202 / USDA 171844 297'),
(r'jowar (roti|bhakri)',(200,223,255),(5.9,6.6,7.6),'IFCT flour /1.5'),
(r'bajra (roti|bhakri)',(205,232,265),(6.4,7.3,8.3),'IFCT flour /1.5'),
(r'ragi (roti|bhakri)',(190,214,245),(4.2,4.8,5.5),'IFCT flour /1.5'),
(r'ragi dosa',(120,175,210),(3,4.4,5.7),'USDA dosa 210'),
(r'ragi sevai',(105,123,145),(2.4,2.8,3.3),'IFCT ragi 321/2.6'),
(r'ragi dalia',(60,95,120),(1.4,2.1,2.7),'E'),
(r'oats',(55,73,95),(2,2.6,3.5),'INDB ASC050'),
(r'dalia|wheat upma',(83,110,148),(2.8,3.1,4.7),'USDA bulgur 83 / INDB BFP043 147'),
(r'white rice',(117,130,130),(2.6,2.7,2.7),'USDA 168878'),
(r'rice',(112,123,130),(2.3,2.7,2.8),'USDA 169704'),
(r'millet',(105,119,135),(2.5,3.5,3.8),'USDA 168871'),
# dairy
(r'chaas|buttermilk',(15,22,35),(.8,1.3,1.8),'INDB ASC022 19'),
(r'low fat curd',(45,60,63),(3.3,4.5,5.25),'USDA 170886 63'),
(r'raita|pachadi',(38,55,62),(2.1,3.3,4),'INDB ASC273 59'),
(r'curd dip',(60,70,76),(3.4,4.3,4.8),'INDB BFP451'),
(r'curd',(55,61,65),(3.1,3.5,3.7),'USDA 171284'),
# veg
(r'posto',(80,110,145),(2,3,4),'E'),
(r'chutney|relish',(25,45,90),(1,1.4,2),'INDB BFP444 43'),
(r'gravy',(40,60,100),(1,1.3,1.8),'E'),
(r'steamed bhindi',(35,55,80),(1.8,2,2.2),'IFCT okra 27'),
(r'bhindi|potal',(65,105,135),(1.8,2,2.4),'INDB BFP269 111'),
(r'palak|spinach|keerai',(40,68,95),(2,2.8,3.3),'IFCT 24 + oil'),
(r'cabbage and (green )?peas|steamed cabbage and green peas',(45,62,90),(2.5,3.1,3.5),'INDB ASC173 64'),
(r'lauki and green peas',(30,48,75),(1.8,2.2,2.6),'IFCT'),
(r'poriyal|thoran|sambharo|gavar|french beans poriyal',(45,80,107),(1.4,2,2.8),'INDB ASC181 107, BFP272 105'),
(r'chopped bottle gourd|grated bottle gourd',(11,17,25),(.5,.7,1),'IFCT'),
(r'jheenge tarkari|bottle gourd and spinach|stir.?fried|sauteed|bhaji',(35,62,105),(1,1.8,2.5),'E: IFCT raw + oil'),
(r'steamed (lauki|dudhi)',(15,42,75),(.5,.7,1),'IFCT 11 + oil'),
(r'steamed (french )?beans|steamed french',(25,35,60),(1.5,1.9,2.4),'IFCT'),
(r'shredded cabbage and carrot|shredded green cabbage|grated carrot|sliced green capsicum',(20,27,40),(.8,1.2,1.5),'IFCT'),
(r'cucumber|kachumber|kosumalli|kosambari|koshimbir|kakdi|salad|salaad|tomato|radish|onion',(15,20,35),(.7,.9,1.3),'IFCT'),
]
T=[(re.compile(p),k,pr,s) for p,k,pr,s in T]
def val(food):
    f=food.replace('\xa0',' ').lower()
    for p,k,pr,s in T:
        if p.search(f): return k,pr,s
    return None
def plate(items):
    K=[0,0,0];P=[0,0,0];src=[]
    for it in items:
        v=val(it['food'])
        if v is None: raise SystemExit('NO VALUE '+it['food'])
        for j in range(3): K[j]+=v[0][j]*it['grams']/100; P[j]+=v[1][j]*it['grams']/100
        src.append((it['food'],it['grams'],v[0][1],v[1][1],v[2]))
    return K,P,src
