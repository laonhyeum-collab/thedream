cd /tmp/claude-0/s/012195112167/scratchpad/ms
mkdir -p tp
P=../bv/bin/python
export OMP_NUM_THREADS=1
if [ $# -gt 0 ]; then L="$*"; else L="head eyes+eyesHappy+eyesShut+brows+mouthTalk+mouthCheer+mouthSmile hairB hairG neck+shirt+tie card hips+skirt armU+armF hand+handPoint thigh+shin+thighS+shinS shoe"; fi
for g in $L; do echo "$g"; done | xargs -P 4 -I{} bash -c 'timeout 400 '$P' teen_parts.py tp $(echo {} | tr + " ") > tp/log_{}.txt 2>&1 || echo "실패 {}"'
$P teen_parts.py tp --pack
