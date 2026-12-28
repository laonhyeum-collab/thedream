#!/bin/bash
# go3.sh key…: 세 편씩 확인 그림 G1.. + 표지 C + 검사표 + 올릴 sha
export S=${S:?작업 폴더를 S에 적어요}; i=1; all=()
while [ $# -gt 0 ]; do n=(); for k in ${@:1:3}; do n+=(bg_${k}_v bg_${k}_h); done; bash $S/see.sh ${n[@]} | grep -oE "^bg.*LUFS|#[a-z0-9-]+" | tr -s ' ' | paste -sd' '; bash $S/mv.sh ${n[@]}; cp $S/ov/A.jpg $S/ov/G$i.jpg; all+=(${n[@]}); i=$((i+1)); shift; [ $# -gt 0 ] && shift;  [ $# -gt 0 ] && shift; done
bash $S/fit2.sh ${all[@]} | grep -v 그대로; bash $S/sha.sh ${all[@]} > $S/sha.txt
c=(); for n in ${all[@]}; do [[ $n == *_h ]] && c+=($S/out/${n}_cover.jpg); done; cd $S/out; ../venv/bin/python ../sheet.py ../ov/C.jpg 4 460 ${c[@]}
