// 📚 꼬마 그림책 작가 — 책의 모양과 규칙만(화면 없음). 시험: tests/book.test.js
//   책 = 표지(꾸밀 수 있는 무대) + 쪽 여러 장. 쪽마다 배경 · 글 · 놓은 것들(objs). 놓은 것마다 블록 줄(sc)이 여러 개
//   저장·내기는 짧은 모양(pack)으로 바꿔요. 예전 그림책(장면 3개, v 1)도 열려요
import { BLOCK, BY, WHENS, WHEN, makeBlock, compile } from './blocks.js';
import { BGS, validThing } from './things.js';
export { makeBlock, compile, BGS };

export const MAX_PAGES = 10, MIN_PAGES = 3, MAX_OBJS = 10, MAX_LINES = 4, MAX_BLOCKS = 16, MAX_SAY = 24, MAX_TEXT = 60, MAX_TITLE = 14, MAX_NICK = 8, MAX_NAME = 6, MAX_SEND = 5900;
export const COVERS = ['#D9503C', '#F2B632', '#5B9A4E', '#E8803E', '#E88CA0', '#8A5A3B'];

let seq = 0; export const newId = () => 1 + (seq = (seq + 1) % 100000);
export const freshPage = (bg = 'village') => ({ bg, text: '', objs: [] });
export function freshBook() { return { v: 2, title: '', nick: '', color: 0, cover: freshPage('field'), pages: [freshPage('village')] }; }
export const placeName = (i, n) => (i === 0 ? '처음' : i === n - 1 && n > 1 ? '끝' : '가운데');
export function addThing(page, k, x = 0, z = 0) { if (page.objs.length >= MAX_OBJS || !validThing(k)) return null; const o = { id: Math.max(0, ...page.objs.map((q) => q.id)) + 1, k, x, z, s: 2, f: 0, name: '', sc: [{ w: 'open', b: [] }] }; page.objs.push(o); return o; }

// ── 모양 검사(이상한 값은 버려요) ──
const clip = (s, n) => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').slice(0, n), int = (v, a, b, d = a) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d), quarter = (v, a, b) => Math.max(a, Math.min(b, Math.round((+v || 0) * 4) / 4));
function cleanBlock(x) { const d = BLOCK[x?.t]; if (!d) return null; const o = { t: d.id }; if (d.n) o.n = int(x.n, d.n.min, d.n.max, d.n.def); if (d.v) o.v = int(x.v, 0, d.v.length - 1); if (d.text) o.text = clip(x.text, MAX_SAY) || '안녕!'; return o; }
function cleanPage(p) {
  const ids = new Set();
  return { bg: BGS.some((g) => g.id === p?.bg) ? p.bg : 'village', text: clip(p?.text, MAX_TEXT), objs: (Array.isArray(p?.objs) ? p.objs : []).filter((o) => o && validThing(o.k)).slice(0, MAX_OBJS).map((o) => {
    let id = int(o.id, 1, 9999); while (ids.has(id)) id++; ids.add(id); const sc = (Array.isArray(o.sc) ? o.sc : []).filter((s) => s && WHEN[s.w]).slice(0, MAX_LINES).map((s) => ({ w: s.w, b: (Array.isArray(s.b) ? s.b : []).map(cleanBlock).filter(Boolean).slice(0, MAX_BLOCKS) }));
    return { id, k: o.k, x: quarter(o.x, -6.5, 6.5), z: quarter(o.z, -3.5, 2.5), s: int(o.s, 0, 4, 2), f: o.f ? 1 : 0, name: clip(o.name, MAX_NAME), sc: sc.length ? sc : [{ w: 'open', b: [] }] };
  }) };
}
export function cleanBook(b) {
  if (!b || typeof b !== 'object') return null; if (b.v === 1 || Array.isArray(b.scenes)) return fromOld(b); if (Array.isArray(b.p)) return unpack(b); if (!Array.isArray(b.pages) || !b.pages.length) return null;
  return { v: 2, title: clip(b.title, MAX_TITLE), nick: clip(b.nick, MAX_NICK), color: int(b.color, 0, COVERS.length - 1), cover: cleanPage(b.cover), pages: b.pages.slice(0, MAX_PAGES).map(cleanPage) };
}
// 예전 그림책(주인공 한 명 · 장면 3개) → 새 모양
function fromOld(b) {
  if (!Array.isArray(b.scenes) || b.scenes.length !== 3) return null; const h = b.hero || {}, look = 'k:' + [h.skin ? 1 : 0, [0, 1, 2][h.style] ?? 0, int(h.hair, 0, 3), 0, 0, 0, [0, 2, 3, 5][h.shirt] ?? 0, [0, 2, 3, 1][h.hat] ?? 0].join('');
  const map = { right: (x) => ({ t: 'right', n: 1 }), left: () => ({ t: 'left', n: 1 }), jump: () => ({ t: 'jump', n: 1 }), wave: () => ({ t: 'wave' }), snow: () => ({ t: 'sky', v: 0 }), say: (x) => ({ t: 'say', text: x.text }), ding: () => ({ t: 'sound', v: 0 }), repeat: (x) => ({ t: 'repeat', n: x.n }) };
  const page = (bg, blocks) => ({ bg, text: '', objs: [{ id: 1, k: look, x: -4, z: 0.5, s: 2, f: 0, sc: [{ w: 'open', b: (Array.isArray(blocks) ? blocks : []).filter((x) => map[x?.t]).map((x) => map[x.t](x)) }] }] });
  return cleanBook({ v: 2, title: b.title, nick: b.nick, color: [0, 1, 2, 4][b.cover] ?? 0, cover: { ...page(b.scenes[0]?.bg, []), objs: [{ id: 1, k: look, x: 0, z: 0.5, s: 3, sc: [] }] }, pages: b.scenes.map((s) => page(s?.bg, s?.blocks)) });
}

