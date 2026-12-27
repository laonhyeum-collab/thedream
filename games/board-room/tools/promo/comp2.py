# 합치기: python comp.py <이름> v|h|cover
import json, re, sys, os, math, subprocess, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P = os.path.dirname(os.path.abspath(__file__)) + '/'; name, mode = sys.argv[1], sys.argv[2]
V = json.loads(subprocess.check_output(['node', '-e', f"const v=require('{P}plan.cjs')['{name}'];console.log(JSON.stringify(v))"])); R = json.load(open(f'{P}raw/{name}.json')); FPS = 30; SR = 24000
DUR = json.load(open(P + 'voice/dur.json')); n0 = R['n']; N = len(V['L']); ea = DUR[f'{name}_{N}']; eb = DUR[f'{name}_{N+1}']; endsec = ea + eb + 1.5; total = n0 + round(endsec * FPS)
F = lambda s, f='Jua-Regular': ImageFont.truetype(f'{P}../fonts/{f}.ttf', int(s)); bg, fg, ac, ln = V['bg'], V['fg'], V['ac'], V['ln']; hexc = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
W, H = (1080, 1920) if mode == 'v' else (1920, 1080); GX, GY, GW, GH = (40, 470, 1000, 1140) if mode == 'v' else (960, 27, 900, 1026)
CX, CY, CW, CS = (540, 285, 1000, 124) if mode == 'v' else (480, 500, 860, 124)
CD = {'park': [3], 'sum77': [2], 'sound': [1, 4], 'when': [2], 'tube': [2]}.get(name, V.get('cd', []))
def back():
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im); c = hexc(bg); l = sum(c) / 3; k = tuple(int(v + (12 if l < 120 else -9)) for v in c)
    for j in range(-1, H // 120 + 2):
        for i in range(-1, W // 120 + 2): x, y = i * 120 + (j % 2) * 60, j * 120; r = 13; d.ellipse((x - r, y - r, x + r, y + r), fill=k)
    return im
def parts(t):
    out, on = [], False
    for q in t.split('*'):
        if q: out.append((q, on))
        on = not on
    return out
def text(cap, size, wide, fgc=None, acc=None, gap=1.22):
    lines, L, on = cap.replace('…', '...').split('|'), [], False
    for l in lines:  # 강조가 줄을 넘어가도 돼요
        seg = []
        for i, q in enumerate(l.split('*')):
            if i: on = not on
            if q: seg.append((q, on))
        L.append(seg)
    while True:
        f = F(size); ws = [sum(f.getlength(q.replace('×', '0')) for q, _ in l) for l in L]
        if max(ws) <= wide or size < 40: break
        size -= 4
    h = int(size * gap); im = Image.new('RGBA', (int(max(ws)) + 40, h * len(L) + 30)); d = ImageDraw.Draw(im)
    for j, l in enumerate(L):
        x = (im.width - ws[j]) / 2
        for q, o in l:
            for w in re.split('(×)', q):
                if not w: continue
                if w == '×': a = size * .17; mx, my = x + f.getlength('0') / 2, 8 + j * h + size * .52; [d.line((mx - a, my - a * k, mx + a, my + a * k), fill=(acc or ac) if o else (fgc or fg), width=int(size * .1)) for k in (1, -1)]; x += f.getlength('0')
                else: d.text((x, 8 + j * h), w, font=f, fill=(acc or ac) if o else (fgc or fg)); x += f.getlength(w)
    return im
def put(base, im, cx, cy, s=1.0, a=1.0):
    if s != 1: im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BICUBIC)
    if a < 1: im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * a)))
    base.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)
pop = lambda t: min(1, 0.7 + 0.42 * math.sin(min(1, t / .2) * 1.9)) if t < .2 else 1
def rmask(w, h, r):
    m = Image.new('L', (w * 2, h * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), r * 2, fill=255); return m.resize((w, h), Image.LANCZOS)
def chip(s=1):
    ic = Image.open('/home/user/thedream/home/img/icon.png').convert('RGBA').resize((int(64 * s),) * 2, Image.LANCZOS); f = F(50 * s); w = f.getlength('블록앤비트'); im = Image.new('RGBA', (int(w + 130 * s), int(92 * s))); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), 46 * s, fill='#FFFFFF'); im.paste(ic, (int(26 * s), int(14 * s)), ic); d.text((104 * s, 20 * s), '블록앤비트', font=f, fill='#2A2A2A'); return im
