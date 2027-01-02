// 3학년 2학기 문제 내기. 미션 하나에 다섯 문제: 쉬움 → 보통 → 보통 → 어려움 → 보통
// 시험은 tests/problems3b.test.js
import { josa } from './problems4.js';
const near = (t, w, bad, n = 3) => { const s = new Set([w]); for (const v of t.mix(bad)) if (v > 0 && s.size < n) s.add(v); for (let k = 1; s.size < n; k++) s.add(w + k); return t.mix([...s]); };
/** 자리마다 나누기: 234 → [200, 30, 4] */
export const split = (n) => String(n).split('').map((d, i, l) => d * 10 ** (l.length - 1 - i)).filter(Boolean);
// ---------- 곱셈: 타일 광장 ----------
const til = (a, b, ask, sub) => { const A = split(a), B = split(b), p = B.flatMap((y) => A.map((x) => x * y)); return { key: `${a}x${b}`, a, b, want: a * b, ask: ask || `${a} × ${b}`, sub: sub || '타일은 모두 몇 장일까요?', help: [A.length * B.length > 1 ? '나누어 곱한 다음 모두 더해요' : '0을 떼고 곱한 다음 0을 붙여요', p.length > 1 ? `${p.join(' + ')}을 셈해요` : `${a / 10 ** (String(a).match(/0*$/)[0].length)} × ${b / 10 ** (String(b).match(/0*$/)[0].length)}에 0을 ${String(a).match(/0*$/)[0].length + String(b).match(/0*$/)[0].length}개 붙여요`] }; };
const car = (a, b) => String(a).split('').filter((d) => d * b > 9).length;
const three = (t, lo, hi) => { let a, b; do { a = t.int(112, 489); b = t.int(2, 9); } while (!(a % 10) || car(a, b) < lo || car(a, b) > hi); return [a, b]; };
const TILES = [
  (t, h) => { if (h === 0) return til(t.int(1, 4) * 100 + t.int(1, 4) * 10, 2); return til(...three(t, 0, 0)); }, (t, h) => til(...three(t, h ? h : 1, h ? h + 1 : 1)),
  (t, h) => h === 0 ? til(t.int(2, 9) * 10, t.int(2, 9) * 10) : til(t.int(h === 1 ? 12 : 34, h === 1 ? 49 : 98), t.int(2, h === 1 ? 5 : 9) * 10), (t, h) => { let a, b; do { a = t.int(12, h === 0 ? 24 : h === 1 ? 49 : 89); b = t.int(h === 2 ? 23 : 12, h === 0 ? 13 : h === 1 ? 35 : 78); } while (!(a % 10) || !(b % 10)); return til(a, b); },
  (t, h, i) => i === 3 ? (() => { const a = t.int(13, 29), b = t.int(12, 24); return til(a, b, `한 상자에 ${a}장씩 ${b}상자`, '타일은 모두 몇 장일까요?'); })() : i === 0 ? TILES[1](t, 1) : i === 1 ? (() => { const d = t.int(2, 6) * 10, a = 365; return t.int(0, 1) ? til(a, t.int(2, 4), undefined, '1년은 365일이에요') : til(24, d, undefined, `하루는 24시간, ${d}일은 몇 시간?`); })() : TILES[3](t, i === 2 ? 1 : 2),
];
// ---------- 나눗셈: 당근 나눔 바구니 ----------
const sh = (n, b, rem, ask, sub) => { const q = (n / b) | 0, r = n % b; return { key: `${n}/${b}`, n, b, want: q, r, rem, ask: ask || `${n} ÷ ${b}`, sub: sub || (rem ? '몫과 나머지를 적어요' : `바구니 ${b}개에 똑같이 나눠요`), help: [n > 99 ? '백 묶음, 십 묶음, 낱개 차례로 나눠요' : '십 묶음을 먼저 나누고, 남은 것은 낱개로 풀어 나눠요', rem ? `${b} × ${q} = ${b * q}이에요. 나머지는 ${josa(String(b), '보다', '보다')} 작아요` : `${b} × ${q >= 10 ? ((q / 10) | 0) * 10 : q} = ${b * (q >= 10 ? ((q / 10) | 0) * 10 : q)}부터 셈해 봐요`] }; };
const div2 = (t, ok) => { let b, q; do { b = t.int(2, 9); q = t.int(11, 49); } while (b * q > 99 || !ok(b * q, b, q)); return [b * q, b]; };
const SHARE = [
  (t, h) => { if (h === 0) { const q = t.int(1, 4), b = t.pick([2, 3, 4].filter((k) => k * q < 10)); return sh(q * b * 10, b); } return sh(...div2(t, (n, b) => ((n / 10) | 0) % b === 0 && n % 10)); }, (t, h) => sh(...div2(t, (n, b) => ((n / 10) | 0) % b > 0 && (h === 2 ? b > 3 : h === 0 ? b < 4 : true))),
  (t, h) => { let n, b; do { b = t.int(h === 2 ? 4 : 2, h === 0 ? 5 : 9); n = h === 0 ? t.int(11, 39) : t.int(31, 98); } while (!(n % b) || (h === 0 && n / b > 9)); return sh(n, b, 1); },
  (t, h) => { let n, b; do { b = t.int(2, h === 0 ? 4 : 9); n = h === 0 ? t.int(1, 4) * 100 * b / 1 : t.int(121, 899); } while (n > 960 || (h === 1 && n % b) || (h === 2 && !(n % b)) || (h > 0 && (n / b) % 10 === 0)); return sh(n, b, 1); },
  (t, h, i) => { if (i === 3) { const b = t.int(4, 9), q = t.int(6, 15), r = t.int(1, b - 1); return { key: `c${b},${q},${r}`, n: b * q + r, b, want: b * q + r, r: 0, back: [q, r], ask: `□ ÷ ${b} = ${q} … ${r}`, sub: '□에 들어갈 수를 적어요', help: ['나누는 수와 몫을 곱하고 나머지를 더해요', `${b} × ${q} = ${b * q}, 여기에 ${josa(String(r), '을', '를')} 더해요`] }; } if (i === 1) { let n, b; do { b = t.int(3, 8); n = t.int(30, 90); } while (!(n % b)); return sh(n, b, 1, `당근 ${n}개를 ${b}마리에게`, '똑같이 몇 개씩 주고 몇 개 남을까요?'); } return SHARE[[1, 0, 2, 0, 3][i]](t, 1); },
];
// ---------- 원: 컴퍼스 썰매장 ----------
const rset = (r, ask, help) => ({ key: ask, as: 'set', want: r, ask, sub: '컴퍼스를 벌려 원을 그려요', help });
// 그림: 선 하나는 [각도1, 각도2](원 위의 두 점) 또는 [각도](중심에서 원까지)
const LN = { rad: (a) => [a], dia: (a) => [a, a + 180], cho: (a, d) => [a, a + d] };
const pickL = (t, want, h) => { const a = t.int(0, 11) * 30 + 15, L = [{ k: 'dia', p: LN.dia(a) }, { k: 'rad', p: LN.rad(a + t.pick([60, 120, 240])) }, { k: 'cho', p: LN.cho(a + 40, h === 2 ? 120 : 80) }], l = t.mix(L), N = { dia: '지름', rad: '반지름' }; return { key: want + h + a, as: 'pick', lines: l.map((v) => v.p), want: l.findIndex((v) => v.k === want[0]), ask: want[1] || `원의 ${N[want[0]]}을 찾아요`, sub: '그림에서 골라요', help: want[0] === 'dia' ? ['지름은 원의 중심을 지나요', '원 위의 두 점을 잇고 중심을 지나는 선분이에요'] : ['반지름은 원의 중심에서 시작해요', '원의 중심과 원 위의 한 점을 이은 선분이에요'] }; };
const num = (o, t, w, bad) => ({ ...o, key: o.ask + o.sub + JSON.stringify(o.fig || ''), as: 'num', want: w, list: near(t, w, bad) });
const rowQ = (t, h) => { const n = h === 0 ? 2 : 3, r = t.int(2, h === 2 ? 8 : 5), ends = h === 1 ? 'edge' : 'mid', w = ends === 'mid' ? 2 * r * (n - 1) : 2 * r * n; return num({ fig: { n, r, ends }, ask: '빨간 선분의 길이는?', sub: `반지름이 ${r}cm인 원 ${n}개가 맞닿아 있어요`, help: [ends === 'mid' ? '중심에서 중심까지 반지름이 몇 번 들어가는지 세어요' : '지름이 몇 번 들어가는지 세어요', ends === 'mid' ? `반지름이 ${2 * (n - 1)}번이에요` : `지름 ${2 * r}cm가 ${n}번이에요`] }, t, w, [w + r, w - r, w + 2, 2 * w]); };
const RING = [
  (t, h, i) => pickL(t, i === 3 ? ['dia', '가장 긴 선분을 찾아요'] : [i % 2 ? 'rad' : 'dia'], h), (t, h) => { const r = t.int(h === 0 ? 2 : 3, 9); return rset(r, `반지름이 ${r}cm인 원`, ['컴퍼스를 벌린 길이가 반지름이에요', `${r}cm만큼 벌려요`]); },
  (t, h, i) => { const r = t.int(2, 9); if (i % 2) return num({ ask: t.int(0, 1) ? `반지름이 ${r}cm인 원의 지름` : `지름이 ${2 * r}cm인 원의 반지름`, sub: '몇 cm일까요?', help: ['지름은 반지름의 2배예요', `반지름이 ${r}cm면 지름은 ${2 * r}cm예요`], fig: { n: 1, r, ends: 'mid' } }, t, 0, []); return rset(r, `지름이 ${2 * r}cm인 원`, ['반지름은 지름의 반이에요', `${2 * r}의 반은 ${r}이에요`]); },
  (t, h) => rowQ(t, h), (t, h, i) => i === 0 ? pickL(t, ['dia'], 2) : i === 3 ? (() => { const r = t.int(2, 7), w = 4 * r; return num({ fig: { n: 1, r, ends: 'mid', box: 1 }, ask: '정사각형 네 변의 길이의 합은?', sub: `반지름이 ${r}cm인 원이 꼭 맞게 들어 있어요`, help: ['정사각형의 한 변은 원의 지름과 같아요', `한 변이 ${2 * r}cm예요. 네 번 더해요`] }, t, 8 * r, [w, 8 * r + 4, 6 * r]); })() : RING[[0, 2, 3, 0, 2][i]](t, 1, i === 4 ? 2 : 1),
];
{ const f = RING[2]; RING[2] = (t, h, i) => { const q = f(t, h, i); if (q.as === 'num') { const r = q.fig.r, w = /의 지름$/.test(q.ask) ? 2 * r : r; q.want = w; q.list = near(t, w, [w * 2, w + 1, w - 1, w + 2, r]); } return q; }; }
// ---------- 분수: 초콜릿 공장 ----------
const F = (n, d) => `{${n}/${d}}`, MX = (n, d) => `${(n / d) | 0}{${n % d}/${d}}`;
const gq = (t, h) => { const d = t.int(2, h === 0 ? 4 : 6), g = t.int(2, h === 2 ? 5 : 4), k = h === 0 ? 1 : t.int(2, d - 1) || 1; return [d, g, Math.min(k, d - 1)]; };
const some = (t, h) => { const [d, g, k] = gq(t, h), n = d * g; return { key: `o${n},${k}/${d}`, as: 'set', rows: d, cols: g, want: g * k, max: n, ask: `${josa(String(n), '의', '의')} ${F(k, d)}`, sub: '그만큼 초콜릿을 담아요', help: [`${n}개를 ${d}묶음으로 똑같이 나눈 것 가운데 ${k}묶음이에요`, `한 묶음은 ${g}개예요`] }; };
const part = (t, h) => { const d = t.int(3, h === 0 ? 4 : 6), w = h === 2 ? 2 : 1, n = w * d + t.int(1, d - 1); return { key: `p${n}/${d}`, as: 'set', bars: 3, d, want: n, max: 3 * d, ask: h === 1 ? MX(n, d) : F(n, d), sub: `한 판은 ${d}조각이에요. 그만큼 담아요`, help: [`한 판은 ${F(d, d)}와 같아요`, h === 1 ? `${w}판은 ${w * d}조각, 여기에 ${n % d}조각을 더해요` : `${F(1, d)}이 ${n}개예요. 한 판을 넘어요`] }; };
const fpick = (t, w, bad, ask, sub, help, o = {}) => ({ key: ask + w, as: 'pick', list: t.mix([w, ...bad]), want: w, ask, sub, help, ...o });
const CHOCO = [
  (t, h) => some(t, h), (t, h) => part(t, h),
  (t, h, i) => { const d = t.int(4, 9), K = [['진분수', F(t.int(1, d - 1), d), '분자가 분모보다 작은 분수예요'], ['가분수', F(d + t.int(0, 4), d), '분자가 분모와 같거나 분모보다 큰 분수예요'], ['대분수', `${t.int(1, 4)}${F(t.int(1, d - 1), d)}`, '자연수와 진분수로 이루어진 분수예요']], w = [0, 1, 2, 1, 0][i]; return fpick(t, K[w][1], K.filter((_, k) => k !== w).map((k) => k[1]), `${K[w][0]}를 찾아요`, '알맞은 분수를 골라요', ['분자와 분모를 견주어 봐요', K[w][2]], { name: K[w][0] }); },
  (t, h, i) => { const d = t.int(3, h === 0 ? 5 : 8), w = t.int(1, h === 2 ? 4 : 2), n = w * d + t.int(1, d - 1); return i % 2 ? fpick(t, F(n, d), [F(n + d, d), F(n - 1 > d ? n - 1 : n + 1, d)], MX(n, d), '크기가 같은 가분수는?', [`자연수 ${josa(String(w), '을', '를')} 분수로 바꾸면 ${F(w * d, d)}예요`, `${w * d}와 ${n % d}를 더해요`]) : fpick(t, MX(n, d), [MX(n + d, d), `${w}${F(n % d === d - 1 ? n % d - 1 || d - 1 + 0 : n % d + 1, d)}`].filter((v) => v !== MX(n, d)).concat(d - 1 === 1 ? [] : []), F(n, d), '크기가 같은 대분수는?', [`${n} ÷ ${d}의 몫과 나머지를 봐요`, `${d}조각이 ${w}번, ${n % d}조각이 남아요`]); },
  (t, h, i) => { if (i === 1 || i === 3) { const d = t.int(4, 9); let a, b; do { a = t.int(d + 1, 3 * d); b = t.int(d + 1, 3 * d); } while (a === b || !(a % d) || !(b % d) || (i === 3 && ((a / d) | 0) !== ((b / d) | 0))); const A = F(a, d), B = MX(b, d); return fpick(t, a > b ? A : B, [a > b ? B : A], '더 큰 분수는?', '한 가지 분수로 바꾸어 견주어요', ['가분수를 대분수로 바꾸어 봐요', `${A}는 ${MX(a, d)}예요`], { name: 'big', key: `b${a},${b}/${d}` }); } return i === 0 ? some(t, 1) : i === 2 ? part(t, 2) : CHOCO[3](t, 1, 0); },
];
// ---------- 들이와 무게: 말랑 주방 ----------
export const UT = { L: ['L', 'mL'], kg: ['kg', 'g'] };
export const ut = (u, v) => [v >= 1000 || !v ? `${(v / 1000) | 0}${UT[u][0]}` : '', v % 1000 ? `${v % 1000}${UT[u][1]}` : ''].filter(Boolean).join(' ');
const gr2 = (s) => s.replace(/g(는|와|를|예요|로)(?![가-힣])/g, (_, j) => 'g' + { 는: '은', 와: '과', 를: '을', 예요: '이에요', 로: '으로' }[j]); // 그램은, 킬로그램과
const ck = (u, v, ask, sub, help) => ({ key: u + ask, u, want: v, ask, sub: sub || (u === 'L' ? '그만큼 물을 부어요' : '그만큼 밀가루를 올려요'), help: u === 'kg' ? help.map(gr2) : help }), h3 = (t, a, b) => t.int(a, b) * 100;
const conv = (t, u, h) => { const [A, B] = UT[u], k = t.int(1, h === 0 ? 3 : 6), m = h === 0 ? 0 : t.int(1, 9) * 100, v = k * 1000 + m; return h === 1 && t.int(0, 1) ? ck(u, v, `${k}${A}보다 ${m}${B} 더 많은 ${u === 'L' ? '들이' : '무게'}`, '', [`${A}와 ${B}를 따로 맞춰요`, ut(u, v) + '예요']) : ck(u, v, `${v}${B}`, '', [`1000${B}는 1${A}와 같아요`, `${ut(u, v)}예요`]); };
const calc = (t, u, plus, h) => { const [A, B] = UT[u]; let a, b, c; do { a = h3(t, 11, 48); b = h3(t, 11, 39); c = plus ? a % 1000 + b % 1000 >= 1000 : a % 1000 < b % 1000; } while ((plus ? a + b > 6900 : a - b < 300) || !(a % 1000) || !(b % 1000) || c !== (h === 2)); const w = plus ? a + b : a - b; return ck(u, w, `${ut(u, a)} ${plus ? '+' : '−'} ${ut(u, b)}`, '', [`${A}는 ${A}끼리, ${B}는 ${B}끼리 ${plus ? '더해요' : '빼요'}`, h === 2 ? (plus ? `1000${B}가 넘으면 1${A}로 바꿔요` : `1${A}를 1000${B}로 바꾸어 빼요`) : `${ut(u, w)}예요`]); };
const COOK = [(t, h) => conv(t, 'L', h), (t, h, i) => calc(t, 'L', i % 2 === 0, h), (t, h) => conv(t, 'kg', h), (t, h, i) => calc(t, 'kg', i % 2 === 0, h),
  (t, h, i) => { if (i === 1) { const k = t.int(2, 5), m = t.pick([200, 300, 500]); return ck('L', k * m, `${m}mL짜리 컵으로 ${k}번 부은 물`, '', [`${m}mL를 ${k}번 더해요`, `${k * m}mL예요`]); } if (i === 3) { const b = t.int(3, 9) * 100, a = h3(t, 13, 48) + 0, w = a; return ck('kg', w, `바구니째 ${ut('kg', a + b)}, 바구니는 ${b}g`, '밀가루만의 무게를 올려요', ['모두의 무게에서 바구니 무게를 빼요', `${ut('kg', a + b)} − ${b}g이에요`]); } return calc(t, i === 4 ? 'L' : 'kg', i === 0, i === 2 ? 2 : 1); }];
