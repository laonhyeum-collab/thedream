"""배경 음악 만들기: 앱마다 빠르기·코드·악기가 다른 곡을 직접 지어서(미디) 구워요.  python music.py 작업폴더 [이름…]"""
import sys, random, subprocess, os
import mido
P = {'maj': [0, 2, 4, 5, 7, 9, 11], 'min': [0, 2, 3, 5, 7, 8, 10], 'pen': [0, 2, 4, 7, 9], 'mpen': [0, 3, 5, 7, 10]}
# (빠르기, 으뜸음, 음계, 코드(도수), 박, 북 무늬, 베이스, 반주, 가락)  악기 번호는 GM(0부터)
S = {
 'race':   dict(bpm=150, k=57, m='min', ch=[0, 5, 2, 6], dr='edm', bass=(38, 'off8'), comp=[(81, 'gate16', 62), (90, 'pad', 46)], lead=(80, 'riff', 78)),
 'mugung': dict(bpm=92, k=50, m='min', ch=[0, 0, 5, 6], dr='taiko', bass=(43, 'drone'), comp=[(48, 'ost8', 58)], lead=(107, 'sparse', 88)),
 'signal': dict(bpm=128, k=60, m='min', ch=[0, 6, 5, 6], dr='four', bass=(38, 'oct8'), comp=[(80, 'arp16', 50)], lead=None),
 'snow':   dict(bpm=104, k=65, m='maj', ch=[0, 5, 3, 4], beats=3, dr='bells', bass=(32, 'one'), comp=[(8, 'waltz', 62), (48, 'pad', 40)], lead=(10, 'song', 84)),
 'five':   dict(bpm=126, k=60, m='maj', ch=[0, 5, 1, 4], dr='funk', bass=(36, 'funk'), comp=[(7, 'stab', 70), (61, 'hit', 72)], lead=(12, 'riff', 78)),
 'lunch':  dict(bpm=80, k=63, m='maj', ch=[0, 5, 3, 4], dr='lofi', bass=(32, 'one'), comp=[(4, 'roll', 62)], lead=(11, 'sparse', 58)),
 'star':   dict(bpm=116, k=62, m='maj', ch=[0, 3, 1, 4], dr='tick', bass=(45, 'two'), comp=[(45, 'arp8', 74)], lead=(12, 'song', 74)),
 'word':   dict(bpm=98, k=62, m='pen', ch=[0, 3, 0, 4], dr='janggu', bass=(43, 'one'), comp=[(107, 'arp8', 80)], lead=(75, 'song', 80)),
 'pixel':  dict(bpm=138, k=60, m='maj', ch=[0, 4, 5, 3], dr='chip', bass=(80, 'oct8'), comp=[(80, 'arp16', 46)], lead=(80, 'song', 84)),
 'pixsad': dict(bpm=84, k=57, m='min', ch=[0, 5, 3, 4], dr=None, bass=(80, 'one'), comp=[(80, 'arp8', 40)], lead=(80, 'sparse', 66)),
 'street': dict(bpm=108, k=65, m='maj', ch=[0, 5, 1, 4], sev=1, swing=1, dr='brush', bass=(32, 'walk'), comp=[(0, 'jazz', 62)], lead=(11, 'song', 74)),
 'yard':   dict(bpm=142, k=62, m='maj', ch=[0, 4, 5, 3], dr='rock', bass=(33, 'drive8'), comp=[(29, 'power', 58), (62, 'hit', 58)], lead=(81, 'riff', 64)),
 'brain':  dict(bpm=88, k=50, m='min', ch=[0, 5, 2, 6], dr='epic', bass=(43, 'drone'), comp=[(48, 'ost16', 70), (52, 'pad', 62), (61, 'pad', 48)], lead=(60, 'hero', 84)),
 'robot':  dict(bpm=112, k=60, m='maj', ch=[0, 0, 3, 4], dr='poke', bass=(58, 'oompah'), comp=[(45, 'offbeat', 74)], lead=(71, 'song', 78)),
 'world':  dict(bpm=152, k=64, m='maj', ch=[3, 4, 2, 5], dr='rock', bass=(33, 'drive8'), comp=[(27, 'arp8', 56), (48, 'pad', 48)], lead=(80, 'song', 62)),
 'island': dict(bpm=112, k=60, m='maj', ch=[0, 3, 5, 4], dr='tropic', bass=(33, 'synco'), comp=[(12, 'arp8', 70), (48, 'pad', 48)], lead=(73, 'song', 78)),
 'math':   dict(bpm=100, k=63, m='maj', ch=[3, 4, 2, 5], sev=1, dr='tick', bass=(33, 'two'), comp=[(4, 'roll', 66)], lead=(9, 'sparse', 56)),
 'chef':   dict(bpm=126, k=62, m='maj', ch=[0, 5, 1, 4], sev=1, dr='bossa', bass=(32, 'bossa'), comp=[(24, 'bossa', 74)], lead=(56, 'song', 60)),
 'guide':  dict(bpm=150, k=60, m='maj', ch=[0, 4, 0, 4], dr='polka', bass=(32, 'oompah'), comp=[(45, 'offbeat', 76)], lead=(13, 'riff', 84)),
 'calm':   dict(bpm=92, k=65, m='maj', ch=[0, 3, 5, 4], dr='lofi', bass=(33, 'two'), comp=[(4, 'roll', 60), (89, 'pad', 40)], lead=(11, 'song', 60)),
 'lessons':dict(bpm=70, k=57, m='min', ch=[0, 5, 2, 6], dr=None, bass=(43, 'drone'), comp=[(0, 'arp8', 58), (48, 'pad', 46)], lead=(0, 'sparse', 72)),
 'book':   dict(bpm=92, k=65, m='maj', ch=[0, 3, 1, 4], beats=3, dr=None, bass=(43, 'one'), comp=[(46, 'waltz', 72), (49, 'pad', 40)], lead=(73, 'song', 66)),
 'shop':   dict(bpm=122, k=57, m='mpen', ch=[0, 0, 3, 4], dr='funk', bass=(38, 'funk'), comp=[(27, 'stab', 66)], lead=(80, 'riff', 56)),
 'invent': dict(bpm=124, k=57, m='min', ch=[0, 5, 6, 0], dr='news', bass=(38, 'drive8'), comp=[(48, 'ost16', 68), (61, 'hit', 64)], lead=None),
 'myapp':  dict(bpm=94, k=61, m='min', ch=[5, 6, 0, 0], sev=1, dr='trap', bass=(38, 'sub'), comp=[(4, 'roll', 68)], lead=(12, 'sparse', 60)),
 'parking':dict(bpm=144, k=60, m='maj', ch=[0, 5, 3, 4], dr='edm', bass=(33, 'drive8'), comp=[(7, 'stab', 66), (61, 'hit', 70)], lead=(56, 'riff', 62)),
 'comfort':dict(bpm=112, k=62, m='maj', ch=[0, 3, 4, 0], dr='world', bass=(32, 'two'), comp=[(24, 'arp8', 72)], lead=(21, 'song', 62)),
}
K, SN, HH, OH, CR, CL, RIM, TOM, TB, SH, CB, WB, TRI, CONL, CONH, RD = 36, 38, 42, 46, 49, 39, 37, 45, 54, 70, 56, 76, 81, 64, 63, 51
D = {  # 16칸 무늬: (악기, 칸들, 세기)
 'edm': [(K, [0, 4, 8, 12], 118), (CL, [4, 12], 100), (HH, [2, 6, 10, 14], 86), (OH, [2, 10], 60), (TB, range(0, 16, 2), 38)],
 'four': [(K, [0, 4, 8, 12], 112), (RIM, [4, 12], 84), (HH, range(0, 16, 2), 56), (CB, [14], 34)],
 'taiko': [(41, [0, 6, 8], 110), (TOM, [3, 11], 74), (WB, [12, 14], 50)], 'bells': [(TRI, [0], 40), (SH, [4, 8], 34)],
 'funk': [(K, [0, 6, 10], 112), (SN, [4, 12], 104), (HH, range(16), 52), (TB, [4, 12], 52)], 'lofi': [(K, [0, 7, 10], 84), (RIM, [4, 12], 64), (HH, range(0, 16, 2), 34)],
 'tick': [(WB, [0, 4, 8, 12], 54), (K, [0, 8], 70), (SH, range(0, 16, 2), 34), (CL, [12], 44)], 'janggu': [(41, [0, 8], 88), (CONH, [3, 6, 11, 14], 64), (RIM, [4, 12], 44)],
 'chip': [(K, [0, 8], 104), (SN, [4, 12], 88), (HH, range(0, 16, 2), 48)], 'brush': [(RD, [0, 4, 7, 8, 12, 15], 50), (44, [4, 12], 44), (K, [0], 44)],
 'rock': [(K, [0, 6, 8], 116), (SN, [4, 12], 112), (HH, range(0, 16, 2), 74)], 'epic': [(41, [0, 3, 6, 8, 11], 118), (TOM, [12, 13, 14, 15], 96), (K, [0, 8], 110)],
 'poke': [(K, [0, 8], 80), (WB, [4, 12], 66), (SH, [2, 6, 10, 14], 40)], 'tropic': [(K, [0, 6, 8, 14], 92), (CONL, [3, 11], 66), (CONH, [6, 14], 62), (SH, range(0, 16, 2), 42), (CL, [4, 12], 54)],
 'bossa': [(K, [0, 6, 8, 14], 66), (RIM, [0, 3, 6, 10, 12], 58), (HH, range(0, 16, 2), 36)], 'polka': [(K, [0, 8], 92), (SN, [4, 12], 66), (HH, [2, 6, 10, 14], 46), (WB, [4, 12], 50)],
 'news': [(K, [0, 3, 8, 11], 108), (RIM, range(0, 16, 2), 46), (SN, [4, 12], 78), (41, [0], 90)], 'trap': [(K, [0, 7, 10], 108), (CL, [8], 94), (HH, [0, 2, 4, 6, 8, 10, 11, 12, 14, 15], 48)],
 'world': [(CONL, [0, 6, 10], 80), (CONH, [3, 4, 12, 14], 66), (TB, [4, 12], 56), (SH, range(0, 16, 2), 38), (K, [0, 8], 74)],
}
def make(name, s, out, secs=76):
    r = random.Random(name); TPB = 480; st = TPB // 4; beats = s.get('beats', 4); n16 = beats * 4; sc = P[s['m']]; L = len(sc); ev = []
    def pit(d, base): return base + sc[d % L] + 12 * (d // L)
    def note(ch, t, p, v, ln):
        sw = st * 0.55 if s.get('swing') and (t // st) % 4 == 2 else 0; t = int(t + sw + r.randint(0, 6)); v = max(1, min(127, int(v + r.randint(-6, 6)))); ev.append((t, 1, ch, p, v)); ev.append((int(t + max(30, ln)), 0, ch, p, 0))
    bars = int(secs / (60 / s['bpm'] * beats)) + 1; k = s['k']; full = s['m'] in ('maj', 'min')
    def chord(i): d = s['ch'][i % 4]; t = [d, d + 2, d + 4] if full else [d, d + 2, d + 3]; return t + ([d + 6] if s.get('sev') else [])
    prog = {}; ch = 0
    for b in range(bars):
        t0 = b * n16 * st; c = chord(b); q = b % 8; lift = b % 16 >= 8
        if s.get('dr'):
            for (ins, cells, v) in D[s['dr']]:
                for x in cells:
                    if x < n16 and not (b < 1 and ins in (SN, CL)): note(9, t0 + x * st, ins, v, st)
            if q == 7: [note(9, t0 + (n16 - 4 + i) * st, SN if s['dr'] in ('rock', 'funk', 'edm', 'chip', 'news') else TOM, 60 + i * 12, st) for i in range(4)]
            if q == 0 and b and s['dr'] in ('rock', 'funk', 'edm', 'epic', 'news', 'four'): note(9, t0, CR, 92, st * 8)
        bi, how = s['bass']; prog[0] = bi; root = pit(c[0], k - 24); root = root + 12 if root < 32 else root; five = root + 7
        B = {'off8': [(x, root, 1.6) for x in (2, 6, 10, 14)], 'drone': [(0, root, n16)], 'oct8': [(x, root + (12 if x % 4 == 2 else 0), 1.5) for x in range(0, n16, 2)], 'one': [(0, root, n16 * .9)], 'two': [(0, root, 6), (8, five, 6)], 'funk': [(0, root, 2), (3, root, 1), (6, root + 12, 1), (8, five, 2), (11, root + 10, 1), (14, root + 12, 1)],
             'walk': [(0, root, 3.6), (4, pit(c[1], k - 24), 3.6), (8, five, 3.6), (12, pit(chord(b + 1)[0], k - 24) + 1, 3.6)], 'drive8': [(x, root, 1.7) for x in range(0, n16, 2)], 'oompah': [(0, root, 2.5), (8, five - 12 if five - 12 > 30 else five, 2.5)], 'synco': [(0, root, 3), (6, five, 2), (8, root + 12, 2), (14, five, 2)], 'bossa': [(0, root, 5), (6, five, 2), (8, five, 5), (14, root, 2)], 'sub': [(0, root, 6), (7, root, 2), (10, root, 5)]}[how]
        for x, p, ln in B:
            if x < n16: note(0, t0 + x * st, p, 92, ln * st)
        for j, (ci, how, v) in enumerate(s['comp']):
            cc = 1 + j; prog[cc] = ci; ps = [pit(d, k) for d in c]; ps = [p - 12 if p > k + 14 else p for p in ps]
            if how == 'pad': [note(cc, t0, p, v, n16 * st * .97) for p in ps]
            elif how in ('arp8', 'arp16', 'gate16', 'ost8', 'ost16'):
                stp = 2 if '8' in how else 1; pat = [0, 1, 2, 1] if 'arp' in how else [0, 0, 1, 0, 2, 0, 1, 0]
                for i, x in enumerate(range(0, n16, stp)):
                    if how == 'gate16': [note(cc, t0 + x * st, p, v + (14 if x % 4 == 2 else 0), st * .7) for p in ps] if x % 4 else None
                    else: note(cc, t0 + x * st, ps[pat[i % len(pat)] % len(ps)] + (12 if 'arp' in how and i % 8 == 6 else 0), v + (10 if x % 4 == 0 else 0), stp * st * (.9 if 'ost' in how else 1.5))
            elif how == 'waltz': [note(cc, t0 + x * st, p, v - 6, 3.4 * st) for x in (4, 8) for p in ps[1:]]; note(cc, t0, ps[0], v, 4 * st)
            elif how == 'stab': [note(cc, t0 + x * st, p, v, st * .8) for x in (2, 5, 10, 13) for p in ps]
            elif how == 'hit': [note(cc, t0 + x * st, p, v, st * 1.6) for x in ((0, 3) if b % 2 == 0 else (12, 14)) for p in ps] if b >= 2 else None
            elif how == 'roll': [note(cc, t0 + (x * st) + i * 26, p, v, 7 * st) for x in (0, 10) for i, p in enumerate(ps)]
            elif how == 'jazz': [note(cc, t0 + x * st, p, v, 1.6 * st) for x in ((0, 6) if b % 2 else (2, 10)) for p in ps]
            elif how == 'power': [note(cc, t0 + x * st, p, v, 1.5 * st) for x in range(0, n16, 2) for p in (ps[0] - 12, ps[0] - 5)]
            elif how == 'offbeat': [note(cc, t0 + x * st, p, v, st) for x in (4, 12) for p in ps]
            elif how == 'bossa': [note(cc, t0 + x * st, p, v, 1.8 * st) for x in (0, 3, 6, 10, 13) for p in ps]
        if s['lead'] and b >= (2 if s['lead'][1] != 'hero' else 4):
            li, how, v = s['lead']; prog[5] = li; m = random.Random(f'{name}{b % 4}{int(lift)}'); hi = k + 12
            if how == 'sparse': cells = [(0, 6), (10, 4)] if b % 2 == 0 else [(4, 8)]
            elif how == 'riff': cells = [(0, 2), (3, 1.5), (6, 2), (10, 1.5), (12, 3)] if b % 2 == 0 else [(0, 2), (3, 1.5), (6, 5)]
            elif how == 'hero': cells = [(0, 10), (12, 4)]
            else: cells = m.choice([[(0, 4), (4, 2), (6, 2), (8, 6)], [(0, 6), (6, 2), (8, 4), (12, 4)], [(0, 2), (2, 2), (4, 4), (8, 8)]]) if beats == 4 else m.choice([[(0, 8), (8, 4)], [(0, 4), (4, 4), (8, 4)]])
            d = c[m.randrange(3)] + (L // 2 if lift else 0)
            for i, (x, ln) in enumerate(cells):
                if x % 8 == 0: d = min((a for o in (0, L) for a in [z + o for z in c]), key=lambda z: abs(z - d) + m.random())
                note(5, t0 + x * st, pit(d, hi if how != 'hero' else k), v + (8 if x == 0 else 0), ln * st * .92); d += m.choice([-1, 1, 1, -2, 2]); d = max(0, min(L + 5, d))
    mid = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s['bpm'])))
    for c0, p in prog.items(): tr.append(mido.Message('program_change', channel=c0, program=p)); tr.append(mido.Message('control_change', channel=c0, control=91, value=46)); tr.append(mido.Message('control_change', channel=c0, control=10, value=[64, 40, 88, 64, 64, 70][c0]))
    ev.sort(key=lambda e: (e[0], e[1])); last = 0
    for t, on, c0, p, v in ev: tr.append(mido.Message('note_on' if on else 'note_off', channel=c0, note=max(0, min(127, p)), velocity=v, time=t - last)); last = t
    mid.save(f'{out}/{name}.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.55', '-r', '44100', '-F', f'{out}/{name}.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{out}/{name}.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); os.remove(f'{out}/{name}.mid')
out = sys.argv[1] + '/work/music'; os.makedirs(out, exist_ok=True)
for n in sys.argv[2:] or S: make(n, S[n], out); print(n, end=' ', flush=True)
