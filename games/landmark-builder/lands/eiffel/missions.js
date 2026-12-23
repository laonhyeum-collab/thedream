// 에펠탑 2차시. 1차시 「고치기」는 반복하기 하나, 2차시 「지키기」는 만약 ~라면 하나만 배워요.
//   단계마다: 예상하기(guess) → 실행해 보기 → 고치기 → 까닭 고르기(why). 숫자는 진짜 크기(m)를 어림한 값이에요.
import { TYPES, SWATCH, b, count } from '../../core.js';

const UMB = { 빨간: '#D9503C', 노란: '#EDB93C', 초록: '#5F9A6A', 분홍: '#E07C95' };
Object.assign(TYPES, {
  floor:  { label: '철골 한 층 쌓기', kind: 'build', icon: 'floor' },
  change: { label: '너비를 □ 줄이기', kind: 'var', icon: 'var', opts: [2, 5, 10], def: 10 },
  grow:   { label: '너비를 □ 늘리기', kind: 'var', icon: 'var', opts: [2, 5, 10], def: 5 },
  top:    { label: '꼭대기 올리기', kind: 'build', icon: 'top' },
  paint:  { keep: 'paint', label: '□으로 칠하기', kind: 'deco', icon: 'paint', def: '금색', opts: ['갈색', '금색', '빨간색', '초록색', '분홍색'] },
  ask:    { label: '만약 □ 날이면', kind: 'var', icon: 'if', opts: ['비 오는', '바람 부는', '번개 치는', '맑은'], def: '비 오는', body: true, ask: true },
  umb:    { label: '□ 우산 펴기', kind: 'build', icon: 'umb', opts: Object.keys(UMB), def: '빨간' },
  wire:   { label: '버팀줄 당기기', kind: 'build', icon: 'wire' },
  rod:    { label: '피뢰침 세우기', kind: 'build', icon: 'rod' },
});
export const PAINT = { 갈색: '#8A5A3C', 금색: '#D9A02E', 빨간색: '#C8442F', 초록색: '#4E8B5F', 분홍색: '#E07C95' };
export const UMBRELLA = UMB;
Object.assign(SWATCH, PAINT, UMB);
export const DAY = { '비 오는': ['비', 'drop'], '바람 부는': ['바람', 'wind'], '번개 치는': ['번개', 'bolt'], 맑은: ['맑음', 'sun'] };

const R = 'repeat', RAIN = '비 오는', WIND = '바람 부는', BOLT = '번개 치는', SUN = '맑은';
export const SECTION = [{ y: 6, goal: [70, 60, 50, 40] }, { y: 12, goal: [40, 35, 30, 25, 20] }, { y: 20, goal: [20, 18, 16, 14, 12] }];
const fix = (n) => ({ have: n, y: SECTION[n].y, goal: SECTION[n].goal, width: SECTION[n].goal[0], slow: true, palette: ['floor', 'change', R] });

