import cv2,sys
for n,dy in(('idli',0),('poori',23)):
    im=cv2.imread(f'live/{n}-4x.png');c=lambda x,y,w,h:im[int(y*4):int((y+h)*4),int(x*4):int((x+w)*4)]
    parts={'mast':(16,6,358,46),'tabs':(16,142,358,54),'list':(30,1297+dy,330,244),'energy':(200,952+dy,154,74),'ring':(16,340,358,270)}
    for k,v in parts.items():cv2.imwrite(f'public/app-{n}-{k}.png',c(*v))
    if n=='poori':
        cv2.imwrite('live/bg.png',c(0,2350,390,550))
