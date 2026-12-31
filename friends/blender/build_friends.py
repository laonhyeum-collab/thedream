# 🧸 말랑 친구들 18마리를 Blender 로 빚어 투명 배경 그림으로 뽑아요.
#   python build_friends.py <폴더> [친구,친구|all] [표정,표정|all] [크기]
#   python build_friends.py ../3d all 3d      게임에서 걸어 다니는 입체 파일(friends3d.js 가 읽어요)
# 앞 = -y, 위 = z. 모양은 둥근 덩어리(거리함수), 색은 자리마다 정해요.
import sys, os, math, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../hub/3d/blender'))
from shapes import *
import bpy
from skimage.measure import marching_cubes
OUT = sys.argv[1]; WHO = sys.argv[2] if len(sys.argv) > 2 else 'all'; MOOD = sys.argv[3] if len(sys.argv) > 3 else 'smile'; SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 384
def lin(h): c = np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255; return np.where(c <= .04045, c/12.92, ((c+.055)/1.055)**2.4)
def step(d, w=.012): return np.clip(.5-d/(2*w), 0, 1)      # 거리 → 0~1 (안쪽 1)
def mix(c, h, m): return c+(lin(h)-c)*np.clip(m, 0, 1)[:, None]
def ax(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q
def rot(p, c, x=0, y=0, z=0):      # c 를 가운데로 돌린 자리
    q = p-np.array(c, float)
    for a, i, j in ((x, 1, 2), (y, 2, 0), (z, 0, 1)):
        if a: a = math.radians(a); u, v = q[..., i].copy(), q[..., j].copy(); q[..., i], q[..., j] = u*math.cos(a)+v*math.sin(a), -u*math.sin(a)+v*math.cos(a)
    return q
def U(k, *d):
    o = d[0]
    for x in d[1:]: o = sm(o, x, k)
    return o
def oval(P, x, z, rx, rz, r=0):    # 앞에서 본 타원까지 거리(색칠용)
    a = math.radians(r); u, v = P[:, 0]-x, P[:, 2]-z; u, v = u*math.cos(a)+v*math.sin(a), -u*math.sin(a)+v*math.cos(a); return (np.hypot(u/rx, v/rz)-1)*min(rx, rz)
front = lambda P: (P[:, 1] < 0).astype(float)
def base(h): return lambda P: np.tile(lin(h), (len(P), 1))

# ── 몸 만드는 기본 덩어리
def mochi(p, z=.80, r=(.86, .72, .70)): return -sm(-ell(p, (0, 0, z), r), p[..., 2]-.07, .12)
def feet(p, x=.33, y=-.30, r=(.20, .25, .135)): return ell(ax(p), (x, y, .125), r)
def arms(p, up, x=.74, z=.80, y=-.16, r=.125):
    q = ax(p); return cone(q, (x, y, z), (x+.20, y-.04, z+.26), r, r*.98) if up else cone(q, (x, y, z), (x+.10, y-.14, z-.20), r, r*1.05)
def earR(p, x, z, r, y=.02, d=.13): q = ax(p); return cut(ell(q, (x, y, z), (r, d, r)), ell(q, (x, y-d*1.15, z), (r*.70, d*.75, r*.70)), .05)

def body(f, col, lo=(-1.35, -1.1, -.02), hi=(1.35, 1.1, 2.5), h=.0145, mat='soft'): return dict(f=f, col=col, lo=lo, hi=hi, h=h, mat=mat)
def ball(c, r, color, mat='soft', k=0): return dict(ball=(c, r), color=color, mat=mat)
def line(P, r, color, mat='soft', tip=.5): return dict(line=(np.array(P, float), r, tip), color=color, mat=mat)
def flower(c, s=1, petal='#FF9DB0'):
    L = [ball((c[0]+.075*s*math.cos(a), c[1]+.01, c[2]+.075*s*math.sin(a)), (.062*s, .036*s, .062*s), petal) for a in np.arange(5)*2*math.pi/5+.3]; return L+[ball((c[0], c[1]-.022*s, c[2]), (.042*s, .034*s, .042*s), '#FFD75E')]

def jwi(up):
    e = lambda p: earR(p, .64, 1.55, .40); f = lambda p: U(.07, mochi(p), e(p), arms(p, up), feet(p))
    def col(P):
        q = ax(P); c = base('#D9D0CB')(P); c = mix(c, '#FFF7EE', step(ell(P, (0, -.62, .46), (.46, .4, .40)), .05)); c = mix(c, '#FFB9C5', step(ell(q, (.65, -.13, 1.55), (.275, .2, .275)), .02)); return mix(c, '#FFC2CB', step(feet(P)-.0, .02)*(P[:, 2] < .26))
    return [body(f, col), line(bez([(.45, .55, .25), (1.15, .75, .1), (1.28, .4, .55), (1.08, .3, .78)], 24), .045, '#FFB3C0')], dict(f=f, z=.93, x=.29, nose=('ball', '#F48FA0', (.058, .045, .045)), whisk=1)
def so(up):
    B = lambda p: box(p, (0, 0, .86), (.78, .62, .72), .36); ear = lambda p: ell(rot(ax(p), (.93, .02, 1.33), y=18), (0, 0, 0), (.25, .10, .135)); mz = lambda p: ell(p, (0, -.60, .72), (.44, .20, .235))
    f = lambda p: U(.07, B(p), ear(p), arms(p, up, .70), feet(p), mz(p))
    def col(P):
        c = base('#F4EFE8')(P); k = '#5A4A44'; c = mix(c, k, step(ell(P, (.62, -.2, 1.42), (.36, .8, .34)))); c = mix(c, k, step(ell(P, (-.80, .1, .52), (.22, .5, .26)))); c = mix(c, k, step(ear(P)-.02)*(P[:, 0] > .75))
        c = mix(c, '#FFC4CC', step(ell(rot(P, (-.94, -.09, 1.33), y=-18), (0, 0, 0), (.16, .07, .075)))); c = mix(c, '#FFCFC4', step(mz(P)-.025, .02)*(P[:, 1] < -.45)); s = np.abs(((P[:, 2]-.17)/.17) % 1-.5); c = mix(c, '#C07A66', step(np.abs(P[:, 2]-.335)-.045)*(np.abs(P[:, 0]) < .86)*step(-ell(P, (0, 0, .33), (.2, .2, .2))))
        return mix(c, k, step(feet(P)-.012, .02)*(P[:, 2] < .26))
    horn = lambda p: chain(ax(p), [(.44, .02, 1.50), (.55, .02, 1.68), (.52, .02, 1.84)], [.11, .085, .035], .05)
    return [body(f, col), body(horn, base('#FFE08A'), (-.8, -.2, 1.35), (.8, .25, 1.95)), ball((-.14, -.80, .76), (.034, .02, .024), '#D9806F'), ball((.14, -.80, .76), (.034, .02, .024), '#D9806F')], dict(f=f, z=1.08, x=.33, mouth=.66)
TT = bez([(.45, .5, .3), (1.25, .7, .05), (1.28, .4, .65), (1.08, .3, .98)], 12)
def horang(up):
    f = lambda p: U(.07, mochi(p), earR(p, .58, 1.40, .235), arms(p, up), feet(p), ell(ax(p), (.085, -.66, .73), (.13, .10, .10)))
    def col(P):
        q = ax(P); c = base('#FFBE62')(P); s = '#7A4A2C'
        for x, z, h in ((0, 1.36, .17), (.17, 1.36, .12)): c = mix(c, s, step(oval(q, x, z, .042, h), .008)*(P[:, 1] < 0))
        for z in (.97, .77): c = mix(c, s, step(oval(q, .82, z, .15, .036, 4), .008)*(P[:, 1] < .25)*(q[:, 0] > .5))
        c = mix(c, s, step(oval(q, .62, .36, .10, .032, 25), .008)*(P[:, 1] < .2))
        c = mix(c, '#FFF6E8', step(ell(q, (.10, -.70, .72), (.20, .22, .145)), .02)); c = mix(c, '#FFF6E8', step(ell(P, (0, -.62, .30), (.40, .4, .22)), .03)); return mix(c, '#FFE9D0', step(ell(q, (.58, -.12, 1.40), (.155, .14, .155)), .02))
    return [body(f, col), body(lambda p: chain(p, TT, [.095]*12, .07), lambda P: mix(base('#FFBE62')(P), '#7A4A2C', np.max([step(np.abs(np.linalg.norm(P-TT[i], axis=1)-.0)-.055) for i in (5, 7, 9)]+[step(np.linalg.norm(P-TT[11], axis=1)-.13)], 0)), (.2, 0, -.02), (1.5, 1.1, 1.4))], dict(f=f, z=.93, x=.34, mouth=.70, nose=('ball', '#7A4A2C', (.058, .04, .04), .79))
def tokki(up):
    ear = lambda p: ell(rot(ax(p), (.33, .04, 1.78), y=9), (0, 0, 0), (.185, .125, .52)); f = lambda p: U(.08, mochi(p, .78), ear(p), arms(p, up), feet(p))
    def col(P): c = base('#FFE9EC')(P); c = mix(c, '#FFB6C4', step(ell(rot(ax(P), (.335, -.11, 1.78), y=9), (0, 0, 0), (.095, .10, .37)), .02)); return mix(c, '#FFFFFF', step(ell(P, (0, -.62, .36), (.40, .4, .28)), .05))
    berry = lambda p: U(.05, ell(p, (0, -.34, 1.52), (.155, .15, .13)), ell(p, (0, -.36, 1.42), (.085, .09, .11)))
    L = [body(f, col, hi=(1.35, 1.1, 2.6)), body(berry, base('#F4606E'), (-.3, -.6, 1.2), (.3, 0, 1.75), .012, 'gloss'), ball((0, .62, .42), (.19, .15, .19), '#FFFFFF')]
    L += [ball((.105*math.sin(a), -.35-.09*math.cos(a), 1.645), (.062, .062, .022), '#7CC069') for a in np.arange(5)*2*math.pi/5]+[line([(0, -.35, 1.64), (0, -.35, 1.74)], .02, '#7CC069')]
    return L+[ball((x, -.34-.15*math.sqrt(max(0, 1-(x/.155)**2-((z-1.52)/.135)**2)), z), (.011, .009, .016), '#FFE48A') for x, z in ((-.07, 1.55), (.06, 1.54), (0, 1.47), (-.04, 1.42), (.075, 1.46))], dict(f=f, z=.86, x=.31, nose=('ball', '#F48FA0', (.04, .03, .03)))
def yong(up):
    B = lambda p: U(.2, cone(p, (0, 0, .62), (0, 0, 1.42), .60, .57), ell(p, (0, 0, .50), (.66, .60, .46))); mz = lambda p: ell(p, (0, -.52, 1.20), (.30, .16, .155))
    f = lambda p: U(.07, B(p), arms(p, up, .56, .86), feet(p, .29), mz(p), chain(p, bez([(.2, .45, .32), (.95, .75, .15), (1.15, .45, .45), (1.08, .35, .85)], 10), np.linspace(.26, .07, 10), .06))
    def col(P):
        c = base('#79D3C2')(P); b = step(ell(P, (0, -.62, .52), (.40, .50, .44)), .02)*(P[:, 1] < 0); c = mix(c, '#FFF1CE', b); return mix(c, '#EBCF9E', b*step(np.abs((P[:, 2]+.12*P[:, 0]**2) % .17-.085)-.007, .008)*.8)
    horn = lambda p: (lambda q: U(.04, chain(q, [(.27, .05, 1.88), (.38, .05, 2.08), (.42, .05, 2.24)], [.07, .06, .045], .04), cone(q, (.38, .05, 2.06), (.56, .03, 2.14), .05, .038)))(ax(p))
    sp = lambda p: np.min([cone(p, (0, y, z), (0, y+dy, z+dz), .13, .02) for y, z, dy, dz in ((-.10, 1.93, .02, .24), (.22, 1.86, .12, .22), (.47, 1.62, .20, .16), (.56, 1.30, .22, .10), (.60, .98, .2, .08))], 0)
    ears = lambda p: ell(rot(ax(p), (.62, .05, 1.55), y=-28), (0, 0, 0), (.17, .06, .085))
    L = [body(f, col, hi=(1.4, 1.1, 2.3)), body(horn, base('#FFD466'), (-.8, -.2, 1.7), (.8, .3, 2.4)), body(sp, base('#3FAE9C'), (-.3, -.4, .8), (.3, 1.0, 2.3)), body(ears, base('#3FAE9C'), (-.95, -.2, 1.3), (.95, .3, 1.8))]
    return L+[ball((-.72 if not up else -.86, -.44, .62 if not up else 1.24), (.155, .155, .155), '#FFCB45', 'gloss')]+[line([(s*.24, -.64, 1.19), (s*.42, -.74, 1.17), (s*.52, -.74, 1.06), (s*.62, -.72, 1.08)], .018, '#FFD466') for s in (-1, 1)]+[ball((s*.085, -.665, 1.255), (.022, .014, .018), '#2F8576') for s in (-1, 1)], dict(f=f, z=1.44, x=.24, mouth=1.165, s=.92)
def baem(up):
    H = lambda p: ell(p, (0, -.10, 1.22), (.64, .54, .47)); tail = bez([(.55, -.05, .25), (1.05, -.25, .2), (1.18, -.1, .5), (1.02, -.1, .78)], 9)
    f = lambda p: U(.03, torus(p, (0, 0, .24), .55, .25), torus(p, (0, 0, .62), .36, .225), H(p), cone(p, (0, 0, .7), (0, 0, 1.1), .3, .32), chain(p, tail, np.linspace(.19, .055, 9), .05))
    def col(P):
        c = base('#BDE8A6')(P); q = ax(P); c = mix(c, '#FFF5CC', step(ell(P, (0, -.70, 1.0), (.36, .3, .22)), .04)*(P[:, 2] > .84))
        for x, z in ((0, 1.60), (.24, 1.55)): c = mix(c, '#86CB74', step(oval(np.abs(P*[1, 0, 0])+P*[0, 1, 1], x, z, .075, .06)-.0)*(P[:, 1] < .0))
        for i in range(10): a = i*math.pi/5; c = mix(c, '#93D281', step(ell(P, (.74*math.sin(a), -.74*math.cos(a), .27), (.09, .09, .07)))); c = mix(c, '#93D281', step(ell(P, (.55*math.sin(a+.3), -.55*math.cos(a+.3), .66), (.075, .075, .06)))*(P[:, 2] < .86))
        return c
    return [body(f, col, hi=(1.35, 1.1, 1.9)), *flower((.40, -.32, 1.60), 1.35)], dict(f=H, z=1.20, x=.29, tongue=1)
def mal(up):
    B = lambda p: U(.15, box(p, (0, 0, .92), (.68, .58, .84), .54)); mz = lambda p: ell(p, (0, -.52, .86), (.44, .25, .27)); ear = lambda p: cone(ax(p), (.36, .0, 1.68), (.44, -.02, 1.96), .135, .045)
    f = lambda p: U(.06, B(p), mz(p), ear(p), arms(p, up, .60, .74), feet(p, .30))
    def col(P):
        c = base('#E4AE78')(P); c = mix(c, '#FFE6CF', step(mz(P)-.03, .02)*(P[:, 1] < -.42)); c = mix(c, '#FFF8EC', step(oval(P, 0, 1.32, .065, .20))*(P[:, 1] < -.2)); c = mix(c, '#FFB9C0', step(cone(ax(P), (.37, -.13, 1.72), (.43, -.10, 1.88), .062, .03), .015)); return mix(c, '#7F5236', step(feet(P)-.012, .02)*(P[:, 2] < .26))
    mane = lambda p: U(.07, *[ell(p, c, r) for c, r in (((0, -.30, 1.74), (.20, .19, .14)), ((-.17, -.32, 1.68), (.15, .17, .13)), ((.17, -.32, 1.68), (.15, .17, .13)), ((0, -.02, 1.80), (.18, .24, .13)), ((0, .32, 1.66), (.17, .24, .20)), ((0, .52, 1.36), (.16, .17, .24)), ((0, .56, 1.04), (.14, .15, .22)))])
    tail = lambda p: U(.08, ell(p, (.52, .62, .72), (.24, .18, .20)), ell(p, (.80, .62, .55), (.20, .17, .30)), ell(p, (.88, .60, .30), (.12, .12, .22)))
    return [body(f, col), body(mane, base('#7F5236'), (-.6, -.65, .7), (.6, .9, 2.05)), body(tail, base('#7F5236'), (.1, .3, -.02), (1.2, .95, 1.05))]+[ball((s*.16, -.745, .92), (.03, .02, .042), '#8A5A3C') for s in (-1, 1)], dict(f=f, z=1.24, x=.33, mouth=.79)
def yang(up):
    rng = np.arange(46); gz = 1-2*(rng+.5)/46; ph = rng*2.39996; C = np.stack([.68*np.sqrt(1-gz**2)*np.cos(ph), .54*np.sqrt(1-gz**2)*np.sin(ph), .86+.56*gz], -1)
    W = lambda p: U(.055, ell(p, (0, 0, .86), (.70, .56, .58)), *[np.linalg.norm(p-c, axis=-1)-.205 for c in C if not (c[1] < -.25 and abs(c[0]) < .45 and .55 < c[2] < 1.15)])
    top = lambda p: U(.05, *[np.linalg.norm(p-np.array(c), axis=-1)-r for c, r in (((-.24, -.50, 1.22), .15), ((0, -.54, 1.29), .17), ((.24, -.50, 1.22), .15), ((0, -.38, 1.45), .19))])
    fc = lambda p: ell(p, (0, -.42, .90), (.47, .34, .41)); ear = lambda p: ell(rot(ax(p), (.62, -.42, 1.02), y=28), (0, 0, 0), (.21, .075, .115)); F = lambda p: U(.04, fc(p), ear(p))
    def col(P): c = base('#F6D7BB')(P); return mix(c, '#FFB9C0', step(ell(rot(ax(P), (.64, -.49, 1.01), y=28), (0, 0, 0), (.13, .05, .06))))
    A = lambda p: arms(p, up, .64, .70, -.38, .11); ft = lambda p: feet(p, .30, -.26, (.17, .22, .15))
    return [body(lambda p: U(.05, W(p), top(p)), base('#F3EEE9')), body(F, col, (-1, -.9, .4), (1, 0, 1.4)), body(lambda p: np.minimum(A(p), ft(p)), base('#B08E7C'), hi=(1.35, 1.1, 1.4)), ball((.20, -.60, 1.45), (.075, .075, .075), '#E2574C', 'gloss')], dict(f=fc, z=.90, x=.215, s=.9, nose=('ball', '#D98F86', (.04, .028, .03)))
def wonsung(up):
    heart = lambda P: np.minimum(oval(ax(P), .20, 1.02, .27, .25), oval(P, 0, .80, .40, .25)); f = lambda p: U(.07, mochi(p, .82, (.82, .70, .74)), earR(p, .90, 1.03, .25), arms(p, up, .70, .66), feet(p))
    def col(P):
        c = base('#C08658')(P); c = mix(c, '#FFE7CE', step(heart(P), .015)*(P[:, 1] < -.2)); c = mix(c, '#FFE7CE', step(ell(ax(P), (.91, -.12, 1.03), (.165, .14, .165)), .02)); return mix(c, '#FFE7CE', step(feet(P)-.012, .02)*(P[:, 2] < .26))
    tuft = lambda p: U(.03, *[chain(p, bez([(0, -.05, 1.50), (x*.4, -.08, 1.68), (x, -.12, 1.66+z)], 6), np.linspace(.075, .025, 6), .02) for x, z in ((-.17, .02), (.02, .12), (.19, .04))])
    return [body(f, col), body(tuft, base('#C08658'), (-.4, -.4, 1.4), (.4, .2, 1.95)), line(bez([(.4, .5, .3), (1.25, .75, 0), (1.35, .45, .75), (1.0, .4, 1.02)], 26), .062, '#C08658', tip=.9)], dict(f=f, z=.98, x=.215, mouth=.74, nose=('two', '#9A6240', .845))
def dak(up):
    B = lambda p: U(.18, ell(p, (0, 0, .70), (.78, .68, .64)), ell(p, (0, -.04, 1.18), (.60, .54, .56))); tail = lambda p: U(.06, *[ell(rot(p, (x, .72, z), x=a), (0, 0, 0), (.13, .20, .30)) for x, z, a in ((-.15, .98, -30), (.15, .98, -30), (0, 1.10, -22))])
    wing = lambda p: ell(rot(ax(p), (.80, -.05, .98), y=38), (0, 0, 0), (.13, .27, .34)) if up else ell(rot(ax(p), (.74, -.10, .66), y=-24), (0, 0, 0), (.13, .28, .34))
    f = lambda p: U(.06, B(p), tail(p), wing(p)); comb = lambda p: U(.05, *[ell(p, c, r) for c, r in (((0, -.26, 1.72), (.085, .16, .16)), ((0, -.02, 1.82), (.09, .17, .19)), ((0, .24, 1.72), (.085, .16, .16)))])
    beak = lambda p: U(.03, ell(p, (0, -.60, 1.08), (.115, .13, .068))); wat = lambda p: U(.03, ell(p, (0, -.60, .94), (.062, .05, .09)))
    return [body(f, base('#F4EFE8')), body(comb, base('#F2665C'), (-.3, -.6, 1.4), (.3, .6, 2.1)), body(beak, base('#FFB843'), (-.25, -.85, .95), (.25, -.35, 1.25), .01), body(wat, base('#F2665C'), (-.2, -.75, .8), (.2, -.4, 1.1), .01), body(lambda p: feet(p, .28, -.32, (.18, .25, .10)), base('#FFB843'), hi=(.7, .2, .4), lo=(-.7, -.8, -.02))], dict(f=f, z=1.22, x=.27, mouth=None, beak=(0, -.665, 1.045))
def gae(up):
    B = lambda p: box(p, (0, 0, .72), (.82, .66, .66), .52); mz = lambda p: ell(p, (0, -.60, .72), (.27, .13, .165)); ear = lambda p: ell(rot(ax(p), (.88, -.14, .98), y=-16), (0, 0, 0), (.155, .25, .40))
    f = lambda p: U(.06, B(p), mz(p), arms(p, up, .80, .50, -.30), feet(p)); cr = np.random.RandomState(4).uniform([-.9, -.65, .2], [.9, .6, 1.35], (90, 3))
    def col(P):
        c = base('#F9DFA9')(P); c = mix(c, '#FFF6E2', step(mz(P)-.03, .03)*(P[:, 1] < -.4))
        for a in cr: c = mix(c, '#E3BC74', step(np.linalg.norm(P-a, axis=1)-.022, .008)*.9)
        return c
    return [body(f, col), body(lambda p: U(.05, ear(p), ell(ax(p), (.82, -.05, 1.23), (.16, .20, .10))), base('#D9A760'), (-1.25, -.6, .4), (1.25, .4, 1.5))], dict(f=f, z=.90, x=.35, mouth=.70, nose=('ball', '#5B3E2E', (.075, .05, .052), .80))
def dwaeji(up):
    ear = lambda p: cone(ax(p), (.50, -.02, 1.32), (.67, -.14, 1.62), .21, .075); sn = lambda p: -sm(-cone(p, (0, -.60, .80), (0, -.84, .80), .20, .185), -(p[..., 1]+.80), .05)
    f = lambda p: U(.07, mochi(p), ear(p), arms(p, up), feet(p)); snf = lambda p: ell(p, (0, -.72, .80), (.215, .12, .155))
    def col(P): c = base('#FFD0D7')(P); c = mix(c, '#F9A5B5', step(cone(ax(P), (.53, -.23, 1.37), (.655, -.21, 1.56), .11, .04), .02)); return mix(c, '#F9A5B5', step(feet(P)-.012, .02)*(P[:, 2] < .26))
    t = np.linspace(0, 2.4*math.pi, 40); return [body(f, col), body(snf, base('#F9A5B5'), (-.4, -1, .5), (.4, -.4, 1.1)), *[ball((s*.075, -.832, .80), (.028, .014, .046), '#C96A7C') for s in (-1, 1)], line(np.stack([.62+.012*t*4, .62+.10*np.cos(t), .62+.10*np.sin(t)+.02*t], -1), .036, '#F9A5B5'), *flower((.36, -.45, 1.36), 1.35, '#FF8FA6')], dict(f=f, z=.96, x=.36, mouth=.575)
def goyang(up):
    B = lambda p: box(p, (0, 0, .80), (.76, .60, .68), .36); ear = lambda p: cone(ax(p), (.46, .02, 1.36), (.60, 0, 1.68), .22, .05); f = lambda p: U(.07, B(p), ear(p), arms(p, up, .68, .66), feet(p), ell(ax(p), (.075, -.58, .84), (.11, .08, .08)))
    def col(P):
        c = base('#F8EEDF')(P); c = mix(c, '#FFBAC6', step(cone(ax(P), (.49, -.19, 1.42), (.58, -.10, 1.58), .105, .035), .02)); s = '#F3C48E'
        c = mix(c, s, step(ell(P, (.50, -.1, 1.52), (.40, .9, .34)), .012)*(1-step(cone(ax(P), (.49, -.19, 1.42), (.58, -.10, 1.58), .105, .035), .02))); c = mix(c, '#C9A07A', step(ell(P, (-.74, .2, .95), (.2, .4, .28)), .012))
        a = np.arctan2(P[:, 2]-.42, P[:, 0]); r = np.hypot(P[:, 2]-.42, P[:, 0]); pet = np.abs(r-(.085+.060*np.abs(np.cos(3*a)))); return mix(c, '#EBD5BA', np.maximum(step(pet-.010, .008), step(np.abs(r-.03)-.008, .008))*(P[:, 1] < -.3))
    return [body(f, col), line(bez([(-.4, .5, .3), (-1.2, .75, .1), (-1.25, .5, .8), (-.98, .45, 1.1)], 22), .085, '#F3C48E', tip=.9)], dict(f=f, z=.98, x=.33, mouth=.81, nose=('ball', '#F48FA0', (.042, .03, .03), .90), whisk=1)
def girin(up):
    H = lambda p: ell(p, (0, -.06, 1.62), (.56, .47, .44)); mz = lambda p: ell(p, (0, -.44, 1.43), (.33, .18, .19)); ear = lambda p: ell(rot(ax(p), (.62, .0, 1.80), y=28), (0, 0, 0), (.21, .075, .11)); oss = lambda p: cone(ax(p), (.21, .02, 1.98), (.25, .02, 2.22), .055, .045)
    f = lambda p: U(.07, H(p), mz(p), ear(p), oss(p), U(.18, cone(p, (0, .02, .5), (0, 0, 1.4), .33, .28), ell(p, (0, .04, .42), (.62, .54, .38))), arms(p, up, .46, .52, -.28, .11), feet(p, .30, -.30, (.17, .22, .12)))
    rs = np.random.RandomState(7); pts = np.array([(.24, -.35, .98), (-.20, -.32, .84), (.05, -.38, 1.14), (.44, -.40, .55), (-.45, -.36, .50), (0, -.52, .52), (.30, -.42, .32), (-.25, -.5, .28), (-.32, -.1, 1.08), (.36, 0, .78), (.50, -.12, 1.80), (-.44, -.22, 1.84), (0, -.32, 1.98), (.6, .2, .4), (-.6, .2, .4)])
    def col(P):
        c = base('#FFE08C')(P); w = .02*np.sin(P[:, 0]*23+P[:, 2]*17)
        for i, a in enumerate(pts): c = mix(c, '#D08B52', step(np.linalg.norm((P-a)*[1, .8, 1.1], axis=1)-(.105 if i > 9 else .095)-w, .012))
        c = mix(c, '#FFF5E0', step(mz(P)-.03, .02)*(P[:, 1] < -.33)); c = mix(c, '#FFB9C0', step(ell(rot(ax(P), (.64, -.07, 1.79), y=28), (0, 0, 0), (.13, .05, .055)))); return mix(c, '#9A6643', step(feet(P, .30, -.30, (.17, .22, .12))-.012, .02)*(P[:, 2] < .22))
    mane = lambda p: U(.06, *[ell(p, (0, y, z), (.09, .11, .13)) for y, z in ((.40, 1.78), (.42, 1.58), (.36, 1.36), (.34, 1.16), (.36, .96))])
    return [body(f, col), body(mane, base('#B9723F'), (-.2, .1, .7), (.2, .7, 2.05)), ball((.25, .02, 2.25), (.095, .095, .09), '#B9723F'), ball((-.25, .02, 2.25), (.095, .095, .09), '#B9723F')]+[ball((s*.10, -.615, 1.48), (.02, .014, .028), '#A5713F') for s in (-1, 1)], dict(f=f, z=1.665, x=.27, mouth=1.375, s=.92)
def peng(up):
    B = lambda p: -sm(-U(.1, ell(p, (0, 0, .84), (.78, .68, .80))), p[..., 2]-.07, .12); wing = lambda p: ell(rot(ax(p), (.86, -.08, 1.0), y=42), (0, 0, 0), (.095, .19, .32)) if up else ell(rot(ax(p), (.80, -.08, .68), y=-22), (0, 0, 0), (.095, .20, .33))
    f = lambda p: U(.06, B(p), wing(p), chain(p, [(0, .02, 1.58), (.03, .0, 1.72), (.12, -.03, 1.77)], [.08, .05, .022], .03)); heart = lambda P: U(.05, oval(ax(P), .225, 1.02, .275, .27), oval(P, 0, .58, .50, .42))
    def col(P): c = base('#6B625F')(P); return mix(c, '#FFFCF5', step(heart(P), .014)*(P[:, 1] < -.1))
    return [body(f, col), body(lambda p: ell(p, (0, -.70, .90), (.10, .12, .062)), base('#FFAE45'), (-.2, -.9, .75), (.2, -.5, 1.05), .009), body(lambda p: feet(p, .28, -.34, (.19, .25, .10)), base('#FFAE45'), hi=(.7, .2, .4), lo=(-.7, -.8, -.02)), *[line(bez([(s*.52, -.50, .42), (0, -.95, .28), (s*0, -.76, .36)], 3)[:1].repeat(2, 0), .001, '#FFAE45') for s in ()]], dict(f=f, z=1.02, x=.245, mouth=None, beak=(0, -.76, .865))
def gom(up):
    B = lambda p: box(p, (0, 0, .85), (.74, .60, .75), .34); mz = lambda p: ell(p, (0, -.58, .82), (.235, .11, .155)); f = lambda p: U(.07, B(p), earR(p, .52, 1.62, .205), arms(p, up, .68, .70), feet(p), mz(p))
    def col(P): c = base('#F3EEE9')(P); c = mix(c, '#FFC9D1', step(ell(ax(P), (.52, -.12, 1.62), (.13, .14, .13)), .02)); return mix(c, '#FFF1DE', step(mz(P)-.02, .025)*(P[:, 1] < -.45))
    bow = lambda p: U(.03, cone(ax(p), (.04, -.66, .50), (.17, -.65, .50), .045, .092), ell(p, (0, -.70, .50), (.058, .05, .062)))
    return [body(f, col), body(bow, base('#F2766E'), (-.4, -.9, .3), (.4, -.4, .7), .010)], dict(f=f, z=1.02, x=.32, mouth=.78, nose=('ball', '#5B3E2E', (.062, .042, .042), .885))
def daram(up):
    B = lambda p: -sm(-U(.1, ell(p, (0, 0, .80), (.74, .64, .72)), ell(p, (0, 0, .48), (.80, .66, .42))), p[..., 2]-.07, .12); f = lambda p: U(.06, B(p), ell(rot(ax(p), (.47, .02, 1.44), y=18), (0, 0, 0), (.155, .10, .20)), arms(p, up, .70, .62, -.22), feet(p))
    T = bez([(.25, .55, .25), (1.10, .75, .10), (1.10, .60, 1.05), (.72, .55, 1.50)], 12); R = np.interp(np.linspace(0, 1, 12), [0, .4, .8, 1], [.17, .29, .32, .22]); tail = lambda p: chain(p, T, R, .08); fc = lambda P: np.minimum(oval(ax(P), .22, .86, .34, .24), oval(P, 0, .66, .50, .24))
    def col(P):
        q = ax(P); c = base('#EBB07A')(P); m = (P[:, 2] > 1.02); c = mix(c, '#8A5938', step(np.abs(P[:, 0])-.045)*m*step(-(P[:, 2]-1.10))); c = mix(c, '#FFF3E0', step(np.abs(q[:, 0]-.115)-.03)*m*step(-(P[:, 2]-1.13))); c = mix(c, '#8A5938', step(np.abs(q[:, 0]-.195)-.034)*m*step(-(P[:, 2]-1.16)))
        c = mix(c, '#FFF3E0', step(fc(P), .02)*(P[:, 1] < -.2)); c = mix(c, '#FFF3E0', step(oval(P, 0, .36, .36, .26), .03)*(P[:, 1] < -.2)); return mix(c, '#FFC2B8', step(ell(rot(q, (.475, -.09, 1.46), y=18), (0, 0, 0), (.085, .07, .125)), .015))
    def tcol(P): c = base('#D18F58')(P); d = np.min(np.linalg.norm(P[:, None]-(T+[0, -.26, 0])[None], axis=-1), 1); return mix(c, '#F6D2A2', step(np.abs(P[:, 0]-np.interp(P[:, 2], T[3:, 2], T[3:, 0]))-.075, .03)*(P[:, 1] < .5)*(P[:, 2] > .35))
    x, z, y = (-.80, .60, -.52) if not up else (-.95, 1.05, -.30); ac = lambda p: U(.03, ell(p, (x, y, z), (.135, .135, .155)), cone(p, (x, y, z-.1), (x, y, z-.19), .03, .012)); cap = lambda p: U(.03, ell(p, (x, y, z+.085), (.165, .165, .092)), cone(p, (x, y, z+.15), (x+.02, y, z+.24), .025, .022))
    return [body(f, col), body(tail, tcol, (0, .1, -.02), (1.6, 1.1, 1.95)), body(ac, base('#DDA564'), (x-.3, y-.3, z-.3), (x+.3, y+.3, z+.3), .012), body(cap, base('#8A5938'), (x-.3, y-.3, z-.1), (x+.3, y+.3, z+.35), .012)], dict(f=f, z=.86, x=.31, nose=('ball', '#5B3E2E', (.05, .036, .036)))
def byeong(up):
    B = lambda p: mochi(p, .82, (.80, .72, .76)); wing = lambda p: ell(rot(ax(p), (.86, -.08, .98), y=44), (0, 0, 0), (.10, .20, .25)) if up else ell(rot(ax(p), (.81, -.10, .68), y=-26), (0, 0, 0), (.10, .21, .26)); f = lambda p: U(.06, B(p), wing(p))
    hon = lambda p: -sm(-ell(p, (0, 0, .82), (.835, .755, .795)), (p[..., 2]-1.24-.085*np.sin(5*np.arctan2(p[..., 0], -p[..., 1])+.6)-.05*np.sin(3*np.arctan2(p[..., 0], -p[..., 1]))), .07); hs = lambda p: hon(p)-.02
    tuft = lambda p: U(.03, *[chain(p, bez([(0, 0, 1.58), (x*.4, 0, 1.74), (x, -.03, 1.74+z)], 6), np.linspace(.06, .024, 6), .02) for x, z in ((-.12, .0), (.06, .10))])
    return [body(f, base('#FFE785')), body(hs, base('#F9B84C'), (-.9, -.85, 1.0), (.9, .85, 1.72), .013, 'gloss'), body(tuft, base('#FFE785'), (-.3, -.2, 1.5), (.3, .2, 2.0)), body(lambda p: ell(p, (0, -.72, .83), (.115, .125, .068)), base('#F9A03F'), (-.25, -.95, .7), (.25, -.5, 1.0), .009), body(lambda p: feet(p, .28, -.34, (.18, .24, .10)), base('#F9A03F'), hi=(.7, .2, .4), lo=(-.7, -.8, -.02))], dict(f=f, z=.93, x=.31, mouth=None, beak=(0, -.785, .795))
ALL = dict(jwi=jwi, so=so, horang=horang, tokki=tokki, yong=yong, baem=baem, mal=mal, yang=yang, wonsung=wonsung, dak=dak, gae=gae, dwaeji=dwaeji, goyang=goyang, girin=girin, peng=peng, gom=gom, daram=daram, byeong=byeong)

# ── 친구마다 다른 성격: tilt 갸우뚱(도), fur 털 길이, furs 털이 나는 부분 번호, eyes/mouth/brow 는 평소 표정
#    eyes: big 동그랗게 · nap 새근새근 · wink 찡긋 · joy 웃는 눈 / mouth: open 활짝 / brow: up 순하게 · brave 씩씩하게 · soft 살짝 · ask 갸웃
WHOLE = dict(
    jwi=dict(tilt=7, fur=.055, eyes='big', brow='soft'), so=dict(tilt=-5, fur=.05, mouth='open', brow='up', furs=[0]), horang=dict(tilt=-5, fur=.08, brow='brave', x=.30, z=.90), tokki=dict(tilt=6, fur=.08, x=.30, z=.82, brow='up'),
    yong=dict(tilt=-4, fur=.028, brow='brave', furs=[0]), baem=dict(tilt=0, fur=.028, eyes='wink', furs=[0]), mal=dict(tilt=6, fur=.05, mouth='open', brow='soft'), yang=dict(tilt=-6, fur=.05, eyes='nap', furs=[0, 2]),
    wonsung=dict(tilt=8, fur=.065, eyes='wink', mouth='open'), dak=dict(tilt=-4, fur=.055, brow='soft', furs=[0]), gae=dict(tilt=9, fur=.08, mouth='open', brow='up', x=.30, z=.90), dwaeji=dict(tilt=-6, fur=.035, eyes='joy', furs=[0]),
    goyang=dict(tilt=5, fur=.075, eyes='big'), girin=dict(tilt=4, fur=.035, eyes='big', brow='up', furs=[0, 1]), peng=dict(tilt=-3, fur=.05, brow='soft', furs=[0]), gom=dict(tilt=6, fur=.08, brow='up', furs=[0]),
    daram=dict(tilt=-6, fur=.07, eyes='big', mouth='open', furs=[0, 1]), byeong=dict(tilt=10, fur=.055, eyes='big', brow='ask', furs=[0, 2]))

# ── Blender 로 옮기기
def material(name, rough=.62, sss=.12, sheen=.35, coat=0, color=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Roughness'].default_value = rough; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.20, .11, .08); I['Subsurface Scale'].default_value = .35; I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = .45; I['Coat Weight'].default_value = coat
    if color is None: a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; m.node_tree.links.new(a.outputs[0], I['Base Color'])
    else: I['Base Color'].default_value = (*lin(color), 1)
    return m
def mesh(name, V, T, C, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], T.tolist()); me.update(); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype('f').ravel()); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(MAT[mat]); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = ROOT; return o
def grad(f, v, e=.004): v = np.asarray(v, float); g = np.stack([f(v+d)-f(v-d) for d in np.eye(3)*e], -1); return g/(np.linalg.norm(g, axis=-1, keepdims=True)+1e-9)
def onto(f, x, z):   # 앞에서 곧게 들어가 얼굴에 닿는 자리
    P = np.stack([np.asarray(x, float), np.full(np.shape(x), -1.3), np.asarray(z, float)], -1)
    for _ in range(90): P[..., 1] += f(P)*.7
    return P