// ───── 1차시: 고치기 ─────
export const L1 = [
  { id: 'story1', name: '알아보기', story: true, pages: [
    { title: '에펠탑을 만나요', say: '에펠탑은 1889년 파리에서 열린 만국박람회에 맞춰 세웠어요. 높이는 330m, 아파트 110층쯤이에요.' },
    { title: '철로 지은 탑이에요', say: '철 조각 1만 8천 개쯤을 못(리벳) 250만 개로 이었어요. 철은 비를 맞으면 녹슬어서, 7년쯤마다 페인트를 새로 칠해요.' },
    { title: '탑의 비밀을 찾아요', say: '화면을 끌어서 탑을 둘러봐요. 아래부터 꼭대기까지 모양이 어떻게 달라지나요?', quiz: { q: '위로 올라갈수록 탑은 어떻게 되나요?', o: ['점점 넓어져요', '점점 좁아져요', '똑같아요'], a: 1, no: '탑의 아래쪽과 꼭대기를 견주어 봐요.', yes: '맞아요! 「한 층 쌓고 조금 좁히기」를 되풀이한 모양이에요.' } },
    { title: '긴급 보고!', say: '상상해 봐요. 녹슨 탑이 큰 태풍을 만나 무너졌어요! 탑을 고칠 크레인의 코드도 함께 망가졌어요.', act: 'fall', go: '복원대 출동하기' },
  ] },
  { ...fix(0), id: 'fix1', name: '고치기 1', learn: '반복 횟수', title: '아래쪽 층이 모자라요',
    say: '설계도는 3층이에요. 그런데 망가진 코드로 지으면 탑이 설계도보다 낮아요.',
    tip: '점선이 설계도예요. 코드에서 숫자 하나만 고치면 돼요.', think: '점선은 몇 층인가요? 그만큼 반복해야 해요.',
    start: [b(R, 2, [b('floor'), b('change', 10)])], answer: [b(R, 3, [b('floor'), b('change', 10)])],
    guess: { q: '예상해 봐요. 이 코드로 지으면 몇 층이 쌓일까요?', o: ['1층', '2층', '3층'], a: 1, run: true, then: '2번 반복해서 2층이 쌓였어요. 이제 3층이 되게 고쳐 봐요.' },
    why: { q: '왜 탑이 낮았을까요?', o: ['너비를 너무 많이 줄여서', '철골이 부족해서', '반복하는 횟수가 모자라서'], a: 2, no: '무엇을 고쳤더니 3층이 됐나요?', yes: '반복하기는 적힌 숫자만큼만 되풀이해요.' },
    done: '아래쪽을 복원했어요!' },
  { ...fix(1), id: 'fix2', name: '고치기 2', learn: '반복 안과 밖', title: '탑이 통나무처럼 곧아요',
    say: '한 층마다 5m씩 좁아져야 해요. 그런데 이 코드로 지으면 모양이 이상해요.',
    tip: '「너비를 5 줄이기」가 어디에 있는지 봐요. 끌어서 옮길 수 있어요.', think: '너비 줄이기는 한 층 쌓을 때마다 해야 해요. 지금은 몇 번 하고 있나요?',
    start: [b(R, 4, [b('floor')]), b('change', 5)], answer: [b(R, 4, [b('floor'), b('change', 5)])],
    guess: { q: '예상해 봐요. 이 코드로 지으면 어떤 모양이 될까요?', o: ['통나무처럼 곧은 모양', '위로 갈수록 좁은 모양', '위로 갈수록 넓은 모양'], a: 0, run: true, then: '너비가 줄지 않아서 곧게 올라갔어요. 층마다 좁아지게 고쳐 봐요.' },
    why: { q: '왜 탑이 곧게 섰을까요?', o: ['층을 너무 많이 쌓아서', '「너비 줄이기」가 반복 밖에 있어서', '숫자 5가 너무 작아서'], a: 1, no: '블록을 어디에서 어디로 옮겼나요?', yes: '반복 안에 있는 블록만 되풀이돼요. 밖에 있으면 한 번만 해요.' },
    done: '가운데를 복원했어요!' },
  { ...fix(2), id: 'fix3', name: '고치기 3', learn: '묶음 찾기', title: '탑 위쪽 코드가 사라졌어요',
    say: '너비 20m에서 시작해 4층을 쌓아요. 한 층마다 2m씩 좁아져요. 이번에는 혼자 짜 봐요.',
    tip: '「반복하기」를 먼저 놓고, 되풀이할 블록을 안에 넣어요.', think: '되풀이되는 일은 두 가지예요. 모두 몇 번 되풀이해야 할까요?',
    start: [], answer: [b(R, 4, [b('floor'), b('change', 2)])],
    guess: { q: '코드를 짜기 전에 생각해 봐요. 한 층 올라갈 때마다 되풀이되는 일은 무엇인가요?', o: ['층 쌓기만', '너비 2 줄이기만', '층을 쌓고 너비 2 줄이기'], a: 2, strict: true, no: '점선 설계도를 봐요. 층도 늘고, 모양도 바뀌고 있어요.', then: '맞아요! 두 블록이 한 묶음이에요. 이 묶음을 반복 안에 넣어요.' },
    why: { q: '블록 2개를 「4번 반복하기」 안에 넣었어요. 모두 몇 번 움직였을까요?', o: ['4번', '6번', '8번'], a: 2, no: '한 번 반복할 때 블록 2개가 움직여요. 그것을 4번 했어요.', yes: '2개씩 4번이니 8번이에요. 반복하기 덕분에 블록 3개로 끝냈어요!' },
    done: '에펠탑을 모두 복원했어요!' },
  { id: 'mine', name: '나만의 탑', learn: '반복하기로 짓기', have: -1, y: 6, width: 70, title: '비슷한 탑을 새로 지어요',
    say: '에펠탑의 비밀로 세상에 없던 탑을 지어요. 「반복하기」 안에 층 쌓기와 너비 바꾸기를 함께 넣어야 해요.',
    tip: '줄이기만 하지 말고 늘리기도 써 봐요. 반복하기를 두 번 쓰면 모양이 더 재미있어요.', think: '4층부터 12층까지 지을 수 있어요. 꼭대기는 맨 마지막에 올려요.',
    palette: ['floor', 'change', 'grow', R, 'top', 'paint', 'place'], free: ['paint', 'place'], need: [], par: 24, start: [b(R, 3, [b('floor')])],
    answer: [b(R, 3, [b('floor'), b('change', 10)]), b(R, 3, [b('floor'), b('change', 5)]), b('top')],
    done: '', fact: '다음 시간에는 이 탑을 비와 바람, 번개에서 지켜요.' },
];

