import json,subprocess; from fontTools.ttLib import TTFont
P=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./plan.cjs')))"])); import glob
f=glob.glob('../fonts/Jua-Regular.ttf')[0]; c=TTFont(f).getBestCmap()
for k,v in P.items():
    s=''.join(l[0] for l in v['L'])+''.join(v['end'])+v['app']; b={x for x in s if ord(x) not in c and x not in '|*'}
    if b: print(v['no'],k,b,[l[0] for l in v['L'] if any(x in l[0] for x in b)])
