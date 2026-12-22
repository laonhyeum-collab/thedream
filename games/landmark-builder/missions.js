// 공사 순서 4개. 숫자는 진짜 에펠탑 크기(m)를 어림한 값이에요.
export const TYPES = {
  leg:    { label: '다리 세우기', kind: 'build', icon: 'leg' },
  turn:   { label: '다음 자리로 가기', kind: 'move', icon: 'turn', def: 90 },
  floor:  { label: '철골 한 층 쌓기', kind: 'build', icon: 'floor' },
  change: { label: '너비를 □ 줄이기', kind: 'var', icon: 'var', opts: [2, 5, 10], def: 10 },
  repeat: { label: '□번 반복하기', kind: 'loop', icon: 'loop', opts: [1, 2, 3, 4, 5, 6, 7, 8], def: 2 },
  top:    { label: '꼭대기 올리기', kind: 'build', icon: 'top' },
  paint:  { label: '□으로 칠하기', kind: 'deco', icon: 'paint', def: '갈색', opts: ['갈색', '금색', '빨간색', '초록색', '분홍색'] },
  on:     { label: '전구 1초 켜기', kind: 'light', icon: 'on' },
  off:    { label: '전구 1초 끄기', kind: 'light', icon: 'off' },
};
export const PAINT = { 갈색: '#8A5A3C', 금색: '#D9A02E', 빨간색: '#C8442F', 초록색: '#4E8B5F', 분홍색: '#E07C95' };
const b = (type, v, body) => ({ type, v, body });

// 한 단계에 새로운 것 하나씩. 처음 코드는 거의 채워져 있고, 막히면 「힌트 보기」가 도와줘요.
export const MISSIONS = [
  {
    id: 'legs', name: '네 다리', learn: '순서',
    title: '네 다리를 세워요',
    say: '다리 하나를 세우고, 다음 자리로 가요. 다리 4개를 모두 세워 주세요.',
    tip: '「지어 보기」를 먼저 눌러 봐요. 그다음 모자란 블록을 이어 붙여요.',
    think: '다리를 하나 세웠으면 옆자리로 걸어가야 해요. 그다음엔 무엇을 할까요?',
    palette: ['leg', 'turn'], start: [b('leg'), b('turn', 90), b('leg')], par: 8,
    answer: [b('leg'), b('turn', 90), b('leg'), b('turn', 90), b('leg'), b('turn', 90), b('leg')],
    fact: '진짜 에펠탑은 1889년 파리 만국박람회에 맞춰 세웠어요. 네 다리는 동쪽, 서쪽, 남쪽, 북쪽을 하나씩 가리켜요.',
  },
  {
    id: 'lower', name: '철골 쌓기', learn: '반복',
    title: '철골을 3층 쌓아요',
    say: '지금 코드는 1층만 쌓아요. 똑같은 블록을 또 놓지 않고 3층을 쌓아 볼까요?',
    tip: '「1번 반복하기」의 흰 숫자를 눌러서 바꿔 봐요.',
    think: '1층 쌓는 일을 몇 번 하면 3층이 될까요?',
    palette: ['floor', 'change', 'repeat'], start: [b('repeat', 1, [b('floor'), b('change', 10)])], par: 6, width: 70,
    goal: [70, 60, 50, 40],
    answer: [b('repeat', 3, [b('floor'), b('change', 10)])],
    fact: '에펠탑은 철 조각 1만 8천 개쯤을 못(리벳) 250만 개로 이어 붙였어요.',
  },
  {
    id: 'upper', name: '곡선 만들기', learn: '숫자 바꾸기',
    title: '사라진 탑 끝을 찾아요',
    say: '이대로 지으면 탑 끝이 사라져요! 위쪽 4층은 너비를 조금씩만 줄여 주세요.',
    tip: '먼저 지어 보고, 어디서부터 빨갛게 되는지 봐요. 숫자 하나만 바꾸면 돼요.',
    think: '너비가 어디서부터 너무 작아졌을까요? 아래쪽 반복 안을 살펴봐요.',
    palette: ['floor', 'change', 'repeat'], start: [b('repeat', 4, [b('floor'), b('change', 5)]), b('repeat', 4, [b('floor'), b('change', 5)])], par: 6, width: 40,
    goal: [40, 35, 30, 25, 20, 18, 16, 14, 12],
    answer: [b('repeat', 4, [b('floor'), b('change', 5)]), b('repeat', 4, [b('floor'), b('change', 2)])],
    fact: '탑이 부드럽게 휘어진 건 멋 때문만이 아니에요. 아래가 넓으면 센 바람에도 잘 버텨요.',
  },
  {
    id: 'light', name: '불 밝히기', learn: '스스로 만들기',
    title: '파리의 밤을 밝혀요',
    say: '꼭대기를 올리고 마음에 드는 색으로 칠해요. 그리고 전구를 3번 반짝이게 해 주세요!',
    tip: '켜지기만 하면 반짝이지 않아요. 반복 안에 어떤 블록을 더 넣을까요?',
    think: '반짝이려면 켜진 다음에 무엇을 해야 할까요? 꼭대기도 잊지 마세요.',
    palette: ['top', 'paint', 'on', 'off', 'repeat'], start: [b('paint', '갈색'), b('repeat', 3, [b('on')])], par: 8,
    answer: [b('top'), b('paint', '금색'), b('repeat', 3, [b('on'), b('off')])],
    fact: '밤이 되면 에펠탑은 전구 2만 개로 반짝여요. 꼭대기까지 높이는 330m, 아파트 110층쯤이에요!',
  },
];

