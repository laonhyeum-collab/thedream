// 파르테논 신전. 1걸음 = 진짜 1m (기둥 사이 4m, 앞줄 8개, 옆줄 17개)
import { TYPES, SWATCH, b, secretJudge } from '../../core.js';

export const COLORS = { 흰색: '#F4EBDA', 금색: '#EDB93C', 딸기색: '#EE8F93', 민트색: '#8CD0AC', 초콜릿색: '#8A5A3C' };
Object.assign(SWATCH, COLORS);
Object.assign(TYPES, {
  col:    { label: '기둥 세우기', kind: 'build', icon: 'col' },
  go:     { label: '옆으로 □걸음 가기', kind: 'move', icon: 'go', opts: [2, 3, 4, 5, 6], def: 4 },
  roof:   { label: '지붕 올리기', kind: 'build', icon: 'roof' },
  pcol:   { label: '기둥은 □', kind: 'deco', icon: 'paint', opts: Object.keys(COLORS), def: '금색' },
  proof:  { label: '지붕은 □', kind: 'deco', icon: 'paint', opts: Object.keys(COLORS), def: '딸기색' },
  cols:   { label: '앞 기둥은 □개', kind: 'var', icon: 'col', opts: [3, 4, 5, 6, 8], def: 5 },
});
TYPES.repeat.opts = [1, 2, 3, 4, 5, 6, 7, 8, 16];

// 걸음 → 기둥이 서는 자리들. first: 벌써 서 있는 모퉁이 기둥
export function spots(ops) { let at = 0; const L = []; for (const o of ops) { if (o.type === 'go') at += o.v; if (o.type === 'col') L.push({ op: o, at }); } return L; }
function row(goal, first) {
  return (ops) => {
    const L = spots(ops), at = L.map((l) => l.at), all = first ? [0, ...at] : at;
    if (!L.length) return { why: '기둥이 없어요. 「기둥 세우기」를 넣어 봐요.' };
    if (new Set(all).size < all.length) return { why: '같은 자리에 기둥이 겹쳤어요. 기둥을 세운 다음에는 옆으로 가야 해요.' };
    const bad = at.findIndex((x) => !goal.includes(x));
    if (bad >= 0) { const last = goal[goal.length - 1]; return { why: at[bad] > last && at.slice(0, bad).every((x) => goal.includes(x)) ? '기둥이 바닥 끝을 지나쳤어요. 기둥 수를 줄여 봐요.' : `기둥 사이가 설계도와 달라요. 노란 동그라미는 ${goal[1] - goal[0]}걸음마다 하나씩 있어요.` }; }
    if (at.length < goal.length) return { why: `기둥을 ${at.length}개 세웠어요. ${goal.length - at.length}개 더 필요해요.` };
    return { ok: true };
  };
}
const line = (n, from = 0) => Array.from({ length: n }, (_, i) => from + i * 4);

