// 문제은행 답을 화면에서 쓰는 칸으로 바꾸고 채점해요 (그림 없음 · tests/answer.test.js 로 시험)
// kind: blank(칸 채우기) · list(약수·배수처럼 여러 수 쓰기) · pick(하나 고르기) · multi(알맞은 것 모두 고르기)
const MINUS = '−', num = (s) => Number(String(s).replace(/−/g, '-').replace(/,/g, ''));
export const textOf = (h) => h.replace(/<span class="fr"><span class="nu">(.*?)<\/span><span class="de">(.*?)<\/span><\/span>/g, '($1/$2)').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
const FR = '<span class="fr"><span class="nu">(\\d+)</span><span class="de">(\\d+)</span></span>';
const PIECE = new RegExp(`(−?)<span class="mx">(\\d+)${FR}</span>|(−?)${FR}|(−?)(\\d{1,3}(?:,\\d{3})+(?!\\d)|\\d+(?:\\.\\d+)?)`, 'g');
/** 답 글자를 [글자, 칸, 글자 …] 로. 칸: {w,n,d} 분수 · {v} 수 */
function pieces(ans) {
  const out = []; let at = 0;
  for (const m of ans.matchAll(PIECE)) {
    const s = (m[1] || m[5] || m[8]) ? -1 : 1, before = ans.slice(at, m.index);
    if (before) out.push(before);
    if (m[2]) out.push({ s, w: +m[2], n: +m[3], d: +m[4] }); else if (m[6]) out.push({ s, n: +m[6], d: +m[7] }); else out.push({ s, v: num(m[9]) });
    at = m.index + m[0].length;
  }
  if (at < ans.length) out.push(ans.slice(at)); return out;
}
const ALL = '①②③④⑤';
/** 틀린 보기: 답에서 수나 부호를 딱 하나만 바꿔요 */
function wrongs(ans) {
  const out = new Set(), put = (a, b, s) => { const t = ans.slice(0, a) + s + ans.slice(b); if (textOf(t) !== textOf(ans)) out.add(t); };
  for (const m of ans.matchAll(/ [+−] /g)) put(m.index + 1, m.index + 2, m[0][1] === '+' ? MINUS : '+');
  for (const m of ans.matchAll(/&lt;|&gt;|≤|≥/g)) { const flip = { '&lt;': '&gt;', '&gt;': '&lt;', '≤': '≥', '≥': '≤' }, eq = { '&lt;': '≤', '&gt;': '≥', '≤': '&lt;', '≥': '&gt;' }; put(m.index, m.index + m[0].length, flip[m[0]]); put(m.index, m.index + m[0].length, eq[m[0]]); }
  for (const m of ans.matchAll(/(= |^|\(|[<>;≤≥] |, )(−?)(?=[1-9]|<i>|<span class="fr">)/g)) { const a = m.index + m[1].length; if (m[1] === '(' && /^\d+, /.test(ans.slice(a))) continue; if (/^(<i>)?[a-z]*(<\/i>)?절편/.test(ans.slice(a)) || (!m[2] && /^<i>[xyab]<\/i> (=|&|≤|≥)/.test(ans.slice(a)))) continue; put(a, a + m[2].length, m[2] ? '' : MINUS); }
  for (const m of ans.replace(/<[^>]*>|&\w+;/g, (t) => ' '.repeat(t.length)).matchAll(/\d+/g)) { const n = +m[0], a = m.index, b = a + m[0].length; put(a, b, String(n + 1)); if (n > 2) put(a, b, String(n - 1)); put(a, b, String(n + 2)); }
  return [...out];
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
export function answerOf(p, r = Math.random) {
  const c = p.chk || {}, t = textOf(p.ans);
  if (c.t === 'divisors' || c.t === 'multiples') return { kind: 'list', list: c.list };
  if (/^[<>=]$/.test(t)) return { kind: 'pick', opts: ['&gt;', '=', '&lt;'], right: ['>', '=', '<'].indexOf(t) };
  if (/^[①②③④⑤](, [①②③④⑤])*$/.test(t)) return { kind: 'multi', opts: [...ALL].filter((k) => p.q.includes(k)), right: t.split(', ') };
  const who = /^([가-힣]+) \(.*[<>=].*\)$/.exec(t), names = who && [...textOf(p.q).matchAll(/(?:^|, )([가-힣]+)[은는] /g)].map((m) => m[1]);
  if (who && names.length === 2) return { kind: 'pick', opts: names, right: names.indexOf(who[1]) };
  if (/^\d+분 \(.*\)$/.test(t)) p = { ...p, ans: p.ans.replace(/ \(.*$/, '') };   // 72분 (1시간 12분)
  const plain = t.replace(/^x = |, y = |^∠x = |[xy]절편|^a = |, b = /g, '');
  if (!/[a-zA-Z]/.test(plain.replace(/(mm|cm|km|kg|mL|m|g|L|t|C)[²³]?(?![a-zA-Z])/g, '')) && !/또는|±|class="dot"|<sup>/.test(p.ans) && c.t !== 'brute' && /\d/.test(t)) {
    const list = pieces(p.ans), blanks = list.filter((x) => typeof x === 'object');
    if (blanks.length <= 4) return { kind: 'blank', parts: list, blanks, loose: !!c.unreduced && c.t !== 'common', swap: !!c.dots && / × /.test(p.ans), dec: blanks.some((b) => b.v % 1) || /\d\.\d/.test(p.q), neg: blanks.some((b) => b.s < 0) || /−\d|−<|\(−/.test(p.q) };
  }
  const w = shuffle(wrongs(p.ans), r).slice(0, 3); if (w.length < 3) return null;
  const opts = shuffle([p.ans, ...w], r); return { kind: 'pick', opts, right: opts.indexOf(p.ans) };
}
const isNum = (s) => /^[−-]?\d+(\.\d+)?$/.test(String(s).trim());
/** got — blank: 칸마다 {v} 또는 {w,n,d} 글자 · list: '1, 2, 4' · pick: 번호 · multi: ['①', …]. 돌려주는 값 { ok, marks, note } */
export function judgeAnswer(a, got) {
  if (a.kind === 'pick') return { ok: got === a.right };
  if (a.kind === 'multi') { const ok = got.length === a.right.length && got.every((k) => a.right.includes(k)); return { ok, note: ok ? '' : got.some((k) => !a.right.includes(k)) ? '알맞지 않은 것이 들어 있어요' : '더 있어요. 나머지도 살펴봐요' }; }
  if (a.kind === 'list') { const v = got.split(/[\s,]+/).filter(Boolean).map(num); return { ok: v.length === a.list.length && new Set(v).size === v.length && v.every((n) => a.list.includes(n)) }; }
  if (a.swap && num(got[0].v) === a.blanks[1].v && num(got[1].v) === a.blanks[0].v) got = [got[1], got[0], got[2]];
  let note = '';
  const marks = a.blanks.map((b, i) => {
    const g = got[i]; if (b.d === undefined) return isNum(g.v) && Math.abs(num(g.v) - b.s * b.v) < 1e-9;
    const f = b.w === undefined ? ['n', 'd'] : ['w', 'n', 'd']; if (!f.every((k) => isNum(g[k])) || num(g.d) <= 0) return false;
    const w = b.w === undefined ? 0 : num(g.w), neg = String(g.w ?? '').startsWith(MINUS) || num(g.n) < 0, gn = Math.abs(num(g.n)), gd = num(g.d), same = (Math.abs(w) * gd + gn) * b.d === ((b.w || 0) * b.d + b.n) * gd && neg === b.s < 0;
    if (same && (a.loose || (gn === b.n && gd === b.d))) return true;
    if (same) note = gn >= gd && b.w !== undefined ? '크기는 같아요! 분수 부분을 진분수로 바꿔 봐요' : gd > b.d ? '크기는 같아요! 더 약분해 봐요' : '크기는 같아요! 분모를 다시 봐요';
    return false;
  });
  return { ok: marks.every(Boolean), marks, note };
}
/** 정답을 그대로 쓴 모습 (시험·풀이용) */
export const rightOf = (a) => (a.kind === 'pick' || a.kind === 'multi' ? a.right : a.kind === 'list' ? a.list.join(', ') : a.blanks.map((b) => { const m = b.s < 0 ? MINUS : ''; return b.d === undefined ? { v: m + b.v } : b.w === undefined ? { n: m + b.n, d: String(b.d) } : { w: m + b.w, n: String(b.n), d: String(b.d) }; }));
/** 문장제의 식: 24-8 → 24 − 8. 너무 복잡하면 빈 글자 */
export function exprOf(p) { const e = p.chk?.word && p.chk.t === 'num' && p.chk.expr; return e && /^[\d.+\-*/()]+$/.test(e) && e.length < 26 && !/\(\d+\/\d+\)/.test(e) && !(e.includes('/') && /class="fr"/.test(p.ans + p.q)) ? e.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/-/g, ' − ').replace(/\+/g, ' + ') : ''; }
