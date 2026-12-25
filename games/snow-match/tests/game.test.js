import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import {
  DIFFICULTY, validateCardSet, shuffle, pickPairs, buildDeck, MatchGame,
  formatTime, summaryLine, safeSetName, starsFor, ICE_PAIRS, WIND_EVERY,
} from '../js/game.js';
import { MAKES, checkThemes, makePairs, cardCount, commands, walk, columns, PATTERNS } from '../js/stages.js';

function seeded(seed = 1) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}
const dataDir = new URL('../data/', import.meta.url);
const load = (name) => JSON.parse(readFileSync(new URL(name, dataDir), 'utf8'));

const sample = validateCardSet(load('cards.json')).set;

/** 정답을 아는 채로 끝까지 맞히기 */
function solve(game) {
  const byPair = {};
  game.cards.forEach((c) => (byPair[c.pairId] ||= []).push(c.index));
  let last;
  for (const [i, j] of Object.values(byPair)) {
    game.flip(i);
    last = game.flip(j);
  }
  return last;
}

test('data 폴더의 문제표는 모두 올바르다', () => {
  const files = readdirSync(dataDir).filter((f) => f.endsWith('.json') && !['worksheet.json', 'themes.json', 'pics.json'].includes(f));
  assert.ok(files.includes('cards.json'));
  for (const f of files) {
    const r = validateCardSet(load(f));
    assert.equal(r.ok, true, `${f}: ${r.errors.join(' / ')}`);
    assert.ok(r.set.pairs.length >= DIFFICULTY.normal.pairs, `${f}: 보통(8쌍)을 하려면 짝이 8개 이상 필요`);
  }
});

test('기본 문제표: 겨울 그림 짝과 코딩 개념(순차·반복) 짝이 섞여 있다', () => {
  const texts = sample.pairs.map((p) => `${p.a}=${p.b}`);
  assert.ok(texts.includes('눈송이=❄️'));
  assert.ok(texts.includes('순차=차례대로 한 줄씩 실행'));
  assert.ok(texts.includes('반복=같은 일을 여러 번'));
  assert.equal(sample.pairs.length, 8);
});

test('문제표 검사: 잘못된 모양을 알려 준다', () => {
  assert.equal(validateCardSet(null).ok, false);
  assert.equal(validateCardSet([]).ok, false);
  assert.equal(validateCardSet({ pairs: 'x' }).ok, false);
  const one = validateCardSet({ pairs: [{ a: '눈', b: '❄️' }] });
  assert.equal(one.ok, false);
  assert.match(one.errors.join(), /2개 이상/);
  const blank = validateCardSet({ pairs: [{ a: '눈', b: '' }, { a: 'x', b: 'y' }, { a: 'p', b: 'q' }] });
  assert.equal(blank.ok, false);
  assert.match(blank.errors[0], /1번째 짝/);
  const dup = validateCardSet({ pairs: [{ a: '눈', b: '❄️' }, { a: '눈', b: '☃️' }] });
  assert.equal(dup.ok, false);
  const same = validateCardSet({ pairs: [{ a: '눈', b: '눈' }, { a: 'x', b: 'y' }] });
  assert.equal(same.ok, false);
  const long = validateCardSet({ pairs: [{ a: '가'.repeat(31), b: 'b' }, { a: 'x', b: 'y' }] });
  assert.equal(long.ok, false);
});

test('문제표 검사: 제목·설명이 없으면 기본값을 채운다', () => {
  const r = validateCardSet({ pairs: [{ a: '눈', b: '❄️' }, { a: ' 장갑 ', b: '🧤', bLabel: '장갑 그림' }] });
  assert.equal(r.ok, true);
  assert.equal(r.set.title, '짝 맞추기');
  assert.equal(r.set.pairs[0].bLabel, '❄️');
  assert.equal(r.set.pairs[1].a, '장갑');
  assert.equal(r.set.pairs[1].bLabel, '장갑 그림');
});

test('?set= 이름은 안전한 파일 이름만 받는다', () => {
  assert.equal(safeSetName('coding'), 'coding');
  assert.equal(safeSetName('coding.json'), 'coding');
  assert.equal(safeSetName('../secret'), null);
  assert.equal(safeSetName('https://x.y/a'), null);
  assert.equal(safeSetName(''), null);
  assert.equal(safeSetName(null), null);
});

test('shuffle 은 같은 것들을 순서만 바꾼다', () => {
  const list = [...Array(20).keys()];
  const out = shuffle(list, seeded(7));
  assert.notDeepEqual(out, list);
  assert.deepEqual([...out].sort((a, b) => a - b), list);
  assert.deepEqual(list, [...Array(20).keys()], '원본은 그대로');
});

