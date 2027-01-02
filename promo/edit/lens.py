# 편의 1~6번 대사가 모두 녹음됐으면 길이 파일을 만들어요. 편과 대사 열쇠는 v/<편>.js 에서 읽어요: python3 lens.py S 편…
import sys,re,os,json,subprocess
S=sys.argv[1]
for n in sys.argv[2:]:
    k=re.search(r"'([a-z]{2})1'",open(f'v/{n}.js').read())[1]; w=[f'{S}/work/voice/{k}{i}.wav' for i in range(1,7)]; miss=[os.path.basename(f) for f in w if not os.path.exists(f)]
    if miss: print(n,'아직',*miss); continue
    d=[round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f])),3) for f in w]; json.dump({'d':d},open(f'{S}/work/voice/{n}.json','w')); print(n,k,d)
