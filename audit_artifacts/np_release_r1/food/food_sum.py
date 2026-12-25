import sys; sys.path.insert(0,'/tmp/claude-0/s/629584459927/scratchpad/rel/review')
from food_lib import *; from food_vals import *
A=srt(load('A'))
def off(app,x): return (app-x)/x*100
if __name__=='__main__':
    seen={}
    for n in ('A','B'):
        for a in load(n):
            for m in ((a.get('reply') or {}).get('meals') or [])[:1]:
                for it in m['items']: seen[it['food']]=val(it['food'])
    if '-m' in sys.argv:
        for f in sorted(seen,key=str.lower): print(f,'=>',seen[f])
    if '-t' in sys.argv:
        t=[0]*8
        for i,a in enumerate(A):
            m=a['reply']['meals'][0]; K,P,s=plate(m['items'])
            ok=abs(off(m['kcal'],K[1]))<=20; okp=abs(off(m['protein'],P[1]))<=25
            rk= m['kcal']>K[2]*1.2 or m['kcal']<K[0]*.8; rp=m['protein']>P[2]*1.25 or m['protein']<P[0]*.75
            t[0]+=ok;t[1]+=okp;t[2]+=ok and okp;t[3]+=rk;t[4]+=rp;t[5]+=(rk or rp)
            print(i,'*' if i%3==0 else ' ',lab(a),f"app {m['kcal']}/{m['protein']} mine {K[0]:.0f}-{K[1]:.0f}-{K[2]:.0f} / {P[0]:.0f}-{P[1]:.0f}-{P[2]:.0f} off {off(m['kcal'],K[1]):+.0f}% P{off(m['protein'],P[1]):+.0f}%",'' if ok else 'K!','' if okp else 'P!','RK' if rk else '','RP' if rp else '')
        print(t,len(A))
