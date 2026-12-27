import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { total, take, addLines, MAX, LONG } from '../js/list.js';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const mod = { exports: {} }; new Function('module', 'exports', read('js/matter.min.js'))(mod, mod.exports); 
globalThis.window = { Matter: mod.exports }; new Function('window', read('content.js'))(globalThis.window);
let seed = 7; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // 언제 돌려도 같은 결과
const { Claw } = await import('../js/claw.js'), { machines } = globalThis.window.CONTENT;

test('적은 개수만큼만 나오고 모두 한 번씩 나와요', () => {
  const items = []; addLines(items, '사과\n발표\n꽝\n사과'); assert.deepEqual(items.map((p) => p.left), [2, 1, 1]);
  const got = {}; for (let p; (p = take(items)); ) got[p.name] = (got[p.name] || 0) + 1;
  assert.deepEqual(got, { ...got, 사과: 2, 발표: 1, 꽝: 1 }); assert.equal(total(items), 0); assert.equal(take(items), null);
});
test('남은 수가 많은 항목일수록 잘 나와요', () => {
  let n = 0; for (let i = 0; i < 4000; i++) if (take([{ left: 3, out: 0, name: 'a' }, { left: 1, out: 0, name: 'b' }]).name === 'a') n++;
  assert.ok(n > 2800 && n < 3200, String(n));
});
test('빈 줄은 빼고, 긴 이름은 자르고, 넘친 수를 알려 줘요', () => {
  const items = []; assert.equal(addLines(items, '\n  \n' + '가'.repeat(50)), 0); assert.equal([...items[0].name].length, LONG);
  assert.equal(addLines(items, Array.from({ length: MAX + 2 }, (_, i) => '항목' + i).join('\n')), 3);
});
for (const m of machines) for (const [k, Hu] of [640, 760].entries()) test(`${m.level} ${Hu}: 인형이 넘치지 않고, 맞추면 뽑히고 빗나가면 못 뽑아요`, () => {
  const c = new Claw({ next: () => ({ size: m.size }) }); c.Hu = Hu; c.reset(m); c.fill(m.count[k]); assert.equal(c.toys.length, m.count[k]);
  const go = (x) => { c.misses = 0; c.k = 1; c.x = x; c.v = c.a = c.av = c.pv = 0; for (let i = 0; i < 20; i++) c.tick(); c.drop(); let i = 0; do c.tick(); while (++i < 3000 && (i < 6 || (c.state !== 'idle' && c.state !== 'won'))); assert.ok(i < 3000, '멈춤'); const w = c.state === 'won'; if (w) c.again(); for (let j = 0; j < 150; j++) c.tick(); return w; };
  const at = (f) => { for (let i = 0; i < 500; i++) { const x = 182 + Math.random() * 368, p = c.probe(x); if (p && f(Math.abs(p.dx) / c.grip(p.o))) return x; } return null; };
  let hit = 0, tries = 0, wrong = 0;
  for (let i = 0; i < 24; i++) {
    const top = Math.min(...c.toys.map((o) => o.b.position.y - o.r)); assert.ok(-top < Hu - 175, `너무 높이 쌓임 ${top | 0}`);
    for (const o of c.toys) assert.ok(o.b.position.x > 150 && o.b.position.x < 594 && o.b.position.y < 5, '기계 밖');
    const x = at(i % 2 ? (q) => q > 1.6 : (q) => q < 0.85); if (x === null) continue; const w = go(x); if (i % 2) wrong += w; else { tries++; hit += w; } assert.equal(c.toys.length, m.count[k]);
  }
  // 빗나간 집게가 옆 인형을 우연히 잡는 일은 드물게 있어요(약 5%)
  assert.ok(hit >= tries - 1, `${hit}/${tries}`); assert.ok(wrong <= 3, `빗나감 ${wrong}`);
});
test('어려울수록 인형이 많아요', () => assert.ok(machines.every((m, i) => !i || m.count[0] > machines[i - 1].count[0])));
test('아이들이 보는 화면에는 리스트가 없어요', () => {
  const h = read('index.html'), kid = h.slice(h.indexOf('id="home"'), h.indexOf('id="setup"')) + h.slice(h.indexOf('id="play"')); assert.ok(!/id="(list|sum)"/.test(kid));
});
