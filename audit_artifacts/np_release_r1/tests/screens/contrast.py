import json,sys
from PIL import Image
def lum(c):
    f=lambda v:(v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4)
    r,g,b=[f(x/255) for x in c[:3]];return .2126*r+.7152*g+.0722*b
def cr(a,b):
    x,y=lum(a),lum(b);return (max(x,y)+.05)/(min(x,y)+.05)
d=json.load(open('contrast-in.json'));out=[];tot=0
for s,items in d.items():
    im=Image.open(f'shots/bg-{s}.png').convert('RGB');W,H=im.size
    for it in items:
        px=[]
        for l,t,r,b in it['rs']:
            l,t,r,b=max(0,int(l)),max(0,int(t)),min(W,int(r)+1),min(H,int(b)+1)
            if r-l<2 or b-t<2: continue
            c=im.crop((l,t,r,b));px+=list(c.getdata())[::3]
        if not px: continue
        tot+=1
        n=len(px);mean=[sum(p[i] for p in px)/n for i in range(3)]
        o=it['op'];col=[it['c'][i]*it['c'][3]*o+mean[i]*(1-it['c'][3]*o) for i in range(3)]
        c=cr(col,mean);px.sort(key=lambda p:lum(p));lo=min(cr(col,px[int(n*.05)]),cr(col,px[int(n*.95)]))
        out.append((round(c,2),round(lo,2),s,it['n'],it['t'],it['fs'],it['w'],it['dis']))
out.sort()
seen=set();print('texts measured',tot)
need=lambda f,w:3.0 if (f>=24 or (f>=18.66 and w>=700)) else 4.5
bad=[o for o in out if o[0]<need(o[5],o[6]) and not o[7]];dis=[o for o in out if o[0]<4.5 and o[7]]
print('below the line (live controls and text):',len(bad));print('disabled and below 4.5:',len(dis))
for o in bad+dis:
    k=(o[3],o[4]); 
    if k in seen: continue
    seen.add(k);print(o)
print('lowest 14 that are live:');k2=set()
for o in out:
    if o[7] or (o[3],o[5]) in k2: continue
    k2.add((o[3],o[5]));print(o)
    if len(k2)>14: break
json.dump(out,open('contrast-out.json','w'))
