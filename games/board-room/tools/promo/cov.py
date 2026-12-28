import sys; from PIL import Image
a=[Image.open(f'out/{n}_cover.jpg').resize((480,270)) for n in sys.argv[1:]]; o=Image.new('RGB',(1440,270*((len(a)+2)//3)))
for i,m in enumerate(a): o.paste(m,(i%3*480,i//3*270))
o.save('t/cov.png')
