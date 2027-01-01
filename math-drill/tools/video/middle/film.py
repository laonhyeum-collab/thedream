# 목소리 길이로 시각표 만들기 + (소리 섞기)
import json,os,sys,subprocess
CAP={'s1':['한 변의 길이가 1이면 넓이도 1이에요. 한 변이 2배가 되면, 넓이는 4배가 돼요.','그럼, 넓이가 2인 정사각형의 한 변은 얼마일까요?','넓이가 1인 정사각형 두 개를 대각선으로 잘라서, 다시 붙여 볼게요.','넓이가 2인 정사각형이 됐어요. 제곱해서 2가 되는 이 한 변의 길이가, 바로 √2예요.'],
's2':['일차함수 y=2x+3. 이 그래프 위를 직접 올라가 볼까요?','x가 0일 때 y는 3. 여기가 y절편이에요.','오른쪽으로 1칸 갈 때마다, 위로 2칸씩 올라가요.','이 점들을 이으면 직선이 돼요. 이 직선의 기울기가 바로 2예요.'],
's3':['a 더하기 b의 제곱은, 한 변이 a+b인 정사각형의 넓이예요.','이 정사각형을 네 조각으로 나눠 볼게요.','a² 하나, b² 하나, 그리고 ab가 두 개 있어요.','그래서 a²+2ab+b². 가운데 2ab를 빠뜨리면, 이렇게 두 칸이 비어요.']}
# 다음 말까지 더 기다릴 시간(그림이 다 움직일 때까지)
GAP={'s1':[.6,.7,1.6,2.0],'s2':[.5,.7,3.6,2.4],'s3':[.6,1.3,.9,2.6]}
def dur(f):
    try: return float(subprocess.run(['ffprobe','-v','0','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    except ValueError: return None
C={}
for k in CAP:
    t=.7;st=[];du=[]
    for i,c in enumerate(CAP[k]):
        d=dur(f'vo3/{k}_{i}.wav') or len(c)*.115; st.append(round(t,3)); du.append(round(d,3)); t+=d+GAP[k][i]
    C[k]={'start':st,'dur':du,'end':round(t,3),'cap':CAP[k]}; print(k,st,du,round(t,2))
json.dump(C,open('cues.json','w'),ensure_ascii=False)
if 'mix' in sys.argv:
    for k in CAP:
        n=len(CAP[k]);inp=sum([['-i',f'vo3/{k}_{i}.wav'] for i in range(n)],[]);f=''.join(f'[{i}]adelay={int(s*1000)}:all=1[a{i}];' for i,s in enumerate(C[k]['start']))+''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,apad=whole_dur={C[k]["end"]},loudnorm=I=-16:TP=-1.5[o]'
        subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',f,'-map','[o]','-t',str(C[k]['end']),'-ar','48000',f'vo3/{k}.wav'],check=True)
