// 문제 풀기: 문제은행(math-drill) 문제를 화면에서 푸는 칸으로 바꾸고, 채점하고, 그림 힌트와 풀이를 만들어요
import { divisors } from './path.js';
import { josa } from './words.js';
const NUM = (s) => Number(String(s).replace('−', '-'));
const calc = (e) => e.split('*').map(Number);
/** 답을 쓰는 칸. pre·post 는 칸 앞뒤에 보이는 글자 */
export function fields(p) {
  const c = p.chk;
  if (c.t === 'divisors' || c.t === 'multiples') return [{ list: c.list, pre: '', post: '' }];
  if (c.t === 'gcdlcm') return [{ val: c.g, pre: '최대공약수' }, { val: c.l, pre: '최소공배수' }];
  if (c.dots) { const [a, b] = calc(c.expr); return [{ val: a, pre: '' }, { val: b, pre: '×' }, { val: a * b, pre: '=' }]; }
  if (c.t === 'eq') { const x = /<i>x<\/i>/.test(p.ans); return [{ val: NUM(c.x), pre: x ? 'x =' : '', post: x ? '' : tail(p.ans) }]; }
  if (c.val === undefined || Number.isNaN(NUM(c.val))) return null;   // 화면에서 풀 수 없는 문제
  return [{ val: NUM(c.val), pre: '', post: tail(p.ans) }];
}
const tail = (s) => (/^[−-]?\d+\s*([^\d<=]*)$/.exec(s) || [, ''])[1].trim();
/** got: 칸마다 쓴 글자. 돌려주는 값은 칸마다 맞았는지 */
export function judge(p, got) {
  const f = fields(p), v = got.map((s) => String(s).trim());
  if (f[0].list) { const a = v[0].split(/[\s,]+/).filter(Boolean).map(NUM), want = f[0].list; return [a.length === want.length && new Set(a).size === a.length && a.every((n) => want.includes(n))]; }
  if (p.chk.dots && NUM(v[0]) === f[1].val && NUM(v[1]) === f[0].val) return [true, true, v[2] !== '' && NUM(v[2]) === f[2].val];   // 3 × 7 을 7 × 3 으로 써도 맞아요
  return f.map((q, i) => /^[-−]?\d+$/.test(v[i]) && NUM(v[i]) === q.val);
}
/** 약수·배수를 쓰다가 틀렸을 때: 무엇이 빠졌고 무엇이 잘못 들어갔는지 */
export function listNote(p, text) {
  const c = p.chk, a = [...new Set(text.split(/[\s,]+/).filter(Boolean).map(NUM))], bad = a.filter((n) => !c.list.includes(n)), left = c.list.filter((n) => !a.includes(n)).length;
  if (bad.length) return c.t === 'divisors' ? `${c.n} ÷ ${bad[0]}${c.n % bad[0] ? `은(는) 나누어떨어지지 않아요` : ''}`.replace(/(\d+)은\(는\)/, (_, n) => josa(Number(n), '은', '는')) : `${josa(bad[0], '은', '는')} 여기에 들어가지 않아요`;
  return left ? `모두 맞아요! 아직 ${left}개가 더 있어요` : '같은 수를 두 번 쓰지 않았는지 봐요';
}
export function makeSet(GEN, id, level, count = 5, seed = Math.floor(Math.random() * 9e7) + 1e7) { return GEN.makeProblems(id, level, count * 3, seed).filter(fields).slice(0, count); }

