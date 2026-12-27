# Cuts the three matched pictures into parts that can move: the clean table, the side bowls, the potato bowl, the rice, the plate without rice.
import cv2,sys,numpy as np
src,out=sys.argv[1:3]
a1,a2=[cv2.imread(f'{src}/act{i}.jpg') for i in (1,2)]
H,W=a1.shape[:2];Y,X=np.mgrid[:H,:W].astype(np.float32)
r=np.hypot(X-378,Y-680)
feather=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)[...,None]
# the drawn lines in picture 2: thin and dark, outside the plate
g=cv2.cvtColor(a2,cv2.COLOR_BGR2GRAY);bh=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
R=np.hypot(X-378,Y-672);ang=np.degrees(np.arctan2(Y-672,X-378))%30
a45=np.degrees(np.arctan2(Y-672,X-378))%45
R2=np.hypot(X-378,Y-684);circ=(np.abs(R2-339.5)<7)|(np.abs(R2-412.5)<8);tick=(R>290)&(R<530)&((ang<2.4)|(ang>27.6)|(a45<1.8)|(a45>43.2))
line=(((bh>6.5)&(circ|tick))|((bh>2.4)&(circ|(tick&(R*np.radians(np.minimum(np.minimum(ang,30-ang),np.minimum(a45,45-a45)))<5)))))&(r>303)
line=cv2.dilate(line.astype(np.uint8),np.ones((3,3),np.uint8))
pot=np.zeros((H,W),np.uint8);cv2.circle(pot,(139,274),116,255,-1);cv2.fillPoly(pot,[np.array([[215,215],[262,262],[360,345],[372,392],[240,470],[150,420],[95,372]])],255)
# picture 1 fills the potato bowl's place, light matched to picture 2 around the edge
ys,xs=np.where(pot);c=(int((xs.min()+xs.max())//2),int((ys.min()+ys.max())//2))
base=cv2.inpaint(a2,line,4,cv2.INPAINT_TELEA)
dif=(cv2.GaussianBlur(np.abs(a1.astype(np.float32)-base).max(2),(0,0),4)>22)&(pot==0)&(X>395);dif=cv2.dilate(dif.astype(np.uint8),np.ones((27,27),np.uint8))
pb=cv2.dilate(pot,np.ones((9,9),np.uint8));v=((r>306)&(dif==0)&(pb==0)).astype(np.float32);d=base.astype(np.float32)-a1
def nb(q,sg):return cv2.GaussianBlur(q,(0,0),sg)
num_=nb(d*v[...,None],12)+.02*nb(d*v[...,None],55);den=(nb(v,12)+.02*nb(v,55))[...,None]
fill1=a1+num_/np.maximum(den,1e-4)
ok=feather((r>304)&(dif==0),1.5);clean=np.clip(base*(1-ok)+fill1*ok,0,255)
sh2=feather(pb>0,4)*(r<=304)[...,None];clean=clean*(1-sh2)+np.clip(fill1,0,255)*sh2
# a little stone grain back over the repaired lines
rng=np.random.default_rng(5);n=rng.normal(0,3.2,(H,W,1));clean=np.clip(clean+n*feather(line*1.,1.2),0,255).astype(np.uint8)
up=lambda im:cv2.resize(im,(1080,1920),interpolation=cv2.INTER_LANCZOS4)
sharp=lambda im:np.clip(im*1.35-cv2.GaussianBlur(im.astype(np.float32),(0,0),1.6)*.35,0,255).astype(np.uint8)
cv2.imwrite(out+'/table.jpg',sharp(up(clean).astype(np.float32)),[1,94]);cv2.imwrite(out+'/act1.jpg',sharp(up(a1).astype(np.float32)),[1,94])
# potato bowl, no shadow
P=sharp(up(a2).astype(np.float32));k=1080/W;yy,xx=np.mgrid[:1920,:1080].astype(np.float32)
al=np.clip((104.2*k-np.hypot(xx-139*k,yy-274*k))/1.6+.5,0,1)
y0,y1,x0,x1=[int(v*k) for v in(160,388,25,253)];cv2.imwrite(out+'/potato.png',np.dstack([P,(al*255)])[y0:y1,x0:x1].astype(np.uint8));print('potato at',x0,y0,x1-x0,y1-y0)
# rice
T=cv2.imread(out+'/table.jpg');hsv=cv2.cvtColor(T,cv2.COLOR_BGR2HSV).astype(np.float32);cx,cy=280*k,612*k
rr=np.hypot(xx-cx,yy-cy);gm=np.full((1920,1080),cv2.GC_BGD,np.uint8);gm[rr<136*k]=cv2.GC_PR_BGD;gm[rr<112*k]=cv2.GC_PR_FGD;gm[rr<78*k]=cv2.GC_FGD
gm[np.hypot(xx-511*k,yy-646*k)<119*k]=cv2.GC_BGD;gm[(hsv[...,0]>25)&(hsv[...,0]<80)&(hsv[...,1]>90)]=cv2.GC_BGD;gm[(yy<500*k)]=cv2.GC_BGD
sl=np.s_[int(460*k):int(770*k),int(120*k):int(440*k)];mm=gm[sl].copy();cv2.grabCut(T[sl].copy(),mm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
w=np.zeros((1920,1080),np.uint8);w[sl]=((mm==1)|(mm==3))*255
num,lab,st,_=cv2.connectedComponentsWithStats(w);keep=np.isin(lab,[i for i in range(1,num) if st[i,4]>400])
rice=cv2.GaussianBlur(keep.astype(np.float32),(0,0),1.1)
y0,y1,x0,x1=[int(v*k) for v in(478,752,142,418)];cv2.imwrite(out+'/rice.png',np.dstack([T,rice*255])[y0:y1,x0:x1].astype(np.uint8));print('rice at',x0,y0,x1-x0,y1-y0,'centre',cx-x0,cy-y0)
hole=cv2.dilate((w>0).astype(np.uint8)*255,np.ones((31,31),np.uint8));cv2.ellipse(hole,(int(cx+8*k),int(cy+10*k)),(int(134*k),int(130*k)),0,0,360,255,-1)
bowl=np.hypot(xx-511*k,yy-646*k)<121*k;hole[bowl]=0
greens=(hsv[...,0]>28)&(hsv[...,0]<75)&(hsv[...,1]>80);hole[cv2.dilate(greens.astype(np.uint8),np.ones((7,7),np.uint8))>0]=0
gr=cv2.dilate(greens.astype(np.uint8),np.ones((15,15),np.uint8));hol2=hole.copy();hol2[gr>0]=255;hol2[np.hypot(xx-511*k,yy-646*k)<126*k]=255
small=cv2.resize(T,(540,960),interpolation=cv2.INTER_AREA);sh=cv2.resize(hol2,(540,960),interpolation=cv2.INTER_NEAREST)
fill=cv2.resize(cv2.inpaint(small,sh,12,cv2.INPAINT_TELEA),(1080,1920),interpolation=cv2.INTER_CUBIC).astype(np.float32);fill=cv2.GaussianBlur(fill,(0,0),7)
t=cv2.GaussianBlur(rng.normal(0,1,(1920,1080,1)).astype(np.float32),(0,0),1.1)[...,None]*11
f=feather(hole/255.,3);cv2.imwrite(out+'/norice.jpg',np.clip(T*(1-f)+(fill+t*.8)*f,0,255).astype(np.uint8),[1,94])
s=lambda n:cv2.resize(cv2.imread(out+'/'+n),(480,853));rg=cv2.imread(out+'/rice.png',-1).astype(np.float32);chk=np.full((*rg.shape[:2],3),(60,90,40),np.float32);aa=rg[...,3:]/255;chk=(chk*(1-aa)+rg[...,:3]*aa).astype(np.uint8);v=np.zeros((853,480,3),np.uint8);v[:chk.shape[0],:chk.shape[1]]=chk[:, :480]
pg=cv2.imread(out+'/potato.png',-1).astype(np.float32);aa=pg[...,3:]/255;q=(np.full((*pg.shape[:2],3),(60,90,40),np.float32)*(1-aa)+pg[...,:3]*aa).astype(np.uint8);v[430:430+q.shape[0],:q.shape[1]]=q
cv2.imwrite(src+'/parts.jpg',np.hstack([s('table.jpg'),s('norice.jpg'),v]))
