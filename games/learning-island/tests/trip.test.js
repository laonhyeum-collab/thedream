// 생각 퍼즐 세계 여행: 퍼즐이 모두 풀리는지, 지도·항구·기록이 맞는지
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAP, PORTS, LANDS, PUZZLE_KINDS } from '../js/trip-data.js';
import * as T from '../js/trip-logic.js';

test('지도: 50줄 × 120칸, 땅과 바다만', () => {
  assert.equal(MAP.rows.length, MAP.H);
  for (const r of MAP.rows) { assert.equal(r.length, MAP.W); assert.match(r, /^[#.]+$/); }
});

test('항구 30개: 30주, 마지막은 부산으로 돌아오기', () => {
  assert.equal(PORTS.length, 30);
  assert.equal(PORTS[0].port, '부산'); assert.equal(PORTS[29].port, '부산'); assert.ok(PORTS[29].home);
  assert.equal(new Set(PORTS.map((p) => p.id)).size, 30);
});

test('항구는 바다나 바닷가에 있어요(지도 칸 주변에 바다가 있음)', () => {
  for (const p of PORTS) {
    if (p.id === 'fr') continue;   // 파리는 센강을 따라 들어가요
    const [x, y] = T.toXY(...p.at), c = Math.floor(x / MAP.DX), r = Math.floor(y / MAP.DY);
    let sea = false;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (MAP.rows[r + dr]?.[(c + dc + MAP.W) % MAP.W] === '.') sea = true;
    assert.ok(sea, p.port + ' 주변에 바다가 없어요');
  }
});

test('바닷길은 끊기지 않고(한 번에 180° 넘게 뛰지 않음) 지도 세로 안에 있어요', () => {
  const legs = T.routeLegs();
  assert.equal(legs.length, 30);
  let prev = null;
  for (const leg of legs) for (const [x, y] of leg) {
    assert.ok(y >= 0 && y <= MAP.H * MAP.DY);
    if (prev) assert.ok(Math.abs(x - prev) < 180);
    prev = x;
  }
});

test('준비된 나라는 퍼즐 4개가 다 있어요', () => {
  for (const [id, L] of Object.entries(LANDS)) {
    assert.ok(T.portIndex(id) >= 0, id);
    for (const k of PUZZLE_KINDS) assert.ok(L.puzzles[k.id], id + ' ' + k.id);
    assert.equal(L.feats.length >= 1 && L.feats.length <= 2, true);
  }
});

test('🔺 조각 맞추기: 조각 넓이 합 = 그림 넓이, 같은 종류 조각은 같은 모양', () => {
  const kindArea = { L: 4, M: 2, S: 1, Q: 2, P: 2 };
  for (const [id, L] of Object.entries(LANDS)) {
    const t = L.puzzles.tangram;
    assert.equal(t.start.length, t.pieces.length, id);
    for (const p of t.pieces) assert.ok(Math.abs(T.area(p.p) - kindArea[p.k]) < 1e-9, id + ' ' + p.k);
    // 같은 종류끼리 돌리면 겹쳐요(어느 자리에 넣어도 돼요)
    for (const a of t.pieces) for (const b of t.pieces) if (a.k === b.k) {
      const ok = [0, 45, 90, 135, 180, 225, 270, 315].some((d) => T.sameShape(T.rotate(T.centered(a.p), d), T.centered(b.p)));
      assert.ok(ok, id + ' ' + a.k);
    }
    // 시작 각도에서 톡톡(45°씩) 돌리면 꼭 맞아요
    t.pieces.forEach((p, i) => {
      const base = T.centered(p.p);
      const [cx, cy] = T.centroid(p.p);
      const slots = t.pieces.map((q) => ({ k: q.k, p: q.p, by: null }));
      const hit = [0, 45, 90, 135, 180, 225, 270, 315].some((d) => T.snapSlot({ k: p.k, base, angle: t.start[i] + d, cx, cy }, slots) >= 0);
      assert.ok(hit, id + ' 조각 ' + i);
    });
  }
});

test('🧱 판 채우기: 빈칸 없이 꼭 맞게 채우는 답이 있어요', () => {
  for (const [id, L] of Object.entries(LANDS)) {
    const b = L.puzzles.board;
    assert.ok(T.boardSolution(b.w, b.h, b.pieces), id + ' 판 채우기에 답이 없어요');
  }
});

test('🧱 돌리기 4번이면 제자리', () => {
  const c = [[0, 0], [0, 1], [0, 2], [1, 2]];
  assert.deepEqual(T.turnCells(T.turnCells(T.turnCells(T.turnCells(c)))), T.normCells(c));
});

test('⛵ 배 빼내기: 배가 겹치지 않고 판 안에 있고, 풀 수 있어요(뒤 나라가 더 어려움)', () => {
  let prev = 0;
  for (const id of Object.keys(LANDS)) {
    const bs = LANDS[id].puzzles.slide.boats;
    assert.equal(bs[0][0], T.EXIT_ROW); assert.equal(bs[0][3], 'h');
    const seen = new Set();
    for (const b of bs) for (const [r, c] of T.cellsOf(b)) {
      assert.ok(r >= 0 && c >= 0 && r < 6 && c < 6, id);
      assert.ok(!seen.has(r + ',' + c), id + ' 배가 겹쳐요'); seen.add(r + ',' + c);
    }
    const best = T.slideBest(bs);
    assert.ok(best > 0, id + ' 못 풀어요');
    assert.ok(best >= prev, id + ' 앞 나라보다 쉬워요'); prev = best;
  }
});

test('🔢 숫자 추리: 어떤 판이든 답이 딱 하나, 힌트 2~4개', () => {
  let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (const max of [6, 9]) for (let i = 0; i < 400; i++) {
    const r = T.makeRound(max, rnd);
    assert.ok(r.clues.length >= 2 && r.clues.length <= 4);
    assert.deepEqual(T.matches(r, max), [r.answer]);
    for (let n = 1; n <= max; n++) if (n !== r.answer) assert.ok(T.firstMiss(r, n) >= 0);
  }
});

test('여행 기록: 퍼즐 4개 → 도장, 배는 반 진도까지만 가요', () => {
  const trip = T.freshTrip('별님', () => 0.5, '2027-03-05');
  assert.match(trip.passNo, /^TP[A-Z0-9]{7}$/);
  assert.equal(T.shipAt(trip, 1), 0);
  for (const k of ['tangram', 'board', 'slide']) assert.equal(T.solve(trip, 'kr', k, 'd').stamped, false);
  assert.equal(T.solve(trip, 'kr', 'number', '2027-03-05').stamped, true);
  assert.equal(T.solve(trip, 'kr', 'number', 'x').first, false);
  assert.equal(trip.stamps.kr, '2027-03-05');
  assert.equal(T.shipAt(trip, 1), 0, '1주 진도면 부산에서 기다려요');
  assert.equal(T.shipAt(trip, 2), 1, '2주 진도면 일본으로');
  assert.equal(T.shipAt(trip, 99), 1);
  const [l1, l2] = T.mrz(trip);
  assert.equal(l1.length, 36); assert.equal(l2.length, 36); assert.ok(l2.startsWith(trip.passNo));
  assert.ok(!/별님/.test(l1 + l2), '여권 아래 줄에 별명은 안 넣어요');
});

test('대륙 나누기: 항구가 맞는 대륙에 있어요', () => {
  const want = { kr: 'asia', jp: 'asia', au: 'oceania', nz: 'oceania', cl: 'samerica', br: 'samerica', mx: 'namerica', us: 'namerica', gb: 'europe', it: 'europe', ma: 'africa', eg: 'africa', za: 'africa', tr: 'asia', in: 'asia' };
  for (const [id, c] of Object.entries(want)) assert.equal(T.continentOf(...PORTS[T.portIndex(id)].at), c, id);
  assert.ok(T.landRuns().every((r) => T.CONTINENTS[r[4]]));
});

test('💡 배 빼내기 힌트: 힌트만 따라가도 가장 짧은 길로 나가요', () => {
  for (const id of Object.keys(LANDS)) {
    const bs = LANDS[id].puzzles.slide.boats.map((b) => b.slice()); let n = 0;
    while (!T.slideWin(bs)) { const m = T.slideNext(bs); assert.ok(m, id); if (bs[m.i][3] === 'v') bs[m.i][0] = m.to; else bs[m.i][1] = m.to; n++; }
    assert.equal(n, T.slideBest(LANDS[id].puzzles.slide.boats), id);
    assert.equal(T.slideNext(bs), null);
  }
});

test('🔺 쉽게: 돌리지 않아도 자리 가까이 놓으면 알아서 돌아가 맞아요', () => {
  for (const L of Object.values(LANDS)) {
    const t = L.puzzles.tangram, slots = t.pieces.map((q) => ({ k: q.k, p: q.p, by: null }));
    t.pieces.forEach((q, i) => {
      const [cx, cy] = T.centroid(q.p);
      const hit = T.snapTurn({ k: q.k, base: T.centered(q.p), angle: t.start[i] + 45, cx: cx + 0.5, cy: cy - 0.4 }, slots);
      assert.ok(hit, '조각 ' + i);
    });
  }
});
