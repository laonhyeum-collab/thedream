// 자모 조각으로 글자 만들기. 조각은 기본 자음 14가지와 기본 모음 10가지, 나머지는 합쳐서 만들어요.
export const CON = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'], VOW = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
/** 합친 글자 → 조각들 */
export const PARTS = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ', ㅐ: 'ㅏㅣ', ㅒ: 'ㅑㅣ', ㅔ: 'ㅓㅣ', ㅖ: 'ㅕㅣ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅏㅣ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅓㅣ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const JOIN = Object.fromEntries(Object.entries(PARTS).map(([a, b]) => [[...b].sort().join(''), a])), isV = (j) => VOW.includes(j);
const one = (l, list) => { if (!l.length) return ''; const c = l.length === 1 ? l[0] : JOIN[[...l].sort().join('')]; return c && list.includes(c) && (l.length < 2 || isV(l[0]) || PARTS[c] === l.join('')) ? c : null; };

/** 놓은 차례대로 읽어요. 모음 앞의 자음은 첫소리, 첫소리가 있으면 그 뒤 자음은 받침 → {ch, full} 또는 만들 수 없으면 null */
export function compose(tiles) {
  if (tiles.some((t) => t >= '가')) return tiles.length === 1 ? { ch: tiles[0], full: true } : null; // 이미 완성된 글자 카드
  const cho = [], jung = [], jong = []; for (const t of tiles) if (isV(t)) jung.push(t); else if (jung.length && cho.length) jong.push(t); else cho.push(t);
  const a = one(cho, CHO), b = one(jung, JUNG), c = one(jong, JONG); if (a === null || b === null || c === null) return null;
  if (a && b) return { ch: String.fromCharCode(0xAC00 + (CHO.indexOf(a) * 21 + JUNG.indexOf(b)) * 28 + JONG.indexOf(c)), full: true }; return { ch: a + b, full: false };
}
/** 글자 → 조각들. '꽃' → ㄱㄱㅗㅊ */
export function split(ch) { const n = ch.charCodeAt(0) - 0xAC00; return [CHO[Math.floor(n / 588)], JUNG[Math.floor((n % 588) / 28)], JONG[n % 28]].flatMap((j) => (j ? [...(PARTS[j] ?? j)] : [])); }
/** 첫소리만: 나무 → ㄴㅁ */
export const heads = (word) => [...word].map((ch) => CHO[Math.floor((ch.charCodeAt(0) - 0xAC00) / 588)]).join('');
export const pieces = (word) => [...word].flatMap(split);
export const isVowel = isV;
