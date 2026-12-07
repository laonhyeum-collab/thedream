// ❄ 배움섬 겨울 시즌 1단계 계산 시험
import test from 'node:test';
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.location = { search: '?season=winter' };   // 어느 달에 시험해도 겨울 장소가 있게
const W = await import('../js/winter.js');
const { PLACES, blocked, nearDoor, placeById, step, SPAWN } = await import('../js/world.js');

test('겨울은 12~2월에 저절로 켜지고 주소로 켜고 끌 수 있어요', () => {
  assert.equal(W.isWinter(new Date(2026, 11, 5), ''), true);
  assert.equal(W.isWinter(new Date(2027, 1, 20), ''), true);
  assert.equal(W.isWinter(new Date(2027, 3, 1), ''), false);
  assert.equal(W.isWinter(new Date(2027, 3, 1), '?season=winter'), true);
  assert.equal(W.isWinter(new Date(2026, 11, 5), '?season=off'), false);
});

test('놀이 12가지가 모두 열림(1·2·3단계)', () => {
  assert.equal(W.PLAYS.length, 12);
  assert.equal(W.PLAYS.filter(W.playOpen).length, 12);
  for (const p of W.PLAYS.filter(W.playOpen)) assert.ok(p.star > 0, `${p.name} 별`);
});

test('겨울 장소: 섬 안, 문 앞까지 걸어가고, 스케이트장은 걸어 들어감', () => {
  for (const w of W.WINTER_PLACES) {
    const p = placeById(w.id); assert.ok(p, w.name);
    assert.ok(!blocked(p.door.x, p.door.z)); assert.equal(nearDoor(p.door).id, p.id);
    let pos = { ...SPAWN };
    for (let i = 0; i < 3000; i++) { const r = step(pos, { target: p.door }, 1 / 60); pos = r; if (r.arrived || r.stuck) break; }
    assert.equal(nearDoor(pos)?.id, p.id, `${p.name}까지 걸어감`);
    for (const q of PLACES) if (q.id !== p.id) assert.ok(Math.hypot(p.x - q.x, p.z - q.z) > p.size + q.size + 0.5, `${p.name}·${q.name} 겹치지 않음`);
  }
  assert.ok(!blocked(W.RINK.x, W.RINK.z), '얼음판 위를 걸을 수 있어요');
  assert.ok(W.onRink(W.RINK) && !W.onRink(SPAWN));
});

test('별 조각 12개: 걸을 수 있는 땅, 건물·얼음판과 떨어져 있고, 가까이 가면 주움', () => {
  assert.equal(W.STAR_SPOTS.length, 12);
  for (const s of W.STAR_SPOTS) {
    assert.ok(!blocked(s.x, s.z), `별 ${s.i} 걸을 수 있음`);
    assert.ok(!W.onRink(s));
    for (const p of PLACES) assert.ok(Math.hypot(s.x - p.x, s.z - p.z) > p.size + 1, `별 ${s.i} ↔ ${p.name}`);
  }
  assert.equal(W.starNear({ x: W.STAR_SPOTS[3].x + 0.5, z: W.STAR_SPOTS[3].z }, []).i, 3);
  assert.equal(W.starNear({ x: W.STAR_SPOTS[3].x, z: W.STAR_SPOTS[3].z }, [3]), null);
});

test('스케이트: 미끄러지고(속도 남음), 가장자리에서 튕기고, 바깥쪽으로 밀면 나가요', () => {
  let pos = { x: W.RINK.x, z: W.RINK.z }, vel = { x: 0, z: 0 };
  for (let i = 0; i < 30; i++) { const r = W.skateStep(pos, vel, { x: 1, z: 0 }, 1 / 60); pos = r; vel = { x: r.vx, z: r.vz }; }
  const v0 = vel.x; assert.ok(v0 > 3);
  const r = W.skateStep(pos, vel, null, 1 / 60); assert.ok(r.vx > 0 && r.vx < v0, '손을 떼도 조금씩 느려지며 미끄러짐');
  for (let i = 0; i < 400; i++) { const q = W.skateStep(pos, vel, { x: 1, z: 0 }, 1 / 60); pos = q; vel = { x: q.vx, z: q.vz }; assert.ok(Math.hypot(q.x - W.RINK.x, q.z - W.RINK.z) < W.RINK.r); }
  const out = W.skateStep(pos, vel, { x: 1, z: 0 }, 1 / 60, true);
  assert.ok(out.left && !W.onRink(out) && !blocked(out.x, out.z), '나가기');
});

