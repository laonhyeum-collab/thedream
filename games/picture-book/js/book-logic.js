// 꼬마 그림책 작가 — 규칙만(화면 없음). 테스트: tests/book.test.js
// 그림책 = 주인공 1명 + 장면 3개(처음·가운데·끝) + 표지. 장면마다 배경 하나와 그림 블록 줄 하나.

export const SCENE_NAMES = ['처음', '가운데', '끝'];
export const BGS = [
  { id: 'village', name: '눈 마을' },
  { id: 'forest', name: '눈 숲' },
  { id: 'home', name: '우리 집' },
  { id: 'park', name: '놀이터' },
];
// 그림 블록(글자 없이 그림으로 알아봐요). 🔁는 바로 뒤 블록을 여러 번 해요
export const BLOCKS = [
  { id: 'right', icon: '➡️', name: '오른쪽으로' },
  { id: 'left', icon: '⬅️', name: '왼쪽으로' },
  { id: 'jump', icon: '🦘', name: '폴짝' },
  { id: 'wave', icon: '👋', name: '손 흔들기' },
  { id: 'snow', icon: '❄️', name: '눈 내리기' },
  { id: 'say', icon: '💬', name: '말하기' },
  { id: 'ding', icon: '🔔', name: '소리' },
  { id: 'repeat', icon: '🔁', name: '반복' },
];
export const BLOCK = Object.fromEntries(BLOCKS.map((b) => [b.id, b]));
export const MAX_BLOCKS = 12, MAX_SAY = 20, MAX_TITLE = 14, MAX_NICK = 8;
export const X_MIN = 0, X_MAX = 6, X_START = 1;   // 주인공이 설 수 있는 칸 0~6

export const LOOK = {
  skin: ['#FFE0C9', '#F1C29A', '#C98E62'],
  hair: ['#3B2A22', '#6B4430', '#C47A3A'],
  style: ['짧은 머리', '양갈래', '단발'],
  shirt: ['#E8604F', '#F2B33D', '#6BAF5B', '#F08DA6'],
  hat: ['없음', '털모자', '리본', '왕관'],
};
export const COVERS = ['#FFD3C4', '#FFE7A3', '#CDEBB8', '#FFD1DC'];

export function freshBook() {
  return {
    v: 1, title: '', nick: '', cover: 0,
    hero: { skin: 0, hair: 0, style: 0, shirt: 0, hat: 0 },
    scenes: SCENE_NAMES.map((_, i) => ({ bg: ['village', 'forest', 'home'][i], blocks: [] })),
  };
}

// 블록 하나 만들기: 💬는 말, 🔁는 횟수(2~4)
export function makeBlock(id) {
  if (!BLOCK[id]) return null;
  if (id === 'say') return { t: 'say', text: '안녕!' };
  if (id === 'repeat') return { t: 'repeat', n: 2 };
  return { t: id };
}
export const nextCount = (n) => (n >= 4 ? 2 : n + 1);

// 블록 줄 → 실제로 할 일 목록(🔁 풀기). 🔁 뒤에 아무것도 없거나 🔁가 또 오면 그 🔁는 그냥 넘어가요
export function compile(blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t === 'repeat') {
      const nx = blocks[i + 1];
      if (!nx || nx.t === 'repeat') continue;
      for (let k = 0; k < b.n; k++) out.push({ ...nx });
      i++;
    } else out.push({ ...b });
  }
  return out;
}
// 할 일 목록을 따라가면 끝에 어떻게 되는지(벽에 닿으면 멈춰요)
export function simulate(steps, x0 = X_START) {
  let x = x0, snow = false, say = '', bumps = 0;
  const xs = [x];
  for (const s of steps) {
    if (s.t === 'right') { if (x < X_MAX) x++; else bumps++; }
    if (s.t === 'left') { if (x > X_MIN) x--; else bumps++; }
    if (s.t === 'snow') snow = true;
    if (s.t === 'say') say = s.text;
    xs.push(x);
  }
  return { x, snow, say, bumps, xs };
}

