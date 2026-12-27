import sys; from PIL import Image
import subprocess
N=sys.argv[1:]; subprocess.run(['../py3/bin/python','view.py',*N]); subprocess.run(['../py3/bin/python','cov.py',*N])
a=[Image.open(f't/x_{n}.png') for n in N]+[Image.open('t/cov.png')]; w=max(i.width for i in a); o=Image.new('RGB',(w,sum(i.height for i in a)));y=0
for i in a: o.paste(i,(0,y)); y+=i.height
o.save('t/y.png')
