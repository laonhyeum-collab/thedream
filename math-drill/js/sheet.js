/* 문제지 쪽 나누기: A4 앞뒤로 인쇄할 때 쪽 수와 풀이 칸 높이를 정해요 (화면 없이 계산만) */
(function (root) {
  'use strict';
  // 풀이 칸 높이(mm): [보통 이만큼, 쪽 수를 맞출 때 여기까지 줄여도 됨]
  const WORK = { s: [12, 9], m: [22, 10], l: [38, 24] };
  /** 줄 높이 목록(풀이 칸 뺀 높이)을 위에서부터 쪽에 담기. cap: [첫 쪽, 다음 쪽부터] */
  function pack(rows, work, cap, gap) {
    const pages = []; let cur = [], h = 0;
    rows.forEach((r, i) => {
      const need = r + work + (cur.length ? gap : 0), max = pages.length ? cap[1] : cap[0];
      if (cur.length && h + need > max) { pages.push(cur); cur = []; h = 0; }
      h += r + work + (cur.length ? gap : 0); cur.push(i);
    });
    if (cur.length) pages.push(cur);
    return pages;
  }
  /** 쪽마다 줄 번호와 풀이 칸 높이. 양면이면 쪽 수가 홀수일 때 풀이 칸을 조금 줄여서 앞뒤로 맞춰 봐요 */
  function plan(rows, space, cap, gap, duplex) {
    const [std, low] = WORK[space] || WORK.m; let n = pack(rows, std, cap, gap).length;
    if (duplex && n > 1 && n % 2 && pack(rows, low, cap, gap).length < n) n -= 1;
    // 그 쪽 수를 지키면서 풀이 칸을 가장 넓게
    let a = low, b = std * 2.2;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (pack(rows, m, cap, gap).length <= n) a = m; else b = m; }
    return { work: Math.floor(a * 10) / 10, pages: pack(rows, a, cap, gap) };
  }
  /** 정답지가 새 종이에서 시작하도록 끼울 빈 쪽 수 */
  const blanks = (pages, duplex) => (duplex && pages % 2 ? 1 : 0);
  const API = { WORK, pack, plan, blanks };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MD_SHEET = API;
})(typeof window !== 'undefined' ? window : globalThis);
