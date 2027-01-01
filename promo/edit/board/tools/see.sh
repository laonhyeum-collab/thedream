#!/bin/bash
# 완성본 한 장 모음: see.sh 이름… → ov/s_이름.jpg (1.6초마다) + 소리 크기 + 끝 QR
export S=${S:?작업 폴더를 S에 적어요}; cd $S
one(){ n=$1; if [[ $n == *_v ]]; then t="tile=10x2"; w=190; r=2; else t="tile=6x4"; w=320; r=1.6; fi; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$n.mp4); c=$( [[ $n == *_v ]] && echo 20 || echo 24 )
 ffmpeg -v error -y -i out/$n.mp4 -vf "fps=$c/$d,scale=$w:-1,$t" -frames:v 1 ov/s_$n.jpg
 l=$(ffmpeg -nostats -i out/$n.mp4 -vn -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1); q=""
 [[ $n == *_h ]] && { ffmpeg -v error -y -sseof -0.3 -i out/$n.mp4 -frames:v 1 ov/q_$n.png; q=$(venv/bin/python -c "import cv2,sys;print(cv2.QRCodeDetector().detectAndDecode(cv2.imread(sys.argv[1]))[0])" ov/q_$n.png); }; echo "$n ${d%.*}초 $l $q"; }
export -f one; export S; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
