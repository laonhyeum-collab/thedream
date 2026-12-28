import sys,os
from PIL import Image,ImageDraw
o,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);ims=[]
for f in sys.argv[4:]:
    if not os.path.exists(f): print('없음',f);continue
    m=Image.open(f).convert('RGB');m=m.resize((w,m.height*w//m.width));c=Image.new('RGB',(w+4,m.height+14));c.paste(m,(0,0));ImageDraw.Draw(c).text((3,m.height+1),os.path.basename(f)[:-4],fill='yellow');ims.append(c)
h=max(i.height for i in ims);R=Image.new('RGB',((w+4)*n,h*-(-len(ims)//n)))
for i,m in enumerate(ims):R.paste(m,(i%n*(w+4),i//n*h))
R.save(o)
