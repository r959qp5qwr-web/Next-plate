import sys; sys.path.insert(0,'/tmp/claude-0/s/629584459927/scratchpad/rel/review')
from food_lib import *; from food_vals import *
import re, csv
A=srt(load('A'))
tiny=[];small=[];eggs=[];mathbad=[];r=[]
for a in A:
    m=a['reply']['meals'][0]; its=[(i['food'].replace('\xa0',' '),i['grams'],i.get('group')) for i in m['items']]
    t=[x for x in its if x[1]<=5]
    if t: tiny.append((lab(a),[(x[0],x[1]) for x in t]))
    s=[x for x in its if 5<x[1]<=30 and x[2]=='protein' or (5<x[1]<=30 and re.search('phulka|roti|rice|millet|besan',x[0],re.I))]
    if s: small.append((lab(a),[(x[0],x[1]) for x in s]))
    e=[x for x in its if re.search('egg',x[0],re.I)]
    if e: eggs.append((lab(a),[(x[0],x[1]) for x in e]))
    k=4*m['protein']+4*m['carbs']+9*m['fats']; d=(m['kcal']-k)/m['kcal']*100
    r.append(d)
    if abs(d)>5: mathbad.append((lab(a),m['kcal'],k))
print('TINY',len(tiny)); [print(' ',*x) for x in tiny]
print('SMALL',len(small)); [print(' ',*x) for x in small]
print('EGG',eggs)
print('MATH >5%',len(mathbad),mathbad,'range %.1f..%.1f'%(min(r),max(r)))
with open('/tmp/claude-0/s/629584459927/scratchpad/rel/review/food-30plates.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(['no','plate','title','items (g)','app_kcal','my_kcal_low','my_kcal','my_kcal_high','kcal_off_%','kcal_within_20%','app_protein_g','my_protein_low','my_protein_g','my_protein_high','protein_off_%','protein_within_25%','both','per-100g values used (kcal/protein) and source'])
    c=[0,0,0]
    for n,a in enumerate(A[::3],1):
        m=a['reply']['meals'][0];K,P,s=plate(m['items']); ko=(m['kcal']-K[1])/K[1]*100; po=(m['protein']-P[1])/P[1]*100
        x=abs(ko)<=20;y=abs(po)<=25;c[0]+=x;c[1]+=y;c[2]+=x and y
        w.writerow([n,lab(a),m['title'].replace('\xa0',' '),'; '.join(f"{i['food']} {i['grams']}".replace('\xa0',' ') for i in m['items']),m['kcal'],round(K[0]),round(K[1]),round(K[2]),f'{ko:+.1f}','yes' if x else 'NO',m['protein'],round(P[0],1),round(P[1],1),round(P[2],1),f'{po:+.1f}','yes' if y else 'NO','yes' if x and y else 'NO','; '.join(f"{q[0]}: {q[2]}/{q[3]} [{q[4]}]".replace('\xa0',' ') for q in s)])
        print(f"| {n} | {lab(a)} | {m['kcal']} | {K[1]:.0f} ({K[0]:.0f}-{K[2]:.0f}) | {ko:+.0f} {'' if x else 'MISS'} | {m['protein']} | {P[1]:.0f} | {po:+.0f} {'' if y else 'MISS'} |")
    print(c)
