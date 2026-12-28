import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../js/book-logic.js';
import { BLOCKS, BLOCK, WHENS, compile, makeBlock } from '../js/blocks.js';
import { Show, STEP } from '../js/engine.js';
import { SHELF, validThing } from '../js/things.js';
const page = (...objs) => { const p = B.freshPage(); objs.forEach(([k, x, z, ...sc]) => { const o = B.addThing(p, k, x, z); o.sc = sc.map(([w, ...b]) => ({ w, b })); }); return p; };
const run = (s, sec, dt = 0.05) => { for (let t = 0; t < sec; t += dt) s.tick(dt); return s; }, R = (n) => ({ t: 'right', n });

test('블록: 글자가 겹치지 않고 모두 만들 수 있어요', () => {
  assert.equal(new Set(BLOCKS.map((b) => b.c)).size, BLOCKS.length); assert.equal(new Set(WHENS.map((b) => b.c)).size, WHENS.length); for (const b of BLOCKS) assert.equal(makeBlock(b.id).t, b.id); assert.equal(makeBlock('없음'), null); assert.ok(SHELF.flatMap((s) => s.list).every(validThing)); assert.ok(SHELF.flatMap((s) => s.list).length >= 60);
});
test('반복은 바로 뒤 하나만, 「처음부터 계속」은 그 앞까지', () => {
  const c = compile([{ t: 'repeat', n: 3 }, R(1), { t: 'jump', n: 1 }]); assert.deepEqual(c.steps.map((s) => s.t), ['right', 'right', 'right', 'jump']); assert.deepEqual(c.steps.map((s) => s.at), [1, 1, 1, 2]); assert.equal(c.loop, false);
  assert.equal(compile([R(1), { t: 'forever' }, { t: 'jump', n: 1 }]).loop, true); assert.equal(compile([{ t: 'forever' }]).loop, false); assert.deepEqual(compile([{ t: 'repeat', n: 2 }]).steps, []);
});
test('여러 친구가 따로, 함께 움직여요', () => {
  const s = new Show(page(['f:tokki', -4, 0, ['open', R(3)]], ['f:gom', 4, 0, ['open', { t: 'left', n: 1 }, { t: 'far', n: 2 }]])).start(); let end = 0; s.on = (e) => { if (e === 'end') end++; }; run(s, STEP * 3 + 0.3);
  const [a, b] = s.actors; assert.ok(Math.abs(a.x + 1) < 1e-6); assert.ok(Math.abs(b.x - 3) < 1e-6 && Math.abs(b.z + 2) < 1e-6); assert.equal(b.dir, -1); assert.equal(end, 1);
});
test('무대 끝에서 멈춰요', () => { const ev = []; const s = new Show(page(['f:so', 5, 0, ['open', R(6)]])).start(); s.on = (e) => ev.push(e); run(s, 4); assert.equal(s.actors[0].x, 6.5); assert.equal(ev.filter((e) => e === 'bump').length, 1); });
test('누르면 · 만나면 · 신호', () => {
  const s = new Show(page(['f:tokki', -3, 0, ['tap', R(3)], ['meet', { t: 'send', v: 1 }]], ['p:gift', 0.5, 0], ['f:gom', 5, 0, ['got1', { t: 'say', text: '고마워' }], ['got0', { t: 'hide' }]])).start();
  run(s, 1); assert.equal(s.actors[0].x, -3); assert.equal(s.tap(2), false); assert.equal(s.tap(1), true); let said = ''; for (let i = 0; i < 40; i++) { s.tick(0.05); said ||= s.actors[2].say; } assert.equal(said, '고마워'); assert.equal(s.actors[2].alpha, 1); run(s, 5); assert.equal(s.actors[2].say, '');
});
test('처음부터 붙어 있으면 만난 것이 아니에요', () => { const s = new Show(page(['f:tokki', 0, 0, ['meet', { t: 'hide' }]], ['p:gift', 0.3, 0])).start(); run(s, 1); assert.equal(s.actors[0].alpha, 1); });
test('계속 블록은 끝나지 않고, 시간이 0인 블록만 있어도 멈추지 않아요', () => { const s = new Show(page(['f:yang', 0, 0, ['open', { t: 'send', v: 0 }, { t: 'forever' }]], ['p:sun', 0, -2, ['open', { t: 'spin', n: 1 }, { t: 'forever' }]])).start(); run(s, 3); assert.ok(s.endless); assert.equal(s.done, false); });
test('짧은 모양으로 바꿨다가 그대로 돌아와요', () => {
  const b = B.freshBook(); b.title = '눈 오는 날'; b.nick = '별님'; const p = b.pages[0]; p.text = '토토가 길을 떠났어요.';
  const o = B.addThing(p, 'f:tokki', -2.25, 1.5); o.name = '토토'; o.f = 1; o.sc = [{ w: 'open', b: BLOCKS.map((d) => makeBlock(d.id)).slice(0, 16) }, { w: 'got2', b: [{ t: 'say', text: '안녕.T1.' }, { t: 'say', text: '반가워' }, ...BLOCKS.map((d) => makeBlock(d.id)).slice(12)] }, { w: 'tap', b: [] }]; B.addThing(b.cover, 'p:star', 1, 1);
  const c = B.decodeBook(B.encodeBook(b)); const want = B.cleanBook(b); want.pages[0].objs[0].sc = want.pages[0].objs[0].sc.filter((s) => s.b.length); assert.deepEqual(c, want);
});
test('꽉 찬 책도 낼 수 있는 크기예요', () => {
  const b = B.freshBook(); b.title = '아주 두꺼운 우리 책'; b.nick = '별님'; b.pages = Array.from({ length: 8 }, () => { const p = B.freshPage(); p.text = '가'.repeat(40); for (let i = 0; i < 6; i++) { const o = B.addThing(p, 'f:tokki', i - 3, 0); o.sc = [{ w: 'open', b: [R(3), { t: 'jump', n: 2 }, { t: 'say', text: '안녕 반가워' }, { t: 'repeat', n: 3 }, { t: 'spin', n: 1 }] }]; } return p; });
  assert.ok(B.packBook(b).length < B.MAX_SEND, String(B.packBook(b).length)); assert.equal(B.readyToSend(b), '');
});
test('이상한 값은 버려요', () => {
  assert.equal(B.cleanBook(null), null); assert.equal(B.cleanBook({ v: 2, pages: [] }), null); assert.equal(B.decodeBook('%%%'), null);
  const c = B.cleanBook({ v: 2, title: '<b>제목', color: 99, pages: [{ bg: 'x', objs: [{ k: 'p:hack' }, { k: 'k:01203120', x: 99, z: 'a', s: 9, sc: [{ w: 'zz' }, { w: 'tap', b: [{ t: 'evil' }, { t: 'right', n: 99 }] }] }] }] });
  assert.equal(c.title, 'b제목'); assert.equal(c.color, 5); assert.equal(c.pages[0].bg, 'village'); assert.equal(c.pages[0].objs.length, 1); assert.deepEqual(c.pages[0].objs[0].sc, [{ w: 'tap', b: [{ t: 'right', n: 6 }] }]); assert.equal(c.pages[0].objs[0].x, 6.5);
});
test('예전 그림책도 열려요', () => {
  const b = B.cleanBook({ v: 1, title: '산책', nick: '구름', cover: 2, hero: { skin: 0, hair: 1, style: 1, shirt: 2, hat: 1 }, scenes: ['village', 'forest', 'home'].map((bg) => ({ bg, blocks: [{ t: 'right' }, { t: 'repeat', n: 3 }, { t: 'jump' }, { t: 'say', text: '와' }, { t: 'snow' }, { t: 'ding' }] })) });
  assert.equal(b.pages.length, 3); assert.deepEqual(b.pages[1].objs[0].sc[0].b.map((x) => x.t), ['right', 'repeat', 'jump', 'say', 'sky', 'sound']); assert.ok(validThing(b.pages[0].objs[0].k));
});
test('미션: 처음에는 모두 비어 있고, 하면 체크돼요', () => {
  const b = B.freshBook(); assert.ok(B.goalsDone(b, {}).flat().every((x) => !x)); assert.equal(B.LESSONS.length, 6); assert.ok(B.LESSONS.every((l, i) => l.goals.length === 3 && l.badge === B.BADGES[i].id));
  const o = B.addThing(b.pages[0], 'f:tokki', 0, 0); o.sc[0].b = [R(2), { t: 'left', n: 1 }, { t: 'far', n: 1 }, { t: 'near', n: 1 }]; assert.deepEqual(B.goalsDone(b, {})[0], [false, true, false]); assert.deepEqual(B.goalsDone(b, { ran: { 0: 1 }, met: 1 })[0], [true, true, true]); assert.deepEqual(B.earned(b, { ran: { 0: 1 }, met: 1 }), ['cmd']);
  assert.match(B.readyToSend(b), /제목/); b.title = '가'; b.nick = '나'; assert.match(B.readyToSend(b), /3장/); b.pages.push(B.freshPage(), B.freshPage()); assert.match(B.readyToSend(b), /2쪽/);
});
