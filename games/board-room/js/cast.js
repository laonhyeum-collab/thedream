// 🧸 배역표: 게임마다 어울리는 말랑 친구들(friends/). 맨 앞이 내 말랑이, 나머지가 함께 노는 친구예요.
//   같은 친구만 나오지 않게 18마리를 골고루 써요(tests/cast.test.js 가 세어 봐요).
const C = `
ask-pair goyang yang jwi daram | atom-team yong peng gom wonsung | bean-farm so dak dwaeji jwi | bid-win horang mal wonsung baem
bird-wood byeong dak peng girin | bluff yong baem dwaeji goyang | bug-maze byeong baem yang daram | bus-out gae wonsung
camel mal girin baem yong | castle-road horang mal yang so | chess mal goyang | code-bot wonsung gom
color-code jwi daram | color-num dwaeji tokki byeong yong | corner-land girin horang so mal | cup-order wonsung peng goyang jwi
dice-lot gae dak gom horang | doctor-team peng yang gae tokki | draw-pass dwaeji yong girin so | egg-run byeong dak tokki gae
era-line yong so horang mal | explore wonsung girin | firework horang yong dak gom | first-sound baem byeong jwi girin
five-dice dwaeji wonsung mal daram | flip-stop tokki peng horang yang | fold-cloth yang tokki | four-same daram baem
fraction-one dwaeji gom byeong so | fraction-size gom daram dwaeji goyang | gem-shop goyang yong jwi peng | gift-heart tokki gae yang byeong
gold-road daram gom gae jwi | habitat gom horang daram baem | hedge tokki yang | hexa-land byeong girin so
hidden-num goyang gae peng dak | hundred-stairs mal yang dak wonsung | island peng wonsung baem dwaeji | janggi so horang
keep-match daram goyang girin tokki | kid-detective gae goyang dwaeji baem | king-seat yong horang dak mal | land-tile so girin yang gae
letter goyang jwi byeong peng | life-road tokki gae dwaeji girin | light-order byeong yong | like-unlike wonsung goyang
long-row baem girin mal gom | long-snake baem jwi tokki wonsung | make-ten dak byeong so gom | mancala daram mal
mansion jwi goyang horang gae | money-wheel dwaeji peng horang yong | no-take wonsung yang jwi baem | one-hint girin gom tokki dak
one-same dak peng gae byeong | pic-bingo tokki so jwi yang | pizza-sum dwaeji jwi gom goyang | push-five horang so
pyramid mal dwaeji yong daram | quiet-order yang goyang gom girin | quilt yang byeong | rank-cards gom yong dak peng
rummy peng gae daram tokki | same-mind girin wonsung byeong horang | sign-word dak mal so wonsung | sink-island peng dwaeji baem yong
six-row so yang dak mal | skewer gae dwaeji horang gom | slide-maze jwi daram yong wonsung | star-jump tokki peng
step12 girin byeong daram dak | story-card yang mal goyang yong | story-dice tokki horang girin baem | story-memory jwi gom so yang
team-word gae daram | ten-steps horang byeong mal dak | three-num goyang tokki baem gae | three-rule baem dwaeji peng girin
tile-wall peng goyang wonsung | times-tennis mal tokki | town-buy dak dwaeji goyang gae | train-line mal gom peng jwi
tube-ball yong jwi wonsung byeong | turtle-dice peng baem dak dwaeji | twenty gom goyang | under77 horang daram jwi wonsung
water-drop yong byeong so tokki | when so gae mal yang | who goyang daram | word-catch baem wonsung daram dwaeji
word-cross gom jwi so peng | word-swap gae girin yang horang | world-trip peng girin mal horang | yut horang tokki so daram`;
export const CAST = Object.fromEntries(C.trim().split(/\n|\|/).map((x) => { const [id, ...L] = x.trim().split(/\s+/); return [id, L]; }));
/** 자리 p 의 친구. 배역이 모자라면 처음부터 다시 돌아요 */
export const who = (id, p) => { const L = CAST[id] || ['tokki', 'gom', 'daram', 'byeong']; return L[p % L.length]; };
