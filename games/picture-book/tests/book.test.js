import test from 'node:test';
import assert from 'node:assert/strict';
import { freshBook, makeBlock, nextCount, compile, simulate, earned, cleanBook, encodeBook, decodeBook, readyToSend, X_MAX, BLOCKS } from '../js/book-logic.js';

test('블록 만들기', () => {
  assert.deepEqual(makeBlock('say'), { t: 'say', text: '안녕!' });
  assert.deepEqual(makeBlock('repeat'), { t: 'repeat', n: 2 });
  assert.equal(makeBlock('없는것'), null);
  assert.equal(BLOCKS.length, 8);
  assert.deepEqual([2, 3, 4].map(nextCount), [3, 4, 2]);
});

test('🔁는 바로 다음 블록을 n번', () => {
  const r = compile([{ t: 'repeat', n: 3 }, { t: 'right' }, { t: 'jump' }]);
  assert.deepEqual(r.map((s) => s.t), ['right', 'right', 'right', 'jump']);
  assert.deepEqual(compile([{ t: 'repeat', n: 2 }]), [], '뒤에 없으면 넘어가요');
  assert.deepEqual(compile([{ t: 'repeat', n: 2 }, { t: 'repeat', n: 2 }, { t: 'left' }]).map((s) => s.t), ['left', 'left']);
});

test('벽에 닿으면 멈춰요', () => {
  const r = simulate(compile([{ t: 'repeat', n: 4 }, { t: 'right' }, { t: 'repeat', n: 4 }, { t: 'right' }]));
  assert.equal(r.x, X_MAX); assert.equal(r.bumps, 3);
  const l = simulate([{ t: 'left' }, { t: 'left' }, { t: 'snow' }, { t: 'say', text: '야호' }]);
  assert.equal(l.x, 0); assert.equal(l.bumps, 1); assert.equal(l.snow, true); assert.equal(l.say, '야호');
});

test('배지', () => {
  const b = freshBook();
  assert.deepEqual(earned(b, {}), []);
  b.scenes[0].blocks = [{ t: 'right' }, { t: 'right' }, { t: 'left' }];
  assert.deepEqual(earned(b, {}), [], '▶ 안 해 보면 아직');
  assert.deepEqual(earned(b, { ran: [true] }), ['cmd']);
  b.scenes[1].blocks = [{ t: 'repeat', n: 2 }, { t: 'jump' }];
  b.scenes[2].blocks = [{ t: 'say', text: '안녕' }, { t: 'ding' }];
  b.title = '눈 오는 날';
  assert.deepEqual(earned(b, { heroDone: true, ran: [true, true, true], sent: true }), ['cmd', 'hero', 'loop', 'story', 'voice', 'author']);
});

test('모양 검사 + 주소로 주고받기', () => {
  const b = freshBook();
  b.title = '<b>눈사람</b>이 걸어요 아주 아주 긴 제목'; b.nick = '별빛7';
  b.hero.hat = 99; b.scenes[0].bg = 'mars';
  b.scenes[0].blocks = [{ t: 'say', text: '안녕하세요 반가워요 오늘은 눈이 와요 정말로요' }, { t: 'repeat', n: 9 }, { t: 'hack' }, { t: 'right' }];
  const c = cleanBook(b);
  assert.ok(!c.title.includes('<')); assert.ok(c.title.length <= 14);
  assert.equal(c.hero.hat, 0); assert.equal(c.scenes[0].bg, 'village');
  assert.equal(c.scenes[0].blocks.length, 3); assert.equal(c.scenes[0].blocks[1].n, 4);
  assert.ok(c.scenes[0].blocks[0].text.length <= 20);
  assert.deepEqual(decodeBook(encodeBook(b)), c);
  assert.equal(decodeBook('!!망가진'), null);
  assert.equal(cleanBook({ scenes: [] }), null);
});

test('낼 준비', () => {
  const b = freshBook();
  assert.match(readyToSend(b), /제목/);
  b.title = '산책'; assert.match(readyToSend(b), /별명/);
  b.nick = '해님'; assert.match(readyToSend(b), /처음/);
  b.scenes.forEach((s) => s.blocks.push({ t: 'wave' }));
  assert.equal(readyToSend(b), '');
});
