# 목소리가 다 된 영상을 차례로 뽑기: render.sh id…
cd "$(dirname "$0")/../3d"; : "${WORK:?WORK=작업 폴더를 정해 주세요}"; PYTHON=${PYTHON:-python3}
for i in "$@"; do
  J=$WORK/check_$i.json; node --no-warnings -e "import('./units/index.js').then(({say})=>{const c=require('crypto'),fs=require('fs');say('$i').forEach((s,si)=>{const t=s.map(z=>z[1]),k='$i'+'_'+si+'_'+c.createHash('sha1').update(t.join(' ')).digest('hex').slice(0,8);if(!fs.existsSync('$WORK/voice2/'+k+'.ok'))console.log(k)})})" > $J 2>&1
  if [ -s $J ]; then echo "건너뜀 $i: $(tr '\n' ' ' < $J)"; continue; fi
  JOBS=3 WORK=$WORK FONTS=$FONTS PYTHON=$PYTHON node --no-warnings build3d.mjs $i > $WORK/r_$i.log 2>&1 && echo "완성 $i $(date +%H:%M)" || echo "오류 $i: $(tail -c 300 $WORK/r_$i.log)"
done; echo 모두끝
