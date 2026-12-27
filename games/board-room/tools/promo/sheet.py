# sheet.py a b → t/l.png : 두 편의 자막 장면과 표지를 한 장으로
import sys; from PIL import Image
o=Image.new('RGB',(2000,1390))
for i,n in enumerate(sys.argv[1:3]):
    a=Image.open(f't/{n}.png'); a.thumbnail((2000,444)); o.paste(a,(0,i*448)); o.paste(Image.open(f'out/{n}_cover.jpg').resize((870,490)),(i*880,900))
o.save('t/l.png')
