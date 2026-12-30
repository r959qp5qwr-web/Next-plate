# The paper: Raw Linen, a fine weave and a few flecks, as in the app.
import numpy as np,cv2,sys
rng=np.random.default_rng(3);H,W=1920,1080
def cloth(rgb,amp):
    n=rng.normal(0,1,(H,W)).astype(np.float32)
    w=cv2.GaussianBlur(n,(0,0),sigmaX=14,sigmaY=.7)*4+cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=14)*4+n*.35+cv2.GaussianBlur(n,(0,0),40)*18
    im=np.array(rgb[::-1],np.float32)+w[...,None]*amp
    return np.clip(im,0,255).astype(np.uint8)
cv2.imwrite(sys.argv[1]+'/linen.jpg',cloth((242,236,225),1.5),[1,93])