// ---------- 자료의 정리: 알 모으기 농장(그림그래프) ----------
export const FARM = ['초록', '노을', '바람', '햇살'];
const gr = (t, h) => { let v; do v = Array.from({ length: 4 }, () => t.int(1, 4) * 10 + t.int(h ? 1 : 0, h === 2 ? 9 : 5)); while (new Set(v).size < 4 || v.some((k) => k % 10 > 6)); return v; };
const fq = (v, as, want, ask, sub, help, o = {}) => ({ key: as + ask + v, v, as, want, ask, sub, help, ...o }), BIG = '큰 바구니는 10개, 알은 1개예요';
const eggN = (f) => (t, h, i) => { const q = f(t, h, i); if (q.as === 'num' && !q.list) { const w = q.want; q.list = near(t, w, [w + 1, w - 1, w + 10, w - 10, (w % 10) * 10 + ((w / 10) | 0)]); } return q; };
const EGGS = [
  (t, h) => { const v = gr(t, h), i = t.int(0, 3); return fq(v, 'num', v[i], `${FARM[i]} 농장의 알은 몇 개?`, BIG, ['큰 바구니부터 세어요', `큰 바구니 ${(v[i] / 10) | 0}개와 알 ${v[i] % 10}개예요`], { row: i }); },
  (t, h) => { const v = gr(t, h), i = t.int(0, 3); return fq(v, 'draw', v[i], `${FARM[i]} 농장의 알은 ${v[i]}개`, '그림그래프의 빈 줄을 채워요', [BIG, `십의 자리는 큰 바구니, 일의 자리는 알이에요`], { row: i }); },
  (t, h, i) => { const v = gr(t, 1), s = [...v].sort((a, b) => b - a), [n, w] = [['가장 많은', s[0]], ['가장 적은', s[3]], ['두 번째로 많은', s[1]], ['두 번째로 적은', s[2]], ['가장 많은', s[0]]][i]; return fq(v, 'col', v.indexOf(w), `알이 ${n} 농장`, '그래프에서 골라요', ['큰 바구니의 수를 먼저 견주어요', '큰 바구니의 수가 같으면 알의 수를 견주어요']); },
  (t, h, i) => { const v = gr(t, 1); let a, b; do { a = t.int(0, 3); b = t.int(0, 3); } while (a === b || (i % 2 && v[a] <= v[b]) || (!(i % 2) && v[a] + v[b] > 99)); return i % 2 ? fq(v, 'num', v[a] - v[b], `${FARM[a]} 농장은 ${FARM[b]} 농장보다 몇 개 더?`, BIG, ['두 농장의 알을 각각 세어 빼요', `${v[a]} − ${v[b]}`]) : fq(v, 'num', v[a] + v[b], `${FARM[a]} 농장과 ${FARM[b]} 농장의 알을 더하면?`, BIG, ['두 농장의 알을 각각 세어 더해요', `${v[a]} + ${v[b]}`]); },
  (t, h, i) => { if (i === 3 || i === 1) { let v, s; do { v = gr(t, 1).map((k) => (k > 29 ? k - 20 : k)); s = v.reduce((a, b) => a + b, 0); } while (new Set(v).size < 4); const k = t.int(0, 3); return fq(v, 'draw', v[k], `네 농장의 알은 모두 ${s}개예요`, `${FARM[k]} 농장의 빈 줄을 채워요`, ['모두의 수에서 다른 세 농장의 알을 빼요', `${s}에서 ${josa(String(s - v[k]), '을', '를')} 빼요`], { row: k }); } return EGGS[[2, 0, 3, 0, 0][i]](t, 1, i); },
];
export const MAKE3B = { tiles: TILES, share: SHARE, ring: RING, choco: CHOCO, cook: COOK, eggs: EGGS.map(eggN) };
