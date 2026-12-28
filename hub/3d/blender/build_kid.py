# 🧒 우리 앱·영상이 함께 쓰는 아이 캐릭터를 Blender 로 빚어 kidparts.js 로 내보내요.
#   python build_kid.py <폴더>          부품을 빚어 폴더에 저장 (부품 이름을 뒤에 적으면 그것만)
#   python build_kid.py <폴더> --pack   폴더에 모인 부품을 ../kidparts.js 한 파일로 묶기 (꾸미기 아이템은 --pack-items → ../kiditems.js)
# 부품마다 [재질 이름, 점, 법선, 밝기, 세모] — 색은 웹에서 칠해요(옷 색·머리색·피부를 아이가 고르니까).
import sys, os, json, math, base64, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
OUT, ARG = sys.argv[1], sys.argv[2:]
Z, HS = 2.075, 0.72                       # 머리 가운데 높이 · 머리 묶음의 배율(모자 크기를 예전과 맞추려고)
HC = v3(0, 0, Z + .05); SHX, SHY = .235, 1.345; HIPX, HIPZ = .152, .70
PARTS = {}
def part(name, slot, f, lo, hi, h, tris, org=(0, 0, 0), k=1, ao=.06, tint=None, smooth=4): PARTS.setdefault(name, []).append(('sdf', slot, f, lo, hi, h, tris, org, k, ao, tint, smooth))
def raw(name, slot, fn, org=(0, 0, 0), k=1): PARTS.setdefault(name, []).append(('raw', slot, fn, org, k))

