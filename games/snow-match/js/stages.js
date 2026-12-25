// 🗂️ 주제·단계에서 카드 짝을 만들어요 (화면과 상관없는 계산). 주제와 단계는 data/themes.json만 고치면 돼요.
//   카드 앞면은 face = { k: 종류, … } 로만 적고, 그리는 일은 faces.js가 해요.
import { shuffle } from './game.js';

export const MAKES = {
  word: { name: '낱말과 그림', how: '낱말과 그림이 짝이에요', first: true },
  shadow: { name: '그림자 찾기', how: '그림과 그 그림자가 짝이에요' },
  pair: { name: '그림 짝꿍', how: '서로 어울리는 그림이 짝이에요' },
  half: { name: '반쪽 찾기', how: '왼쪽 반과 오른쪽 반이 짝이에요' },
  turn: { name: '빙글빙글 그림', how: '돌아간 그림과 바로 선 그림이 짝이에요' },
  zoom: { name: '가까이 본 그림', how: '그림과 가까이서 본 모습이 짝이에요' },
  count: { name: '같은 수 찾기', how: '그림은 달라도 개수가 같으면 짝이에요' },
  color: { name: '색깔 찾기', how: '그림과 그 색깔이 짝이에요' },
  pattern: { name: '같은 규칙 찾기', how: '그림은 달라도 놓인 규칙이 같으면 짝이에요' },
  times: { name: '반복하면 어떻게 될까', how: '반복 명령과 그 결과가 짝이에요' },
  path: { name: '명령대로 가는 길', how: '화살표 명령과 로봇이 지나간 길이 짝이에요' },
  triple: { name: '세 장 찾기', how: '그림, 그림자, 가까이 본 모습까지 세 장을 찾아요', size: 3 },
};
export const RULES = {
  peek: { name: '먼저 보기', how: '시작할 때 카드를 잠깐 보여 줘요' },
  wind: { name: '눈바람', how: '4번 틀리면 카드 두 장이 자리를 바꿔요' },
  ice: { name: '얼음 카드', how: '다른 짝을 찾으면 얼음이 녹아요' },
};
export const COLORS = { 빨간색: '#E0412F', 주황색: '#F28A2E', 노란색: '#F8D13B', 초록색: '#4FA64A', 보라색: '#7B4BB3', 갈색: '#8A5632', 흰색: '#FFFFFF' };
export const PATTERNS = ['AABB', 'ABAB', 'ABBA', 'AAAB', 'ABBB', 'ABAC', 'AABA', 'ABAA', 'ABCA', 'AABC'];
const DIR = { R: [1, 0, '오른쪽'], L: [-1, 0, '왼쪽'], U: [0, -1, '위'], D: [0, 1, '아래'] };

/** 명령대로 갔을 때 지나는 칸들. 왔던 칸으로 돌아가면 null */
export function walk(cmd) { let x = 0, y = 0; const out = [[0, 0]]; for (const d of cmd) { x += DIR[d][0]; y += DIR[d][1]; if (out.some(([a, b]) => a === x && b === y)) return null; out.push([x, y]); } return out; }
/** 길이 n인 명령 모두(제자리로 돌아오는 것은 빼고, 가로세로 4칸 안에서) */
export function commands(n) { let l = ['']; for (let i = 0; i < n; i++) l = l.flatMap((s) => [...'RLUD'].map((d) => s + d)); return l.filter((s) => { const w = walk(s); if (!w) return false; const X = w.map((p) => p[0]), Y = w.map((p) => p[1]); return Math.max(...X) - Math.min(...X) < 4 && Math.max(...Y) - Math.min(...Y) < 4; }); }

const pic = (n) => ({ face: { k: 'pic', n }, label: `${n} 그림` });
const josaLess = (n) => n.replace(' 온몸', '');

