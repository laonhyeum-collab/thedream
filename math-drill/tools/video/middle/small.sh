# 큰 원본을 드라이브(한 개 7MB까지)와 앱에 넣을 크기로 줄이기: WORK=… bash small.sh <id> [표지로 쓸 초]  → $WORK/small/<id>.mp4 · .jpg (다 확인한 뒤 math-drill/video 로 옮겨요)
cd "$(dirname "$0")"; i=$1; f=$WORK/master/$i.mp4; mkdir -p $WORK/small; o=$WORK/small/$i; l=$WORK/bake/pass_$i; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
b=$(python3 -c "print(int(min(900, 6600000*8/$D/1000-66)))"); v="hqdn3d=2:2:6:6"; x="-c:v libx264 -preset slow -tune animation -b:v ${b}k -pix_fmt yuv420p -g 240"
nice -n 5 ffmpeg -v error -y -i $f -an -vf $v $x -pass 1 -passlogfile $l -f null /dev/null && nice -n 5 ffmpeg -v error -y -i $f -vf $v $x -pass 2 -passlogfile $l -c:a aac -b:a 64k -movflags +faststart $l.mp4 && mv $l.mp4 $o.mp4
[ -n "$2" ] && ffmpeg -v error -y -ss $2 -i $f -frames:v 1 -vf scale=1280:720 -q:v 3 $o.jpg; echo "$i ${b}kbps $(stat -c %s $o.mp4) 바이트"
