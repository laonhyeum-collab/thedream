// 연산 문제은행 — 모든 단원·난이도의 문제를 만들어 보고, 정답을 생성기와 따로 다시 계산해 확인해요.
// 실행: cd math-drill && npm test   (node 18 이상, 설치할 것 없음)
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { UNITS } = require('../js/units.js');
const { G, makeProblems } = require('../js/generators.js');

/* ---------- 독립 계산기: 정확한 유리수(BigInt) 또는 실수 ---------- */
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Rat(n, d = 1n) { if (d === 0n) throw new Error('0으로 나눔'); if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return { n: n / g, d: d / g }; }
const EX = {
  num(s) { const [i, f = ''] = s.split('.'); return Rat(BigInt(i + f), 10n ** BigInt(f.length)); },
  add: (a, b) => Rat(a.n * b.d + b.n * a.d, a.d * b.d),
  sub: (a, b) => Rat(a.n * b.d - b.n * a.d, a.d * b.d),
  mul: (a, b) => Rat(a.n * b.n, a.d * b.d),
  div: (a, b) => Rat(a.n * b.d, a.d * b.n),
  neg: (a) => Rat(-a.n, a.d),
  pow(a, b) { if (b.d !== 1n) throw new Error('지수'); let r = Rat(1n); const k = b.n < 0n ? -b.n : b.n; for (let i = 0n; i < k; i++) r = EX.mul(r, a); return b.n < 0n ? EX.div(Rat(1n), r) : r; },
  fn() { throw new Error('exact 불가'); },
  pi() { throw new Error('exact 불가'); },
  isNeg: (a) => a.n < 0n,
};
const FL = {
  num: (s) => Number(s), add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b, neg: (a) => -a, pow: (a, b) => Math.pow(a, b),
  fn(name, v) { const r = v * Math.PI / 180; return { sqrt: Math.sqrt(v), sin: Math.sin(r), cos: Math.cos(r), tan: Math.tan(r) }[name]; },
  pi: () => Math.PI, isNeg: (a) => a < -1e-12,
};
function evaluate(src, A, vars, opt) {
  vars = vars || {}; opt = opt || {};
  const toks = src.match(/\d+(?:\.\d+)?|[a-z]+|[-+*/^()]/g); let i = 0;
  if (toks.join('') !== src.replace(/\s+/g, '')) throw new Error('읽을 수 없는 식: ' + src);
  const peek = () => toks[i];
  function atom() {
    const t = toks[i++];
    if (t === '(') { const v = expr(); if (toks[i++] !== ')') throw new Error(') 없음'); return v; }
    if (t === '-') return A.neg(power());
    if (/^\d/.test(t)) return A.num(t);
    if (t === 'pi') return A.pi();
    if (['sqrt', 'sin', 'cos', 'tan'].includes(t)) { i++; const v = expr(); i++; return A.fn(t, v); }
    if (t in vars) return vars[t];
    throw new Error('모르는 글자: ' + t);
  }
  function power() { const b = atom(); if (peek() === '^') { i++; return A.pow(b, power()); } return b; }
  function term() { let v = power(); while (peek() === '*' || peek() === '/') { const o = toks[i++]; const w = power(); v = o === '*' ? A.mul(v, w) : A.div(v, w); } return v; }
  function expr() {
    let v = term();
    while (peek() === '+' || peek() === '-') {
      const o = toks[i++]; const w = term(); v = o === '+' ? A.add(v, w) : A.sub(v, w);
      if (opt.natural && A.isNeg(v)) throw new Error('초등 계산 중간에 음수가 나와요: ' + src);
    }
    return v;
  }
  const v = expr(); if (i !== toks.length) throw new Error('남은 글자: ' + src); return v;
}
const ex = (s, vars, opt) => evaluate(s, EX, vars, opt);
const fl = (s, vars) => evaluate(s, FL, vars);
const req = (a, b) => a.n === b.n && a.d === b.d;
const exVars = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, ex(v)]));
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return Math.abs(a); };
const isPrime = (p) => { if (p < 2) return false; for (let k = 2; k * k <= p; k++) if (p % k === 0) return false; return true; };