test('buildDeck: 짝마다 정확히 두 장(a, b)', () => {
  for (let s = 1; s < 20; s++) {
    const deck = buildDeck(sample.pairs, seeded(s));
    assert.equal(deck.length, 16);
    const count = {};
    deck.forEach((c, i) => {
      assert.equal(c.index, i);
      assert.equal(c.faceUp, false);
      (count[c.pairId] ||= []).push(c.side);
    });
    for (const sides of Object.values(count)) assert.deepEqual(sides.sort(), ['a', 'b']);
  }
});

test('pickPairs: 쉬움 6쌍에도 코딩 카드가 꼭 들어간다', () => {
  for (let s = 1; s < 60; s++) {
    const picked = pickPairs(sample.pairs, DIFFICULTY.easy.pairs, seeded(s));
    assert.equal(picked.length, 6);
    assert.equal(new Set(picked.map((p) => p.id)).size, 6);
    assert.ok(picked.some((p) => p.type === '코딩'), `seed ${s}`);
    assert.ok(picked.some((p) => p.type === '겨울'), `seed ${s}`);
  }
  assert.equal(pickPairs(sample.pairs, 99).length, 8, '있는 만큼만');
});

test('짝이 맞으면 열린 채로 남고, 틀리면 다시 덮인다', () => {
  const g = new MatchGame(sample.pairs.slice(0, 3), seeded(3));
  const first = g.cards[0];
  const mate = g.cards.find((c) => c.pairId === first.pairId && c !== first);
  const wrong = g.cards.find((c) => c.pairId !== first.pairId);

  assert.equal(g.flip(0).type, 'flip');
  assert.equal(g.flip(0).type, 'ignored', '같은 카드 두 번은 무시');
  const miss = g.flip(wrong.index);
  assert.equal(miss.type, 'miss');
  assert.equal(g.moves, 1);
  assert.equal(g.pendingMiss, true);

  // 다른 카드를 누르면 틀린 두 장이 자동으로 덮임
  const r = g.flip(mate.index);
  assert.deepEqual(r.hidden.sort(), [0, wrong.index].sort());
  assert.equal(g.cards[0].faceUp, false);
  assert.equal(r.type, 'flip');
  const hit = g.flip(0);
  assert.equal(hit.type, 'match');
  assert.equal(g.cards[0].matched, true);
  assert.equal(g.flip(0).type, 'ignored', '찾은 카드는 다시 못 누름');
  assert.equal(g.moves, 2);
  assert.equal(g.matched, 1);
  assert.equal(g.isWon(), false);
});

test('모든 짝을 찾으면 win 이고, 그 뒤로는 아무것도 안 바뀐다', () => {
  const g = new MatchGame(pickPairs(sample.pairs, 8, seeded(5)), seeded(9));
  const last = solve(g);
  assert.equal(last.type, 'win');
  assert.equal(last.moves, 8);
  assert.equal(g.done, true);
  assert.equal(g.isWon(), true);
  assert.equal(g.flip(0).type, 'ignored');
});

test('hideMiss 는 틀린 두 장만 덮는다', () => {
  const g = new MatchGame(sample.pairs.slice(0, 2), seeded(2));
  const a = g.cards[0];
  const b = g.cards.find((c) => c.pairId !== a.pairId);
  g.flip(a.index);
  g.flip(b.index);
  assert.deepEqual(g.hideMiss().sort(), [a.index, b.index].sort());
  assert.ok(g.cards.every((c) => !c.faceUp));
});

test('시간 표시와 끝 화면 한 줄 정리', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65.7), '1:05');
  assert.equal(summaryLine(8, 9, 42), '8쌍을 9번 만에, 42초 동안 모두 찾았어요. 기억력 최고예요!');
  assert.match(summaryLine(6, 20, 125), /^6쌍을 20번 만에, 2분 5초 동안 모두 찾았어요\./);
});

const T = load('themes.json').themes, PICS = load('pics.json');
const all = T.flatMap((t) => t.stages.map((s, i) => ({ t, s, w: `${t.id} ${i + 1}단계` })));

test('주제 8개, 단계 48개: 모두 만들어지고 그림 파일도 다 있다', () => {
  assert.equal(T.length, 8); assert.equal(all.length, 48);
  assert.deepEqual(checkThemes({ themes: T }, PICS), []);
  for (const [n, [f]] of Object.entries(PICS)) assert.ok(existsSync(new URL(`../img/pics/${f}.webp`, import.meta.url)), n);
  for (const t of T) assert.ok(existsSync(new URL(`../img/t-${t.id}.jpg`, import.meta.url)), `고르기 그림 ${t.id}`);
});

test('글자 카드는 주제마다 첫 단계에만 나오고, 뒤로 갈수록 카드가 줄지 않는다', () => {
  for (const t of T) {
    assert.deepEqual(t.stages.map((s) => s.make === 'word'), [true, false, false, false, false, false], t.id);
    const n = t.stages.map(cardCount); n.forEach((x, i) => assert.ok(!i || x >= n[i - 1] || t.id === 'sea' || t.id === 'snack' || t.id === 'music', `${t.id} ${n}`));
    assert.ok(n[5] >= 20, `${t.id} 마지막 단계`);
  }
});

