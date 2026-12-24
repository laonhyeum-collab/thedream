"""대사 녹음: lines.json 의 한 줄씩 본보기 목소리로 읽고, 받아쓰기로 다시 들어 대본과 다르면 다시 만들어요.  python say.py 작업폴더 [앞글자…]"""
import sys, os, re, json, difflib, warnings; warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf, librosa, torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel
S = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(HERE + '/lines.json')); O = f'{S}/work/voice'; os.makedirs(O, exist_ok=True); torch.set_num_threads(int(os.environ.get('THREADS', '4')))
src = open(HERE + '/../../math-drill/tools/video/tts.py').read(); exec(src[src.index("DIG = '"):src.index('def heard')])
TEMPO = {'hype': 1.12, 'caster': 1.12, 'quiz': 1.08, 'news': 1.1, 'teller': 1.04, 'docu': 1.0}
tts = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.bfloat16); ear = WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2', device='cpu', compute_type='int8', cpu_threads=4); like = {}
todo = {}
for k, (v, t) in L.items():
    f = f'{O}/{k}.wav'; old = f'{O}/{k}.txt'
    if (os.path.exists(f) and os.path.exists(old) and open(old).read() == t) or (len(sys.argv) > 2 and not k.startswith(tuple(sys.argv[2:]))): continue
    todo.setdefault(v, []).append((k, t))
def clean(w, sr):
    # 앞뒤 빈 곳은 자르고, 안쪽의 긴 쉼은 0.38초까지만
    w = np.asarray(w, 'float32'); w, _ = librosa.effects.trim(w, top_db=36); iv = librosa.effects.split(w, top_db=38, frame_length=1024, hop_length=256); out = []
    for i, (x, y) in enumerate(iv):
        out.append(w[x:y]); g = (iv[i + 1][0] - y) if i + 1 < len(iv) else 0; out.append(w[y:y + min(g, int(.38 * sr))])
    return np.concatenate(out) if out else w
N = int(os.environ.get('BATCH', '8')); han = lambda t: len(re.sub('[^가-힣]', '', t))
for v, items in todo.items():
    like[v] = tts.create_voice_clone_prompt(ref_audio=f'{S}/voices/{v}.wav', ref_text=open(f'{S}/voices/{v}.txt').read().strip()); items.sort(key=lambda x: han(x[1])); best = {}; left = items
    for a in range(4):
        again = []
        for j in range(0, len(left), N):
            B = left[j:j + N]; torch.manual_seed(100 + a); W, sr = tts.generate_voice_clone(text=[t for _, t in B], language=['Korean'] * len(B), voice_clone_prompt=like[v], max_new_tokens=int(60 + max(han(t) for _, t in B) * 5), temperature=.75)
            for (k, t), w in zip(B, W):
                w = clean(w, sr); got = ''.join(s.text for s in ear.transcribe(librosa.resample(w, orig_sr=sr, target_sr=16000), language='ko', beam_size=2)[0]); r = difflib.SequenceMatcher(None, norm(t), norm(got), autojunk=False).ratio(); pace = han(t) / (len(w) / sr); sc = r - (.15 if not 3.4 < pace < 9.5 else 0)
                if k not in best or sc > best[k][0]:
                    best[k] = (sc, w, got, pace); f = f'{O}/{k}.wav'; sf.write(f, w / max(1e-6, np.abs(w).max()) * .9, sr); os.system(f'ffmpeg -y -loglevel error -i {f} -af atempo={TEMPO[v]} -ar 44100 {f}.t.wav && mv {f}.t.wav {f}'); open(f'{O}/{k}.txt', 'w').write(t)
                if best[k][0] <= .955: again.append((k, t))
                print(('' if best[k][0] > .93 else '★ ') + f'{k} {best[k][0]:.2f} {best[k][3]:.1f}자/초 | {best[k][2].strip()}', flush=True)
        left = again
        if not left: break
print('녹음 끝')
