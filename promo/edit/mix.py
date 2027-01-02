"""소리 섞기: 배경 음악 + 목소리(나올 때 음악을 낮춤) + 효과음 + 앱에서 난 소리 → 영상에 붙이기.  python mix.py 작업폴더 이름"""
import sys, json, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
S, name = sys.argv[1:3]; R = 44100; J = json.load(open(f'{S}/work/{name}.json')); N = int(J['total'] * R) + 1; W = f'{S}/work'
def st(x): return np.stack([x, x], 1) if x.ndim == 1 else x[:, :2]
def load(p):
    x, r = sf.read(p, dtype='float32'); x = st(x); return x if r == R else resample_poly(x, R // np.gcd(R, r), r // np.gcd(R, r), axis=0).astype('float32')
def put(b, x, t, v=1.0):
    i = int(t * R)
    if i >= len(b): return
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(b) - i); b[i:i + n] += x[:n] * v
def noise(n, seed=1): return np.random.default_rng(seed).standard_normal(n).astype('float32')
def T(s): return np.arange(int(s * R)) / R
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'bandpass', fs=R, output='sos'), x)
def sweep(f0, f1, s, p=1.0): t = T(s); k = (t / s) ** p; f = f0 * (f1 / f0) ** k; return np.sin(2 * np.pi * np.cumsum(f) / R)
def bell(fs, s, d): t = T(s); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (d / (1 + i * .7))) / (1 + i) for i, f in enumerate(fs))
def SFX(n):
    if n == 'pop': return sweep(380, 980, .09) * env(T(.09), .002, .035) * .7
    if n == 'pop2': return sweep(620, 1500, .07) * env(T(.07), .002, .03) * .6
    if n == 'whoosh': t = T(.42); return bp(noise(len(t)), 500, 5200) * np.sin(np.pi * t / .42) ** 2 * .55
    if n == 'whoosh2': t = T(.26); return bp(noise(len(t), 5), 900, 8000) * np.sin(np.pi * t / .26) ** 2 * .5
    if n == 'hit': t = T(.7); return (np.sin(2 * np.pi * np.cumsum(38 + 110 * np.exp(-t * 26)) / R) * np.exp(-t / .2) + bp(noise(len(t)), 100, 2600) * np.exp(-t / .045) * .7) * .95
    if n == 'boom': t = T(1.9); return (np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t * 9)) / R) * np.exp(-t / .6) + bp(noise(len(t)), 60, 900) * np.exp(-t / .16) * .5) * 1.0
    if n == 'riser': t = T(1.4); return bp(noise(len(t)), 700, 9000) * (t / 1.4) ** 2.4 * .42 + sweep(180, 1100, 1.4, 1.4) * (t / 1.4) ** 2 * .13
    if n == 'tick': t = T(.05); return np.sin(2 * np.pi * 1900 * t) * np.exp(-t / .009) * .6
    if n == 'tock': t = T(.06); return np.sin(2 * np.pi * 1150 * t) * np.exp(-t / .012) * .7
    if n.startswith('wav:'): return load(f'{W}/{n[4:]}.wav') * 1.3   # 앱이 낸 소리(48000Hz 한 줄)
    if n.startswith('note'): return bell([float(n[4:]), 2 * float(n[4:]), 3 * float(n[4:])], 1.4, .5) * .6   # 계이름 소리(앱과 같은 높이)
    if n == 'ding': return bell([1568, 3136, 4710], 1.1, .34) * .42
    if n == 'ok': a = np.zeros(int(.9 * R)); [np.add.at(a, np.arange(len(b)) + int(i * .085 * R), b * .34) for i, b in enumerate(bell([f, 2 * f], .55, .2) for f in (1047, 1319, 1568))]; return a
    if n == 'no': t = T(.42); return np.sign(np.sin(2 * np.pi * 150 * t)) * np.exp(-t / .22) * .2 * (1 - .7 * ((t > .15) & (t < .2)))
    if n == 'up': a = np.zeros(int(1.2 * R)); [np.add.at(a, np.arange(len(b)) + int(i * .07 * R), b * .26) for i, b in enumerate(bell([f, 2 * f], .6, .2) for f in (523, 659, 784, 1047, 1319, 1568))]; return a
    if n == 'key': t = T(.045); return bp(noise(len(t), 9), 1500, 7000) * np.exp(-t / .008) * .6
    if n == 'msg': a = np.zeros(int(.5 * R)); [np.add.at(a, np.arange(len(b)) + int(i * .09 * R), b * .38) for i, b in enumerate(bell([f], .35, .1) for f in (988, 1319))]; return a
    if n == 'send': return sweep(500, 1250, .12) * env(T(.12), .004, .05) * .45
    if n == 'page': t = T(.36); return bp(noise(len(t), 3), 1800, 9000) * (np.sin(np.pi * t / .36) ** 1.4) * (.5 + .5 * np.sin(2 * np.pi * 17 * t) ** 2) * .5
    if n == 'cam': t = T(.2); return bp(noise(len(t), 4), 2000, 9000) * (np.exp(-t / .012) + (t > .08) * np.exp(-np.maximum(0, t - .08) / .016)) * .7
    if n == 'heart': t = T(.6); f = lambda u: np.where(u > 0, np.sin(2 * np.pi * 52 * u) * np.exp(-np.maximum(u, 0) / .07), 0); return (f(t) + .75 * f(t - .2)) * 1.1
    if n == 'news': a = np.zeros(int(1.7 * R)); [np.add.at(a, np.arange(len(b)) + int(x * R), b * .3) for x, b in [(x, bell([f, f * 1.5, f * 2, f * 3], .9, .3)) for x, f in ((0, 440), (.16, 440), (.32, 587), (.56, 880))]]; return a
    if n == 'sparkle': a = np.zeros(int(1.3 * R)); [np.add.at(a, np.arange(len(b)) + int(i * .055 * R), b * .16) for i, b in enumerate(bell([f], .5, .16) for f in (2093, 2637, 3136, 3951, 4186, 5274))]; return a
    if n == 'glitch': t = T(.3); return np.sign(np.sin(2 * np.pi * (300 + 900 * (np.floor(t * 34) * .618 % 1)) * t)) * .16 * (np.floor(t * 40) % 3 > 0)
    if n == 'drum': a = np.zeros(int(1.3 * R)); [np.add.at(a, np.arange(int(.12 * R)) + int(i * .045 * R), bp(noise(int(.12 * R), i), 180, 5000) * np.exp(-T(.12) / .03) * (.12 + .3 * i / 24)) for i in range(24)]; return a
    if n == 'tada': a = np.zeros(int(1.7 * R)); [np.add.at(a, np.arange(len(b)) + int(x * R), b * .2) for x, b in [(x, sum(bell([f, 2 * f, 3 * f], l, l * .4) for f in (523, 659, 784))) for x, l in ((0, .3), (.16, 1.4))]]; return a
    if n == 'sizzle': t = T(1.6); return bp(noise(len(t), 8), 3000, 12000) * (.6 + .4 * bp(noise(len(t), 12), 4, 30) * 4).clip(0, 1.4) * np.minimum(1, t / .1) * np.minimum(1, (1.6 - t) / .5) * .22
    raise SystemExit('효과음 없음 ' + n)
