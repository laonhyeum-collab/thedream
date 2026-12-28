cd /tmp/claude-0/s/012195112167/scratchpad/ms
for s in 1 2 3; do for a in 0 1 2 3; do echo "$s $a"; done; done | xargs -P 4 -L1 bash -c 'node film.mjs part $0 $1 4' > shoot.log 2>&1
n=(x 칠판에서튀어나오는도형 그래프계단 책상위입체모형)
for s in 1 2 3; do for a in 0 1 2 3; do echo "file pt_${s}_$a.mp4"; done > l$s.txt; ffmpeg -y -v error -f concat -safe 0 -i l$s.txt -i vo3/s$s.wav -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest "견본${s}_말랑친구_${n[$s]}.mp4"; done; echo 끝 >> shoot.log
