"""낱말 사전 만들기: mecab-ko-dic 2.1.1(Apache License 2.0)의 명사·부사·동사·형용사에서 아이 앱에 쓸 낱말만 골라요.
쓰는 법: python3 -I tools/make-words.py <mecab-ko-dic 폴더>"""
import csv, sys, os, collections
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'words.js')
PART = '섹스 성교 좆 씹 창녀 매춘 강간 성폭 성추 음경 음부 질내 포르노 자위 정액 매음 간음 윤간 수음 개년 잡년 쌍년 쌍놈 잡놈 썅 병신 지랄 염병 갈보 화냥 오입 계집 서방질 유곽 나체 알몸 누드 에로 음란 음탕 콘돔 발기 애액 귀두 음핵 항문 자살 마약 필로폰 히로뽕 뽕쟁 대마초 빠구리 니미 호로새끼 후레 변태 색골 성욕 성감 정사장면 유방 젖통 불알 고자 튀기 깜둥 검둥 쪽발 되놈 왜놈 짱깨 문둥 애꾸 절름발 귀머거리 벙어리 장님 곱사 난쟁이 살인 시체 학살 고문 총살 애무 간통 불륜 성행위 발정 오르가 성매매 창부 윤락 홍등가 스트립쇼 성기능 자궁 월경 동성연애 호모 레즈비 겁탈 능욕 음모 매국노 도륙 참수 교수형 할복 목매 투신 분신자 아편 모르핀 코카인 헤로인'.split()
FULL = set('보지 자지 시발 성기 섹시 유두 정사 년놈 사창 색정 색욕 정욕 욕정 동침 교합 음욕 음담 외설 도색 낙태 임질 매독 성병 몽정 사정 처녀막 사생아 화대 포주 기둥서방 개새끼 새끼'.split())
bad = lambda w: w in FULL or any(p in w for p in PART)
hangul = lambda w: all('가' <= c <= '힣' for c in w)
words = set()
for f, tail in (('NNG', ''), ('MAG', ''), ('NP', ''), ('NR', ''), ('VV', '다'), ('VA', '다')):
    for r in csv.reader(open(os.path.join(src, f + '.csv'), encoding='utf-8')):
        if tail and len(r[0]) > 1 and r[0][-1] in '워와해춰줘둬꿔봐려쳐셔': continue  # 활용한 꼴은 빼요
        w = r[0] + tail
        if hangul(w) and 2 <= len(w) <= 5 and not (len(w) == 5 and not tail) and not bad(w): words.add(w)
by = collections.defaultdict(list)
for w in sorted(words): by[w[0]].append(w[1:])
text = '\n'.join(k + ' '.join(v) for k, v in by.items())
open(out, 'w', encoding='utf-8').write('// tools/make-words.py 로 만든 파일이에요. mecab-ko-dic 2.1.1(Apache License 2.0, LICENSE-mecab-ko-dic.txt)에서 낱말만 골라 줄였어요.\nexport default `' + text + '`;\n')
print(len(words), os.path.getsize(out))
