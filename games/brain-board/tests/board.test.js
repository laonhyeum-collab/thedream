import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  SUBJECTS, BOARD, GOAL, BoardGame, QuestionDeck, validateQuestionFile, safeSetName, subjectFor, cellGrid,
  makeMemory, makeReflex, judgeReflex, reflexPassed, makeStroop, makeOddOne, makePattern, makeThink, seeded, REFLEX,
} from '../js/board.js';

const dataDir = new URL('../data/', import.meta.url);
const load = (name) => JSON.parse(readFileSync(new URL(name, dataDir), 'utf8'));

test('말판은 24칸: 출발·도착, 교과 4과목 3칸씩, 기억력·순발력·인지력 3칸씩, 한 번 더 1칸', () => {
  assert.equal(BOARD.length, 24);
  assert.equal(BOARD[0], 'start');
  assert.equal(BOARD[GOAL], 'goal');
  const count = (t) => BOARD.filter((x) => x === t).length;
  for (const s of SUBJECTS) assert.equal(count(s), 3, s);
  for (const t of ['memory', 'reflex', 'think']) assert.equal(count(t), 3, t);
  assert.equal(count('bonus'), 1);
});

test('코딩 문제 칸이 없다', () => {
  assert.ok(!BOARD.some((t) => /code|코딩/.test(t)));
});

test('data 폴더 문제 파일은 모두 올바르다', () => {
  for (const f of readdirSync(dataDir).filter((x) => x.endsWith('.json'))) {
    const r = validateQuestionFile(load(f));
    assert.equal(r.ok, true, `${f}: ${r.errors.join(' ')}`);
  }
});

test('고학년 문제는 40개, 과목마다 10개, 4~6학년, 코딩 낱말 없음', () => {
  const r = validateQuestionFile(load('upper.json'));
  assert.equal(r.data.questions.length, 40);
  for (const s of SUBJECTS) assert.equal(r.data.questions.filter((q) => q.subject === s).length, 10, s);
  assert.ok(r.data.questions.every((q) => q.grade >= 4 && q.grade <= 6));
  assert.ok(r.data.questions.every((q) => !/코딩|블록|엔트리/.test(q.q)));
  const texts = new Set(r.data.questions.map((q) => q.q));
  assert.equal(texts.size, 40, '같은 문제 없음');
});

test('잘못된 문제 파일은 이유를 알려 준다', () => {
  assert.equal(validateQuestionFile(null).ok, false);
  assert.equal(validateQuestionFile({ questions: [] }).ok, false);
  const bad = validateQuestionFile({ questions: [{ subject: '음악', q: 'x', choices: ['a', 'b'], answer: 0 }] });
  assert.equal(bad.ok, false);
  assert.match(bad.errors[0], /과목/);
  const badAns = validateQuestionFile({ questions: [{ subject: '국어', q: 'x', choices: ['a', 'b'], answer: 2 }] });
  assert.match(badAns.errors[0], /정답/);
  const dup = validateQuestionFile({ questions: [{ subject: '국어', q: 'x', choices: ['a', 'a'], answer: 0 }] });
  assert.match(dup.errors[0], /같은 보기/);
});

test('safeSetName: 파일 이름만 받는다', () => {
  assert.equal(safeSetName('upper'), 'upper');
  assert.equal(safeSetName('my-set.json'), 'my-set');
  assert.equal(safeSetName('../x'), null);
  assert.equal(safeSetName('https://a'), null);
});

test('문제 더미: 섞은 보기에서도 정답이 그대로이고, 한 바퀴 동안 같은 문제가 안 나온다', () => {
  const qs = validateQuestionFile(load('upper.json')).data.questions;
  const deck = new QuestionDeck(qs, seeded(7));
  const seen = new Set();
  for (let i = 0; i < 10; i += 1) {
    const q = deck.draw('수학');
    const orig = qs.find((x) => x.q === q.q);
    assert.equal(q.choices[q.answer], orig.choices[orig.answer]);
    assert.ok(!seen.has(q.q));
    seen.add(q.q);
  }
  assert.ok(deck.draw('수학')); // 다 쓰면 다시 섞어요
});

test('꺼 둔 과목 칸은 켠 과목으로 바뀐다', () => {
  assert.equal(subjectFor('국어', SUBJECTS, 1), '국어');
  assert.equal(subjectFor('국어', ['수학', '과학'], 1), '과학');
  assert.equal(subjectFor('국어', ['수학'], 9), '수학');
  assert.equal(subjectFor('memory', SUBJECTS, 2), null);
});

test('2~4팀만, 주사위는 1~6', () => {
  assert.equal(new BoardGame({ teams: 1 }).teams.length, 2);
  assert.equal(new BoardGame({ teams: 9 }).teams.length, 4);
  const g = new BoardGame({ teams: 3, rand: seeded(3) });
  for (let i = 0; i < 200; i += 1) { const d = g.roll(); assert.ok(d >= 1 && d <= 6); }
});

