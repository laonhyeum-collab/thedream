# view.py 이름: 자막마다 앞쪽(.7초)과 중간 장면 + 표지 → t/x_이름.png
import sys,json,subprocess; from PIL import Image
for n in sys.argv[1:]:
    R=json.load(open(f'raw/{n}.json'));T=[]
    for m in R['marks']:
        T+=[m[1]+.7,(m[1]+m[2])/2+.4]
    T=T[2:]; w,h=250,300; o=Image.new('RGB',(w*6+10,h*((len(T)+5)//6)+444))
    a=Image.open(f't/{n}.png'); a.thumbnail((1510,444)); o.paste(a,(0,0))
    y=a.height+4
    for i,t in enumerate(T):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f'out/{n}_v.mp4','-frames:v','1','-vf','crop=1080:1296:0:60,scale=250:300',f't/z_{n}.png']); o.paste(Image.open(f't/z_{n}.png'),(i%6*w,y+i//6*h))
    c=Image.open(f'out/{n}_cover.jpg').resize((200,112)); o.save(f't/x_{n}.png')
