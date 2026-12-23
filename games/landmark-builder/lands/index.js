// 작품(탭) 목록. 새 작품은 폴더(missions.js·scene.js)를 만들고 맨 아래 줄에 더해요. 별: 1 쉬움, 2 보통, 3 도전
//   lessons 가 있으면 차시마다 시작 단추가 따로 나와요(steps 안의 'warm' 은 연습 마당 자리).
//   create(box) → 입체 무대,  exec(o, c) → 블록 하나 실행,  gauge(m, c) → 왼쪽 위 숫자판
import { eiffel } from './eiffel/land.js';
import { MISSIONS as M2 } from './parthenon/missions.js';
import { createAthens } from './parthenon/scene.js';
import { land } from '../kit.js';
import wall from './wall/missions.js'; import * as wallS from './wall/scene.js';
import { stones } from '../warm/stones.js'; import { warmStones } from '../warm/stones-scene.js';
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

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const LANDS = [
  eiffel,
  {
    id: 'parthenon', name: '파르테논 신전', where: '그리스 아테네', star: 1, learn: '반복, 이동 거리', lead: '기둥을 하나씩 세워 여신의 신전을 지어요.', finish: '파르테논 신전을 완성했어요!', tap: '신전', alt: '파르테논 신전을 짓는 입체 화면. 끌면 둘러볼 수 있어요.',
    missions: M2, create: createAthens, prepare: (city, i) => city.prepare(i, M2),
    art: '<path d="M32 7L57 21H7ZM10 25H54M8 56H56M14 28V52M23 28V52M32 28V52M41 28V52M50 28V52"/>',
    gauge(m, c) { return m.goal ? ['이동', c.at, '걸음'] : null; },
    begin(m) { return { at: 0, seen: new Set(m.first ? [0] : []) }; },
    async exec(o, c, m, city) {
      const side = m.id === 'side', end = side ? 70 : 34;
      if (o.type === 'go') { const to = Math.min(end + 2, c.at + o.v); await city.walk(side, c.at, to); c.at += o.v; }
      if (o.type === 'col') { if (c.at > end) return false; await city.col(side, c.at, !m.goal.includes(c.at) || c.seen.has(c.at)); c.seen.add(c.at); }
      if (o.type === 'roof') await city.roof();
      if (o.type === 'cols') await city.cols(o.v);
      if (o.type === 'pcol') await city.pcol(o.v);
      if (o.type === 'proof') await city.proof(o.v);
    },
    after: (m, city) => city.bonus(m.id),
    story: (d) => [(d.pcol || d.cols) && `${d.pcol ? d.pcol + ' ' : ''}기둥${d.cols ? ` ${d.cols}개` : ''}`, d.proof && `${d.proof} 지붕`],
  },
  { ...land(wall, wallS.conf, wallS.scene), warm: warmStones(stones({ to: '성벽', go: '성벽 쌓으러 가기' })) },
  land(canyon, canyonS.conf, canyonS.scene), land(pyramid, pyramidS.conf, pyramidS.scene), land(star, starS.conf, starS.scene), land(taj, tajS.conf, tajS.scene), land(mill, millS.conf, millS.scene), land(jeju, jejuS.conf, jejuS.scene), land(geyser, geyserS.conf, geyserS.scene), land(savanna, savannaS.conf, savannaS.scene), land(reef, reefS.conf, reefS.scene), land(henge, hengeS.conf, hengeS.scene), land(suwon, suwonS.conf, suwonS.scene), land(iguazu, iguazuS.conf, iguazuS.scene), land(causeway, causewayS.conf, causewayS.scene),
];
