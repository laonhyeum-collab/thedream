// 작품(탭) 목록. 새 작품은 폴더(missions.js·scene.js)를 만들고 맨 아래 줄에 더해요. 별: 1 쉬움, 2 보통, 3 도전
//   lessons 가 있으면 차시마다 시작 단추가 따로 나와요(steps 안의 'warm' 은 연습 마당 자리).
//   create(box) → 입체 무대,  exec(o, c) → 블록 하나 실행,  gauge(m, c) → 왼쪽 위 숫자판
import { eiffel } from './eiffel/land.js';
import parthenon from './parthenon/missions.js'; import * as parthenonS from './parthenon/scene.js';
import { land } from '../kit.js';
import wall from './wall/missions.js'; import * as wallS from './wall/scene.js';
import { stones } from '../warm/stones.js'; import { warmStones } from '../warm/stones-scene.js';
import { warmPond } from '../warm/pond.js';
import canyon from './canyon/missions.js'; import * as canyonS from './canyon/scene.js';
import pyramid from './pyramid/missions.js'; import * as pyramidS from './pyramid/scene.js';
import star from './star/missions.js'; import * as starS from './star/scene.js';
import taj from './taj/missions.js'; import * as tajS from './taj/scene.js';
import mill from './mill/missions.js'; import * as millS from './mill/scene.js';
import jeju from './jeju/missions.js'; import * as jejuS from './jeju/scene.js';
import geyser from './geyser/missions.js'; import * as geyserS from './geyser/scene.js';
import savanna from './savanna/missions.js'; import * as savannaS from './savanna/scene.js';
import reef from './reef/missions.js'; import * as reefS from './reef/scene.js';
import henge from './henge/missions.js'; import * as hengeS from './henge/scene.js';
import suwon from './suwon/missions.js'; import * as suwonS from './suwon/scene.js';
import iguazu from './iguazu/missions.js'; import * as iguazuS from './iguazu/scene.js';
import causeway from './causeway/missions.js'; import * as causewayS from './causeway/scene.js';

// 연습 마당: 그날 배우는 것(kind)을 징검다리 놀이로 먼저 익혀요
const yard = (kind, go, item, to) => warmStones(stones({ kind, go, item, to }));
export const LANDS = [
  eiffel,
  land(parthenon, parthenonS.conf, parthenonS.scene, yard('order', '기둥 세우러 가기', '대리석', '신전')),
  land(wall, wallS.conf, wallS.scene, yard(null, '성벽 이으러 가기', '벽돌', '성벽')),
  land(canyon, canyonS.conf, canyonS.scene, yard('until', '다리 놓으러 가기', '널빤지', '협곡')),
  land(pyramid, pyramidS.conf, pyramidS.scene, yard('variable', '겉돌 쌓으러 가기', '겉돌', '피라미드')),
  land(star, starS.conf, starS.scene, yard('chain', '첨성대로 가기', '화강암', '첨성대')),
  land(taj, tajS.conf, tajS.scene, yard('coord', '궁전으로 가기', '진흙', '타지마할')),
  land(mill, millS.conf, millS.scene, warmPond({ go: '풍차로 가기' })),
  land(jeju, jejuS.conf, jejuS.scene, yard('signal', '바닷가로 가기', '현무암', '제주')),
  land(geyser, geyserS.conf, geyserS.scene, yard('wait', '온천으로 가기', '조약돌', '온천')),
  land(savanna, savannaS.conf, savannaS.scene, yard('clone', '초원으로 가기', '풀씨', '초원')),
  land(reef, reefS.conf, reefS.scene, yard('nest', '바다로 가기', '아기 산호', '산호초')),
  land(henge, hengeS.conf, hengeS.scene, warmPond({ go: '돌 세우러 가기' })),
  land(suwon, suwonS.conf, suwonS.scene, yard('func', '화성으로 가기', '벽돌', '화성')),
  land(iguazu, iguazuS.conf, iguazuS.scene, yard('clone', '폭포로 가기', '물방울', '폭포')),
  land(causeway, causewayS.conf, causewayS.scene, yard('param', '돌기둥으로 가기', '육각돌', '돌기둥 길')),
];
