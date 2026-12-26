# look.py 이름… → t/<이름>.png : 자막마다 끝나기 직전 한 장 + 끝 화면
import sys, json, subprocess; from PIL import Image; import io
for n in sys.argv[1:]:
    R = json.load(open(f'raw/{n}.json')); T = [m[2] - .15 for m in R['marks']] + [R['n'] / 30 + 2.5]; W = 250; H = 444; o = Image.new('RGB', (W * len(T), H))
    for i, t in enumerate(T):
        b = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', f'out/{n}_v.mp4', '-frames:v', '1', '-vf', f'scale={W}:{H}', '-f', 'image2pipe', '-c:v', 'png', '-']); o.paste(Image.open(io.BytesIO(b)), (i * W, 0))
    o.save(f't/{n}.png'); print(n, o.size)
