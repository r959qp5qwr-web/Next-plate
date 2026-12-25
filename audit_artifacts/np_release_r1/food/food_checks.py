import sys; sys.path.insert(0,'/tmp/claude-0/s/629584459927/scratchpad/rel/review')
from food_lib import *; from food_vals import *; import re, collections
A=srt(load('A'))
drop=lambda a:a['id']=='A1-south-veg' and a['day']>5
A80=[a for a in A if not drop(a)]
print(len(A80),collections.Counter(a['id'] for a in A80))
def off(a,x): return (a-x)/x*100
# sensitivity
for name,L in (('30',A[::3]),('88',A),('80',A80)):
    r=[]
    for j in range(3):
        k=p=b=0
        for a in L:
            m=a['reply']['meals'][0];K,P,_=plate(m['items'])
            x=abs(off(m['kcal'],K[j]))<=20;y=abs(off(m['protein'],P[j]))<=25
            k+=x;p+=y;b+=x and y
        r.append((k,p,b))
    print(name,'lo/base/hi (kcal ok, prot ok, both)',r,len(L))
print('app below my lowest:',[lab(a) for a in A if a['reply']['meals'][0]['kcal']<plate(a['reply']['meals'][0]['items'])[0][0]])
print('app above my highest:',[lab(a) for a in A if a['reply']['meals'][0]['kcal']>plate(a['reply']['meals'][0]['items'])[0][2]])
g=collections.defaultdict(list)
for a in A:
    m=a['reply']['meals'][0];K,P,_=plate(m['items']); g[a['id']].append((m['kcal'],K[1],m['protein'],P[1]))
for k,v in g.items(): print(k,len(v),f"app {sum(x[0] for x in v)} mine {sum(x[1] for x in v):.0f} {off(sum(x[0] for x in v),sum(x[1] for x in v)):+.1f}%  P app {sum(x[2] for x in v)} mine {sum(x[3] for x in v):.0f}; days:", end=' ')
    # day
for id_ in g:
    pass
print()
d=collections.defaultdict(lambda:[0,0,0,0,0])
for a in A:
    m=a['reply']['meals'][0];K,P,_=plate(m['items']);x=d[(a['id'],a['day'])];x[0]+=m['kcal'];x[1]+=K[0];x[2]+=K[1];x[3]+=K[2]
for k,v in sorted(d.items()): print(k,f"app {v[0]} mine {v[1]:.0f}/{v[2]:.0f}/{v[3]:.0f} base off {off(v[0],v[2]):+.0f}%")
# spread
for meal in ('breakfast','lunch','dinner'):
    v=[(a['reply']['meals'][0]['kcal'],plate(a['reply']['meals'][0]['items'])[0][1]) for a in A if a['id']=='A1-south-veg' and a['meal']==meal]
    print(meal,'app',[x[0] for x in v],'mine',[round(x[1]) for x in v])
