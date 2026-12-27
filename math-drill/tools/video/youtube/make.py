# 유튜브 문구 만들기: python3 make.py <WORK 폴더> → out/<학년>.html
import json,html,os,sys
B=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,B)
from data import G,V,U
from itertools import groupby
W=sys.argv[1]; os.makedirs(B+'/out',exist_ok=True); n=0
esc=html.escape; p=lambda t:''.join('<p>%s</p>'%(esc(l) or '&nbsp;') for l in t.split('\n'))
clock=lambda s:'%d:%02d'%(s//60,s%60)
for g,ids in groupby(V,key=lambda k:k.split('_')[0]):
    s,full,sem,unit=G[g]; ids=list(ids); o='<html><head><meta charset="utf-8"></head><body><h1>%s 「%s」 영상 유튜브 문구</h1><p>제목, 설명, 태그를 유튜브의 같은 이름 칸에 붙여 넣으세요. 해시태그는 설명 맨 아래에 들어 있어요. 영상과 표지 그림은 같은 폴더에 있어요.</p>'%(sem,unit)
    o+='<h2>올릴 때 고르는 것</h2><ul><li>카테고리: 교육</li><li>동영상 언어: 한국어</li><li>미리보기 이미지: 같은 번호의 표지 그림</li><li>「태그」 칸은 자세히 보기를 누르면 나와요.</li><li>공개 상태: 비공개로 올려 한 번 본 뒤 공개로 바꾸면 안전해요.</li></ul>'
    for k,i in enumerate(ids,1):
        t,intro,learn,ch,hs,tags=V[i]; J=json.load(open(f'{W}/{i}.times.json')); at=J['at']; assert len(at)==len(ch),(i,len(at),len(ch))
        title=f'{t} ({sem} 수학)'; assert len(title)<=100
        gaps=[b-a for a,b in zip(at,at[1:]+[J['total']])]; assert min(gaps)>=5
        rows=[]; last=-99
        for x,c in zip(at,ch):
            if x-last>=10: rows.append(f'{clock(int(x))} {c}'); last=x   # 유튜브는 10초 이상 간격이어야 해요
        desc=intro+'\n\n이 영상에서 배워요\n'+'\n'.join('· '+x for x in learn)+'\n\n바로 가기\n'+'\n'.join(rows)+f'\n\n블록앤비트 · 한 칸씩 쌓으면 어려운 것도 쉬워져요\n\n#{s}수학 #{"중학" if g[0]=="m" else "초등"}수학 '+' '.join('#'+h for h in hs.split())+' #수학개념 #블록앤비트'
        tg=f'{s} 수학, {full} 수학, {sem} 수학, 수학 개념 영상, {U[i][1] if i in U else unit}, {tags}, 블록앤비트, Block & Bit'; tg=', '.join(dict.fromkeys(tg.split(', ')))
        o+=(f'<h2>{U[i][0]}단원 {esc(U[i][1])}, {U[i][2]}편: {esc(V[i][0])}</h2>' if i in U else f'<h2>{k}. {esc(V[i][0])}</h2>')+f'<p>길이 {clock(round(J["total"]))}</p><h3>제목</h3>'+p(title)+'<h3>설명 (해시태그 포함)</h3>'+p(desc)+'<h3>태그</h3>'+p(tg); n+=1
    o+=f'<h2>재생목록</h2><h3>제목</h3><p>{sem} 수학 개념 | 한 칸씩 쌓기</p><h3>설명</h3><p>{full} 1학기 수학 개념을 소단원마다 짧은 영상으로 정리했어요. 1단원부터 차례로 보면 앞에서 배운 것이 다음 단원으로 이어져요.</p></body></html>'
    open(f'{B}/out/{s}.html','w').write(o)
print(n)
