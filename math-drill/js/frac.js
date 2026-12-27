/* 분수 쓰기: 글 속의 3/4 를 위아래로 쓰는 분수로 바꿔요. html() 은 글, svg() 는 그림 안의 글자
 * 1/100, 2와 2/3(대분수), aⁿ/bⁿ, (−3 ± √13) / 2 를 알아봐요. 「6 / 또 2로」처럼 띄어 쓴 빗금은 그대로 둬요. */
(function (root) {
  'use strict';
  const A = '[0-9A-Za-zπ√.⁰¹²³⁴-⁹ⁿᵐᵃᵇ⁺⁻]+', P = '\\((?:[^()]|\\([^()]*\\))*\\)';
  const RE = new RegExp('(?:(\\d+)[과와] )?(?:(' + A + ')\\/(' + A + '|자연수)|(' + P + ') \\/ (' + P + '|' + A + '))', 'g');
  const bare = (s) => (s[0] === '(' ? s.slice(1, -1) : s);
  /** 글 → 조각: 글자는 문자열, 분수는 { w: 자연수, n: 분자, d: 분모 } */
  function split(s) {
    const out = []; let at = 0; s = String(s);
    for (const m of s.matchAll(RE)) { if (m.index > at) out.push(s.slice(at, m.index)); out.push({ w: m[1] || '', n: bare(m[2] || m[4]), d: bare(m[3] || m[5]) }); at = m.index + m[0].length; }
    if (at < s.length) out.push(s.slice(at));
    return out;
  }
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = (s) => split(s).map((p, i, l) => (typeof p !== 'string' ? p : p.replace(/^ ([÷×+−]) ?(?=$|[0-9(])/, '\u00a0$1\u00a0').replace(/ ([÷×+−]) $/, (m, c) => (l[i + 1] ? '\u00a0' + c + '\u00a0' : m)))).map((p) => (typeof p === 'string' ? esc(p) : '<span class="mx">' + p.w + '<span class="fr"><span class="nu">' + esc(p.n) + '</span><span class="de">' + esc(p.d) + '</span></span></span>')).join('');
  const wide = (s) => [...s].reduce((w, c) => w + (/[가-힣ㄱ-ㅎ○□→]/.test(c) ? 0.92 : c === ' ' ? 0.26 : /[().,:ilI1'|]/.test(c) ? (c === '1' ? 0.57 : 0.34) : /[²³ⁿᵐ⁻¹]/.test(c) ? 0.4 : 0.58), 0);
  /** 가운데가 (x, y) 인 글. 분수가 없으면 null */
  function svg(x, y, s, size, fill) {
    const P2 = split(s); if (P2.every((p) => typeof p === 'string')) return null;
    const f = size * 0.95, W = P2.map((p) => (typeof p === 'string' ? wide(p) * size : (p.w ? wide(p.w) * size + 2 : 0) + Math.max(wide(p.n), wide(p.d)) * f + 8));
    const t = (cx, cy, str, z) => (str.trim() ? '<text x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" font-size="' + z.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" textLength="' + (wide(str) * z).toFixed(1) + '" fill="' + fill + '" font-weight="700" xml:space="preserve">' + esc(str) + '</text>' : '');
    let at = x - W.reduce((a, b) => a + b, 0) / 2, out = '';
    P2.forEach((p, i) => {
      if (typeof p === 'string') out += t(at + W[i] / 2, y, p, size);
      else { const h = p.w ? wide(p.w) * size + 2 : 0, w = W[i] - h, cx = at + h + w / 2; if (h) out += t(at + (h - 2) / 2, y, p.w, size);
        out += t(cx, y - f * 0.6, p.n, f) + t(cx, y + f * 0.68, p.d, f) + '<line x1="' + (at + h + 2).toFixed(1) + '" y1="' + (y - 0.5) + '" x2="' + (at + W[i] - 2).toFixed(1) + '" y2="' + (y - 0.5) + '" stroke="' + fill + '" stroke-width="' + Math.max(1.3, size / 11).toFixed(1) + '"/>'; }
      at += W[i];
    });
    return '<g>' + out + '</g>';
  }
  const API = { split, html, svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MD_FRAC = API;
})(typeof self !== 'undefined' ? self : this);
