#!/bin/bash
# S=작업폴더 APP=보드게임앱폴더 bash shoot.sh park park2 : 세 구간을 동시에 찍어 프레임으로 이어요
cd "$(dirname "$0")"; P=$1; N=$2; O=$S/cine; mkdir -p $O/raw; END=$(node -e "const p=require('./$P.cjs');console.log(Math.round((p.T.at(-1)+1)*30))"); K=${KN:-3}; D=$S/work/frames/$N; mkdir -p $D
for i in $(seq 0 $((K-1))); do a=$((END*i/K)); b=$((END*(i+1)/K)); PLAN=./$P.cjs OUT=$O PART=_$i FROM=$a TO=$b node rec.cjs $N > $O/$N.$i.log 2>&1 & done; wait; cat $O/$N.*.log
find $D -name '*.jpg' -delete; for i in $(seq 0 $((K-1))); do ffmpeg -y -v error -i $O/raw/${N}_$i.mp4 -q:v 2 -start_number $((END*i/K)) $D/%05d.jpg & done; wait
n=$(ls $D | grep -c jpg); node -e "const p=require('./$P.cjs');require('fs').writeFileSync('$D/meta.json',JSON.stringify({n:$n,w:1080,h:1920,fps:30,marks:{},key:{T:p.T,N:p.N,B:p.B,go:p.go,out2:p.out2,win:p.win}}))"; echo "$N $n장 / $END"
