"""말투 다듬기: 문장 끝은 가볍게 내리고, 높낮이는 더 살리고, 조금 밝고 빠르게.
쓰는 법: python3 ending.py 폴더 이름…  →  <이름>.wav + <이름>.json(쉬는 곳) 으로 <이름>_s.wav
원래 목소리는 그대로 두니까, 아래 숫자만 바꾸면 다시 녹음하지 않고 말투를 바꿀 수 있어요.
 「…해요.」 「…예요!」처럼 묻지 않는 문장인데 끝이 올라가거나 평평하면, 마지막 0.45초의 높이만 부드럽게 낮춰요.
묻는 문장(?)과 쉼표에서는 너무 치켜 올라간 것만 눌러요. 준비: pip install pyworld "setuptools<81"
"""
import json, os, re, subprocess, sys
import numpy as np, pyworld as pw

HOOK, FALL = 1.2, 1.2  # 말끝이 몇 반음 넘게 다시 들리면 고치는지 · 고친 끝이 0.2초에 몇 반음 내려가는지
GOAL, COMMA, ASK, MOST = -2.5, 1.5, 3.0, 11.0  # 끝소리가 보통 높이보다 몇 반음에 있어야 하는지(문장 끝 · 쉼표 · 묻는 문장) · 한 번에 낮추는 한계

def pitch(w, sr):  # 5ms마다 높이(Hz), 소리 없는 곳은 0
    x = np.asarray(w, dtype=np.float64); f, t = pw.dio(x, sr, f0_floor=75, f0_ceil=450, frame_period=5); return pw.stonemask(x, f, t, sr), t

def tail(f, a, b):  # [a, b) 칸 안의 마지막 목소리 자리와 끝 높이(반음, 문장 보통 높이 기준)
    i = np.flatnonzero(f[a:b]) + a
    if len(i) < 40: return None
    e = i[-1]; mid = np.median(f[i]); last = f[max(a, e - 24):e + 1]; last = last[last > 0]
    return e, float(12 * np.log2(np.median(last) / mid))

def pieces(text): return [m for m in re.findall(r'[^,.!?]+[,.!?]*', text) if re.search('[가-힣]', m)] or [text]  # 쉬는 곳마다 나누기

def falls(w, sr, spans):  # spans = [(시작 초, 끝 초, 문장)] → 문장마다 끝 높이
    f, _ = pitch(w, sr); return [(s.strip(), None if (r := tail(f, int(a * 200), min(len(f), int(b * 200)))) is None else round(r[1], 1)) for a, b, s in spans]

WIDE, LIFT, FAST = 1, 1, 1  # 높낮이 폭 · 목소리 높이 · 빠르기 (1이면 그대로)
def goal(s): s = s.strip(); return ASK if s.endswith('?') else COMMA if s.endswith(',') else GOAL

def hook(f, a, b):  # 내려가던 말끝이 마지막 「요」에서 다시 들리는 자리 → (가장 낮은 칸, 끝 칸, 들린 높이(반음)) — 들리지 않으면 None
    i = np.flatnonzero(f[a:b]) + a
    if len(i) < 16: return None
    e = i[-1]; i = i[i > e - 90]; s = 12 * np.log2(f[i]); s = np.convolve(np.pad(s, 2, mode='edge'), np.ones(5) / 5, 'valid'); k = int(np.argmin(s[:-3])); up = float(s[k:].max() - s[k])
    return (int(i[k]), int(e), up) if up > HOOK else None

