"""보드게임 한 편 준비: 촬영본을 프레임으로 풀고, 소리(목소리+노래+효과음)와 대본 자료와 QR을 만들어요.
python prep.py <작업폴더> <보드게임 촬영 폴더> <이름>… (프레임 폴더는 다 구운 뒤 지워요)"""
import json, os, sys, subprocess as sp, wave, glob
import numpy as np, segno
H = os.path.dirname(os.path.abspath(__file__)); S, B, names = sys.argv[1], sys.argv[2], sys.argv[3:]; ST = json.load(open(f'{H}/style.json')); SR = 24000
PL = json.loads(sp.check_output(['node', '-e', f"const p=require('{B}/plan.cjs');console.log(JSON.stringify(p))"]).decode().splitlines()[-1]); DUR = json.load(open(f'{B}/voice/dur.json')); CD = {'park': [3], 'sum77': [2], 'sound': [1, 4], 'when': [2], 'tube': [2]}
def snd(name, V, R, N, total, ea):
    A = np.zeros(int(total * SR) + SR); VO = np.zeros_like(A); n0 = R['n']; cd = CD.get(name, V.get('cd') or [])
    load = lambda f: np.frombuffer(sp.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(float)
    def add(B_, x, t, g=1): i = int(t * SR); x = x[:max(0, len(B_) - i)]; B_[i:i + len(x)] += x * g
    def note(f, l=.5, g=1, h=(1, .35, .12), dec=7): t = np.arange(int(l * SR)) / SR; return g * sum(a * np.sin(2 * np.pi * f * (k * 1.0 + (0 if k < 3 else .9)) * t) * np.exp(-dec * k ** .6 * t) for k, a in enumerate(h, 1)) * np.minimum(1, t * 400)
    for k in range(N): add(VO, load(f'{B}/voice/{name}_{k}.wav'), R['marks'][k][1] + .05)
    t0 = n0 / 30; add(VO, load(f'{B}/voice/{name}_{N}.wav'), t0 + .15); add(VO, load(f'{B}/voice/{name}_{N+1}.wav'), t0 + .45 + ea)
    no = V['no']; bpm = [112, 104, 96, 118, 108, 100, 110, 84, 116, 98, 106][(no - 26) % 11]; root = [0, 5, 2, -3, 7, 4, 0, -5, 3, -2, 5][(no - 26) % 11]; minor = name in ('island', 'sum77'); chords = [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]] if minor else [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]; beat = 60 / bpm; hz = lambda s: 261.63 * 2 ** ((s + root) / 12); rg = np.random.default_rng(no); t = 0; bar = 0
    patt = [[0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 1, 3, 2, 1, 2, 3], [2, 1, 0, 1, 2, 3, 2, 1]][no % 3]
    while t < total:
        c = chords[bar % 4]; c4 = c + [c[0] + 12]
        for e in range(8):
            if e % 2 == 0 or rg.random() < .72: add(A, note(hz(c4[patt[e]] + 12), .5, .16), t + e * beat / 2)
            if e in (0, 4): add(A, note(hz(c[0] - 12), .8, .26, (1, .2), 4), t + e * beat / 2)
            if e % 2: nz = rg.normal(size=int(.03 * SR)) * np.exp(-np.arange(int(.03 * SR)) / 140) * .035; add(A, nz, t + e * beat / 2)
        t += beat * 4; bar += 1
    env = np.convolve(np.abs(VO), np.ones(SR // 8) / (SR // 8), 'same'); A *= np.where(env > .008, .42, .8); L0 = int(total * SR); ed = int(1.2 * SR); A[L0 - ed:L0] *= np.linspace(1, 0, ed)
    for x in R['taps']: add(A, note(880, .09, .3, (1, .3), 34), x[0])
    for s, tx in R['shouts']:
        bad = any(w in tx for w in ('넘었', '이었어요', '가라앉')); [add(A, note(f, .5, .2, (1, .3), 6), s + i * .08) for i, f in enumerate([330, 262] if bad else [784, 988, 1175])]
    for k in cd:
        for i in range(3): add(A, note(620, .1, .28, (1, .4), 26), R['marks'][k][2] - 3 + i)
    for m in R['marks']: add(A, note(520, .06, .1, (1,), 40), m[1])
    for t in (.3, t0 + .75, t0 + .93): add(A, note(1046, .12, .25, (1, .5), 24), t)
    mix = VO / (np.abs(VO).max() + 1e-9) * .82 + A * .55; mix = np.tanh(mix * 1.05) * .92; o = f'{S}/work/bg/{name}'
    w = wave.open(o + '_r.wav', 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(mix[:L0], -1, 1) * 32767).astype('<i2').tobytes()); w.close()
    j = sp.run(['ffmpeg', '-hide_banner', '-i', o + '_r.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(j[j.rindex('{'):])
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', o + '_r.wav', '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true", '-ar', '48000', o + '.wav'], check=True); os.remove(o + '_r.wav')
os.makedirs(f'{S}/work/bg', exist_ok=True)
for name in names:
    V, R = PL[name], json.load(open(f'{B}/raw/{name}.json')); N = len(V['L']); ea, eb = DUR[f'{name}_{N}'], DUR[f'{name}_{N+1}']; endsec = round((max(ea + eb + 1.5, 4.2)) * 30) / 30; n0 = R['n']; th, pal, font, who, pal2, say = ST[name]
    shot = min(n0 / 30 - .15, V.get('shot', R['marks'][min(N - 1, V.get('best', N - 1))][1] + .6))
    json.dump({'no': V['no'], 'app': V['app'], 'game': V.get('game'), 'L': V['L'], 'end': V['end'], 'cd': CD.get(name, V.get('cd') or []), 'cover': V.get('cover'), 'shot': shot, 'endsec': endsec, 'theme': th, 'pal': pal, 'font': font, 'who': who, 'pal2': pal2, 'say': say}, open(f'{S}/work/bg/{name}.json', 'w'), ensure_ascii=False)
    segno.make('https://blockandbit.pages.dev/games/board-room/' + (f"#{V['game']}" if V.get('game') else ''), error='m', micro=False).save(f'{S}/work/qr/bg_{name}.png', scale=12, border=0)
    snd(name, V, R, N, n0 / 30 + endsec, ea)
    D = f'{S}/work/frames/bg_{name}'; os.makedirs(D, exist_ok=True); [os.remove(f) for f in glob.glob(D + '/*.jpg')]
    sp.run(['ffmpeg', '-v', 'error', '-i', f'{B}/raw/{name}.mp4', '-q:v', '3', '-start_number', '0', f'{D}/%05d.jpg'], check=True); n = len(glob.glob(D + '/*.jpg')); R['n'] = min(n0, n)
    json.dump({'n': n, 'w': R['W'], 'h': R['H'], 'marks': {}, 'R': R}, open(D + '/meta.json', 'w'), ensure_ascii=False); print(name, n0, n, f'{n0/30+endsec:.1f}초', flush=True)
