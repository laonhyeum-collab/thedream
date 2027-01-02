#!/bin/bash
# 앱 하나 찍기(app.cjs). S=작업폴더 APP=앱폴더 [WIDE=1 가로] bash film.sh star2 : KN(기본 3) 구간을 동시에 찍어 프레임으로 이어요. DRAFT=1 이면 반 크기
cd "$(dirname "$0")"; N=$1; export PLAN=./$N.cjs; O=$S/cine; B=$N; N=$N${WIDE:+h}; mkdir -p $O/raw; END=$(node -e "console.log(Math.round((require('./$B.cjs').T.at(-1)+1)*30))"); K=${KN:-3}; D=$S/work/frames/$N; mkdir -p $D
cd ../..; while [ -z "$DRAFT" ] && [ ! -f $S/work/voice/$B.json ]; do python3 lens.py $S $B >/dev/null; [ -f $S/work/voice/$B.json ] || sleep 15; done   # 목소리 길이가 없으면 기다려요(어림값으로 찍지 않기); cd board/cine
for i in $(seq 0 $((K-1))); do PART=_$i FROM=$((END*i/K)) TO=$((END*(i+1)/K)) node app.cjs > $O/$N.$i.log 2>&1 & done; wait; cat $O/$N.?.log
find $D -name '*.jpg' -delete; for i in $(seq 0 $((K-1))); do ffmpeg -y -v error -i $O/raw/${N}_$i.mp4 -q:v 2 -start_number $((END*i/K)) $D/%05d.jpg & done; wait
n=$(ls $D | grep -c jpg); node -e "const p=require('./$B.cjs');require('fs').writeFileSync('$D/meta.json',JSON.stringify({n:$n,w:p.w,h:p.h,fps:30,marks:{},key:p.key}))"; echo "$N $n장 / $END"
