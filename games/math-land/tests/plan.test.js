import test from 'node:test'; import assert from 'node:assert/strict'; import { Ground, GRADES, SPOTS, STONES, BOOKS, START, SLIDE, onTape } from '../js/plan.js';
const g = new Ground();
test('출발 자리에서 여섯 학년과 모든 놀이 자리까지 걸어갈 수 있어요', () => { for (const k in GRADES) assert.ok(g.route(START, GRADES[k].stand).ok, k + '학년'); for (const k in SPOTS) { assert.ok(g.route(START, SPOTS[k].stand || SPOTS[k].at).ok, k); } });
test('책 계단을 걸어 올라 미끄럼틀 꼭대기에 갈 수 있어요', () => { const r = g.route([22, -30], [BOOKS[3][0], BOOKS[3][1]]); assert.ok(r.ok); assert.equal(g.top(BOOKS[3][0], BOOKS[3][1]), 6); });
test('물건 속으로는 못 들어가요', () => { assert.ok(!g.ok(-51, 3, 0, 1.6)); assert.ok(!g.ok(3, -38, 0, 1.6)); assert.ok(!g.ok(-200, 0, 0, 1.6)); });
test('놀이 자리와 학년 자리는 서로 겹치지 않아요', () => { const L = [...Object.values(GRADES).map((q) => [...q.at, 8]), ...Object.values(SPOTS).map((q) => [...q.at, q.r])]; L.forEach((a, i) => L.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > a[2] + b[2], `${a} ${b}`))); });
test('징검돌은 열 개이고 출발 자리는 줄자 위예요', () => { assert.equal(STONES.length, 10); assert.ok(onTape(...START) && !onTape(0, 38)); });

test('찾은 길을 실제 걸음으로 따라가면 끝까지 닿아요', () => {
  const g = new Ground(), goals = [...Object.values(GRADES), ...Object.values(SPOTS)].map((s) => s.stand || s.at); goals.push([SLIDE.x, -42]);
  for (const from of [START, [21, -32], [-4, 31]]) for (const to of goals) {
    let p = [...from], y = 0; const way = g.route(p, to, 0).way;
    for (let n = 0; way.length && n < 6000; n++) { const a = way[0][0] - p[0], b = way[0][1] - p[1], d = Math.hypot(a, b); if (d < (way.length > 1 ? 1.1 : 0.8)) { way.shift(); continue; } p = g.move(p, a / d * 0.35, b / d * 0.35, y, false); y = g.under(...p, 0.5); }
    assert.equal(way.length, 0, `${from} → ${to} 에서 막힘 ${p}`);
  }
});