test('낮 → 밤 10분 한 바퀴, 주소로 고정', () => {
  assert.equal(W.nightAmount(0, ''), 0);
  assert.equal(W.nightAmount(W.CYCLE_MS * 0.75, ''), 1);
  const dusk = W.nightAmount(W.CYCLE_MS * 0.55, ''); assert.ok(dusk > 0 && dusk < 1);
  assert.equal(W.nightAmount(0, '?time=night'), 1);
});

test('겨울 꾸미기: 별로 열고, 친구에게 영문 소문자 세 글자로', () => {
  assert.equal(W.cleanWear({ scarf: true, gloves: true }, 0).gloves, false, '별 30개 전에는 장갑 못 입음');
  assert.equal(W.cleanWear({ scarf: true, gloves: true }, 30).gloves, true);
  const w = { scarf: true, beanie: false, muffs: true, gloves: true, color: 5, mug: true };
  const code = W.encodeWear(w);
  assert.match(code, /^w[a-p]{2}$/);
  assert.deepEqual(W.decodeWear('lbcab' + code), w);
  assert.equal(W.baseLook('lbcab' + code), 'lbcab');
  assert.equal(W.encodeWear(W.EMPTY_WEAR), '');
  assert.ok(('lbcab' + code).length <= 12, '저장소 12글자 안');
});

test('기록: 반별·아이별, 놀이는 하루 한 번만 처음, 눈사람 전시는 한 사람 하나', () => {
  const a = { cls: 'c1', id: '01' }, b = { cls: 'c2', id: '01' };
  assert.equal(W.markDone(a, 'cocoa', '2026-12-05'), true);
  assert.equal(W.markDone(a, 'cocoa', '2026-12-05'), false);
  assert.deepEqual(W.donePlays(a, '2026-12-05'), ['cocoa']);
  assert.deepEqual(W.donePlays(b, '2026-12-05'), [], '다른 반과 안 섞임');
  assert.deepEqual(W.donePlays(a, '2026-12-06'), [], '다음 날은 새로');
  W.findStar(a, 2, 'd'); W.findStar(a, 2, 'd'); W.findStar(a, 5, 'd');
  assert.deepEqual(W.foundStars(a, 'd'), [2, 5]);
  W.saveSnowman(a, { b: [1, 1, 1], name: '눈송이' }); W.saveSnowman(a, { b: [9, 0, 1], hat: 7 });
  const list = W.classSnowmen('c1'); assert.equal(list.length, 1); assert.deepEqual(list[0].b, [1.4, 0.6, 1]); assert.equal(list[0].hat, 0);
  assert.equal(W.classSnowmen('c2').length, 0);
  for (const k of mem.keys()) assert.ok(k.startsWith('island.c1.winter.') || k.startsWith('island.c2.winter.'), k);
});

test('눈덩이 굴리기: 테두리에 맞으면 딱!, 작으면 더, 크면 깎기', () => {
  assert.equal(W.rollFit(50, 100), 'small');
  assert.equal(W.rollFit(100, 100), 'perfect');
  assert.equal(W.rollFit(80, 100), 'ok');
  assert.equal(W.rollFit(150, 100), 'big');
  assert.equal(W.fitSize(150, 100), 1.3);
  assert.ok(W.stackOk([], 0) && !W.stackOk([], 2) && W.stackOk([0], 1));
});

test('2단계 🛷 썰매: 같은 날은 같은 길, 줄 안에서만 움직이고 지나간 별·나무를 셈', () => {
  const a = W.sledCourse(W.daySeed('2026-12-07')), b = W.sledCourse(W.daySeed('2026-12-07'));
  assert.deepEqual(a, b); assert.ok(a.length > 15);
  assert.ok(a.some((i) => i.kind === 'star') && a.some((i) => i.kind === 'tree'));
  for (const i of a) assert.ok(i.lane >= 0 && i.lane < W.SLED.lanes && i.y < W.SLED.length);
  assert.equal(W.sledLane(0, -1), 0); assert.equal(W.sledLane(4, 1), 4); assert.equal(W.sledLane(2, 1), 3);
  const it = a[0];
  assert.deepEqual(W.sledPass(a, it.lane, it.y - 0.5, it.y), [it]);
  assert.equal(W.sledPass(a, (it.lane + 1) % 5, it.y - 0.5, it.y).filter((x) => x === it).length, 0);
});