// ───── 2차시: 지키기 ─────
const guard = { guard: true, have: 3, palette: ['ask', 'umb', 'wire', 'rod', R] };
const three = () => [b('ask', RAIN, [b('umb')]), b('ask', WIND, [b('wire')]), b('ask', BOLT, [b('rod')])];
export const L2 = [
  { id: 'story2', name: '두 번째 보고', story: true, guard: true, pages: [
    { title: '두 번째 긴급 보고!', say: '복원한 탑이 또 위험해요! 비가 오면 녹슬고, 센바람에는 흔들리고, 번개도 떨어져요.', act: 'storm' },
    { title: '진짜 탑은 이렇게 지켜요', say: '페인트가 녹을 막아 줘요. 번개는 한 해에 5번쯤 떨어지는데, 꼭대기 피뢰침이 땅으로 흘려보내요. 우리는 상상을 더해 커다란 우산과 버팀줄도 써요.' },
    { title: '오늘 배울 코딩: 만약 ~라면', say: '「만약」은 물어보는 블록이에요. 맞으면 안에 있는 일을 하고, 아니면 그냥 지나가요.', quiz: { q: '「만약 비 오는 날이면」 안에 「우산 펴기」가 있어요. 맑은 날에는 어떻게 될까요?', o: ['우산을 펴요', '프로그램이 멈춰요', '펴지 않고 지나가요'], a: 2, no: '맑은 날에 「비 오는 날인가요?」 하고 물으면 답은 「아니에요」예요.', yes: '맞아요! 물음이 맞을 때만 안에 있는 일을 해요.' }, go: '탑 지키러 가기' },
  ] },
  { ...guard, id: 'keep1', name: '지키기 1', learn: '만약의 뜻', title: '우산이 날마다 펴져요', days: [SUN, RAIN, SUN, RAIN],
    say: '맑은 날에는 관광객이 탑을 봐야 하는데, 우산이 날마다 탑을 가려요. 비 오는 날에만 펴 주세요.',
    tip: '「만약 비 오는 날이면」을 반복 안에 넣고, 우산을 그 안으로 옮겨요.', think: '우산을 펴기 전에 무엇을 물어봐야 할까요?', palette: ['ask', 'umb', R],
    start: [b(R, 4, [b('umb')])], answer: [b(R, 4, [b('ask', RAIN, [b('umb')])])],
    guess: { q: '예상해 봐요. 이 코드에서 우산은 언제 펴질까요?', o: ['비 오는 날에만', '날마다', '한 번도 안 펴져요'], a: 1, run: true, then: '물어보지 않고 폈더니 맑은 첫날부터 탑을 가렸어요.' },
    why: { q: '맑은 날에 우산이 펴지지 않은 까닭은 무엇인가요?', o: ['반복이 끝나서', '「비 오는 날」이 아니어서 지나가서', '우산이 고장 나서'], a: 1, no: '맑은 날에 「만약」 블록이 뭐라고 답했나요?', yes: '「만약」은 맞을 때만 안에 있는 일을 해요.' },
    done: '비를 막아 냈어요!' },
  { ...guard, id: 'keep2', name: '지키기 2', learn: '조건마다 다른 일', title: '버팀줄이 엉뚱한 날 나와요', days: [RAIN, WIND, SUN, WIND, RAIN],
    say: '우산은 비 오는 날, 버팀줄은 바람 부는 날에 써야 해요. 그런데 둘이 한곳에 들어 있어요.',
    tip: '「만약」 블록을 하나 더 놓고 「바람 부는」으로 바꿔요. 버팀줄을 그 안으로 옮겨요.', think: '하는 일이 다르면 물어보는 말도 달라야 해요. 「만약」이 몇 개 필요할까요?', palette: ['ask', 'umb', 'wire', R],
    start: [b(R, 5, [b('ask', RAIN, [b('umb'), b('wire')])])], answer: [b(R, 5, [b('ask', RAIN, [b('umb')]), b('ask', WIND, [b('wire')])])],
    guess: { q: '예상해 봐요. 비 오는 첫날에는 무엇이 나올까요?', o: ['우산만', '버팀줄만', '우산과 버팀줄 둘 다'], a: 2, run: true, then: '둘 다 「비 오는 날」 안에 있어서 함께 나왔어요. 버팀줄은 바람 부는 날로 보내요.' },
    why: { q: '바람 부는 날에 우산이 펴지지 않은 까닭은 무엇인가요?', o: ['우산이 「비 오는 날」 안에 있어서', '버팀줄이 더 튼튼해서', '바람에 날아가서'], a: 0, no: '우산은 어느 「만약」 안에 들어 있나요?', yes: '「만약」마다 따로 물어보고, 맞는 것만 움직여요.' },
    done: '비와 바람을 막아 냈어요!' },
  { ...guard, id: 'keep3', name: '지키기 3', learn: '조건 스스로 짜기', title: '번개까지 온대요', days: [BOLT, RAIN, SUN, WIND, BOLT, RAIN],
    say: '6일 동안 날씨가 계속 바뀌어요. 비, 바람, 번개를 모두 막는 코드를 짜 봐요.',
    tip: '반복 안에 「만약」을 세 개 넣어요. 날씨마다 알맞은 장치를 골라요.', think: '비에는 우산, 바람에는 버팀줄, 번개에는 피뢰침이에요. 날마다 셋을 모두 물어봐야 해요.',
    start: [b(R, 6, [])], answer: [b(R, 6, three())],
    guess: { q: '맑은 날에는 「만약」 세 개가 어떻게 될까요?', o: ['세 가지를 모두 해요', '하나만 골라서 해요', '모두 지나가요'], a: 2, strict: true, no: '맑은 날은 비도, 바람도, 번개도 아니에요.', then: '맞아요! 아무것도 하지 않고 지나가요. 이제 코드를 짜 봐요.' },
    why: { q: '날씨 순서가 바뀌어도 이 코드로 탑을 지킬 수 있을까요?', o: ['네, 날마다 날씨를 물어보니까요', '아니요, 순서대로만 움직여요'], a: 0, no: '이 코드에 「둘째 날」 같은 말이 있나요?', yes: '순서가 아니라 조건을 보고 움직이니 어떤 날씨에도 끄떡없어요.' },
    done: '어떤 날씨에도 끄떡없어요!' },
  { ...guard, id: 'own', name: '내 탑 지키기', learn: '스스로 만들기', own: true, title: '친구의 재난 시험!', days: [RAIN, WIND, SUN, BOLT, RAIN],
    say: '맑은 날에 할 잔치도 넣어요. 그다음 친구가 날씨 칸을 눌러 바꾸면, 내 코드가 탑을 지키는지 시험해요.',
    tip: '「만약」을 하나 더 놓고 「맑은」으로 바꿔요. 안에 손님이나 폭죽을 넣어요.', think: '맑은 날에만 하는 일은 어느 「만약」 안에 넣어야 할까요?', palette: ['ask', 'umb', 'wire', 'rod', 'guest', 'boom', R], par: 24,
    start: [b(R, 5, three())], answer: [b(R, 5, [...three(), b('ask', SUN, [b('guest')])])],
    done: '', fact: '날씨가 어떻게 바뀌어도 탑을 지켜 냈어요. 에펠탑은 1991년에 유네스코 세계유산이 된 「파리 센강변」 안에 있어요.' },
];
export const STEPS = [...L1, ...L2], MISSIONS = STEPS.filter((m) => !m.story);

