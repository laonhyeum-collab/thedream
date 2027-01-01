# 문장마다 한 장씩 모아 보기: WORK=… bash sheet.sh <id>…   → WORK/shots/<id>.jpg
cd "$(dirname "$0")"; for i in "$@"; do (rm -f "${WORK:?}"/shots/"${i:?}"_*.jpg; node shot.mjs $i all:1 > /dev/null; ffmpeg -v error -y -i $WORK/shots/${i}_%02d.jpg -frames:v 1 -vf "scale=480:-1,tile=4x6" $WORK/shots/$i.jpg; echo $i) & done; wait