def sdf(o, blush=None):
    lo, hi, h = np.array(o['lo'], float), np.array(o['hi'], float), o['h']; ax_ = [np.arange(a, b, h) for a, b in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax_, indexing='ij'), -1); D = np.concatenate([o['f'](g) for g in np.array_split(G, 12)]); D = np.pad(D, 1, constant_values=.05)
    V, T, _, _ = marching_cubes(D, 0); V = lo+(V-1)*h; T = T[:, ::-1]; C = np.concatenate([o['col'](v) for v in np.array_split(V, 6)]); C = blush(V, C) if blush else C; return mesh('m', V, T, C, o['mat'])
def ellip(c, r, color, mat, n=None, seg=40):
    th, ph = np.meshgrid(np.linspace(0, math.pi, seg//2+1), np.linspace(0, 2*math.pi, seg, endpoint=False), indexing='ij'); u = np.stack([np.sin(th)*np.cos(ph), np.cos(th), np.sin(th)*np.sin(ph)], -1).reshape(-1, 3); B = np.eye(3)
    if n is not None: n = -np.array(n)/np.linalg.norm(n); r0 = np.cross(n, [0, 0, 1]); r0 /= np.linalg.norm(r0); B = np.stack([r0, n, np.cross(r0, n)])
    V = (u*np.array(r))@B+np.array(c); T = [t for i in range(seg//2) for j in range(seg) for t in ((i*seg+j, (i+1)*seg+j, (i+1)*seg+(j+1) % seg), (i*seg+j, (i+1)*seg+(j+1) % seg, i*seg+(j+1) % seg))]; return mesh('b', V, np.array(T), np.tile(lin(color), (len(V), 1)), mat)
def tube(P, r, color, mat='soft', tip=.5):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True; s = cu.splines.new('NURBS' if len(P) < 6 else 'POLY'); s.points.add(len(P)-1); s.use_endpoint_u = True; s.order_u = min(4, len(P))
    for i, p in enumerate(P): t = i/(len(P)-1); s.points[i].co = (*p, 1); s.points[i].radius = 1+(tip-1)*t**2 if tip >= 0 else 1-(1+tip)*abs(2*t-1)**3
    for sp in cu.splines: sp.use_smooth = True
    m = 'k'+color+mat
    if m not in MAT: MAT[m] = material(m, .62 if mat == 'soft' else .3, .1, .2, 0, color)
    cu.materials.append(MAT[m]); o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); o.parent = ROOT
    e = P[-1]; ellip(e, (r*abs(tip),)*3, color, mat, seg=16); ellip(P[0], (r*(1 if tip >= 0 else abs(tip)),)*3, color, mat, seg=16)
def furmat():     # 털은 빛을 직접 계산해서 색에 담아요(가는 가닥이 까맣게 되지 않게)
    m = bpy.data.materials.new('fur'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); c = t.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'c'; t.links.new(c.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0]); return m
def shade(P, N, F):
    u = lambda v: np.array(v)/np.linalg.norm(v); wr = lambda v, k: np.clip((N@u(v)+k)/(1+k), 0, 1); ao = sum(np.clip(F['f'](P+N*h)/h, 0, 1) for h in (.12, .3))/2
    return (.60*(.80+.20*N[:, 2])+.52*wr((-.45, -.62, .72), .45)+.10*wr((.9, -.5, .2), .3))*(.70+.30*ao)*np.interp(P[:, 2], [0, .35], [.86, 1])
def fluff(objs, F, L, wid=.0045, den=30000):   # 살갗에 가는 털을 심어요. 눈·입 둘레는 짧게
    rs = np.random.RandomState(3); MAT['fur'] = furmat(); x, z, s = F['x'], F['z'], F.get('s', 1); mz = F['beak'][2] if 'beak' in F else F.get('mouth') or z-.165*s; mr = F.get('bare', .23)
    for o in objs:
        me = o.data; n = len(me.vertices); V = np.empty(n*3, 'f'); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3).astype(float); NN = np.empty(n*3, 'f'); me.vertices.foreach_get('normal', NN); NN = NN.reshape(-1, 3).astype(float); NN *= np.sign((NN*(V-V.mean(0))).sum(1).mean())
        C = np.empty(n*4, 'f'); at = me.color_attributes['c'].data; at.foreach_get('color', C); C = C.reshape(-1, 4)[:, :3].astype(float); at.foreach_set('color', np.concatenate([C*.93, np.ones((n, 1))], 1).astype('f').ravel()); T = np.empty(len(me.polygons)*3, 'i'); me.polygons.foreach_get('vertices', T); T = T.reshape(-1, 3)
        ar = np.linalg.norm(np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]]), axis=1)/2; m = int(ar.sum()*den); t = T[rs.choice(len(T), m, p=ar/ar.sum())]; b = rs.dirichlet((1, 1, 1), m)[..., None]
        P = (V[t]*b).sum(1); G = (NN[t]*b).sum(1); G /= np.linalg.norm(G, axis=1, keepdims=True)+1e-9; K = (C[t]*b).sum(1)
        q = np.abs(P[:, 0]); d = np.minimum(np.hypot((q-x)/(.115*s), (P[:, 2]-z)/(F.get('eh', .135)*s)), np.hypot(q/mr, (P[:, 2]-mz-.02)/(.16*mr/.23))); w = np.where(P[:, 1] < -.1, np.clip((d-.8)/1.0, 0, 1), 1.)*np.clip(P[:, 2]/.25, .25, 1)
        ok = w > .06; P, G, K, w = P[ok], G[ok], K[ok], w[ok]; m = len(P); cl = np.sin(P*[17, 19, 16]+[0, 1, 2]+3*np.sin(P[:, [1, 2, 0]]*7)); D = G+.20*(cl-(cl*G).sum(1)[:, None]*G)+.22*rs.randn(m, 3)+np.array([0, 0, -.30]); D /= np.linalg.norm(D, axis=1, keepdims=True)
        l = (L*w*rs.uniform(.6, 1.15, m))[:, None]; sd = np.cross(D, np.array([0, -1, .1])+.3*rs.randn(m, 3)); sd /= np.linalg.norm(sd, axis=1, keepdims=True); r = wid*rs.uniform(.7, 1.2, m)[:, None]
        sh = shade(P, G, F)[:, None]; K = K*sh*(1+np.array([[.10, .02, -.06]])*(1-sh)); j = rs.uniform(.95, 1.05, m)[:, None]*(1+.07*np.clip((D*np.array([-.45, -.62, .72])).sum(1), -1, 1)[:, None])
        A = P-G*.004; mid = A+D*l*.55; tip = A+D*l+np.array([0, 0, -.25])*l*.5; W = np.stack([A-sd*r, A+sd*r, mid-sd*r*.8, mid+sd*r*.8, tip], 1).reshape(-1, 3); q0 = np.arange(m)[:, None]*5; tri = np.concatenate([q0+[0, 1, 3], q0+[0, 3, 2], q0+[2, 3, 4]])
        mesh('fur', W, tri, np.stack([K*j*.86]*2+[K*j]*2+[np.clip(K*j*1.07+.012, 0, 1)], 1).reshape(-1, 3), 'fur').visible_shadow = False