// 코드 → 할 일 목록(반복은 풀어서). 블록마다 id 가 있어서 지금 하는 블록을 빛나게 할 수 있어요.
export function flatten(list, out = []) {
  for (const x of list) {
    if (out.length > 200) break;
    if (x.type === 'repeat') for (let k = 0; k < x.v; k++) { out.push({ type: 'loop', id: x.id, k: k + 1 }); flatten(x.body, out); }
    else out.push({ type: x.type, v: x.v, id: x.id });
  }
  return out;
}
export const count = (list) => list.reduce((n, x) => n + 1 + (x.body ? count(x.body) : 0), 0);

// 층마다 아래 너비·위 너비를 정해요: 위 너비 = 다음 층이 시작하는 너비
export function layers(ops, width) {
  const L = []; let w = width;
  for (const o of ops) { if (o.type === 'change') w -= o.v; if (o.type === 'floor') L.push({ op: o, w0: w }); }
  L.forEach((l, i) => { l.w1 = i + 1 < L.length ? L[i + 1].w0 : w; });
  return L;
}

// 결과 확인: { ok, why } — why 는 무엇이 다르고 어떻게 고칠지
export function judge(m, ops) {
  if (m.id === 'legs') {
    let h = 0; const at = [];
    for (const o of ops) { if (o.type === 'turn') h = (h + o.v) % 360; if (o.type === 'leg') at.push(h); }
    const set = new Set(at);
    if (!at.length) return { why: '다리가 없어요. 「다리 세우기」를 넣어 봐요.' };
    if (set.size < at.length) return { why: '같은 자리에 다리가 겹쳤어요. 다리를 세운 다음에는 다음 자리로 가야 해요. 다리는 모두 4개예요.' };
    if (set.size < 4) return { why: `다리가 ${set.size}개예요. ${4 - set.size}개 더 필요해요.` };
    return { ok: true };
  }
  if (m.goal) {
    const L = layers(ops, m.width), n = m.goal.length - 1;
    if (L.some((l) => l.w0 <= 0 || l.w1 <= 0)) return { why: '너비가 0m가 돼서 탑이 사라졌어요! 위쪽에서는 조금씩만 줄여 봐요.' };
    if (L.length !== n) return { why: `설계도는 ${n}층인데 ${L.length}층을 쌓았어요. 반복하는 수를 바꿔 봐요.` };
    const bad = L.findIndex((l, i) => l.w0 !== m.goal[i] || l.w1 !== m.goal[i + 1]);
    if (bad === 0 && L[0].w0 !== m.goal[0]) return { why: '첫 층부터 너비가 달라요. 층을 먼저 쌓고, 그다음에 너비를 바꿔 봐요.' };
    if (bad >= 0) return { why: `${bad + 1}층부터 설계도와 달라요. ${bad + 1}층 위쪽은 ${m.goal[bad + 1]}m여야 하는데 ${L[bad].w1}m가 됐어요.` };
    return { ok: true };
  }
  let tops = 0, blinks = 0, st = '';
  for (const o of ops) {
    if (o.type === 'top') tops++;
    if (o.type === 'on') st = 'on'; if (o.type === 'off') { if (st === 'on') blinks++; st = ''; }
  }
  if (tops !== 1) return { why: tops ? '꼭대기는 한 번만 올려요.' : '아직 꼭대기가 없어요. 「꼭대기 올리기」를 넣어 봐요.' };
  if (blinks < 3) return { why: blinks ? `${blinks}번 반짝였어요. 3번 반짝이게 해 봐요.` : '전구가 반짝이지 않았어요. 켠 다음에 꺼야 반짝여요.' };
  return { ok: true };
}

// 힌트: 지금 코드와 예시 답을 견줘서 다음에 할 일 하나를 골라요.
//   { do: 'run' } | { do: 'add', type, list, i } | { do: 'val', id, v } | { do: 'del', id }
export function nextStep(m, prog) {
  if (judge(m, flatten(prog)).ok) return { do: 'run' };
  let mine = prog, ans = m.answer;
  if (m.id === 'light') {                       // 꼭대기·색은 어디에 놓아도 돼요
    const tops = prog.filter((x) => x.type === 'top');
    if (!tops.length) return { do: 'add', type: 'top', list: prog, i: 0 };
    if (tops[1]) return { do: 'del', id: tops[1].id };
    const main = (l) => l.filter((x) => x.type !== 'top' && x.type !== 'paint'); mine = main(prog); ans = main(ans);
  }
  return (function diff(list, want, real) {
    for (let i = 0; i < Math.max(list.length, want.length); i++) {
      const a = list[i], w = want[i], at = a ? real.indexOf(a) : real.length;
      if (!w) return { do: 'del', id: a.id };
      if (!a) return { do: 'add', type: w.type, list: real, i: at };
      if (a.type !== w.type) return want.length > list.length ? { do: 'add', type: w.type, list: real, i: at } : { do: 'del', id: a.id };
      if (w.body) { const d = diff(a.body, w.body, a.body); if (d) return d; }
      if (TYPES[w.type].opts && a.v !== w.v) return { do: 'val', id: a.id, v: w.v };
    }
    return null;
  })(mine, ans, prog) || { do: 'run' };
}
