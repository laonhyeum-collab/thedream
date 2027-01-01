// 미션 문제. 그림을 모르는 계산만 있어요
const any = (a, b, r) => a + Math.floor(r() * (b - a + 1));
/** 1학년 9까지의 수: 쉬운 수 → 큰 수 → 하나 더 많은·하나 더 적은 수 */
export function fishList(n = 3, r = Math.random) { const out = [], used = new Set(), one = (a, b) => { let v; do v = any(a, b, r); while (used.has(v)); used.add(v); return v; }; for (let i = 0; i < n; i++) { const k = i % 3; if (k < 2) { const v = k ? one(6, 9) : one(3, 5); out.push({ want: v, ask: `물고기를 ${v}마리 낚아요` }); } else { const up = r() < 0.5, v = up ? one(5, 9) : one(3, 7), q = up ? v - 1 : v + 1; out.push({ want: v, ask: `${q}보다 1만큼 더 ${up ? '큰' : '작은'} 수만큼 낚아요` }); } } return out; }
/** 4학년 각도: 30°씩 → 10°씩 → 5° 까지 읽기 */
export function angleList(n = 3, r = Math.random) { const out = [], used = new Set(); for (let i = 0; i < n; i++) { const k = i % 3; let v; do v = k === 0 ? any(1, 5, r) * 30 : k === 1 ? any(2, 16, r) * 10 : any(2, 16, r) * 10 + 5; while (used.has(v) || v === 90 && k || (k === 1 && v % 30 === 0)); used.add(v); out.push({ want: v, step: k === 2 ? 5 : 10, ask: `${v}°가 되게 벌려요` }); } return out; }
export const kind = (v) => (v < 90 ? '예각' : v === 90 ? '직각' : '둔각');