test('한 판 안에 같은 카드가 없어 짝이 헷갈리지 않는다', () => {
  for (const { t, s, w } of all) for (let k = 1; k <= 12; k++) {
    const g = makePairs(t, s, seeded(k * 97)), size = MAKES[s.make].size || 2;
    assert.ok(g.every((p) => p.cards.length === size), w);
    const faces = g.flatMap((p) => p.cards.map((c) => JSON.stringify(c.face)));
    assert.equal(new Set(faces).size, faces.length, w);
    assert.ok([12, 14, 16, 20, 24].includes(faces.length), `${w} ${faces.length}장`);
  }
});

test('같은 규칙 찾기: 두 카드의 늘어놓은 규칙이 정말 같고 그림은 다르다', () => {
  const rule = (ns) => { const seen = []; return ns.map((n) => { if (!seen.includes(n)) seen.push(n); return 'ABC'[seen.indexOf(n)]; }).join(''); };
  for (const { t, s, w } of all.filter((x) => x.s.make === 'pattern')) for (let k = 1; k < 20; k++) for (const p of makePairs(t, s, seeded(k))) { const [a, b] = p.cards.map((c) => c.face.ns); assert.equal(rule(a), rule(b), w); assert.ok(PATTERNS.includes(rule(a))); assert.notDeepEqual(a, b); }
});

test('명령대로 가는 길: 명령이 다르면 길도 다르다', () => {
  for (const n of [2, 3, 4]) { const l = commands(n); assert.equal(new Set(l.map((c) => JSON.stringify(walk(c)))).size, l.length); }
  assert.equal(walk('RL'), null);
});

test('48단계를 모두 끝까지 할 수 있다(얼음·눈바람·세 장 포함)', () => {
  for (const { t, s, w } of all) {
    const g = new MatchGame(makePairs(t, s, seeded(5)), seeded(11), { size: MAKES[s.make].size || 2, rule: s.rule });
    let last, guard = 0;
    while (!g.done && guard++ < 200) { const c = g.cards.find((x) => !x.matched && !x.ice); assert.ok(c, `${w}: 열 카드가 없음`); for (const x of g.cards.filter((x) => x.pairId === c.pairId)) last = g.flip(x.index); }
    assert.equal(last.type, 'win', w); assert.equal(g.moves, s.pairs, w);
  }
});

test('얼음 카드는 못 열고, 짝을 찾으면 두 장씩 녹는다', () => {
  const s = T[0].stages[4]; const g = new MatchGame(makePairs(T[0], s, seeded(2)), seeded(3), { rule: 'ice' });
  assert.equal(g.cards.filter((c) => c.ice).length, ICE_PAIRS * 2);
  const f = g.cards.find((c) => c.ice); assert.equal(g.flip(f.index).type, 'frozen'); assert.equal(g.moves, 0);
  const a = g.cards.find((c) => !c.ice), b = g.cards.find((c) => c.pairId === a.pairId && c !== a); g.flip(a.index); const r = g.flip(b.index);
  assert.equal(r.type, 'match'); assert.equal(r.thaw.length, 2); assert.equal(g.cards.filter((c) => c.ice).length, 2);
});

test('눈바람은 정한 만큼 틀렸을 때만 불고, 덮인 카드만 옮긴다', () => {
  const g = new MatchGame(makePairs(T[0], T[0].stages[5], seeded(2)), seeded(3), { rule: 'wind' });
  for (let k = 1; k <= WIND_EVERY * 2; k++) { const a = g.cards[0], b = g.cards.find((c) => c.pairId !== a.pairId && !c.faceUp); g.flip(a.index); const r = g.flip(b.index); assert.equal(r.type, 'miss'); assert.equal(!!r.wind, k % WIND_EVERY === 0); if (r.wind) for (const i of r.wind) assert.equal(g.cards[i].faceUp, false); g.hideMiss(); }
});

test('세 장 찾기: 둘째가 다르면 바로 덮고, 세 장이 다 맞아야 짝', () => {
  const s = T.find((t) => t.id === 'sea').stages[5]; const g = new MatchGame(makePairs(T[4], s, seeded(2)), seeded(3), { size: 3 });
  const l = g.cards.filter((c) => c.pairId === 0), o = g.cards.find((c) => c.pairId === 1);
  g.flip(l[0].index); assert.equal(g.flip(l[1].index).good, true); const m = g.flip(o.index); assert.equal(m.type, 'miss'); assert.equal(m.pair.length, 3);
  assert.equal(g.hideMiss().length, 3); g.flip(l[0].index); g.flip(l[1].index); assert.equal(g.flip(l[2].index).type, 'match');
});

test('별과 카드 줄 수', () => {
  assert.deepEqual([12, 13, 18, 19].map((m) => starsFor(6, m)), [3, 2, 2, 1]);
  for (const n of [12, 16, 20, 24]) for (const w of [true, false]) assert.equal(n % columns(n, w), 0, `${n}장`);
});
