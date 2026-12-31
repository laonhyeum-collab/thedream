# 목소리 발음 검사: WORK=… PYTHON=… bash hear.sh <id>  (받아쓰기 점수가 낮은 문장과, 표준 발음과 다른 낱말을 보여 줘요)
cd "$(dirname "$0")"; node --no-warnings voice.mjs $1 | $PYTHON -c "
import json,sys; J=json.load(sys.stdin); json.dump([[f\"{sys.argv[1]}/voice2/{j['key']}_{k}_s.wav\",t] for j in J for k,t in enumerate(j['texts'])],open(f'{sys.argv[1]}/ph_{sys.argv[2]}.json','w'),ensure_ascii=False)
for j in J:
  s=open(f\"{sys.argv[1]}/voice2/{j['key']}.ok\").read(); print('받아쓰기',j['key'],s) if float(s)<.95 else 0" $WORK $1; $PYTHON -W ignore ../phone.py $WORK/ph_$1.json 2>/dev/null
