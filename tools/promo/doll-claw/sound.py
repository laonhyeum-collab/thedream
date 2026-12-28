"""홍보 영상 소리: sound.py <LOG 글 파일> <목소리 폴더> <나올 wav> <길이 초>. 노래와 효과음은 모두 여기서 계산해서 만들어요"""
import sys, re, glob, numpy as np, soundfile as sf, librosa
SR=44100; log,vo,out,LEN=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]); N=int(SR*LEN); rng=np.random.default_rng(3)
ev=[(float(a),b) for a,b in re.findall(r'(\d+\.\d+) (\w+)',open(log).read())]; T=lambda n,k=0:[t for t,b in ev if b==n][k]
fx,mu,vc=np.zeros(N),np.zeros(N),np.zeros(N)
def put(bus,t,w,v=1):
    i=int(t*SR); w=w[:max(0,N-i)]; bus[i:i+len(w)]+=w*v
def tone(f,d,to=None,h=(1,.35,.12),a=.006):
    n=int(SR*d); x=np.arange(n)/SR; fr=np.full(n,f) if to is None else f*(to/f)**(x/d); p=2*np.pi*np.cumsum(fr)/SR
    return sum(k*np.sin(p*(i+1)) for i,k in enumerate(h))*np.minimum(1,x/a)*np.exp(-x*4.2/d)
def noise(d): n=int(SR*d); w=rng.standard_normal(n); return np.convolve(w,np.ones(6)/6,'same')*np.exp(-np.arange(n)/SR*7/d)
M=lambda m:440*2**((m-69)/12)
# 노래: 통통 튀는 실로폰, 한 마디 네 박
B=60/126; ch=[(60,64,67),(65,69,72),(67,71,74),(60,64,67)]; tune=[76,79,84,79, 81,84,81,77, 79,83,86,83, 84,79,76,72]
for i in range(int(LEN/B)):
    c=ch[(i//4)%4]; t=i*B; put(mu,t,tone(M(c[0]-12),B*.9,h=(1,.2)),.5 if i%2==0 else .22)
    if i%2: [put(mu,t,tone(M(x),.16),.13) for x in c]
    put(mu,t,tone(M(tune[i%16]),.32,h=(1,0,.25)),.3); put(mu,t+B/2,tone(M(c[(i+1)%3]+12),.2,h=(1,0,.2)),.14); put(mu,t+B/2,noise(.05),.1)
pop=lambda t,v=.5:put(fx,t,tone(420,.13,900),v); W=T('won')
pop(.15); pop(.45); pop(.8,.4)
for k in (0,1):
    d=T('drop',k); put(fx,d,tone(300,.1,190),.4); n=T('close',k)-T('down',k); put(fx,T('down',k),tone(500,n,240,h=(1,.1),a=.05),.16); put(fx,T('close',k),tone(900,.06),.35); put(fx,T('close',k)+.07,tone(620,.08),.35)
put(fx,T('slip'),tone(520,.45,150),.5); put(fx,T('slip')+.42,tone(120,.2,60),.7)
put(fx,T('give'),noise(.35),.35)
for i,m in enumerate((72,76,79,84,79,84,88)): put(fx,W+i*.09,tone(M(m),.32),.36)
put(fx,W+.02,noise(.7),.3); pop(W+.6); pop(W+1.05); pop(W+1.5,.35)
for i in range(18): put(fx,W+3.25+i*.075,tone(M([72,74,76,79,81][i%5]+(i//5)*3),.14),.2)
for i in range(5): pop(W+6.25+i*.08,.3)
for i,m in enumerate((72,79,84,88)): put(fx,W+6.5+i*.1,tone(M(m),.5),.3)
at=[.3,T('slip')+.05,T('close',1)+.45,W+.35,W+3.3,W+6.45]; end=[]
for i,t in enumerate(at):
    w,sr=sf.read(f'{vo}/dc_{i}_0.wav'); w=librosa.effects.trim(w,top_db=38)[0]; w=librosa.resample(w,orig_sr=sr,target_sr=SR); w=w/np.sqrt(np.mean(w**2))*.13; put(vc,t,w); end.append((round(t,2),round(t+len(w)/SR,2)))
print(end)
e=np.convolve(np.abs(vc),np.ones(4410)/4410,'same'); duck=1-.6*np.minimum(1,e/.03)
y=vc*1.0+mu*.16*duck+fx*.3*(1-.35*np.minimum(1,e/.03)); y[-int(SR*.6):]*=np.linspace(1,0,int(SR*.6)); y=np.tanh(y*1.25)/1.25; y*=.89/np.abs(y).max(); sf.write(out,y,SR)
