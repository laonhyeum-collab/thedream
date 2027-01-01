# 중학생 캐릭터를 빚어요: 기존 아이(build_kid.py)의 도구와 얼굴 그리는 법을 그대로 쓰고 비율·머리·옷만 새로
#   python teen_parts.py <폴더> 부품…   /   python teen_parts.py <폴더> --pack
import sys, os, json, math, base64, numpy as np
K = os.environ.get('KID', '/home/user/thedream/hub/3d/blender'); sys.path.insert(0, K)
src = open(K + '/build_kid.py').read().replace('os.path.abspath(__file__)', repr(K + '/x.py'))
a = src.index('def head0(p):'); b = src.index('def head(p):')
src = src[:a] + '''def head0(p):
    q = ax(p); d = ell(p, (0, .02, Z+.06), (.440, .455, .450)); d = sm(d, ell(q, (.125, -.135, Z-.17), (.215, .255, .215)), .17); d = sm(d, ell(p, (0, -.185, Z-.345), (.125, .165, .105)), .15)
    return sm(d, ell(p, (0, -.03, Z-.12), (.355, .385, .30)), .13)
''' + src[b:]
src = src.replace("ell(p, (0, -.458, Z-.135), (.036, .034, .028))", "ell(p, (0, -.452, Z-.150), (.034, .040, .034))").replace('ell(q, (.488, .03, Z-.06), (.065, .085, .115))', 'ell(q, (.440, .04, Z-.07), (.055, .080, .105))').replace('ell(q, (.535, -.005, Z-.05), (.035, .045, .07))', 'ell(q, (.482, .005, Z-.06), (.030, .042, .062))')
src = src.replace('*(y < -.1)*.80', '*(y < -.1)*.42').replace('EX, EZ = .178, Z-.065', 'EX, EZ = .165, Z-.055')
src = src.replace('disc(x, z, .0640, .0820, .0015, .0070)', 'disc(x, z, .0520, .0690, .0015, .0070)').replace('disc(x, z-.032, .0400, .0340, .0088, .0008)', 'disc(x, z-.026, .0330, .0290, .0088, .0008)').replace('disc(x+.019, z+.034, .0205, .0230', 'disc(x+.015, z+.028, .0160, .0185').replace('disc(x-.020, z-.034, .0085, .0090', 'disc(x-.016, z-.028, .0065, .0070')
src = src.replace('s*(EX+.046+.028*(t+1)*.5), EZ+.050+.020*(t+1)*.5', 's*(EX+.036+.026*(t+1)*.5), EZ+.044+.014*(t+1)*.5').replace('0.0115*(1-.72*', '0.0125*(1-.66*').replace('EZ+.160+up', 'EZ+.150+up').replace('s*u*.064', 's*u*.070')
src = src.replace('Z-.212', 'Z-.240').replace('Z-.243+c*t*t', 'Z-.268+c*t*t').replace("smile(.070, .038, .0088)", "smile(.064, .026, .0080)")
exec(compile(src[:src.index("if '--pack' in ARG:")], 'kid', 'exec'))
KEEP = ['head', 'eyes', 'eyesHappy', 'eyesShut', 'brows', 'mouthTalk', 'mouthCheer', 'mouthSmile']
PARTS2 = {k: PARTS[k] for k in KEEP}; PARTS.clear(); PARTS.update(PARTS2)

# ── 머리카락: 얼굴이 갸름해져서 머리통도 조금 좁게
def shell(th, ph, k=1.0): return v3(math.sin(ph)*math.sin(th)*.462*k, -math.cos(ph)*math.sin(th)*.478*k+.02, math.cos(th)*.49*k+Z+.06)
def hair2(T, back=None, cap=.30, k=.016):
    def f(p):
        q = p-v3(0, .02, Z+.05); base = ell(p, (0, .035, Z+.085), (.466, .484, .475)); ph = np.arctan2(q[..., 0], -q[..., 1]); line = np.where(np.abs(ph) < 1.0, cap, cap-.50*np.clip((np.abs(ph)-1.0)/.5, 0, 1)); d = np.maximum(base, (line-q[..., 2])*.7)
        if back is not None: d = sm(d, back(p), .05)
        for P, R in T: d = sm(d, chain(p, P, R, .02), k)
        return cut(d, head0(p)+.008, .004)
    return f
