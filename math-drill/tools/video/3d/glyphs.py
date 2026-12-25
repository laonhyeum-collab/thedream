# 입체 글자용 글자 모양 뽑기: python glyphs.py <jua files 폴더> → glyphs.json  (Jua 글꼴, OFL)
import sys, glob, json, re, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment

def flat(ops):   # 곡선 하나하나로 풀기
    for op, a in ops:
        if op == 'qCurveTo' and a[-1] is None:
            q = a[:-1]; st = ((q[-1][0] + q[0][0]) / 2, (q[-1][1] + q[0][1]) / 2); yield 'm', [st]
            for c, e in decomposeQuadraticSegment(list(q) + [st]): yield 'q', [c, e]
        elif op == 'qCurveTo':
            for c, e in decomposeQuadraticSegment(a): yield 'q', [c, e]
        elif a: yield op[0], a

here = os.path.dirname(os.path.abspath(__file__))
need = set('0123456789+-=.,…/÷×−abcdefghijklmnopqrstuvwxyzABCDEFGHNMOPQRSVWX()<>≤≥≠²³°|~?!%:□○△●■')
for f in glob.glob(here + '/m21_*.js') + glob.glob(here + '/units/*.js') + [here + '/channel.js']:
    need |= {c for c in open(f, encoding='utf-8').read() if '가' <= c <= '힣'}
out = {}
for f in sorted(glob.glob(sys.argv[1] + '/*.woff2')):
    t = TTFont(f); cm = t.getBestCmap(); gs = t.getGlyphSet(); u = t['head'].unitsPerEm
    for c in list(need):
        if ord(c) in cm:
            p = DecomposingRecordingPen(gs); g = gs[cm[ord(c)]]; g.draw(p)
            out[c] = [round(g.width / u, 4), [[op] + [round(v / u, 4) for q in a for v in q] for op, a in flat(p.value)]]; need.discard(c)
json.dump(out, open(here + '/glyphs.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), '글자, 없는 글자:', ''.join(sorted(need)))
