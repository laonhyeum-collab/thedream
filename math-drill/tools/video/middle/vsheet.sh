# 구운 영상을 문장마다 한 장씩 모아 보기(말이 끝날 즈음): WORK=… bash vsheet.sh <id> [비율 0.9] → $WORK/shots/v_<id>.jpg
cd "$(dirname "$0")"; i=$1; r=${2:-0.9}; d=$(mktemp -d "${WORK:?}/shots/v.XXXX"); n=0
for t in $(node -e "const q=JSON.parse(require('fs').readFileSync('$WORK/cues/$i.json'));for(const z of q.scenes)z.b.forEach((b,k)=>console.log((z.T+b+z.d[k]*$r).toFixed(2)))"); do ffmpeg -v error -y -ss $t -i ../../../video/$i.mp4 -frames:v 1 -vf scale=640:-1 "$d/$(printf %03d $n).jpg"; n=$((n+1)); done
ffmpeg -v error -y -i "$d/%03d.jpg" -frames:v 1 -vf "tile=3x$(((n+2)/3))" "$WORK/shots/v_$i.jpg"; echo $n