S2 = lambda *a, **o: strand(*a, **o)
# 남학생: 가르마에서 옆으로 넘긴 댄디 컷 (앞머리 끝은 둥글게)
PART = [S2(30, a, 8, e, w, 1.04, 1.13, tip=.062) for a, e, w in ((-64, 82, .10), (-46, 77, .112), (-27, 72, .115), (-8, 67, .112), (11, 61, .105))] + [S2(33, a, 8, e, w, 1.04, 1.12, tip=.056) for a, e, w in ((44, 62, .095), (60, 76, .092))]
NECK = [S2(a*.92, a, 16, 108+4*(i % 2), .098, 1.0, 1.05) for i, a in enumerate(range(-168, 181, 24)) if abs(a) > 84]
SIDE2 = [S2(s*(a-14), s*a, 14, 92, .078, 1.0, 1.05, tip=.03) for a in (72, 88) for s in (-1, 1)]
CROWN2 = [S2(a-30, a+14, 2, 58, .098, 1.02, 1.09) for a in range(-150, 180, 42)]
lo, hi = (-.66, -.68, Z-.46), (.66, .70, Z+.76)
part('hairB', 'hair', hair2(PART+SIDE2+NECK+CROWN2, k=.034), lo, hi, .0135, 11000, HC, HS, .05, smooth=8)
# 여학생: 어깨까지 오는 긴 머리, 가볍게 넘긴 앞머리
BANG2 = [S2(a*.5-4, a, 8, e, w, 1.03, 1.10, tip=.066) for a, e, w in ((-62, 88, .088), (-43, 78, .098), (-22, 72, .102), (0, 70, .102), (22, 72, .102), (43, 78, .098), (62, 88, .088))]
def longback(p): w = ell(p, (0, .16, Z-.20), (.42, .31, .70)); w = np.maximum(w, .05-p[..., 1]+.10*np.clip(Z-p[..., 2], 0, 1)); return np.maximum(w, Z-.86-p[..., 2]+.018*np.cos(p[..., 0]*22))
LOCK = [([shell(1.2, s*1.42, 1.05), v3(s*.475, -.03, Z-.22), v3(s*.43, -.09, Z-.55), v3(s*.38, -.10, Z-.80)], [.075, .088, .075, .040]) for s in (-1, 1)] + [([v3(x*.95, .22, Z-.02), v3(x*1.08, .33-abs(x)*.25, Z-.42), v3(x*1.0, .30-abs(x)*.2, Z-.88)], [.11, .11, .055]) for x in (-.38, -.25, -.12, 0, .12, .25, .38)]
part('hairG', 'hair', hair2(BANG2+LOCK+CROWN2+[S2(a*.92, a, 16, 100, .095, 1, 1.05) for a in range(-168, 181, 24) if abs(a) > 90], longback, k=.034), (-.68, -.68, Z-1.0), (.68, .74, Z+.72), .0145, 13000, HC, HS, .05, smooth=8)

# ── 몸 (키 약 2.5, 머리 다섯 개쯤). 어깨 1.62 · 엉덩이 1.02 · 무릎 .53
TP = [(0, .01, .98), (0, .005, 1.20), (0, -.005, 1.42), (0, .01, 1.60)]; TR = [.215, .196, .222, .150]
def torso(p): q = p*v3(1, 1.28, 1); d = chain(q, TP, TR, .08); return sm(d, cone(ax(p), (.06, .01, 1.615), (.185, .015, 1.585), .082, .078), .07)
blo, bhi = (-.36, -.34, .92), (.36, .34, 1.78)
part('neck', 'skin', lambda p: cone(p, (0, .02, 1.88), (0, .02, 1.58), .076, .092), (-.14, -.12, 1.58), (.14, .16, 1.90), .012, 260)
part('shirt', 'white', lambda p: np.maximum(torso(p)-.002, 1.00-p[..., 2]), blo, bhi, .012, 1800)
def onb(x, z, lift, f=torso):
    P = np.stack([np.asarray(x, float), np.full(np.shape(x), -1.0), np.asarray(z, float)], -1)
    for _ in range(90): P[..., 1] += f(P)*.6
    return P + grad(f, P)*lift
