# 아이 캐릭터를 빚는 둥근 덩어리(거리함수) 도구 — 숫자가 음수면 덩어리 안쪽이에요. 앞 = -y, 위 = z
import math, numpy as np
v3=lambda *a:np.array(a,dtype=float)
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cut(a,b,k): return -sm(-a,b,k)     # a에서 b를 파내기
def ell(p,c,r): c,r=np.array(c),np.array(r); q=(p-c)/r; n=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/r,axis=-1)+1e-9; return n*(n-1)/g
def cone(p,a,b,ra,rb): a,b=np.array(a,float),np.array(b,float); d=b-a; h=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h)
def chain(p,P,R,k=.02):
    o=None
    for i in range(len(P)-1): c=cone(p,P[i],P[i+1],R[i],R[i+1]); o=c if o is None else sm(o,c,k)
    return o
def box(p,c,h,r): q=np.abs(p-np.array(c))-(np.array(h)-r); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def bez(P,n=9): P=np.array(P,float); t=np.linspace(0,1,n)[:,None]; return (1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2] if len(P)==3 else (1-t)**3*P[0]+3*t*(1-t)**2*P[1]+3*t*t*(1-t)*P[2]+t**3*P[3]
def torus(p,c,R,r,tilt=0,sy=1):
    q=p-np.array(c); y=(q[...,1]*math.cos(tilt)+q[...,2]*math.sin(tilt))/sy; z=-q[...,1]*math.sin(tilt)+q[...,2]*math.cos(tilt); return np.hypot(np.hypot(q[...,0],y)-R,z)-r
