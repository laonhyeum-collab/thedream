"""끝 화면 QR: 공개 홈페이지에 있는 앱은 그 앱으로, 없는 앱은 홈페이지 첫 화면으로.  python qr.py 작업폴더"""
import json, os, re, sys, segno
H = os.path.dirname(os.path.abspath(__file__)); O = re.search(r"OPEN = \[(.*?)\]", open(f'{H}/friends.js').read())[1]; W = f'{sys.argv[1]}/work/qr'; os.makedirs(W, exist_ok=True)
for x in json.load(open(f'{H}/info.json')):
    p = x['url'].split('/thedream/')[1] if f"'{x['key']}'" in O else ''; segno.make('https://blockandbit.pages.dev/' + p, error='m', micro=False).save(f"{W}/{x['key']}.png", scale=12, border=0)
    import shutil; shutil.copy(f"{W}/{x['key']}.png", f"{W}/{x['key']}2.png")   # 새 컨셉 영상(이름 뒤에 2)도 같은 주소
for k in ('land2', 'company2', 'guide2', 'lessons2', 'island2', 'maker2'): segno.make('https://blockandbit.pages.dev/', error='m', micro=False).save(f'{W}/{k}.png', scale=12, border=0)   # info.json 에 없는 이름은 홈페이지 첫 화면으로
