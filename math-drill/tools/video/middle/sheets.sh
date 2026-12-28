cd /tmp/claude-0/s/012195112167/scratchpad/ms
for s in ${1:-1 2 3}; do timeout 110 node film.mjs still $s 9 & done; wait
for s in ${1:-1 2 3}; do ../venv/bin/python -c "
from PIL import Image
import glob
L=sorted(glob.glob('st_$s'+'_*.jpg'));S=Image.new('RGB',(1920,1080))
for i,f in enumerate(L): S.paste(Image.open(f).resize((640,360)),(i%3*640,i//3*360))
S.save('sheet$s.jpg')"; done
