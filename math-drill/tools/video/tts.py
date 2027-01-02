"""영상의 목소리를 만들어요. 쓰는 법: python3 tts.py 일감.json 폴더
일감 = [{"key": 장면 이름, "texts": [문장, …]}]  →  폴더/<key>_0.wav, _1.wav … (문장마다 한 파일)
한 장면을 통째로 말하게 한 뒤 문장 사이 쉬는 곳에서 잘라요(문장마다 따로 만들면 말이 뚝뚝 끊겨요).
다 만들면 받아쓰기로 다시 들어 보고, 대본과 많이 다르면 다시 만들어요. 준비: pip install qwen-tts faster-whisper soundfile pyworld "setuptools<81"
"""
import difflib, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ending
import librosa, numpy as np, soundfile as sf, torch
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel

# 본보기 목소리(voice/선생님.wav: 「친절하고 강약이 분명한 선생님」으로 새로 만든 AI 목소리, 실제 사람 아님)를 모든 영상이 똑같이 써요. 중학 영상의 남학생 편은 voice/남학생.wav(같은 문장을 읽은 새 AI 목소리)
VOICE = os.environ.get('VOICE', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice', '선생님.wav'))
VOICE_TEXT = '음수를 곱하거나 음수로 나누면, 부등호의 방향이 반대로 바뀌어요. 이게 가장 중요해요. 왜 그런지, 수직선에서 차근차근 확인해 볼게요.'
torch.set_num_threads(int(os.environ.get('THREADS', '4')))
jobs, out = json.load(open(sys.argv[1])), sys.argv[2]
os.makedirs(out, exist_ok=True)
if jobs and 'VOICE' not in os.environ and jobs[0].get('voice'): VOICE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice', jobs[0]['voice'] + '.wav')  # 일감 하나는 한 목소리
jobs = [j for j in jobs if not os.path.exists(f"{out}/{j['key']}.ok")]
if not jobs: sys.exit()
def local(name):   # 이미 받아 둔 모델이 있으면 인터넷에 묻지 않고 그대로 써요
    from huggingface_hub import snapshot_download
    try: return snapshot_download(name, local_files_only=True)
    except Exception: return name
tts = Qwen3TTSModel.from_pretrained(local('Qwen/Qwen3-TTS-12Hz-1.7B-Base'), device_map='cpu', dtype=torch.bfloat16)
like = tts.create_voice_clone_prompt(ref_audio=VOICE, ref_text=VOICE_TEXT)
ear = WhisperModel(local('deepdml/faster-whisper-large-v3-turbo-ct2'), device='cpu', compute_type='int8', cpu_threads=4)

DIG = '영일이삼사오육칠팔구'
def num(s):  # 받아쓰기의 숫자를 한글로
    def f(m):
        n = m[0]
        if len(n) > 1 and n[0] == '0' or len(n) > 5: return ''.join(DIG[int(c)] for c in n)
        r, v = '', int(n)
        if v == 0: return '영'
        if v >= 10000: r += ('' if v // 10000 == 1 else DIG[v // 10000]) + '만'; v %= 10000
        for u, k in ((1000, '천'), (100, '백'), (10, '십')):
            if v >= u: r += ('' if v // u == 1 else DIG[v // u]) + k; v %= u
        return r + (DIG[v] if v else '')
    return re.sub(r'\d+', f, s)
NAT = [('서른', '삼십'), ('마흔', '사십'), ('쉰', '오십'), ('스물', '이십'), ('스무', '이십'), ('하나', '일'), ('다섯', '오'), ('여섯', '육'), ('일곱', '칠'), ('여덟', '팔'), ('아홉', '구'), ('셋', '삼'), ('넷', '사'), ('둘', '이'), ('열', '십')]
NAT += [(a + u, b + u) for a, b in (('한', '일'), ('두', '이'), ('세', '삼'), ('네', '사')) for u in ('개', '명', '칸', '장', '자리', '번', '마리', '배', '묶음', '조각', '칸', '송이', '가지', '살', '시간', '시', '줄', '병', '자루', '도막', '사람', '층', '판', '권', '대')]
def norm(s):
    s = re.sub(r'(?<=\d)\s*x\s*(?=\d)', '×', re.sub(r'(?<=[\da-z])\s*-\s*(?=\d)', '빼기', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', s.lower()).replace('root', '루트').replace('±', '플러스마이너스').replace('√', '루트').replace('예요', '에요'))).replace('목세', '몫의').replace('목쎄', '몫의').replace('절대값', '절댓값').replace('샘돌', '셈돌').replace('샘도를', '셈돌을').replace('나노셈', '나눗셈').replace('더셈', '덧셈').replace('동료왕', '동류항').replace('동요항', '동류항').replace('상수왕', '상수항').replace('4분면', '사분면').replace('사본면', '사분면').replace('자표', '좌표').replace('짝수계', '짝수 개').replace('홀수계', '홀수 개')   # 받아쓰기가 곱하기를 x로 적을 때
    for a, b in (('km', '킬로미터'), ('cm²', '제곱센티미터'), ('m²', '제곱미터'), ('cm³', '세제곱센티미터'), ('m³', '세제곱미터'), ('mm', '밀리미터'), ('cm', '센티미터'), ('%', '퍼센트'), ('°', '도'), ('√', '루트'), ('p', '피'), ('q', '큐'), ('x', '엑스'), ('y', '와이'), ('a', '에이'), ('b', '비'), ('f', '에프'), ('=', '는'), ('+', '더하기'), ('-', '마이너스'), ('−', '마이너스'), ('×', '곱하기'), ('÷', '나누기'), ('²', '제곱'), ('³', '세제곱')): s = s.replace(a, b)
    s = re.sub(r'[^가-힣]', '', num(s))
    # 받아쓰기는 「하나, 둘」을 「1, 2」로 적어요 → 양쪽을 같은 말로 맞춰서 비교
    for a, b in NAT: s = s.replace(a, b)
    return s

# 목소리가 자꾸 틀리게 읽는 말은 소리 나는 대로 적어 줘요 (자막과 받아쓰기 비교는 원래 글 그대로)
READ = [('몫이', '목씨'), ('몫의', '목쎄'), ('몫은', '목쓴'), ('몫에', '목쎄'), ('몫을', '목쓸'), ('몫', '목'), ('값이', '갑씨'), ('값은', '갑쓴'), ('값을', '갑쓸'), ('값의', '갑쎄'), ('값에', '갑쎄'),
        ('쌓을', '싸을'), ('않으면', '아느면'), ('끝없이', '끄덥씨'), ('끝없는', '끄덤는'), ('끝없던', '끄덥떤'), ('여덟에', '여덜베'), ('여덟을', '여덜블'), ('짚으', '지프'), ('같으면', '가트면'), ('동류항', '동뉴항'), ('차식에', '차시게'), ('합이에요', '하비에요')]
def speak(s):
    for a, b in READ: s = s.replace(a, b)
    return s

def heard(w, sr, texts):  # 받아쓰기의 단어 시각으로 문장이 바뀌는 때(초) 찾기 — 못 찾으면 None
    segs = ear.transcribe(librosa.resample(np.asarray(w, dtype=np.float32), orig_sr=sr, target_sr=16000), language='ko', beam_size=1, word_timestamps=True)[0]
    H = [(c, x.start + (x.end - x.start) * i / len(n), x.start + (x.end - x.start) * (i + 1) / len(n)) for s in segs for x in s.words for n in [norm(x.word)] for i, c in enumerate(n)]
    T = [norm(t) for t in texts]; blocks = [b for b in difflib.SequenceMatcher(None, ''.join(T), ''.join(h[0] for h in H), autojunk=False).get_matching_blocks() if b.size]
    res, c = [], 0
    for t in T[:-1]:
        c += len(t); before = [(b.b + min(b.size, c - b.a) - 1, c - min(b.a + b.size, c)) for b in blocks if b.a < c]; after = [(b.b + max(0, c - b.a), max(b.a, c) - c) for b in blocks if b.a + b.size > c]
        if not before or not after or before[-1][1] > 4 or after[0][1] > 4: return None
        res.append((H[before[-1][0]][2] + H[after[0][0]][1]) / 2)
    return res

def cut(w, sr, texts):  # 문장 수만큼 자르기: 쉬는 곳 가운데 글자 수로 어림한 자리에 가깝고 긴 곳
    h = int(sr * .01); e = np.array([np.sqrt(np.mean(w[i:i + h] ** 2)) for i in range(0, len(w) - h, h)]); q = e < max(.004, .04 * np.percentile(e, 95))
    gaps, i = [], 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= 12 and i > 0 and j < len(q): gaps.append(((i + j) / 2, j - i))
            i = j
        else: i += 1
    voice = np.flatnonzero(~q); a, b = voice[0], voice[-1]; L = [len(re.sub(r'[^가-힣]', '', t)) + 2.5 * len(re.findall(r'[,.!?]', t)) for t in texts]
    want = [a + (b - a) * sum(L[:k]) / sum(L) for k in range(1, len(L))]; at = heard(w, sr, texts) if len(texts) > 1 else None; pull = .45; best = {-1: (0, [])}
    if at: want, pull = [x * 100 for x in at], 2
    for k, x in enumerate(want):
        nxt = {}
        for g, (pos, n) in enumerate(gaps):
            c = [(v + min(n, 80) - abs(pos - x) * pull, p + [g]) for last, (v, p) in best.items() if last < g]
            if c: nxt[g] = max(c)
        best = nxt
    if not best: return None
    g = max(best.values())[1]; edge = [max(0, a - 5)] + [gaps[k][0] for k in g] + [min(len(e), b + 12)]
    if any(gaps[k][1] < 18 for k in g): return None
    return [w[int(edge[k] * h):int(edge[k + 1] * h)] for k in range(len(texts))]

def rests(text, c, sr):  # 쉬는 곳마다 [시작, 끝, 말] → 말투를 다듬을 때 써요 (ending.py)
    P = ending.pieces(text); at = heard(c, sr, P) if len(P) > 1 else []; n = len(c) / sr
    return [[0, n, P[-1]]] if at is None else [[float(a), float(b), p] for a, b, p in zip([0] + at, at + [n], P)]

def score(texts, clips, sr):  # 받아 적어서 대본과 비교
    low, said = 1, []
    for t, c in zip(texts, clips):
        h = ''.join(s.text for s in ear.transcribe(librosa.resample(np.asarray(c, dtype=np.float32), orig_sr=sr, target_sr=16000), language='ko', beam_size=1)[0])
        r = difflib.SequenceMatcher(None, norm(t), norm(h), autojunk=False).ratio(); said.append((round(r, 2), h.strip())); low = min(low, r)
    return low, said
def done(j):
    if best[j['key']][0] >= .93: open(f"{out}/{j['key']}.ok", 'w').write(str(best[j['key']][0]))

best = {}
for j in jobs:  # 만들다 멈춘 것이 있으면 다시 들어 보고 이어서
    fs = [f"{out}/{j['key']}_{k}.wav" for k in range(len(j['texts']))]
    if all(map(os.path.exists, fs)):
        a = [sf.read(f) for f in fs]; low, said = score(j['texts'], [x[0] for x in a], a[0][1]); best[j['key']] = (low,); print(j['key'], '이어서', round(low, 2), said, flush=True); done(j)
        if low < .93:  # 말은 맞는데 자른 자리만 틀렸을 때: 다시 이어 붙여 새로 자르기
            sr = a[0][1]; clips = cut(np.concatenate([x[0] for x in a]), sr, j['texts'])
            if clips:
                low2, said = score(j['texts'], clips, sr); print(j['key'], '다시 자름', round(low2, 2), said, flush=True)
                if low2 > low:
                    best[j['key']] = (low2,)
                    for f, c, t in zip(fs, clips, j['texts']): sf.write(f, c, sr); json.dump(rests(t, c, sr), open(f[:-4] + '.json', 'w'), ensure_ascii=False)
                    done(j)
for turn in range(int(os.environ.get('TURNS', '4'))):
    todo = [j for j in jobs if best.get(j['key'], (0,))[0] < .93]
    todo.sort(key=lambda j: len(' '.join(j['texts'])))  # 길이가 비슷한 것끼리
    for i in range(0, len(todo), 4):
        part = todo[i:i + 4]; torch.manual_seed(int(os.environ.get('SEED', '11')) + turn)
        ws, sr = tts.generate_voice_clone(text=[speak(' '.join(j['texts'])) for j in part], language=['Korean'] * len(part), voice_clone_prompt=like * len(part), temperature=.8,
                                            max_new_tokens=int(max(len(' '.join(j['texts'])) for j in part) * 3.2) + 40)  # 끝없이 말하지 않게
        for j, w in zip(part, ws):
            clips = cut(w, sr, j['texts'])
            if not clips: print(j['key'], turn, '문장 사이를 못 찾음', flush=True); continue
            low, said = score(j['texts'], clips, sr)
            print(j['key'], turn, round(low, 2), said, flush=True)
            if low > best.get(j['key'], (0,))[0]:
                best[j['key']] = (low,)
                for k, c in enumerate(clips):
                    sf.write(f"{out}/{j['key']}_{k}.wav", c, sr); json.dump(rests(j['texts'][k], c, sr), open(f"{out}/{j['key']}_{k}.json", 'w'), ensure_ascii=False)
                done(j)
for j in jobs:
    low = best.get(j['key'], (0,))[0]
    if low >= .8: open(f"{out}/{j['key']}.ok", 'w').write(str(low))
    if low < .93: print('확인 필요', j['key'], round(low, 2), flush=True)
