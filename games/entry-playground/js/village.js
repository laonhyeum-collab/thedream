// 🎄 크리스마스 엔트리 마을: 큰 트리 둘레에 작품 부스 — 그림 없이 계산만(시험하기 쉽게)
// 단위는 미터. 가운데(0,0) 트리, 부스는 트리를 바라봐요. 남쪽(+z)에서 시작해요.
export const TREE_R = 3.4;          // 트리 받침(못 들어가요)
export const BOOTH_R = 1.9;         // 부스 크기(못 들어가요)
export const DOOR_R = 2.4;          // 이만큼 가까우면 「부스 앞」
export const SPEED = 6.5;
const RINGS = [{ r: 13, cap: 16 }, { r: 20, cap: 24 }];

// 부스 자리: 안쪽 고리부터 채워요. 남쪽 가운데(시작 자리 앞)는 비워 둬요
export function boothSpots(n) {
  const out = [];
  let left = n;
  RINGS.forEach((ring, ri) => {
    const k = Math.min(left, ring.cap); left -= k;
    if (!k) return;
    const span = Math.PI * 2 - 0.9, off = ri ? Math.PI * 2 / Math.max(k, 1) / 2 : 0;
    for (let i = 0; i < k; i++) {
      const a = Math.PI + 0.45 + (k === 1 ? span / 2 : (span * i) / (k - 1)) + off;   // 남쪽 틈에서 시작해 한 바퀴
      const x = Math.sin(a) * ring.r, z = -Math.cos(a) * ring.r, dr = ring.r - 2.6;
      out.push({ x, z, rot: Math.atan2(-x, -z), ring: ri, door: { x: Math.sin(a) * dr, z: -Math.cos(a) * dr } });
    }
  });
  return out;
}
export const villageR = (n) => (n > RINGS[0].cap ? RINGS[1].r + 3.5 : RINGS[0].r + 5);
export const V_SPAWN = { x: 0, z: 8.5 };

export function makeStepper(spots, n) {
  const R = villageR(n);
  const blocked = (x, z) => {
    const r = Math.hypot(x, z);
    return r > R || r < TREE_R || spots.some((s) => Math.hypot(x - s.x, z - s.z) < BOOTH_R);
  };
  const slide = (pos, mx, mz) => {
    for (const [dx, dz] of [[mx, mz], [mx, 0], [0, mz]]) if (!blocked(pos.x + dx, pos.z + dz)) return { x: pos.x + dx, z: pos.z + dz, moved: true };
    return { ...pos, moved: false, stuck: true };
  };
  return {
    blocked,
    step(pos, { target = null, dir = null }, dt) {
      if (dir && (dir.x || dir.z)) { const l = Math.hypot(dir.x, dir.z); return slide(pos, (dir.x / l) * SPEED * dt, (dir.z / l) * SPEED * dt); }
      if (target) {
        const tx = target.x - pos.x, tz = target.z - pos.z, d = Math.hypot(tx, tz);
        if (d < 0.15) return { x: target.x, z: target.z, arrived: true, moved: false };
        const m = Math.min(d, SPEED * dt), a0 = Math.atan2(tx, tz);
        for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.57, -1.57]) {
          const a = a0 + da, mx = Math.sin(a) * m, mz = Math.cos(a) * m;
          if (!blocked(pos.x + mx, pos.z + mz)) return { x: pos.x + mx, z: pos.z + mz, moved: true };
        }
        return { ...pos, moved: false, stuck: true };
      }
      return { ...pos, moved: false };
    },
    near(pos) {
      let best = -1, bd = DOOR_R;
      spots.forEach((s, i) => { const d = Math.hypot(s.door.x - pos.x, s.door.z - pos.z); if (d < bd) { bd = d; best = i; } });
      return best;
    },
  };
}

// 함께 보기: 저장소는 숫자 좌표만 받아요 → 마을 안은 x 에 10000 을 더해 섬과 나눠요
export const V_OFF = 10000;
export const toVNet = (p) => ({ x: Math.round(p.x * 10) + 800 + V_OFF, y: Math.round(p.z * 10) + 500 });
export const isVNet = (o) => Number(o.x) >= V_OFF / 2;
export const fromVNet = (o) => ({ x: (Number(o.x) - 800 - V_OFF) / 10, z: (Number(o.y) - 500) / 10 });

// 고르는 말(글자 입력 없음): 저장소의 색 값 뒤에 붙여 보내요 → 「색 + q + 말 글자 + 차례 글자」(소문자만, 12자 안)
export const PHRASES = [
  '안녕! 👋', '이 게임 재미있어! 😆', '같이 하자!', '몇 점 나왔어?', '나 이겼다! 🏆', '너무 어려워 😵',
  '이거 해 봐!', '대단하다! 👏', '메리 크리스마스! 🎄', '고마워! 💖', '여기로 와!', '한 번 더 할래!',
  // 12~: 광장 말
  '같이 놀자!', '어디 가?', '나 따라와!', '꾸미기 예쁘다! ✨', '오늘 문제 풀었어?', '잘 가! 👋',
];
export const VILLAGE_PHR = PHRASES.slice(0, 12).map((_, i) => i);
// 광장에서 고를 수 있는 말(번호)
export const PLAZA_PHR = [0, 12, 13, 14, 10, 15, 16, 7, 9, 8, 17];
const L = 'abcdefghijklmnopqrstuvwxyz';
export function encodeChat(color, chat) {
  if (!chat || !(chat.i >= 0 && chat.i < PHRASES.length)) return color;
  return `${color}q${L[chat.i]}${L[chat.s % 26]}`;
}
export function decodeChat(c, colors) {
  const s = String(c || '');
  const m = /^([a-z]+?)q([a-z])([a-z])$/.exec(s);
  if (m && colors[m[1]]) { const i = L.indexOf(m[2]); if (i < PHRASES.length) return { color: m[1], chat: { i, s: L.indexOf(m[3]) } }; }
  return { color: s, chat: null };
}
