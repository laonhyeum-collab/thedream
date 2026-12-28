# mid.py 이름 자막번호:초 … → t/l.png : 그 자막이 시작하고 몇 초 뒤 장면
import sys,json,subprocess; from PIL import Image
n=sys.argv[1];R=json.load(open(f'raw/{n}.json'));A=[a.split(':') for a in sys.argv[2:]];o=Image.new('RGB',(300*len(A),534))
for i,(k,t) in enumerate(A): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(R['marks'][int(k)][1]+float(t)),'-i',f'out/{n}_v.mp4','-frames:v','1','-vf','scale=300:534','t/z.png']); o.paste(Image.open('t/z.png'),(i*300,0))
o.save(f't/m_{n}.png')
