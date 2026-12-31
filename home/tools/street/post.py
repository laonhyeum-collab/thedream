import numpy as np,sys
from PIL import Image
n=sys.argv[1]; a=np.load(n+'.npy').astype(np.float64); H,W,_=a.shape
def blur(x,s):
    fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]; g=np.exp(-2*(np.pi*s)**2*(fx**2+fy**2)); return np.stack([np.fft.irfft2(np.fft.rfft2(x[...,i])*g,(H,W)) for i in range(3)],-1)
k=W/1280; b=np.clip(a-1.1,0,9); a=a+.16*blur(b,2.5*k)+.15*blur(b,9*k)+.09*blur(b,30*k)+.03*blur(b,90*k)
a*=float(sys.argv[2]) if len(sys.argv)>2 else 1.15
# 부드러운 필름 색
l=a.max(-1,keepdims=True); f=np.where(l>.72,.72+.28*(1-np.exp(-(l-.72)/.55)),l)/np.maximum(l,1e-6); c=a*f; w=np.clip((l-1.3)/7,0,.75); c=c*(1-w)+w*1.0
c=np.clip(c,0,1); s=np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055); s=s+ .13*np.sin((s-.5)*np.pi*2)/2*-1*-1
m=s.mean(-1,keepdims=True); s=m+(s-m)*0.86; y,x=np.mgrid[0:H,0:W]; v=1-.06*np.clip(((x/W-.5)**2*1.6+(y/H-.5)**2*1.6)*1.4,0,1); s*=v[...,None]
Image.fromarray((np.clip(s,0,1)*255+.5).astype(np.uint8)).save(n+'.png')