export const MISSIONS = [
  {
    id: 'three', name: '첫 기둥', learn: '순서',
    title: '기둥 3개를 세워요',
    say: '기둥을 하나 세우고, 옆으로 4걸음 가요. 노란 동그라미마다 기둥을 세워 주세요.',
    tip: '「지어 보기」를 먼저 눌러 봐요. 그다음 모자란 블록을 이어 붙여요.',
    think: '기둥을 세웠으면 다음 동그라미로 걸어가야 해요. 그다음엔 무엇을 할까요?',
    palette: ['col', 'go'], start: [b('col'), b('go', 4), b('col')], par: 6, goal: line(3), judge: row(line(3)),
    answer: [b('col'), b('go', 4), b('col'), b('go', 4), b('col')],
    done: '기둥이 나란히 섰어요!',
    fact: '파르테논은 약 2,400년 전 그리스 아테네에 지은 신전이에요. 지혜의 여신 아테나를 모셨어요.',
  },
  {
    id: 'front', name: '앞줄', learn: '반복',
    title: '앞줄에 기둥 8개를 세워요',
    say: '세우고 가고, 세우고 가고! 똑같은 일을 몇 번 하면 8개가 될까요?',
    tip: '「2번 반복하기」의 흰 숫자를 눌러서 바꿔 봐요.',
    think: '한 번 반복할 때 기둥이 하나 서요. 8개를 세우려면 몇 번 반복할까요?',
    palette: ['col', 'go', 'repeat'], start: [b('repeat', 2, [b('col'), b('go', 4)])], par: 5, goal: line(8), judge: row(line(8)),
    answer: [b('repeat', 8, [b('col'), b('go', 4)])],
    done: '앞줄이 완성됐어요!',
    fact: '진짜 파르테논도 앞쪽 기둥이 8개예요. 기둥 하나는 높이가 10m쯤으로 3층 건물만 해요.',
  },
  {
    id: 'side', name: '옆줄', learn: '숫자 바꾸기',
    title: '옆줄 끝까지 세워요',
    say: '모퉁이 기둥은 벌써 있어요. 옆으로 16개를 더 세워요. 그런데 이대로 지으면 너무 촘촘해요!',
    tip: '먼저 지어 보고, 기둥이 어디에 섰는지 봐요. 숫자 하나만 바꾸면 돼요.',
    think: '기둥이 동그라미까지 못 갔어요. 몇 걸음씩 가면 될까요?',
    palette: ['col', 'go', 'repeat'], start: [b('repeat', 16, [b('go', 2), b('col')])], par: 5, first: true, goal: line(16, 4), judge: row(line(16, 4), true),
    answer: [b('repeat', 16, [b('go', 4), b('col')])],
    done: '기둥이 빙 둘러섰어요!',
    fact: '모퉁이 기둥까지 세면 옆줄은 17개예요. 앞줄 8개의 두 배보다 하나 더 많아요.',
  },
  {
    id: 'mine', name: '나만의 신전', learn: '스스로 만들기',
    title: '나만의 신전으로 바꿔요',
    say: '지붕을 올리고, 장소와 색을 골라요. 기둥 수를 바꿔도 돼요. 친구와 다른 신전을 만들어요!',
    tip: '「장소는 노을」의 흰 칸을 누르면 바닷속이나 달나라로 갈 수 있어요.',
    think: '지붕은 올렸나요? 장소와 색도 하나씩 골라 봐요.',
    palette: ['roof', 'place', 'pcol', 'proof', 'cols'], start: [b('place', '노을')], par: 24,
    need: [[['roof'], true], [['place']], [['pcol', 'proof']]], free: ['cols'],
    answer: [b('roof'), b('place', '바닷속'), b('pcol', '딸기색')],
    judge(ops) {
      const n = (...t) => ops.filter((o) => t.includes(o.type)).length;
      if (n('roof') !== 1) return { why: n('roof') ? '지붕은 한 번만 올려요.' : '아직 지붕이 없어요. 「지붕 올리기」를 넣어 봐요.' };
      if (!n('place')) return { why: '신전을 어디에 지을까요? 「장소는」 블록을 넣어 봐요.' };
      if (!n('pcol', 'proof')) return { why: '색을 골라 볼까요? 「기둥은」이나 「지붕은」 블록을 넣어 봐요.' };
      return { ok: true };
    },
    done: '세상에 하나뿐인 신전이에요!',
    fact: '지금은 하얗게 보이지만, 옛날 파르테논의 조각은 여러 가지 색으로 칠해져 있었어요.',
  },
  {
    id: 'secret', name: '비밀 장치', learn: '누르면 움직이기',
    title: '비밀 장치를 숨겨요',
    say: '신전을 누르면 깜짝 놀랄 일이 생기게 해요. 「작품을 누르면」 안에 블록을 2개 넘게 넣어 주세요.',
    tip: '다 지은 다음 신전을 눌러 봐요!',
    think: '누가 찾아오면 좋을까요? 손님도 부르고 폭죽도 터뜨려 봐요.',
    palette: ['secret', 'guest', 'boom', 'glow'], start: [b('secret', undefined, [])], par: 24, judge: secretJudge,
    answer: [b('secret', undefined, [b('guest'), b('boom')])],
    done: '', fact: '파르테논은 1987년에 유네스코 세계유산이 된 「아테네 아크로폴리스」 안에 있어요.',
  },
];
