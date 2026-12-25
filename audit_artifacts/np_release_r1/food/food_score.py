import sys; sys.path.insert(0,'/tmp/claude-0/s/629584459927/scratchpad/rel/review')
from food_lib import *; import re,collections
A=[a for a in srt(load('A')) if not(a['id']=='A1-south-veg' and a['day']>5)]
S='A1-south-veg';N='A2-north-nonveg';J='A3-west-jain';V='A3-west-vegan';E='A4-east-egg';X='A4-east-nonveg'
F={(S,1,'b'):'6',(S,1,'s'):'6',(S,1,'d'):'2',(S,2,'b'):'6',(S,2,'d'):'6',(S,3,'l'):'16',(S,4,'b'):'15',(S,4,'l'):'6',(S,4,'s'):'6',(S,4,'d'):'2',(S,5,'b'):'12',(S,5,'l'):'2',
(N,2,'b'):'1456',(N,2,'l'):'1',(N,4,'b'):'146',(N,4,'s'):'14',
(J,1,'s'):'1246',(J,2,'l'):'6',(J,2,'d'):'6',(J,3,'b'):'5',(J,3,'l'):'6',(J,3,'s'):'1',(V,2,'b'):'1',(V,2,'l'):'16',(V,2,'d'):'6',
(E,1,'l'):'6',(E,1,'d'):'6',(E,2,'b'):'6',(E,3,'b'):'6',(E,3,'l'):'16',(X,1,'b'):'156',(X,1,'l'):'6',(X,1,'s'):'14',(X,2,'b'):'6'}
reg=lambda i:{'south':'S','north':'N','west-':'W','east-':'E'}[i.split('-',1)[1][:5]]
t=collections.Counter();pt=collections.Counter()
for a in A:
    k=(a['id'],a['day'],a['meal'][0]); f=F.get(k,'');r=reg(a['id']); t[r]+=not f; t['all']+=not f
    for p in '123456': pt[p]+=p not in f
    m=a['reply']['meals'][0]
    print(r,lab(a),'FAIL '+f if f else 'ok','|',m['title'].replace('\xa0',' '),'|',', '.join(f"{i['food']} {i['grams']}".replace('\xa0',' ') for i in m['items']),m['minutes'])
print(t,pt,len(F))
for r in 'SNWE':
    L=[a for a in A if reg(a['id'])==r]; print(r,len(L),'rice',sum(any(re.search(r'\brice\b|bhaat|idli|dosa|poha',i['food'],re.I) for i in a['reply']['meals'][0]['items']) for a in L),'fish',sum(any(re.search('fish|rohu|macch|maach|machh|katla|jhol',i['food'],re.I) for i in a['reply']['meals'][0]['items']) for a in L))
