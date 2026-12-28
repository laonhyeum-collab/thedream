# 78편 촬영 줄: 두 편씩, 옛 촬영 기록과 같은지 견주어요
import json,os,subprocess as sp,threading,time
P=json.loads(sp.check_output(['node','-e',"const p=require('./plan.cjs');console.log(JSON.stringify(Object.entries(p).map(([k,v])=>[v.no,k]).sort((a,b)=>a[0]-b[0])))"]).decode().splitlines()[-1])
NO=set([74,80,102,103,104,107,109,110])|set(range(112,123))|{26}
Q=[k for n,k in P if n not in NO and not os.path.exists(f'raw/{k}.json')]; L=threading.Lock()
def w():
    while True:
        with L:
            if not Q: return
            k=Q.pop(0)
        t=time.time()
        for _ in range(2):
            sp.run(f'APP=../app nice -n 5 node rec.cjs {k} > rec_{k}.txt 2>&1',shell=True)
            if os.path.exists(f'raw/{k}.json'): break
        try: a=json.load(open(f'raw/{k}.json')); b=json.load(open(f'../mat/raw_json/{k}.json')); s='같음' if a==b else f"다름 n {a['n']} {b['n']}"
        except Exception as e: s=str(e)
        print(k,s,round(time.time()-t),'초',flush=True)
T=[threading.Thread(target=w) for _ in range(2)];[t.start() for t in T];[t.join() for t in T];print('끝')
