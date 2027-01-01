#!/bin/bash
# 여러 모음을 한 장으로: mv.sh 이름…
cd ${S:?}/ov; ../venv/bin/python - "$@" <<'P'
import sys
from PIL import Image
a=[Image.open(f's_{n}.jpg') for n in sys.argv[1:]]
W=max(i.width for i in a);r=Image.new('RGB',(W,sum(i.height+6 for i in a)));y=0
for i in a:r.paste(i,(0,y));y+=i.height+6
r.save('A.jpg')
P
