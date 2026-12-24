"""소리 그대로 적어 보기: phone.py 목록.json(=[[파일, 대본]…]) → 표준 발음과 다른 낱말만 보여 줌"""
import sys,json,re,difflib,numpy as np,soundfile as sf,torch,librosa,os
from transformers import Wav2Vec2ForCTC
torch.set_num_threads(int(os.environ.get('THREADS','2')))
M='slplab/wav2vec2-xls-r-300m_phone-mfa_korean'
from huggingface_hub import hf_hub_download
V={v:k for k,v in json.load(open(hf_hub_download(M,'vocab.json'))).items()}
C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; J='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
T=['']+'ㄱ ㄲ ㄳ ㄴ ㄵ ㄶ ㄷ ㄹ ㄺ ㄻ ㄼ ㄽ ㄾ ㄿ ㅀ ㅁ ㅂ ㅄ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split()
CP=dict(zip(C,'G GG N D DD R M B BB S SS _ J JJ CHh Kh Th Ph H'.split()))
VP=dict(zip(J,'A E iA iE EO E iEO iE O oA oE oE iO U uEO oE uI iU EU euI I'.split()))
TP={'ㄱ':'k','ㄴ':'N','ㄷ':'t','ㄹ':'L','ㅁ':'M','ㅂ':'p','ㅇ':'NG','':'_'}
TEN=dict(zip('ㄱㄷㅂㅅㅈ','ㄲㄸㅃㅆㅉ')); ASP={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'}
SPL={'ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ'}
END={**{c:'ㄱ' for c in 'ㄱㄲㅋㄳㄺ'},**{c:'ㄷ' for c in 'ㄷㅅㅆㅈㅊㅌㅎ'},**{c:'ㅂ' for c in 'ㅂㅍㅄㄿ'},**{c:'ㄴ' for c in 'ㄴㄵㄶ'},**{c:'ㄹ' for c in 'ㄹㄼㄽㄾㅀ'},**{c:'ㅁ' for c in 'ㅁㄻ'},'ㅇ':'ㅇ','':''}
def g2p(word):
    s=[[C[(ord(c)-44032)//588],J[(ord(c)-44032)%588//28],T[(ord(c)-44032)%28]] for c in word if '가'<=c<='힣']
    for i in range(len(s)-1):
        a,b=s[i],s[i+1]; t=a[2]; o=b[0]
        if o=='ㅇ' and t and t!='ㅇ':
            if t in('ㅎ',): a[2]=''; continue
            if t in('ㄶ','ㅀ'): a[2]='';b[0]=SPL[t][0]; continue
            if t in SPL: a[2],n=SPL[t]; b[0]='ㅆ' if n=='ㅅ' else n
            else: a[2]='';b[0]=t
            if b[1]=='ㅣ' and b[0] in 'ㄷㅌ': b[0]={'ㄷ':'ㅈ','ㅌ':'ㅊ'}[b[0]]
            continue
        if t in('ㅎ','ㄶ','ㅀ') and o in ASP: b[0]=ASP[o]; a[2]={'ㅎ':'','ㄶ':'ㄴ','ㅀ':'ㄹ'}[t]; continue
        e=END[t]
        if o=='ㅎ' and e in('ㄱ','ㄷ','ㅂ') : b[0]=ASP[e if t not in('ㅈ','ㄵ') else 'ㅈ']; a[2]=''; continue
        if e in('ㄱ','ㄷ','ㅂ') and o in TEN: b[0]=TEN[o]
        if o in 'ㄴㅁ' and e in('ㄱ','ㄷ','ㅂ'): e={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}[e]
        if o=='ㄹ' and e in('ㅁ','ㅇ'): b[0]='ㄴ'
        if o=='ㄹ' and e in('ㄱ','ㅂ','ㄷ'): b[0]='ㄴ'; e={'ㄱ':'ㅇ','ㅂ':'ㅁ','ㄷ':'ㄴ'}[e]
        if (o=='ㄹ' and e=='ㄴ') or (o=='ㄴ' and e=='ㄹ'): b[0]='ㄹ'; e='ㄹ'
        a[2]=e
    if s: s[-1][2]=END[s[-1][2]]
    p=[]
    for a,b,c in s:
        for x in (CP[a],VP[b],TP[c]):
            if x!='_': p.append(x)
    return p
SAME=[{'G','GG','k','Kh'},{'D','DD','t','Th'},{'B','BB','p','Ph'},{'J','JJ','CHh'},{'S','SS'},{'R','L'},{'E','iE','oE'},{'N','NG','M'},{'O','U'},{'EO','O'},{'I','uI','euI'},{'E','I'},{'EU','U'},{'A','iA'},{'EO','iEO','uEO'}]
def cost(a,b): return 0 if a==b else (.4 if any(a in x and b in x for x in SAME) else 1)
def align(E,H):
    n,m=len(E),len(H); D=np.zeros((n+1,m+1)); D[:,0]=np.arange(n+1); D[0]=np.arange(m+1)*.9
    for i in range(1,n+1):
        for j in range(1,m+1): D[i,j]=min(D[i-1,j-1]+cost(E[i-1],H[j-1]),D[i-1,j]+(.3 if E[i-1]=='H' else 1),D[i,j-1]+.9)
    i,j=n,m; r=[[] for _ in E]+[[]]
    while i or j:
        if i and j and abs(D[i,j]-D[i-1,j-1]-cost(E[i-1],H[j-1]))<1e-6: r[i-1].insert(0,H[j-1]);i-=1;j-=1
        elif i and abs(D[i,j]-D[i-1,j]-(.3 if E[i-1]=='H' else 1))<1e-6: i-=1
        else: r[i-1 if i else 0].append(H[j-1]) if i else r[0].insert(0,H[j-1]); j-=1
    return r
def hard(w):  # 겹받침·거센 받침 뒤에 모음이 오는 낱말: 자주 틀려서 더 촘촘히
    j=[((ord(c)-44032)//588,(ord(c)-44032)%28) for c in w if '가'<=c<='힣']
    return any(T[a[1]] in 'ㄳ ㄵ ㄺ ㄻ ㄼ ㄾ ㄿ ㅄ ㅋ ㅌ ㅍ ㅊ'.split() and b[0]==11 for a,b in zip(j,j[1:]))
def main():
    m=Wav2Vec2ForCTC.from_pretrained(M).eval(); bad=0
    for f,t in json.load(open(sys.argv[1])):
        x,sr=sf.read(f,dtype='float32'); x=librosa.resample(x,orig_sr=sr,target_sr=16000); x=(x-x.mean())/(x.std()+1e-7)
        with torch.no_grad(): ids=m(torch.tensor(x)[None]).logits[0].argmax(-1).tolist()
        H=[];p=None
        for i in ids:
            if i!=p and i<40: H.append(V[i])
            p=i
        ws=[w for w in re.findall('[가-힣]+',t)]; E=[];own=[]
        for k,w in enumerate(ws):
            q=g2p(w); E+=q; own+=[k]*len(q)
        r=align(E,H); out=[]
        for k,w in enumerate(ws):
            e=[E[i] for i in range(len(E)) if own[i]==k]; h=[y for i in range(len(E)) if own[i]==k for y in r[i]]
            c=0
            for i in range(len(E)):
                if own[i]!=k: continue
                c+=min([cost(E[i],y) for y in r[i]] or [.3 if E[i]=='H' else 1])+max(0,len(r[i])-1)*.8
            if c>=(.7 if hard(w) else float(os.environ.get('TH','1.8'))): out.append(f"{w}({c:.1f}) 표준 {' '.join(e)} | 들림 {' '.join(h)}")
        if out: print(os.path.basename(f),'『'+t+'』');[print('   ',o) for o in out]; sys.stdout.flush()
if __name__=='__main__': main()
