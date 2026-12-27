/* 중학교 2학년 1학기 — 문제 유형 모음 (단원 → 유형 → 문제 만들기)
 * 유형 하나 = { id, name: 유형 이름, lv: 나오는 난이도, word: 문장제(활용)면 true, gen(R, 난이도) }
 * 문제의 chk 는 테스트가 정답을 따로 다시 확인하는 데 써요(답을 문제의 조건에 넣어 보기 · 하나씩 다 넣어 찾기).
 * 유형을 더하려면 아래 TYPES 의 단원에 한 줄을 더하면 돼요(화면의 「유형」 고르기에도 저절로 나와요). */
(function (root) {
  'use strict';
  const MD = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.MD;
  const { F, fr, add, sub, mul, div, gcd, fascii, MINUS, fracH, fH, decStr, BOX, P, pAdd, pSub, pMul, pScale, pPow, pH, pA, lin, svg, T, L } = MD;
  const X = '<i>x</i>', Y = '<i>y</i>', a_ = '<i>a</i>', b_ = '<i>b</i>', k_ = '<i>k</i>';
  const Q = (q, ans, chk, fig) => ({ q, ans: String(ans), chk, svg: fig || '' });
  const claims = (...c) => ({ t: 'claims', c });
  const A = fascii, n = (v) => fH(v), par = (p) => '(' + pH(p) + ')';
  const pw = (b, e) => b + '<sup>' + e + '</sup>';
  const mono = (c, a, b) => P([[c, a, b || 0]]);
  const monoP = (m) => { const h = pH(m); return h.startsWith(MINUS) ? '(' + h + ')' : h; };
  const sysH = (l1, l2) => '<span class="sys"><span>' + l1 + '</span><span>' + l2 + '</span></span>';
  const e2 = (a, b, c) => pH(P([[a, 1, 0], [b, 0, 1]])) + ' = ' + n(c);
  const e0 = (a, b, c) => pH(P([[a, 1, 0], [b, 0, 1], [c, 0, 0]])) + ' = 0';
  const fy = (a, b) => Y + ' = ' + pH(lin(a, b));
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';
  const OPS = { '<': '&lt;', '>': '&gt;', '<=': '≤', '>=': '≥' }, FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };
  const CIR = ['①', '②', '③', '④', '⑤'];
  // [문장, 함수인가] — x의 값이 변할 때 y의 값이 오직 하나씩 정해지면 함수
  const FUNCS = [['한 개에 {won}원인 지우개 x개의 값 y원', 1], ['한 변의 길이가 x cm인 정사각형의 둘레 y cm', 1], ['자연수 x의 약수 y', 0], ['자연수 x의 약수의 개수 y', 1], ['자연수 x보다 작은 자연수 y', 0], ['절댓값이 x인 수 y', 0], ['자연수 x를 {k}로 나눈 나머지 y', 1], ['넓이가 24 cm²인 직사각형의 가로 x cm와 세로 y cm', 1], ['키가 x cm인 사람의 몸무게 y kg', 0], ['자연수 x의 배수 y', 0]];
  const pickAll = (R, I, q, chk) => { for (;;) { const s = R.shuffle(I).slice(0, 5).map((f) => f()), ok = s.map((z, i) => (z[1] ? i : -1)).filter((i) => i >= 0); if (ok.length < 2 || ok.length > 4) continue; return Q(q + list(s.map((z) => z[0])), ok.map((i) => CIR[i]).join(', '), chk(s, ok)); } };
  const list = (arr) => '<br>' + arr.map((s, i) => '<span class="opt">' + CIR[i] + ' ' + s + '</span>').join(' ');
  // 수·식 뒤 조사: 마지막에 읽는 소리에 받침이 있는지(분수는 분자를, 거듭제곱은 '제곱'을 마지막에 읽어요)
  const lastCh = (h) => { h = String(h).replace(/\)$/, ''); if (/<\/sup>$/.test(h)) return '1'; const nu = /<\/span><\/span>$/.test(h) && [...h.matchAll(/class="nu">(.*?)<\/span>/g)].pop(); return (nu ? nu[1] : h).replace(/<[^>]+>/g, '').slice(-1); };
  const J = (h, w, wo) => h + ('013678'.includes(lastCh(h)) ? w : wo);
  const won = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',') + '원';
  const nz = (R, a, b, not) => { let v; do { v = R.nz(a, b); } while ((not || []).includes(v)); return v; };

  /* ---------- 순환소수 ---------- */
  function expand(nu, de) { // 긴 나눗셈: [정수, 순환하지 않는 부분, 순환마디('' 이면 유한소수)]
    const ip = Math.floor(nu / de); let r = nu % de, d = ''; const seen = {};
    while (r && seen[r] === undefined) { seen[r] = d.length; r *= 10; d += Math.floor(r / de); r %= de; }
    return r ? [ip, d.slice(0, seen[r]), d.slice(seen[r])] : [ip, d, ''];
  }
  const dotH = (s) => '<span class="rd">' + s + '</span>';
  let repH = null; // generators.js 의 순환소수 표시를 받아 써요
  const repVal = (ip, nr, rp) => add(ip, F(Number((nr || '') + rp) - Number(nr || 0), (10 ** rp.length - 1) * 10 ** (nr || '').length));
  const rep = (ip, nr, rp) => (repH ? repH(ip, nr, rp) : ip + '.' + nr + dotH(rp));
  const twoFive = (d) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d; };

  /* ---------- 좌표평면 그림 ---------- */
  // lines: [{a,b} (y=ax+b) 또는 {x: p} 또는 {y: q}, dash, name] · pts: [{x,y,lab}] · fill: 꼭짓점들
  function plane(o) {
    const x0 = o.x0 === undefined ? -5 : o.x0, x1 = o.x1 === undefined ? 5 : o.x1, y0 = o.y0 === undefined ? -5 : o.y0, y1 = o.y1 === undefined ? 5 : o.y1;
    const s = Math.min(17, 190 / (x1 - x0), 190 / (y1 - y0)), m = 16, W = (x1 - x0) * s + 2 * m, H = (y1 - y0) * s + 2 * m;
    const px = (x) => m + (x - x0) * s, py = (y) => m + (y1 - y) * s;
    let g = '';
    for (let i = x0; i <= x1; i++) g += L(px(i), py(y0), px(i), py(y1), { stroke: '#ddd', w: 0.7 });
    for (let i = y0; i <= y1; i++) g += L(px(x0), py(i), px(x1), py(i), { stroke: '#ddd', w: 0.7 });
    const ax = (x, y, c) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="12" font-style="italic" text-anchor="middle" fill="#222">' + c + '</text>';
    if (o.fill) g += '<polygon points="' + o.fill.map((p) => px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1)).join(' ') + '" fill="#e4e4e4"/>';
    g += L(px(x0) - 6, py(0), px(x1) + 6, py(0), { w: 1.3 }) + L(px(0), py(y0) + 6, px(0), py(y1) - 6, { w: 1.3 });
    g += '<path d="M' + (px(x1) + 9) + ' ' + py(0) + 'l-6 -3v6z M' + px(0) + ' ' + (py(y1) - 9) + 'l-3 6h6z" fill="#222"/>';
    g += ax(px(x1) + 7, py(0) + 15, 'x') + ax(px(0) + 10, py(y1) - 3, 'y');
    (o.lines || []).forEach((l) => {
      let p;
      if (l.x !== undefined) p = [[l.x, y0], [l.x, y1]];
      else {
        const a = fr(l.a || 0), b = fr(l.y !== undefined ? l.y : l.b), al = a.n / a.d, be = b.n / b.d; p = [];
        [[x0, al * x0 + be], [x1, al * x1 + be]].concat(al ? [[(y0 - be) / al, y0], [(y1 - be) / al, y1]] : []).forEach(([u, v]) => { if (u >= x0 - 1e-9 && u <= x1 + 1e-9 && v >= y0 - 1e-9 && v <= y1 + 1e-9 && !p.some((z) => Math.abs(z[0] - u) + Math.abs(z[1] - v) < 1e-6)) p.push([u, v]); });
      }
      if (p.length < 2) return;
      g += L(px(p[0][0]), py(p[0][1]), px(p[1][0]), py(p[1][1]), { w: 2.2, dash: l.dash, cls: 'graph' });
      if (l.name) { const e = p[0][1] > p[1][1] ? p[0] : p[1]; g += T(Math.min(W - 10, Math.max(10, px(e[0]) + (e[0] > 0 && px(e[0]) + 12 > W - 10 ? -12 : 12))), Math.max(8, py(e[1]) + 5), l.name, { size: 11 }); }
    });
    g += T(px(0) - 6, py(0) + 8, 'O', { size: 9 });
    if (o.ticks) for (const v of [-4, -2, 2, 4]) g += T(px(v), py(0) + 9, n2(v), { size: 9 }) + T(px(0) - 8, py(v), n2(v), { size: 9 });
    (o.pts || []).forEach((p) => { g += '<circle cx="' + px(p.x).toFixed(1) + '" cy="' + py(p.y).toFixed(1) + '" r="3.2" fill="#222"/>' + (p.lab ? T(px(p.x) + (p.dx === undefined ? 11 : p.dx), py(p.y) + (p.dy === undefined ? -9 : p.dy), p.lab, { size: 11 }) : ''); });
    return svg(Math.round(W), Math.round(H), g, o.label || '좌표평면 위의 직선');
  }
  function rayLine(k, o) { // 부등식의 해를 나타낸 수직선
    const px = (v) => 100 + (v - k) * 24, right = o[0] === '>', eq = o.length === 2; let g = L(8, 46, 192, 46, { w: 1.4 });
    for (let v = k - 3; v <= k + 3; v++) g += L(px(v), 42, px(v), 50, { w: 1.1 }) + T(px(v), 61, v < 0 ? MINUS + -v : v, { size: 11 });
    g += L(100, 42, 100, 22, { w: 2 }) + L(100, 22, right ? 186 : 14, 22, { w: 2 }) + '<path d="M' + (right ? '192 22l-8 -4v8z' : '8 22l8 -4v8z') + '" fill="#222"/>';
    g += '<circle cx="100" cy="46" r="4.6" fill="' + (eq ? '#222' : '#fff') + '" stroke="#222" stroke-width="1.6"/>';
    return svg(200, 70, g, '수직선에 나타낸 부등식의 해');
  }
  function rectSvg(w, h, area) {
    return svg(210, 104, '<rect x="16" y="12" width="140" height="64" fill="#f4f4f4" stroke="#222" stroke-width="1.6"/>' + T(86, 91, w, { size: 13 }) + T(180, 44, h, { size: 13 }) + T(86, 44, area || '', { size: 13 }), '직사각형');
  }
  const plain = (h) => String(h).replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<sup>4<\/sup>/g, '⁴').replace(/<sup>5<\/sup>/g, '⁵').replace(/<sup>6<\/sup>/g, '⁶').replace(/<[^>]+>/g, '');

  const TYPES = {
    /* ===== 유리수와 순환소수 ===== */
    m21_repeating: [
      { id: 'calc', name: '순환마디 · 순환소수를 분수로', lv: [1, 2, 3], base: true },
      { id: 'kind', name: '유한소수와 무한소수 구분', lv: [1], gen(R) {
        const w = R.chance(0.5), rep = () => { const k = R.pick(['3', '27', '45', '123', '08', '6']), h = R.pick(['', '1', '4']); return R.int(0, 3) + '.' + h + k.repeat(k.length > 1 ? 3 : 4) + '…'; };
        const end = () => { const v = String(R.int(11, 999)); return R.int(0, 5) + '.' + (v.endsWith('0') ? v.slice(0, -1) + '5' : v); };
        const I = [() => [rep(), !w], () => [rep(), !w], () => [end(), w], () => [end(), w], () => [MINUS + end(), w], () => [MINUS + rep(), !w], () => [R.pick(['3.141592653…', '0.1010010001…', '2.313313331…']), !w]];
        return pickAll(R, I, '다음 중 ' + (w ? '유한소수' : '무한소수') + '인 것을 모두 고르세요.', (z, ok) => ({ t: 'kind', w, s: z.map((v) => v[0]), ok }));
      } },
      { id: 'finite', name: '유한소수로 나타낼 수 있는 분수', lv: [1, 2], gen(R, d) {
        for (;;) {
          const fs = [], seen = {};
          while (fs.length < 5) { const de = R.pick(d === 1 ? [4, 5, 6, 7, 8, 9, 10, 12, 20, 25] : [12, 14, 15, 24, 28, 30, 35, 40, 45, 48, 60, 75]), nu = R.int(1, de - 1); if (d === 1 && gcd(nu, de) > 1) continue; const f = F(nu, de), k = f.n + '/' + f.d; if (seen[k] || f.d === 1) continue; seen[k] = 1; fs.push([nu, de]); }
          const ok = fs.map((f, i) => (twoFive(f[1] / gcd(f[0], f[1])) === 1 ? i : -1)).filter((i) => i >= 0);
          if (ok.length < 2 || ok.length > 3) continue;
          return Q('다음 분수 중 유한소수로 나타낼 수 있는 것을 모두 고르세요.' + list(fs.map((f) => fracH(f[0], f[1]))), ok.map((i) => CIR[i]).join(', '), { t: 'finite', fs, ok });
        }
      } },
      { id: 'minmul', name: '유한소수가 되게 하는 자연수', lv: [2, 3], gen(R, d) {
        const p = R.pick(d === 2 ? [3, 7, 9, 11] : [21, 9, 13, 33, 7]), de = p * R.pick([2, 4, 5, 8, 10, 20]); let nu; do { nu = R.int(1, 11); } while (gcd(nu, de) > 1);
        const v = twoFive(de), f = fracH(nu, de);
        if (d === 3 && R.chance(0.5)) { const m = R.pick([20, 30, 50]), c = Math.floor((m - 1) / v); if (c > 0) return Q(f + ' × ' + a_ + '를 소수로 나타내면 유한소수가 될 때, ' + a_ + '가 될 수 있는 ' + m + '보다 작은 자연수는 모두 몇 개인가요?', c + '개', { t: 'finmul', nu, de, below: m, count: c }); }
        return Q(f + ' × ' + a_ + '를 소수로 나타내면 유한소수가 될 때, ' + a_ + '의 값이 될 수 있는 가장 작은 자연수를 구하세요.', v, { t: 'finmul', nu, de, min: v });
      } },
      { id: 'nth', name: '소수점 아래 몇 번째 숫자', lv: [2, 3], gen(R, d) {
        for (;;) {
          const de = R.pick(d === 2 ? [7, 11, 13, 27, 33, 37, 41] : [7, 13, 14, 22, 15, 44, 55]), nu = R.int(1, de - 1); if (gcd(nu, de) > 1) continue;
          const [, nr, rp] = expand(nu, de); if (rp.length < 2) continue;
          const k = R.pick([20, 25, 30, 35, 40, 50, 70, 100]), v = Number(rp[(k - nr.length - 1) % rp.length]);
          return Q(J(fracH(nu, de), '을', '를') + ' 소수로 나타낼 때, 소수점 아래 ' + k + '번째 자리의 숫자를 구하세요.', v, { t: 'nth', nu, de, k, val: v });
        }
      } },
      { id: 'cmp', name: '순환소수의 크기 비교', lv: [2], gen(R) {
        for (;;) {
          const x = R.int(1, 8), y = R.int(0, 9); if (x === y) continue;
          const all = [[rep(0, '', '' + x + y), repVal(0, '', '' + x + y)], [rep(0, '' + x, '' + y), y === 9 ? null : repVal(0, '' + x, y ? '' + y : '0')], [rep(0, '', '' + x), repVal(0, '', '' + x)], ['0.' + x + y, F(x * 10 + y, 100)]].filter((z, i) => z[1] && !(i === 1 && y === 0) && !(i === 3 && y === 0));
          const [p, q] = R.shuffle(all); const df = sub(p[1], q[1]); if (!df.n) continue; const o = df.n > 0 ? '>' : '<';
          return Q('○ 안에 알맞은 부등호를 써넣으세요.<br>' + p[0] + ' ○ ' + q[0], OPS[o], { t: 'cmp', a: A(p[1]), b: A(q[1]), op: o });
        }
      } },
      { id: 'repcalc', name: '순환소수의 계산', lv: [3], gen(R) {
        for (;;) {
          const m = () => { const s = R.chance(0.5) ? String(R.int(1, 8)) : String(R.int(1, 8)) + R.int(0, 9); return s.length === 2 && s[0] === s[1] ? s[0] : s; };
          const p = m(), q = m(), o = R.pick(['+', '-', '*']); if (o === '*' && (p.length > 1 || q.length > 1)) continue;
          const u = repVal(0, '', p), v = repVal(0, '', q), r = o === '+' ? add(u, v) : o === '-' ? sub(u, v) : mul(u, v); if (r.n <= 0) continue;
          return Q('계산하여 기약분수로 나타내세요.<br>' + rep(0, '', p) + MD.OPH[o] + rep(0, '', q), n(r), { t: 'repcalc', p, q, op: o, val: A(r) });
        }
      } },
      { id: 'truth', name: '유리수와 소수의 관계', lv: [1], gen(R) {
        const S = [['모든 유한소수는 유리수예요.', 1], ['모든 순환소수는 유리수예요.', 1], ['모든 무한소수는 순환소수예요.', 0], ['순환하지 않는 무한소수는 유리수가 아니에요.', 1], ['모든 무한소수는 유리수가 아니에요.', 0], ['정수가 아닌 유리수는 유한소수나 순환소수로 나타낼 수 있어요.', 1], ['기약분수의 분모의 소인수가 2나 5뿐이면 유한소수로 나타낼 수 있어요.', 1], ['분모에 3이 있는 분수는 항상 순환소수가 돼요.', 0]];
        for (;;) { const s = R.shuffle(S).slice(0, 4), ok = s.map((z, i) => (z[1] ? i : -1)).filter((i) => i >= 0); if (ok.length < 1 || ok.length > 3) continue; return Q('옳은 것을 모두 고르세요.<br>' + s.map((z, i) => CIR[i] + ' ' + z[0]).join('<br>'), ok.map((i) => CIR[i]).join(', '), { t: 'truth', s: s.map((z) => z[0]), ok }); }
      } },
    ],

    /* ===== 식의 계산: 지수법칙 · 단항식 ===== */
    m21_exp: [
      { id: 'calc', name: '지수법칙 · 단항식의 계산', lv: [1, 2, 3], base: true },
      { id: 'box', name: '□ 안에 알맞은 지수', lv: [1, 2], gen(R, d) {
        const a = R.int(2, 6), b = R.int(2, 5), c = R.int(2, 4), k = R.int(0, d === 1 ? 2 : 5), V = R.pick([X, a_]);
        if (k === 0) return Q('□ 안에 알맞은 수를 구하세요.<br>' + pw(V, a) + ' × ' + pw(V, '□') + ' = ' + pw(V, a + b), b, claims(['3^' + a + '*3^' + b, '=', '3^' + (a + b)]));
        if (k === 1) return Q('□ 안에 알맞은 수를 구하세요.<br>(' + pw(V, '□') + ')<sup>' + c + '</sup> = ' + pw(V, b * c), b, claims(['(3^' + b + ')^' + c, '=', '3^' + b * c]));
        if (k === 2) return Q('□ 안에 알맞은 수를 구하세요.<br>' + pw(V, a + b) + ' ÷ ' + pw(V, '□') + ' = ' + (a === 1 ? V : pw(V, a)), b, claims(['3^' + (a + b) + '/3^' + b, '=', '3^' + a]));
        if (k === 3) return Q('□ 안에 알맞은 수를 구하세요.<br>(' + pw(V, '□') + ')<sup>' + c + '</sup> × ' + pw(V, a) + ' = ' + pw(V, b * c + a), b, claims(['(3^' + b + ')^' + c + '*3^' + a, '=', '3^' + (b * c + a)]));
        if (k === 5) return Q('□ 안에 알맞은 수를 구하세요.<br>(' + fracH(pw(X, '□'), pw(Y, a)) + ')<sup>' + c + '</sup> = ' + fracH(pw(X, b * c), pw(Y, a * c)), b, claims(['(3^' + b + '/5^' + a + ')^' + c, '=', '3^' + b * c + '/5^' + a * c]));
        return Q('□ 안에 알맞은 수를 구하세요.<br>(' + pw(X, '□') + pw(Y, a) + ')<sup>' + c + '</sup> = ' + pw(X, b * c) + pw(Y, a * c), b, claims(['(3^' + b + '*5^' + a + ')^' + c, '=', '3^' + b * c + '*5^' + a * c]));
      } },
      { id: 'base', name: '밑을 같게 하기', lv: [2, 3], gen(R, d) {
        const [p, us] = R.pick([[2, [4, 8, 16]], [3, [9, 27]], [5, [25]]]), lg = (v) => Math.round(Math.log(v) / Math.log(p)), u = R.pick(us), v = R.pick(us.concat([p])), a = R.int(2, 5), b = R.int(2, 5);
        if (d === 3) for (;;) { const c = R.int(2, 6), w = R.pick(us), e = lg(u) * a + lg(v) * b - lg(w) * c; if (e < 2) { if (R.chance(0.2)) break; continue; } return Q('□ 안에 알맞은 수를 구하세요.<br>' + pw(u, a) + ' × ' + pw(v, b) + ' ÷ ' + pw(w, c) + ' = ' + pw(p, '□'), e, claims([u + '^' + a + '*' + v + '^' + b + '/' + w + '^' + c, '=', p + '^' + e])); }
        const e = lg(u) * a + lg(v) * b; return Q('□ 안에 알맞은 수를 구하세요.<br>' + pw(u, a) + ' × ' + pw(v, b) + ' = ' + pw(p, '□'), e, claims([u + '^' + a + '*' + v + '^' + b, '=', p + '^' + e]));
      } },
      { id: 'sum', name: '같은 거듭제곱의 덧셈', lv: [3], gen(R) {
        const p = R.pick([2, 3, 4, 5]), e = R.int(3, 8), t = Array(p).fill(pw(p, e)).join(' + ');
        return Q('□ 안에 알맞은 수를 구하세요.<br>' + t + ' = ' + pw(p, '□'), e + 1, claims([Array(p).fill(p + '^' + e).join('+'), '=', p + '^' + (e + 1)]));
      } },
      { id: 'letter', name: '문자를 써서 나타내기', lv: [3], gen(R) {
        const p = R.pick([2, 3, 5]), e = R.int(3, 9), k = R.int(2, p === 5 ? 2 : 3);
        return Q(pw(p, e) + ' = <i>A</i>라 할 때, ' + pw(p ** k, e) + '을 <i>A</i>를 써서 나타내세요.', pw('<i>A</i>', k), claims([p ** k + '^' + e, '=', '(' + p + '^' + e + ')^' + k]));
      } },
      { id: 'digits', name: '몇 자리 자연수인지', lv: [3], gen(R) {
        const m = R.int(4, 9), k = R.int(1, 4), two = R.chance(0.6), a = two ? m + k : m, b = two ? m : m + R.int(1, 2), v = String((two ? 2 ** k : 5 ** (b - m))).length + m;
        return Q(pw(2, a) + ' × ' + pw(5, b) + '은 몇 자리 자연수인가요?', v + '자리', { t: 'digits', a, b, val: v });
      } },
      { id: 'blank', name: '□ 안에 알맞은 단항식', lv: [2, 3], gen(R, d) {
        const B = mono(R.nz(-4, 4), R.int(1, 3), R.int(0, 2)), C = mono(R.nz(-5, 5), R.int(1, 3), R.int(1, 2)), M = pMul(B, C);
        if (d === 2 || R.chance(0.5)) return Q('□ 안에 알맞은 식을 구하세요.<br>' + pH(B) + ' × □ = ' + pH(M), pH(C), { t: 'poly', expr: pA(B) + '*' + pA(C), val: pA(M) });
        return Q('□ 안에 알맞은 식을 구하세요.<br>□ ÷ ' + monoP(B) + ' = ' + pH(C), pH(M), { t: 'poly', expr: pA(M) + '/' + pA(B), val: pA(C) });
      } },
      { id: 'shape', name: '도형에 활용하기', lv: [1, 2, 3], word: true, gen(R, d) {
        const w = mono(R.int(2, 6), R.int(1, 2), R.int(0, 1)), h = mono(R.int(2, 7), R.int(0, 1), R.int(1, 2)), S = pMul(w, h), k = R.int(0, d === 1 ? 1 : 3);
        if (k === 0) return Q('가로의 길이가 ' + pH(w) + ', 세로의 길이가 ' + pH(h) + '인 직사각형의 넓이를 구하세요.', pH(S), { t: 'poly', expr: pA(w) + '*' + pA(h), val: pA(S) }, rectSvg(plain(pH(w)), plain(pH(h))));
        if (k === 1) return Q('넓이가 ' + pH(S) + '인 직사각형 모양 꽃밭의 가로의 길이가 ' + pH(w) + '일 때, 세로의 길이를 구하세요.', pH(h), { t: 'poly', expr: pA(w) + '*' + pA(h), val: pA(S) }, rectSvg(plain(pH(w)), '?', '넓이 ' + plain(pH(S))));
        if (k === 2) { const b = mono(R.int(1, 5) * 2, 1, 1), V = pScale(pMul(b, h), F(1, 2)); return Q('밑변의 길이가 ' + pH(b) + '이고 넓이가 ' + pH(V) + '인 삼각형의 높이를 구하세요.', pH(h), { t: 'poly', expr: pA(b) + '*' + pA(h) + '/2', val: pA(V) }); }
        const z = mono(R.int(2, 4), 1, 0), V = pMul(S, z); return Q('밑면의 가로가 ' + pH(w) + ', 세로가 ' + pH(h) + '인 직육면체 상자의 부피가 ' + pH(V) + '일 때, 높이를 구하세요.', pH(z), { t: 'poly', expr: pA(w) + '*' + pA(h) + '*' + pA(z), val: pA(V) });
      } },
    ],

    /* ===== 식의 계산: 다항식 ===== */
    m21_poly: [
      { id: 'calc', name: '다항식의 계산', lv: [1, 2, 3], base: true },
      { id: 'value', name: '식의 값 구하기', lv: [1, 2, 3], gen(R, d) {
        const x = nz(R, -4, 4), y = nz(R, -4, 4, [x]), vars = { x: A(x), y: A(y) }, g = X + ' = ' + n(x) + ', ' + Y + ' = ' + n(y) + '일 때, ';
        if (d === 1) { const p = P([[R.nz(-5, 5), 1, 0], [R.nz(-5, 5), 0, 1]]), v = ev(p, x, y); return Q(g + pH(p) + '의 값을 구하세요.', n(v), { t: 'num', expr: pA(p), vars, val: A(v) }); }
        if (d === 2) { const p = P([[R.nz(-4, 4), 1, 0], [R.nz(-4, 4), 0, 1]]), q = P([[R.nz(-4, 4), 1, 0], [R.nz(-4, 4), 0, 1]]), k = R.int(2, 4), v = ev(pSub(pScale(p, k), q), x, y); return Q(g + k + par(p) + ' ' + MINUS + ' ' + par(q) + '의 값을 구하세요.', n(v), { t: 'num', expr: k + '*' + pA(p) + '-' + pA(q), vars, val: A(v) }); }
        const m = mono(R.int(2, 4), 1, 1), q = P([[R.nz(-4, 4), 1, 0], [R.nz(-4, 4), 0, 1]]), M = pMul(m, q), v = ev(q, x, y); return Q(g + par(M) + ' ÷ ' + pH(m) + '의 값을 구하세요.', n(v), { t: 'num', expr: pA(M) + '/' + pA(m), vars, val: A(v) });
      } },
      { id: 'brace', name: '여러 가지 괄호 풀기', lv: [3], gen(R) {
        const c = () => R.int(2, 6), p = P([[c(), 1, 0]]), q = P([[c(), 0, 1]]), r = P([[R.nz(-5, 5), 1, 0], [R.nz(-5, 5), 0, 1]]), o = R.pick(['+', '-']);
        const inner = o === '+' ? pAdd(q, r) : pSub(q, r), v = pSub(p, inner);
        return Q('간단히 하세요.<br>' + pH(p) + ' ' + MINUS + ' {' + pH(q) + MD.OPH[o] + par(r) + '}', pH(v), { t: 'poly', expr: pA(p) + '-(' + pA(q) + o + pA(r) + ')', val: pA(v) });
      } },
      { id: 'wrong', name: '잘못 계산한 식 바로잡기', lv: [2, 3], gen(R, d) {
        const t = () => (d === 2 ? P([[R.nz(-5, 5), 1, 0], [R.nz(-5, 5), 0, 1]]) : P([[R.nz(-4, 4), 2, 0], [R.nz(-5, 5), 1, 0], [R.nz(-6, 6), 0, 0]]));
        const B = t(), O = t(), plus = R.chance(0.5), W = plus ? pAdd(O, B) : pSub(O, B), V = plus ? pSub(O, B) : pAdd(O, B);
        return Q('어떤 식에서 ' + J(pH(B), '을', '를') + (plus ? ' 빼야 할 것을 잘못하여 더했더니 ' : ' 더해야 할 것을 잘못하여 뺐더니 ') + J(pH(W), '이', '가') + ' 되었어요. 바르게 계산한 식을 구하세요.', pH(V), { t: 'poly', expr: plus ? pA(W) + '-' + pA(B) + '-' + pA(B) : pA(W) + '+' + pA(B) + '+' + pA(B), val: pA(V) });
      } },
      { id: 'blank', name: '□ 안에 알맞은 다항식', lv: [2], gen(R) {
        const B = P([[R.nz(-6, 6), 1, 0], [R.nz(-6, 6), 0, 1]]), V = P([[R.nz(-6, 6), 1, 0], [R.nz(-6, 6), 0, 1]]), C = pSub(B, V);
        return Q('□ 안에 알맞은 식을 구하세요.<br>' + par(B) + ' ' + MINUS + ' (□) = ' + pH(C), pH(V), { t: 'poly', expr: pA(B) + '-' + pA(V), val: pA(C) });
      } },
      { id: 'shape', name: '도형에 활용하기', lv: [1, 2, 3], word: true, gen(R, d) {
        const t = () => P([[R.int(2, 6), 1, 0], [R.int(1, 6), 0, 1]]), w = t(), h = t(), k = R.int(0, d === 1 ? 1 : 3);
        if (k === 0) { const v = pScale(pAdd(w, h), 2); return Q('가로의 길이가 ' + pH(w) + ', 세로의 길이가 ' + pH(h) + '인 직사각형의 둘레의 길이를 구하세요.', pH(v), { t: 'poly', expr: pA(w) + '+' + pA(h) + '+' + pA(w) + '+' + pA(h), val: pA(v) }, rectSvg(plain(pH(w)), plain(pH(h)))); }
        if (k === 1) { let c, f; do { c = t(); f = ['1,0', '0,1'].every((z) => { const u = [w, h, c].map((q) => q.t[z].n).sort((x, y) => x - y); return u[0] + u[1] > u[2]; }); } while (!f && R.chance(0.99)); if (!f) return this.gen(R, d); const v = pAdd(pAdd(w, h), c); return Q('세 변의 길이가 ' + pH(w) + ', ' + pH(h) + ', ' + pH(c) + '인 삼각형 모양 화단의 둘레의 길이를 구하세요.', pH(v), { t: 'poly', expr: pA(w) + '+' + pA(h) + '+' + pA(c), val: pA(v) }); }
        const m = mono(R.int(2, 5), 1, 0);
        if (k === 2) { const S = pMul(m, h); return Q('넓이가 ' + pH(S) + '이고 가로의 길이가 ' + pH(m) + '인 직사각형의 세로의 길이를 구하세요.', pH(h), { t: 'poly', expr: pA(S) + '/' + pA(m), val: pA(h) }, rectSvg(plain(pH(m)), '?')); }
        const H = mono(R.int(1, 4) * 2, 1, 0), S = pScale(pMul(pAdd(w, h), H), F(1, 2)); return Q('윗변의 길이가 ' + pH(w) + ', 아랫변의 길이가 ' + pH(h) + ', 높이가 ' + pH(H) + '인 사다리꼴의 넓이를 구하세요.', pH(S), { t: 'poly', expr: '(' + pA(w) + '+' + pA(h) + ')*' + pA(H) + '/2', val: pA(S) });
      } },
    ],

    /* ===== 일차부등식 ===== */
    m21_ineq: [
      { id: 'calc', name: '일차부등식의 풀이', lv: [1, 2, 3], base: true },
      { id: 'which', name: '일차부등식 찾기', lv: [1], gen(R) {
        const a = () => R.nz(-5, 5), b = () => R.nz(-9, 9), o = () => ' ' + OPS[R.pick(['<', '>', '<=', '>='])] + ' ', L = (p, q) => pH(P([[p, 1, 0], [q, 0, 0]]));
        const I = [() => [L(a(), b()) + o() + n(b()), 1], () => { const p = a(); return [L(p, b()) + o() + L(nz(R, -5, 5, [p]), b()), 1]; }, () => { const p = a(), q = b(); return [L(p, q) + o() + L(p, nz(R, -9, 9, [q])), 0]; }, () => [pH(P([[1, 2, 0], [b(), 0, 0]])) + o() + L(a(), b()), 0], () => [L(a(), b()) + ' = ' + n(b()), 0], () => { const v = R.int(1, 5); return [n(v) + ' &lt; ' + n(v + R.int(1, 4)), 0]; }, () => [pH(P([[1, 2, 0], [a(), 1, 0]])) + o() + pH(P([[1, 2, 0], [b(), 0, 0]])), 1]];
        return pickAll(R, I, '다음 중 일차부등식인 것을 모두 고르세요.', (z, ok) => ({ t: 'firstorder', vars: 1, s: z.map((v) => v[0]), ok }));
      } },
      { id: 'express', name: '부등식으로 나타내기', lv: [1], gen(R) {
        const a = R.int(2, 6), b = R.int(2, 9), c = R.int(10, 30), o = R.pick([['보다 작아요', '<'], ['보다 커요', '>'], ['보다 작거나 같아요', '<='], ['보다 크거나 같아요', '>='], ['보다 크지 않아요', '<='], ['보다 작지 않아요', '>=']]), m = R.chance(0.5);
        return Q(X + '의 ' + a + '배에' + (m ? '서 ' + J(b, '을', '를') + ' 뺀' : ' ' + J(b, '을', '를') + ' 더한') + ' 수는 ' + c + o[0] + '. 부등식으로 나타내세요.', a + X + (m ? ' ' + MINUS + ' ' : ' + ') + b + ' ' + OPS[o[1]] + ' ' + c, { t: 'words', w: o[0], op: o[1] });
      } },
      { id: 'prop', name: '부등식의 성질', lv: [1, 2], gen(R, d) {
        const o = R.pick(['<', '>']), k = d === 1 ? R.nz(-6, 6) : R.pick([F(-1, 2), F(-2, 3), F(1, 3), F(-3, 4), -2, -5, 4]), c = d === 1 && R.chance(0.4) ? 0 : R.nz(-7, 7), s = fr(k).n > 0 ? o : FLIP[o];
        const side = (v) => { const kk = fr(k), h = Math.abs(kk.n) === 1 && kk.d === 1 ? '' : fH(F(Math.abs(kk.n), kk.d)); return (kk.n < 0 ? MINUS : '') + h + v + (c ? (c > 0 ? ' + ' + c : ' ' + MINUS + ' ' + -c) : ''); };
        return Q(a_ + ' ' + OPS[o] + ' ' + b_ + '일 때, ○ 안에 알맞은 부등호를 써넣으세요.<br>' + side(a_) + ' ○ ' + side(b_), OPS[s], { t: 'prop', o, k: A(k), c: String(c), s });
      } },
      { id: 'table', name: '주어진 수에서 해 찾기', lv: [1], gen(R) {
        for (;;) { const a = nz(R, -4, 4), b = R.nz(-6, 6), c = R.int(-8, 8), o = R.pick(['<', '>', '<=', '>=']), l = lin(a, b), v = [-2, -1, 0, 1, 2], ok = v.filter((x) => test1(a * x + b, o, c)); if (ok.length < 1 || ok.length > 4) continue;
          return Q(X + '의 값이 ' + v.map(n).join(', ') + '일 때, 부등식 ' + pH(l) + ' ' + OPS[o] + ' ' + n(c) + '의 해를 모두 구하세요.', ok.map(n).join(', '), { t: 'brute', vars: { x: [-2, 2] }, cond: [[pA(l), o, String(c)]], sols: ok.map((x) => [x]) }); }
      } },
      { id: 'line', name: '수직선에 나타낸 해', lv: [1], gen(R) { const k = R.int(-6, 6), o = R.pick(['<', '>', '<=', '>=']); return Q('수직선에 나타낸 ' + X + '의 값의 범위를 부등식으로 나타내세요.', X + ' ' + OPS[o] + ' ' + n(k), { t: 'ray', k, op: o }, rayLine(k, o)); } },
      { id: 'coef', name: '계수가 분수·소수인 부등식', lv: [2, 3], gen(R, d) {
        const o = R.pick(['<', '>', '<=', '>=']);
        for (;;) {
          const x = R.int(-9, 9);
          if (R.chance(0.5)) { // 소수
            const a = R.nz(-9, 9), c = R.nz(-9, 9); if (a === c) continue; const b = R.nz(-15, 15), e = (a - c) * x + b; if (!e || Math.abs(e) > 60) continue;
            const s = (p, q) => dl(p, 1, X) + (q > 0 ? ' + ' : ' ' + MINUS + ' ') + decStr(Math.abs(q), 1); return Q('부등식을 푸세요.<br>' + s(a, b) + ' ' + OPS[o] + ' ' + s(c, e), X + ' ' + OPS[a > c ? o : FLIP[o]] + ' ' + n(x), { t: 'ineq', lhs: a + '*x/10+' + A(b) + '/10', rhs: A(c) + '*x/10+' + A(e) + '/10', op: o, sop: a > c ? o : FLIP[o], k: String(x) });
          }
          const p = R.pick([2, 3, 4, 5]), q = R.pick([2, 3, 4, 6]); if (p === q) continue; const u = R.nz(-5, 5), k = sub(F(x + u, p), F(x, q)), sg = F(1, p).n * q - p > 0 ? 1 : -1; if (k.d !== 1 && d === 2) continue; if (k.d > 6) continue;
          const so = sg > 0 ? o : FLIP[o]; return Q('부등식을 푸세요.<br>' + fracH(X + (u > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(u), p) + ' ' + MINUS + ' ' + fracH(X, q) + ' ' + OPS[o] + ' ' + n(k), X + ' ' + OPS[so] + ' ' + n(x), { t: 'ineq', lhs: '(x+' + A(u) + ')/' + p + '-x/' + q, rhs: A(k), op: o, sop: so, k: String(x) });
        }
      } },
      { id: 'count', name: '자연수인 해의 개수', lv: [2, 3], gen(R, d) {
        for (;;) { const a = R.int(3, 7), c = R.int(1, a - 1), b = R.nz(-12, 12), e = R.int(1, 40), o = R.pick(['<', '<=']), ok = []; for (let x = 1; x < 60; x++) if (test1(a * x + b, o, c * x + e)) ok.push(x); if (ok.length < 2 || ok.length > 12) continue;
          const q = pH(lin(a, b)) + ' ' + OPS[o] + ' ' + pH(lin(c, e)), chk = { t: 'brute', vars: { x: [1, 60] }, cond: [[pA(lin(a, b)), o, pA(lin(c, e))]] };
          if (d === 3 && R.chance(0.5)) return Q('부등식 ' + J(q, '을', '를') + ' 만족하는 자연수 ' + X + '의 값의 합을 구하세요.', ok.reduce((s, z) => s + z, 0), Object.assign(chk, { sum: ok.reduce((s, z) => s + z, 0) }));
          return Q('부등식 ' + J(q, '을', '를') + ' 만족하는 자연수 ' + X + '의 개수를 구하세요.', ok.length + '개', Object.assign(chk, { count: ok.length })); }
      } },
      { id: 'param', name: '해가 주어졌을 때 상수 구하기', lv: [3], gen(R) {
        for (;;) { const a = nz(R, -6, 6), c = nz(R, -5, 5, [a]), k = R.int(-5, 5), e = R.nz(-9, 9), v = (a - c) * k - e, o = R.pick(['<', '>', '<=', '>=']); if (!v || Math.abs(v) > 20) continue; const so = a > c ? o : FLIP[o]; // ax − A? : ax − s < cx + e, s = v
          return Q('일차부등식 ' + pH(P([[a, 1, 0]])) + ' ' + MINUS + ' ' + a_ + ' ' + OPS[o] + ' ' + pH(lin(c, e)) + '의 해가 ' + X + ' ' + OPS[so] + ' ' + n(k) + '일 때, 상수 ' + a_ + '의 값을 구하세요.', n(v), { t: 'ineq', lhs: a + '*x-' + A(v), rhs: pA(lin(c, e)), op: o, sop: so, k: String(k) }); }
      } },
      { id: 'same', name: '두 부등식의 해가 같을 때', lv: [3], gen(R) {
        for (;;) { const a = R.int(2, 6), k = R.int(-4, 5), b = R.nz(-9, 9), c = R.int(2, 5), v = c * k + R.nz(-6, 6), e = v - c * k; if (a === c || !e) continue; // ax + b > r1 · cx + e > a
          return Q('두 일차부등식 ' + pH(lin(a, b)) + ' &gt; ' + J(n(a * k + b), '과', '와') + ' ' + pH(lin(c, e)) + ' &gt; ' + a_ + '의 해가 서로 같을 때, 상수 ' + a_ + '의 값을 구하세요.', n(v), { t: 'same', p: [pA(lin(a, b)), String(a * k + b)], q: [pA(lin(c, e)), String(v)] }); }
      } },
      { id: 'word', name: '일차부등식의 활용', lv: [1, 2, 3], word: true, gen(R, d) {
        const max = (l, o, r, v, more) => Object.assign({ t: 'brute', vars: { x: [0, 400] }, cond: [[l, o, r]], max: v }, more), min = (l, o, r, v, hi) => ({ t: 'brute', vars: { x: [0, hi || 400] }, cond: [[l, o, r]], min: v });
        for (;;) {
          const k = d === 1 ? R.int(0, 2) : d === 2 ? R.int(1, 6) : R.int(4, 10);
          if (k === 0) { const p = R.int(8, 25) * 100, q = R.pick([500, 1000, 1500, 2000]), v = R.int(4, 12), M = Math.ceil((p * v + q) / 1000) * 1000; if (p * (v + 1) + q <= M) continue; return Q('한 개에 ' + won(p) + '인 쿠키를 ' + won(q) + '짜리 상자 하나에 담아 사려고 해요. 전체 금액이 ' + won(M) + ' 이하가 되게 하려면 쿠키를 최대 몇 개까지 살 수 있나요?', v + '개', max(p + '*x+' + q, '<=', String(M), v)); }
          if (k === 1) { const p = R.int(5, 9) * 100, q = p + R.int(2, 8) * 100, N = R.int(10, 20), v = R.int(3, N - 3), M = Math.ceil((q * v + p * (N - v)) / 500) * 500; if (q * (v + 1) + p * (N - v - 1) <= M) continue; return Q('한 자루에 ' + won(p) + '인 연필과 ' + won(q) + '인 볼펜을 합하여 ' + N + '자루를 사려고 해요. 전체 금액이 ' + won(M) + ' 이하가 되게 하려면 볼펜은 최대 몇 자루까지 살 수 있나요?', v + '자루', max(q + '*x+' + p + '*(' + N + '-x)', '<=', String(M), v, { vars: { x: [0, N] } })); }
          if (k === 2) { const s = R.int(9, 40) * 3 + R.int(0, 2), v = Math.ceil(s / 3) - 1; return Q('연속하는 세 자연수의 합이 ' + s + '보다 작을 때, 이와 같은 수 중에서 가장 큰 세 자연수를 구하세요.', [v - 1, v, v + 1].join(', '), max('x-1+x+x+1', '<', String(s), v)); }
          if (k === 3) { const a = R.int(8, 20) * 100, df = R.int(2, 5) * 100, s = R.pick([2500, 3000, 4000]), v = Math.floor(s / df) + 1; return Q('집 앞 가게에서 한 권에 ' + won(a) + '인 공책이 할인점에서는 한 권에 ' + won(a - df) + '이에요. 할인점에 다녀오는 데 교통비가 ' + won(s) + ' 들 때, 공책을 몇 권 이상 살 경우 할인점에 가는 것이 유리한가요?', v + '권 이상', min((a - df) + '*x+' + s, '<', a + '*x', v)); }
          if (k === 4) { const a = R.int(2, 5) * 1000, b = a + R.int(1, 4) * 1000, B = R.int(1, 5) * 5000, A0 = B + R.int(2, 9) * 5000, v = Math.floor((A0 - B) / (b - a)) + 1; return Q('지금 언니의 통장에는 ' + won(A0) + ', 동생의 통장에는 ' + won(B) + '이 있어요. 다음 달부터 매달 언니는 ' + won(a) + '씩, 동생은 ' + won(b) + '씩 저금할 때, 동생의 저금액이 언니의 저금액보다 많아지는 것은 몇 개월 후부터인가요?', v + '개월 후', min(B + '+' + b + '*x', '>', A0 + '+' + a + '*x', v)); }
          if (k === 5) { const p = R.int(3, 12) * 1000, N = R.pick([20, 30, 40, 50]), c = R.pick([10, 20, 25, 30]), v = Math.floor(N * (100 - c) / 100) + 1; return Q('어느 전시관의 입장료는 한 사람당 ' + won(p) + '이고, ' + N + '명 이상의 단체는 ' + c + '% 할인해 줘요. ' + N + '명 미만인 단체는 몇 명 이상일 때 ' + N + '명의 단체 입장권을 사는 것이 유리한가요?', v + '명 이상', min(p + '*x', '>', p + '*' + N + '*' + (100 - c) + '/100', v)); }
          if (k === 6) { const a = R.int(3, 9), h = R.int(2, 6) * 2, v = R.int(a + 1, 16), S = (a + v) * h / 2; return Q('윗변의 길이가 ' + a + ' cm, 높이가 ' + h + ' cm인 사다리꼴의 넓이가 ' + S + ' cm² 이상일 때, 아랫변의 길이는 몇 cm 이상이어야 하나요?', v + ' cm 이상', { t: 'ineq', lhs: '(' + a + '+x)*' + h + '/2', rhs: String(S), op: '>=', sop: '>=', k: String(v) }); }
          if (k === 7 || k === 8) { const [u, w, t, tv, v] = R.pick([[2, 3, '2시간 30분', '5/2', 3], [4, 6, '1시간 40분', '5/3', 4], [3, 6, '1시간 30분', '3/2', 3], [3, 6, '2시간', '2', 4], [2, 4, '1시간 30분', '3/2', 2], [3, 4, '3시간 30분', '7/2', 6], [2, 3, '3시간 20분', '10/3', 4], [4, 5, '2시간 15분', '9/4', 5]]); return Q('산책로를 갈 때는 시속 ' + w + ' km로 걷고, 올 때는 같은 길을 시속 ' + u + ' km로 걸어서 전체 ' + t + ' 이내에 돌아오려고 해요. 최대 몇 km 떨어진 곳까지 갔다 올 수 있나요?', v + ' km', { t: 'ineq', lhs: 'x/' + w + '+x/' + u, rhs: tv, op: '<=', sop: '<=', k: String(v) }); }
          if (k === 9) { const a = R.int(6, 15), b = R.int(3, a - 1), W = R.int(2, 6) * 100; if (W * (a - b) % b) continue; const v = W * (a - b) / b; return Q(a + '%의 소금물 ' + W + ' g에 물을 더 넣어 농도를 ' + b + '% 이하로 만들려고 해요. 물을 몇 g 이상 넣어야 하나요?', v + ' g 이상', { t: 'ineq', lhs: W * a + '/100', rhs: b + '/100*(' + W + '+x)', op: '<=', sop: '>=', k: String(v) }); }
          const [m, r, v] = R.pick([[150, 20, 20], [150, 5, 30], [140, 5, 25], [160, 12, 30], [120, 8, 10], [150, 35, 10], [130, 4, 20], [200, 40, 30]]), c = R.int(2, 9) * 1000, s = c * m / 100; return Q('원가가 ' + won(c) + '인 물건에 정가를 ' + won(s) + '으로 붙였어요. 정가에서 할인하여 팔아서 원가의 ' + r + '% 이상의 이익을 얻으려면 정가에서 최대 몇 %까지 할인할 수 있나요?', v + '%', { t: 'ineq', lhs: s + '*(100-x)/100', rhs: c + '*' + (100 + r) + '/100', op: '>=', sop: '<=', k: String(v) });
        }
      } },
    ],

    /* ===== 연립일차방정식 ===== */
    m21_system: [
      { id: 'calc', name: '연립방정식의 풀이', lv: [1, 2, 3], base: true },
      { id: 'which', name: '미지수가 2개인 일차방정식 찾기', lv: [1], gen(R) {
        const a = () => R.nz(-5, 5), b = () => R.nz(-9, 9), E = (p, q, r) => pH(P([[p, 1, 0], [q, 0, 1], [r, 0, 0]]));
        const I = [() => [E(a(), a(), 0) + ' = ' + n(b()), 1], () => [E(a(), a(), b()) + ' = 0', 1], () => [Y + ' = ' + pH(P([[a(), 1, 0], [b(), 0, 0]])), 1], () => [E(a(), a(), b()), 0], () => [pH(P([[1, 2, 0], [a(), 0, 1]])) + ' = ' + n(b()), 0], () => { const p = a(); return [E(p, a(), 0) + ' = ' + pH(P([[p, 1, 0], [b(), 0, 0]])), 0]; }, () => [pH(P([[a(), 1, 0], [b(), 0, 0]])) + ' = 0', 0]];
        return pickAll(R, I, '다음 중 미지수가 2개인 일차방정식을 모두 고르세요.', (z, ok) => ({ t: 'firstorder', vars: 2, s: z.map((v) => v[0]), ok }));
      } },
      { id: 'natural', name: '자연수인 해 모두 찾기', lv: [1], gen(R) {
        for (;;) { const a = R.int(1, 4), b = R.int(1, 4), c = R.int(6, 18), s = []; if (a === b && a > 1) continue; for (let x = 1; x < 20; x++) for (let y = 1; y < 20; y++) if (a * x + b * y === c) s.push([x, y]); if (s.length < 2 || s.length > 4) continue;
          return Q(X + ', ' + Y + '가 자연수일 때, 일차방정식 ' + e2(a, b, c) + '의 해를 순서쌍으로 모두 나타내세요.', s.map((p) => pt(p[0], p[1])).join(', '), { t: 'brute', vars: { x: [1, 30], y: [1, 30] }, cond: [[a + '*x+' + b + '*y', '=', String(c)]], sols: s }); }
      } },
      { id: 'point', name: '해가 될 때 상수 구하기', lv: [1, 2], gen(R, d) {
        for (;;) { const x = nz(R, -5, 5), y = nz(R, -5, 5), v = R.nz(-6, 6), b = R.nz(-6, 6), c = v * x + b * y;
          if (d === 1) return Q('순서쌍 ' + J(pt(x, y), '이', '가') + ' 일차방정식 ' + a_ + X + (b > 0 ? ' + ' : ' ' + MINUS + ' ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + Y + ' = ' + n(c) + '의 해일 때, 상수 ' + a_ + '의 값을 구하세요.', n(v), claims([A(v) + '*' + A(x) + '+' + A(b) + '*' + A(y), '=', A(c)]));
          const w = R.nz(-6, 6), p = R.nz(-5, 5), e = p * x + w * y; if (v === w) continue; // ax + by = c, px + b y = e
          return Q('연립방정식 ' + sysH(a_ + X + (b > 0 ? ' + ' : ' ' + MINUS + ' ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + Y + ' = ' + n(c), pH(P([[p, 1, 0]])) + ' + ' + b_ + Y + ' = ' + n(e)) + '의 해가 ' + X + ' = ' + n(x) + ', ' + Y + ' = ' + n(y) + '일 때, 상수 ' + a_ + ', ' + b_ + '의 값을 각각 구하세요.', a_ + ' = ' + n(v) + ', ' + b_ + ' = ' + n(w), claims([A(v) + '*' + A(x) + '+' + A(b) + '*' + A(y), '=', A(c)], [A(p) + '*' + A(x) + '+' + A(w) + '*' + A(y), '=', A(e)])); }
      } },
      { id: 'decimal', name: '계수가 소수·분수인 연립방정식', lv: [2, 3], gen(R) {
        for (;;) { const x = R.int(-6, 6), y = R.int(-6, 6), a = R.nz(-6, 6), b = R.nz(-6, 6), c = R.nz(-5, 5), e = R.nz(-5, 5), p = R.pick([2, 3, 4, 6]), q = R.pick([2, 3, 4, 6]); if (p === q) continue; const r = add(F(c * x, p), F(e * y, q)); if (r.d > 1 || gcd(c, p) > 1 || gcd(e, q) > 1) continue; if (F(a, 1).n * F(e, q).n * p - F(c, p).n * b * q === 0) continue; if (sub(mul(a, F(e, q)), mul(b, F(c, p))).n === 0) continue;
          const f = (s, t, V, first) => (s < 0 ? (first ? MINUS : ' ' + MINUS + ' ') : (first ? '' : ' + ')) + fH(F(Math.abs(s), t)) + V, l1 = dl(a, 1, X) + (b > 0 ? ' + ' : ' ' + MINUS + ' ') + dl(Math.abs(b), 1, Y) + ' = ' + decStr(a * x + b * y, 1).replace('-', MINUS), l2 = f(c, p, X, true) + f(e, q, Y) + ' = ' + n(r);
          return Q('연립방정식을 푸세요.<br>' + sysH(l1, l2), X + ' = ' + n(x) + ', ' + Y + ' = ' + n(y), { t: 'sys', eqs: [[A(a) + '*x/10+' + A(b) + '*y/10', A(a * x + b * y) + '/10'], [A(c) + '*x/' + p + '+' + A(e) + '*y/' + q, A(r)]], x: String(x), y: String(y) }); }
      } },
      { id: 'abc', name: 'A = B = C 꼴의 방정식', lv: [2, 3], gen(R) {
        for (;;) { const x = R.int(-5, 5), y = R.int(-5, 5), a = R.nz(-5, 5), b = R.nz(-5, 5), c = R.nz(-5, 5), e = R.nz(-5, 5); if (a * e - b * c === 0) continue; const v = a * x + b * y, k = v - c * x - e * y; if (!v || Math.abs(v) > 25 || Math.abs(k) > 15) continue; const q = P([[c, 1, 0], [e, 0, 1], [k, 0, 0]]), p = P([[a, 1, 0], [b, 0, 1]]);
          return Q('방정식을 푸세요.<br>' + pH(p) + ' = ' + pH(q) + ' = ' + n(v), X + ' = ' + n(x) + ', ' + Y + ' = ' + n(y), { t: 'sys', eqs: [[pA(p), A(v)], [pA(q), A(v)]], x: String(x), y: String(y) }); }
      } },
      { id: 'relation', name: '해의 조건이 주어질 때', lv: [3], gen(R) {
        for (;;) { const x = nz(R, -4, 4), k = R.int(2, 4), y = k * x, a = R.nz(-5, 5), b = R.nz(-5, 5), c = R.nz(-5, 5), e = R.nz(-5, 5), v = c * x + e * y; if (!v || a * x + b * y === 0 || a * e - b * c === 0 || Math.abs(v) > 40) continue;
          return Q('연립방정식 ' + sysH(e2(a, b, a * x + b * y), pH(P([[c, 1, 0], [e, 0, 1]])) + ' = ' + a_) + '를 만족하는 ' + Y + '의 값이 ' + X + '의 값의 ' + k + '배일 때, 상수 ' + a_ + '의 값을 구하세요.', n(v), { t: 'sys', eqs: [[a + '*x+' + A(b) + '*y', A(a * x + b * y)], ['y', k + '*x'], [c + '*x+' + A(e) + '*y', A(v)]], x: String(x), y: String(y) }); }
      } },
      { id: 'number', name: '해가 없거나 무수히 많을 조건', lv: [3], gen(R) {
        const a = R.nz(-4, 4), b = R.nz(-5, 5), c = R.nz(-6, 6), k = R.pick([2, 3, -2, -3]);
        if (R.chance(0.5)) return Q('연립방정식 ' + sysH(e2(a, b, c), a_ + X + (b * k > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(b * k) + Y + ' = ' + n(c * k)) + '의 해가 무수히 많을 때, 상수 ' + a_ + '의 값을 구하세요.', n(a * k), { t: 'lines', p: [a, b, c], q: [a * k, b * k, c * k], rel: 'same' });
        let e; do { e = R.nz(-9, 9); } while (e === c * k); return Q('연립방정식 ' + sysH(e2(a, b, c), a_ + X + (b * k > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(b * k) + Y + ' = ' + n(e)) + '의 해가 없을 때, 상수 ' + a_ + '의 값을 구하세요.', n(a * k), { t: 'lines', p: [a, b, c], q: [a * k, b * k, e], rel: 'none' });
      } },
      { id: 'word', name: '연립방정식의 활용', lv: [1, 2, 3], word: true, gen(R, d) {
        const S = (x, y, ...eqs) => ({ t: 'sys', eqs, x: A(x), y: A(y) });
        for (;;) {
          const k = d === 1 ? R.int(0, 2) : d === 2 ? R.int(2, 6) : R.int(5, 10);
          if (k === 0) { const a = R.int(4, 9) * 100, b = a + R.int(2, 9) * 100, x = R.int(3, 9), y = R.int(2, 8); if (x === y) continue; return Q('한 개에 ' + won(a) + '인 사과와 한 개에 ' + won(b) + '인 배를 합하여 ' + (x + y) + '개를 사고 ' + won(a * x + b * y) + '을 냈어요. 사과와 배를 각각 몇 개 샀나요?', '사과 ' + x + '개, 배 ' + y + '개', S(x, y, ['x+y', String(x + y)], [a + '*x+' + b + '*y', String(a * x + b * y)])); }
          if (k === 1) { const x = R.int(4, 15), y = R.int(3, 14); return Q('농장에 닭과 토끼가 모두 ' + (x + y) + '마리 있고, 다리의 수를 세어 보니 모두 ' + (2 * x + 4 * y) + '개예요. 닭과 토끼는 각각 몇 마리인가요?', '닭 ' + x + '마리, 토끼 ' + y + '마리', S(x, y, ['x+y', String(x + y)], ['2*x+4*y', String(2 * x + 4 * y)])); }
          if (k === 2) { const y = R.int(4, 12), m = R.int(1, 5), x = 2 * y - m; if (x <= y) continue; return Q('둘레의 길이가 ' + 2 * (x + y) + ' cm인 직사각형이 있어요. 가로의 길이가 세로의 길이의 2배보다 ' + m + ' cm 짧을 때, 가로와 세로의 길이를 각각 구하세요.', '가로 ' + x + ' cm, 세로 ' + y + ' cm', S(x, y, ['2*(x+y)', String(2 * (x + y))], ['x', '2*y-' + m])); }
          if (k === 3) { const x = R.int(1, 8), y = R.int(x + 1, 9); return Q('두 자리 자연수가 있어요. 각 자리의 숫자의 합은 ' + (x + y) + '이고, 십의 자리와 일의 자리의 숫자를 바꾼 수는 처음 수보다 ' + 9 * (y - x) + '만큼 커요. 처음 수를 구하세요.', 10 * x + y, S(x, y, ['x+y', String(x + y)], ['10*y+x', '10*x+y+' + 9 * (y - x)])); }
          if (k === 4) { const y = R.int(8, 16), t = R.int(2, 12), m = R.pick([2, 3]), x = m * (y + t) - t; if (x - y < 22 || x > 58) continue; return Q('현재 어머니와 아들의 나이의 합은 ' + (x + y) + '세이고, ' + t + '년 후에는 어머니의 나이가 아들의 나이의 ' + m + '배가 돼요. 현재 어머니와 아들의 나이를 각각 구하세요.', '어머니 ' + x + '세, 아들 ' + y + '세', S(x, y, ['x+y', String(x + y)], ['x+' + t, m + '*(y+' + t + ')'])); }
          if (k === 5) { const u = R.pick([2, 3]), w = u + R.pick([1, 2]), h1 = R.int(1, 3), h2 = R.int(1, 2), x = u * h1, y = w * h2; return Q('등산을 하는데 올라갈 때는 시속 ' + u + ' km로 걷고, 내려올 때는 다른 길로 시속 ' + w + ' km로 걸었어요. 전체 걸은 거리는 ' + (x + y) + ' km이고 모두 ' + (h1 + h2) + '시간이 걸렸을 때, 올라간 거리와 내려온 거리를 각각 구하세요.', '올라간 거리 ' + x + ' km, 내려온 거리 ' + y + ' km', S(x, y, ['x+y', String(x + y)], ['x/' + u + '+y/' + w, String(h1 + h2)])); }
          if (k === 6) { const x = R.int(6, 14), y = R.int(4, 12); if (3 * x - y < 1 || 3 * y - x < 1) continue; return Q('민수와 지혜가 가위바위보를 하여 이긴 사람은 3계단씩 올라가고 진 사람은 1계단씩 내려가기로 했어요. 처음보다 민수는 ' + (3 * x - y) + '계단, 지혜는 ' + (3 * y - x) + '계단 올라가 있을 때, 민수가 이긴 횟수를 구하세요. (비긴 경우는 없어요.)', x + '번', S(x, y, ['3*x-y', String(3 * x - y)], ['3*y-x', String(3 * y - x)])); }
          if (k === 7 || k === 8) { const p = R.int(3, 8), q = p + R.int(3, 8), x = R.int(1, 5) * 100, y = R.int(1, 5) * 100, r = F(p * x + q * y, x + y); if (r.d !== 1 || x === y) continue; return Q(p + '%의 소금물과 ' + q + '%의 소금물을 섞어서 ' + r.n + '%의 소금물 ' + (x + y) + ' g을 만들었어요. 섞은 두 소금물의 양을 각각 구하세요.', p + '%의 소금물 ' + x + ' g, ' + q + '%의 소금물 ' + y + ' g', S(x, y, ['x+y', String(x + y)], [p + '/100*x+' + q + '/100*y', r.n + '/100*' + (x + y)])); }
          if (k === 9) { const p = R.pick([4, 5, 6, 8, 10]), q = R.pick([3, 4, 5, 10]), x = R.int(3, 8) * 50, y = R.int(3, 8) * 50, e = F(p * x - q * y, 100); if ((p * x) % 100 || (q * y) % 100 || e.n === 0) continue; return Q('어느 학교의 작년 학생 수는 ' + (x + y) + '명이었어요. 올해는 작년에 비해 남학생은 ' + p + '% 늘고 여학생은 ' + q + '% 줄어서 전체 학생이 ' + Math.abs(e.n) + '명 ' + (e.n > 0 ? '늘었어요' : '줄었어요') + '. 작년 남학생 수와 여학생 수를 각각 구하세요.', '남학생 ' + x + '명, 여학생 ' + y + '명', S(x, y, ['x+y', String(x + y)], [p + '/100*x-' + q + '/100*y', A(e)])); }
          const [p, q, t, m, z] = R.pick([[3, 6, 2, 1, 4], [6, 3, 2, 4, 1], [6, 12, 4, 2, 8], [6, 12, 4, 3, 6], [10, 15, 6, 4, 9], [15, 10, 6, 3, 8], [12, 6, 4, 6, 3], [12, 4, 3, 6, 2], [20, 30, 12, 10, 15]]); return Q('어떤 일을 준호와 수아가 함께 하면 ' + t + '일이 걸리고, 준호가 ' + m + '일 동안 한 다음 나머지를 수아가 ' + z + '일 동안 하면 끝나요. 이 일을 준호가 혼자 하면 며칠이 걸리나요?', p + '일', S(F(1, p), F(1, q), [t + '*(x+y)', '1'], [m + '*x+' + z + '*y', '1']));
        }
      } },
    ],

    /* ===== 일차함수와 그래프 ===== */
    m21_func: [
      { id: 'isfunc', name: '함수인지 알아보기', lv: [1], gen(R) {
        const k = R.int(3, 9), won = R.int(3, 12) * 100, I = FUNCS.map((f) => () => [f[0].replace('{k}', k).replace('{won}', won).replace(/x/g, X).replace(/y/g, Y), f[1]]);
        return pickAll(R, I, '다음 중 ' + Y + '가 ' + X + '의 함수인 것을 모두 고르세요.', (z, ok) => ({ t: 'isfunc', s: z.map((v) => v[0]), ok }));
      } },
      { id: 'value', name: '함숫값 구하기', lv: [1, 2], gen(R, d) {
        const a = nz(R, -6, 6), b = R.nz(-9, 9), x = R.int(-5, 5), f = lin(a, b), y = a * x + b;
        if (d === 1) return Q('함수 <i>f</i>(' + X + ') = ' + pH(f) + '에 대하여 <i>f</i>(' + n(x) + ')의 값을 구하세요.', n(y), { t: 'num', expr: pA(f), vars: { x: A(x) }, val: A(y) });
        return Q('함수 <i>f</i>(' + X + ') = ' + a_ + X + (b > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(b) + '에 대하여 <i>f</i>(' + n(x || 1) + ') = ' + n(a * (x || 1) + b) + '일 때, 상수 ' + a_ + '의 값을 구하세요.', n(a), claims([A(a) + '*' + A(x || 1) + '+' + A(b), '=', A(a * (x || 1) + b)]));
      } },
      { id: 'which', name: '일차함수 찾기', lv: [1], gen(R) {
        const a = () => R.nz(-5, 5), b = () => R.nz(-7, 7), I = [() => [fy(a(), b()), 1], () => [Y + ' = ' + n(b()), 0], () => [Y + ' = ' + fracH(R.int(2, 9), X), 0], () => [Y + ' = ' + pH(P([[a(), 2, 0], [b(), 0, 0]])), 0], () => [Y + ' = ' + pH(P([[F(R.pick([1, -1, 3]), R.pick([2, 4, 5])), 1, 0]])), 1], () => [Y + ' = ' + fracH(X + ' + ' + R.int(1, 8), R.int(2, 5)), 1], () => { const k = R.int(2, 5); return [Y + ' = ' + k + X + ' ' + MINUS + ' ' + k + '(' + X + ' + ' + R.int(1, 4) + ')', 0]; }];
        for (;;) { const s = R.shuffle(I).slice(0, 5).map((f) => f()), ok = s.map((z, i) => (z[1] ? i : -1)).filter((i) => i >= 0); if (ok.length < 2) continue; return Q(Y + '가 ' + X + '에 대한 일차함수인 것을 모두 고르세요.' + list(s.map((z) => z[0])), ok.map((i) => CIR[i]).join(', '), { t: 'linear', s: s.map((z) => z[0]), ok }); }
      } },
      { id: 'shift', name: '그래프의 평행이동', lv: [1, 2, 3], gen(R, d) {
        const a = nz(R, -6, 6), b = d === 1 ? 0 : R.nz(-7, 7), k = nz(R, -8, 8, [-b]), h = '일차함수 ' + fy(a, b) + '의 그래프를 ' + Y + '축의 방향으로 ', sh = (v, x) => ({ t: 'shift', a, b, k: v, x });
        if (d < 3) return Q(h + n(k) + '만큼 평행이동한 그래프가 나타내는 일차함수의 식을 구하세요.', fy(a, b + k), Object.assign(sh(k), { to: pA(lin(a, b + k)) }));
        const x = nz(R, -4, 4), y = a * x + b + k; if (R.chance(0.5)) return Q(h + n(k) + '만큼 평행이동한 그래프가 점 (' + n(x) + ', ' + k_ + ')를 지날 때, ' + k_ + '의 값을 구하세요.', n(y), Object.assign(sh(k, x), { y }));
        return Q(h + k_ + '만큼 평행이동하였더니 점 ' + J(pt(x, y), '을', '를') + ' 지났어요. ' + k_ + '의 값을 구하세요.', n(k), Object.assign(sh(k, x), { y }));
      } },
      { id: 'onpoint', name: '그래프 위의 점', lv: [1, 2], gen(R, d) {
        const a = nz(R, -5, 5), b = R.nz(-7, 7), x = nz(R, -5, 5), y = a * x + b;
        if (d === 1 || R.chance(0.5)) return Q('점 (' + n(x) + ', ' + k_ + ')가 일차함수 ' + fy(a, b) + '의 그래프 위의 점일 때, ' + k_ + '의 값을 구하세요.', n(y), claims([A(y), '=', A(a) + '*' + A(x) + '+' + A(b)]));
        return Q('점 (' + k_ + ', ' + J(n(y) + ')', '이', '가') + ' 일차함수 ' + fy(a, b) + '의 그래프 위의 점일 때, ' + k_ + '의 값을 구하세요.', n(x), claims([A(y), '=', A(a) + '*' + A(x) + '+' + A(b)]));
      } },
      { id: 'icept', name: 'x절편과 y절편', lv: [1, 2], gen(R, d) {
        const a = d === 1 ? nz(R, -5, 5) : F(R.nz(-5, 5), R.pick([2, 3, 4])), p = nz(R, -6, 6), b = mul(a, -p); if (d === 2 && b.d > 1) return this.gen(R, d);
        return Q('일차함수 ' + fy(a, b) + '의 그래프의 ' + X + '절편과 ' + Y + '절편을 각각 구하세요.', X + '절편 ' + n(p) + ', ' + Y + '절편 ' + n(b), claims([A(a) + '*' + A(p) + '+' + A(b), '=', '0'], [A(a) + '*0+' + A(b), '=', A(b)]));
      } },
      { id: 'slope', name: '두 점을 지나는 직선의 기울기', lv: [1, 2], gen(R, d) {
        const x1 = R.int(-5, 4), x2 = R.int(x1 + 1, 6), a = d === 1 ? nz(R, -4, 4) : F(R.nz(-7, 7), x2 - x1), y1 = R.int(-6, 6), y2 = add(y1, mul(a, x2 - x1));
        return Q('두 점 ' + pt(x1, y1) + ', ' + J(pt(x2, y2), '을', '를') + ' 지나는 일차함수의 그래프의 기울기를 구하세요.', n(a), claims([A(a) + '*(' + A(x2) + '-' + A(x1) + ')', '=', A(y2) + '-' + A(y1)]));
      } },
      { id: 'change', name: '기울기와 증가량', lv: [1, 2], gen(R, d) {
        const a = d === 1 ? nz(R, -6, 6) : F(R.nz(-5, 5), R.pick([2, 3])), dx = R.int(1, 4) * fr(a).d, dy = mul(a, dx), b = R.nz(-6, 6);
        if (R.chance(0.5)) return Q('일차함수 ' + fy(a, b) + '의 그래프에서 ' + X + '의 값이 ' + dx + '만큼 증가할 때, ' + Y + '의 값의 증가량을 구하세요.', n(dy), claims([A(a) + '*(1+' + dx + ')+' + A(b) + '-(' + A(a) + '*1+' + A(b) + ')', '=', A(dy)]));
        return Q(X + '의 값이 ' + dx + '만큼 증가할 때 ' + Y + '의 값이 ' + (dy.n > 0 ? n(dy) + '만큼 증가' : n(mul(dy, -1)) + '만큼 감소') + '하는 일차함수의 그래프의 기울기를 구하세요.', n(a), claims([A(a) + '*' + dx, '=', A(dy)]));
      } },
      { id: 'read', name: '그래프 보고 답하기', lv: [1, 2, 3], gen(R, d) {
        for (;;) {
          const p = nz(R, -4, 4), b = nz(R, -4, 4), a = F(-b, p); if (d === 1 && a.d > 1) continue;
          const fig = plane({ lines: [{ a, b }], pts: [{ x: p, y: 0, lab: n2(p), dy: p === -1 ? -10 : 11, dx: 0 }, { x: 0, y: b, lab: n2(b), dx: b === -1 ? 12 : -11, dy: 0 }], label: '일차함수의 그래프' }), c = { t: 'graph', pts: [[p, 0], [0, b]], a: A(a), b: A(b) };
          if (d === 1) return Q('그림과 같은 일차함수의 그래프의 기울기, ' + X + '절편, ' + Y + '절편을 각각 구하세요.', '기울기 ' + n(a) + ', ' + X + '절편 ' + n(p) + ', ' + Y + '절편 ' + n(b), c, fig);
          if (d === 2) return Q('그림과 같은 직선을 그래프로 하는 일차함수의 식을 구하세요.', fy(a, b), c, fig);
          const x = 2 * p; return Q('그림과 같은 일차함수의 그래프가 점 (' + n(x) + ', ' + k_ + ')를 지날 때, ' + k_ + '의 값을 구하세요.', n(add(mul(a, x), b)), Object.assign(c, { at: [String(x), A(add(mul(a, x), b))] }), fig);
        }
      } },
      { id: 'sign', name: 'a, b의 부호와 지나는 사분면', lv: [2, 3], gen(R, d) {
        const a = R.sign(), b = R.sign(), s = (v, c) => c + ' ' + (v > 0 ? '&gt;' : '&lt;') + ' 0', qs = [1, 2, 3, 4].filter((q) => { const [X1, Y1] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q - 1]; return (a * X1 > 0 && true) === (Y1 > 0) || b === Y1; });
        const no = [1, 2, 3, 4].find((q) => !qs.includes(q)), chk = { t: 'quadrant', a, b, no };
        if (d === 2) return Q(s(a, a_) + ', ' + s(b, b_) + '일 때, 일차함수 ' + Y + ' = ' + a_ + X + ' + ' + b_ + '의 그래프가 지나지 않는 사분면을 구하세요.', '제' + no + '사분면', chk);
        return Q('일차함수 ' + Y + ' = ' + a_ + X + ' + ' + b_ + '의 그래프가 제' + no + '사분면을 지나지 않을 때, 상수 ' + a_ + ', ' + b_ + '의 부호를 각각 정하세요. (단, ' + b_ + ' ≠ 0)', s(a, a_) + ', ' + s(b, b_), chk);
      } },
      { id: 'parallel', name: '두 그래프의 평행과 일치', lv: [2, 3], gen(R, d) {
        const a = nz(R, -6, 6), b = R.nz(-7, 7), c = nz(R, -7, 7, [b]);
        if (d === 2) return Q('두 일차함수 ' + J(fy(a, b), '과', '와') + ' ' + Y + ' = ' + a_ + X + (c > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(c) + '의 그래프가 서로 평행할 때, 상수 ' + a_ + '의 값을 구하세요.', n(a), { t: 'lines', p: [a, -1, -b], q: [a, -1, -c], rel: 'none' });
        const k = R.int(2, 3); return Q('두 일차함수 ' + Y + ' = ' + k + a_ + X + ' + ' + b_ + '와 ' + fy(a * k, b) + '의 그래프가 일치할 때, 상수 ' + a_ + ', ' + b_ + '의 값을 각각 구하세요.', a_ + ' = ' + n(a) + ', ' + b_ + ' = ' + n(b), { t: 'lines', p: [k * a, -1, -b], q: [a * k, -1, -b], rel: 'same' });
      } },
      { id: 'find', name: '일차함수의 식 구하기', lv: [2, 3], gen(R, d) {
        for (;;) {
          const k = R.int(0, 3), a = d === 2 ? nz(R, -5, 5) : F(R.nz(-5, 5), R.pick([1, 2, 3])), b = R.nz(-7, 7), x1 = R.int(-4, 3), x2 = R.int(x1 + 1, 6), y = (x) => add(mul(a, x), b), f = fy(a, b), on = (x) => [A(a) + '*' + A(x) + '+' + A(b), '=', A(y(x))];
          if (k === 0) return Q('기울기가 ' + n(a) + '이고 ' + Y + '절편이 ' + n(b) + '인 직선을 그래프로 하는 일차함수의 식을 구하세요.', f, { t: 'graph', pts: [[0, b], [fr(a).d, fr(a).n + b]], a: A(a), b: A(b) });
          if (y(x1).d > 1 || y(x2).d > 1 || x1 === 0) continue;
          if (k === 1) return Q('기울기가 ' + n(a) + '이고 점 ' + J(pt(x1, y(x1)), '을', '를') + ' 지나는 직선을 그래프로 하는 일차함수의 식을 구하세요.', f, claims(on(x1)));
          if (k === 2) return Q('두 점 ' + pt(x1, y(x1)) + ', ' + J(pt(x2, y(x2)), '을', '를') + ' 지나는 직선을 그래프로 하는 일차함수의 식을 구하세요.', f, claims(on(x1), on(x2)));
          const p = div(mul(b, -1), a); if (p.d > 1) continue; return Q(X + '절편이 ' + n(p) + ', ' + Y + '절편이 ' + n(b) + '인 직선을 그래프로 하는 일차함수의 식을 구하세요.', f, claims([A(a) + '*' + A(p) + '+' + A(b), '=', '0']));
        }
      } },
      { id: 'three', name: '한 직선 위의 세 점', lv: [3], gen(R) {
        const a = nz(R, -4, 4), b = R.int(-6, 6), xs = R.shuffle([-4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 3), y = (x) => a * x + b, v = y(xs[2]);
        return Q('세 점 ' + pt(xs[0], y(xs[0])) + ', ' + pt(xs[1], y(xs[1])) + ', (' + n(xs[2]) + ', ' + k_ + ')가 한 직선 위에 있을 때, ' + k_ + '의 값을 구하세요.', n(v), claims(['(' + A(y(xs[1])) + '-' + A(y(xs[0])) + ')*(' + A(xs[2]) + '-' + A(xs[0]) + ')', '=', '(' + A(v) + '-' + A(y(xs[0])) + ')*(' + A(xs[1]) + '-' + A(xs[0]) + ')']));
      } },
      { id: 'area', name: '그래프와 좌표축으로 둘러싸인 넓이', lv: [3], gen(R) {
        for (;;) { const p = nz(R, -6, 6), b = nz(R, -6, 6), a = F(-b, p), S = F(Math.abs(p * b), 2);
          return Q('일차함수 ' + fy(a, b) + '의 그래프와 ' + X + '축, ' + Y + '축으로 둘러싸인 도형의 넓이를 구하세요.', n(S), { t: 'shoelace', pts: [[0, 0], [p, 0], [0, b]], on: [[A(a), A(b), 1, 2]], val: A(S) }, plane({ x0: Math.min(-2, p - 1), x1: Math.max(2, p + 1), y0: Math.min(-2, b - 1), y1: Math.max(2, b + 1), lines: [{ a, b }], fill: [[0, 0], [p, 0], [0, b]], label: '일차함수의 그래프와 좌표축' })); }
      } },
      { id: 'word', name: '일차함수의 활용', lv: [1, 2, 3], word: true, gen(R, d) {
        const D = (v, p) => decStr(v, p), F1 = (a, b, x, y, sg) => ({ t: 'rate', a, b, x: String(x), y: A(y), sg });
        for (;;) {
          const k = d === 1 ? R.int(0, 2) : R.int(0, 5), back = d > 1 && R.chance(0.6);
          if (k === 0) { const L0 = R.int(15, 30), r = R.int(1, 5), t = R.int(2, 12) * 5, y = L0 * 10 - r * t; if (y <= 0 || y % 10) continue; const h = '길이가 ' + L0 + ' cm인 양초에 불을 붙이면 1분에 ' + D(r, 1) + ' cm씩 짧아져요. 불을 붙인 지 ' + X + '분 후의 양초의 길이를 ' + Y + ' cm라 할 때, '; const f = Y + ' = ' + L0 + ' ' + MINUS + ' ' + D(r, 1) + X; return back ? Q(h + '양초의 길이가 ' + y / 10 + ' cm가 되는 것은 불을 붙인 지 몇 분 후인가요?', t + '분 후', F1(-r + '/10', L0, t, y / 10)) : Q(h + Y + '를 ' + X + '에 대한 식으로 나타내고, ' + t + '분 후의 양초의 길이를 구하세요.', f + ', ' + y / 10 + ' cm', F1(-r + '/10', L0, t, y / 10)); }
          if (k === 1) { const V = R.int(10, 40), r = R.int(2, 6), t = R.int(3, 15), y = V + r * t, h = V + ' L의 물이 들어 있는 물탱크에 1분에 ' + r + ' L씩 물을 넣어요. ' + X + '분 후 물의 양을 ' + Y + ' L라 할 때, '; return back ? Q(h + '물의 양이 ' + y + ' L가 되는 것은 몇 분 후인가요?', t + '분 후', F1(String(r), V, t, y)) : Q(h + Y + '를 ' + X + '에 대한 식으로 나타내고, ' + t + '분 후 물의 양을 구하세요.', Y + ' = ' + V + ' + ' + r + X + ', ' + y + ' L', F1(String(r), V, t, y)); }
          if (k === 2) { const L0 = R.int(10, 25), r = R.int(2, 6), t = R.int(1, 6) * 5, y = L0 * 10 + r * t; if (y % 10) continue; const h = '길이가 ' + L0 + ' cm인 용수철에 1 g짜리 추를 매달 때마다 길이가 ' + D(r, 1) + ' cm씩 늘어나요. '; return back ? Q(h + '용수철의 길이가 ' + y / 10 + ' cm가 되려면 1 g짜리 추를 몇 개 매달아야 하나요?', t + '개', F1(r + '/10', L0, t, y / 10)) : Q(h + '1 g짜리 추를 ' + X + '개 매달았을 때 용수철의 길이를 ' + Y + ' cm라 할 때, ' + Y + '를 ' + X + '에 대한 식으로 나타내고, 추를 ' + t + '개 매달았을 때의 길이를 구하세요.', Y + ' = ' + L0 + ' + ' + D(r, 1) + X + ', ' + y / 10 + ' cm', F1(r + '/10', L0, t, y / 10)); }
          if (k === 3) { const T0 = R.int(12, 26), hh = R.int(1, 6) * 500, y = F(T0 * 1000 - 6 * hh, 1000); if (y.d !== 1) continue; const h = '지면에서 높이가 100 m 높아질 때마다 기온은 0.6 °C씩 내려가요. 지면의 기온이 ' + T0 + ' °C일 때, '; return back ? Q(h + '기온이 ' + y.n + ' °C인 곳은 지면에서 높이가 몇 m인가요?', hh + ' m', F1('-6/1000', T0, hh, y)) : Q(h + '지면에서 높이가 ' + hh + ' m인 곳의 기온을 구하세요.', y.n + ' °C', F1('-6/1000', T0, hh, y)); }
          if (k === 4) { const V = R.int(30, 60), e = R.pick([10, 12, 15, 16]), u = R.int(2, 12), x = e * u, y = V - u; return Q('1 L의 연료로 ' + e + ' km를 달리는 자동차에 연료가 ' + V + ' L 들어 있어요. ' + (back ? '남은 연료가 ' + y + ' L가 될 때까지 달린 거리는 몇 km인가요?' : x + ' km를 달렸을 때 남은 연료의 양을 구하세요.'), back ? x + ' km' : y + ' L', F1('-1/' + e, V, x, y)); }
          const w = R.int(6, 14), H = R.int(3, 8) * 2, s = R.int(1, 3), t = R.int(1, Math.floor((w - 1) / s)), y = s * t * H / 2; return Q('가로 ' + w + ' cm, 세로 ' + H + ' cm인 직사각형 ABCD에서 점 P가 꼭짓점 B를 출발하여 변 BC를 따라 점 C까지 1초에 ' + s + ' cm씩 움직여요. 삼각형 ABP의 넓이가 ' + y + ' cm²가 되는 것은 몇 초 후인가요?', t + '초 후', F1(s * H + '/2', 0, t, y));
        }
      } },
    ],

    /* ===== 일차함수와 일차방정식의 관계 ===== */
    m21_funceq: [
      { id: 'toform', name: '일차방정식을 일차함수로 바꾸기', lv: [1, 2], gen(R, d) {
        const b = d === 1 ? R.sign() : R.pick([-3, -2, 2, 3, 4]), a = nz(R, -6, 6), c = d === 1 ? R.nz(-9, 9) : b * R.nz(-4, 4), s = F(-a, b), t = F(-c, b), chk = claims([A(a) + '*2+' + A(b) + '*(' + A(s) + '*2+' + A(t) + ')+' + A(c), '=', '0'], [A(a) + '*5+' + A(b) + '*(' + A(s) + '*5+' + A(t) + ')+' + A(c), '=', '0']);
        if (R.chance(0.5)) return Q('일차방정식 ' + e0(a, b, c) + '을 ' + Y + ' = ' + a_ + X + ' + ' + b_ + ' 꼴로 나타내세요.', fy(s, t), chk);
        return Q('일차방정식 ' + e0(a, b, c) + '의 그래프의 기울기와 ' + Y + '절편을 각각 구하세요.', '기울기 ' + n(s) + ', ' + Y + '절편 ' + n(t), chk);
      } },
      { id: 'axis', name: '좌표축에 평행한 직선', lv: [1, 2], gen(R, d) {
        const p = nz(R, -7, 7), q = nz(R, -7, 7), v = R.chance(0.5), ans = v ? X + ' = ' + n(p) : Y + ' = ' + n(q), chk = { t: 'axis', p, q, v };
        if (d === 1 && R.chance(0.4)) { const pp = nz(R, -4, 4); return Q('그림과 같은 직선을 그래프로 하는 방정식을 구하세요.', v ? X + ' = ' + n(pp) : Y + ' = ' + n(pp), { t: 'axis', p: pp, q: pp, v }, plane({ ticks: true, lines: [v ? { x: pp } : { y: pp }], label: '좌표축에 평행한 직선' })); }
        if (d === 1) return Q('점 ' + J(pt(p, q), '을', '를') + ' 지나고 ' + (v ? Y : X) + '축에 평행한 직선의 방정식을 구하세요.', ans, chk);
        if (R.chance(0.5)) return Q('점 ' + J(pt(p, q), '을', '를') + ' 지나고 ' + (v ? X : Y) + '축에 수직인 직선의 방정식을 구하세요.', ans, chk);
        const g = nz(R, -4, 4), m = R.int(2, 3), e = R.nz(-5, 5), k = m * g + e; return Q('두 점 (' + n(k) + ', ' + n(p) + '), (' + m + a_ + (e > 0 ? ' + ' : ' ' + MINUS + ' ') + Math.abs(e) + ', ' + J(n(p + 3) + ')', '을', '를') + ' 지나는 직선이 ' + Y + '축에 평행할 때, ' + a_ + '의 값을 구하세요.', n(g), claims([m + '*' + A(g) + '+' + A(e), '=', A(k)]));
      } },
      { id: 'onpoint', name: '그래프가 지나는 점', lv: [1, 2], gen(R) {
        const a = nz(R, -5, 5), b = nz(R, -5, 5), x = nz(R, -4, 4), y = nz(R, -4, 4), c = -(a * x + b * y); if (!c) return this.gen(R);
        return Q('일차방정식 ' + e0(a, b, c) + '의 그래프가 점 (' + n(x) + ', ' + k_ + ')를 지날 때, ' + k_ + '의 값을 구하세요.', n(y), claims([A(a) + '*' + A(x) + '+' + A(b) + '*' + A(y) + '+' + A(c), '=', '0']));
      } },
      { id: 'graph', name: '그래프로 연립방정식 풀기', lv: [1, 2], gen(R) {
        for (;;) { const x = nz(R, -3, 3), y = nz(R, -3, 3), a = R.pick([1, 2, -1, -2, F(1, 2), F(-1, 2)]), c = R.pick([1, 2, -1, -2, F(1, 2), F(-1, 2)]); if (!sub(a, c).n) continue; const b = sub(y, mul(a, x)), e = sub(y, mul(c, x)); if (b.d > 1 || e.d > 1 || Math.abs(b.n) > 5 || Math.abs(e.n) > 5) continue;
          const eq = (s, t) => { const k = fr(s).d; return [fr(s).n, -k, -fr(t).n * k]; }, p = eq(a, b), q = eq(c, e);
          return Q('연립방정식 ' + sysH(e2(...p), e2(...q)) + '의 두 일차방정식의 그래프가 그림과 같을 때, 연립방정식의 해를 구하세요.', X + ' = ' + n(x) + ', ' + Y + ' = ' + n(y), { t: 'sys', eqs: [p, q].map((z) => [z[0] + '*x+' + A(z[1]) + '*y', A(z[2])]), x: String(x), y: String(y) }, plane({ ticks: true, lines: [{ a, b }, { a: c, b: e, dash: true }], pts: [{ x, y }], label: '두 직선의 교점' })); }
      } },
      { id: 'cross', name: '두 직선의 교점', lv: [2, 3], gen(R, d) {
        for (;;) { const x = R.int(-5, 5), y = R.int(-5, 5), p = [nz(R, -4, 4), nz(R, -4, 4)], q = [nz(R, -4, 4), nz(R, -4, 4)]; if (p[0] * q[1] === p[1] * q[0]) continue; const c = -(p[0] * x + p[1] * y), e = -(q[0] * x + q[1] * y); if (!c || !e) continue; const chk = { t: 'sys', eqs: [[p[0] + '*x+' + A(p[1]) + '*y+' + A(c), '0'], [q[0] + '*x+' + A(q[1]) + '*y+' + A(e), '0']], x: String(x), y: String(y) };
          if (d === 2) return Q('두 직선 ' + e0(p[0], p[1], c) + ', ' + e0(q[0], q[1], e) + '의 교점의 좌표를 구하세요.', pt(x, y), chk);
          const m = R.nz(-4, 4), b = y - m * x; if (!b) continue; chk.eqs.push(['y', A(m) + '*x+' + A(b)]); return Q('두 직선 ' + e0(p[0], p[1], c) + ', ' + e0(q[0], q[1], e) + '의 교점을 지나고 기울기가 ' + n(m) + '인 직선을 그래프로 하는 일차함수의 식을 구하세요.', fy(m, b), chk); }
      } },
      { id: 'concur', name: '한 점에서 만나는 세 직선', lv: [3], gen(R) {
        for (;;) { const x = nz(R, -4, 4), y = nz(R, -4, 4), p = [1, nz(R, -3, 3)], q = [nz(R, -4, 4), 1], v = R.nz(-5, 5), b = nz(R, -4, 4), c = v * x + b * y; if (p[0] * q[1] === p[1] * q[0]) continue;
          return Q('세 직선 ' + e2(p[0], p[1], p[0] * x + p[1] * y) + ', ' + e2(q[0], q[1], q[0] * x + q[1] * y) + ', ' + a_ + X + (b > 0 ? ' + ' : ' ' + MINUS + ' ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + J(Y + ' = ' + n(c), '이', '가') + ' 한 점에서 만날 때, 상수 ' + a_ + '의 값을 구하세요.', n(v), { t: 'sys', eqs: [[p[0] + '*x+' + A(p[1]) + '*y', A(p[0] * x + p[1] * y)], [q[0] + '*x+y', A(q[0] * x + y)], [A(v) + '*x+' + A(b) + '*y', A(c)]], x: String(x), y: String(y) }); }
      } },
      { id: 'howmany', name: '해의 개수와 두 직선의 위치', lv: [2, 3], gen(R, d) {
        const a = nz(R, -4, 4), b = nz(R, -4, 4), c = R.nz(-6, 6), k = R.pick([2, 3, -2]);
        if (d === 2) { const w = R.pick(['none', 'same', 'one']), q = w === 'same' ? [a * k, b * k, c * k] : w === 'none' ? [a * k, b * k, c * k + R.pick([1, 2, 3])] : [a * k, -b * k, c * k]; return Q('연립방정식 ' + sysH(e2(a, b, c), e2(...q)) + '의 해의 개수를 구하세요.', { none: '해가 없어요', same: '해가 무수히 많아요', one: '1개' }[w], { t: 'lines', p: [a, b, c], q, rel: w }); }
        const e = c * k + R.pick([1, 2, 3]); return Q('두 직선 ' + e2(a, b, c) + ', ' + pH(P([[a * k, 1, 0]])) + ' + ' + a_ + Y + ' = ' + n(e) + '의 교점이 없을 때, 상수 ' + a_ + '의 값을 구하세요.', n(b * k), { t: 'lines', p: [a, b, c], q: [a * k, b * k, e], rel: 'none' });
      } },
      { id: 'area', name: '직선으로 둘러싸인 도형의 넓이', lv: [3], gen(R) {
        for (;;) { const p = R.int(-5, -1), q = R.int(1, 5), y = R.int(2, 5), x = R.int(p + 1, q - 1), a = F(y, x - p), c = F(y, x - q), b = mul(a, -p), e = mul(c, -q); if (a.d > 3 || c.d > 3) continue; const S = F((q - p) * y, 2), l = (s, t) => { const k = MD.lcm(fr(s).d, fr(t).d); return e0(mul(s, k), -k, mul(t, k)); };
          return Q('두 직선 ' + l(a, b) + ', ' + l(c, e) + '과 ' + X + '축으로 둘러싸인 도형의 넓이를 구하세요.', n(S), { t: 'shoelace', pts: [[p, 0], [q, 0], [x, y]], on: [[A(a), A(b), 0, 2], [A(c), A(e), 1, 2]], val: A(S) }, plane({ x0: p - 1, x1: q + 1, y0: -1, y1: y + 1, lines: [{ a, b }, { a: c, b: e }], fill: [[p, 0], [q, 0], [x, y]], label: '두 직선과 x축' })); }
      } },
      { id: 'word', name: '두 그래프의 활용', lv: [1, 2, 3], word: true, gen(R) {
        for (;;) {
          const k = R.int(0, 2);
          if (k === 0) { const a = R.int(5, 8) * 10, b = a + R.int(2, 8) * 20, s = R.int(5, 15), t = F(a * s, b - a); if (t.d !== 1 || t.n > 30) continue; return Q('동생이 집에서 출발하여 분속 ' + a + ' m로 걸어간 지 ' + s + '분 후에, 형이 집에서 출발하여 같은 길을 분속 ' + b + ' m로 따라갔어요. 두 사람이 만나는 것은 형이 출발한 지 몇 분 후인가요?', t.n + '분 후', claims([a + '*(' + s + '+' + t.n + ')', '=', b + '*' + t.n])); }
          if (k === 1) { const V = R.int(60, 120), r = R.int(4, 9), W = R.int(20, 55), u = R.int(1, r - 1), t = F(V - W, r - u); if (t.d !== 1 || V - r * t.n <= 0) continue; return Q('물이 ' + V + ' L 들어 있는 물통 A에서는 1분에 ' + r + ' L씩, ' + W + ' L 들어 있는 물통 B에서는 1분에 ' + u + ' L씩 동시에 물을 빼내요. 두 물통에 남은 물의 양이 같아지는 것은 몇 분 후인가요?', t.n + '분 후', claims([V + '-' + r + '*' + t.n, '=', W + '-' + u + '*' + t.n])); }
          const A0 = R.int(4, 12) * 1000, a = R.int(5, 12) * 100, b = a + R.int(2, 6) * 100, t = F(A0, b - a); if (t.d !== 1) continue; return Q('사진관 가는 기본요금 ' + won(A0) + '에 사진 한 장당 ' + won(a) + '이고, 사진관 나는 기본요금 없이 한 장당 ' + won(b) + '이에요. 두 사진관의 요금이 같아지는 것은 사진을 몇 장 인화할 때인가요?', t.n + '장', claims([A0 + '+' + a + '*' + t.n, '=', b + '*' + t.n]));
        }
      } },
    ],
  };
  function n2(v) { return v < 0 ? MINUS + -v : String(v); }
  function dl(c, p, V) { const s = decStr(Math.abs(c), p); return (c < 0 ? MINUS : '') + (s === '1' ? '' : s) + V; }
  function ev(p, x, y) { let s = F(0); for (const k in p.t) { const [a, b] = k.split(',').map(Number); s = add(s, mul(p.t[k], x ** a * y ** b)); } return s; }
  function test1(l, o, r) { return o === '<' ? l < r : o === '>' ? l > r : o === '<=' ? l <= r : l >= r; }

  // 단원의 문제 만들기 함수: base 는 generators.js 에 있던 계산 문제
  function install(G, h) {
    repH = h.repH;
    for (const id in TYPES) { const b = TYPES[id].find((t) => t.base); if (b) b.gen = G[id]; G[id] = (R, d) => make(id, R, d, false); }
  }
  const ofLevel = (id, d) => TYPES[id].filter((t) => t.lv.includes(d));
  function make(id, R, d, word, type) {
    let t = type && ofLevel(id, d).find((z) => z.id === type);
    if (!t) { const l = ofLevel(id, d).filter((z) => !!z.word === !!word); t = R.chance(0.3) && l[0].base ? l[0] : R.pick(l); }
    const p = t.gen(R, d); p.type = t.id; if (t.word) p.chk.word = true; return p;
  }
  const API = { J, TYPES, install, make, ofLevel, plane, rayLine };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.MD_M21 = API;
})(typeof window !== 'undefined' ? window : this);
