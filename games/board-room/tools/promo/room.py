# 26번: 카드 그림 96장 + 다른 편의 놀이 장면을 이어 raw/room.mp4 를 만들어요
import json, subprocess, glob, os; from PIL import Image, ImageDraw
D = json.load(open('voice/dur.json')); V = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./plan.cjs').room))"])); W, H, F = 1000, 1140, 30
least = [2.6, 2.2, 2.2, 1.5, 1.5, 1.5, 1.7, 3.2]; marks = []; n = 0
for k in range(8): d = round(max(least[k], D[f'room_{k}'] + .3) * F); marks.append([k, n / F, (n + d) / F]); n += d
ids = sorted(os.path.basename(f)[:-4] for f in glob.glob('../cards/*.png')); assert len(ids) == 96, len(ids)
C = [Image.open(f'../cards/{i}.png').convert('RGB') for i in ids]
def cell(im, s):
    w, h = im.size; a = im.crop(((w - h) // 2, 0, (w + h) // 2, h)).resize((s, s), Image.LANCZOS); m = Image.new('L', (s * 2, s * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, s * 2 - 1, s * 2 - 1), s // 5, fill=255); return a, m.resize((s, s), Image.LANCZOS)
BG = '#8A5A34'; wall = Image.new('RGB', (4 * 330 + 10, 24 * 330), BG)
for i, c in enumerate(C): a, m = cell(c, 310); wall.paste(a, (10 + (i % 4) * 330, 10 + (i // 4) * 330), m)
S = 109; al = Image.new('RGB', (W, H), BG); X0 = (W - 8 * (S + 13) + 13) // 2; Y0 = (H - 12 * (S - 24 + 9) + 9) // 2; s2 = 85
pos = [(int((W - 8 * 96 + 11) / 2) + (i % 8) * 96, int((H - 12 * 93 + 8) / 2) + (i // 8) * 93) for i in range(96)]; small = [cell(c, s2) for c in C]
SC = [('yut', 2, 0.6), ('maze', 5, 0), ('light', 1, .6), ('island', 3, 0), ('yut', 6, 0.2), ('town', 5, 0)]
def clip(nm, k, off, dur):
    t = json.load(open(f'raw/{nm}.json'))['marks'][k][1] + off; b = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', f'raw/{nm}.mp4', '-t', f'{dur + .2:.3f}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); z = W * H * 3; return [b[i * z:(i + 1) * z] for i in range(len(b) // z)]
out = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', 'raw/room.mp4'], stdin=subprocess.PIPE); T = []
def seg(k): return round((marks[k][2] - marks[k][1]) * F)
N = seg(0)
for i in range(N): y = int(i / N * 2600); out.stdin.write(wall.crop((165, y, 1165, y + H)).tobytes())
N = seg(1); big = [c.crop((60, 0, 900, 600)) for c in C]
for i in range(N):  # 점점 빨라지며 한 장씩
    u = i / N; q = int(1 + 2.2 * u * 2 + 26 * max(0, u - .35) ** 1.6); im = Image.new('RGB', (W, H), BG); a, m = cell(C[(q * 7) % 96], 860); im.paste(a, (70, 140), m); out.stdin.write(im.tobytes())
N = seg(2); im = Image.new('RGB', (W, H), BG); d = 0
for i in range(N):
    z = min(96, int(96 * i / (N * .55)) + 4)
    while d < z: a, m = small[d]; im.paste(a, pos[d], m); d += 1
    out.stdin.write(im.tobytes())
for (nm, j, off), k, dur in [(SC[0], 3, seg(3)), (SC[1], 4, seg(4)), (SC[2], 5, seg(5)), (SC[3], 6, seg(6)), (SC[4], 7, seg(7) // 2), (SC[5], 8, seg(7) - seg(7) // 2)]:
    f = clip(nm, j, off, dur / F); [out.stdin.write(f[min(i, len(f) - 1)]) for i in range(dur)]
out.stdin.close(); out.wait(); json.dump({'W': W, 'H': H, 'n': n, 'marks': marks, 'taps': [], 'shouts': []}, open('raw/room.json', 'w')); print(n / F)