// 작가 배지 6개(차시마다 하나). ran: 그 장면에서 ▶를 눌러 본 적 있는지
export const BADGES = [
  { id: 'cmd', icon: '🤖', name: '명령 배지', how: '화살표 블록 3개로 주인공을 움직여요' },
  { id: 'hero', icon: '🧑', name: '주인공 배지', how: '주인공을 꾸미고 「완성」을 눌러요' },
  { id: 'loop', icon: '🔁', name: '반복 배지', how: '🔁 반복 블록을 넣고 ▶ 해 봐요' },
  { id: 'story', icon: '📖', name: '이야기 배지', how: '장면 3개 모두 블록을 넣고 ▶ 해 봐요' },
  { id: 'voice', icon: '💬', name: '목소리 배지', how: '💬 말하기와 🔔 소리를 넣고, 표지 제목을 써요' },
  { id: 'author', icon: '🏅', name: '작가 배지', how: '선생님께 그림책을 내요(출판하기)' },
];
export function earned(book, st = {}) {
  const all = book.scenes.flatMap((s) => s.blocks), ran = st.ran || [];
  const got = new Set();
  if (book.scenes.some((s, i) => ran[i] && s.blocks.filter((b) => b.t === 'right' || b.t === 'left').length >= 3)) got.add('cmd');
  if (st.heroDone) got.add('hero');
  if (book.scenes.some((s, i) => ran[i] && s.blocks.some((x, j) => x.t === 'repeat' && s.blocks[j + 1] && s.blocks[j + 1].t !== 'repeat'))) got.add('loop');
  if (book.scenes.every((s, i) => ran[i] && s.blocks.length > 0)) got.add('story');
  if (all.some((b) => b.t === 'say') && all.some((b) => b.t === 'ding') && book.title.trim()) got.add('voice');
  if (st.sent) got.add('author');
  return BADGES.filter((b) => got.has(b.id)).map((b) => b.id);
}

// ── 낼 때·열 때: 모양 검사(이상한 값은 버려요) ──
const clip = (s, n) => String(s ?? '').replace(/[<>]/g, '').slice(0, n);
const pickInt = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
export function cleanBook(b) {
  if (!b || typeof b !== 'object' || !Array.isArray(b.scenes) || b.scenes.length !== 3) return null;
  const h = b.hero || {};
  return {
    v: 1, title: clip(b.title, MAX_TITLE), nick: clip(b.nick, MAX_NICK), cover: pickInt(b.cover, COVERS.length),
    hero: { skin: pickInt(h.skin, 3), hair: pickInt(h.hair, 3), style: pickInt(h.style, 3), shirt: pickInt(h.shirt, 4), hat: pickInt(h.hat, 4) },
    scenes: b.scenes.map((s) => ({
      bg: BGS.some((g) => g.id === s?.bg) ? s.bg : 'village',
      blocks: (Array.isArray(s?.blocks) ? s.blocks : []).filter((x) => x && BLOCK[x.t]).slice(0, MAX_BLOCKS).map((x) =>
        x.t === 'say' ? { t: 'say', text: clip(x.text, MAX_SAY) || '안녕!' } : x.t === 'repeat' ? { t: 'repeat', n: Math.min(4, Math.max(2, x.n | 0)) } : { t: x.t }),
    })),
  };
}
export const packBook = (b) => JSON.stringify(cleanBook(b));
const enc = new TextEncoder(), dec = new TextDecoder();
export function encodeBook(b) {
  const bytes = enc.encode(packBook(b)); let s = '';
  for (const x of bytes) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeBook(str) {
  try {
    const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/'));
    return cleanBook(JSON.parse(dec.decode(Uint8Array.from(s, (c) => c.charCodeAt(0)))));
  } catch { return null; }
}
// 낼 수 있는지: 제목·별명·장면마다 블록 하나 이상
export function readyToSend(b) {
  if (!b.title.trim()) return '표지에 제목을 써 주세요.';
  if (!b.nick.trim()) return '표지에 작가 별명을 써 주세요.';
  const i = b.scenes.findIndex((s) => !s.blocks.length);
  if (i >= 0) return `「${SCENE_NAMES[i]}」 장면에 블록을 넣어 주세요.`;
  return '';
}
