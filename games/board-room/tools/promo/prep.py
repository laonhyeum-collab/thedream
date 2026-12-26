# 만든 목소리 → 말투 다듬기, 앞뒤 빈 곳 자르기, 길이 적기
import json, glob, os, sys; import numpy as np, soundfile as sf, ending
J = json.load(open('jobs.json')); D = {}; off = {}
for j in J:
    n = j['key'][:-2]; k0 = off.get(n, 0); off[n] = k0 + len(j['texts'])
    for i in range(len(j['texts'])):
        s = f"voice/{j['key']}_{i}"; o = f"voice/{n}_{k0 + i}.wav"
        alt = {'island_5': 'voice/island_C_0', 'maze_6': 'voice/maze_D_0', 'maze_7': 'voice/maze_D_1', 'sound_5': 'voice/sound_C_0'}.get(f'{n}_{k0 + i}')
        if alt and os.path.exists(alt + '.wav'): s = alt
        if not os.path.exists(s + '.wav') or not os.path.exists(s + '.json') or os.path.getsize(s + '.json') < 2: continue
        if not os.path.exists(o) or os.path.getmtime(o) < os.path.getmtime(s + '.wav'):
            ending.style(s + '.wav', json.load(open(s + '.json')), o, fast=1.07, wide=1.12); w, sr = sf.read(o); e = np.convolve(np.abs(w), np.ones(sr // 50) / (sr // 50), 'same'); q = np.flatnonzero(e > .006); w = w[max(0, q[0] - sr // 40):q[-1] + sr // 12]; w = w / (np.sqrt(np.mean(w ** 2)) + 1e-9) * .09; sf.write(o, np.clip(w, -1, 1), sr)
        w, sr = sf.read(o); D[f'{n}_{k0 + i}'] = round(len(w) / sr, 2)
json.dump(D, open('voice/dur.json', 'w')); print(len(D)); print(D)