# 셔츠 깃: 목 둘레 띠 + 앞으로 접힌 두 조각
def collar(p):
    r = np.maximum(np.abs(np.hypot(p[..., 0], (p[..., 1]-.02)*1.05)-.112-.10*np.clip(1.70-p[..., 2], 0, .1))-.012, np.abs(p[..., 2]-1.69-.12*(p[..., 1]-.02))-.040)-.006
    q = ax(p); s = np.abs(torso(p)-.034)-.010; u = q[..., 0]; z = p[..., 2]; flap = np.maximum.reduce([s, p[..., 1]+.02, u-.165, .003+(1.665-z)*.42-u, 1.535+.70*np.maximum(.095-u, 0)+.95*np.maximum(u-.095, 0)-z, z-1.70]); return sm(r, flap*.8-.003, .012)
part('shirt', 'white', collar, (-.24, -.30, 1.50), (.24, .18, 1.78), .008, 1500, smooth=3)
# 넥타이
def tie(p):
    u, z = np.abs(p[..., 0]), p[..., 2]; s = np.abs(torso(p)-.026)-.010; w = .020+.030*np.clip((1.60-z)/.30, 0, 1); blade = np.maximum.reduce([s, u-w, 1.265+.9*u-z, z-1.60, p[..., 1]]); kn = np.maximum.reduce([np.abs(torso(p)-.034)-.016, u-.030-.10*(z-1.60), np.abs(z-1.615)-.026, p[..., 1]]); return np.minimum(blade, kn)*.8-.004
part('tie', 'tie', tie, (-.10, -.32, 1.22), (.10, 0, 1.68), .0075, 700, smooth=2)
# 가디건: 앞이 V 로 열리고 단추 셋
def card(p, a=.0045):
    d = torso(p)-.026+fold(p, 13, a, 1.1)*np.clip((1.45-p[..., 2])/.3, 0, 1); d = np.maximum(d, .955-p[..., 2]); u, z = np.abs(p[..., 0]), p[..., 2]; v = np.maximum(u-(.004+.40*np.clip(z-1.27, 0, 1)), p[..., 1]); v = np.minimum(v, np.hypot(p[..., 0], (p[..., 1]-.02)*1.05)-.128-np.clip(1.66-z, 0, 1)*.0+np.where(z > 1.60, 0, 1)); return np.maximum(np.maximum(d, -(torso(p)+.024)), -v)