// ── 짧은 모양: 블록 하나 = 글자 하나 + 숫자. 말은 쪽마다 따로 모아 둬요 ──
function packPage(p) { const say = []; return [p.bg, p.text, p.objs.map((o) => [o.k, o.x * 4, o.z * 4, o.s, o.f, o.sc.filter((s) => s.b.length).map((s) => WHEN[s.w].c + s.b.map((b) => { const d = BLOCK[b.t]; return d.c + (d.n ? b.n : d.v ? b.v : d.text ? (say.push(b.text) - 1).toString(36) + '.' : ''); }).join('')), ...(o.name ? [o.name] : [])]), ...(say.length ? [say] : [])]; }
function unpackPage(a) {
  const [bg, text, L, say = []] = Array.isArray(a) ? a : []; const line = (s) => { const w = WHENS.find((q) => q.c === s[0]), b = []; if (!w) return null; for (const m of s.slice(1).matchAll(/T([0-9a-z]+)\.|([A-Za-z])(\d?)/g)) { const d = m[1] !== undefined ? BY.T : BY[m[2]]; if (!d) continue; b.push(d.text ? { t: d.id, text: say[parseInt(m[1], 36)] } : d.n ? { t: d.id, n: +m[3] } : d.v ? { t: d.id, v: +m[3] } : { t: d.id }); } return { w: w.id, b }; };
  return { bg, text, objs: (Array.isArray(L) ? L : []).map((o, i) => (Array.isArray(o) ? { id: i + 1, k: o[0], x: o[1] / 4, z: o[2] / 4, s: o[3], f: o[4], sc: (Array.isArray(o[5]) ? o[5] : []).map((s) => line(String(s))).filter(Boolean), name: o[6] } : null)) };
}
const unpack = (b) => cleanBook({ v: 2, title: b.t, nick: b.n, color: b.c, cover: unpackPage(b.o), pages: b.p.map(unpackPage) });
export const packBook = (b) => { const c = cleanBook(b); return JSON.stringify({ v: 2, t: c.title, n: c.nick, c: c.color, o: packPage(c.cover), p: c.pages.map(packPage) }); };
export const openBook = (text) => { try { return cleanBook(JSON.parse(text)); } catch { return null; } };
const enc = new TextEncoder(), dec = new TextDecoder();
export function encodeBook(b) { const bytes = enc.encode(packBook(b)); let s = ''; for (const x of bytes) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export function decodeBook(str) { try { const s = atob(String(str).replace(/-/g, '+').replace(/_/g, '/')); return openBook(dec.decode(Uint8Array.from(s, (c) => c.charCodeAt(0)))); } catch { return null; } }

// ── 미션: 6차시 × 3개. 책과 해 본 것(st)을 보고 저절로 체크돼요 ──
//   st = { ran: { 쪽: 1 }, all: 책 보기로 끝까지 봤나, sent, read: 읽은 친구 책 수, pals }
const objs = (b) => b.pages.flatMap((p) => p.objs), lines = (b) => objs(b).flatMap((o) => o.sc), blocks = (b) => lines(b).flatMap((s) => s.b), kinds = (b) => new Set(blocks(b).map((x) => x.t)), moving = (o) => o.sc.some((s) => s.b.length), isPal = (o) => o.k[0] !== 'p', anyRan = (st) => Object.keys(st.ran || {}).length > 0;
export const LESSONS = [
  { badge: 'cmd', title: '말랑 친구에게 명령해요', goals: [
    ['말랑 친구를 무대에 놓고 움직이기 블록 3개를 넣어 해 봐요', (b, st) => anyRan(st) && b.pages.some((p) => p.objs.some((o) => isPal(o) && o.sc.some((s) => s.b.filter((x) => BLOCK[x.t].g === 'move').length >= 3)))],
    ['오른쪽 · 왼쪽 · 멀리 · 가까이 네 방향을 모두 써요', (b) => ['right', 'left', 'far', 'near'].every((k) => kinds(b).has(k))],
    ['물건을 하나 놓고, 친구가 그 물건을 만나러 가요', (b, st) => !!st.met]] },
  { badge: 'hero', title: '내 주인공과 무대', goals: [
    ['주인공을 골라 이름을 지어 줘요', (b) => objs(b).some((o) => isPal(o) && o.name)],
    ['배경을 고르고 친구와 물건을 5개 넘게 놓아요', (b) => b.pages.some((p) => p.objs.length >= 5)],
    ['가까운 것은 크게, 먼 것은 작게 크기를 바꿔요', (b) => b.pages.some((p) => p.objs.some((o) => o.s > 2) && p.objs.some((o) => o.s < 2))]] },
  { badge: 'loop', title: '한 번 더! 반복', goals: [
    ['반복 블록을 써서 해 봐요', (b, st) => anyRan(st) && lines(b).some((s) => s.b.some((x, i) => x.t === 'repeat' && s.b[i + 1] && !'repeat forever'.includes(s.b[i + 1].t)))],
    ['「처음부터 계속」으로 멈추지 않는 것을 만들어요', (b) => lines(b).some((s) => compile(s.b).loop)],
    ['세 친구가 한꺼번에 움직여요', (b) => b.pages.some((p) => p.objs.filter((o) => o.sc.some((s) => s.w === 'open' && s.b.length)).length >= 3)]] },
  { badge: 'story', title: '처음·가운데·끝', goals: [
    ['쪽을 4장 넘게 만들고 쪽마다 움직이게 해요', (b) => b.pages.length >= 4 && b.pages.every((p) => p.objs.some(moving))],
    ['쪽마다 이야기 글을 한 줄씩 써요', (b) => b.pages.length >= 3 && b.pages.every((p) => p.text.trim())],
    ['「나를 누르면」이나 「누구를 만나면」을 써요', (b) => lines(b).some((s) => (s.w === 'tap' || s.w === 'meet') && s.b.length)]] },
  { badge: 'voice', title: '말하고, 소리 내고, 표지', goals: [
    ['신호를 보내서 두 친구가 말을 주고받아요', (b) => b.pages.some((p) => p.objs.some((o) => o.sc.some((s) => s.b.some((x) => x.t === 'send'))) && p.objs.some((o) => o.sc.some((s) => s.w.startsWith('got') && s.b.some((x) => x.t === 'say'))))],
    ['소리와 날씨와 표정을 모두 넣어요', (b) => ['sound', 'sky', 'mood'].every((k) => kinds(b).has(k))],
    ['표지에 제목과 별명을 쓰고 그림을 3개 놓아요', (b) => !!b.title.trim() && !!b.nick.trim() && b.cover.objs.length >= 3]] },
  { badge: 'author', title: '출판 기념회', goals: [
    ['책 보기로 처음부터 끝까지 읽고 고쳐요', (b, st) => !!st.all],
    ['선생님께 내서 출판해요', (b, st) => !!st.sent],
    ['친구 책을 읽고 칭찬 한마디를 골라요', (b, st) => (st.read || 0) > 0]] },
];
export const goalsDone = (b, st = {}) => LESSONS.map((l) => l.goals.map(([, f]) => !!f(b, st)));
export const BADGES = [{ id: 'cmd', name: '명령 배지' }, { id: 'hero', name: '주인공 배지' }, { id: 'loop', name: '반복 배지' }, { id: 'story', name: '이야기 배지' }, { id: 'voice', name: '목소리 배지' }, { id: 'author', name: '작가 배지' }];
/** 미션 3개를 모두 하면 그 차시의 배지 */
export const earned = (b, st) => goalsDone(b, st).map((g, i) => (g.every(Boolean) ? LESSONS[i].badge : '')).filter(Boolean);
// 낼 수 있는지: 빈 말이면 낼 수 있어요
export function readyToSend(b) {
  if (!b.title.trim()) return '표지에 제목을 써 주세요.'; if (!b.nick.trim()) return '표지에 작가 별명을 써 주세요.'; if (b.pages.length < MIN_PAGES) return `쪽을 ${MIN_PAGES}장 넘게 만들어 주세요. 처음, 가운데, 끝이 있어야 이야기가 돼요.`;
  const i = b.pages.findIndex((p) => !p.objs.length); if (i >= 0) return `${i + 1}쪽이 비어 있어요. 친구나 물건을 놓아 주세요.`; if (packBook(b).length > MAX_SEND) return '책이 너무 두꺼워요. 쓰지 않는 블록이나 물건을 조금 빼 주세요.'; return '';
}
