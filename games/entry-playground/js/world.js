// 엔트리 게임 월드 지도: 둥근 섬 가운데 메인 광장, 둘레에 게임관 — 그림 없이 계산만(시험하기 쉽게)
// 단위는 미터. 가운데(0,0), 북쪽이 -z(화면 안쪽), 월드 입구는 남쪽(+z).
export const ISLAND_R = 31;        // 걸을 수 있는 섬 반지름
export const PLAZA_R = 13;         // 메인 광장
export const SPEED = 7;            // 초당 미터
export const DOOR_R = 2.6;         // 이만큼 가까우면 「문 앞」
export const CORE_R = 2.6;         // 가운데 홀로그램 받침
export const ENTRY_PATH = { halfW: 3.2, z1: 38 };   // 남쪽 입구 다리
import { WINTER, WINTER_PLACES } from './winter.js';

// 배움 게이트 네 곳(배움섬): id 는 저장소 값 그대로, 이름·색만 게이트로. 연결할 앱은 js/apps.js
export const HALLS = [
  { id: 'adventure', name: '지식 레이스', short: '레이스', icon: '🏁', color: 0xFFB0A6, css: '#FF7A6B', deg: -82 },
  { id: 'quiz', name: '보물 탐험', short: '탐험', icon: '🗺', color: 0xB5E3AC, css: '#4FA34A', deg: -40 },
  { id: 'coding', name: '미션 배틀', short: '배틀', icon: '⚔', color: 0xD0BEF8, css: '#9B7BEA', deg: 40 },
  { id: 'create', name: '탈출 게임', short: '탈출', icon: '🔐', color: 0xA9B3E0, css: '#34407A', deg: 82 },
];
// 게임관이 아닌 곳
export const PLACES = [
  ...HALLS.map((h) => ({ ...h, kind: 'hall', r: 21 })),
  { id: 'gallery', kind: 'gallery', name: '작품 전시관', short: '전시관', icon: '🖼️', color: 0xF4F1FF, css: '#6C5BD6', deg: 0, r: 23 },
  // 🕹️ 우리 반 오락실: 아이들이 게임을 만들어 걸고 노는 곳(games/island-maker)
  { id: 'arcade', kind: 'arcade', name: '우리 반 오락실', short: '오락실', icon: '🕹️', color: 0xFFC94A, css: '#D8401F', deg: -21, r: 26, size: 3.2 },
  // 🎮 엔트리 놀이관: 우리 반 엔트리 작품(올린 작품 모두)을 하는 곳
  { id: 'entry', kind: 'entry', name: '엔트리 놀이관', short: '엔트리', icon: '🎮', color: 0x8FD3F4, css: '#1E88C8', deg: -105, r: 22 },
  { id: 'popular', kind: 'popular', name: '인기 작품관', short: '인기', icon: '🏆', color: 0xFFD978, css: '#D99A12', deg: 128, r: 21 },
  { id: 'admin', kind: 'admin', name: '선생님 공간', short: '선생님', icon: '⚙️', color: 0xCDEFE3, css: '#2E9C7A', deg: -128, r: 22 },
  // 축제 무대(이벤트): 랜덤뽑기 경주장
  { id: 'stage', kind: 'stage', name: '축제 무대', short: '축제', icon: '🎪', color: 0x6C4BD8, css: '#D8443A', deg: 105, r: 22 },
  // 광장 안 세 곳(배움섬): 문은 광장 가운데 쪽
  { id: 'podium', kind: 'spot', name: '오늘의 시상대', short: '시상대', icon: '🏆', color: 0xF2D45C, css: '#D99A12', deg: 0, r: 9.6, size: 1.6 },
  // 겨울에는 ‘눈송이 쿠키’ 가게(기획: 겨울 시즌 보상)
  { id: 'cookie', kind: 'spot', name: WINTER ? '눈송이 쿠키 가게' : '포춘쿠키 가게', short: '쿠키', icon: WINTER ? '❄️' : '🥠', color: 0xFF9F7A, css: '#E07B39', deg: -60, r: 9.6, size: 1.6 },
  // 🎪 배움광장: 선생님이 열면 반 전체가 같이 하는 놀이(퀴즈쇼·함께 지식 레이스)
  { id: 'together', kind: 'spot', name: '배움광장', short: '배움광장', icon: '🎪', color: 0xF2A93B, css: '#2F7A3F', deg: 120, r: 9.6, size: 1.6 },
  { id: 'board', kind: 'spot', name: '오늘의 수업', short: '수업', icon: '📋', color: 0xB98A5E, css: '#8A5A2E', deg: 60, r: 9.6, size: 1.6 },
  // ❄ 겨울 시즌(12월~2월): 눈사람 마당 · 코코아 가게 · 스케이트장
  ...(WINTER ? WINTER_PLACES : []),
].map((p) => {
  const a = (p.deg * Math.PI) / 180;
  const x = Math.sin(a) * p.r, z = -Math.cos(a) * p.r;
  const size = p.size || (p.kind === 'gallery' ? 5.4 : 3.4);
  const dr = p.r - (p.kind === 'gallery' ? 6.2 : p.kind === 'spot' || WINTER_PLACES.some((w) => w.id === p.id) ? size + 1.2 : 4.3);   // 문은 광장 쪽
  return { ...p, x, z, rot: Math.atan2(-x, -z), size, door: { x: Math.sin(a) * dr, z: -Math.cos(a) * dr } };
});
export const placeById = (id) => PLACES.find((p) => p.id === id) || null;
export const hallById = (id) => HALLS.find((h) => h.id === id) || null;

export const SPAWN = { x: 0, z: 19 };          // 월드 입구를 지나 광장 앞
export const GATE = { x: 0, z: 31 };            // 입구 아치

export function blocked(x, z) {
  const r = Math.hypot(x, z);
  const onBridge = Math.abs(x) < ENTRY_PATH.halfW && z > 0 && z < ENTRY_PATH.z1;
  if (r > ISLAND_R - 0.8 && !onBridge) return true;
  if (onBridge && z > ENTRY_PATH.z1 - 1) return true;
  if (r < CORE_R) return true;
  return PLACES.some((p) => !p.walk && Math.hypot(x - p.x, z - p.z) < p.size);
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
// 건물별 「N명 노는 중」: 엔트리 작품은 모두 엔트리 놀이관, 앱은 게임관(appId)
export function placeCounts(others, me = null) {
  const c = {};
  for (const o of [...others, ...(me ? [me] : [])]) {
    const k = o.booth ? 'entry' : o.place || '';
    if (k) c[k] = (c[k] || 0) + 1;
  }
  return c;
}

// 이모션(글 채팅 없음): 정해진 5개만
export const EMOTES = { wave: '👋', laugh: '😆', good: '👍', dance: '💃', here: '📍' };
export const EMOTE_MS = 3500;
