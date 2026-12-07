// ❄ 배움섬 겨울 시즌 — 눈 내리는 섬 (기획: 사무실 docs d-20261203-winter-season)
// 계산만 모아 둔 곳(그림 없음 → 시험하기 쉽게). 그리는 건 winter3d.js, 화면 흐름은 app.js.
// 12월~2월에 저절로 켜져요. 주소 ?season=winter 로 언제든 켜고, ?season=off 로 꺼요.

export function isWinter(date = new Date(), search = globalThis.location?.search || '') {
  const q = new URLSearchParams(search).get('season');
  if (q === 'winter') return true;
  if (q === 'off') return false;
  const m = date.getMonth() + 1;
  return m === 12 || m === 1 || m === 2;
}
export const WINTER = isWinter();

// 겨울 놀이 12가지(기획 순서 그대로). stage = 만드는 단계(1단계만 지금 열려요)
export const PLAYS = [
  { id: 'snowman', icon: '⛄', name: '눈사람 만들기', stage: 1, star: 3 },
  { id: 'snowball', icon: '❄️', name: '눈싸움', stage: 2, star: 2 },
  { id: 'sled', icon: '🛷', name: '썰매 레이스', stage: 2, star: 2 },
  { id: 'skate', icon: '⛸️', name: '스케이트장', stage: 1, star: 2 },
  { id: 'cocoa', icon: '☕', name: '코코아 가게', stage: 1, star: 1 },
  { id: 'marshmallow', icon: '🔥', name: '모닥불 마시멜로', stage: 2, star: 2 },
  { id: 'starpiece', icon: '🌟', name: '별 조각 찾기', stage: 1, star: 2 },
  { id: 'top', icon: '🌀', name: '팽이치기', stage: 2, star: 2 },
  { id: 'gift', icon: '🎁', name: '선물 집', stage: 3 },
  { id: 'dance', icon: '💃', name: '반 전체 댄스 파티', stage: 3 },
  { id: 'firework', icon: '🎆', name: '불꽃놀이', stage: 3 },
  { id: 'quiz', icon: '❓', name: '겨울 퀴즈', stage: 3 },
];
export const OPEN_STAGE = 2;
export const playOpen = (p) => p.stage <= OPEN_STAGE;

// 겨울에만 생기는 곳(섬 남쪽 빈 땅). world.js 의 PLACES 에 더해져요.
// walk: 걸어 들어갈 수 있는 곳(스케이트장 얼음판)
export const WINTER_PLACES = [
  { id: 'snowman', kind: 'snowman', name: '눈사람 마당', short: '눈사람', icon: '⛄', color: 0xEAF4FF, css: '#3E7CC0', deg: 20, r: 26, size: 1.6 },
  { id: 'cocoa', kind: 'cocoa', name: '코코아 가게', short: '코코아', icon: '☕', color: 0xB07A52, css: '#8A5A2E', deg: 150, r: 23, size: 1.8 },
  { id: 'rink', kind: 'rink', name: '스케이트장', short: '스케이트', icon: '⛸️', color: 0xCDEBFF, css: '#2E8FD0', deg: -150, r: 23, size: 3.8, walk: true },
  // 2단계: 썰매 언덕 · 눈싸움 마당 · 모닥불 · 팽이 마당(누르면 창 안에서 놀이가 열려요 — learning-island/winter-play.html)
  { id: 'sled', kind: 'sledhill', name: '썰매 언덕', short: '썰매', icon: '🛷', color: 0xF4F8FF, css: '#3A6FB0', deg: -61, r: 24, size: 2.2 },
  { id: 'snowball', kind: 'fort', name: '눈싸움 마당', short: '눈싸움', icon: '❄️', color: 0xEAF4FF, css: '#4F86C6', deg: 61, r: 24, size: 2.0 },
  { id: 'fire', kind: 'campfire', name: '모닥불', short: '모닥불', icon: '🔥', color: 0xF08A24, css: '#D2691E', deg: 165, r: 24, size: 1.5 },
  { id: 'topyard', kind: 'topyard', name: '팽이 마당', short: '팽이', icon: '🌀', color: 0xC9A27A, css: '#8A5A2E', deg: -165, r: 24, size: 1.5 },
];
export const RINK = (() => { const p = WINTER_PLACES.find((w) => w.id === 'rink'); const a = (p.deg * Math.PI) / 180; return { x: Math.sin(a) * p.r, z: -Math.cos(a) * p.r, r: p.size }; })();
export const onRink = (pos) => Math.hypot(pos.x - RINK.x, pos.z - RINK.z) < RINK.r - 0.3;