INK = '#46322A'
def face(F, mood, W={}):
    say = mood; ey = W.get('eyes') if mood in ('smile', 'open') else None; mood = 'open' if mood == 'smile' and W.get('mouth') == 'open' else mood
    f, z, x, s = F['f'], F['z'], F['x'], F.get('s', 1); happy = mood == 'cheer'; pts = lambda X, Z, l=.004: (lambda P: P+grad(f, P)*l)(onto(f, X, Z)); t = np.linspace(-1, 1, 21)
    for sd in (-1, 1):
        ex = sd*x
        if happy or mood == 'cry' or ey in ('joy', 'nap') or (ey == 'wink' and sd == 1): tube(pts(ex+t*.088*s, z+(.050*(1-t*t)-.02 if mood != 'cry' and ey != 'nap' else -.045*(1-t*t)+.02)*s, .006), .0185*s, INK, 'gloss', -.6)
        else:
            k = 1.16 if mood == 'wow' else 1.07 if ey == 'big' else 1; c = onto(f, ex, z); n = grad(f, c[None])[0]*[.75, 1, .5]; n /= np.linalg.norm(n); r = np.cross(-n, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, -n)
            ellip(c, (.084*s*k, .034, .102*s*k), INK, 'eye', n)
            for a, b, q in ((.026, .038, .027), (-.026, -.040, .013)): ellip(c+r*a*s*k+u*b*s*k+n*(.0285 if q > .02 else .027), (q*s*k, .007, q*s*k), '#FFFFFF', 'glint', n)
    if W.get('brow') and say != 'cry':
        for sd in (-1, 1):
            b = W['brow'] if W['brow'] != 'ask' else ('up' if sd < 0 else 'high'); lift = {'high': .05}.get(b, 0)+(.03 if mood == 'wow' else 0); tl = {'up': -.014, 'brave': .017}.get(b, 0); a = np.linspace(-1, 1, 15); tube(pts(sd*x+a*.052*s, z+(.175+lift)*s+.018*s*(1-a*a)+sd*a*tl*s, .03+W['fur']*.55), .015*s, INK, 'soft', -.6)
    if mood == 'cry':
        for sd in (-1, 1): c = pts(np.array([sd*(x+.05*s)]), np.array([z-.115*s]), .02)[0]; ellip(c, (.044*s, .034*s, .060*s), '#9ED8F0', 'tear')
    N = F.get('nose'); nz = z-.095*s
    if N:
        nz = N[3] if len(N) > 3 else nz
        if N[0] == 'ball': c = onto(f, 0, nz); ellip(c, N[2], N[1], 'gloss', grad(f, c[None])[0])
        else:
            for sd in (-1, 1): c = onto(f, sd*.04, N[2]); ellip(c, (.017, .012, .021), N[1], 'soft')
    if F.get('whisk'):
        for sd in (-1, 1):
            for dz, e in ((.02, .035), (-.05, -.045)): a = onto(f, sd*(x+.24), z-.10+dz); tube(np.array([a, a+[sd*.12, -.05, e*.5], a+[sd*.25, -.02, e]]), .0085, '#8C7466', 'soft', .5)
    if 'beak' in F and mood in ('open', 'cheer', 'wow'): bx, by, bz = F['beak']; ellip((bx, by+.035, bz-.03), (.075, .075, .062 if mood != 'wow' else .08), '#E8707A', 'soft')
    if F.get('mouth', 0) is None: return
    mz = F.get('mouth') or z-.165*s
    if mood == 'smile' or mood == 'cry':
        if mood == 'smile':
            for sd in (-1, 1): u = np.linspace(0, 1, 15); tube(pts(sd*u*.105*s, mz-.036*s*np.sin(u*math.pi)**.8, .003), .0135*s, INK, 'gloss', -.7)
            if F.get('tongue'): a = pts(np.array([0]), np.array([mz-.02]), .01)[0]; tube(np.array([a, a+[0, -.05, -.05], a+[0, -.06, -.11]]), .021, '#F27A8A', 'soft', 1); [tube(np.array([a+[0, -.06, -.11], a+[sd*.03, -.065, -.15], a+[sd*.045, -.065, -.17]]), .016, '#F27A8A', 'soft', .6) for sd in (-1, 1)]
        else: tube(pts(t*.060*s, mz-.03*s+.032*s*(1-t*t), .003), .0135*s, INK, 'gloss', -.7)
        return
    w, d = {'open': (.092, .115), 'cheer': (.118, .145), 'wow': (.062, .100)}[mood]; w *= s; d *= s
    def patch(cu, lift, color, mat, n=(28, 10)):
        A, V_ = np.meshgrid(np.linspace(0, 1, n[0]+1), np.linspace(0, 1, n[1]+1), indexing='ij'); X, Z = cu(A, V_); P = onto(f, X, Z); P = (P+grad(f, P)*(lift+.004*np.sin(V_*math.pi)*np.sin(A*math.pi))[..., None]).reshape(-1, 3); R = n[1]+1; mesh('p', P, np.array([q for i in range(n[0]) for j in range(n[1]) for q in ((i*R+j, i*R+j+1, (i+1)*R+j+1), (i*R+j, (i+1)*R+j+1, (i+1)*R+j))]), np.tile(lin(color), (len(P), 1)), mat)
    top0 = mz+(.02 if mood != 'wow' else .045)*s
    if mood == 'wow': tp = lambda X: top0-d/2+d/2*np.sqrt(np.clip(1-(X/w)**2, 0, 1)); lw = lambda X: top0-d/2-d/2*np.sqrt(np.clip(1-(X/w)**2, 0, 1))
    else: tp = lambda X: top0+1.2*X*X; lw = lambda X: tp(np.full_like(X, w))-d*np.sqrt(np.clip(1-(X/w)**2, 0, 1))**.9
    def ar(A, V_): X = w*np.sin((A-.5)*math.pi); return X, tp(X)+(lw(X)-tp(X))*V_
    def tg(A, V_): X = w*.66*np.sin((A-.5)*math.pi); a = lw(X)+.004; b = lw(np.zeros_like(X))+d*.46*np.sqrt(np.clip(1-(X/(w*.66))**2, 0, 1)); return X, a+(np.maximum(a, b)-a)*V_
    patch(ar, .006, '#A8434C', 'flat'); patch(tg, .011, '#FF9AA6', 'soft')
