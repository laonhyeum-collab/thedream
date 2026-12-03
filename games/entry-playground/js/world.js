// 엔트리 게임 월드 지도: 둥근 섬 가운데 메인 광장, 둘레에 게임관 — 그림 없이 계산만(시험하기 쉽게)
// 단위는 미터. 가운데(0,0), 북쪽이 -z(화면 안쪽), 월드 입구는 남쪽(+z).
export const ISLAND_R = 31;        // 걸을 수 있는 섬 반지름
export const PLAZA_R = 13;         // 메인 광장
export const SPEED = 7;            // 초당 미터
export const DOOR_R = 2.6;         // 이만큼 가까우면 「문 앞」
export const CORE_R = 2.6;         // 가운데 홀로그램 받침
export const ENTRY_PATH = { halfW: 3.2, z1: 38 };   // 남쪽 입구 다리

// 게임관 네 곳: 작품마다 선생님이 고르고, 안 고르면 골고루 자동으로 나눠요(개수 제한 없음)
export const HALLS = [
  { id: 'adventure', name: '모험 게임관', short: '모험', icon: '🚩', color: 0xB9A6F7, css: '#8E78E8', deg: -82 },
  { id: 'quiz', name: '퀴즈 게임관', short: '퀴즈', icon: '❓', color: 0xF7B1D6, css: '#E46FA8', deg: -40 },
  { id: 'coding', name: '코딩 게임관', short: '코딩', icon: '</>', color: 0x9FCFF8, css: '#3F92DB', deg: 40 },
  { id: 'create', name: '창작 게임관', short: '창작', icon: '🎨', color: 0xD9BEF8, css: '#A66BE0', deg: 82 },
];
// 게임관이 아닌 곳
export const PLACES = [
  ...HALLS.map((h) => ({ ...h, kind: 'hall', r: 21 })),
  { id: 'gallery', kind: 'gallery', name: '작품 전시관', short: '전시관', icon: '🖼️', color: 0xF4F1FF, css: '#6C5BD6', deg: 0, r: 23 },
  { id: 'popular', kind: 'popular', name: '인기 작품관', short: '인기', icon: '🏆', color: 0xFFD978, css: '#D99A12', deg: 128, r: 21 },
  { id: 'admin', kind: 'admin', name: '선생님 공간', short: '선생님', icon: '⚙️', color: 0xCDEFE3, css: '#2E9C7A', deg: -128, r: 22 },
].map((p) => {
  const a = (p.deg * Math.PI) / 180;
  const x = Math.sin(a) * p.r, z = -Math.cos(a) * p.r;
  const dr = p.r - (p.kind === 'gallery' ? 6.2 : 4.3);   // 문은 광장 쪽
  return { ...p, x, z, rot: Math.atan2(-x, -z), size: p.kind === 'gallery' ? 5.4 : 3.4, door: { x: Math.sin(a) * dr, z: -Math.cos(a) * dr } };
});
export const placeById = (id) => PLACES.find((p) => p.id === id) || null;
export const hallById = (id) => HALLS.find((h) => h.id === id) || null;
// 작품 번호 → 게임관 id. 고른 관은 그대로, 안 고른 작품은 번호 순서대로 가장 적은 관에(같으면 모험→퀴즈→코딩→창작)
export function assignHalls(works) {
  const out = new Map(), cnt = Object.fromEntries(HALLS.map((h) => [h.id, 0]));
  const list = [...works].sort((a, b) => a.no - b.no);
  for (const w of list) if (cnt[w.hall] != null) { out.set(w.no, w.hall); cnt[w.hall]++; }
  for (const w of list) if (!out.has(w.no)) {
    const h = HALLS.reduce((best, x) => (cnt[x.id] < cnt[best.id] ? x : best), HALLS[0]);
    out.set(w.no, h.id); cnt[h.id]++;
  }
  return out;
}

export const SPAWN = { x: 0, z: 19 };          // 월드 입구를 지나 광장 앞
export const GATE = { x: 0, z: 31 };            // 입구 아치