// ⛸ 스케이트: 미끄러지는 걸음(속도가 남아요). 얼음 밖으로는 튕겨요.
export const ICE = { accel: 14, friction: 0.55, max: 9 };
// allowExit: 가장자리에서 바깥쪽으로 가려고 하면 얼음판 밖으로 나가요
export function skateStep(pos, vel, input, dt, allowExit = false) {
  let vx = vel.x, vz = vel.z;
  if (input && (input.x || input.z)) { const l = Math.hypot(input.x, input.z); vx += (input.x / l) * ICE.accel * dt; vz += (input.z / l) * ICE.accel * dt; }
  const k = Math.pow(ICE.friction, dt); vx *= k; vz *= k;
  const sp = Math.hypot(vx, vz); if (sp > ICE.max) { vx *= ICE.max / sp; vz *= ICE.max / sp; }
  let x = pos.x + vx * dt, z = pos.z + vz * dt;
  const dx = x - RINK.x, dz = z - RINK.z, d = Math.hypot(dx, dz), lim = RINK.r - 0.35;
  if (d > lim) {   // 가장자리에서 통! 튕겨요
    const nx = dx / d, nz = dz / d, dot = vx * nx + vz * nz;
    if (allowExit && input && (input.x * nx + input.z * nz) / Math.hypot(input.x, input.z) > 0.5) {
      const ox = RINK.x + nx * (RINK.r + 0.4), oz = RINK.z + nz * (RINK.r + 0.4);
      return { x: ox, z: oz, vx: 0, vz: 0, moved: Math.hypot(ox - pos.x, oz - pos.z), left: true };
    }
    if (dot > 0) { vx -= 1.6 * dot * nx; vz -= 1.6 * dot * nz; }
    x = RINK.x + nx * lim; z = RINK.z + nz * lim;
    return { x, z, vx, vz, moved: Math.hypot(x - pos.x, z - pos.z), edge: !!(input && (input.x * nx + input.z * nz) > 0) };
  }
  return { x, z, vx, vz, moved: Math.hypot(x - pos.x, z - pos.z) };
}
export const SKATE_GOAL = 40;   // 이만큼(미터) 미끄러지면 오늘 스케이트 완료

// 🌟 별 조각 12개: 섬 여기저기(길·건물·얼음판 피해서). 날마다 다시 숨어요.
export const STAR_SPOTS = [
  [-10.3, 12.3], [-24, 11.2], [-15.5, 0.8], [-25.4, -9.2], [-12.3, -10.3], [-9.2, -25.4],
  [8, -13.9], [19.9, -16.7], [27, 1.4], [14.5, 6.8], [17, 20.3], [-4.7, 26.6],
].map(([x, z], i) => ({ i, x, z }));
export const STAR_R = 1.3;   // 이만큼 가까이 가면 주워요
export function starNear(pos, found) {
  return STAR_SPOTS.find((s) => !found.includes(s.i) && Math.hypot(s.x - pos.x, s.z - pos.z) < STAR_R) || null;
}

// 🌙 낮 → 밤: 10분에 한 바퀴(모두 같은 시계라 같은 반은 같은 하늘). ?time=night|day 로 고정
export const CYCLE_MS = 10 * 60 * 1000;
export function nightAmount(now = Date.now(), search = globalThis.location?.search || '') {
  const q = new URLSearchParams(search).get('time');
  if (q === 'night') return 1;
  if (q === 'day') return 0;
  const f = (now % CYCLE_MS) / CYCLE_MS;   // 0~0.5 낮, 0.5~0.6 저녁, 0.6~0.9 밤, 0.9~1 새벽
  if (f < 0.5) return 0;
  if (f < 0.6) return smooth((f - 0.5) / 0.1);
  if (f < 0.9) return 1;
  return 1 - smooth((f - 0.9) / 0.1);
}
const smooth = (t) => t * t * (3 - 2 * t);