def render(who, mood, path):
    global MAT, ROOT
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOT)
    MAT = dict(soft=material('soft'), gloss=material('gloss', .28, .10, 0, .4), eye=material('eye', .12, 0, 0, .8), glint=material('glint', .3, 0, 0), tear=material('tear', .08, .2, 0, 1), flat=material('flat', .7, 0, 0))
    e = MAT['glint'].node_tree.nodes['Principled BSDF'].inputs; e['Emission Color'].default_value = (1, 1, 1, 1); e['Emission Strength'].default_value = .85
    parts, F = ALL[who](mood == 'cheer'); W = WHOLE[who]; F.update({q: W[q] for q in ('x', 'z') if q in W}); F.setdefault('bare', {'so': .30, 'mal': .31, 'wonsung': .25, 'girin': .24}.get(who, .23)); s = F.get('s', 1)
    def blush(P, C): q = np.hypot((np.abs(P[:, 0])-(F['x']+.155*s))/(.125*s), (P[:, 2]-(F['z']-.125*s))/(.078*s)); m = np.clip(1.25-q, 0, 1)**1.0; m = m*m*(3-2*m)*.85*(P[:, 1] < -.12); return C+(lin('#FF9BAA')-C)*m[:, None]
    target = 1 if who == 'yang' else 0; k = 0; hairy = []
    for o in parts:
        if 'f' in o:
            m = sdf(o, blush if k == target else None)
            if k in W.get('furs', [0, 1, 2, 3]) and o['mat'] == 'soft': hairy.append(m)
            k += 1
        elif 'ball' in o: ellip(*o['ball'], o['color'], o['mat'])
        else: P, r, tip = o['line']; tube(P, r, o['color'], o['mat'], tip)
    F['eh'] = .07 if mood in ('cheer', 'cry') or W.get('eyes') in ('joy', 'nap') and mood in ('smile', 'open') else .135; fluff(hairy, F, W['fur']); face(F, mood, W); ROOT.rotation_euler = (0, math.radians(W['tilt']*{'cheer': -.8, 'wow': .3}.get(mood, 1)), math.radians(-13))
    def area(loc, size, power, color=(1, 1, 1)):
        l = bpy.data.lights.new('l', 'AREA'); l.size = size; l.energy = power; l.color = color; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (np_v((0, 0, .9))-np_v(loc)).to_track_quat('-Z', 'Y').to_euler()
    from mathutils import Vector as np_v
    area((-3.2, -4.2, 5.2), 3.2, 262, (1, .965, .92)); area((4, -3.5, 2.2), 4, 50, (1, .93, .90)); area((1.5, 4, 4), 3, 150, (1, .97, .93))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .965, .935, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .60
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); tall = who in ('tokki', 'girin', 'yong'); zc = 1.12 if tall else .90; dist = 6.9 if tall else 7.0 if who in ('jwi', 'so', 'horang', 'wonsung') else 6.75 if who in ('gae', 'daram', 'baem') else 6.2; xc = .10 if who in ('daram', 'horang', 'wonsung', 'baem') else 0; co.location = (xc, -dist, zc+dist*.155); co.rotation_euler = (np_v((xc, 0, zc))-co.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('SAMPLES', 48)); sc.cycles.use_denoising = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 2)); sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
# ── 게임용 입체: 몸 두 가지(손 내림 · 손 올림) + 얼굴 세 가지. 색은 점마다 담아요
def take(objs):   # Blender 물건들 → 점 · 법선 · 색 · 세모
    dg = bpy.context.evaluated_depsgraph_get(); L = []
    for o in objs:
        m = o.evaluated_get(dg).to_mesh(); m.calc_loop_triangles(); V = np.array([v.co[:] for v in m.vertices]); N = np.array([v.normal[:] for v in m.vertices]); T = np.array([t.vertices[:] for t in m.loop_triangles])
        A, B, D = (V[T[:, i]]-V.mean(0) for i in range(3)); X = np.cross(B-A, D-A); out = (X[:, 1].sum() < 0) if o.name.startswith('p') else (X*A).sum() > 0   # 바깥이 앞면이 되게(입 조각은 앞쪽)
        if not out: T, N = T[:, ::-1], -N
        a = m.color_attributes.get('c'); mt = o.data.materials[0].name
        C = np.array([d.color[:3] for d in a.data]) if a else np.tile(lin(mt[1:8]), (len(V), 1)); L.append((V, N, C, T))
    k = np.cumsum([0]+[len(q[0]) for q in L]); return [np.concatenate([q[i] for q in L]) for i in range(3)]+[np.concatenate([q[3]+k[i] for i, q in enumerate(L)])]
