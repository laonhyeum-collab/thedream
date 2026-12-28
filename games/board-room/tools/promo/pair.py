import sys; from PIL import Image
a,b=sys.argv[1:3];A,B=Image.open(f't/x_{a}.png'),Image.open(f't/x_{b}.png'); o=Image.new('RGB',(1510,A.height+B.height)); o.paste(A,(0,0)); o.paste(B,(0,A.height)); o.save(f't/y_{a}.png')
