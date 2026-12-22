// 공사 순서 4개. 숫자는 진짜 에펠탑 크기(m)를 어림한 값이에요.
export const TYPES = {
  leg:    { label: '다리 세우기', kind: 'build', icon: 'leg' },
  turn:   { label: '오른쪽으로 □도 돌기', kind: 'move', icon: 'turn', opts: [45, 90, 180], def: 45 },
  floor:  { label: '철골 한 층 쌓기', kind: 'build', icon: 'floor' },
  change: { label: '너비를 □만큼 바꾸기', kind: 'var', icon: 'var', opts: [-15, -10, -5, -2, 5, 10], def: -5 },
  repeat: { label: '□번 반복하기', kind: 'loop', icon: 'loop', opts: [2, 3, 4, 5, 6, 7, 8, 9], def: 2 },
  top:    { label: '꼭대기 올리기', kind: 'build', icon: 'top' },
  paint:  { label: '□으로 칠하기', kind: 'deco', icon: 'paint', def: '갈색', opts: ['갈색', '금색', '빨간색', '초록색', '분홍색'] },
  on:     { label: '전구 켜기', kind: 'light', icon: 'on' },
  off:    { label: '전구 끄기', kind: 'light', icon: 'off' },
  wait:   { label: '1초 기다리기', kind: 'move', icon: 'wait' },
};
export const PAINT = { 갈색: '#8A5A3C', 금색: '#D9A02E', 빨간색: '#C8442F', 초록색: '#4E8B5F', 분홍색: '#E07C95' };
const b = (type, v, body) => ({ type, v, body });

export const MISSIONS = [
  {
    id: 'legs', name: '네 다리', learn: '반복',
    title: '네 다리를 세워요',
    say: '탑이 넘어지지 않게 다리 4개를 네 방향에 세워 주세요. 하나 세우고 돌고, 하나 세우고 돌고…',
    tip: '금색 선이 설계도예요. 반복하기를 쓰면 블록 3개로 끝나요!',
    palette: ['leg', 'turn', 'repeat'], start: [b('leg')], par: 3,
    answer: [b('repeat', 4, [b('leg'), b('turn', 90)])],
    fact: '진짜 에펠탑은 1889년 파리 만국박람회에 맞춰 세웠어요. 네 다리는 동쪽, 서쪽, 남쪽, 북쪽을 하나씩 가리켜요.',
  },
  {
    id: 'lower', name: '철골 쌓기', learn: '변수',
    title: '위로 갈수록 좁게 쌓아요',
    say: '철골을 3층 쌓아 주세요. 지금 너비는 70m예요. 한 층 쌓을 때마다 너비를 줄여서 꼭 40m로 끝나야 해요.',
    tip: '왼쪽 위 「너비」 숫자가 어떻게 바뀌는지 잘 봐요. 70에서 40까지 세 번에 가려면?',
    palette: ['floor', 'change', 'repeat'], start: [b('floor'), b('floor'), b('floor')], par: 3, width: 70,
    goal: [70, 60, 50, 40],
    answer: [b('repeat', 3, [b('floor'), b('change', -10)])],
    fact: '에펠탑은 철 조각 1만 8천 개쯤을 못(리벳) 250만 개로 이어 붙였어요.',
  },
  {
    id: 'upper', name: '곡선 만들기', learn: '코드 고치기',
    title: '실수를 찾아 고쳐요',
    say: '큰일이에요! 앞사람이 남긴 코드대로 지으면 탑 끝이 사라져요. 처음 4층은 5씩, 다음 4층은 2씩 줄어들게 고쳐 주세요.',
    tip: '먼저 그대로 지어 보고 어디서 달라지는지 찾아봐요. 반복하기를 두 개 쓰면 돼요.',
    palette: ['floor', 'change', 'repeat'], start: [b('repeat', 8, [b('floor'), b('change', -5)])], par: 6, width: 40,
    goal: [40, 35, 30, 25, 20, 18, 16, 14, 12],
    answer: [b('repeat', 4, [b('floor'), b('change', -5)]), b('repeat', 4, [b('floor'), b('change', -2)])],
    fact: '탑이 부드럽게 휘어진 건 멋 때문만이 아니에요. 아래가 넓으면 센 바람에도 잘 버텨요.',
  },
  {
    id: 'light', name: '불 밝히기', learn: '순서와 반복',
    title: '파리의 밤을 밝혀요',
    say: '꼭대기를 올리고 마음에 드는 색으로 칠해요. 그리고 전구가 3번 반짝이게 해 주세요!',
    tip: '켜고, 기다리고, 끄고, 또 기다려야 반짝여요. 기다리지 않으면 너무 빨라서 안 보여요.',
    palette: ['top', 'paint', 'on', 'off', 'wait', 'repeat'], start: [b('top'), b('paint', '갈색'), b('on')], par: 7,
    answer: [b('top'), b('paint', '금색'), b('repeat', 3, [b('on'), b('wait'), b('off'), b('wait')])],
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
  for (const o of ops) { if (o.type === 'change') w += o.v; if (o.type === 'floor') L.push({ op: o, w0: w }); }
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
    if (at.some((d) => d % 90)) return { why: '다리가 설계도에서 비켜났어요. 네 방향으로 똑같이 나누려면 몇 도씩 돌아야 할까요?' };
    if (set.size < at.length) return { why: '같은 자리에 다리가 겹쳤어요. 다리를 세운 다음 돌아야 해요. 다리는 모두 4개예요.' };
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
    if (o.type === 'on') st = 'on'; if (o.type === 'off') st = st === 'on+' ? 'off' : '';
    if (o.type === 'wait') { if (st === 'on') st = 'on+'; else if (st === 'off') { blinks++; st = ''; } }
  }
  if (tops !== 1) return { why: tops ? '꼭대기는 한 번만 올려요.' : '아직 꼭대기가 없어요. 「꼭대기 올리기」를 넣어 봐요.' };
  if (blinks < 3) return { why: blinks ? `${blinks}번 반짝였어요. 3번 반짝이게 해 봐요.` : '전구가 반짝이지 않았어요. 켜기 → 기다리기 → 끄기 → 기다리기 순서로 놓아 봐요.' };
  return { ok: true };
}
