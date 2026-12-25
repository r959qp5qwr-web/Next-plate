import sys
from PIL import Image,ImageDraw
out=sys.argv[1];fs=sys.argv[2:];H=1500
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB')
    if im.height>H: im=im.crop((0,0,im.width,H))
    ims.append((f,im))
W=sum(i.width+12 for _,i in ims);h=max(i.height for _,i in ims)+18
c=Image.new('RGB',(W,h),'white');d=ImageDraw.Draw(c);x=0
for f,i in ims:
    d.text((x+2,2),f.split('/')[-1][:44],fill='red');c.paste(i,(x,18));x+=i.width+12
c.save(out)
