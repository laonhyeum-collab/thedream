# 확인을 마친 영상을 앱에 넣기: WORK=… bash accept.sh <id>   (저장소로 옮기고 SOON에서 지우고 시험·커밋·푸시. 드라이브에 쓸 지문을 보여 줘요)
set -e; cd "$(dirname "$0")/../../.."; i=$1; cp $WORK/small/$i.mp4 $WORK/small/$i.jpg video/; sed -i "/const SOON = /s/'$i'\(, \)\?//; /const SOON = /s/, \]/]/" js/videos.js
node --test tests/*.test.js > $WORK/test.txt 2>&1 || { grep "^not ok" $WORK/test.txt; exit 1; }; grep "^# pass" $WORK/test.txt
git add video/$i.mp4 video/$i.jpg js/videos.js tools; git commit -qm "수학 영상 $i (새 중학생 모습)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LFd14XFaSxVxroD1JPUwJS"; git push -q origin HEAD:claude/amazing-albattani-ju5jix; sha256sum $PWD/video/$i.mp4 $PWD/video/$i.jpg
