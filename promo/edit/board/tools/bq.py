# 보드게임 굽기 줄: 촬영이 끝난 것부터 준비→세로·가로·표지→7MB 맞추기→프레임 지우기
import json,os,subprocess as sp,threading,time,shutil,sys
S=os.environ['S'];B=S+'/bg/promo';E='/home/user/thedream/promo/edit';env={**os.environ,'S':S};ST=json.load(open(E+'/board/style.json'))
PL=json.loads(sp.check_output(['node','-e',f"const p=require('{B}/plan.cjs');console.log(JSON.stringify(Object.entries(p).map(([k,v])=>[v.no,k]).sort((a,b)=>a[0]-b[0])))"]).decode().splitlines()[-1])
SK=set([39,26,74,80,102,103,104,107,109,110])|set(range(112,123));Q=[k for n,k in PL if n not in SK];L=threading.Lock();busy=set()
done=lambda k:all(os.path.exists(f'{S}/out/bg_{k}_{x}') for x in('v.mp4','h.mp4','h_cover.jpg'))
def ready(k):
    r=f'{B}/raw/{k}'; return os.path.exists(r+'.json') and os.path.exists(r+'.mp4') and time.time()-os.path.getmtime(r+'.json')>10 and time.time()-os.path.getmtime(r+'.mp4')>10
def w():
    while True:
        with L:
            left=[k for k in Q if k not in busy and not done(k)]
            if not left: return
            k=next((k for k in left if ready(k)),None)
            if k: busy.add(k)
        if not k: time.sleep(15); continue
        t=time.time(); lg=open(f'{S}/rl_bg_{k}.txt','w'); ru=lambda c:sp.run(c,cwd=E,env=env,stdout=lg,stderr=lg)
        if ru([S+'/venv/bin/python','board/prep.py',S,B,k]).returncode: print(k,'준비 실패',flush=True); continue
        for a in([f'bg_{k}_v'],[f'bg_{k}_h'],[f'bg_{k}_h','--cover']): ru(['nice','-n','3','node','render.mjs',*a])
        shutil.rmtree(f'{S}/work/frames/bg_{k}'); [os.path.exists(p) and os.remove(p) for p in(f'{S}/work/bg_{k}_v_pic.mp4',f'{S}/work/bg_{k}_h_pic.mp4')]
        print(k,'끝' if done(k) else '실패',round(time.time()-t),'초',flush=True)
T=[threading.Thread(target=w) for _ in range(int(sys.argv[1]))];[t.start() for t in T];[t.join() for t in T];print('모두 끝')