def pill(t, s, bgc, fgc):
    f = F(s); w = f.getlength(t); im = Image.new('RGBA', (int(w + s * 1.6), int(s * 1.75))); d = ImageDraw.Draw(im); d.rounded_rectangle((0, 0, im.width - 1, im.height - 1), im.height / 2, fill=bgc); d.text((s * .8, s * .32), t, font=f, fill=fgc); return im
def grab(t): return Image.frombytes('RGB', (1000, 1140), subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f'{P}raw/{name}.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']))
def framed(im, w, h, r=48, b=10):
    im = im.resize((w, h), Image.LANCZOS); o = Image.new('RGBA', (w + b * 2, h + b * 2)); bb = Image.new('RGBA', o.size, ln); o.paste(bb, (0, 0), rmask(o.width, o.height, r + b)); o.paste(im, (b, b), rmask(w, h, r)); return o
light = lambda c: sum(hexc(c)) / 3 > 140
shot = min(n0 / FPS - .15, V.get('shot', R['marks'][min(N - 1, V.get('best', N - 1))][1] + 0.6))
if mode == 'cover':
    W, H = 1280, 720; im = back(); pic = framed(grab(shot).crop((0, 70, 1000, 1070)), 600, 600, 40, 12); im.paste(pic, (636, 48), pic); put(im, text(V['cover'] if 'cover' in V else V['L'][0][0], 104, 580), 326, 300); a = pill(V['app'], 44, ac, '#FFFFFF' if not light(ac) else '#3A2A1E'); put(im, a, 326, 500); put(im, chip(.7), 326, 610); im.save(f"{P}out/{name}_cover.jpg", quality=90); sys.exit()
base = back(); d = ImageDraw.Draw(base); fr = Image.new('RGBA', (GW + 20, GH + 20), ln); base.paste(fr, (GX - 10, GY - 10), rmask(GW + 20, GH + 20, 58)); gm = rmask(GW, GH, 48)
caps = [text(l[0], CS, CW) for l in V['L']]
end = back()   # 끝 화면
q, desc = V['end']; snap = framed(grab(shot).crop((0, 90, 1000, 1090)), *( (620, 620) if mode == 'v' else (760, 760)), 44, 12).rotate(4, Image.BICUBIC, expand=True)
E1 = [(text(q, 62, 960 if mode == 'v' else 860), 0), (text(V['app'], 128, 980 if mode == 'v' else 880, acc=ac, fgc=ac), .12), (text(desc, 58, 960 if mode == 'v' else 860, gap=1.3), .3), (pill('설치 없이 바로 열려요', 48, ac, '#FFFFFF' if not light(ac) else '#3A2A1E'), .5), (text('blockandbit.pages.dev', 60, 900), .6), (chip(), .75)]
EY = [960, 1090, 1255, 1405, 1510, 1625] if mode == 'v' else [170, 320, 500, 660, 780, 900]; EX = 540 if mode == 'v' else 1400
tick = {}
for k in CD: a, b = R['marks'][k][1:]; [tick.__setitem__(b - 3 + i, 3 - i) for i in range(3)]
dig = {i: text(str(i), 150, 200, fgc='#FFFFFF') for i in (1, 2, 3)}
vid = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{P}raw/{name}.mp4', '-vf', f'scale={GW}:{GH}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
# ── 말랑 친구들 ── 그림: 저장소 friends/img. 게임판과 자막은 가리지 않아요
IDS = ['gom', 'byeong', 'peng', 'goyang', 'gae', 'daram', 'yang', 'dwaeji', 'so', 'horang', 'dak', 'girin', 'jwi', 'wonsung', 'mal', 'tokki']
FD = os.environ.get('FRIENDS', P + 'fr') + '/'; fi = V['no'] * 5 % 16; who = V.get('friend', IDS[fi]); trio3 = [IDS[(fi + 6) % 16], who, IDS[(fi + 11) % 16]]
def pal(i, m, z): return Image.open(f'{FD}{i}-{m}.webp').convert('RGBA').resize((z, z), Image.LANCZOS)
FZ = 270 if mode == 'v' else 250; FM = {m: pal(who, m, FZ) for m in ('smile', 'open', 'wow', 'cheer')}; EZ = 230 if mode == 'v' else 220; EF = [pal(i, 'cheer', EZ) for i in trio3]
def bubble(t):
    f = F(60); w = f.getlength(t); im = Image.new('RGBA', (int(w + 110), 130)); d = ImageDraw.Draw(im); d.rounded_rectangle((26, 0, im.width - 1, 124), 50, fill='#FFFFFF'); d.polygon([(40, 48), (0, 84), (44, 88)], fill='#FFFFFF'); d.text((68, 26), t, font=f, fill='#3A2A1E'); return im
