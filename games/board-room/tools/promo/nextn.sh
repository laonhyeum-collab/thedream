# 새로 끝난 편이 N개 늘면 이름을 알려 줘요
O=$(ls /tmp/claude-0/-home-user-thedream/*/tasks/brvscpocd.output); a=$(wc -l < $O)
while [ $(( $(wc -l < $O) - a )) -lt $1 ] && [ "$(TZ=Asia/Seoul date +%H%M)" -lt 0526 ]; do sleep 4; done; tail -n +$((a+1)) $O
