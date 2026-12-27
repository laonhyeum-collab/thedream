# 여러 편 목소리를 네 편씩 묶어서: voices.sh 목록파일 (한 줄에 id 하나. 도는 동안 줄을 더 적어도 되고, END 를 적으면 끝나요)
cd "$(dirname "$0")/../3d"; : "${WORK:?WORK=작업 폴더를 정해 주세요}"; PYTHON=${PYTHON:-python3}; n=1
while true; do ids=$(sed -n "${n},$((n+3))p" "$1" | grep -v '^END$' | tr '\n' ' '); c=$(echo $ids | wc -w)
[ "$c" = 0 ] && { grep -q '^END$' "$1" && break; sleep 10; continue; }
node --no-warnings -e "import('./units/index.js').then(({default:U,say})=>{const c=require('crypto');require('fs').writeFileSync('$WORK/v4.json',JSON.stringify('$ids'.trim().split(' ').flatMap(i=>say(i).map((s,si)=>{const t=s.map(z=>z[1]);return{key:i+'_'+si+'_'+c.createHash('sha1').update(t.join(' ')).digest('hex').slice(0,8),texts:t}}))))})"
TURNS=${TURNS:-3} $PYTHON -u ../tts.py $WORK/v4.json $WORK/voice2 > $WORK/v4_$n.log 2>&1; echo "목소리 $ids $? $(date +%H:%M) $(grep -a '확인 필요' $WORK/v4_$n.log | tr '\n' ' ')"; n=$((n+c)); done; echo 모두끝