/* ---------- 그림 확인 ---------- */
function lineEnd(svg, cls) { const m = svg.match(new RegExp('<line x1="([\\d.]+)" y1="([\\d.]+)" x2="([-\\d.]+)" y2="([-\\d.]+)"[^>]*class="' + cls + '"')); assert.ok(m, cls + ' 바늘'); return m.slice(1).map(Number); }
function clockOf(svg) {
  const ang = (l) => ((Math.atan2(l[2] - l[0], -(l[3] - l[1])) * 180 / Math.PI) + 360) % 360;
  const am = ang(lineEnd(svg, 'mh')), ah = ang(lineEnd(svg, 'hh'));
  const m = Math.round(am / 6) % 60; const h = Math.floor((ah - m * 0.5 + 1) / 30) % 12 || 12;
  assert.ok(Math.abs(((h % 12) * 30 + m * 0.5) - ah) < 1.5, '시침 위치가 분과 맞아야 해요');
  return [h, m];
}
function triAngles(svg) {
  const m = svg.match(/<polygon points="([^"]+)"[^>]*class="tri"/); assert.ok(m, '삼각형');
  const p = m[1].trim().split(' ').map((s) => s.split(',').map(Number));
  return p.map((v, i) => { const a = p[(i + 1) % 3], b = p[(i + 2) % 3]; const u = [a[0] - v[0], a[1] - v[1]], w = [b[0] - v[0], b[1] - v[1]]; return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI; });
}
// 정답 HTML 안의 분수가 기약분수인지
function fracsIn(html) { return [...html.matchAll(/<span class="nu">(\d+)<\/span><span class="de">(\d+)<\/span>/g)].map((m) => [Number(m[1]), Number(m[2])]); }

/* ---------- 중2-1 유형 검산에 쓰는 도구 ---------- */
const CIR = ['①', '②', '③', '④', '⑤'];
const rel = (a, o, b) => { const d = EX.sub(a, b).n; return { '=': d === 0n, '<': d < 0n, '>': d > 0n, '<=': d <= 0n, '>=': d >= 0n }[o]; };
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const asciiOf = (h) => h.replace(/<span class="fr[^"]*"><span class="nu">(.*?)<\/span><span class="de">(.*?)<\/span><\/span>/g, '(($1)/($2))').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/−/g, '-').replace(/ /g, '').replace(/(\d|\))(?=[a-z(])/g, '$1*');
const val = (h) => ex(asciiOf(h));
const ends = (a, b) => { let r = a % b; for (let i = 0; i < 40 && r; i++) r = (r * 10) % b; return r === 0; }; // 나눗셈을 직접 해서 끝나는지
const TRUTH = { '모든 유한소수는 유리수예요.': true, '모든 순환소수는 유리수예요.': true, '모든 무한소수는 순환소수예요.': false, '순환하지 않는 무한소수는 유리수가 아니에요.': true, '모든 무한소수는 유리수가 아니에요.': false, '정수가 아닌 유리수는 유한소수나 순환소수로 나타낼 수 있어요.': true, '기약분수의 분모의 소인수가 2나 5뿐이면 유한소수로 나타낼 수 있어요.': true, '분모에 3이 있는 분수는 항상 순환소수가 돼요.': false };

