// 연습 마당 「벽돌 나르기」: 작품을 짓기 전에 그날 배울 블록을 놀이로 익혀요. 이 파일은 반복을 배우는 날의 징검다리예요.
//   far: 건너편 땅까지 몇 칸,  gap: 돌이 없는 칸.  다 건너면 벽돌 하나를 내려놓아요.
import { TYPES, b, count } from '../core.js';

Object.assign(TYPES, {
  hop: { label: '한 칸 뛰기', kind: 'move', icon: 'hop', by: 1 },
  leap: { label: '두 칸 뛰기', kind: 'var', icon: 'leap', by: 2 },
});
// 코드대로 뛰었을 때 어디서 어떻게 끝나는지: ok | none | water(돌이 없는 자리) | mud(너무 멀리) | stone(돌 위에서 멈춤)
export function jump(m, ops) {
  let at = 0, n = 0;
  for (const o of ops) { const by = TYPES[o.type]?.by; if (!by) continue; at += by; n++; if (at > m.far) return { end: 'mud', at, n }; if (m.gap.includes(at)) return { end: 'water', at, n }; }
  return { end: !n ? 'none' : at === m.far ? 'ok' : 'stone', at, n };
}
const WHY = {
  none: () => '아직 뛰지 않았어요. 뛰기 블록을 넣어 봐요.',
  water: (n) => `${n}번째 뛴 자리에 돌이 없어서 풍덩! 돌이 멀리 있으면 몇 칸을 뛰어야 할까요?`,
  mud: () => '너무 많이 뛰어서 돼지네 진흙탕에 철퍼덕! 조금만 줄여 봐요.',
  stone: (n) => `${n}번 뛰고 멈췄더니 돌이 가라앉았어요! 건너편 땅까지 몇 번 더 뛰어야 할까요?`,
};
const R = 'repeat';
const make = (m) => ({ ...m, goal: [], free: true, par: count(m.answer) + 1, judge(ops) { const r = jump(this, ops); return r.end === 'ok' ? { ok: true } : { why: WHY[r.end](r.n) }; } });

// to: 짓는 작품에서 짐이 가는 곳(예: '성벽'),  item: 나르는 짐
export const stones = ({ to, go, item = '벽돌' }) => ({
  id: 'stones', words: { hat: '출발하면', run: '건너 보기', busy: '건너는 중…', again: '다시 건너 보기', next: `다음 ${item} 나르기`, last: go, count: '건넜어요' }, gauge: ['뛴 횟수', 'n', '번'],
  missions: [
    make({ id: 's1', name: '연습 1', learn: '순서', far: 4, gap: [], title: `첫 번째 ${item}을 날라요`, say: `${item}을 이고 강을 건너요. 돌을 하나씩 밟고 건너편 땅까지 가야 해요.`, tip: '「건너 보기」를 눌러 봐요. 그다음 모자란 만큼 「한 칸 뛰기」를 더 붙여요.', think: '돌 세 개를 밟고 땅까지 가려면 모두 몇 번 뛰어야 할까요?',
      palette: ['hop'], start: [b('hop'), b('hop')], answer: [b('hop'), b('hop'), b('hop'), b('hop')], done: `첫 번째 ${item} 도착!`, fact: '그런데 돌이 훨씬 많으면 블록을 계속 붙여야 할까요?' }),
    make({ id: 's2', name: '연습 2', learn: '반복', far: 8, gap: [], title: `두 번째 ${item}을 날라요`, say: '돌이 많아졌어요! 「반복하기」가 있으면 뛰기 블록은 하나면 돼요.', tip: '돌을 세어 보고 「2번 반복하기」의 흰 숫자를 눌러 바꿔요.', think: '한 번 반복할 때 한 칸을 뛰어요. 땅에 내리는 것까지 세면 몇 번일까요?',
      palette: ['hop', R], start: [b(R, 2, [b('hop')])], answer: [b(R, 8, [b('hop')])], done: `두 번째 ${item} 도착!`, fact: '블록 두 개로 여덟 번을 뛰었어요. 똑같은 일은 반복하기에 맡겨요.' }),
    make({ id: 's3', name: '연습 3', learn: '무늬를 반복하기', far: 9, gap: [2, 5, 8], title: `마지막 ${item}은 혼자 날라요`, say: '이번에는 빈 화면이에요. 돌이 가까이, 멀리, 가까이, 멀리! 되풀이되는 무늬를 찾아 봐요.', tip: '돌 사이를 잘 봐요. 가까우면 「한 칸 뛰기」, 멀면 「두 칸 뛰기」예요.', think: '「한 칸, 두 칸」이 한 묶음이에요. 이 묶음이 몇 번 되풀이되나요?',
      palette: ['hop', 'leap', R], start: [], answer: [b(R, 3, [b('hop'), b('leap')])], done: `${item}을 모두 날랐어요!`, fact: `이제 ${item === '벽돌' ? '이 벽돌로' : '이 철 조각으로'} ${to}을 쌓아요. 방금 쓴 「반복하기」가 또 나와요!` }),
  ],
});
