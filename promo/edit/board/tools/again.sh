#!/bin/bash
# again.sh key…: 보드게임 한 편씩 다시 굽기(차례대로)
export S=${S:?작업 폴더를 S에 적어요}; B=$S/bg/promo; cd /home/user/thedream/promo/edit
for k in "$@"; do $S/venv/bin/python board/prep.py $S $B $k && node render.mjs bg_${k}_v && node render.mjs bg_${k}_h && node render.mjs bg_${k}_h --cover; rm -rf $S/work/frames/bg_$k; echo "== $k 다시 끝"; done
