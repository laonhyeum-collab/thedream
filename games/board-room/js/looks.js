// 게임마다 다른 모습. 한 줄 = 바닥 | 판 | 소품 | 로봇 | 떠다니는 것 [| 밤]
//   바닥: 무늬 색 색 · 판: 재질 윗면 테두리 장식 장식색들 · 로봇: 모자:몸색:둘째색 (skins.js, robots.js, props.js 이름)
const L = `
under77: cobble #7C746A #8A8277 | metal #F6CF4A #3E3A38 stripe #3E3A38,#FFD04A | barrel bomb crate cones bomb | builder:#F28A3A:#FFD04A miner:#8C8880:#F6BE33 | bubble #FFB02E,#FFE28A
turtle-dice: wave #5CC2B6 #7FD3C8 | plain #F7E3AC #F3C27E scallop #FFFDF6,#F9B9A4 | palm turtle shell rock palm | snorkel:#F2B233:#E0573F frog:#7DBB5E:#7DBB5E | bubble #FFFFFF,#D6F5EA
times-tennis: road #D2744A #C86A42 | court #3F9A62 #FFFDF6 posts #D6E84A,#FFFDF6 | bench tennis tennis trophy bench | headband:#FFF3DE:#D9482F cap:#F2B233:#3F9A62 | petal #FFFFFF,#D6E84A
camel: sand #F3CD84 #EABD6C | cloth #1F7F74 #FFC94A studs #FFC94A,#F28A3A | tent cactus palm rock cactus | safari:#D9A25C:#C8452F cowboy:#E0705A:#1F7F74 | petal #F8E0B0,#F2C98A
fraction-size: dots #F9CBD0 #F4B5BE | choco #7A4630 #F6D2A0 scallop #FFF3E4,#F9C6CE | cake gift balloon cake balloon | bear:#A8693F:#F6D2A0 bunny:#F6A7B0:#FFF3E4 | petal #FFFFFF,#F6A7B0
explore: leaf #4F9A5A #468C50 | map #F1DDAC #8A5A34 rope #B98352,#E3C58C | tent pine chest rock pine | safari:#7DB85E:#8A5A34 sprout:#B98352:#5FA457 | petal #C8D77A,#E9B24A
five-dice: gingham #FBEFD6 #EFD3A0 | felt #8E2C3A #E5B23A studs #E5B23A | shelf dice coins dice trophy | top:#E5B23A:#8E2C3A jester:#D9482F:#F2B233 | petal #FFD35A,#FFFFFF
yut: weave #EAD9A4 #DFCB90 | hanji #FBF1DA #D9482F stripe #D9482F,#F2B233,#FFFDF6,#3F9A72,#F08AA0 | hanok lantern blossom lantern barrel | gat:#FFF3DE:#D9482F flower:#F08AA0:#F08AA0 | petal #F28A3A,#E9B53C,#8DB56A
flip-stop: stripe #FFD75E #FFCB3E | plain #FFF9EC #E0503C scallop #E0503C,#FFFDF6 | bus cones car cones tree | builder:#4FA57A:#E0503C cap:#E0573F:#FFFDF6 | petal #FFFFFF,#E0573F
bid-win: wood #7E5538 #744D32 | cloth #22645F #E5B23A rope #E3C58C,#B98352 | boat barrel chest chest barrel | pirate:#D9A25C:#D9482F captain:#E0705A:#FFC83A | bubble #FFF2C8,#FFFFFF
mancala: sand #E9A868 #DF9A58 | wood #96542F #5E341E studs #F2B233,#D9482F,#4FA57A,#FFF3DE | palm basket cactus rock basket | straw:#C8693F:#F2B233 headband:#8FBF5E:#D9482F | petal #FFE28A,#F6B26B
six-row: rows #9BCB68 #8DBF5A | cow #FFFDF6 #4A3E38 hedge #5FA457,#7CC05E | barn cow hay cow tree | cowboy:#F6B5A6:#D9482F straw:#FFFDF6:#4FA57A | petal #FFFFFF,#FFE08A
ten-steps: brick #C9785A #D88C6C | stone #EFE8DC #8E8478 wall #D8CFC2,#BFB5A6 | castle column column flower column | crown:#D9A25C:#E0573F propeller:#4FA57A:#F2B233 | petal #F6C445,#FFFFFF
make-ten: lawn #A9D66F #9CCB62 | weave #E9C283 #A9713F rope #C98F56,#A9713F | fruit basket fruit basket fruit | sprout:#F28A3A:#7CC05E straw:#E0573F:#4FA57A | petal #F2A24A,#8DB45C
land-tile: rows #E2D67E #D3C66A | turf #8DC468 #7A5236 wall #EFE0C4,#D6604A | castle windmill houses windmill tree | crown:#D9604A:#FFC83A miner:#5FA457:#F2B233 | petal #FFF3C4,#F6C445
no-take: diamond #3F8C6C #37805F | plain #FFF3DE #E0573F studs #E0573F,#F2B233,#FFFDF6 | sofa coins trophy dice plant | top:#FFF3DE:#E0573F cat:#F2A24A:#F2A24A | dust #FFF6D8
dice-lot: cobble #B7A48C #CDBBA2 | stripe #FFF6E4 #C0392B stripe #D9482F,#FFFDF6 | tent dice lantern crate dice | chef:#4FA57A:#D9482F beret:#F2B233:#D9482F | petal #F4B63E,#EC6A53,#77B36B
rummy: sand #FBE9BC #F3DBA0 | plain #6CC0A6 #FFFDF6 scallop #FFFDF6,#F6A08A | umbrella shell palm shell palm | straw:#F6A08A:#FFFDF6 snorkel:#F2C33C:#D9604A | petal #FFFFFF,#FFF4D0
bluff: dots #FCEBD8 #F7D3BE | plain #CF3F2F #8C2418 studs #4F9A4C,#8CC25A | tent pepper crate basket pepper | jester:#F2B233:#4F9A4C chef:#5FA457:#CF3F2F | petal #E0573F,#7CC05E
step12: tile #FFE9AE #FFDC8A | grid #F49A8E #FFFDF6 stripe #FFFDF6,#F2B233,#4FA57A | shelf blocks blocks dice blocks | propeller:#F2B233:#E0573F builder:#FFF3DE:#4FA57A | petal #FFFFFF,#F2B233
long-row: leaf #D6EA8C #C6DF76 | grid #F7A860 #FFFDF6 posts #FFFDF6,#FFD35A | tree pencil flower books pencil | scholar:#8CC25A:#F28A3A bee:#F2B233:#E0573F | petal #FFFFFF,#F2B233
pizza-sum: gingham #FFF6EA #E8604E | wood #DDA362 #9C6234 posts #D9482F,#FFF3DE | shelf pizza crate pizza plant | chef:#D9482F:#4FA57A chef:#F2B233:#D9482F | dust #FFFFFF
fraction-one: gingham #EAF7EC #A9D9BC | cloth #FFF4E0 #C98A4A scallop #E3AC63,#D39A50 | shelf cake basket cake plant | chef:#F08AA0:#4FA57A scarf:#4FA57A:#E0573F | dust #FFFFFF

sign-word: confetti #FFF1CC #F28A3A | plain #2F8F7C #FFD04A studs #FFD04A,#FFFDF6 | tent balloon cones balloon lantern | cap:#F28A3A:#2F8F7C phones:#F2C33C:#E0573F | petal #F4B63E,#EC6A53
one-hint: dots #CDEBD2 #B7E0C0 | chalk #33604F #C08A52 posts #F2C33C,#C08A52 | tree pencil books flower pencil | scholar:#F2A24A:#33604F beret:#F08AA0:#D9604A | petal #FFFFFF,#F2C33C
ask-pair: wave #79CDC9 #97DBD5 | wood #ECC88E #8A5A38 rope #FFF3DE,#E0573F | boat fish crate fish palm | captain:#E0705A:#FFC83A cat:#FFF3DE:#F2A24A | bubble #FFFFFF,#D6F5EA
pic-bingo: stripe #FFDCE0 #FFCBD2 | dots #FFFAEE #DB5E7C studs #FFD04A,#FFFDF6 | blossom balloon gift balloon blossom | party:#F2B233:#DB5E7C bunny:#FFFDF6:#F08AA0 | petal #F9BEC6,#FFD04A
draw-pass: splat #FFFDF4 #F2B233 | plain #FFE7A0 #4FA57A stripe #E0573F,#F2B233,#4FA57A,#F08AA0 | shelf pencil pencil books plant | beret:#4FA57A:#E0573F beret:#F2B233:#4FA57A | dust #FFFFFF
word-swap: hex #FFD872 #F6C24C | plain #FFF6DA #B8742A studs #F2A02E,#4A3A2E | tree flower barrel basket flower | bee:#F2B233:#4A3A2E sprout:#8CC25A:#5FA457 | petal #FFE08A,#FFFFFF
word-catch: grass #6DBB72 #61AD67 | cloth #EF9A86 #FFFDF6 hedge #7CC98A,#F9B9A4,#FFFDF6 | tree flower mushroom flower bench | straw:#F08AA0:#E0573F frog:#8CC25A:#8CC25A | petal #FFFFFF,#F9BEC6
same-mind: dots #FFC9B8 #FFB9A5 | plain #FFF6F0 #DF5F50 scallop #DF5F50,#FFFDF6 | sofa balloon gift balloon plant | bunny:#F6A08A:#F6A08A bear:#FFF3DE:#F6A08A | bubble #FFFFFF,#FFD9CE
gift-heart: stripe #DB4F45 #E45C50 | cloth #FFF4E6 #F2B233 scallop #FFFDF6,#F2B233 | shelf gift gift cake balloon | party:#4FA57A:#FFD04A bear:#D9A25C:#FFF3DE | petal #FFD35A,#FFFFFF
twenty: diamond #2F6653 #295C4A | paper #F9EDD2 #7A4A2E posts #E5B23A,#7A4A2E | shelf globe books clock books | sherlock:#D9A25C:#8A5F34 wizard:#E5B23A:#8E2C3A | dust #FFF6D8
word-cross: parquet #8A5836 #7C4D2E | felt #2A6350 #D9A32E posts #D9A32E,#5E3A28 | shelf books clock globe books | top:#D9604A:#D9A32E scholar:#FFF3DE:#D9604A | dust #FFF6D8
team-word: road #8F8C84 #858279 | cork #DDB482 #4A4038 posts #D9482F,#4A4038 | bus lens cones houses lens | sherlock:#8CC25A:#D9482F cap:#D9482F:#FFFDF6 | petal #FFFFFF,#F3C65C
story-card: cloud #CFEBDF #FFFFFF | stripe #FFF3D0 #E98F7E scallop #F9C9BC,#FFFDF6 | castle cloud cloud books balloon | wizard:#F2B233:#DF6F62 crown:#F08AA0:#F2B233 | bubble #FFFFFF,#FFE28A
story-dice: grass #4B7B54 #43704C | wood #E0B070 #6B4630 logs #9A6A44,#E3BE84 | pine campfire tent mushroom pine | beanie:#F28A3A:#FFF3DE bear:#8A5A38:#D9A25C | bubble #FFD97A,#FFF2B8
first-sound: tile #F9C35A #F6B743 | plain #5CB389 #FFFDF6 studs #E0573F,#FFFDF6 | bus tree cones bench balloon | phones:#E0573F:#FFFDF6 jester:#FFF3DE:#E0573F | petal #FFFFFF,#E0573F

gold-road: cobble #4F4138 #5E4E43 | stone #DDAA66 #3A2C22 logs #8A5A38,#D9A268 | gold barrel gold crate crystal | miner:#D9A25C:#D9482F miner:#7DB85E:#F6BE33 | bubble #FFC83A,#FFE28A
bus-out: road #77756F #6E6C66 | bus #A9ABA2 #3E3A38 stripe #FFC93C,#3E3A38 | bus cones car tree cones | conductor:#E0573F:#FFC83A builder:#FFC93C:#F28A3A | petal #FFFFFF
four-same: diamond #F0E2C8 #E3CFAA | wood #7C4C32 #4A2C1C posts #E5B23A,#4A2C1C | shelf blocks sofa piece plant | beret:#8E2C3A:#E5B23A cat:#4A423C:#4A423C | dust #FFFFFF
who: dots #D9EE8A #CAE374 | plain #F0823F #FFFDF6 studs #FFFDF6,#8CC25A | shelf lens books globe lens | frog:#8CC25A:#8CC25A antenna:#F2C33C:#E0573F | dust #FFF6D8
like-unlike: tile #FBD3DB #F8C2CC | dots #FFF8F4 #CF5575 scallop #F08AA0,#FFFDF6 | blossom lens flower mushroom blossom | antenna:#F08AA0:#FFD04A frog:#F2B233:#F2B233 | petal #FFFFFF,#F9BEC6
chess: tile #EFE9DE #CBBFAE | marble #54382A #D9A32E posts #D9A32E,#3A261C | castle piece piece column column | crown:#FFF3DE:#D9A32E crown:#4A3E38:#D9A32E | dust #FFFFFF
push-five: wood #C4DDC8 #B6D2BC | wood #EE9C54 #7E4628 posts #FFF3DE,#7E4628 | boat crate barrel blocks boat | builder:#FFF3DE:#4F9A72 bear:#EE9C54:#FFF3DE | petal #FFFFFF
kid-detective: cobble #9DB08A #ADC09A | map #F6E6BE #A6402E posts #E0573F,#A6402E | houses lens balloon lantern houses | sherlock:#F2A24A:#8A5F34 cat:#8C8880:#FFF3DE | petal #FFFFFF,#E0573F
mansion: diamond #7F2F3B #8E3B47 | marble #F6E8CC #C8922E studs #C8922E,#FFF3DE | shelf candle cake clock sofa | top:#C8922E:#7F2F3B sherlock:#FFF3DE:#7F2F3B | dust #FFF6D8
color-code: hex #EDEFE6 #D9DED2 | metal #3F4E49 #F2B233 stripe #F2B233,#3F4E49 | flask lens chest flask plant | goggles:#F2B233:#4FA57A antenna:#E0573F:#F2B233 | bubble #A8DCC0,#FBD07A,#F5AE9E
pyramid: snow #D9EEF0 #C9E5E8 | wood #8A5638 #FFFDF6 hedge #FFFFFF,#F3FAF8 | snowpine snowman snowman gift snowpine | beanie:#D9482F:#FFFDF6 beanie:#4F9A72:#F2B233 | snow #FFFFFF
three-rule: grid #FFF8E4 #F6E2B4 | plain #7CC8B4 #DB6A86 scallop #FFFDF6,#F9BECB | blossom blocks crystal flower blossom | flower:#7CC8B4:#F08AA0 jester:#F08AA0:#7CC8B4 | petal #F9BEC6,#FFE1E1
hidden-num: cobble #C2B8A8 #D3CABB | cloth #E8B040 #3A2F28 studs #3A2F28,#FFFDF6 | castle chest lens column barrel | pirate:#FFF3DE:#D9482F goggles:#8C5A3A:#E8B040 | petal #F6C445,#FFFFFF
janggi: parquet #C78C52 #BD8148 | wood #F3CF85 #7E2A20 stripe #A6362A,#2F6E5A,#E5B23A | hanok lantern piece lantern barrel | gat:#D9482F:#D9482F gat:#4F9A72:#F2B233 | petal #F28A3A,#E9B53C
hedge: lawn #97D36C #88C75E | stone #F8ECCB #3F8A4C hedge #4F9A4C,#5FAF58,#3F8A4C | tree flower flower mushroom tree | straw:#E0573F:#F2B233 sprout:#F2C33C:#5FA457 | petal #FFFFFF,#F9BEC6
letter: stripe #B93A34 #C4463E | hanji #FFF5DE #D9A32E studs #D9A32E,#B93A34 | castle candle column column lantern | captain:#D9482F:#FFC83A crown:#F2B233:#D9482F | petal #F6C445,#FFFFFF
star-jump: stars #233A48 #FFE9A8 | star #F9E3A0 #C8922E scallop #FFD75A,#FFF3C4 | cloud crystal cloud crystal cloud | moon:#F2B233:#FFD75A wizard:#4FA59A:#FFD75A | bubble #FFE28A,#FFFFFF | dark

corner-land: bits #FAF5EA #F28A3A | grid #FFC04D #FFFDF6 stripe #E0573F,#FFFDF6,#4FA57A,#FFFDF6 | shelf blocks blocks plant blocks | builder:#E0573F:#4FA57A propeller:#4FA57A:#F28A3A | dust #FFFFFF
tile-wall: diamond #F5FAF4 #A8D8D2 | plain #3E9A92 #FFFDF6 stripe #FFFDF6,#F2B233 | boat crate column blocks boat | beret:#1F8A84:#F2B233 straw:#F2B233:#1F8A84 | petal #FFFFFF
bug-maze: leaf #79BE5C #6CB050 | turf #BFE07C #C8362A studs #3A2F28,#E0503C | mushroom flower tree mushroom flower | bee:#E0503C:#3A2F28 sprout:#8CC25A:#5FA457 | petal #FFFFFF,#E9B24A
fold-cloth: gingham #FFF6D4 #F6D36A | cloth #EE9BA8 #FFFDF6 scallop #FFFDF6,#F6B5C2 | shelf basket button basket plant | scarf:#D85C74:#D85C74 scarf:#4FA57A:#F2B233 | dust #FFFFFF
long-snake: leaf #2F8262 #287656 | ripple #F6E0A4 #D9482F stripe #D9482F,#F2B233,#4FA57A,#F28A3A | palm rock mushroom palm flower | safari:#F2B233:#D9482F frog:#4FA57A:#4FA57A | petal #C8D77A,#F2B233
slide-maze: brick #6F665C #7E746A | stone #D6CAB2 #4E4238 wall #A39888,#8E8374 | castle chest candle crystal barrel | wizard:#8E2C3A:#F2B233 miner:#D9A25C:#F6BE33 | bubble #FFD97A,#FFF2B8
hexa-land: hex #F9CE62 #EDB843 | wood #8E5A34 #5E3A20 studs #FFD04A,#FFF3DE | barn flower hay flower tree | bee:#F2B233:#4A3A2E bee:#FFF3DE:#F28A3A | petal #FFE08A,#FFFFFF
quilt: knit #E39C88 #D88C78 | cloth #A9CFA6 #FFF5E6 stripe #F2B233,#F6B5C2,#8CC9A8,#FFF3DE | sofa button basket button plant | bunny:#FFF3DE:#F6B5C2 cat:#E39C88:#FFF3DE | dust #FFFFFF

three-num: confetti #3E4A44 #F08AA0 | plain #DB6A45 #FFD04A studs #FFD04A,#FFFDF6 | tent dice trophy balloon dice | cowboy:#FFF3DE:#D9482F party:#4FA57A:#F2B233 | petal #FFD04A,#F08AA0
skewer: brick #9E4A38 #B25A46 | metal #56504A #2F2A28 logs #A9713F,#E3BE84 | tent campfire basket campfire barrel | chef:#D9482F:#F2B233 headband:#FFF3DE:#D9482F | bubble #FFB02E,#FFE28A
one-same: dots #FFF4C2 #FFE896 | plain #EE7C6C #FFFDF6 scallop #FFFDF6,#FFD04A | blossom balloon gift flower balloon | party:#8CC9A8:#F2B233 bunny:#F2B233:#F2B233 | petal #FFFFFF,#F9BEC6
egg-run: road #DDB678 #D2A969 | turf #A2D26A #B27A3E logs #FFF3DE,#E3C58C | barn hay basket cow flower | chick:#F2C33C:#F28A3A straw:#E0573F:#8CC25A | petal #FFE08A,#FFFFFF
light-order: stars #2F403B #FFD97A | metal #4E635B #F2B233 studs #FFE28A,#F2B233 | tent lantern balloon lantern trophy | antenna:#F2B233:#E0573F phones:#4FA57A:#F2B233 | bubble #FFD97A,#FFF2B8 | dark
color-num: diamond #FFDC68 #F9CC4C | plain #FFFDF6 #C8362A stripe #D9482F,#F2B233,#4FA57A,#F08AA0 | bench dice balloon dice trophy | jester:#D9482F:#F2B233 cap:#4FA57A:#F2B233 | petal #E0573F,#4FA57A,#F08AA0
story-memory: cloud #F9DCCB #FFF1E6 | paper #FFF9E8 #8E2C3A posts #D9A32E,#8E2C3A | shelf books sofa books candle | scholar:#F6A08A:#8E2C3A moon:#FFF3DE:#F2B233 | dust #FFF6D8
keep-match: wave #35A79C #4DB6AB | ripple #FFEFC4 #EE7C6C scallop #EE7C6C,#FFC9B8 | boat fish shell fish rock | snorkel:#EE7C6C:#F2B233 snorkel:#F2C33C:#4FA57A | bubble #FFFFFF,#D6F5EA
cup-order: tile #EF6351 #FFF3E4 | plain #FFE28A #FFFDF6 studs #EF6351,#FFFDF6 | tent trophy bench balloon trophy | headband:#4FA57A:#FFFDF6 propeller:#EF6351:#F2B233 | petal #FFFFFF,#F2B233

life-road: lawn #C6E592 #B7DA80 | plain #FFF0CC #E0705A stripe #E0573F,#F28A3A,#F2C33C,#7CC05E,#4FA59A | houses balloon car tree houses | cap:#F2B233:#E0573F flower:#F28A3A:#FFFDF6 | petal #FFFFFF,#FFE28A
island: wave #4DB7BE #69C6CB | ripple #A9E0D6 #F3D9A0 scallop #F7E4B4,#FFFDF6 | palm boat chest boat palm | pirate:#F2B233:#D9482F builder:#D9A25C:#4FA57A | petal #FFFFFF
gem-shop: diamond #203F39 #274A43 | marble #F7F2E8 #D9A32E studs #EF6F6C,#5FC9A8,#FFC94A | crystal crystal chest shelf crystal | top:#5FC9A8:#D9A32E goggles:#D9A32E:#EF6F6C | bubble #FFE28A,#FFFFFF
bean-farm: rows #9B6B45 #8C5D3A | weave #EBCB92 #4F9A4C hedge #6DB35A,#8CC25A | barn basket hay flower windmill | straw:#8CC25A:#E0573F sprout:#F2B233:#5FA457 | petal #C8D77A,#FFE08A
world-trip: cloud #A9DDD9 #F4FCFA | map #E3F2DA #E08A3A rope #F2B233,#FFF3DE | boat globe gift globe balloon | captain:#F2B233:#FFC83A safari:#8CC9A8:#E0573F | petal #FFFFFF
town-buy: brick #CDBFAE #DCD0C0 | turf #95CF85 #C8452F posts #F2C33C,#C8452F | houses houses car tree coins | top:#F2B233:#C8452F conductor:#E0705A:#FFC83A | petal #FFFFFF,#F3C65C
money-wheel: dots #FFE9A8 #F9D877 | felt #2B7455 #F2C14E studs #F2C14E | tent coins trophy chest coins | top:#8CC25A:#F2C14E cap:#F2B233:#2B7455 | petal #FFC83A,#FFFFFF

rank-cards: diamond #2E7665 #35836F | hanji #F9E8BE #BF3A2C stripe #BF3A2C,#F2B233,#2E7665,#FFFDF6 | hanok lantern column piece lantern | crown:#BF3A2C:#FFC83A gat:#FFF3DE:#D9482F | petal #F6C445,#E2664F
train-line: cobble #A79985 #B6A995 | map #EAF3D4 #5E3E2A stripe #7A5236,#D9CDB8 | train tree houses train pine | conductor:#D9482F:#FFC83A captain:#4F9A72:#FFC83A | petal #FFFFFF
castle-road: grass #93C96A #86BC5E | stone #CFC8BA #8C8374 wall #B9B0A0,#A79E8E | castle column tree houses column | crown:#F2B233:#D9482F miner:#8C8880:#D9482F | petal #F6C445,#E2664F
era-line: road #C4905E #B98452 | paper #F9EBCB #6E3626 rope #A9713F,#6E3626 | hanok column books chest column | scholar:#C8452F:#F2B233 gat:#D9A25C:#D9482F | petal #E9B53C,#FFF3DE
when: tile #F2E8D4 #DCCBAA | paper #FFFDF4 #2F6E5E posts #D9A32E,#2F6E5E | clock clock books globe clock | goggles:#D9A32E:#C8452F scholar:#4F9A72:#D9A32E | dust #FFF6D8
king-seat: diamond #A8322C #B93E36 | hanji #FBEBC2 #D9A32E stripe #D9A32E,#A8322C | hanok candle column lantern column | gat:#4F9A72:#D9482F crown:#FFF3DE:#D9A32E | petal #FFC83A,#FFFFFF

code-bot: grid #E9F1E6 #CBDDCB | metal #38463F #F28A3A stripe #F28A3A,#38463F | flask blocks cones crate trophy | antenna:#8CC9A8:#F28A3A antenna:#F28A3A:#F2C33C | dust #FFFFFF
habitat: bits #8CC87E #6DB26A | turf #F0DDAE #5B8C50 hedge #5B8C50,#8CC25A,#D9A25C | pine rock tree mushroom pine | bear:#A8693F:#F6D2A0 bunny:#FFF3DE:#D9A25C | petal #FFFFFF,#C8D77A
water-drop: cloud #B9E3E4 #F6FDFC | grid #FAFDF6 #3FA3A6 scallop #FFFFFF,#CDEDEE | cloud flask cloud plant cloud | cloudhat:#6CC5C8:#FFFFFF goggles:#F2C33C:#3FA3A6 | bubble #FFFFFF,#8FD6D6
bird-wood: leaf #DDA24A #D1943C | wood #F6E3BC #7E5232 logs #9A6A44,#E3BE84 | pine houses tree pine mushroom | chick:#E0573F:#F2B233 safari:#8CC25A:#7E5232 | petal #E0703A,#F2C33C
tube-ball: tile #F7FAF2 #DCEBDD | plain #FFE07A #DF5F50 posts #DF5F50,#FFFDF6 | flask flask plant flask shelf | goggles:#DF5F50:#F2B233 goggles:#4FA57A:#FFFDF6 | bubble #A8DCC0,#FBD07A,#F5AE9E
atom-team: hex #2C7C70 #37897C | plain #F4FBF2 #F2B233 studs #E0573F,#F2B233,#FFFDF6 | flask blocks flask globe plant | antenna:#FFF3DE:#E0573F scholar:#F2B233:#2C7C70 | bubble #FFE28A,#F5AE9E

sink-island: wave #2B8793 #3B97A2 | plain #F6E2AA #FFFDF6 scallop #FFFDF6,#BFE6E4 | boat chest palm rock boat | captain:#FFF3DE:#FFC83A pirate:#E0705A:#D9482F | bubble #FFFFFF,#D6F5EA
quiet-order: snow #EDEADF #E0DCCD | chalk #45362F #D9A55E posts #FFD04A,#8A5A38 | snowpine candle sofa candle plant | bunny:#FFF3DE:#F6B5A6 moon:#F2B233:#FFF3C4 | snow #FFFFFF
hundred-stairs: cobble #8F9A84 #9DA892 | stone #F4B566 #6B5644 wall #E3C9A0,#CDB088 | pine rock column flower pine | beanie:#E0573F:#F2C33C beanie:#4F9A72:#FFFDF6 | petal #FFFFFF
firework: stars #1D2D42 #FFE28A | star #A8322C #FFC83A studs #FFC83A,#FFFDF6 | hanok lantern lantern balloon lantern | party:#F2B233:#E0573F party:#4FA59A:#FFD04A | bubble #FFD97A,#FFB0A0,#A8DCC0 | dark
doctor-team: tile #FFFFFF #CFEBDD | plain #FCFBF4 #E0503C stripe #E0503C,#FFFDF6 | houses flask plant flask houses | nurse:#FFF3DE:#E0403A nurse:#8CC9A8:#E0403A | bubble #A8DCC0,#FFFFFF
`;
const pair = (t) => t.trim().split(/\s+/), LOOKS = {};
for (const l of L.split('\n')) { const m = l.match(/^([\w-]+): (.*)$/); if (!m) continue; const [g, b, p, r, f, x] = m[2].split('|').map(pair); LOOKS[m[1]] = { id: m[1], k: g[0], g: g.slice(1), b: b[0], t: b.slice(1, 3), trim: b[3], tc: b[4].split(','), props: p, bots: r.map((q) => q.split(':')), fly: [f[0], f[1].split(',')], dark: x?.[0] === 'dark' }; }
export { LOOKS };