# ── 머리
def ax(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q
def head0(p):
    q = ax(p); d = ell(p, (0, .02, Z+.05), (.475, .465, .465)); d = sm(d, ell(q, (.165, -.168, Z-.16), (.225, .262, .198)), .16); d = sm(d, ell(p, (0, -.15, Z-.305), (.165, .20, .12)), .14)
    return sm(d, ell(p, (0, -.02, Z-.10), (.405, .405, .30)), .12)
def head(p):
    q = ax(p); d = sm(head0(p), ell(p, (0, -.458, Z-.135), (.036, .034, .028)), .04)
    e = cut(ell(q, (.488, .03, Z-.06), (.065, .085, .115)), ell(q, (.535, -.005, Z-.05), (.035, .045, .07)), .03); return sm(d, e, .03)
def blush(v):   # 볼·코끝·귀의 발그레함: 피부색에 곱하는 값
    x, y, z = v.T; t = np.exp(-(((np.abs(x)-.285)/.085)**2 + ((z-(Z-.205))/.055)**2))*(y < -.1)*.80 + .16*np.exp(-((x/.045)**2 + ((z-(Z-.135))/.04)**2))*(y < -.4) + .20*(np.abs(x) > .47)
    return 1 + (v3(.98, .40, .36) - 1) * np.clip(t, 0, 1)[:, None]
part('head', 'skin', head, (-.62, -.62, Z-.52), (.62, .6, Z+.56), .0125, 3600, HC, HS, tint=blush)
part('neck', 'skin', lambda p: cone(p, (0, .03, Z-.34), (0, .03, 1.36), .115, .14), (-.17, -.15, 1.36), (.17, .2, Z-.28), .015, 160)
def grad(f, v, e=.003):
    v = np.asarray(v, float); g = np.stack([f(v + d) - f(v - d) for d in np.eye(3)*e], -1); return g/(np.linalg.norm(g, axis=-1, keepdims=True)+1e-9)
def onface(x, z, lift=0):
    P = np.stack([np.asarray(x, float), np.full(np.shape(x), -1.0), np.asarray(z, float)], -1)
    for _ in range(70): P[..., 1] += head0(P)*.8
    return P + grad(head0, P)*lift
def patch(fn, lift, n=(20, 7)):   # 얼굴 위에 붙는 얇은 조각: fn(u 0~1, v 0~1) → x, z
    U, V = np.meshgrid(np.linspace(0, 1, n[0]+1), np.linspace(0, 1, n[1]+1), indexing='ij'); x, z = fn(U, V); P = onface(x, z, lift).reshape(-1, 3); N = grad(head0, P); R = n[1]+1
    T = [t for i in range(n[0]) for j in range(n[1]) for t in ((i*R+j, (i+1)*R+j, (i+1)*R+j+1), (i*R+j, (i+1)*R+j+1, i*R+j+1))]; return orient(P, N, np.array(T))
def orient(P, N, T): a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; f = (np.cross(b-a, c-a)*N[T[:, 0]]).sum(-1) < 0; T[f] = T[f][:, ::-1]; return P, N, T
def ellipsoid(c, r, n=None, seg=(18, 11)):
    th, ph = np.meshgrid(np.linspace(0, math.pi, seg[1]+1), np.linspace(0, 2*math.pi, seg[0]+1), indexing='ij'); u = np.stack([np.sin(th)*np.cos(ph), np.cos(th), np.sin(th)*np.sin(ph)], -1).reshape(-1, 3)
    B = np.eye(3)
    if n is not None: n = v3(*n)/np.linalg.norm(n); r0 = np.cross([0, 0, 1], -n); r0 /= np.linalg.norm(r0); B = np.stack([r0, n, np.cross(-n, r0)])
    P = (u*v3(*r))@B + v3(*c); N = (u/v3(*r))@B; N /= np.linalg.norm(N, axis=1, keepdims=True); R = seg[0]+1
    T = np.array([t for i in range(seg[1]) for j in range(seg[0]) for t in ((i*R+j, i*R+j+1, (i+1)*R+j), (i*R+j+1, (i+1)*R+j+1, (i+1)*R+j))]); return orient(P, N, T)
def tube(P, R, m=8):
    P = np.array(P, float); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); a = np.cross(t, v3(.13, 1, .07)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(t, a); an = np.arange(m)*2*math.pi/m
    N = (a[:, None]*np.cos(an)[None, :, None] + b[:, None]*np.sin(an)[None, :, None]); V = (P[:, None] + N*np.array(R)[:, None, None]).reshape(-1, 3); n = len(P); T = [t for i in range(n-1) for j in range(m) for t in ((i*m+j, i*m+(j+1) % m, (i+1)*m+j), (i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j))]
    V = np.concatenate([V, P[:1], P[-1:]]); N = np.concatenate([N.reshape(-1, 3), -t[:1], t[-1:]]); T += [(n*m, (j+1) % m, j) for j in range(m)] + [(n*m+1, (n-1)*m+j, (n-1)*m+(j+1) % m) for j in range(m)]; T = np.array(T)
    return orient(V, N, T)
def join(L): V, N, T, k = [], [], [], 0; [(V.append(a), N.append(b), T.append(c+sum(len(q) for q in V[:-1]))) for a, b, c in L]; return np.concatenate(V), np.concatenate(N), np.concatenate(T)
EX, EZ = .178, Z-.065
def eye(s): c = onface(s*EX, EZ); n = grad(head0, c[None])[0]*v3(.72, 1, .5); n /= np.linalg.norm(n); r = np.cross([0, 0, 1], -n); r /= np.linalg.norm(r); return c, n, r, np.cross(-n, r)
# 눈: 얼굴에 폭 안긴 둥근 갈색 눈. 흰자·검은 테·툭 튀어나온 눈알은 노려보는 것 같아서 쓰지 않아요
def disc(cx, cz, w, h, lift, dome=0, n=(28, 5)):   # 얼굴 곡면을 따라 놓는 둥근 조각
    A, R = np.meshgrid(np.linspace(0, 2*math.pi, n[0]+1), np.linspace(0, 1, n[1]+1), indexing='ij'); P0 = onface(cx+w*R*np.cos(A), cz+h*R*np.sin(A)); N = grad(head0, P0); P = P0+N*(lift+dome*np.sqrt(np.clip(1-R*R, 0, 1)))[..., None]; m = n[1]+1
    T = [t for i in range(n[0]) for j in range(n[1]) for t in ((i*m+j, (i+1)*m+j, (i+1)*m+j+1), (i*m+j, (i+1)*m+j+1, i*m+j+1))]; return orient(P.reshape(-1, 3), N.reshape(-1, 3), np.array(T))
def eyes(k):
    L = []
    for s in (-1, 1):
        x, z = s*EX, EZ
        L += {'ink': [disc(x, z, .0640, .0820, .0015, .0070)], 'iris': [disc(x, z-.032, .0400, .0340, .0088, .0008)], 'glint': [disc(x+.019, z+.034, .0205, .0230, .0110, .0010, (18, 3)), disc(x-.020, z-.034, .0085, .0090, .0110, .0010, (12, 2))]}[k]
    return join(L)
def lash():   # 눈꼬리에 살짝 그은 선 하나
    t = np.linspace(-1, 1, 11); return join([tube(onface(s*(EX+.046+.028*(t+1)*.5), EZ+.050+.020*(t+1)*.5, .006), .0080*(1-.7*np.abs(t)**2)) for s in (-1, 1)])
def arcs(up): t = np.linspace(-1, 1, 17); return join([tube(onface(s*EX+t*.086, EZ+(-.028+.075*(1-t*t) if up else .012-.030*(1-t*t)), .010), .0135*(1-.6*np.abs(t)**3)) for s in (-1, 1)])
def brows(up=0): u = np.linspace(-1, 1, 13); return join([tube(onface(s*EX+s*u*.064, EZ+.160+up+.020*(1-u*u)-.012*u, .005), 0.0115*(1-.72*np.abs(u)**2.5)) for s in (-1, 1)])
for k in ('iris', 'ink', 'glint'): raw('eyes', k, lambda k=k: eyes(k), HC, HS)
raw('eyes', 'lash', lash, HC, HS); raw('eyesHappy', 'lash', lambda: arcs(1), HC, HS); raw('eyesShut', 'lash', lambda: arcs(0), HC, HS); raw('brows', 'hair', brows, HC, HS)
# 입: 이는 그리지 않아요(웃을 때 이가 보이면 무서워 보여요). 위는 살짝 웃는 곡선, 아래는 둥근 그릇 모양. (반너비, 깊이)
for nm, (w, dp) in {'mouthTalk': (.046, .056), 'mouthCheer': (.080, .078)}.items():
    top = lambda x: Z-.212+1.1*x*x*(.105/.135)**0
    low = lambda x, w=w, dp=dp: top(np.full_like(x, w))-(dp+1.1*w*w)*np.sqrt(np.clip(1-(x/w)**2, 0, 1))**.85
    def area(U, V, w=w, low=low): x = w*np.sin((U-.5)*math.pi); return x, top(x)+(low(x)-top(x))*V
    def tongue(U, V, w=w, dp=dp, low=low): x = w*.62*np.sin((U-.5)*math.pi); a = low(x)+.006; b = low(np.zeros_like(x))+dp*.50*np.sqrt(np.clip(1-(x/(w*.62))**2, 0, 1))+.006; return x, a+(np.maximum(a, b)-a)*V
    raw(nm, 'mouth', lambda f=area: patch(f, .0035), HC, HS); raw(nm, 'tongue', lambda f=tongue: patch(f, .0065, (16, 6)), HC, HS)
    def rim(w=w, low=low): x = w*np.sin(np.linspace(-1, 1, 25)*math.pi/2); xx = np.concatenate([x, x[::-1][1:-1]]); zz = np.concatenate([top(x), low(x)[::-1][1:-1]]); xx, zz = np.append(xx, xx[0]), np.append(zz, zz[0]); return tube(onface(xx, zz, .003), np.full(len(xx), .0045), 6)
    raw(nm, 'mouth', rim, HC, HS)

# 평소에는 입을 다물고 방긋 웃어요
def smile(w, c, r): t = np.linspace(-1, 1, 19); return tube(onface(w*t, Z-.243+c*t*t, .005), r*(1-.45*np.abs(t)**3))
raw('mouthSmile', 'mouth', lambda: smile(.070, .038, .0088), HC, HS); raw('mouthLine', 'mouth', lambda: smile(.048, .016, .0085), HC, HS)
# ── 머리카락
def shell(th, ph, k=1.0): return v3(math.sin(ph)*math.sin(th)*.50*k, -math.cos(ph)*math.sin(th)*.49*k+.02, math.cos(th)*.50*k+Z+.05)
def strand(ph0, ph1, th0, th1, r0, k0=1.0, k1=1.06, n=9, tip=.008):   # tip: 끝 굵기(앞머리는 둥글게)
    P, R = [], []
    for u in np.linspace(0, 1, n): P.append(shell(math.radians(th0+(th1-th0)*u), math.radians(ph0+(ph1-ph0)*u**1.3), k0+(k1-k0)*math.sin(u*math.pi*.75))); R.append(r0*(math.sin(math.pi*(.18+.82*u)))**.7*(1 if u < .99 else .25)+.008); R[-1] = max(R[-1], tip)
    return P, R
SWEEP = [strand(a, b, 10, e, w, 1.0, 1.10, tip=.052) for a, b, e, w in ((20, -52, 68, .080), (22, -35, 61, .092), (24, -17, 60, .090), (26, 2, 57, .086), (27, 20, 58, .080), (30, 38, 57, .078), (34, 56, 66, .076))]
BANGS = [strand(a*.75, a, 10, e, .092, 1.0, 1.09, tip=.062) for a, e in ((-55, 68), (-37, 63), (-19, 62), (-1, 61), (17, 62), (35, 63), (53, 68))]
SIDE = [strand(s*(a-16), s*a, 14, 86, .08, 1, 1.07) for a in (64, 78) for s in (-1, 1)] + [strand(a*.85, a, 20, 103, .07, 1, 1.05) for a in (-92, 92)]
def backs(e, r=.092): return [strand(a*.9, a, 16, e+6*(i % 2), r, 1, 1.05) for i, a in enumerate(range(-168, 181, 24)) if abs(a) > 98]
CROWN = [strand(a-25, a+10, 2, 55, .085, 1.0, 1.08) for a in range(-150, 180, 45)]
TOP = [([shell(.10, .6, .98), shell(.06, .3, 1.17), shell(.16, -1.2, 1.36)], [.075, .050, .012]), ([shell(.14, 2.4, .98), shell(.20, 2.1, 1.17), shell(.46, 1.9, 1.30)], [.070, .045, .012]), ([shell(.18, -.9, .98), shell(.26, -1.1, 1.14), shell(.55, -1.4, 1.23)], [.065, .042, .012])]
SPIKE = [([shell(t, p, .95), shell(t*1.05, p, 1.16), shell(t*1.25+.05, p+.12, 1.36)], [.115, .075, .012]) for t, p in ((.05, 0), (.42, -.5), (.42, .55), (.48, 1.6), (.48, -1.6), (.50, 2.7), (.50, -2.6), (.80, -.95), (.80, 1.0), (.85, 2.1), (.85, -2.1))]
def hair(T, back=0, cap=1):
    def f(p):
        q = p-v3(0, .02, Z+.05); base = ell(p, (0, .035, Z+.075), (.505, .495, .485)); ph = np.arctan2(q[..., 0], -q[..., 1]); line = np.where(np.abs(ph) < 1.05, .30, .30-.49*np.clip((np.abs(ph)-1.05)/.5, 0, 1)); d = np.maximum(base, (line-q[..., 2])*.7)
        if back:   # 긴 머리: 어깨 아래까지 내려오는 뒷머리
            w = ell(p, (0, .13, Z-.22), (.46, .34, .62)); w = np.maximum(w, .02-p[..., 1]+.10*np.clip((Z-p[..., 2]), 0, 1)); w = np.maximum(w, Z-.70-p[..., 2]+.02*np.cos(p[..., 0]*26)); d = sm(d, w+.012*np.cos(ph*14), .05)
        for P, R in T: d = sm(d, chain(p, P, R, .012), .009)
        return cut(d, head0(p)+.01, .004)
    return f
lo, hi = (-.70, -.70, Z-.46), (.70, .72, Z+.82)
part('hair0', 'hair', hair(SWEEP+SIDE+backs(118)+CROWN+TOP), lo, hi, .013, 4200, HC, HS, .05, smooth=7)
part('hair1', 'hair', hair(BANGS+SIDE+backs(116)+CROWN), lo, hi, .013, 3600, HC, HS, .05, smooth=7)
part('hair2', 'hair', hair(BANGS+[([shell(1.25, s*1.45, 1.02), v3(s*.50, -.02, Z-.25), v3(s*.42, -.10, Z-.62)], [.085, .095, .035]) for s in (-1, 1)]+[([v3(x*.95, .20, Z-.05), v3(x*1.08, .30-abs(x)*.25, Z-.45), v3(x*.95, .24-abs(x)*.2, Z-.80)], [.12, .11, .03]) for x in (-.40, -.24, -.08, .08, .24, .40)]+CROWN+backs(104), 1), (-.70, -.70, Z-.88), (.70, .72, Z+.70), .0135, 4600, HC, HS, .05, smooth=7)
part('hair3', 'hair', hair(SWEEP+SIDE+backs(116)+SPIKE), lo, hi, .013, 4600, HC, HS, .05, smooth=6)
BOB = [([shell(1.05, s*1.35, 1.04), v3(s*.53, .00, Z-.18), v3(s*.43, -.10, Z-.37)], [.10, .115, .06]) for s in (-1, 1)]+[([shell(1.2, a, 1.04), v3(math.sin(a)*.53, -math.cos(a)*.50+.03, Z-.16), v3(math.sin(a)*.44, -math.cos(a)*.40+.05, Z-.36)], [.12, .125, .075]) for a in np.linspace(1.75, 4.53, 7)]
part('hair4', 'hair', hair(BANGS+CROWN+BOB), (-.74, -.70, Z-.50), (.74, .74, Z+.70), .013, 3800, HC, HS, .05, smooth=7)
def curls():
    L = []; n = 74
    for i in range(n):
        y = 1-2*(i+.5)/n; a = i*2.399963; th = math.acos(y); ph = (a+math.pi) % (2*math.pi)-math.pi; lim = 1.02+.05*math.sin(ph*5) if abs(ph) < 1.0 else 1.40 if abs(ph) < 1.75 else 1.92
        if th < lim: c = shell(th, ph, 1.05); L.append(([c, c+v3(.012, 0, .01)], [.112, .108]))
    return L
part('hair5', 'hair', hair(curls()), (-.76, -.74, Z-.40), (.76, .76, Z+.74), .013, 5000, HC, HS, .06, smooth=3)
part('hair6', 'hair', hair(SWEEP+SIDE+[strand(a, a*.9+18, 100, 24, .085, 1.0, 1.05) for a in range(105, 270, 22)]+CROWN), lo, hi, .013, 3600, HC, HS, .05, smooth=7)
def pony(p):   # 높이 묶은 머리
    d = None
    for P, R in (([(0, .34, Z+.42), (.02, .66, Z+.62), (.05, .82, Z+.20), (.02, .62, Z-.22)], [.07, .135, .13, .02]), ([(0, .34, Z+.42), (-.08, .60, Z+.52), (-.12, .72, Z+.15), (-.08, .56, Z-.12)], [.06, .11, .10, .015]), ([(0, .34, Z+.42), (.10, .60, Z+.50), (.15, .70, Z+.18), (.14, .56, Z-.08)], [.06, .11, .10, .015])): B = bez(P, 10); c = chain(p, B, np.interp(np.linspace(0, 1, 10), [0, .3, .65, 1], R), .012); d = c if d is None else sm(d, c, .012)
    return d
part('pony', 'hair', pony, (-.34, .20, Z-.34), (.36, 1.0, Z+.80), .013, 1500, HC, HS, .05)
part('tie', 'main', lambda p: cone(p, (0, .37, Z+.445), (0, .41, Z+.475), .092, .092), (-.14, .22, Z+.30), (.14, .56, Z+.62), .013, 240, HC, HS)
def glasses():
    L = []; a = np.linspace(0, 2*math.pi, 29)
    for s in (-1, 1): c, n, r0, u = eye(s); q = c+n*.052; L.append(tube(q+r0*(.118*np.cos(a))[:, None]+u*(.118*np.sin(a))[:, None], [.0105]*29, 6)); L.append(tube(np.array([q+r0*(.118 if r0[0]*s > 0 else -.118), v3(s*.43, -.26, Z+.01), v3(s*.505, .02, Z+.02)]), [.0095]*3, 6))
    c = onface(np.array([-.05, 0, .05]), np.array([Z+.012, Z+.024, Z+.012]), .040); L.append(tube(c, [.0095]*3, 6)); return join(L)
raw('glasses', 'frame', glasses, HC, HS)
def tails(p):
    q = ax(p); d = None
    for P, R in (([(.47, .10, Z+.14), (.66, .10, Z+.12), (.76, .07, Z-.12), (.70, .02, Z-.42)], [.07, .125, .135, .02]), ([(.50, .13, Z+.14), (.70, .16, Z+.02), (.74, .13, Z-.22), (.64, .08, Z-.46)], [.06, .11, .11, .02]), ([(.50, .06, Z+.13), (.64, .02, Z+.02), (.68, -.02, Z-.20), (.63, -.04, Z-.36)], [.06, .10, .09, .015])): B = bez(P, 9); c = chain(q, B, np.interp(np.linspace(0, 1, 9), [0, .3, .65, 1], R), .012); d = c if d is None else sm(d, c, .012)
    return d
part('tails', 'hair', tails, (-.92, -.16, Z-.52), (.92, .32, Z+.30), .013, 2200, HC, HS, .05)
part('ties', 'main', lambda p: chain(ax(p), [(.525, .10, Z+.155), (.56, .10, Z+.155)], [.088, .088]), (-.68, -.02, Z+.04), (.68, .22, Z+.27), .013, 360, HC, HS)

# ── 몸통 (앞 = -y). 팔과 다리는 따로 돌려요
def fold(p, f, a, s): return a*(np.sin(p[..., 2]*f+4*p[..., 0]+s)*np.sin(p[..., 0]*f*.35+p[..., 1]*7+s*2)+.5*np.sin(p[..., 2]*f*.6-p[..., 1]*9+s))
TP, TR = [(0, .01, .86), (0, 0, 1.06), (0, 0, 1.25), (0, .01, 1.40)], [.292, .300, .266, .178]
def torso(p): q = p*v3(1, 1.10, 1); d = chain(q, TP, TR, .08); return sm(d, cone(ax(p), (.05, .01, 1.36), (SHX-.03, .01, 1.335), .115, .115), .06)
def shirt(p, a=.006): return np.maximum(torso(p)+fold(p, 16, a, 1.3)*np.clip((1.25-p[..., 2])/.2, 0, 1), .74-p[..., 2])
def ribs(p, z0, z1, g, n=34): a = np.arctan2(p[..., 0], p[..., 1]); return np.maximum(torso(p), np.abs(p[..., 2]-(z0+z1)/2)-(z1-z0)/2)-g+.0045*np.cos(a*n)
blo, bhi = (-.42, -.42, .70), (.42, .46, 1.68)
def hood(p):
    d = sm(shirt(p), torus(p, (0, .02, 1.485), .200, .088, .30, 1.02), .022); d = sm(d, ell(p, (0, .255, 1.40), (.225, .13, .185)), .035); return cut(d, ell(p, (0, .05, 1.66), (.165, .16, .15)), .03)
def pocket(p): w = box(p, (0, -.30, .955), (.20, .2, .105), .05); w = np.maximum(w, np.abs(p[..., 0])+(p[..., 2]-.955)*.55-.185); return np.maximum(np.maximum(w, torso(p)-.024), -torso(p)-.02)-.004
def hem(n, slot, z0=.725, z1=.80, g=.013): part(n, slot, lambda p: ribs(p, z0, z1, g), (-.40, -.40, .68), (.40, .40, .86), .009, 1000, smooth=2)
def ring(n, slot, z, R, r, tilt=.12): part(n, slot, lambda p: torus(p, (0, .02, z), R, r, tilt, 1.0), (-.34, -.34, z-.14), (.34, .38, z+.14), .012, 700)
part('top1', 'main', hood, blo, bhi, .0125, 3000); part('top1', 'main', pocket, (-.28, -.5, .80), (.28, -.1, 1.10), .010, 420); hem('top1', 'dark')
def strings(): return join([tube(bez([(s*.07, -.185, 1.43), (s*.10, -.375, 1.36), (s*.085, -.325, 1.17)], 12), [.0125]*12) for s in (-1, 1)]+[tube([(s*.085, -.325, 1.175), (s*.085, -.327, 1.12)], [.019, .017]) for s in (-1, 1)])
raw('top1', 'cream', strings)
part('top0', 'main', shirt, blo, bhi, .0125, 2200); hem('top0', 'dark'); ring('top0', 'cream', 1.47, .150, .062)
def onbody(x, z, lift, f=shirt):
    P = np.stack([np.asarray(x, float), np.full(np.shape(x), -1.0), np.asarray(z, float)], -1)
    for _ in range(80): P[..., 1] += f(P)*.7
    return P + grad(f, P)*lift
raw('top0', 'gold', lambda: join([tube(onbody(np.zeros(18), np.linspace(.80, 1.40, 18), .004), [.0115]*18), ellipsoid(onbody(np.zeros(1), np.full(1, 1.355), .018)[0], (.020, .012, .034), None, (10, 8))]))
raw('top0', 'dark', lambda: join([tube(onbody(s*np.linspace(.115, .175, 8), np.linspace(1.02, .90, 8), .003), [.012]*8) for s in (-1, 1)]))
part('top2', 'main', shirt, blo, bhi, .0125, 2200); ring('top2', 'cream', 1.455, .148, .036)
for z in (.86, .985, 1.11, 1.235): part('top2', 'cream', lambda p, z=z: np.maximum(np.maximum(shirt(p)-.005, -shirt(p)-.012), np.abs(p[..., 2]-z)-.026), (-.38, -.38, z-.05), (.38, .38, z+.05), .0095, 560, ao=0, smooth=2)
part('top3', 'cream', lambda p: shirt(p, .004), blo, bhi, .0125, 1800); ring('top3', 'cream', 1.455, .148, .048)
def bib(p): b = box(p, (0, -.3, 1.10), (.165, .25, .165), .05); w = np.abs(p[..., 2]-.86)-.10; return np.maximum(np.maximum(sm(b, w, .04), torso(p)-.022), -torso(p)-.02)-.003
part('top3', 'main', bib, (-.40, -.42, .70), (.40, .42, 1.32), .0115, 1700)
part('top3', 'dark', lambda p: np.maximum(np.maximum(box(p, (0, -.3, 1.10), (.085, .25, .062), .03), torso(p)-.034), -torso(p)-.01), (-.14, -.45, 1.0), (.14, -.12, 1.2), .010, 200)
def strap():
    L = []
    for s in (-1, 1):
        P = [onbody(np.array([s*.125]), np.array([z]), .012, torso)[0] for z in np.linspace(1.22, 1.36, 6)]; q = np.array([[s*.125, y, 1.6] for y in np.linspace(-.12, .12, 5)])
        for _ in range(60): q[:, 2] -= torso(q)*.7
        b = np.array([[s*x, 1, z] for x, z in zip(np.linspace(.12, .09, 7), np.linspace(1.35, .92, 7))])
        for _ in range(80): b[:, 1] -= torso(b)*.7
        P = np.concatenate([P, q+v3(0, 0, .012), b+v3(0, .012, 0)]); L.append(tube(P, [.028]*len(P), 8))
    return join(L)
raw('top3', 'main', strap); raw('top3', 'gold', lambda: join([ellipsoid(onbody(np.array([s*.125]), np.array([1.225]), .034, torso)[0], (.030, .014, .030), None, (14, 8)) for s in (-1, 1)]))
# 아래옷 허리: 다리와 이어지는 부분
part('hips', 'pants', lambda p: ell(p, (0, .01, .735), (.288, .258, .130))+fold(p, 20, .003, 2.2), (-.34, -.32, .58), (.34, .34, .88), .0135, 700)
def skirt(p): q = p-v3(0, .01, 0); a = np.arctan2(q[..., 0], q[..., 1]); r = np.hypot(q[..., 0], q[..., 1]*1.08); t = np.clip((.84-q[..., 2])/.36, 0, 1.1); R = .272+.150*t**.9+.020*t*np.cos(a*13); return np.maximum(np.abs(r-R+.03)-.03, np.abs(q[..., 2]-.665)-.175)*.8-.004
part('skirt', 'pants', skirt, (-.50, -.50, .46), (.50, .50, .88), .011, 3200, smooth=3)
# 팔 (어깨가 0, 아래로 늘어뜨린 모습 · 오른팔. 왼팔은 웹에서 뒤집어요)
AR = lambda P, R, k=.03: (lambda p: chain(p, P, R, k))
APT = bez([(0, 0, 0), (.012, .012, -.20), (0, -.030, -.405)], 9)
def sleeve(p): d = chain(p, APT, np.interp(np.linspace(0, 1, 9), [0, .45, .85, 1], [.128, .124, .120, .108]), .03); r = np.linalg.norm(p-APT[4], axis=-1); return np.maximum(d+.010*np.sin(p[..., 2]*62)*np.exp(-(r/.16)**2), -.425-p[..., 2])
def cuff(p, z=-.430, g=.092, h=.030): a = np.arctan2(p[..., 0], p[..., 1]+.03); return np.maximum(np.hypot(p[..., 0], p[..., 1]+.03)-g, np.abs(p[..., 2]-z)-h)-.014+.0045*np.cos(a*16)
part('arm', 'main', sleeve, (-.17, -.19, -.47), (.17, .17, .16), .0125, 900); part('arm', 'dark', cuff, (-.13, -.17, -.50), (.13, .11, -.36), .0085, 800, smooth=2)
part('armShort', 'main', lambda p: np.maximum(cut(cone(p, (0, 0, 0), (.02, 0, -.20), .128, .135), cone(p, (.02, 0, -.19), (.02, 0, -.30), .108, .11), .012), -.205-p[..., 2]), (-.17, -.17, -.24), (.19, .17, .16), .012, 700)
part('armShort', 'skin', AR([(0, 0, -.08), (.005, 0, -.24), (0, -.03, -.46)], [.085, .078, .066]), (-.12, -.13, -.53), (.12, .12, .02), .013, 420)
part('armShort', 'cream', lambda p: np.maximum(np.abs(np.hypot(p[..., 0]-.02, p[..., 1])-.127)-.010, np.abs(p[..., 2]+.190)-.012)-.005, (-.15, -.17, -.23), (.19, .17, -.15), .0085, 500, ao=0, smooth=2)
def hand(p):
    c = v3(0, -.03, -.545); d = cone(p, (0, -.03, -.43), c, .058, .070); d = sm(d, cone(p, c-v3(0, .026, 0), c+v3(0, .026, 0), .058, .058), .03)
    for u, L in ((-1.5, .098), (-.5, .118), (.5, .112), (1.5, .088)): b = c+v3(.004, u*.034, -.035); d = sm(d, cone(p, b, b+v3(-.018, u*.004, -L), .030, .0255), .013)
    return sm(d, cone(p, c+v3(-.01, -.045, .02), c+v3(-.03, -.098, -.055), .033, .027), .025)
part('hand', 'skin', hand, (-.12, -.21, -.76), (.12, .10, -.42), .0085, 900, org=(0, 0, 0))
# 다리 (엉덩이 관절이 0 · 오른다리)
O = (HIPX, 0, HIPZ); LX = HIPX+.016
def shorts(p): d = cone(p, (HIPX, 0, .70), (LX, -.005, .47), .146, .156)+fold(p, 20, .004, 2.2); return cut(np.maximum(d, .45-p[..., 2]), cone(p, (LX, -.005, .40), (LX, -.005, .49), .128, .128), .012)
part('legShort', 'pants', shorts, (LX-.22, -.2, .42), (LX+.22, .2, .87), .012, 900, O)
part('legLong', 'pants', lambda p: np.maximum(chain(p, [(HIPX, 0, .70), (LX, -.005, .46), (LX, .005, .22)], [.146, .134, .122], .04)+fold(p, 24, .005, 2.2), .20-p[..., 2]), (LX-.22, -.2, .16), (LX+.22, .2, .87), .012, 1100, O)
part('legLong', 'pantsD', lambda p: np.maximum(np.abs(np.hypot(p[..., 0]-LX, p[..., 1]-.005)-.122)-.008, np.abs(p[..., 2]-.225)-.026)-.006, (LX-.16, -.16, .17), (LX+.16, .17, .28), .010, 700, O, smooth=2)
part('legBare', 'skin', AR([(LX, 0, .66), (LX, -.005, .40), (LX, .01, .22)], [.108, .094, .082]), (LX-.15, -.15, .18), (LX+.15, .15, .76), .013, 480, O)
part('foot', 'cream', lambda p: np.maximum(np.hypot(p[..., 0]-LX, p[..., 1]-.01)-.088, np.abs(p[..., 2]-.245)-.055)-.011+.004*np.cos(np.arctan2(p[..., 0]-LX, p[..., 1])*18), (LX-.13, -.13, .16), (LX+.13, .15, .33), .0085, 800, O, smooth=2)
CA, SA = math.cos(.22), math.sin(.22)
def loc(p): q = p-v3(LX, 0, 0); return np.stack([q[..., 0]*CA+q[..., 1]*SA, -q[..., 0]*SA+q[..., 1]*CA, q[..., 2]], -1)
def up(q): return cut(np.maximum(sm(ell(q, (0, -.115, .10), (.122, .165, .105)), ell(q, (0, .045, .135), (.112, .135, .125)), .06), .045-q[..., 2]), cone(q, (0, .02, .20), (0, .02, .34), .080, .10), .02)
def soleF(q): f = q*v3(1, 1, 0); return np.maximum(sm(ell(f, (0, -.115, 0), (.137, .180, 1)), ell(f, (0, .045, 0), (.125, .148, 1)), .06), np.abs(q[..., 2]-.037)-.024)-.012
slo, shi = (LX-.27, -.36, 0), (LX+.27, .27, .32)
part('foot', 'main', lambda p: up(loc(p)), slo, shi, .0115, 900, O); part('foot', 'cream', lambda p: soleF(loc(p)), slo, (shi[0], shi[1], .10), .0095, 700, O)
part('foot', 'cream', lambda p: np.maximum(np.maximum(up(loc(p))-.012, -up(loc(p))-.01), ell(loc(p), (0, -.27, .045), (.12, .085, .075))), slo, (shi[0], shi[1], .2), .0095, 420, O)
def laces():
    L = []
    for j in range(3):
        u = np.linspace(-1, 1, 9); q = np.stack([u*.062, np.full(9, -.135+j*.045), np.full(9, .30)], -1)
        for _ in range(80): q[:, 2] -= np.maximum(.0004, up(q)*.7)
        q[:, 2] += .008; L.append(tube(np.stack([LX+q[:, 0]*CA-q[:, 1]*SA, q[:, 0]*SA+q[:, 1]*CA, q[:, 2]], -1), [.0115]*9, 6))
    return join(L)
raw('foot', 'cream', laces, O)

# ── 🧥 꾸미기 아이템 (kiditems.js 로 따로 묶어요: python build_kid.py <폴더> --items, --pack-items)
# 옷: 색은 고른 색(main·dark) + 크림 배색. 한 벌마다 두꺼움·결·장식이 달라요
OLD = set(PARTS)
def tin(p, g=0.): return torso(p)-g
def zipline(n, f, z0=.79, z1=1.42, slot='gold'):
    raw(n, slot, lambda: join([tube(onbody(np.zeros(20), np.linspace(z0, z1, 20), .004, f), [.0115]*20), ellipsoid(onbody(np.zeros(1), np.full(1, z1-.05), .018, f)[0], (.020, .012, .036), None, (10, 8))]))
# top4 숏패딩: 누빔 줄과 목까지 올라오는 깃
def puffer(p):
    s = np.abs(np.sin(math.pi*(p[..., 2]-.765)/.128)); d = torso(p)-(.020+.040*np.sqrt(s+.002)); d = np.maximum(d, .765-p[..., 2]); c = torus(p, (0, .02, 1.485), .172, .080, .12, 1.03); d = sm(d, c, .012)
    return cut(d, cone(p, (0, .02, 1.46), (0, .02, 1.75), .108, .150), .02)
part('top4', 'main', puffer, (-.48, -.48, .70), (.48, .50, 1.68), .0125, 5200, smooth=2); zipline('top4', puffer, .80, 1.44); part('top4', 'cream', lambda p: torus(p, (0, .02, 1.505), .128, .034, .12, 1.0), (-.24, -.24, 1.40), (.24, .28, 1.62), .010, 500)
def qsleeve(p):
    u = np.clip(-p[..., 2]/.405, 0, 1); d = chain(p, APT, np.interp(np.linspace(0, 1, 9), [0, .45, .85, 1], [.128, .128, .122, .108]), .03); return np.maximum(d-.026*np.sqrt(np.abs(np.sin(math.pi*(u*3.4+.12)))+.002)+.008, -.432-p[..., 2])
part('arm4', 'main', qsleeve, (-.21, -.23, -.48), (.21, .21, .19), .0120, 1700, smooth=2); part('arm4', 'dark', lambda p: cuff(p, -.440, .078, .020), (-.13, -.17, -.50), (.13, .11, -.36), .0085, 600, smooth=2)
# top5 야구 점퍼: 크림 소매 · 줄무늬 시보리 · 가슴 별
part('top5', 'main', lambda p: shirt(p)-.010, blo, bhi, .0125, 2600); part('top5', 'dark', lambda p: np.maximum(torso(p)-.028, np.abs(p[..., 2]-.768)-.050), blo, bhi, .0095, 1600, smooth=2)
part('top5', 'cream', lambda p: np.maximum(np.maximum(torso(p)-.034, -torso(p)-.004), np.abs(p[..., 2]-.768)-.014), (-.42, -.42, .72), (.42, .42, .82), .0085, 900, ao=0, smooth=1)
part('top5', 'dark', lambda p: torus(p, (0, .02, 1.465), .150, .050, .12, 1.0), (-.28, -.28, 1.36), (.28, .32, 1.58), .010, 600)
sf5 = lambda p: shirt(p)-.010
raw('top5', 'dark', lambda: tube(onbody(np.zeros(18), np.linspace(.82, 1.40, 18), .001, sf5), [.0075]*18))
raw('top5', 'cream', lambda: join([ellipsoid(onbody(np.zeros(1), np.full(1, z), .010, sf5)[0], (.022, .012, .022), None, (12, 8)) for z in (.88, 1.01, 1.14, 1.27)]))
def badge(f, x, z, R, lift, k=5, inner=.47):   # 별 모양 와펜
    U = np.linspace(0, 2*math.pi, 61); r = np.array([R*(inner+(1-inner)*abs(((u/(2*math.pi)*k) % 1)*2-1)**1.15) for u in U]); px, pz = x+r*np.sin(U), z+r*np.cos(U); c = onbody(np.full(1, x), np.full(1, z), lift*1.35, f); P = np.concatenate([c, onbody(px, pz, lift, f), onbody(px, pz, -.006, f)]); n = len(U)
    N = grad(f, P); T = [(0, 1+i, 2+i) for i in range(n-1)]+[t for i in range(n-1) for t in ((1+i, 1+n+i, 2+i), (2+i, 1+n+i, 2+n+i))]; return orient(P, N, np.array(T))
raw('top5', 'cream', lambda: badge(sf5, .125, 1.185, .066, .014))
# top6 니트 조끼 + 셔츠 깃
part('top6', 'cream', lambda p: shirt(p, .003), blo, bhi, .0125, 1800)
def vest(p):
    a = np.arctan2(p[..., 0], -p[..., 1]); d = shirt(p, 0)-.022-.008*np.abs(np.cos(a*15)); d = cut(d, cone(ax(p), (SHX+.055, 0, 1.52), (SHX+.055, 0, 1.16), .10, .085), .015); v = np.abs(p[..., 0])*1.35+1.17-p[..., 2]   # 목은 V자
    return np.maximum(d, np.where(p[..., 1] < .06, -v*.55, p[..., 2]-1.50))
part('top6', 'main', vest, blo, bhi, .0105, 5200, smooth=2); hem('top6', 'dark', .725, .800, .030)
raw('top6', 'dark', lambda: join([tube(onbody(s*np.linspace(.0, .155, 12), 1.175+1.35*np.linspace(.0, .155, 12), .028, lambda p: shirt(p, 0)), [.017]*12) for s in (-1, 1)]))
def collar(s):
    U, W = np.meshgrid(np.linspace(0, 1, 11), np.linspace(0, 1, 6), indexing='ij'); x = s*(.012+U*.135+W*.030); z = 1.415+U*.075-W*(.115-.060*U); P = onbody(x.ravel(), z.ravel(), .036, lambda p: shirt(p, 0)); R = 6; T = [t for i in range(10) for j in range(5) for t in ((i*R+j, (i+1)*R+j, (i+1)*R+j+1), (i*R+j, (i+1)*R+j+1, i*R+j+1))]; return orient(P, grad(lambda p: shirt(p, 0), P), np.array(T))
raw('top6', 'white', lambda: join([collar(-1), collar(1)])); part('top6', 'white', lambda p: torus(p, (0, .02, 1.470), .135, .036, .12, 1.0), (-.25, -.25, 1.38), (.25, .28, 1.56), .010, 500)
# top7 떡볶이 코트: 나무 단추와 끈, 뒤 모자
def coat(p):
    fl = .045*np.clip((1.02-p[..., 2])/.42, 0, 1); q = p*v3(1, 1.10, 1); d = chain(q, [(0, .01, .56)]+TP, [.325]+TR, .08); d = sm(d, cone(ax(p), (.05, .01, 1.36), (SHX-.03, .01, 1.335), .118, .118), .06)-.016-fl*.3; return np.maximum(d, .585-p[..., 2])
def coatH(p): d = sm(coat(p), torus(p, (0, .03, 1.475), .188, .074, .30, 1.02), .015); d = sm(d, ell(p, (0, .265, 1.38), (.215, .115, .19)), .03); return cut(d, ell(p, (0, .04, 1.68), (.150, .148, .17)), .025)
part('top7', 'main', coatH, (-.46, -.46, .54), (.46, .50, 1.68), .0125, 3600)
raw('top7', 'dark', lambda: join([tube(onbody(np.full(20, .012), np.linspace(.60, 1.36, 20), .002, coat), [.008]*20)]+[tube(onbody(np.array([-.24, -.24, -.10, -.10, -.24])*s, np.array([.86, .74, .74, .86, .86]), .004, coat), [.009]*5) for s in (-1, 1)]))
raw('top7', 'cream', lambda: join([tube(onbody(s*np.linspace(.03, .105, 6), np.full(6, z), .012, coat), [.011]*6) for z in (.94, 1.09, 1.24) for s in (-1, 1)]))
raw('top7', 'wood', lambda: join([tube(onbody(np.linspace(-.040, .040, 7), np.full(7, z), .024, coat), [.012, .019, .021, .021, .021, .019, .012]) for z in (.94, 1.09, 1.24)]))
# top8 뽀글이 집업: 양털 결, 가슴 주머니
def fuzz(p, f=58, a=.010): return a*np.sin(p[..., 0]*f+1.7*np.sin(p[..., 2]*21))*np.sin(p[..., 1]*f*.9+1.3*np.sin(p[..., 0]*19))*np.sin(p[..., 2]*f*1.05+1.5*np.sin(p[..., 1]*23))+a*.6*np.sin(p[..., 0]*f*.55+2)*np.sin(p[..., 2]*f*.6)
def fleece(p): d = np.maximum(torso(p)-.026, .785-p[..., 2]); d = sm(d, torus(p, (0, .02, 1.475), .162, .072, .12, 1.03), .012); return cut(d, cone(p, (0, .02, 1.45), (0, .02, 1.75), .100, .150), .02)+fuzz(p)
part('top8', 'cream', fleece, blo, (.42, .46, 1.68), .0100, 5600, ao=.05, smooth=1); fl0 = lambda p: torso(p)-.030
zipline('top8', fl0, .77, 1.40, 'main'); part('top8', 'main', lambda p: np.maximum(np.maximum(box(p, (.135, -.3, 1.165), (.075, .25, .070), .022), torso(p)-.046), -torso(p)-.01), (.03, -.46, 1.06), (.25, -.10, 1.27), .009, 600); part('top8', 'main', lambda p: np.maximum(torso(p)-.036, np.abs(p[..., 2]-.765)-.040), blo, bhi, .0095, 1600, smooth=2)
part('top8', 'dark', lambda p: np.maximum(np.maximum(box(p, (.135, -.3, 1.218), (.080, .25, .013), .010), torso(p)-.052), -torso(p)-.01), (.03, -.46, 1.17), (.25, -.10, 1.27), .008, 300)
part('arm8', 'cream', lambda p: np.maximum(sleeve(p)-.004+fuzz(p), -.425-p[..., 2]), (-.17, -.19, -.47), (.17, .17, .17), .0100, 1900, ao=.05, smooth=1); part('arm8', 'main', cuff, (-.13, -.17, -.50), (.13, .11, -.36), .0085, 700, smooth=2)
# top9 곰돌이 맨투맨: 가슴에 볼록한 곰 얼굴
part('top9', 'main', lambda p: shirt(p)-.008, blo, bhi, .0125, 2400); part('top9', 'dark', lambda p: np.maximum(torso(p)-.022, np.abs(p[..., 2]-.765)-.042), blo, bhi, .0095, 1600, smooth=2); ring('top9', 'dark', 1.462, .150, .044); sf9 = lambda p: shirt(p, 0)-.008
def pad(f, x, z, w, h, up, dome, n=(30, 5)):
    A, R = np.meshgrid(np.linspace(0, 2*math.pi, n[0]+1), np.linspace(0, 1, n[1]+1), indexing='ij'); P0 = onbody((x+w*R*np.cos(A)).ravel(), (z+h*R*np.sin(A)).ravel(), 0, f); N = grad(f, P0); P = P0+N*(up+dome*np.sqrt(np.clip(1-R.ravel()**2, 0, 1)))[:, None]; m = n[1]+1
    return orient(P, N, np.array([t for i in range(n[0]) for j in range(n[1]) for t in ((i*m+j, (i+1)*m+j, (i+1)*m+j+1), (i*m+j, (i+1)*m+j+1, i*m+j+1))]))
raw('top9', 'cream', lambda: join([pad(sf9, 0, 1.075, .128, .108, .002, .030)]+[pad(sf9, s*.092, 1.165, .044, .044, .002, .018) for s in (-1, 1)]))
raw('top9', 'wood', lambda: join([pad(sf9, s*.092, 1.165, .024, .024, .014, .010, (18, 3)) for s in (-1, 1)]))
raw('top9', 'ink', lambda: join([pad(sf9, s*.050, 1.095, .0125, .0145, .028, .006, (14, 3)) for s in (-1, 1)]+[pad(sf9, 0, 1.062, .019, .013, .031, .007, (14, 3))]))
raw('top9', 'pink', lambda: join([pad(sf9, s*.080, 1.055, .019, .012, .023, .003, (14, 3)) for s in (-1, 1)]))
# 머리 모양 네 가지
PART = [strand(a, b, 6, e, w, 1.0, 1.12, tip=.050) for a, b, e, w in ((4, 58, 74, .082), (8, 44, 62, .086), (12, 30, 49, .080), (-2, -58, 74, .082), (-6, -44, 62, .086), (-10, -30, 49, .080))]
part('hair7', 'hair', hair(PART+SIDE+backs(114)+CROWN), lo, hi, .013, 4200, HC, HS, .05, smooth=7)
def odango(p):
    d = hair(BANGS+SIDE+backs(112)+CROWN)(p); q = ax(p); c = np.array((.390, .05, Z+.600)); r = np.linalg.norm(q-c, axis=-1)-.185; w = q-c; r = r+.012*np.sin(np.arctan2(w[..., 2], w[..., 0])*3+np.linalg.norm(w, axis=-1)*26); return sm(d, r, .02)
part('hair8', 'main', lambda p: torus((ax(p)-v3(.300, .045, Z+.468))@np.array([[.80, 0, .60], [0, 1, 0], [-.60, 0, .80]]), (0, 0, 0), .115, .030), (-.46, -.14, Z+.30), (.46, .24, Z+.64), .010, 600, HC, HS)
part('hair8', 'hair', odango, (-.72, -.70, Z-.46), (.72, .72, Z+.88), .013, 4600, HC, HS, .05, smooth=4)
WAVE = []
for i, x in enumerate((-.45, -.32, -.19, -.06, .06, .19, .32, .45)):
    y = .34-1.05*x*x; pts = [v3(x*(.96+.18*t)+.030*math.sin(t*8+i*1.9), y*(1-.18*t)+.05+.022*math.cos(t*8+i), Z+.10-t*.88) for t in np.linspace(0, 1, 9)]; WAVE.append((pts, list(np.interp(np.linspace(0, 1, 9), [0, .7, 1], [.115, .110, .045]))))
for s in (-1, 1): WAVE.append(([shell(1.2, s*1.42, 1.03)]+[v3(s*(.50+.03*math.sin(t*8)), -.02-.10*t+.02*math.cos(t*8), Z-.12-t*.60) for t in np.linspace(0, 1, 7)], [.085]+list(np.interp(np.linspace(0, 1, 7), [0, .7, 1], [.095, .092, .035]))))
part('hair9', 'hair', hair(PART+WAVE+CROWN+backs(104), 1), (-.74, -.70, Z-.90), (.74, .74, Z+.70), .0135, 4600, HC, HS, .05, smooth=5)
part('hair10', 'hair', hair(BANGS+SIDE+backs(116)+CROWN), lo, hi, .013, 3400, HC, HS, .05, smooth=7)
def braids(p):
    q = ax(p); d = None
    for i in range(6):
        t = i/5; c = v3(.50+.020*math.sin(i*math.pi), -.05-.13*t, Z-.20-.108*i); r = .092-.020*t
        for k in (-1, 1): b = ell(q, c+v3(k*.034, 0, k*.012), (r*.86, r*.92, r)); d = b if d is None else np.minimum(d, b)
    return sm(d, cone(q, (.45, -.10, Z-.875), (.44, -.18, Z-1.00), .060, .018), .012)
part('hair10', 'hair', braids, (-.70, -.36, Z-1.05), (.70, .14, Z-.08), .0120, 3600, HC, HS, .06, smooth=2)
part('hair10', 'main', lambda p: torus(ax(p), (.455, -.175, Z-.845), .055, .026, 0, 1), (-.56, -.29, Z-.90), (.56, -.06, Z-.79), .0095, 500, HC, HS)
# 소품: 머리 가운데(HC)에 맞춘 모자·귀마개·머리띠
def knit(p, n=44): return np.arctan2(p[..., 0], p[..., 1])*n
def dome(p, g, up=0): return ell(p, (0, .02, Z+.06+up), (.515+g, .505+g, .500+g))
def bucketR(z): return np.interp(z, [.04, .25, .29, .46, .60], [.735, .560, .548, .500, .400])
def bucket(p):   # 버킷햇: 위로 갈수록 좁은 몸통 + 부드럽게 퍼지는 챙(회전체)
    q = p-v3(0, .02, Z); a = np.arctan2(q[..., 0], -q[..., 1]); r = np.hypot(q[..., 0], q[..., 1]*1.02)-.010*np.sin(a*3+1)*np.clip((.27-q[..., 2])/.25, 0, 1); z = q[..., 2]; R = bucketR(z)
    side = np.maximum(np.abs(r-R)*.88-.022, np.abs(z-.275)-.235); lid = np.maximum(np.abs(ell(q, (0, 0, .20), (.560, .550, .390)))-.024, .44-z); return sm(side, lid, .05)
part('bucket', 'main', bucket, (-.82, -.82, Z-.04), (.82, .86, Z+.70), .0130, 4200, HC, HS, .05, smooth=4)
part('bucket', 'dark', lambda p: np.maximum(np.abs(np.hypot(p[..., 0], (p[..., 1]-.02)*1.02)-bucketR(p[..., 2]-Z))-.030, np.abs(p[..., 2]-Z-.320)-.034), (-.64, -.64, Z+.24), (.64, .68, Z+.40), .0110, 1600, HC, HS, 0, smooth=2)
def beanie(p): d = dome(p, .035, .035)-.011*np.abs(np.cos(knit(p, 17))); return np.maximum(d, Z+.235-p[..., 2])
def band(p): r = ell(p, (0, .02, Z+.10), (.560, .550, .56)); return np.maximum(np.abs(r+.012)-.052, np.abs(p[..., 2]-(Z+.255)-.05*p[..., 1])-.088)-.010-.011*np.abs(np.cos(knit(p, 26)))
part('beanie', 'main', beanie, (-.66, -.66, Z+.14), (.66, .70, Z+.70), .0120, 3200, HC, HS, .05, smooth=2); part('beanie', 'main', band, (-.70, -.70, Z+.08), (.70, .74, Z+.46), .0110, 3400, HC, HS, .05, smooth=1)
part('beanie', 'cream', lambda p: np.linalg.norm(p-v3(0, .02, Z+.69), axis=-1)-.150+fuzz(p, 44, .022), (-.21, -.19, Z+.48), (.21, .23, Z+.90), .0110, 1500, HC, HS, .06, smooth=1)
def muff(p): q = ax(p); return ell(q, (.590, .02, Z-.03), (.135, .200, .210))+fuzz(p, 40, .022)
part('muffs', 'cream', muff, (-.78, -.24, Z-.29), (.78, .28, Z+.23), .0115, 3600, HC, HS, .06, smooth=1); part('muffs', 'main', lambda p: np.maximum(np.abs(np.hypot(p[..., 0]*1.0, (p[..., 2]-Z-.02)*.93)-.605)-.017, np.abs(p[..., 1]-.02)-.040)-.012+np.maximum(0, Z+.04-p[..., 2]), (-.70, -.08, Z+.02), (.70, .12, Z+.74), .0105, 1500, HC, HS, .03, smooth=2)
def ears(p): q = ax(p); c = v3(.375, .00, Z+.580); d = ell(q, c, (.180, .085, .180)); return cut(d, ell(q, c+v3(.0, -.095, .0), (.112, .060, .112)), .02)+fuzz(p, 60, .006)
part('bearears', 'wood', ears, (-.60, -.13, Z+.36), (.60, .13, Z+.80), .0100, 3000, HC, HS, .05, smooth=1); part('bearears', 'pink', lambda p: ell(ax(p), (.375, -.036, Z+.580), (.108, .038, .108)), (-.50, -.09, Z+.44), (.50, .02, Z+.72), .0090, 700, HC, HS, 0)
part('bearears', 'wood', lambda p: np.maximum(np.abs(np.hypot(p[..., 0], (p[..., 2]-Z-.03)*.97)-.565)-.018, np.abs(p[..., 1]-.0)-.034)-.012+np.maximum(0, Z+.0-p[..., 2]), (-.66, -.08, Z-.02), (.66, .08, Z+.70), .0105, 1300, HC, HS, .03, smooth=2)
def beret(p): q = p-v3(.055, .03, Z+.415); s = q[..., 2]-.16*q[..., 0]; d = ell(np.stack([q[..., 0], q[..., 1], s], -1), (0, 0, 0), (.600, .585, .205)); return cut(sm(d, cone(p, (.075, .03, Z+.60), (.09, .03, Z+.70), .020, .017), .02), ell(p, (0, .02, Z+.06), (.505, .495, .47)), .015)
part('beret', 'main', beret, (-.68, -.68, Z+.10), (.80, .72, Z+.78), .0125, 3000, HC, HS, .05, smooth=4); part('beret', 'dark', lambda p: np.maximum(np.abs(dome(p, .012, .0))-.022, np.abs(p[..., 2]-(Z+.300)-.13*p[..., 0]-.05*p[..., 1])-.036), (-.62, -.62, Z+.15), (.62, .66, Z+.46), .0105, 1800, HC, HS, 0, smooth=1)
# 볼캡: 앞이 도톰한 여섯 쪽 모자 + 살짝 굽은 챙 + 앞 와펜
def capd(p): return ell(p, (0, .03, Z+.10), (.540, .535, .500))
def ballcap(p):
    a = np.arctan2(p[..., 0], -(p[..., 1]-.03)); d = np.maximum(np.abs(capd(p))-.022, Z+.225-.03*p[..., 1]-p[..., 2])+.006*np.exp(-(np.sin(a*3)/.05)**2); return sm(d, ell(p, (0, .03, Z+.612), (.034, .034, .022)), .008)
def bill(p): z = Z+.265-.42*p[..., 0]**2-.22*(p[..., 1]+.45); d = np.hypot(p[..., 0]/.365, (p[..., 1]+.46)/.375)-1; return np.maximum(np.maximum(d*.33, np.abs(p[..., 2]-z)*.9-.010), -capd(p)-.01)-.010
part('ballcap', 'main', ballcap, (-.62, -.62, Z+.16), (.62, .64, Z+.68), .0120, 3000, HC, HS, .05, smooth=2); part('ballcap', 'dark', bill, (-.42, -.90, Z+.06), (.42, -.36, Z+.40), .0100, 1300, HC, HS, .04, smooth=2)
raw('ballcap', 'cream', lambda: (lambda c, a: tube([(c[0]+.062*math.cos(t), -.03-math.sqrt(max(0, 1-((.062*math.cos(t))/.565)**2-((.355+.062*math.sin(t))/.525)**2))*.556+.055, c[1]+.062*math.sin(t)) for t in a], [.017]*len(a)))((0, Z+.455), np.linspace(0, 2*math.pi, 25)), HC, HS)
# 큰 리본: 뒷머리 위에 폭신한 고리 두 개와 꼬리
def bow(p):
    q = ax(p)-v3(0, .10, Z+.585); c, s_ = math.cos(.32), math.sin(.32); w = np.stack([q[..., 0]*c+q[..., 2]*s_, q[..., 1], -q[..., 0]*s_+q[..., 2]*c], -1)
    d = cut(ell(w, (.205, 0, 0), (.205, .085, .150)), ell(w, (.235, -.085, 0), (.105, .055, .070)), .03)+.006*np.sin(np.arctan2(w[..., 2], w[..., 0]+.02)*9); d = sm(d, ell(q, (0, -.02, 0), (.066, .085, .072)), .012)
    return sm(d, chain(q, [(.03, .05, -.03), (.13, .17, -.18), (.17, .27, -.42)], [.040, .060, .066]), .015)
part('bow', 'main', bow, (-.52, -.10, Z+.05), (.52, .48, Z+.90), .0110, 3200, HC, HS, .06, smooth=2)
ITEMS = [n for n in PARTS if n not in OLD]

# ── 빚기: 덩어리 → 세모 그물 → 매끈하게 → Blender 로 가볍게 → 원래 덩어리에서 결(법선)과 그늘
def bake(p):
    if p[0] == 'raw': _, slot, fn, org, k = p; V, N, T = fn(); return slot, (V-v3(*org))/k, N, np.ones((len(V), 3)), T
    import bpy
    from skimage.measure import marching_cubes
    _, slot, f, lo, hi, h, tris, org, k, ao, tint, smooth = p
    G = np.stack(np.meshgrid(*[np.arange(a, b+h, h) for a, b in zip(lo, hi)], indexing='ij'), -1); V, T, _, _ = marching_cubes(np.pad(f(G), 1, constant_values=1), 0, spacing=(h,)*3); V = V+v3(*lo)-h
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], T.tolist()); me.update(); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = smooth; s.factor = .5
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, tris/len(T)); d.use_collapse_triangulate = True
    m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); m.calc_loop_triangles(); V = np.array([v.co[:] for v in m.vertices]); T = np.array([t.vertices[:] for t in m.loop_triangles]); N0 = np.array([v.normal[:] for v in m.vertices])
    N = grad(f, V, h*.55)
    if (N*N0).sum(1).mean() < 0: N0, T = -N0, T[:, ::-1]
    bad = ((N*N0).sum(1) < .5); N[bad] = N0[bad]; N = np.nan_to_num(N*.7+N0*.3)+1e-6; N /= np.linalg.norm(N, axis=1, keepdims=True); C = np.ones((len(V), 3))
    if ao: q = sum(np.clip(f(V+N*ao*s)/(ao*s), 0, 1) for s in (.35, .7, 1))/3; C *= (.62+.38*q)[:, None]
    if tint: C *= tint(V)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    if ((np.cross(b-a, c-a)*N[T[:, 0]]).sum(1) > 0).mean() < .5: T = T[:, ::-1]
    return slot, (V-v3(*org))/k, N, C, T
