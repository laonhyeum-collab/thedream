#!/bin/bash
# 7MB 안으로 맞추기: 넘지 않으면 그대로 복사, 넘으면 두 번 훑어 굽기
export S=${S:?작업 폴더를 S에 적어요}; cd $S/tmp2
for n in "$@"; do i=$S/out/$n.mp4; o=$S/up/$n.mp4
 [ -f $i ] || continue; [ -f $o ] && [ $o -nt $i ] && continue
 if [ $(stat -c%s $i) -le 6850000 ]; then cp $i $o; echo "$n 그대로"; continue; fi
 d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $i); b=$(python3 -c "print(int(6650000*8/$d/1000-130))")
 P="-c:v libx264 -preset medium -tune animation -b:v ${b}k -pix_fmt yuv420p -passlogfile $n"
 ffmpeg -y -loglevel error -i $i $P -pass 1 -an -f null /dev/null && ffmpeg -y -loglevel error -i $i $P -pass 2 -c:a aac -b:a 128k -movflags +faststart $n.mp4 && mv $n.mp4 $o
 echo "$n ${b}k $(stat -c%s $o)"
done