// 층마다 아래 너비·위 너비를 정해요: 위 너비 = 다음 층이 시작하는 너비
const by = (o) => (o.type === 'change' ? -o.v : o.type === 'grow' ? o.v : 0);
export function layers(ops, width) {
  const L = []; let w = width;
  for (const o of ops) { w += by(o); if (o.type === 'floor') L.push({ op: o, w0: w }); }
  L.forEach((l, i) => { l.w1 = i + 1 < L.length ? L[i + 1].w0 : w; });
  return L;
}

// 날씨 놀이: 반복 한 번이 하루예요. 할 일 목록을 하루씩 나누고, 하루가 끝나면 무엇이 모자라거나 엉뚱했는지 적어요
const NEED = { [RAIN]: 'umb', [WIND]: 'wire', [BOLT]: 'rod' }, NAME = { umb: '우산', wire: '버팀줄', rod: '피뢰침' };
export function week(ops, days) {
  const out = []; let d = 0, used = new Set();
  const end = () => { if (!d) return; const w = days[d - 1], need = NEED[w]; out.push({ type: 'end', k: d, w, miss: need && !used.has(need) ? need : null, extra: [...used].find((u) => u !== need) || null, over: d > days.length }); };
  const start = (id) => { end(); d++; used = new Set(); out.push({ type: 'day', id, k: d, w: days[d - 1] }); };
  const act = (o) => { if (o.type === 'loop') return; if (o.type === 'ask') { const hit = o.v === days[d - 1]; out.push({ type: 'check', id: o.id, hit }); if (hit) o.todo.forEach(act); return; } if (NAME[o.type]) used.add(o.type); out.push(o); };
  for (const o of ops) { if (o.type === 'loop') { start(o.id); continue; } if (!d) start(); act(o); }
  end(); return out;
}
const HARM = { umb: '비를 맞아 녹슬었어요', wire: '바람에 휘청였어요', rod: '번개에 맞았어요' }, WHEN = { umb: '비 오는', wire: '바람 부는', rod: '번개 치는' };
function guardCheck(m, ops) {
  if (!ops.some((o) => o.type !== 'loop')) return { why: '아직 아무 일도 하지 않아요. 반복 안에 「만약」을 넣어 봐요.' };
  const W = week(ops, m.days), n = m.days.length, ends = W.filter((o) => o.type === 'end');
  for (const e of ends) {
    if (e.over) return { why: `날씨는 ${n}일인데 ${ends.length}번 반복했어요. 반복 횟수를 ${n}으로 맞춰요.` };
    if (e.extra) return { why: `${e.k}번째 날은 ${WHEN[e.extra]} 날이 아닌데 ${NAME[e.extra]}이 나왔어요. ${NAME[e.extra]}을 「만약 ${WHEN[e.extra]} 날이면」 안에 넣어 봐요.` };
    if (e.miss) return { why: `${e.k}번째 날 탑이 ${HARM[e.miss]}. 「만약 ${WHEN[e.miss]} 날이면」 안에 ${NAME[e.miss]}을 넣어 봐요.` };
  }
  if (ends.length < n) return { why: `${ends.length}일만 지켰어요. ${n}일 동안 지키려면 ${n}번 반복해야 해요.` };
  if (m.own) {
    if (!ops.some((o) => o.type === 'ask' && o.v === SUN && o.todo.some((t) => t.type === 'guest' || t.type === 'boom'))) return { why: '탑은 잘 지켰어요! 이제 「만약 맑은 날이면」 안에 손님이나 폭죽을 넣어 봐요.' };
    if (new Set(m.days).size < 3) return { why: '날씨가 너무 쉬워요. 세 가지가 넘게 섞어 봐요.' };
  }
  return { ok: true };
}

