# 고른 장면만 모아 보기: WORK=… bash pick.sh "m11_ex1 1:2.8" "m11_eq1 0:0.9,2:1.9" …  → 마지막 줄에 나오는 그림 (새 폴더에 담아요)
cd "$(dirname "$0")"; d=$(mktemp -d "${WORK:?}/shots/pick.XXXX"); n=0
for q in "$@"; do set -- $q; k=$(echo "$2" | tr ',' '\n' | wc -l); (node shot.mjs $1 $2 > /dev/null; for j in $(seq 0 $((k-1))); do cp "$WORK/shots/$1_$(printf %02d $j).jpg" "$d/$(printf %03d $((n+j))).jpg"; done) & n=$((n+k)); done; wait
ffmpeg -v error -y -i "$d/%03d.jpg" -frames:v 1 -vf "scale=640:-1,tile=3x$(((n+2)/3))" "$WORK/shots/pick.jpg"; echo $n
