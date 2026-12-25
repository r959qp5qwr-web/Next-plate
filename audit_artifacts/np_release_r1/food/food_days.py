import sys; sys.path.insert(0,'/tmp/claude-0/s/629584459927/scratchpad/rel/review')
from food_lib import *; from food_vals import *
import collections
for n in ('B','D'):
    X=load(n); g=collections.OrderedDict()
    for a in X:
        r=a.get('reply') or {}
        if not isinstance(r,dict): continue
        ms=r.get('meals') or []
        g.setdefault(a['id'],[]).append((a.get('meal'),ms[0] if ms else None,a))
    for k,v in g.items():
        if not k.startswith(('B-floor','C-have','C-heavy','D-meds','D-dia','H-meds')): continue
        app=mine=lo=hi=0; line=[]
        for meal,m,a in v:
            if not m: line.append(f"{meal}: no meals {a.get('had') or a.get('words') or ''}"); continue
            miss=[i['food'] for i in m['items'] if val(i['food']) is None]
            if miss: line.append(f'{meal} NOVAL {miss}'); continue
            K,P,_=plate(m['items']); app+=m['kcal'];mine+=K[1];lo+=K[0];hi+=K[2]
            line.append(f"{meal} {m['kcal']}/{K[1]:.0f} c{m['carbs']}")
        print(k,'| app',app,'mine %.0f (%.0f-%.0f)'%(mine,lo,hi),'off %+.1f%%'%((app-mine)/mine*100 if mine else 0),'|',' ; '.join(line))
