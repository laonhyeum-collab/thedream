// 반 코드 고르기 — 모든 앱이 같이 써요(게임 월드·배움섬·게임 회사·그림책·앱 발명).
// 학교·반마다 선생님이 만든 반 코드가 달라요. 순서: 주소 ?class= → 이 기기에서 마지막으로 들어간 반 → 게임 월드 로그인의 반 → config.js 기본 반
const KEY = 'thedream.class';
const AUTH_KEY = 'entry-playground.auth';
export const validClass = (v) => /^[A-Za-z0-9-]{1,30}$/.test(String(v || '').trim());
export function pickClass(fallback = '', search = (typeof location !== 'undefined' ? location.search : '')) {
  const u = new URLSearchParams(search).get('class');
  if (validClass(u)) return u.trim();
  try { const s = localStorage.getItem(KEY); if (validClass(s)) return s; } catch { /* 없음 */ }
  try { const a = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); if (a && validClass(a.classCode)) return a.classCode; } catch { /* 없음 */ }
  return fallback || '';
}
export function rememberClass(code) { if (validClass(code)) { try { localStorage.setItem(KEY, String(code).trim()); } catch { /* 괜찮아요 */ } } }
