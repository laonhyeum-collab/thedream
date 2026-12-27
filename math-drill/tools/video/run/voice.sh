# 한 편씩 목소리: voice.sh id… (이미 된 것은 건너뜀)
cd "$(dirname "$0")/../3d"; : "${WORK:?WORK=작업 폴더를 정해 주세요}"; PYTHON=${PYTHON:-python3}
for i in "$@"; do node --no-warnings -e "import('./units/index.js').then(({default:U,say})=>{const c=require('crypto'),SAY=require('../say.js'),l=U['$i']?say('$i'):SAY['$i'];require('fs').writeFileSync('$WORK/v1_$i.json',JSON.stringify(l.map((s,si)=>{const t=s.map(z=>z[1]);return{key:'$i'+'_'+si+'_'+c.createHash('sha1').update(t.join(' ')).digest('hex').slice(0,8),texts:t}})))})"
$PYTHON -u ../tts.py $WORK/v1_$i.json $WORK/voice2 > $WORK/v1_$i.log 2>&1; echo "목소리 $i $? $(date +%H:%M) $(grep -a '확인 필요' $WORK/v1_$i.log | tr '\n' ' ')"; done; echo 모두끝
