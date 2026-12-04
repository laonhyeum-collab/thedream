// 내 캐릭터 꾸미기: 옷 색·머리 색·머리 모양·피부·모자
// 친구에게는 글자 몇 개(예: 'lbcab')로 보내요 — 저장소는 영문 소문자만 받아요(Code.gs 고칠 필요 없음)
import { COLORS } from './animals.js';

export const LOOK_OPTS = {
  color: Object.keys(COLORS),   // 옷 색(친구 목록 점 색과 같아요)
  hair: [
    { ko: '갈색', hex: 0x6B4430 }, { ko: '검정', hex: 0x2B2B38 }, { ko: '밤색', hex: 0x8A5A3B },
    { ko: '금색', hex: 0xE8C266 }, { ko: '분홍', hex: 0xF29BC0 }, { ko: '파랑', hex: 0x6FA8F0 },
  ],
  style: [{ ko: '짧은 머리' }, { ko: '양쪽 묶음' }, { ko: '긴 머리' }, { ko: '뾰족 머리' }],
  skin: [{ ko: '밝게', hex: 0xFFE0C9 }, { ko: '보통', hex: 0xF2C29B }, { ko: '진하게', hex: 0xC98E64 }],
  hat: [{ ko: '탐험 모자' }, { ko: '야구 모자' }, { ko: '헤드폰' }, { ko: '리본' }, { ko: '왕관' }],
};
const PARTS = ['hair', 'style', 'skin', 'hat'];
const A = 'abcdefghij';

// 아이디로 정해지는 처음 모습(기기가 달라도 같아요)
export function defaultLook(id = '') {
  let h = 7;
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (n) => { const v = h % n; h = Math.floor(h / n) + 17; return v; };
  return { color: LOOK_OPTS.color[pick(LOOK_OPTS.color.length)], hair: pick(3), style: pick(2), skin: 0, hat: 0 };
}
export function cleanLook(v, id = '') {
  const d = defaultLook(id);
  if (!v || typeof v !== 'object') return d;
  const out = { color: LOOK_OPTS.color.includes(v.color) ? v.color : d.color };
  for (const k of PARTS) { const n = Math.floor(Number(v[k])); out[k] = n >= 0 && n < LOOK_OPTS[k].length ? n : d[k]; }
  return out;
}
// 'l' + 머리 색·모양·피부·모자 한 글자씩
export const encodeLook = (l) => 'l' + PARTS.map((k) => A[l[k]] || 'a').join('');
export function decodeLook(s, color, id = '') {
  const d = defaultLook(id);
  const str = String(s || '');
  if (!/^l[a-j]{4}$/.test(str)) return { ...d, color: LOOK_OPTS.color.includes(color) ? color : d.color };
  const v = { color };
  PARTS.forEach((k, i) => { v[k] = A.indexOf(str[i + 1]); });
  return cleanLook(v, id);
}
export const sameLook = (a, b) => !!a && !!b && a.color === b.color && PARTS.every((k) => a[k] === b[k]);

const KEY = (id) => 'entry-playground.look.' + id;
export function loadLook(id) { try { return cleanLook(JSON.parse(localStorage.getItem(KEY(id)) || 'null'), id); } catch { return defaultLook(id); } }
export function saveLook(id, l) { try { localStorage.setItem(KEY(id), JSON.stringify(cleanLook(l, id))); } catch { /* 괜찮아요 */ } }