BB = bubble('오늘은 이 게임!'); shown = 2.0
def hop(u, h=26): return abs(math.sin(u * math.pi * 1.7)) * h
def friend(im, s):
    a, b = R['marks'][-1][1:]; tapd = any(0 <= s - x[0] < .8 for x in R['taps']); cnt = any(0 <= s - x < 1 for x in tick)
    m = 'open' if s < shown else 'cheer' if s >= a or tapd else 'wow' if cnt else 'smile'; up = hop(s) if s < shown or m == 'cheer' else 0; rise = (1 - min(1, s / .35)) ** 2 * 260
    if mode == 'v': x, y, bx, by = 170, 1745, 330 + BB.width / 2, 1720
    else: g = min(1, max(0, (s - shown) / .4)); x, y, bx, by = 200 + 280 * g, 800, 350 + BB.width / 2, 790
    p = FM[m]; tilt = math.sin(s * 2.4) * 4; put(im, p.rotate(tilt, Image.BICUBIC), x, y - up + rise)
    if .3 <= s < shown: put(im, BB, bx, by, pop(s - .3) if s < .5 else 1)
# ── 소리 ──
A = np.zeros(int(total / FPS * SR) + SR); VO = np.zeros_like(A)
def load(f): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).astype(float)
def add(B, x, t, g=1): i = int(t * SR); x = x[:max(0, len(B) - i)]; B[i:i + len(x)] += x * g
def note(f, l=.5, g=1, h=(1, .35, .12), dec=7): t = np.arange(int(l * SR)) / SR; return g * sum(a * np.sin(2 * math.pi * f * (k * 1.0 + (0 if k < 3 else .9)) * t) * np.exp(-dec * k ** .6 * t) for k, a in enumerate(h, 1)) * np.minimum(1, t * 400)
for k in range(N): add(VO, load(f'{P}voice/{name}_{k}.wav'), R['marks'][k][1] + .05)
t0 = n0 / FPS; add(VO, load(f'{P}voice/{name}_{N}.wav'), t0 + .15); add(VO, load(f'{P}voice/{name}_{N+1}.wav'), t0 + .45 + ea)
no = V['no']; bpm = [112, 104, 96, 118, 108, 100, 110, 84, 116, 98, 106][(no - 26) % 11]; root = [0, 5, 2, -3, 7, 4, 0, -5, 3, -2, 5][(no - 26) % 11]; minor = name in ('island', 'sum77'); chords = [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]] if minor else [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]; beat = 60 / bpm; hz = lambda s: 261.63 * 2 ** ((s + root) / 12); rg = np.random.default_rng(no); t = 0; bar = 0
patt = [[0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 1, 3, 2, 1, 2, 3], [2, 1, 0, 1, 2, 3, 2, 1]][no % 3]
while t < total / FPS:
    c = chords[bar % 4]; c4 = c + [c[0] + 12]
    for e in range(8):
        if e % 2 == 0 or rg.random() < .72: add(A, note(hz(c4[patt[e]] + 12), .5, .16), t + e * beat / 2)
        if e in (0, 4): add(A, note(hz(c[0] - 12), .8, .26, (1, .2), 4), t + e * beat / 2)
        if e % 2: nz = rg.normal(size=int(.03 * SR)) * np.exp(-np.arange(int(.03 * SR)) / 140) * .035; add(A, nz, t + e * beat / 2)
    t += beat * 4; bar += 1