test('2단계 ❄ 눈싸움·🔥 마시멜로·🌀 팽이 계산', () => {
  assert.equal(W.snowballEnd(W.SNOWBALL.goal, 0, 10), 'win');
  assert.equal(W.snowballEnd(2, 1, 0), 'time');
  assert.equal(W.snowballEnd(2, 1, 5), null);
  let m = 0; for (let i = 0; i < 120; i++) m = W.mallowCook(m, 0.05, true);
  assert.ok(m > 0.8 && W.mallowGrade(m) === 'burnt');
  assert.equal(W.mallowCook(0.3, 1, false), 0.3, '불에서 떼면 그대로');
  assert.equal(W.mallowGrade(0.1), 'raw'); assert.equal(W.mallowGrade(0.65), 'golden');
  assert.ok(W.topZone(0.8) && W.topZone(1.85) && !W.topZone(0.3));
  assert.deepEqual(W.topWhip(50, 0.8), { power: 50 + W.TOP.good, good: true });
  assert.deepEqual(W.topWhip(95, 0.1), { power: 100, good: false });
  assert.equal(W.topDecay(5, 1), 0);
});

test('3단계 💃 댄스: 30초마다 새 판, 같은 판은 같은 화살표, 박자 맞게 누르면 맞힘', () => {
  const r = W.danceRound(65000); assert.equal(r.no, 2); assert.equal(r.start, 60000); assert.equal(r.play, 70000); assert.equal(r.end, 90000);
  const a = W.danceSteps(7), b = W.danceSteps(7);
  assert.deepEqual(a, b); assert.equal(a.length, W.DANCE.steps);
  assert.ok(a[a.length - 1].t + W.DANCE.window < W.DANCE.round - W.DANCE.wait, '판 안에 끝나요');
  for (let i = 2; i < a.length; i++) assert.ok(!(a[i].a === a[i - 1].a && a[i].a === a[i - 2].a), '같은 화살표 세 번 연속 없음');
  const s0 = a[3];
  assert.equal(W.danceHit(a, s0.a, s0.t + 50).grade, 'perfect');
  assert.equal(W.danceHit(a, s0.a, s0.t + 200).grade, 'good');
  assert.equal(W.danceHit(a, (s0.a + 1) % 4, s0.t, new Set()) ?.step?.i === 3, false, '다른 화살표는 그 박자 아님');
  assert.equal(W.danceHit(a, s0.a, s0.t, new Set([3]))?.step?.i === 3, false, '한 박자는 한 번만');
  assert.ok(W.dancePass(14) && !W.dancePass(12));
});

test('3단계 🎆 불꽃놀이: 10초마다 3·2·1, 그림은 칸·색 안만', () => {
  assert.deepEqual(W.fireworkClock(12500), { next: 20000, left: 7500, count: 8 });
  assert.deepEqual(W.cleanFirework([[0, 1], [0, 2], [119, 5], [120, 0], [-1, 0], [5, 9], ['3', '1']]), [[0, 2], [3, 1], [119, 5]]);
  const who = { cls: 'c1', id: 'kid' };
  W.saveFirework(who, [[1, 0], [2, 0]]); W.saveFirework(who, [[5, 1]]);
  assert.deepEqual(W.classFireworks('c1'), [{ id: 'kid', cells: [[5, 1]] }]);
  assert.deepEqual(W.classFireworks('c2'), [], '다른 반과 안 섞여요');
});

test('3단계 🎁 선물 집: 한 마디 2~40자, 안 열린 꾸미기부터 선물', () => {
  assert.equal(W.cleanGiftText('  <b>줄넘기</b> 100번!  '), 'b줄넘기b 100번!');
  assert.ok(!W.giftTextOk(' a ')); assert.ok(W.giftTextOk('발표 잘함'));
  assert.equal(W.cleanGiftText('가'.repeat(60)).length, 40);
  const who = { cls: 'g1', id: 'kid' };
  assert.equal(W.openGift(who, 6).k, 'muffs', '별 6개면 털모자는 이미 열려 있어 귀마개');
  assert.deepEqual(W.loadGifts(who), ['muffs']);
  assert.ok(W.wearOpen(W.WEAR[2], 0, W.loadGifts(who)));
  assert.equal(W.cleanWear({ muffs: true }, 0, W.loadGifts(who)).muffs, true);
  assert.equal(W.openGift(who, 6).k, 'gloves');
  assert.equal(W.openGift(who, 6), null, '다 열리면 ★ 보너스');
  W.saveGiftWall({ ...who, nick: '눈꽃' }, '받아쓰기 100점'); W.saveGiftWall({ ...who, nick: '눈꽃' }, '친구 도와주기');
  assert.deepEqual(W.classGiftWall('g1'), [{ id: 'kid', name: '눈꽃', text: '친구 도와주기' }]);
});
