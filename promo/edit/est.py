"""녹음 전에는 글자 수로 어림한 길이를, 녹음한 것은 진짜 길이를 dur.json 에 적어요."""
import json, os, sys, soundfile as sf
S = sys.argv[1]; L = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/lines.json')); d = {}
for k, (v, t) in L.items():
    f = f'{S}/work/voice/{k}.wav'; d[k] = round(sf.info(f).duration, 3) if os.path.exists(f) else round(len(t) / 6.6 + .3, 2)
json.dump(d, open(f'{S}/work/voice/dur.json', 'w')); print(len(d), round(sum(d.values())), '초')