env = np.convolve(np.abs(VO), np.ones(SR // 8) / (SR // 8), 'same'); A *= np.where(env > .008, .42, .8); ed = int(1.2 * SR); L0 = int(total / FPS * SR); A[L0 - ed:L0] *= np.linspace(1, 0, ed); A[L0:] = 0
for x in R['taps']: add(A, note(880, .09, .3, (1, .3), 34), x[0])
for s, tx in R['shouts']:
    bad = any(w in tx for w in ('넘었', '이었어요', '가라앉')); [add(A, note(f, .5, .2, (1, .3), 6), s + i * .08) for i, f in enumerate([330, 262] if bad else [784, 988, 1175])]
for s in tick: add(A, note(620, .1, .28, (1, .4), 26), s)
for m in R['marks']: add(A, note(520, .06, .1, (1,), 40), m[1])
mix = VO / (np.abs(VO).max() + 1e-9) * .82 + A * .55; mix = np.tanh(mix * 1.05) * .92
wv = f'{P}out2/{name}_{mode}.wav'; w = wave.open(wv, 'wb'); w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((np.clip(mix[:L0], -1, 1) * 32767).astype('<i2').tobytes()); w.close()
out = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', wv, '-c:v', 'libx264', '-preset', 'medium', '-b:v', '1650k', '-maxrate', '2600k', '-bufsize', '5000k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-af', 'loudnorm=I=-15:TP=-1.5', '-movflags', '+faststart', '-shortest', f'{P}out2/{name}_{mode}.mp4'], stdin=subprocess.PIPE)
sz = GW * GH * 3; kx, ky = GW / R['W'], GH / R['H']; last = -1; still = None
for i in range(total):
    s = i / FPS
    if i < n0:
        g = Image.frombuffer('RGB', (GW, GH), vid.stdout.read(sz)).copy(); ov = ImageDraw.Draw(g, 'RGBA')
        for tt, x, y, rr, dd in R.get('rings', []):
            if 0 <= s - tt < dd: r = rr * kx * (1.12 + .08 * math.sin((s - tt) * 9)); ov.ellipse((x * kx - r, y * ky - r, x * kx + r, y * ky + r), outline=(224, 60, 40, 255), width=14)
        for tt, x, y in R['taps']:
            u = s - tt
            if -.3 < u < .35:
                x1, y1 = x * kx, y * ky; r = 34 + 26 * max(0, -u / .3); al = int(210 * min(1, (u + .3) / .15, (.35 - u) / .2)); ov.ellipse((x1 - r, y1 - r, x1 + r, y1 + r), fill=(255, 255, 255, al), outline=(58, 42, 30, al), width=6)
                if u > 0: r = 40 + u * 260; ov.ellipse((x1 - r, y1 - r, x1 + r, y1 + r), outline=(255, 255, 255, int(230 * (1 - u / .35))), width=9)
        for tt, k in tick.items():
            if 0 <= s - tt < 1: ov.ellipse((GW - 190, 30, GW - 30, 190), fill=hexc('#2A2A2A') + (225,)); ov.arc((GW - 190, 30, GW - 30, 190), -90, -90 + 360 * (1 - (s - tt)), fill=hexc('#FFC93C') + (255,), width=13); put(g, dig[k], GW - 110, 108, .72 * (1 + .15 * max(0, 1 - (s - tt) * 6)))
        im = base.copy(); im.paste(g, (GX, GY), gm); k = next((j for j, m in enumerate(R['marks']) if m[1] <= s < m[2]), N - 1); put(im, caps[k], CX, CY, pop(s - R['marks'][k][1]) if s - R['marks'][k][1] < .2 else 1)
        friend(im, s)
        if mode == 'v' and s < shown: pass
        elif mode == 'v': put(im, chip_s, 540, 1700) if (chip_s := globals().setdefault('chip_s', chip(.72))) else 0
        else: put(im, globals().setdefault('chip_s', chip(.8)), 480, 960)
        b = im.tobytes()
    else:
        u = s - t0
        if u > 1.3 and still: im = still.copy()
        else:
            im = end.copy(); put(im, snap, 540 if mode == 'v' else 490, 560 if mode == 'v' else 540, pop(u) if u < .2 else 1)
            for (e, dl), y in zip(E1, EY):
                if u >= dl: put(im, e, EX, y, pop(u - dl) if u - dl < .2 else 1)
            still = im.copy() if u > 1.1 else None
    if i >= n0:
        for j, e in enumerate(EF):
            v = u - .8 - j * .12
            if v > 0: put(im, e, (300 + j * 240 if mode == 'v' else 250 + j * 240), (1795 if mode == 'v' else 955) - hop(v + j * .2, 20), pop(v) if v < .2 else 1)
        b = im.tobytes()
    out.stdin.write(b)
out.stdin.close(); out.wait(); os.remove(wv); print(name, mode, round(total / FPS, 1), '초', round(os.path.getsize(f'{P}out2/{name}_{mode}.mp4') / 1e6, 1), 'MB')