// 결과 확인: { ok, why } — why 는 무엇이 다르고 어떻게 고칠지
function check(m, ops) {
  if (m.guard) return guardCheck(m, ops);
  const L = layers(ops, m.width), twice = (f) => { const n = {}; return ops.some((o) => f(o) && (n[o.id ?? o.type] = (n[o.id ?? o.type] || 0) + 1) > 1); };
  if (!L.length) return { why: '아직 층을 쌓지 않았어요. 「철골 한 층 쌓기」를 넣어 봐요.' };
  if (L.some((l) => l.w0 <= 0 || l.w1 <= 0)) return { why: '너비가 0m가 돼서 탑이 사라졌어요! 조금씩만 줄여 봐요.' };
  const loops = ops.some((o) => o.type === 'loop');
  if (m.goal) {
    const n = m.goal.length - 1, bad = L.findIndex((l, i) => i < n && (l.w0 !== m.goal[i] || l.w1 !== m.goal[i + 1]));
    if (L[0].w0 !== m.goal[0]) return { why: '첫 층부터 너비가 달라요. 층을 먼저 쌓고, 그다음에 너비를 줄여 봐요.' };
    if (bad >= 0) return { why: `${bad + 1}층부터 설계도와 달라요. ${bad + 1}층 위쪽은 ${m.goal[bad + 1]}m여야 하는데 ${L[bad].w1}m가 됐어요.` };
    if (L.length !== n) return { why: `설계도는 ${n}층인데 ${L.length}층을 쌓았어요. 반복하는 수를 바꿔 봐요.` };
    if (!loops) return { why: '모양은 딱 맞아요! 오늘은 「반복하기」를 써서 더 짧게 짜 봐요.' };
    return { ok: true };
  }
  const tops = ops.filter((o) => o.type === 'top').length, last = ops.map((o) => o.type).lastIndexOf('floor');
  if (L.length < 4) return { why: `${L.length}층을 쌓았어요. 4층이 넘게 쌓아 봐요.` };
  if (L.length > 12) return { why: `${L.length}층은 너무 높아서 크레인이 닿지 않아요. 12층까지만 쌓아요.` };
  if (L.some((l) => l.w0 > 120 || l.w1 > 120)) return { why: '탑이 너무 넓어졌어요. 너비는 120m까지만 늘려요.' };
  if (!loops || !twice((o) => o.type === 'floor') || !twice((o) => by(o))) return { why: '「반복하기」 안에 층 쌓기와 너비 바꾸기를 함께 넣어 봐요.' };
  if (tops !== 1) return { why: tops ? '꼭대기는 한 번만 올려요.' : '아직 꼭대기가 없어요. 맨 마지막에 「꼭대기 올리기」를 넣어 봐요.' };
  if (ops.findIndex((o) => o.type === 'top') < last) return { why: '꼭대기 위에는 층을 쌓을 수 없어요. 꼭대기를 맨 마지막으로 옮겨요.' };
  return { ok: true };
}
MISSIONS.forEach((m) => { m.par ??= count(m.answer) + 1; m.judge = (ops) => check(m, ops); if (m.guard) m.steps = (ops) => week(ops, m.days); });