/* ── 그림 힌트 ── */
const dots = (a, b) => `<svg class="fig" style="width:${a * 34}px" viewBox="0 0 ${a * 26 + 6} ${b * 26 + 6}" role="img" aria-label="${a}개씩 ${b}줄">` + Array.from({ length: a * b }, (_, i) => `<circle cx="${(i % a) * 26 + 16}" cy="${Math.floor(i / a) * 26 + 16}" r="9.5" fill="${Math.floor(i / a) % 2 ? '#F2A033' : '#E0573F'}"/>`).join('') + '</svg>';
const skipRow = (a, b, hide) => `<p class="skip">${Array.from({ length: b }, (_, i) => `<span${i === b - 1 && hide ? ' class="ask"' : ''}>${i === b - 1 && hide ? '?' : a * (i + 1)}</span>`).join('')}</p>`;
const pairs = (n, until = Infinity) => { const d = divisors(n).filter((k) => k * k <= n); return `<ul class="pairs">${d.map((k, i) => `<li>${i < until ? `${k} × ${n / k}` : `${k} × □`} = ${n}</li>`).join('')}</ul>`; };
const both2 = ([a, b]) => { const A = divisors(a), B = divisors(b), row = (n, L, M) => `<p class="rowset"><b>${n}</b>${L.map((k) => `<span${M.includes(k) ? ' class="hit"' : ''}>${k}</span>`).join('')}</p>`; return row(a, A, B) + row(b, B, A); };
const mult2 = ([a, b], l) => { const row = (n) => `<p class="rowset"><b>${n}</b>${Array.from({ length: Math.min(8, l / n - 1) }, (_, i) => `<span>${n * (i + 1)}</span>`).join('')}<span class="ask">${l / n > 9 ? '···' : '?'}</span></p>`; return row(a) + row(b); };
/** ax+b 꼴의 글자를 [a, b] 로 (분수·괄호·소수도 계산해서 알아내요) */
function lin(s) { const f = (x) => Number(new Function('x', `return ${s.replace(/(^|[^\d.])0+(?=\d)/g, '$1')}`)(x)), b = f(0); return [f(1) - b, b]; }
const tidy = (n) => { const r = Math.round(n * 1e6) / 1e6; return Number.isInteger(r) ? r : null; };
const show = (a, b) => { const X = a ? (a === 1 ? 'x' : a === -1 ? '−x' : `${a}x`.replace('-', '−')) : ''; return X + (b || !X ? (X ? (b < 0 ? ` − ${-b}` : ` + ${b}`) : `${b}`.replace('-', '−')) : ''); };
/** 방정식 풀이 단계 */
export function solveSteps(c) {
  let [a, b] = lin(c.lhs), [p, q] = lin(c.rhs), k = 1; while (k < 61 && [a, b, p, q].some((v) => tidy(v * k) === null)) k++;
  [a, b, p, q] = [a, b, p, q].map((v) => tidy(v * k)); const x = NUM(c.x), out = [];
  if (k > 1) out.push([`양쪽에 ${josa(k, '을', '를')} 곱해서 정수로 바꿔요`, `${show(a, b)} = ${show(p, q)}`]);
  else if (/\*\(/.test(c.lhs)) out.push(['괄호를 풀어요', `${show(a, b)} = ${show(p, q)}`]);
  if (p) { const A = a - p; out.push([p > 0 ? `양쪽에서 ${show(p, 0)} 빼기` : `양쪽에 ${show(-p, 0)} 더하기`, `${show(A, b)} = ${show(0, q)}`]); a = A; p = 0; }
  if (b) { out.push([b > 0 ? `양쪽에서 ${b} 빼기` : `양쪽에 ${-b} 더하기`, `${show(a, 0)} = ${show(0, q - b)}`]); q -= b; }
  if (a !== 1) out.push([`양쪽을 ${josa(a, '으로', '로').replace('-', '−')} 나누기`.replace(/1로|7로|8로/, (m) => m), `x = ${show(0, x)}`]);
  return out;
}
const eqSteps = (c, all) => { const s = solveSteps(c); return `<ol class="eqs">${s.slice(0, all ? 9 : 1).map(([t, e]) => `<li><span>${t}</span><b>${e.replace(/x/g, '<i>x</i>')}</b></li>`).join('')}</ol>`; };
/** 힌트: 답은 보여 주지 않고 생각할 거리를 그림으로 */
export function hint(p) {
  const c = p.chk;
  if (c.t === 'divisors') return { text: `곱해서 ${josa(c.n, '이', '가')} 되는 두 수를 짝으로 찾아요`, html: pairs(c.n, 1) };
  if (c.t === 'multiples') return { text: `${josa(c.n, '을', '를')} 1배, 2배, 3배 … 해요`, html: skipRow(c.n, 3, true) };
  if (c.t === 'gcd') return { text: '두 수의 약수 가운데 똑같이 있는 수를 찾아요. 가장 큰 수가 답이에요', html: both2(c.nums) };
  if (c.t === 'lcm') return { text: '두 수의 배수를 차례로 써 봐요. 처음으로 똑같이 나오는 수가 답이에요', html: mult2(c.nums, c.val) };
  if (c.t === 'gcdlcm') return { text: '똑같이 있는 약수 가운데 가장 큰 수, 똑같이 나오는 배수 가운데 가장 작은 수를 찾아요', html: both2(c.nums) + mult2(c.nums, c.l) };
  if (c.t === 'num' && /^\d+\*\d+$/.test(c.expr)) { const [a, b] = calc(c.expr); return a && b ? { text: `${a}씩 ${b}번 뛰어 세어 봐요`, html: dots(a, b) + skipRow(a, b, true) } : { text: '0개씩 있으면 모두 몇 개일까요?', html: '' }; }
  if (c.t === 'eq' && /^(\d+\*x|x\*\d+)$/.test(c.lhs)) { const a = Number(/\d+/.exec(c.lhs)[0]), n = Number(c.rhs); return { text: `${a}단을 외워서 ${josa(n, '이', '가')} 나오는 곳을 찾아요`, html: `<p class="skip">${Array.from({ length: 9 }, (_, i) => `<span${a * (i + 1) === n ? ' class="ask"' : ''}>${a * (i + 1)}</span>`).join('')}</p>` }; }
  if (c.t === 'eq') return { text: c.word ? `식으로 쓰면 ${word(c)} 예요` : '저울처럼 양쪽을 똑같이 바꿔요. 첫 단계는 이렇게 해요', html: eqSteps(c) };
  return { text: '문제를 한 번 더 천천히 읽어 봐요', html: '' };
}
const word = (c) => `${c.lhs} = ${c.rhs}`.replace(/\*/g, '').replace(/([+])/g, ' + ');
/** 풀이: 두 번 틀렸을 때와 다 푼 뒤에 */
export function solution(p) {
  const c = p.chk;
  if (c.t === 'divisors') return pairs(c.n);
  if (c.t === 'multiples') return skipRow(c.n, 5);
  if (c.t === 'gcd') return both2(c.nums) + `<p>함께 있는 약수 가운데 가장 큰 수: <b>${c.val}</b></p>`;
  if (c.t === 'lcm') { const [a, b] = c.nums; return `<p>${a} × ${c.val / a} = ${c.val}, ${b} × ${c.val / b} = ${c.val}</p><p>함께 있는 배수 가운데 가장 작은 수: <b>${c.val}</b></p>`; }
  if (c.t === 'gcdlcm') { const [a, b] = c.nums; return both2(c.nums) + `<p>${a} × ${c.l / a} = ${c.l}, ${b} × ${c.l / b} = ${c.l}</p>`; }
  if (c.t === 'eq' && !/^(\d+\*x|x\*\d+)$/.test(c.lhs)) return (c.word ? `<p>${word(c).replace(/x/g, '<i>x</i>')}</p>` : '') + eqSteps(c, true);
  if (c.t === 'eq') { const a = Number(/\d+/.exec(c.lhs)[0]); return skipRow(a, Number(c.x)) + `<p>${a}의 ${c.x}배가 ${c.rhs}</p>`; }
  if (/^\d+\*\d+$/.test(c.expr)) { const [a, b] = calc(c.expr); return a && b ? dots(a, b) + skipRow(a, b) : '<p>0과 어떤 수를 곱하면 언제나 0이에요</p>'; }
  return '';
}
