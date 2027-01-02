// 낱말 놀이 자료: 쉬운 영어 낱말, 갈래별 낱말, 낱말 힌트. 모두 직접 골랐어요.
const two = (t) => t.trim().split(/\s*,\s*/).map((x) => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1)]; });
/** 영어 낱말 → 뜻 */
export const ENG = Object.fromEntries(two(`cat 고양이, dog 개, pig 돼지, cow 소, hen 암탉, bee 벌, ant 개미, bat 박쥐, rat 쥐, fox 여우, owl 부엉이, duck 오리, frog 개구리, fish 물고기, bird 새, bear 곰, lion 사자, goat 염소, deer 사슴, wolf 늑대, crab 게, seal 물개, swan 백조, horse 말, mouse 생쥐, sheep 양, tiger 호랑이, zebra 얼룩말, snake 뱀, whale 고래, shark 상어, panda 판다, koala 코알라, monkey 원숭이, rabbit 토끼, turtle 거북, spider 거미,
sun 해, moon 달, star 별, sky 하늘, sea 바다, ice 얼음, rain 비, snow 눈, wind 바람, tree 나무, leaf 잎, seed 씨앗, root 뿌리, rose 장미, rock 바위, sand 모래, lake 호수, hill 언덕, land 땅, fire 불, water 물, river 강, cloud 구름, stone 돌, earth 지구, light 빛, flower 꽃,
egg 달걀, tea 차, jam 잼, pie 파이, ham 햄, nut 견과, milk 우유, rice 밥, cake 케이크, corn 옥수수, meat 고기, soup 수프, salt 소금, pear 배, plum 자두, bean 콩, food 음식, apple 사과, bread 빵, grape 포도, lemon 레몬, melon 멜론, peach 복숭아, sugar 설탕, pizza 피자, juice 주스, candy 사탕, honey 꿀, onion 양파, carrot 당근, banana 바나나, orange 오렌지, tomato 토마토, potato 감자, cheese 치즈, butter 버터,
arm 팔, leg 다리, eye 눈, ear 귀, lip 입술, toe 발가락, hand 손, foot 발, head 머리, hair 머리카락, face 얼굴, nose 코, neck 목, back 등, knee 무릎, tooth 이, mouth 입, finger 손가락,
mom 엄마, dad 아빠, boy 남자아이, girl 여자아이, man 남자, woman 여자, baby 아기, son 아들, aunt 이모, uncle 삼촌, sister 언니, brother 형, friend 친구, king 왕, queen 여왕, nurse 간호사, doctor 의사, teacher 선생님, name 이름,
bus 버스, car 자동차, van 승합차, taxi 택시, bike 자전거, ship 배, boat 작은 배, train 기차, plane 비행기, truck 트럭, road 길, robot 로봇, wheel 바퀴,
bed 침대, box 상자, bag 가방, cup 컵, pen 펜, key 열쇠, map 지도, fan 선풍기, mat 깔개, pot 냄비, pan 프라이팬, lid 뚜껑, net 그물, toy 장난감, ball 공, bell 종, book 책, desk 책상, door 문, room 방, home 집, wall 벽, roof 지붕, lamp 등불, lock 자물쇠, soap 비누, bowl 그릇, fork 포크, spoon 숟가락, knife 칼, plate 접시, glass 유리, clock 시계, phone 전화, chair 의자, table 탁자, house 집, radio 라디오, paper 종이, ruler 자, eraser 지우개, pencil 연필, window 창문, camera 카메라, piano 피아노, drum 북, kite 연, doll 인형, gift 선물, card 카드, coin 동전, ring 반지, tent 천막,
hat 모자, cap 야구 모자, tie 넥타이, sock 양말, shoe 신발, coat 외투, belt 허리띠, boot 장화, shirt 셔츠, skirt 치마, dress 원피스, pants 바지, glove 장갑,
red 빨강, blue 파랑, pink 분홍, gray 회색, green 초록, black 검정, white 하양, brown 갈색, yellow 노랑,
one 하나, two 둘, three 셋, four 넷, five 다섯, six 여섯, seven 일곱, eight 여덟, nine 아홉, ten 열, zero 영,
big 큰, hot 뜨거운, wet 젖은, dry 마른, new 새로운, old 오래된, sad 슬픈, bad 나쁜, fat 통통한, long 긴, tall 키 큰, cold 차가운, warm 따뜻한, cool 시원한, good 좋은, nice 멋진, kind 친절한, fast 빠른, slow 느린, soft 부드러운, hard 단단한, happy 행복한, angry 화난, small 작은, short 짧은, clean 깨끗한, sweet 달콤한, early 이른, late 늦은, full 가득 찬, open 열린,
go 가다, do 하다, run 달리다, sit 앉다, cut 자르다, dig 파다, eat 먹다, see 보다, say 말하다, hit 치다, put 놓다, get 얻다, win 이기다, hop 깡충 뛰다, hug 안다, cry 울다, fly 날다, buy 사다, pay 돈을 내다, ask 묻다, add 더하다, jump 뛰다, walk 걷다, swim 헤엄치다, sing 노래하다, read 읽다, draw 그리다, play 놀다, help 돕다, look 바라보다, make 만들다, cook 요리하다, wash 씻다, kick 차다, love 사랑하다, like 좋아하다, come 오다, stop 멈추다, call 부르다, give 주다, take 가져가다, find 찾다, ride 타다, wait 기다리다, turn 돌다, talk 이야기하다, dance 춤추다, write 쓰다, sleep 자다, drink 마시다, smile 웃다, study 공부하다, throw 던지다, catch 잡다,
day 날, week 주, year 해, noon 정오, night 밤, today 오늘, park 공원, farm 농장, city 도시, zoo 동물원, shop 가게, bank 은행, store 가게, school 학교, music 음악, story 이야기, game 놀이, song 노래, art 미술, math 수학, team 팀, race 경주, prize 상, dream 꿈, idea 생각, time 시간, line 줄, word 낱말, it 그것, he 그 남자, we 우리, me 나를, my 나의, you 너, her 그 여자를, his 그 남자의, our 우리의, us 우리를, up 위로, in 안에, on 위에, at 에서, to 으로, no 아니요, yes 네, is 이다, am 이다, be 되다, so 그래서, or 또는, and 그리고, not 아닌, the 그, a 하나의, an 하나의, out 밖으로, off 떨어져, down 아래로, for 위하여, from 에서부터, with 함께, here 여기, there 저기, all 모두, any 아무, far 먼, near 가까운, top 꼭대기, end 끝, now 지금, who 누구, how 어떻게, why 왜, what 무엇, this 이것, that 저것, hi 안녕, tail 꼬리, nest 둥지, wing 날개, pet 반려동물, nap 낮잠, ten 열, war 전쟁, tin 깡통, oil 기름, air 공기, mud 진흙, log 통나무, web 거미줄, pin 핀, tap 수도꼭지, lap 무릎 위, map 지도, tea 차, sea 바다, eel 장어, elf 요정, age 나이, act 행동하다, aim 겨누다, tale 옛이야기, note 쪽지, tone 말투, rest 쉬다, test 시험, best 가장 좋은, nest 둥지, sail 돛, mail 우편, nail 손톱, tile 타일, mile 마일, side 옆, tide 밀물, seat 자리, heat 열, east 동쪽, west 서쪽, north 북쪽, south 남쪽`)); delete ENG.a;
/** 그림 낱말 [그림, 영어, 우리말] */
export const PIC = '🐱cat 🐶dog 🐷pig 🐮cow 🐝bee 🦊fox 🦆duck 🐸frog 🐟fish 🐻bear 🦁lion 🐴horse 🐭mouse 🐯tiger 🐍snake 🐳whale 🐼panda 🐵monkey 🐰rabbit 🐢turtle 🌞sun 🌙moon ⭐star 🌳tree 🌹rose ☁️cloud 🥚egg 🥛milk 🍰cake 🌽corn 🍐pear 🍎apple 🍞bread 🍇grape 🍋lemon 🍑peach 🍕pizza 🥕carrot 🍌banana 🍅tomato 🧀cheese 👂ear ✋hand 👃nose 👑king 🚌bus 🚗car 🚕taxi 🚲bike 🚢ship 🚆train 🤖robot 📦box 🎒bag 🔑key ⚽ball 🔔bell 📖book 🚪door ⏰clock 🎩hat 🧦sock 🧤glove 👗dress 🥁drum 🎁gift 💍ring ⛺tent ✏️pencil 📷camera'.split(' ').map((x) => { const w = x.match(/[a-z]+$/)[0]; return [x.slice(0, -w.length), w, ENG[w]]; });
/** 갈래 → 많이 떠올리는 차례로 쓴 낱말 */
export const CATS = Object.fromEntries(`동물:강아지 고양이 호랑이 사자 토끼 코끼리 기린 원숭이 곰 돼지 소 말 여우 늑대 다람쥐 판다 너구리 하마 얼룩말 사슴 양 염소 낙타 표범 치타 쥐 햄스터 캥거루 코알라 타조 펭귄 거북이 악어 뱀 개구리 닭 오리 나무늘보 라마 물개 바다사자 수달 스컹크 족제비 코뿔소 침팬지 퓨마 페럿 두더지
과일:사과 바나나 포도 딸기 수박 귤 배 복숭아 오렌지 참외 망고 파인애플 감 키위 레몬 자두 체리 멜론 블루베리 살구 석류 무화과 앵두 두리안 라임 코코넛 자몽 한라봉 토마토 매실
음식:피자 치킨 떡볶이 라면 김밥 햄버거 비빔밥 불고기 돈가스 짜장면 짬뽕 카레 스파게티 만두 냉면 김치 된장찌개 잡채 갈비 삼겹살 우동 초밥 샌드위치 오므라이스 순대 떡국 미역국 볶음밥 칼국수 핫도그 토스트 어묵 파전 탕수육 닭갈비 나물 호떡
학교에 있는 것:책상 의자 칠판 선생님 책 연필 지우개 운동장 급식실 도서관 교실 친구 가방 공책 시계 화장실 보건실 사물함 컴퓨터 계단 복도 창문 문 텔레비전 분필 축구공 강당 필통 가위 풀 실내화 태극기 그네 미끄럼틀 정수기 나무 국기 자 종이 게시판 체육관 과학실 음악실 피아노
탈것:자동차 버스 기차 비행기 자전거 택시 지하철 배 오토바이 트럭 헬리콥터 킥보드 구급차 소방차 경찰차 로켓 요트 잠수함 열기구 트랙터 썰매 마차 케이블카 스케이트보드 유모차 굴착기 말 낙타 나룻배 휠체어 레미콘
운동:축구 야구 농구 배구 수영 태권도 달리기 줄넘기 피구 배드민턴 탁구 테니스 스키 스케이트 골프 볼링 씨름 유도 체조 양궁 하키 권투 럭비 등산 요가 펜싱 검도 핸드볼 마라톤 자전거 사격 역도 컬링 카누 봅슬레이 높이뛰기 라크로스 팔씨름
직업:의사 선생님 경찰관 소방관 요리사 가수 간호사 과학자 화가 운동선수 배우 농부 변호사 판사 군인 기자 작가 비행사 미용사 디자이너 치과 의사 약사 건축가 어부 우주비행사 유튜버 프로그래머 수의사 개그맨 모델 사진사 택배 기사 통역사 목수 아나운서 마술사 피아니스트 발레리나 탐험가 코치
집에 있는 것:텔레비전 냉장고 침대 소파 식탁 의자 세탁기 컴퓨터 시계 거울 이불 베개 책상 전화기 선풍기 에어컨 청소기 숟가락 젓가락 컵 그릇 냄비 칫솔 수건 비누 문 창문 화분 옷장 신발장 전자레인지 밥솥 휴지 우산 액자 커튼 가위 라디오 프라이팬 카펫 난로 다리미 빗자루
나라:대한민국 미국 일본 중국 영국 프랑스 독일 이탈리아 캐나다 호주 브라질 러시아 스페인 인도 베트남 태국 멕시코 이집트 몽골 터키 필리핀 아르헨티나 스위스 네덜란드 그리스 스웨덴 노르웨이 핀란드 케냐 가나 뉴질랜드 덴마크 페루 칠레 폴란드 싱가포르 라오스 루마니아
색깔:빨강 노랑 파랑 초록 보라 주황 분홍 하양 검정 하늘색 갈색 회색 연두 남색 금색 은색 살구색 자주 청록 베이지 민트 카키 상아색 풀색 레몬색 팥색 토마토색
겨울 하면:눈 눈사람 산타 크리스마스 썰매 스키 장갑 목도리 추위 붕어빵 얼음 코트 패딩 눈싸움 군고구마 난로 스케이트 방학 귤 루돌프 털모자 부츠 고드름 감기 핫초코 이불 호빵 새해 떡국 어묵 펭귄 귀마개 난방 동지 팥죽 핫팩 털옷 입김
여름 하면:수박 바다 아이스크림 선풍기 더위 수영장 에어컨 매미 모기 방학 빙수 해수욕장 튜브 태양 장마 반바지 선크림 샌들 물놀이 부채 계곡 모래 냉면 비 캠핑 수영복 땀 잠자리 팥빙수 얼음 휴가 소나기 참외 조개 파도 텐트 태풍 나시 콩국수
바다에 있는 것:물고기 고래 상어 문어 조개 불가사리 해파리 모래 파도 배 미역 거북이 오징어 산호 새우 게 돌고래 갈매기 소금 섬 등대 꽃게 해마 가오리 성게 소라 김 낚싯대 잠수함 튜브 참치 말미잘 인어 해초 바위 다시마 전복 멍게 낙지 닻 고등어 플랑크톤 펭귄
놀이공원 하면:롤러코스터 바이킹 회전목마 솜사탕 범퍼카 풍선 귀신의 집 표 관람차 아이스크림 줄 퍼레이드 츄러스 머리띠 사진 친구 가족 인형 자이로드롭 놀이기구 불꽃놀이 소풍 회전컵 팝콘 후룸라이드 지도 동물원 기차 미로 토끼 키 안전벨트 콜라 도시락 매표소 분수
생일 하면:케이크 선물 촛불 파티 친구 노래 풍선 미역국 고깔 편지 카드 초대장 축하 폭죽 나이 사진 과자 가족 피자 박수 소원 치킨 꽃 인형 장난감 엄마 리본 포장지 음료수 떡 잡채 아이스크림 춤 불고기 돈 놀이 카메라 탄생
마트에 있는 것:과자 우유 고기 과일 라면 계산대 카트 채소 아이스크림 생선 빵 두부 달걀 주스 장난감 사탕 초콜릿 휴지 물 콜라 치즈 바구니 쌀 샴푸 세제 점원 김치 햄 만두 젤리 영수증 봉투 참치 콩나물 버섯 감자 양파 요구르트 돈 냉장고 치약 토마토 파 커피 비누 신용카드 카레 풍선껌 화장지`.split('\n').map((l) => { const [k, v] = l.split(':'); return [k, v.replace('치과 의사 ', '').replace('택배 기사', '택배기사').replace('귀신의 집', '귀신의집').split(' ')]; }));
/** 낱말 → [여럿이 나눠 갖는 힌트, 그 낱말만의 힌트] */
export const HINT = Object.fromEntries(`강아지:동물 반려동물 다리|멍멍 산책 꼬리 뼈다귀
고양이:동물 반려동물 다리|야옹 수염 생선 캣타워
호랑이:동물 숲 무서움 다리|줄무늬 어흥 곶감 단군
코끼리:동물 회색 큼 다리|긴코 상아 큰귀 아프리카
토끼:동물 숲 빠름 다리|당근 깡충 거북이 긴귀
고래:동물 바다 큼|물뿜기 포유류 새우 헤엄
상어:동물 바다 무서움|이빨 지느러미 아기 죠스
문어:동물 바다 음식|여덟다리 먹물 빨판 다코야키
펭귄:동물 겨울 새|남극 뒤뚱 얼음 턱시도
독수리:동물 새 하늘 빠름|발톱 부리 대머리 사냥
나비:곤충 하늘 봄|날개 애벌레 꽃 번데기
벌:곤충 하늘 노랑 봄|꿀 침 윙윙 여왕
사과:과일 빨강 음식|백설공주 뉴턴 애플 아침
바나나:과일 노랑 음식|원숭이 껍질 길쭉 우유
딸기:과일 빨강 음식 봄|씨 잼 우유 생크림
수박:과일 여름 큼 음식|씨 줄무늬 화채 초록
귤:과일 겨울 음식|제주도 껍질 주황 비타민
눈사람:겨울 하양|당근코 녹다 올라프 모자
썰매:겨울 탈것 빠름|루돌프 산타 언덕 얼음
장갑:겨울 옷|손 벙어리 털실 다섯손가락
목도리:겨울 옷|목 뜨개질 감다 털실
아이스크림:여름 음식 차가움 달콤|콘 바닐라 녹다 막대
선풍기:여름 집 전기|바람 날개 회전 리모컨
수영장:여름 물 운동|튜브 물안경 미끄럼틀 수영복
바다:여름 물 큼|파도 모래 소금 해수욕
비행기:탈것 하늘 빠름 큼|공항 승무원 여권 날개
버스:탈것 도로 큼|정류장 카드 기사 하차벨
기차:탈것 빠름 큼|철길 역 칙칙폭폭 표
자전거:탈것 도로 운동|페달 두바퀴 헬멧 따릉
배:탈것 물 과일|돛 선장 항구 선원
로켓:탈것 하늘 빠름 불|우주 달 발사 우주인
소방차:탈것 도로 빨강 물|사이렌 사다리 119 불
달:하늘 밤 노랑|추석 토끼 보름 지구
별:하늘 밤 노랑|반짝 은하수 소원 별자리
구름:하늘 하양 날씨|비 솜사탕 뭉게 흐림
무지개:하늘 날씨|일곱색 비온뒤 빨주노초 다리
비:날씨 물 여름|우산 장마 장화 웅덩이
번개:날씨 하늘 전기 무서움 빠름|천둥 번쩍 피뢰침 피카츄
눈:겨울 하양 날씨 몸|함박 시력 안경 쌓이다
코:몸|냄새 콧물 피노키오 재채기
손:몸|다섯손가락 악수 장갑 박수
이불:집 잠 따뜻함|덮다 침대 솜 베개
침대:집 잠|눕다 매트리스 이층 베개
시계:집 학교|시간 바늘 알람 손목
거울:집|비추다 백설공주 얼굴 반사
냉장고:집 전기 차가움 음식|얼음 반찬 문 신선
텔레비전:집 전기|리모컨 채널 만화 화면
칠판:학교 초록|분필 지우개 선생님 글씨
연필:학교 나무|깎다 지우개 글씨 흑연
도서관:학교 책|조용 대출 사서 빌리다
가방:학교|메다 책 지퍼 어깨
축구:운동 공|골대 손흥민 발 월드컵
야구:운동 공|방망이 홈런 글러브 투수
농구:운동 공|골대 덩크 키 드리블
줄넘기:운동|이단 폴짝 돌리다 쌩쌩이
피자:음식 둥긂|치즈 이탈리아 조각 배달
김치:음식 빨강 매움|배추 김장 한국 항아리
떡볶이:음식 빨강 매움|분식 어묵 고추장 떡
케이크:음식 달콤 생일|촛불 생크림 자르다 초
사탕:음식 달콤 둥긂|막대 충치 할로윈 빨다
꿀:음식 달콤 노랑|벌 곰돌이 끈적 유자차
선물:생일|상자 리본 산타 포장
풍선:생일 둥긂 하늘|바람 펑 헬륨 불다
왕관:머리|왕 보석 공주 금
모자:머리 옷|쓰다 챙 햇볕 마술사
신발:옷|발 운동화 끈 신데렐라
나무:숲 초록|잎 뿌리 열매 가지
꽃:봄|향기 장미 화분 꽃병
개구리:동물 초록 물|올챙이 폴짝 연못 우물
거북이:동물 초록 느림 바다|등딱지 토끼 용왕 오래
달팽이:느림 비|집 끈적 더듬이 상추
공룡:동물 큼 무서움|화석 티라노 멸종 알
유령:밤 무서움 하양|하얀천 할로윈 귀신 흐물
로봇:전기|기계 로봇청소기 변신 인공지능
경찰:직업|도둑 제복 112 수갑
의사:직업 하양|병원 청진기 주사 환자
요리사:직업 음식 하양|주방 모자 칼 프라이팬
화산:불 산 무서움|용암 폭발 한라산 마그마
촛불:불 생일|초 심지 후 정전
책:학교|읽다 글자 작가 쪽
전화:전기|여보세요 번호 벨 통화
우산:비|쓰다 접다 손잡이 장마
돈:지갑|은행 세종대왕 동전 부자
동굴:산 어두움|박쥐 곰 종유석 메아리`.split('\n').map((l) => { const [w, x] = l.split(':'), [a, b] = x.split('|'); return [w, [a.split(' '), b.split(' ')]]; }));
const CH = 'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ'; export const FIRST = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split(''), first = (w) => CH[Math.floor((w.charCodeAt(0) - 0xAC00) / 588)], tidy = (t) => String(t || '').replace(/\s+/g, '').slice(0, 12);
/** 이름 뒤에 붙는 말 고르기 */
export const last = (w) => { const t = String(w); if (/\d$/.test(t)) return /[013678]$/.test(t); const c = t.charCodeAt(t.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 > 0; }, josa = (w, a, b) => (w === '나' && b === '가' ? '내가' : w + (last(w) ? a : b));