/** 한 단계의 짝 목록 → [{ id, cards: [{ face, label }, …] }] */
export function makePairs(theme, stage, rand = Math.random) {
  const P = shuffle(stage.pics || theme.pics, rand), n = stage.pairs, kind = stage.make;
  const each = (fn) => P.slice(0, n).map(fn);
  const make = {
    word: () => each((p) => [{ face: { k: 'word', t: josaLess(p) }, label: josaLess(p) }, pic(p)]),
    shadow: () => each((p) => [pic(p), { face: { k: 'shadow', n: p }, label: `${p} 그림자` }]),
    half: () => each((p) => [{ face: { k: 'half', n: p, s: 0 }, label: `${p} 왼쪽 반` }, { face: { k: 'half', n: p, s: 1 }, label: `${p} 오른쪽 반` }]),
    turn: () => each((p, i) => [pic(p), { face: { k: 'turn', n: p, r: [1, 2, 3][i % 3] }, label: `돌아간 ${p} 그림` }]),
    zoom: () => each((p) => [pic(p), { face: { k: 'zoom', n: p }, label: `가까이 본 ${p}` }]),
    triple: () => each((p) => [pic(p), { face: { k: 'shadow', n: p }, label: `${p} 그림자` }, { face: { k: 'zoom', n: p }, label: `가까이 본 ${p}` }]),
    pair: () => shuffle(stage.list, rand).slice(0, n).map(([a, b]) => [pic(a), pic(b)]),
    color: () => shuffle(stage.list, rand).slice(0, n).map(([a, c]) => [pic(a), { face: { k: 'color', c }, label: c }]),
    count: () => shuffle([...Array(Math.max(n, 6)).keys()], rand).slice(0, n).map((k, i) => [0, 1].map((q) => { const p = P[(i * 2 + q) % P.length]; return { face: { k: 'count', n: p, m: k + 1 }, label: `${p} ${k + 1}개` }; })),
    pattern: () => shuffle(PATTERNS, rand).slice(0, n).map((s, i) => [0, 1].map((q) => { const o = (i * 2 + q) * 3, ns = [...s].map((c) => P[(o + 'ABC'.indexOf(c)) % P.length]); return { face: { k: 'row', ns }, label: ns.join(', ') }; })),
    times: () => { const all = P.slice(0, 3).flatMap((p) => [2, 3, 4, 5].map((m) => [p, m])); return shuffle(all, rand).slice(0, n).map(([p, m]) => [{ face: { k: 'times', n: p, m }, label: `${p} ${m}번 반복` }, { face: { k: 'count', n: p, m }, label: `${p} ${m}개` }]); },
    path: () => shuffle(commands(stage.len), rand).slice(0, n).map((c) => [{ face: { k: 'cmd', c }, label: [...c].map((d) => DIR[d][2]).join(', ') + ' 명령' }, { face: { k: 'path', c }, label: [...c].map((d) => DIR[d][2]).join(', ') + '으로 간 길' }]),
  }[kind];
  if (!make) throw new Error(`모르는 단계 종류예요: ${kind}`);
  return make().map((cards, id) => ({ id, cards }));
}
export const stageName = (s) => s.name || MAKES[s.make].name;
export const cardCount = (s) => s.pairs * (MAKES[s.make].size || 2);
/** 카드가 놓이는 칸 수: 세로 화면은 좁고 길게, 가로 화면은 넓게 */
export function columns(n, wide) { const t = wide ? { 14: 5, 20: 5, 24: 6 } : { 12: 3, 14: 3 }; return t[n] || 4; }
/** 카드에 나오는 그림 이름들 */
export const picsOf = (cards) => [...new Set(cards.flatMap((c) => (c.face?.k === 'path' ? ['로봇', '별'] : c.face?.ns || (c.face?.n ? [c.face.n] : []))))];
/** 주제·단계 묶음 검사 → 고칠 곳 목록 */
export function checkThemes(data, pics) {
  const bad = []; const ids = new Set();
  for (const t of data.themes) { if (ids.has(t.id)) bad.push(`${t.id}: 이름이 겹쳐요`); ids.add(t.id); t.stages.forEach((s, i) => { const w = `${t.id} ${i + 1}단계`; if (!MAKES[s.make]) { bad.push(`${w}: 모르는 종류 ${s.make}`); return; } if (s.rule && !RULES[s.rule]) bad.push(`${w}: 모르는 규칙 ${s.rule}`); const g = makePairs(t, s); if (g.length !== s.pairs) bad.push(`${w}: 짝이 ${s.pairs}개여야 하는데 ${g.length}개예요`); for (const n of [...picsOf(g.flatMap((x) => x.cards)), ...(s.pics || []), ...t.pics, ...t.props]) if (!pics[n]) bad.push(`${w}: 그림이 없어요 ${n}`); }); }
  return bad;
}