part('card', 'main', card, blo, bhi, .0105, 5200, smooth=3)
def trim(s): z = np.linspace(1.62, 1.27, 16); x = s*(.004+.40*(z-1.27)+.006); z2 = np.linspace(1.27, .97, 10); return tube(onb(np.concatenate([x, np.full(10, s*.012)]), np.concatenate([z, z2]), .030), [.0135]*26, 8)
raw('card', 'dark', lambda: join([trim(-1), trim(1)]))
raw('card', 'gold', lambda: join([ellipsoid(onb(np.array([.012]), np.array([z]), .046)[0], (.017, .010, .017), None, (12, 8)) for z in (1.22, 1.12, 1.02)]))
def hemf(p): b = np.arctan2(p[..., 0], p[..., 1]); return np.maximum(torso(p), np.abs(p[..., 2]-.972)-.030)-.031+.0035*np.cos(b*40)
part('card', 'dark', hemf, (-.32, -.30, .92), (.32, .32, 1.03), .0085, 1500, smooth=2)
# 가슴 이름표
part('card', 'white', lambda p: np.maximum(np.abs(torso(p)-.034)-.006, box(p, (.125, -.2, 1.46), (.045, .3, .014), .004))-.002, (.06, -.34, 1.42), (.19, -.05, 1.50), .0065, 160, ao=0, smooth=1)
# 아래옷
part('hips', 'pants', lambda p: ell(p, (0, .01, .985), (.222, .180, .115))+fold(p, 20, .003, 2.2), (-.27, -.24, .84), (.27, .26, 1.12), .012, 800)
def skirt2(p): q = p-v3(0, .01, 0); b = np.arctan2(q[..., 0], q[..., 1]); r = np.hypot(q[..., 0], q[..., 1]*1.16); t = np.clip((1.04-q[..., 2])/.40, 0, 1.1); saw = (b*16/(2*math.pi)) % 1; R = .188+.137*t**.85+.018*t*(saw-.5); return np.maximum(np.abs(r-R+.02)-.016, np.abs(q[..., 2]-.83)-.205)*.75-.004
part('skirt', 'pants', skirt2, (-.42, -.40, .58), (.42, .42, 1.08), .0095, 5600, smooth=1)
# 팔: 위팔(어깨가 0)과 아래팔(팔꿈치가 0). 오른팔만 빚고 왼팔은 뒤집어요
part('armU', 'main', lambda p: chain(p, [(0, 0, 0), (.004, .004, -.17), (0, 0, -.34)], [.090, .080, .072], .03)+.0015*np.sin(p[..., 2]*30+p[..., 0]*12), (-.13, -.13, -.44), (.13, .13, .12), .011, 700)
def fore(p): d = chain(p, [(0, 0, 0), (0, -.004, -.14), (0, -.010, -.265)], [.072, .068, .060], .03)+.0025*np.sin(p[..., 2]*60)*np.exp(-((p[..., 2]+.02)/.06)**2); return np.maximum(d, -.275-p[..., 2])
part('armF', 'main', fore, (-.11, -.12, -.30), (.11, .11, .09), .0105, 700)
part('armF', 'dark', lambda p: np.maximum(np.hypot(p[..., 0], p[..., 1]+.010)-.056, np.abs(p[..., 2]+.268)-.024)-.010+.003*np.cos(np.arctan2(p[..., 0], p[..., 1]+.01)*16), (-.09, -.10, -.32), (.09, .08, -.22), .0075, 700, smooth=2)
part('armF', 'white', lambda p: np.maximum(np.hypot(p[..., 0], p[..., 1]+.011)-.050, np.abs(p[..., 2]+.300)-.012)-.005, (-.08, -.09, -.33), (.08, .07, -.27), .0075, 300, smooth=2)
def hand2(p, f=0):
    c = v3(0, -.012, -.375); d = cone(p, (0, -.012, -.29), c, .036, .042); d = sm(d, cone(p, c-v3(0, .022, 0), c+v3(0, .022, 0), .034, .034), .022)
    for u, L in ((-1.5, .082), (-.5, .098), (.5, .092), (1.5, .072)):
        w = c+v3(.002, u*.0215, -.022); bend = f*(0 if u == -1.5 else 1); m = w+v3(-.010-.020*bend, 0, -L*(.55-.15*bend)); e = m+v3(-.012-.050*bend, 0, -L*(.45-.52*bend)); d = sm(d, chain(p, [w, m, e], [.0205, .019, .0165], .008), .012)
    return sm(d, chain(p, [c+v3(-.004, -.030, .022), c+v3(-.018, -.062, -.018), c+v3(-.022, -.070, -.050)], [.024, .020, .0165], .01), .016)
