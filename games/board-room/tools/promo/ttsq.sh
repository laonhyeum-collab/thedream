# 목소리 묶음을 적은 번호 차례로 이어서. 05:25(한국)부터는 새 묶음을 시작 안 해요. 받아 둔 모델만 써요
export HF_HUB_OFFLINE=1 TURNS=2 VOICE=$PWD/voice_ref/선생님.wav THREADS=4
for n in "$@"; do while pgrep -f 'tts.py jobs' > /dev/null; do sleep 3; done; h=$(TZ=Asia/Seoul date +%H%M); [ $h -ge 0525 ] && [ $h -lt 2300 ] && break; touch tts$n.log; ../py3/bin/python tts.py jobs$n.json voice > tts$n.log 2>&1; echo "끝 $n $(TZ=Asia/Seoul date +%H%M)"; done