/* ---------- 문제 하나 검사 ---------- */
function check(u, p) {
  const c = p.chk, nat = u.school === '초';
  for (const k of ['q', 'ans']) assert.ok(typeof p[k] === 'string' && p[k].length, k + ' 비어 있음');
  for (const s of [p.q, p.ans, p.svg]) assert.ok(!/undefined|NaN|Infinity|null|\[object/.test(s), '이상한 글자: ' + s.slice(0, 120));
  if (c.labels) for (const l of c.labels) assert.ok(p.svg.includes(l), '그림에 "' + l + '" 표시가 있어야 해요');
  if (c.clock) assert.deepEqual(clockOf(p.svg), c.clock);
  switch (c.t) {
    case 'num': {
      const v = ex(c.expr, exVars(c.vars), { natural: nat });
      assert.ok(req(v, ex(c.val)), c.expr + ' = ' + c.val + ' 가 맞아야 해요');
      if (c.int) assert.equal(v.d, 1n, '나누어떨어져야 해요: ' + c.expr);
      if (nat) assert.ok(v.n >= 0n, '초등 답은 0 이상');
      if (c.pct) assert.ok(req(ex(c.pct), EX.mul(v, Rat(100n))), '백분율');
      if (c.tri) { const a = triAngles(p.svg); c.tri.forEach((t, i) => assert.ok(Math.abs(a[i] - t) < 0.6, '삼각형 그림의 각 ' + t)); assert.equal(c.tri[0] + c.tri[1] + c.tri[2], 180); }
      if (c.dots) assert.equal((p.svg.match(/class="dot"/g) || []).length, c.dots, '점 개수');
      if (c.nline) assert.ok(p.svg.includes('>' + c.nline[0] + '<') && p.svg.includes('>' + (c.nline[0] + 1) + '<'), '수직선 눈금');
      break;
    }
    case 'eq': {
      const x = ex(c.x); assert.ok(req(ex(c.lhs, { x }), ex(c.rhs, { x })), c.lhs + ' = ' + c.rhs + ' (x=' + c.x + ')');
      if (nat) assert.ok(x.n >= 0n);
      break;
    }
    case 'clock': assert.deepEqual(clockOf(p.svg), [c.h, c.m]); assert.equal(p.ans, c.h + '시' + (c.m ? ' ' + c.m + '분' : '')); break;
    case 'later': { const t = c.h * 60 + c.m + c.k; let h2 = Math.floor(t / 60) % 12 || 12; assert.deepEqual([h2, t % 60], [c.h2, c.m2]); break; }
    case 'divmod': assert.equal(c.a, c.b * c.q + c.r); assert.ok(c.r >= 0 && c.r < c.b); assert.ok(p.ans.includes('몫: ' + c.q)); break;
    case 'divisors': { const l = []; for (let k = 1; k <= c.n; k++) if (c.n % k === 0) l.push(k); assert.equal(p.ans, l.join(', ')); break; }
    case 'multiples': assert.equal(p.ans, [1, 2, 3, 4, 5].map((k) => k * c.n).join(', ')); break;
    case 'gcd': case 'lcm': case 'gcdlcm': {
      const g = c.nums.reduce(gcd), l = c.nums.reduce((a, b) => a * b / gcd(a, b));
      if (c.t === 'gcd') assert.equal(c.val, g); else if (c.t === 'lcm') assert.equal(c.val, l); else { assert.equal(c.g, g); assert.equal(c.l, l); }
      assert.ok(p.ans.includes(String(c.t === 'lcm' ? l : g)));
      break;
    }
    case 'common': { const L = c.f[0][1] * c.f[1][1] / gcd(c.f[0][1], c.f[1][1]); c.f.forEach((f, i) => { assert.equal(f[0] * c.g[i][1], c.g[i][0] * f[1]); assert.equal(c.g[i][1], L); }); break; }
    case 'cmp': { const d = EX.sub(ex(c.a), ex(c.b)); assert.equal(c.op, d.n > 0n ? '>' : '<'); assert.notEqual(d.n, 0n); break; }
    case 'fracfig': assert.equal((p.svg.match(/class="part on"/g) || []).length, c.n); assert.equal((p.svg.match(/class="part/g) || []).length, c.d); break;
    case 'ratio': assert.ok(req(EX.div(ex(c.a), ex(c.b)), Rat(BigInt(c.p), BigInt(c.q)))); assert.equal(gcd(c.p, c.q), 1); break;
    case 'share': assert.equal(c.x + c.y, c.N); assert.equal(c.x * c.q, c.y * c.p); assert.ok(Number.isInteger(c.x) && Number.isInteger(c.y)); break;
    case 'pfac': { assert.equal(c.f.reduce((a, [q, e]) => a * q ** e, 1), c.n); c.f.forEach(([q], i) => { assert.ok(isPrime(q)); if (i) assert.ok(q > c.f[i - 1][0]); }); break; }
    case 'ndiv': { let k = 0; for (let j = 1; j <= c.n; j++) if (c.n % j === 0) k++; assert.equal(c.val, k); break; }
    case 'poly': {
      for (const [x, y] of [[2, 3], [-3, 5], [7, -2], [0.5, 1.5], [-1.25, -4]]) {
        const vars = { x: ex(String(Math.abs(x))), y: ex(String(Math.abs(y))) };
        if (x < 0) vars.x = EX.neg(vars.x); if (y < 0) vars.y = EX.neg(vars.y);
        assert.ok(req(ex(c.expr, vars), ex(c.val, vars)), c.expr + ' ≡ ' + c.val);
      }
      if (c.factored) assert.ok(/\*\(|\)\*|\^2/.test(c.val), '인수분해된 꼴(곱)');
      break;
    }
    case 'approx': {
      assert.ok(Math.abs(fl(c.expr) - fl(c.val)) < 1e-9, c.expr + ' ≈ ' + c.val);
      for (const m of c.val.matchAll(/sqrt\((\d+)\)/g)) { const n = Number(m[1]); for (let k = 2; k * k <= n; k++) assert.ok(n % (k * k), '근호 안을 더 간단히: ' + n); }
      break;
    }
    case 'ineq': {
      const k = ex(c.k), eps = Rat(1n, 7n), cmp = (a, b, o) => { const d = EX.sub(a, b).n; return o === '<' ? d < 0n : o === '>' ? d > 0n : o === '<=' ? d <= 0n : d >= 0n; };
      for (const x of [EX.sub(k, eps), k, EX.add(k, eps), EX.add(k, Rat(5n)), EX.sub(k, Rat(5n))]) assert.equal(cmp(ex(c.lhs, { x }), ex(c.rhs, { x }), c.op), cmp(x, k, c.sop), '부등식 ' + c.lhs + c.op + c.rhs);
      break;
    }
    case 'sys': {
      const x = ex(c.x), y = ex(c.y);
      c.eqs.forEach(([l, r]) => assert.ok(req(ex(l, { x, y }), ex(r, { x, y })), l + ' = ' + r));
      const co = ([l, r]) => { const f = (a, b) => EX.sub(ex(l, { x: Rat(BigInt(a)), y: Rat(BigInt(b)) }), ex(r, { x: Rat(0n), y: Rat(0n) })); const f0 = f(0, 0); return [EX.sub(f(1, 0), f0), EX.sub(f(0, 1), f0)]; };
      const [a1, b1] = co(c.eqs[0]), [a2, b2] = co(c.eqs[1]);
      assert.notEqual(EX.sub(EX.mul(a1, b2), EX.mul(a2, b1)).n, 0n, '해가 하나뿐이어야 해요');
      break;
    }
    case 'quad': {
      const f = (x) => fl(c.expr, { x });
      const a = (f(1) + f(-1)) / 2 - f(0), b = (f(1) - f(-1)) / 2, cc = f(0), D = b * b - 4 * a * cc;
      assert.ok(Math.abs(a) > 1e-9, '이차식');
      assert.equal(c.roots.length, Math.abs(D) < 1e-9 ? 1 : 2, '근의 개수');
      c.roots.forEach((r) => assert.ok(Math.abs(f(fl(r))) < 1e-7, '근 ' + r));
      if (c.roots.length === 2) assert.ok(Math.abs(fl(c.roots[0]) - fl(c.roots[1])) > 1e-9);
      break;
    }
    case 'rep': {
      const all = BigInt(c.nr + c.rp), head = BigInt(c.nr || '0'), den = (10n ** BigInt(c.rp.length) - 1n) * 10n ** BigInt(c.nr.length);
      const v = EX.add(Rat(BigInt(c.ip)), Rat(all - head, den));
      assert.ok(req(v, ex(c.val)), '순환소수 값');
      const approx = Number(c.ip + '.' + c.nr + c.rp.repeat(12)); assert.ok(Math.abs(approx - fl(c.val)) < 1e-9);
      break;
    }
    case 'pyth': assert.equal(c.a * c.a + c.b * c.b, c.c * c.c); assert.equal(c.val, c[c.ask]); break;
    case 'trig': { const opp = c.at === 'A' ? c.a : c.b, adj = c.at === 'A' ? c.b : c.a; const v = { sin: [opp, c.c], cos: [adj, c.c], tan: [opp, adj] }[c.fn]; assert.ok(req(ex(c.val), Rat(BigInt(v[0]), BigInt(v[1])))); assert.equal(c.a * c.a + c.b * c.b, c.c * c.c); break; }
    /* ----- 중2-1 유형(m21.js): 답을 문제의 조건에 직접 넣어 보거나, 될 수 있는 수를 하나씩 다 넣어 찾아요 ----- */
    case 'claims': c.c.forEach(([l, o, r]) => assert.ok(rel(ex(l), o, ex(r)), l + o + r)); break;
    case 'finite': { const ok = c.fs.map(([a, b], i) => (ends(a, b) ? i : -1)).filter((i) => i >= 0); assert.deepEqual(ok, c.ok); assert.equal(p.ans, ok.map((i) => CIR[i]).join(', ')); break; }
    case 'finmul': {
      const good = []; for (let k = 1; k <= 200; k++) if (ends(c.nu * k, c.de)) good.push(k);
      if (c.below) assert.equal(p.ans, good.filter((k) => k < c.below).length + '개'); else assert.equal(p.ans, String(good[0]));
      break;
    }
    case 'nth': { let r = c.nu % c.de, d; for (let i = 0; i < c.k; i++) { r *= 10; d = Math.floor(r / c.de); r %= c.de; } assert.equal(p.ans, String(d)); break; }
    case 'repcalc': { const v = (s) => Rat(BigInt(s), 10n ** BigInt(s.length) - 1n), w = EX[{ '+': 'add', '-': 'sub', '*': 'mul' }[c.op]](v(c.p), v(c.q)); assert.ok(req(w, ex(c.val))); assert.ok(req(val(p.ans), w)); break; }
    case 'truth': { const ok = c.s.map((z, i) => { assert.ok(z in TRUTH, z); return TRUTH[z] ? i : -1; }).filter((i) => i >= 0); assert.equal(p.ans, ok.map((i) => CIR[i]).join(', ')); break; }
    case 'digits': assert.equal(p.ans, String(2n ** BigInt(c.a) * 5n ** BigInt(c.b)).length + '자리'); break;
    case 'words': assert.equal(c.op, { '보다 작아요': '<', '보다 커요': '>', '보다 작거나 같아요': '<=', '보다 크거나 같아요': '>=', '보다 크지 않아요': '<=', '보다 작지 않아요': '>=' }[c.w]); break;
    case 'prop': for (const [a, b] of [[1, 3], [-4, -1], [-2, 5]]) { const [u, v] = c.o === '<' ? [a, b] : [b, a]; const f = (x) => EX.add(EX.mul(ex(c.k), Rat(BigInt(x))), ex(c.c)); assert.ok(rel(f(u), c.s, f(v))); } assert.equal(text(p.ans), c.s); break;
    case 'ray': { const right = c.op[0] === '>', solid = c.op.length === 2; assert.equal(/L|M192 22/.test(p.svg) && p.svg.includes('M192 22'), right, '화살표 방향'); assert.equal(/<circle[^>]*fill="#222"/.test(p.svg), solid, '●/○'); assert.equal(text(p.ans), 'x ' + { '<': '<', '>': '>', '<=': '≤', '>=': '≥' }[c.op] + ' ' + (c.k < 0 ? '−' + -c.k : c.k)); break; }
    case 'brute': {
      const names = Object.keys(c.vars), sols = [];
      (function go(i, v) { if (i === names.length) { if (c.cond.every(([l, o, r]) => rel(ex(l, v), o, ex(r, v)))) sols.push(names.map((k) => Number(v[k].n))); return; } const [lo, hi] = c.vars[names[i]]; for (let k = lo; k <= hi; k++) go(i + 1, Object.assign({}, v, { [names[i]]: Rat(BigInt(k)) })); })(0, {});
      assert.ok(sols.length, '해가 있어야 해요'); const xs = sols.map((z) => z[0]);
      if (c.sols) { assert.deepEqual(sols, c.sols); assert.equal(text(p.ans), sols.map((z) => (z.length > 1 ? '(' + z.join(', ') + ')' : String(z[0]).replace('-', '−'))).join(', ')); }
      if (c.count !== undefined) assert.equal(p.ans, sols.length + '개');
      if (c.sum !== undefined) assert.equal(p.ans, String(xs.reduce((a, b) => a + b, 0)));
      if (c.max !== undefined) { assert.equal(Math.max(...xs), c.max); assert.ok(p.ans.includes(String(c.max))); }
      if (c.min !== undefined) { assert.equal(Math.min(...xs), c.min); assert.ok(p.ans.startsWith(String(c.min))); }
      break;
    }
    case 'same': { const root = ([l, r]) => { const f = (x) => EX.sub(ex(l, { x: Rat(BigInt(x)) }), ex(r)), s = EX.sub(f(1), f(0)); assert.ok(s.n > 0n); return EX.div(EX.neg(f(0)), s); }; assert.ok(req(root(c.p), root(c.q))); assert.ok(req(val(p.ans), ex(c.q[1]))); break; }
    case 'lines': { const [a, b, k] = c.p, [d, e, f] = c.q, par = a * e === b * d, on = a * f === d * k && b * f === e * k; assert.equal(c.rel, !par ? 'one' : on ? 'same' : 'none'); break; }
    case 'linear': { const ok = c.s.map((h, i) => { const f = (x) => ex(asciiOf(h.split(' = ').slice(1).join(' = ')), { x: Rat(BigInt(x)) }), d = [1, 2, 3, 4].map((x) => EX.sub(f(x + 1), f(x))); return d.every((z) => req(z, d[0])) && d[0].n !== 0n ? i : -1; }).filter((i) => i >= 0); assert.equal(p.ans, ok.map((i) => CIR[i]).join(', ')); break; }
    case 'kind': { const ok = c.s.map((h, i) => (h.endsWith('…') === !c.w ? i : -1)).filter((i) => i >= 0); assert.equal(p.ans, ok.map((i) => '①②③④⑤'[i]).join(', ')); assert.ok(p.q.includes(c.w ? '유한소수인' : '무한소수인')); break; }
    case 'firstorder': { // 양변의 차를 여러 점에서 계산해 정말 일차인지 봐요
      const ok = c.s.map((h, i) => {
        const m = h.match(/^(.*?) (=|&lt;|&gt;|≤|≥|<|>) (.*)$/); if (!m || (c.vars === 1) === (m[2] === '=')) return -1;
        const f = (x, y) => EX.sub(ex(asciiOf(m[1]), { x: Rat(BigInt(x)), y: Rat(BigInt(y)) }), ex(asciiOf(m[3]), { x: Rat(BigInt(x)), y: Rat(BigInt(y)) }));
        const flat = (g) => { const d = [0, 1, 2, 3].map((v) => EX.sub(g(v + 1), g(v))); return d.every((z) => req(z, d[0])) ? d[0].n !== 0n : null; };
        const dx = flat((v) => f(v, 1)), dy = flat((v) => f(1, v)); return dx === true && (c.vars === 1 ? dy === false : dy === true) ? i : -1;
      }).filter((i) => i >= 0);
      assert.equal(p.ans, ok.map((i) => '①②③④⑤'[i]).join(', '), c.s.join(' / ')); break;
    }
    case 'isfunc': { // 함수가 아닌 것: x 하나에 y가 여러 개이거나 없을 수 있는 말
      const no = /약수 <i>y<\/i>$|보다 작은 자연수|절댓값이|몸무게|배수/, ok = c.s.map((h, i) => (no.test(h) ? -1 : i)).filter((i) => i >= 0);
      assert.equal(p.ans, ok.map((i) => '①②③④⑤'[i]).join(', '), c.s.join(' / ')); assert.equal(new Set(c.s).size, 5); break;
    }
    case 'shift': {
      const f = (x) => EX.add(ex('(' + c.a + ')*(' + x + ')+(' + c.b + ')'), Rat(BigInt(c.k)));
      if (c.to) for (const x of [-2, 1, 4]) assert.ok(req(f(x), ex(c.to, { x: Rat(BigInt(x)) }))); else { assert.ok(req(f(c.x), Rat(BigInt(c.y)))); assert.ok([c.k, c.y].includes(Number(val(p.ans).n))); }
      break;
    }
    case 'graph': {
      const f = (x) => EX.add(EX.mul(ex(c.a), Rat(BigInt(x))), ex(c.b)); c.pts.forEach(([x, y]) => assert.ok(req(f(x), Rat(BigInt(y))), '그래프 위의 점'));
      if (c.at) { assert.ok(req(f(c.at[0]), ex(c.at[1]))); assert.ok(req(val(p.ans), ex(c.at[1]))); }
      if (p.svg) { const m = p.svg.match(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"[^>]*class="graph"/); assert.ok(m, '직선'); const s = -(m[4] - m[2]) / (m[3] - m[1]); assert.ok(Math.abs(s - fl(c.a)) < 0.05, '그림의 기울기 ' + s + ' / ' + c.a); }
      break;
    }
    case 'quadrant': { const hit = new Set(); for (let x = -50; x <= 50; x += 0.5) { const y = c.a * x + c.b * 3; if (x && y) hit.add(x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3)); } assert.deepEqual([1, 2, 3, 4].filter((q) => !hit.has(q)), [c.no]); assert.ok((p.ans + p.q).includes('제' + c.no + '사분면')); break; }
    case 'shoelace': {
      const P2 = c.pts; let s = 0; P2.forEach((a, i) => { const b = P2[(i + 1) % P2.length]; s += a[0] * b[1] - a[1] * b[0]; }); assert.ok(req(val(p.ans), Rat(BigInt(Math.abs(s)), 2n)), '넓이');
      c.on.forEach(([a, b, i, j]) => [i, j].forEach((k) => assert.ok(req(ex(a + '*' + '(' + P2[k][0] + ')+' + b), Rat(BigInt(P2[k][1]))), '직선 위의 점'))); break;
    }
    case 'rate': { assert.ok(req(ex('(' + c.a + ')*' + c.x + '+' + c.b), ex(c.y))); const t = p.ans.replace(/,(?=\d{3})/g, ''); assert.ok(t.startsWith(c.x) || t.includes(String(fl(c.y))), '답에 구한 값'); break; }
    case 'axis': assert.equal(text(p.ans), c.v ? 'x = ' + String(c.p).replace('-', '−') : 'y = ' + String(c.q).replace('-', '−')); break;
    default: assert.fail('검산 방법이 없어요: ' + c.t);
  }
  if (!u.unreduced && !c.unreduced) for (const [n, d] of fracsIn(p.ans)) assert.equal(gcd(n, d), 1, '기약분수로: ' + n + '/' + d);
}

test('단원 목록과 생성기가 짝이 맞아요', () => {
  const ids = UNITS.map((u) => u.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.equal(typeof G[id], 'function', id);
  for (const id of Object.keys(G)) assert.ok(ids.includes(id), id + ' 단원 정보');
  for (const u of UNITS) { assert.ok(['초', '중'].includes(u.school)); assert.ok(u.grade >= 1 && u.grade <= (u.school === '초' ? 6 : 3)); assert.ok([1, 2].includes(u.sem)); assert.ok(u.unit && u.inst); }
});

let total = 0;
for (const u of UNITS) {
  test(`${u.school}${u.grade}-${u.sem} ${u.unit}: 세 난이도 모두 정답이 맞아요`, () => {
    let figs = 0;
    for (const lv of [1, 2, 3]) {
      for (const seed of ['1', '2024', '77777', 'abc']) {
        const ps = makeProblems(u.id, lv, 30, seed);
        assert.equal(ps.length, 30);
        ps.forEach((p, i) => { try { check(u, p); } catch (e) { e.message = `[${u.id} 난이도${lv} 시드${seed} ${i + 1}번] ` + e.message + '\n문제: ' + p.q.replace(/<[^>]+>/g, '') + '\n답: ' + p.ans.replace(/<[^>]+>/g, ''); throw e; } if (p.svg) figs++; });
        total += ps.length;
      }
    }
    if (u.fig) assert.ok(figs > 0, '그림 문제가 있어야 해요');
  });
}

test('같은 시드면 같은 문제, 다른 시드면 다른 문제', () => {
  for (const u of UNITS) {
    const a = makeProblems(u.id, 2, 10, '555'), b = makeProblems(u.id, 2, 10, '555'), c = makeProblems(u.id, 2, 10, '556');
    assert.deepEqual(a, b);
    assert.notDeepEqual(a.map((p) => p.q + p.svg), c.map((p) => p.q + p.svg), u.id);
  }
  // 문제 수만 늘리면 앞 문제는 그대로
  assert.deepEqual(makeProblems('e51_fracaddsub', 3, 10, '9'), makeProblems('e51_fracaddsub', 3, 20, '9').slice(0, 10));
});

test('검산한 문제 수', () => { assert.ok(total >= UNITS.length * 360); console.log('검산한 문제 수: ' + total); });

/* ---------- 문장제·같은 틀 반복 막기 (대표님 회의 지시 2026-11-25) ---------- */
const { W } = require('../js/words.js');
const { skeleton } = require('../js/generators.js');

test('문장제가 있는 단원은 네 문제마다 한 문제가 생활 속 문장제예요', () => {
  for (const id of Object.keys(W)) {
    assert.ok(UNITS.some((u) => u.id === id), id + ' 단원 정보');
    for (const lv of [1, 2, 3]) {
      const ps = makeProblems(id, lv, 20, '31');
      ps.forEach((p, i) => assert.equal(!!p.chk.word, i % 4 === 3, id + ' ' + (i + 1) + '번 문장제 자리'));
      // 문장제끼리도 같은 문장 틀이 연달아 나오지 않게 상황을 여러 개 둬요
      const tpl = new Set(); for (const s of ['1', '2', '3', '4', '5']) makeProblems(id, lv, 20, s).filter((p) => p.chk.word).forEach((p) => tpl.add(skeleton(p)));
      assert.ok(tpl.size >= 2, id + ' 난이도' + lv + ' 문장제 상황이 2가지 이상');
    }
  }
});

test('숫자만 바꾼 같은 문제가 세 번 연달아 나오지 않아요(틀이 여러 가지인 문제지)', () => {
  let sheets = 0;
  for (const u of UNITS) for (const lv of [1, 2, 3]) for (const s of ['1', '2', '3']) {
    const ps = makeProblems(u.id, lv, 20, s), sk = ps.map(skeleton);
    if (new Set(ps.filter((p) => !p.chk.word).map(skeleton)).size < 3) continue; // 계산 틀이 한두 가지뿐인 문제지(예: 곱셈구구 계산)는 숫자가 달라지는 게 정상
    sheets++;
    for (let i = 2; i < sk.length; i++) assert.ok(!(sk[i] === sk[i - 1] && sk[i] === sk[i - 2]), u.id + ' 난이도' + lv + ' ' + (i + 1) + '번: ' + sk[i]);
  }
  assert.ok(sheets > 100, '검사한 문제지 ' + sheets);
});

test('도형 문장제에는 그림이 들어가요', () => {
  for (const [id, lv] of [['e51_area', 2], ['e22_times', 1], ['e22_length', 2], ['m22_pyth', 2], ['e12_clock', 1], ['e22_time', 2]]) {
    const ws = makeProblems(id, lv, 30, '8').filter((p) => p.chk.word);
    assert.ok(ws.some((p) => p.svg.startsWith('<svg')), id + ' 문장제 그림');
  }
  const ls = makeProblems('e51_area', 3, 30, '5').filter((p) => p.svg.includes('class="lshape"'));
  assert.ok(ls.length > 0, 'ㄱ자 도형 문제');
});


/* ---------- 중2-1 유형 모음 ---------- */
const { typesOf } = require('../js/generators.js');
const M21 = require('../js/m21.js');

test('중2-1 일곱 단원에 유형이 있고, 유형마다 만든 문제의 정답이 맞아요', () => {
  const units = UNITS.filter((u) => u.school === '중' && u.grade === 2 && u.sem === 1); let cnt = 0, kinds = 0;
  assert.equal(units.length, 7);
  for (const u of units) {
    assert.ok(M21.TYPES[u.id].length >= 6, u.id + ' 유형 수'); kinds += M21.TYPES[u.id].length;
    for (const lv of [1, 2, 3]) {
      assert.ok(typesOf(u.id, lv).length >= 3, u.id + ' 난이도' + lv);
      for (const t of typesOf(u.id, lv)) for (const seed of ['3', '88', '4321']) for (const p of makeProblems(u.id, lv, 30, seed, t.id)) {
        assert.equal(p.type, t.id);
        try { check(u, p); } catch (e) { e.message = `[${u.id} ${t.name} 난이도${lv}] ` + e.message + '\n문제: ' + text(p.q) + '\n답: ' + text(p.ans); throw e; }
        // 답이 하나의 수면, 그 수가 검산식에 실제로 들어 있어야 해요
        if (p.chk.t === 'claims' && /^−?\d+$/.test(p.ans)) assert.ok(p.chk.c.some((z) => z.join(' ').match(/\d+/g).includes(p.ans.replace('−', ''))), '답 ' + p.ans + ' / ' + JSON.stringify(p.chk.c));
        if (p.chk.t === 'sys' && !p.svg && !p.chk.word && /^x = /.test(text(p.ans))) { const [x, y] = text(p.ans).split(', ').map((z) => val(z.slice(4))); assert.ok(req(x, ex(p.chk.x)) && req(y, ex(p.chk.y)), '답 ' + p.ans); }
        if (p.chk.t === 'ineq' && !p.chk.word && /^x /.test(text(p.ans))) assert.equal(text(p.ans).replace('≤', '<=').replace('≥', '>=').replace('−', '-'), 'x ' + p.chk.sop + ' ' + p.chk.k.replace(/[()]/g, ''));
        cnt++;
      }
    }
  }
  console.log('중2-1 유형 ' + kinds + '가지, 유형별로 검산한 문제 ' + cnt);
});

test('중2-1: 문장제가 네 문제마다 나오고, 상황이 여러 가지예요', () => {
  for (const id of Object.keys(M21.TYPES).filter((k) => M21.TYPES[k].some((t) => t.word))) for (const lv of [1, 2, 3]) {
    makeProblems(id, lv, 20, '31').forEach((p, i) => assert.equal(!!p.chk.word, i % 4 === 3, id + ' ' + (i + 1) + '번'));
    const tpl = new Set(); for (const s of ['1', '2', '3', '4', '5']) makeProblems(id, lv, 20, s).filter((p) => p.chk.word).forEach((p) => tpl.add(skeleton(p)));
    assert.ok(tpl.size >= 2, id + ' 난이도' + lv);
  }
});

test('수·식 뒤 조사(을/를, 이/가)가 읽는 소리에 맞아요', () => {
  assert.equal(M21.J('6', '을', '를'), '6을'); assert.equal(M21.J('(3, 2)', '을', '를'), '(3, 2)를'); assert.equal(M21.J('x<sup>2</sup>', '을', '를'), 'x<sup>2</sup>을');
  for (const id of Object.keys(M21.TYPES)) for (const lv of [1, 2, 3]) for (const p of makeProblems(id, lv, 30, '12')) {
    const t = text(p.q); assert.ok(!t.includes('을(를)'), t);
    if (!/class="fr"|<sup>/.test(p.q)) assert.ok(!/[2459]\)?(을|이|과) |[013678]\)?(를|가|와) /.test(t), t);
  }
});