// 🧣 겨울 꾸미기: 목도리·털모자·귀마개·장갑 + 색 8가지. 별을 모으면 열려요(쓰지 않고 모은 만큼 — 결제·뽑기 없음)
export const WEAR = [
  { k: 'scarf', ko: '목도리', icon: '🧣', need: 0 },
  { k: 'beanie', ko: '털모자', icon: '🧶', need: 5 },
  { k: 'muffs', ko: '귀마개', icon: '🎧', need: 15 },
  { k: 'gloves', ko: '장갑', icon: '🧤', need: 30 },
];
export const WEAR_COLORS = [
  { ko: '빨강', hex: 0xE5534B }, { ko: '주황', hex: 0xF08A24 }, { ko: '노랑', hex: 0xF5C531 }, { ko: '초록', hex: 0x4FB477 },
  { ko: '하늘', hex: 0x4FA8E8 }, { ko: '남색', hex: 0x34407A }, { ko: '분홍', hex: 0xF27BA6 }, { ko: '흰색', hex: 0xF4F4F8 },
];
export const wearOpen = (w, stars) => stars >= w.need;
export const EMPTY_WEAR = { scarf: false, beanie: false, muffs: false, gloves: false, color: 0, mug: false };
export function cleanWear(v, stars = Infinity) {
  const o = { ...EMPTY_WEAR };
  if (!v || typeof v !== 'object') return o;
  for (const w of WEAR) o[w.k] = !!v[w.k] && wearOpen(w, stars);
  const c = Math.floor(Number(v.color)); o.color = c >= 0 && c < WEAR_COLORS.length ? c : 0;
  o.mug = !!v.mug;
  return o;
}
export const hasWear = (w) => !!w && (w.scarf || w.beanie || w.muffs || w.gloves || w.mug);
// 친구에게: 'w' + 두 글자(영문 소문자만 — 저장소가 그대로 받아요)
const A = 'abcdefghijklmnop';
export function encodeWear(w) {
  if (!hasWear(w)) return '';
  const bits = (w.scarf ? 1 : 0) | (w.beanie ? 2 : 0) | (w.muffs ? 4 : 0) | (w.gloves ? 8 : 0);
  return 'w' + A[bits] + A[(w.color & 7) | (w.mug ? 8 : 0)];
}
export function decodeWear(s) {
  const m = /w([a-p])([a-p])$/.exec(String(s || ''));
  if (!m) return null;
  const b = A.indexOf(m[1]), c = A.indexOf(m[2]);
  return { scarf: !!(b & 1), beanie: !!(b & 2), muffs: !!(b & 4), gloves: !!(b & 8), color: c & 7, mug: !!(c & 8) };
}
// 친구 캐릭터 글자에서 겨울 꾸미기 부분 떼기('labcawbc' → 'labca')
export const baseLook = (s) => String(s || '').replace(/w[a-p]{2}$/, '');

// ---------- 기록(반별·아이별, 이 기기) — 배움섬 별과 같은 키 규칙 island.<반코드>.… ----------
const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };
function readJSON(k, d) { try { const v = JSON.parse(ls()?.getItem(k) || 'null'); return v ?? d; } catch { return d; } }
function writeJSON(k, v) { try { ls()?.setItem(k, JSON.stringify(v)); } catch { /* 괜찮아요 */ } }
const safe = (s) => String(s || '').replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 40);
export const wkey = (cls, ...parts) => ['island', safe(cls) || 'local', 'winter', ...parts].join('.');
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// 오늘 한 놀이(할 일 막대 n/12)
export function donePlays(who, date = today()) { return readJSON(wkey(who.cls, 'done', who.id, date), []).filter((id) => PLAYS.some((p) => p.id === id)); }
// 처음 끝낸 놀이면 true(그때만 별을 줘요)
export function markDone(who, id, date = today()) {
  const k = wkey(who.cls, 'done', who.id, date), list = readJSON(k, []);
  if (list.includes(id)) return false;
  list.push(id); writeJSON(k, list); return true;
}
export function foundStars(who, date = today()) { return readJSON(wkey(who.cls, 'starpiece', who.id, date), []); }
export function findStar(who, i, date = today()) {
  const k = wkey(who.cls, 'starpiece', who.id, date), list = readJSON(k, []);
  if (list.includes(i)) return list;
  list.push(i); writeJSON(k, list); return list;
}
export function loadWear(who) { return cleanWear(readJSON(wkey(who.cls, 'wear', who.id), null)); }
export function saveWear(who, w) { writeJSON(wkey(who.cls, 'wear', who.id), cleanWear(w)); }

