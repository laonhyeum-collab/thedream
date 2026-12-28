# 말랑 친구를 웹에서 쓸 입체 모델로 꺼내요(friends/blender/build_friends.py 를 그대로 써요): python friend_out.py <폴더> 친구 표정,표정
import sys, re, json, math, os, numpy as np
F0='/home/user/thedream/friends/blender/build_friends.py'; out, who, moods = sys.argv[1:4]
s=open(F0).read(); i=s.index('    def area(loc'); j=s.index("if __name__ == '__main__'"); s=s[:i]+'    return W\n'+s[j:]
s=s.replace('den=30000','den=9000').replace('wid=.0045','wid=.0085'); sys.argv=[F0,out]
g={'__file__':F0,'__name__':'fr'}; exec(compile(s,F0,'exec'),g); base=g['mesh']; L=[]
def rec(name,V,T,C,mat): L.append((mat,np.array(V,float),np.array(T,int),np.array(C,float))); return base(name,V,T,C,mat)
g['mesh']=rec
def tube(P,r,color,mat='soft',tip=.5):   # 선(눈썹·눈웃음·입·꼬리)도 그물로
    P=np.array(P,float)
    if len(P)<6: k=np.linspace(0,len(P)-1,14); P=np.stack([np.interp(k,range(len(P)),P[:,a]) for a in range(3)],1)
    n=len(P); t=np.linspace(0,1,n); R=r*(1+(tip-1)*t**2 if tip>=0 else 1-(1+tip)*np.abs(2*t-1)**3); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True); a=np.cross(d,[.13,1,.07]); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(d,a); m=10; w=np.arange(m)*2*math.pi/m
    V=(P[:,None]+(a[:,None]*np.cos(w)[None,:,None]+b[:,None]*np.sin(w)[None,:,None])*R[:,None,None]).reshape(-1,3); T=np.array([q for i in range(n-1) for j in range(m) for q in ((i*m+j,(i+1)*m+j,i*m+(j+1)%m),(i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m))])
    N=(V-np.repeat(P,m,0)); f=(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])*N[T[:,0]]).sum(1).mean()
    if f<0: T=T[:,::-1]
    C=np.tile(g['lin'](color),(len(V),1)); g['mesh']('t',V,T,C,mat)
    for e,q in ((P[0],R[0]),(P[-1],R[-1])): g['ellip'](e,(q,)*3,color,mat,seg=12)
g['tube']=tube
for m in moods.split(','):
    L.clear(); W=g['render'](who,m,''); by={}
    for mat,V,T,C in L:
        b=by.setdefault(mat,[[],[],[],0]); C=C if len(C)==len(V) else np.tile(C,(len(V),1)); b[0].append(V); b[1].append(T+b[3]); b[2].append(C[:,:3]); b[3]+=len(V)
    h=[]; blob=b''
    for mat,(V,T,C,n) in by.items():
        V,T,C=map(np.concatenate,(V,T,C)); V=np.stack([V[:,0],V[:,2],-V[:,1]],-1); h.append([mat,len(V),len(T)*3]); blob+=V.astype('<f4').tobytes()+C.astype('<f4').tobytes()+T.astype('<u4').tobytes()
    open(f'{out}/{who}_{m}.bin','wb').write(blob); json.dump(dict(parts=h,tilt=W['tilt']),open(f'{out}/{who}_{m}.json','w')); print(who,m,h,flush=True)