mx = J['mix']; app = np.zeros((N, 2), 'float32'); C = {}
# 앱 소리: 화면에 나온 프레임의 소리를 그대로 이어 붙여요(이어진 곳은 끊지 않고, 바뀌는 곳은 살짝 겹쳐요)
runs = {}; act = {}
for f, l in enumerate(J['log'] + [[]]):
    seen = set()
    for n, i, v in (l or []):
        if n in seen: continue
        seen.add(n); a = act.get(n)
        if a and i == a['i'] + 1: a['i'] = i; a['n'] += 1; a['v'].append(v)
        else:
            if a: runs.setdefault(n, []).append(a)
            act[n] = {'f': f, 'i0': i, 'i': i, 'n': 1, 'v': [v]}
    for n in list(act):
        if n not in seen: runs.setdefault(n, []).append(act.pop(n))
for n, rs in runs.items():
    p = f'{W}/frames/{n}/app.wav'
    if not os.path.exists(p): continue
    x = load(p); tm = json.load(open(f'{W}/frames/{n}/meta.json'))['times']
    for a in rs:
        if a['n'] < 4: continue
        k = 0
        while k < a['n']:   # 촬영 중 건너뛴 곳(시각이 튄 곳)에서 나눠요
            e = k + 1
            while e < a['n'] and tm[a['i0'] + e] - tm[a['i0'] + e - 1] < 60: e += 1
            s0 = int(tm[a['i0'] + k] / 1000 * R); ln = int((e - k) / 30 * R) + 600; seg = x[s0:s0 + ln].copy()
            if len(seg) > 1400: g = min(500, len(seg) // 3); r = np.linspace(0, 1, g)[:, None]; seg[:g] *= r; seg[-g:] *= r[::-1]; put(app, seg, (a['f'] + k) / 30, float(np.mean(a['v'][k:e])))
            k = e
voice = np.zeros((N, 2), 'float32')
for vid, t in J['aud']['voice']:
    p = f'{W}/voice/{vid}.wav'
    if os.path.exists(p): put(voice, load(p), t)
    else: print('목소리 없음', vid)
sfx = np.zeros((N, 2), 'float32')
for n, t, v in J['aud']['sfx']: put(sfx, st(np.asarray(C.setdefault(n, SFX(n)), 'float32')), t, v)
mus = np.zeros((N, 2), 'float32')
for m in ([J['music']] if isinstance(J['music'], str) else J['music'] or []):
    m = [m] if isinstance(m, str) else m; f = m[0]; t0 = m[1] if len(m) > 1 else 0; t1 = min(m[2] if len(m) > 2 and m[2] else J['total'], J['total']); v = m[3] if len(m) > 3 else 1
    x = load(f'{W}/music/{f}.wav'); n = int((t1 - t0) * R); reps = int(np.ceil(n / len(x))); x = np.tile(x, (reps, 1))[:n].copy(); x /= (np.sqrt(np.mean(x ** 2)) + 1e-6) / .1; g = int(.05 * R); h = min(int(1.1 * R), n // 3); x[:g] *= np.linspace(0, 1, g)[:, None]; x[-h:] *= np.linspace(1, 0, h)[:, None] ** 1.5; put(mus, x, t0, v)
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-9
va = np.abs(voice).max(1); on = np.convolve((va > .02).astype('float32')[::50], np.ones(int(.36 * R / 50)) / int(.36 * R / 50), 'same'); duck = np.interp(np.arange(N), np.arange(len(on)) * 50, np.clip(on * 2.2, 0, 1))[:, None]
if (va > .02).any(): voice *= .16 / np.sqrt(np.mean(voice[va > .02] ** 2))
ap = np.abs(app).max(1); loud = ap > .01
if loud.any(): app *= min(6, .11 / np.sqrt(np.mean(app[loud] ** 2)))
mv, av, sv = mx.get('music', .62), mx.get('app', .8), mx.get('sfx', .75)
out = voice * mx.get('voice', 1.15) + sfx * sv * .5 + mus * mv * (1 - .58 * duck) + app * av * (1 - .5 * duck)
f = int(.35 * R); out[-f:] *= np.linspace(1, 0, f)[:, None]; out = np.tanh(out * 1.25) / 1.05
sf.write(f'{W}/{name}.wav', out, R); os.makedirs(f'{S}/out', exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{W}/{name}_pic.mp4', '-i', f'{W}/{name}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11,aresample=48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', f'{S}/out/{name}.mp4'], check=True); os.remove(f'{W}/{name}_pic.mp4'); os.remove(f'{W}/{name}.wav')