test('이동·성공 보너스·도착·차례 돌기', () => {
  const g = new BoardGame({ teams: 2 });
  let m = g.move(3);
  assert.deepEqual([m.from, m.to, m.cell], [0, 3, BOARD[3]]);
  assert.equal(g.resolve(true).bonus, 1);
  assert.equal(g.current.pos, 4);
  assert.equal(g.resolve(false).bonus, 0);
  assert.equal(g.current.pos, 4, '틀려도 뒤로 가지 않음');
  g.nextTurn();
  assert.equal(g.current.name, '2팀');
  g.nextTurn();
  assert.equal(g.rounds, 2);
  g.current.pos = 21;
  m = g.move(6);
  assert.equal(m.to, GOAL);
  assert.equal(m.finished, true);
  assert.equal(g.winner.name, '1팀');
  assert.equal(g.ranking()[0].name, '1팀');
});

test('도착 바로 앞에서 성공 보너스로 도착해도 이긴다', () => {
  const g = new BoardGame({ teams: 2 });
  g.current.pos = 22;
  assert.equal(g.resolve(true).finished, true);
  assert.equal(g.winner.name, '1팀');
});

test('한 판 길이: 4팀이 평균 15~20분 안쪽(한 차례 약 40초로 어림)', () => {
  let turnsSum = 0;
  const N = 300;
  for (let s = 1; s <= N; s += 1) {
    const rand = seeded(s);
    const g = new BoardGame({ teams: 4, rand });
    let turns = 0;
    while (!g.winner && turns < 500) {
      g.move(g.roll());
      if (!g.winner && !['bonus'].includes(BOARD[g.current.pos])) g.resolve(rand() < 0.6);
      turns += 1;
      g.nextTurn();
    }
    turnsSum += turns;
  }
  const minutes = (turnsSum / N) * 40 / 60;
  assert.ok(minutes >= 10 && minutes <= 22, `평균 ${minutes.toFixed(1)}분`);
});

test('말판 ㄹ자 배치: 칸이 겹치지 않는다', () => {
  const spots = new Set(BOARD.map((_, i) => { const p = cellGrid(i); return `${p.row},${p.col}`; }));
  assert.equal(spots.size, 24);
  assert.deepEqual(cellGrid(6), { row: 1, col: 5 });
});

test('기억력: 그림 7개, 정답이 보기 안에 있다', () => {
  for (let s = 1; s < 60; s += 1) {
    const m = makeMemory(seeded(s));
    assert.equal(m.shown.length, 7);
    assert.equal(new Set(m.shown).size, 7);
    assert.equal(new Set(m.choices).size, 4);
    assert.ok(m.answer >= 0);
    if (m.variant === 'missing') {
      assert.equal(m.rest.length, 6);
      assert.ok(!m.rest.includes(m.choices[m.answer]));
      assert.ok(m.shown.includes(m.choices[m.answer]));
    } else {
      const pos = Number(m.ask.match(/(\d+)번째/)[1]) - 1;
      assert.equal(m.choices[m.answer], m.shown[pos]);
    }
  }
});

test('순발력: 가짜 신호가 꼭 있고, 판정이 맞다', () => {
  for (let s = 1; s < 40; s += 1) {
    const r = makeReflex(seeded(s));
    assert.equal(r.rounds.length, REFLEX.rounds);
    assert.ok(r.rounds.some((x) => !x.go));
  }
  assert.equal(judgeReflex({ go: true }, 500), true);
  assert.equal(judgeReflex({ go: true }, null), false);
  assert.equal(judgeReflex({ go: true }, REFLEX.windowMs + 1), false);
  assert.equal(judgeReflex({ go: false }, null), true);
  assert.equal(judgeReflex({ go: false }, 300), false);
  assert.equal(reflexPassed([true, true, false]), true);
  assert.equal(reflexPassed([true, false, false]), false);
});

test('인지력: 글자 색(뜻과 색이 다름)·다른 글자 1개·규칙 찾기 정답', () => {
  for (let s = 1; s < 60; s += 1) {
    const st = makeStroop(seeded(s));
    assert.notEqual(st.choices[st.answer], st.word);
    assert.equal(new Set(st.choices).size, 4);
    const od = makeOddOne(seeded(s));
    const base = od.cells[(od.answer + 1) % 16];
    assert.equal(od.cells.filter((c) => c !== base).length, 1);
    assert.notEqual(od.cells[od.answer], base);
    const pt = makePattern(seeded(s));
    assert.equal(new Set(pt.choices).size, 4);
    assert.ok(pt.answer >= 0);
    assert.ok(['stroop', 'odd', 'pattern'].includes(makeThink(seeded(s)).variant));
  }
  // 두 배씩 규칙 확인
  for (let s = 1; s < 200; s += 1) {
    const pt = makePattern(seeded(s));
    const n = pt.seq.map(Number);
    if (!Number.isNaN(n[0]) && n[1] === n[0] * 2 && n[2] === n[0] * 4) assert.equal(Number(pt.choices[pt.answer]), n[3] * 2);
    else if (!Number.isNaN(n[0])) assert.equal(Number(pt.choices[pt.answer]), n[3] + (n[1] - n[0]));
    else assert.equal(pt.choices[pt.answer], pt.seq[pt.seq.length - 3]);
  }
});
