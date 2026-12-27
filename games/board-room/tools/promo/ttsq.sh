# 목소리 묶음을 번호 차례로 이어서: 새 jobsN.json 이 생기면 집어 가요. 05:25(한국)부터는 새 묶음을 시작 안 해요
export TURNS=2 VOICE=$PWD/voice_ref/선생님.wav THREADS=4; n=$1
while pgrep -f 'tts.py jobs' > /dev/null; do sleep 3; done
while :; do h=$(TZ=Asia/Seoul date +%H%M); [ $h -ge 0525 ] && break; if [ -e jobs$n.json ]; then touch tts$n.log; ../py3/bin/python tts.py jobs$n.json voice > tts$n.log 2>&1; echo "끝 $n $h"; n=$((n+1)); else sleep 10; fi; done