def thin(objs, r):
    for o in objs:
        if o.type == 'MESH' and len(o.data.polygons) > 60: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = r; d.use_collapse_triangulate = True
        elif o.type == 'CURVE': o.data.bevel_resolution = 1
def export3d(who, path):
    global MAT, ROOT
    import json; out, blob = {}, []
    def add(name, V, N, C, T):
        V, N = (np.stack([A[:, 0], A[:, 2], -A[:, 1]], -1) for A in (V, N)); C = np.clip(C, 0, 1); C = np.where(C <= .0031308, C*12.92, 1.055*C**(1/2.4)-.055); assert len(V) < 65536
        out[name] = [len(V), T.size]; blob.extend([np.round(V*8000).astype('<i2').T.tobytes(), T.astype('<u2').tobytes(), np.round(N*127).astype('i1').T.tobytes(), np.round(C*255).astype('u1').T.tobytes()])
    for name, mood in (('down', 'smile'), ('up', 'cheer')):
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ROOT = bpy.data.objects.new('root', None); sc.collection.objects.link(ROOT); MAT = {k: material(k) for k in ('soft', 'gloss', 'eye', 'glint', 'tear', 'flat')}
        parts, F = ALL[who](mood == 'cheer'); W = dict(WHOLE[who], fur=0); F.update({q: W[q] for q in ('x', 'z') if q in W}); s = F.get('s', 1); big = []; k = 0; tg = 1 if who == 'yang' else 0
        def blush(P, C): q = np.hypot((np.abs(P[:, 0])-(F['x']+.155*s))/(.125*s), (P[:, 2]-(F['z']-.125*s))/(.078*s)); m = np.clip(1.25-q, 0, 1); m = m*m*(3-2*m)*.85*(P[:, 1] < -.12); return C+(lin('#FF9BAA')-C)*m[:, None]
        for o in parts:
            if 'f' in o:
                q = dict(o, h=.038 if k == tg else max(o['h'], .02), col=lambda P: np.zeros((len(P), 3))); m = sdf(q); n = len(m.data.polygons); d = m.modifiers.new('d', 'DECIMATE'); d.ratio = 1 if k == tg else min(1, 2600/n); V, N, _, T = take([m]); f = o['f']; V = V-grad(f, V)*np.clip(f(V), -.02, .02)[:, None]; g = grad(f, V, .012);   # 몸은 점을 고르게 두어야 볼과 무늬 색이 살아요
                T = T if (np.cross(V[T[:, 1]]-V[T[:, 0]], V[T[:, 2]]-V[T[:, 0]])*g[T[:, 0]]).sum(1).mean() > 0 else T[:, ::-1]
                C = o['col'](V); C = blush(V, C) if k == tg else C; ao = sum(np.clip(f(V+g*h)/h, 0, 1) for h in (.08, .2))/2; big.append((V, g, C*(.80+.20*ao)[:, None], T)); bpy.data.objects.remove(m); k += 1
            elif 'ball' in o: ellip(*o['ball'], o['color'], o['mat'], seg=18)
            else: P, r, tip = o['line']; tube(P, r, o['color'], o['mat'], tip)
        rest = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE')]; thin(rest, .6); big += [take(rest)] if rest else []; k = np.cumsum([0]+[len(q[0]) for q in big]); add(name, *[np.concatenate([q[i] for q in big]) for i in range(3)], np.concatenate([q[3]+k[i] for i, q in enumerate(big)]))
        for mm in (('smile', 'cry') if name == 'down' else ('cheer',)):
            for o in list(bpy.context.scene.objects):
                if o != ROOT: bpy.data.objects.remove(o)
            face(F, mm, W); fo = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE')]; thin(fo, .22); add('face-'+mm, *take(fo))
    head = json.dumps(out, separators=(',', ':')).encode(); head += b' '*((4-len(head) % 4) % 4); data = len(head).to_bytes(4, 'little')+head+b''.join(blob); open(path, 'wb').write(data); print(who, out, len(data)//1024, 'KB', flush=True)
if __name__ == '__main__' and MOOD == '3d':
    os.makedirs(OUT, exist_ok=True); [export3d(w, f'{OUT}/{w}.bin') for w in (ALL if WHO == 'all' else WHO.split(','))]; sys.exit()
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for w in (ALL if WHO == 'all' else WHO.split(',')):
        for m in (('smile', 'open', 'cheer', 'wow', 'cry') if MOOD == 'all' else MOOD.split(',')): render(w, m, f'{OUT}/{w}_{m}.png'); print('ok', w, m, flush=True)