part('hand', 'skin', hand2, (-.10, -.13, -.52), (.09, .09, -.26), .0062, 1500, smooth=2)
part('handPoint', 'skin', lambda p: hand2(p, 1), (-.13, -.13, -.52), (.09, .09, -.26), .0062, 1500, smooth=2)
# 다리: 허벅지(엉덩이가 0)와 종아리(무릎이 0)
part('thigh', 'pants', lambda p: chain(p, [(0, 0, 0), (.004, 0, -.22), (.004, -.002, -.47)], [.118, .104, .088], .03)+fold(p, 22, .003, 1.0), (-.15, -.15, -.58), (.15, .15, .13), .0115, 700)
part('shin', 'pants', lambda p: np.maximum(chain(p, [(0, 0, 0), (0, .008, -.20), (0, .010, -.42)], [.089, .083, .080], .03)+fold(p, 26, .0035, 2.0), -.425-p[..., 2]), (-.12, -.12, -.46), (.12, .13, .11), .011, 700)
part('thighS', 'skin', lambda p: chain(p, [(0, 0, 0), (.004, 0, -.22), (.002, -.002, -.47)], [.092, .080, .064], .03), (-.12, -.12, -.56), (.12, .12, .11), .0115, 500)
part('shinS', 'skin', lambda p: chain(p, [(0, 0, 0), (0, .016, -.14), (0, .010, -.36)], [.064, .066, .048], .03), (-.09, -.09, -.42), (.09, .11, .08), .0105, 500)
part('shinS', 'white', lambda p: np.maximum(np.hypot(p[..., 0], p[..., 1]-.011)-.054, np.abs(p[..., 2]+.375)-.055)-.006+.0025*np.cos(np.arctan2(p[..., 0], p[..., 1])*18), (-.09, -.08, -.45), (.09, .10, -.29), .0075, 700, smooth=2)
def upp(q): return cut(np.maximum(sm(ell(q, (0, -.095, .078), (.082, .135, .072)), ell(q, (0, .035, .100), (.074, .095, .092)), .05), .036-q[..., 2]), cone(q, (0, .018, .15), (0, .018, .26), .056, .07), .015)
def sol(q): f = q*v3(1, 1, 0); return np.maximum(sm(ell(f, (0, -.095, 0), (.092, .147, 1)), ell(f, (0, .035, 0), (.083, .106, 1)), .05), np.abs(q[..., 2]-.028)-.018)-.009
part('shoe', 'white', upp, (-.12, -.26, .02), (.12, .16, .23), .0085, 1100); part('shoe', 'soleC', sol, (-.13, -.28, 0), (.13, .18, .07), .0085, 700)
part('shoe', 'main', lambda q: np.maximum(np.maximum(upp(q)-.007, -upp(q)-.01), np.maximum(np.abs(q[..., 1]-.02+q[..., 2]*.5)-.016, .05-np.abs(q[..., 0]))), (-.12, -.16, .02), (.12, .14, .20), .0075, 400, ao=0, smooth=1)

OUT, ARG = sys.argv[1], sys.argv[2:]
if '--pack' not in ARG:
    for n in (ARG or PARTS):
        R = [bake(p) for p in PARTS[n]]; np.savez(f'{OUT}/{n}.npz', n=len(R), **{f'{k}{i}': r[j] for i, r in enumerate(R) for k, j in (('s', 0), ('V', 1), ('N', 2), ('C', 3), ('T', 4))}); print(n, [(r[0], len(r[4])) for r in R], flush=True)
else:
    J = {}
    for n in PARTS:
        z = np.load(f'{OUT}/{n}.npz'); J[n] = []
        for i in range(int(z['n'])):
            V, N, C, T = (z[f'{k}{i}'] for k in 'VNCT'); fl = lambda A: np.stack([A[:, 0], A[:, 2], -A[:, 1]], -1); J[n].append([str(z[f's{i}']), np.round(fl(V), 4).ravel().tolist(), np.round(fl(N), 2).ravel().tolist(), np.round(np.clip(C, 0, 1), 2).ravel().tolist(), T.ravel().tolist()])
    json.dump(J, open(f'{OUT}/teen.json', 'w'), separators=(',', ':')); print('묶음', os.path.getsize(f'{OUT}/teen.json')//1024, 'KB')