def settle(w, sr, spans):  # 들린 「요」를 가장 낮은 자리에서 그대로 살짝 내려가게 (묻는 문장과 쉼표는 그대로)
    f, t = pitch(w, sr); H = [h for a, b, s in spans if s.strip()[-1:] not in '?,' and (h := hook(f, int(a * 200), min(len(f), int(b * 200))))]
    if not H: return w
    sp, ap, g, m, n = pw.cheaptrick(w, f, t, sr), pw.d4c(w, f, t, sr), f.copy(), np.zeros(len(w)), int(sr * .03)
    for k, e, _ in H:
        z = min(len(f), e + 12); base = np.median(f[max(0, k - 4):k + 5][f[max(0, k - 4):k + 5] > 0]); g[k:z] = np.where(f[k:z] > 0, base * 2 ** (-FALL * np.arange(z - k) / 40 / 12), 0)
        p, q = int(k * sr / 200), min(len(w), int(z * sr / 200)); m[p:q] = 1; c = min(n, len(w) - q); m[q:q + c] = np.maximum(m[q:q + c], np.linspace(1, 0, c)); p0 = max(0, p - n); m[p0:p] = np.maximum(m[p0:p], np.linspace(0, 1, p - p0))
    y = pw.synthesize(np.where(g > 0, np.maximum(g, 72), 0), sp, ap, sr, 5)[:len(w)]; return w * (1 - m) + np.pad(y, (0, len(w) - len(y))) * m

def lower(w, sr, spans, wide=1):
    w = settle(np.asarray(w, dtype=np.float64), sr, spans); f, t = pitch(w, sr); todo = []
    for a, b, s in spans:
        r = tail(f, int(a * 200), min(len(f), int(b * 200)))
        if r is not None and r[1] > goal(s) + 1: todo.append([a, b, s, r[0], min(MOST, r[1] - goal(s))])
    if not todo and wide == 1: return w
    v = f > 0; mid = np.exp(np.median(np.log(f[v]))); base = f.copy(); base[v] = mid * (f[v] / mid) ** wide; base[v] = np.clip(base[v], mid / 2.2, mid * 2)
    sp, ap, out = pw.cheaptrick(w, f, t, sr), pw.d4c(w, f, t, sr), w
    for turn in range(3):  # 낮춰 보고, 덜 내려갔으면 조금 더
        g, m = base.copy(), np.full(len(w), float(wide != 1)); h = int(sr * .03)
        for a, b, s, e, d in todo:
            k = max(0, e - 90); z = min(len(f) - 1, e + 12); ramp = np.zeros(len(f)); ramp[k:e + 1] = np.minimum(1, np.linspace(0, 1, e - k + 1) / .7) ** 1.3; ramp[e + 1:z] = 1; g = g * 2 ** (-d * ramp / 12)
            p, q = int(k * sr / 200), int(z * sr / 200); m[p:q] = 1; c = min(h, len(w) - q); m[q:q + c] = np.maximum(m[q:q + c], np.linspace(1, 0, c)); p0 = max(0, p - h); m[p0:p] = np.maximum(m[p0:p], np.linspace(0, 1, p - p0))
        g[(g > 0) & (g < 72)] = 72; y = pw.synthesize(g, sp, ap, sr, 5)[:len(w)]; y = np.pad(y, (0, len(w) - len(y))); out = w * (1 - m) + y * m; f2, _ = pitch(out, sr); more = False  # 고친 자리만 바꿔 끼우기 (앞뒤 0.03초는 섞기)
        for q in todo:
            r = tail(f2, int(q[0] * 200), min(len(f2), int(q[1] * 200)))
            if r is not None and r[1] > goal(q[2]) + 1 and q[4] < MOST: q[4] = min(MOST, q[4] + r[1] - goal(q[2])); more = True
        if not more: break
    return out

def style(src, spans, out, wide=None, lift=None, fast=None):
    import soundfile as sf
    w, sr = sf.read(src); y = lower(w, sr, spans, wide or WIDE)
    for _ in range(3): y = settle(y, sr, spans)  # 낮춘 뒤에 남은 작은 들림까지
    tmp = out + '.tmp.wav'; sf.write(tmp, np.clip(y, -1, 1), sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', f'rubberband=pitch={lift or LIFT}:tempo={fast or FAST}:formant=preserved:pitchq=quality,equalizer=f=3200:t=q:w=1:g=1.5', out], check=True); os.remove(tmp)

if __name__ == '__main__':
    for n in sys.argv[2:]:
        p = os.path.join(sys.argv[1], n); style(p + '.wav', json.load(open(p + '.json')), p + '_s.wav')
