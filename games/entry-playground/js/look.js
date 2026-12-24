// 내 캐릭터 꾸미기: 옷 색·윗옷·아래옷·머리 색·머리 모양·피부·모자
// 친구에게는 글자 몇 개(예: 'lbcab')로 보내요 — 저장소는 영문 소문자만 받아요(Code.gs 고칠 필요 없음)
import { COLORS } from './animals.js';

export const LOOK_OPTS = {
  color: Object.keys(COLORS),   // 옷 색(친구 목록 점 색과 같아요)
  hair: [
    { ko: '흑갈색', hex: 0x33261F }, { ko: '검정', hex: 0x1F1B1D }, { ko: '밤색', hex: 0x4A3026 },
    { ko: '갈색', hex: 0x6A4632 }, { ko: '연갈색', hex: 0x805A40 }, { ko: '붉은 갈색', hex: 0x5E332A },
  ],
  style: [{ ko: '짧은 머리' }, { ko: '양쪽 묶음' }, { ko: '긴 머리' }, { ko: '뾰족 머리' }, { ko: '단발' }, { ko: '곱슬머리' }, { ko: '높이 묶은 머리' }],
  skin: [{ ko: '밝게', hex: 0xFFE3CF }, { ko: '보통', hex: 0xF5CDA8 }, { ko: '진하게', hex: 0xCF9A70 }],
  hat: [{ ko: '탐험 모자' }, { ko: '야구 모자' }, { ko: '헤드폰' }, { ko: '리본' }, { ko: '왕관' }, { ko: '없음' }],
  top: [{ ko: '점퍼' }, { ko: '후드티' }, { ko: '줄무늬 티' }, { ko: '멜빵옷' }],
  bottom: [{ ko: '반바지' }, { ko: '긴바지' }, { ko: '치마' }],
};
const PARTS = ['hair', 'style', 'skin', 'hat', 'top', 'bottom'];
const A = 'abcdefghij';

// 아이디로 정해지는 처음 모습(기기가 달라도 같아요)
export function defaultLook(id = '') {
  let h = 7;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (n) => { const v = h % n; h = Math.floor(h / n) + 17; return v; };
  return { color: LOOK_OPTS.color[pick(LOOK_OPTS.color.length)], hair: pick(3), style: pick(2), skin: 0, hat: 0, top: pick(4), bottom: pick(3) };
}
export function cleanLook(v, id = '') {
  const d = defaultLook(id);
  if (!v || typeof v !== 'object') return d;
  const out = { color: LOOK_OPTS.color.includes(v.color) ? v.color : d.color };
  for (const k of PARTS) { const n = Math.floor(Number(v[k])); out[k] = n >= 0 && n < LOOK_OPTS[k].length ? n : d[k]; }
  return out;
}
// 'l' + 네 글자(머리 색 · 머리 모양 · 피부 · 모자). 저장소가 네 글자만 받아서 옷은 남는 글자 칸에 같이 넣어요.
//   아래옷 = 피부 글자 +3씩 · 윗옷 = 머리 모양 +4, 모자 +5 · 모자 없음 = 머리 모양 글자 i·j 칸
//   새 머리 모양(단발부터)은 첫 글자가 g~j 인 빈 칸에 번호로 넣어요.
//   예전 값(점퍼·반바지)은 글자가 그대로라서 저장된 캐릭터가 바뀌지 않아요.
export function encodeLook(l) {
  const n = (k) => Math.max(0, Math.min(LOOK_OPTS[k].length - 1, Math.floor(Number(l[k])) || 0));
  const st = n('style'), hat = n('hat'), top = n('top'), i = st * 4 + top;
  if (st > 3) return 'l' + String(6000 + ((st - 4) * 24 + top * 6 + hat) * 54 + n('hair') * 9 + n('skin') + 3 * n('bottom')).replace(/\d/g, (d) => A[d]);
  const [a, b] = hat === 5 ? [8 + Math.floor(i / 10), i % 10] : [st + 4 * (top & 1), hat + 5 * (top >> 1)];
  return 'l' + A[n('hair')] + A[a] + A[n('skin') + 3 * n('bottom')] + A[b];
}
export function decodeLook(s, color, id = '') {
  const d = defaultLook(id);
  const str = String(s || '');
  if (!/^l[a-j]{4}$/.test(str)) return { ...d, color: LOOK_OPTS.color.includes(color) ? color : d.color };
  if (str[1] > 'f') { const m = Number([...str.slice(1)].map((x) => A.indexOf(x)).join('')) - 6000, e = Math.floor(m / 54), q = m % 54; return cleanLook({ color, hair: Math.floor(q / 9), skin: q % 3, bottom: Math.floor((q % 9) / 3), style: 4 + Math.floor(e / 24), top: Math.floor((e % 24) / 6), hat: e % 6 }, id); }
  const [hair, a, c, b] = [1, 2, 3, 4].map((i) => A.indexOf(str[i])), v = { color, hair, skin: c % 3, bottom: Math.floor(c / 3) };
  if (a > 7) { const i = (a - 8) * 10 + b; Object.assign(v, { style: i >> 2, top: i & 3, hat: 5 }); }
  else Object.assign(v, { style: a % 4, hat: b % 5, top: (a >> 2) + 2 * Math.floor(b / 5) });
  return cleanLook(v, id);
}
export const sameLook = (a, b) => !!a && !!b && a.color === b.color && PARTS.every((k) => a[k] === b[k]);

const KEY = (id) => 'entry-playground.look.' + id;
export function loadLook(id) { try { return cleanLook(JSON.parse(localStorage.getItem(KEY(id)) || 'null'), id); } catch { return defaultLook(id); } }
export function saveLook(id, l) { try { localStorage.setItem(KEY(id), JSON.stringify(cleanLook(l, id))); } catch { /* 괜찮아요 */ } }