# 파일을 작게: 이웃한 점끼리 번호를 붙여 놓고 앞 점과의 차이만 적어요(전송할 때 훨씬 잘 줄어요)
def bytes16(a): a = np.asarray(a).astype('<i2').view('u1').reshape(-1, 2); return a[:, 0].tobytes()+a[:, 1].tobytes()
def tidy(V, T, N, C):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import reverse_cuthill_mckee
    n = len(V); e = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); o = reverse_cuthill_mckee(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr()); r = np.empty(n, int); r[o] = np.arange(n); T = r[T]
    k = T.argmin(1); T = np.stack([T[np.arange(len(T)), (k+i) % 3] for i in range(3)], 1); T = T[np.lexsort((T[:, 0], T.max(1)))]; u, f = np.unique(T.ravel(), return_index=True); o2 = u[np.argsort(f)]; r = np.empty(n, int); r[o2] = np.arange(len(o2)); return V[o][o2], r[T], N[o][o2], C[o][o2]
if '--pack' in ARG or '--pack-items' in ARG:
    blob, idx, off = [], {}, 0; IT = '--pack-items' in ARG
    for n in (ITEMS if IT else [q for q in PARTS if q in OLD]):
        z = np.load(f'{OUT}/{n}.npz'); g = {}
        for i in range(int(z['n'])): g.setdefault(str(z[f's{i}']), []).append([z[f'{k}{i}'] for k in 'VNCT'])
        idx[n] = []
        for slot, L in g.items():
            V, N, C = (np.concatenate([q[j] for q in L]) for j in range(3)); k = np.cumsum([0]+[len(q[0]) for q in L]); T = np.concatenate([q[3]+k[i] for i, q in enumerate(L)])
            flip = lambda A: np.stack([A[:, 0], A[:, 2], -A[:, 1]], -1)     # Blender 축 → 웹 축 (앞 = +z, 위 = y)
            V, N = flip(V), flip(N); assert len(V) < 65536 and np.abs(V).max() < 2, n
            V, T, N, C = tidy(V, T, N, C); gray = int(np.ptp(C, 1).max() < .004); q = np.round(V*8000).astype(int); hw = np.maximum.accumulate(np.concatenate([[-1], T.ravel()]))[:-1]+1
            blob += [bytes16(np.diff(q, axis=0, prepend=0).T.ravel()), bytes16(hw-T.ravel()), np.diff(np.round(N*127).astype(int), axis=0, prepend=0).T.astype('i1').tobytes(), np.diff(np.round(np.clip(C[:, :1] if gray else C, 0, 1)*255).astype(int), axis=0, prepend=0).T.astype('i1').tobytes()]
            idx[n].append([slot, len(V), len(T)*3, 1 if gray else 3])
    data = b''.join(blob); js = '// Blender 에서 빚은 아이 부품이에요. 손으로 고치지 말고 blender/build_kid.py 로 다시 만들어요.\nexport const INDEX = '+json.dumps(idx, separators=(',', ':'))+';\nexport const DATA = \''+base64.b64encode(data).decode()+'\';\n'
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../kiditems.js' if IT else '../kidparts.js'); open(out, 'w').write(js); print('묶음', len(js)//1024, 'KB', '세모', sum(q[2] for v in idx.values() for q in v)//3)
else:
    for n in (ITEMS if '--items' in ARG else ARG or PARTS):
        R = [bake(p) for p in PARTS[n]]; np.savez(f'{OUT}/{n}.npz', n=len(R), **{f'{k}{i}': r[j] for i, r in enumerate(R) for k, j in (('s', 0), ('V', 1), ('N', 2), ('C', 3), ('T', 4))}); print(n, [(r[0], len(r[4])) for r in R], flush=True)