// ⛄ 반 눈사람 전시(우리 반만): 한 사람은 마지막 눈사람 하나
export const SNOWMAN_MAX = 30;
export function cleanSnowman(s) {
  if (!s || typeof s !== 'object') return null;
  const n = (v, lo, hi, d) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
  const i = (v, max) => { const x = Math.floor(Number(v)); return x >= 0 && x < max ? x : 0; };
  const b = Array.isArray(s.b) ? s.b : [];
  return {
    id: safe(s.id) || '나', name: String(s.name || '').replace(/[^A-Za-z0-9가-힣 ]/g, '').trim().slice(0, 8),
    b: [n(b[0], 0.6, 1.4, 1), n(b[1], 0.6, 1.4, 1), n(b[2], 0.6, 1.4, 1)],
    eye: i(s.eye, 3), nose: i(s.nose, 2), mouth: i(s.mouth, 3), hat: i(s.hat, 3), scarf: i(s.scarf, WEAR_COLORS.length), arms: !!s.arms,
  };
}
export function classSnowmen(cls) { return readJSON(wkey(cls, 'snowmen'), []).map(cleanSnowman).filter(Boolean); }
export function saveSnowman(who, s) {
  const one = cleanSnowman({ ...s, id: who.id });
  const list = classSnowmen(who.cls).filter((x) => x.id !== one.id);
  list.push(one); writeJSON(wkey(who.cls, 'snowmen'), list.slice(-SNOWMAN_MAX));
  return list;
}

// ⛄ 눈덩이 굴리기: 꾹 누르는 동안 커져요. 놓았을 때 테두리와 얼마나 맞는지
export const ROLL_TARGET = [1, 0.75, 0.56];   // 큰 공 · 중간 공 ·작은 공(큰 공 대비)
export function rollFit(size, target) {
  const k = size / target;
  if (k < 0.7) return 'small';      // 조금 더 굴려요(다시 꾹)
  if (k > 1.35) return 'big';       // 너무 커서 조금 깎아요
  if (k >= 0.88 && k <= 1.12) return 'perfect';
  return 'ok';
}
export const fitSize = (size, target) => Math.min(1.3, Math.max(0.7, size / target));
// 쌓는 순서: 큰 공 → 중간 공 → 작은 공
export const stackOk = (stacked, pick) => pick === stacked.length;

// ---------- 2단계 놀이 계산(그림은 learning-island/js/winter-play.js) ----------
// 🛷 썰매 레이스: 5줄 길을 맨 위→결승. 별은 줍고(★ 세기), 나무에 부딪히면 잠깐 느려져요.
export const SLED = { lanes: 5, length: 60, speed: 6, slow: 0.45, slowTime: 1.0 };
// 같은 날이면 같은 길(모두 같은 코스로 겨뤄요)
export function sledCourse(seed = 1) {
  let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const items = [];
  for (let y = 6; y < SLED.length - 3; y += 2.2) {
    const lane = Math.floor(r() * SLED.lanes);
    items.push({ y: +y.toFixed(1), lane, kind: r() < 0.55 ? 'star' : 'tree' });
  }
  return items;
}
export const daySeed = (d = today()) => [...d].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
// 썰매(lane, 지난 y → 지금 y)가 지나간 물건들
export const sledPass = (items, lane, y0, y1) => items.filter((it) => it.lane === lane && it.y > y0 && it.y <= y1);
export const sledLane = (lane, d) => Math.max(0, Math.min(SLED.lanes - 1, lane + d));

// ❄ 눈싸움(컴퓨터 친구와): 눈 벽 뒤로 친구가 고개를 내밀면 눌러서 맞혀요. 빨간 ❗가 뜨면 🛡 숨기!
export const SNOWBALL = { time: 40, goal: 8, holes: 4 };
export function snowballEnd(hits, ouch, timeLeft) {
  if (hits >= SNOWBALL.goal) return 'win';
  if (timeLeft <= 0) return 'time';
  return null;
}

// 🔥 모닥불 마시멜로: 꾹 누르고 있는 동안 익어요(0 하양 → 1 까맣게). 노릇할 때(초록) 손을 떼면 꺼내요.
export const MALLOW = { golden: [0.5, 0.82], speed: 0.2, tries: 3, need: 2 };
export function mallowCook(level, dt, near) { return Math.min(1, level + (near ? MALLOW.speed : 0) * dt); }
export function mallowGrade(level) {
  if (level < 0.25) return 'raw';
  if (level < MALLOW.golden[0]) return 'light';
  if (level <= MALLOW.golden[1]) return 'golden';
  return 'burnt';
}

// 🌀 팽이치기: 팽이 힘은 조금씩 줄어요. 도는 표시가 초록 칸에 왔을 때 치면 힘이 많이, 아니면 조금.
export const TOP = { decay: 9, good: 26, ok: 8, goal: 20, zone: [0.75, 0.95] };
export const topZone = (phase) => { const f = ((phase % 1) + 1) % 1; return f >= TOP.zone[0] && f <= TOP.zone[1]; };
export function topWhip(power, phase) { const good = topZone(phase); return { power: Math.min(100, power + (good ? TOP.good : TOP.ok)), good }; }
export const topDecay = (power, dt) => Math.max(0, power - TOP.decay * dt);
