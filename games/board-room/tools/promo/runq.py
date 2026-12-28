# queue.py : 목소리가 다 된 편부터 하나씩 촬영·합성 (두 편씩 동시에). 05:25(한국 시간)부터는 새로 시작하지 않음
import json, re, subprocess as sp, time, os, threading, datetime
FILES = [f'jobs{i}' for i in range(4, 20) if os.path.exists(f'jobs{i}.json')]; KEY = {}; NEED = {}
for f in FILES:
    for j in json.load(open(f + '.json')): KEY[j['key']] = f  # 여러 번 만든 목소리는 마지막 묶음 것
for k, f in KEY.items(): NEED.setdefault(k[:-2], []).append((f, k))
def best(f, k):
    L = f'tts{f[4:]}.log'
    return max([float(x) for x in re.findall(rf'^{k} \d ([\d.]+)', open(L).read(), re.M)] or [0]) if os.path.exists(L) else 0
seen = set()
def ended(f):
    run = sp.run(['pgrep', '-f', f'tts.py {f}.json voice$'], capture_output=True).stdout
    if run: seen.add(f)
    return f in seen and not run
def late(): t = datetime.datetime.now(datetime.UTC) + datetime.timedelta(hours=9); return 2 <= t.hour < 7 and (t.hour, t.minute) >= (5, 25)
lock = threading.Lock(); todo = [g for g in NEED if not os.path.exists(f'out/{g}_cover.jpg')]
def pick():
    with lock:
        E = {f: ended(f) for f in FILES}
        for g in todo:
            if all(os.path.exists(f'voice/{q[1]}.ok') or (E[q[0]] and best(*q) > 0) for q in NEED[g]): todo.remove(g); sp.run(['../py3/bin/python', 'prep.py'], capture_output=True); return g
def work():
    while todo and not late():
        g = pick()
        if not g: time.sleep(4); continue
        sp.run(f'node rec.cjs {g} > rec_{g}.txt 2>&1; for m in v h cover; do ../py3/bin/python comp.py {g} $m; done > comp_{g}.txt 2>&1; ../py3/bin/python look.py {g} >> comp_{g}.txt 2>&1', shell=True)
        print(datetime.datetime.now(datetime.UTC).strftime('%H:%M'), g, open(f'comp_{g}.txt').read()[-160:].replace('\n', ' '), flush=True)
T = [threading.Thread(target=work) for _ in range(2)]; [t.start() for t in T]; [t.join() for t in T]; print('끝. 못 한 편:', todo)