export function blocked(x, z) {
  const r = Math.hypot(x, z);
  const onBridge = Math.abs(x) < ENTRY_PATH.halfW && z > 0 && z < ENTRY_PATH.z1;
  if (r > ISLAND_R - 0.8 && !onBridge) return true;
  if (onBridge && z > ENTRY_PATH.z1 - 1) return true;
  if (r < CORE_R) return true;
  return PLACES.some((p) => Math.hypot(x - p.x, z - p.z) < p.size);
}

// 한 걸음: pos 를 target 쪽으로(또는 dir 방향으로) dt 초만큼. 막히면 축 하나씩 미끄러지기
export function step(pos, { target = null, dir = null }, dt) {
  if (dir && (dir.x || dir.z)) {
    const l = Math.hypot(dir.x, dir.z);
    return slide(pos, (dir.x / l) * SPEED * dt, (dir.z / l) * SPEED * dt);
  }
  if (target) {
    const tx = target.x - pos.x, tz = target.z - pos.z, d = Math.hypot(tx, tz);
    if (d < 0.15) return { x: target.x, z: target.z, arrived: true, moved: false };
    const m = Math.min(d, SPEED * dt), a0 = Math.atan2(tx, tz);
    // 앞이 막히면 조금씩 옆으로 꺾어 돌아가요(홀로그램·건물 둘레)
    for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.57, -1.57]) {
      const a = a0 + da, mx = Math.sin(a) * m, mz = Math.cos(a) * m;
      if (!blocked(pos.x + mx, pos.z + mz)) return { x: pos.x + mx, z: pos.z + mz, arrived: false, moved: true };
    }
    return { ...pos, arrived: false, moved: false, stuck: true };
  }
  return { ...pos, arrived: false, moved: false };
}
function slide(pos, mx, mz) {
  if (!blocked(pos.x + mx, pos.z + mz)) return { x: pos.x + mx, z: pos.z + mz, arrived: false, moved: true };
  if (!blocked(pos.x + mx, pos.z)) return { x: pos.x + mx, z: pos.z, arrived: false, moved: true };
  if (!blocked(pos.x, pos.z + mz)) return { x: pos.x, z: pos.z + mz, arrived: false, moved: true };
  return { ...pos, arrived: false, moved: false, stuck: true };
}

export function nearDoor(pos) {
  let best = null, bd = DOOR_R;
  for (const p of PLACES) { const d = Math.hypot(p.door.x - pos.x, p.door.z - pos.z); if (d < bd) { bd = d; best = p; } }
  return best;
}
// 누른 곳 → 건물이면 그 건물
export function placeAt(x, z) { return PLACES.find((p) => Math.hypot(x - p.x, z - p.z) < p.size + 0.6) || null; }

// 걷는 쪽을 바라보는 각도(y축 회전)
export const heading = (dx, dz, prev = 0) => (Math.abs(dx) + Math.abs(dz) < 1e-4 ? prev : Math.atan2(dx, dz));

// 함께 보기: 저장소는 예전 마을 좌표(정수)를 그대로 받아요 → 10배 해서 보내고 받아요
export const toNet = (p) => ({ x: Math.round(p.x * 10) + 800, y: Math.round(p.z * 10) + 500 });
export const fromNet = (o) => ({ x: (Number(o.x) - 800) / 10, z: (Number(o.y) - 500) / 10 });

// 작품 번호별 「N명 노는 중」 (나 포함), 게임관별 합계
export function boothCounts(others, myBooth = 0) {
  const c = {};
  for (const o of others) if (o.booth) c[o.booth] = (c[o.booth] || 0) + 1;
  if (myBooth) c[myBooth] = (c[myBooth] || 0) + 1;
  return c;
}
export function hallCounts(counts, hallBy) {
  const c = Object.fromEntries(HALLS.map((h) => [h.id, 0]));
  for (const [n, k] of Object.entries(counts)) { const h = hallBy.get(Number(n)); if (h) c[h] += k; }
  return c;
}

// 이모션(글 채팅 없음): 정해진 5개만
export const EMOTES = { wave: '👋', laugh: '😆', good: '👍', dance: '💃', here: '📍' };
export const EMOTE_MS = 3500;
