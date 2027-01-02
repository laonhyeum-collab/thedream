// 6학년(1학기) 문제 내기. 미션 하나에 다섯 문제: 쉬움 → 보통 → 보통 → 어려움 → 보통
// 소수는 모두 100배 한 자연수로 셈해서 틀리지 않게 해요. 분수는 {3/4}로 적으면 화면에서 위아래로 쌓여요. 시험은 tests/problems6.test.js
import { josa } from './problems4.js';
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** 100배 한 수를 소수로: 135 → 1.35 */
export const dot = (h) => String(h / 100);
export const fr = (a, b) => { const g = gcd(a, b); return b / g === 1 ? String(a / g) : `{${a / g}/${b / g}}`; };
const mixed = (a, b) => (a > b ? `${Math.floor(a / b)}{${a % b}/${b}}` : `{${a}/${b}}`);

// ---------- 분수의 나눗셈: 젤리 a/b를 p명에게. 한 접시에 1/d짜리 n조각 ----------
const serve = (a, b, p, ask, sub, help) => ({ key: `${a}/${b}/${p}`, a, b, p, ask, sub, want: [a / gcd(a, b * p), b * p / gcd(a, b * p)], help });
const FRAC = [
  (t, h) => { let a, p; do { a = h === 0 ? 1 : h === 1 ? t.int(1, 3) : t.int(2, 4); p = t.int(2, 5); } while (a >= p || gcd(a, p) > 1); return serve(a, 1, p, `${a} ÷ ${p}`, `젤리 ${a}개를 ${p}명에게 똑같이 나눠요`, [`젤리 하나를 ${p}조각으로 잘라 봐요`, `{1/${p}}짜리 조각이 한 접시에 ${a}개예요`]); },
  (t, h) => { let a, p; do { a = h === 0 ? t.int(3, 5) : t.int(3, 7); p = h === 0 ? 2 : t.int(2, 4); } while (a <= p || gcd(a, p) > 1 || (h === 2 && p < 3)); return serve(a, 1, p, `${a} ÷ ${p}`, `젤리 ${a}개를 ${p}명에게 똑같이 나눠요`, [`한 명이 ${Math.floor(a / p)}개보다 많이 먹어요. 하나를 ${p}조각으로 잘라요`, `모두 ${a * p}조각이니 ${p}명으로 나누면 ${a}조각씩이에요`]); },
  (t, h) => { let n, p, b; do { n = h ? t.int(1, 4) : t.int(1, 2); p = t.int(2, h === 2 ? 4 : 3); b = t.int(n * p + 1, 9); } while (n * p >= 9 || b > 9 || (h === 2 && n < 2)); return serve(n * p, b, p, `{${n * p}/${b}} ÷ ${p}`, `젤리 {${n * p}/${b}}개를 ${p}명에게 똑같이 나눠요`, [`{1/${b}}짜리 조각이 ${n * p}개 있어요`, `${n * p}조각을 ${p}명으로 나누면 ${n}조각씩이에요`]); },
  (t, h) => { let a, b, p; do { b = t.int(2, h ? 5 : 3); a = t.int(1, b - 1); p = t.int(2, h === 2 ? 5 : 4); } while (a % p === 0 || gcd(a, b) > 1 || (h === 0 && a > 1) || (h === 2 && a < 2)); return serve(a, b, p, `{${a}/${b}} ÷ ${p}`, `젤리 {${a}/${b}}개를 ${p}명에게 똑같이 나눠요`, [`${a}조각은 ${p}명에게 못 나눠요. 더 잘게 잘라요`, `조각마다 ${p}으로 더 자르면 {1/${b * p}}짜리가 ${a * p}개예요`]); },
  (t, h, i) => { let a, b, p; do { b = t.int(2, h === 0 ? 2 : 4); a = t.int(b + 1, b * 2 + (h === 2 ? b - 1 : 0)); p = t.int(2, h === 2 ? 4 : 3); } while (a % b === 0 || gcd(a, b) > 1 || a * p > 40 || (i === 3 && a % p === 0)); const q = mixed(a, b); return serve(a, b, p, `${q} ÷ ${p}`, i % 2 ? `젤리 ${q}개를 ${p}명이 똑같이 먹어요` : '대분수를 가분수로 바꿔 생각해요', [`${q}은 {1/${b}}짜리 ${a}조각이에요`, a % p ? `조각마다 ${p}으로 더 자르면 한 접시에 ${a}조각이에요` : `${a}조각을 ${p}명으로 나누면 ${a / p}조각씩이에요`]); },
];

// ---------- 각기둥과 각뿔. 모양은 { k: 'prism' | 'pyramid', n, bad } ----------
const NUM = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각' }; export const nameOf = (s) => NUM[s.n] + (s.k === 'prism' ? '기둥' : '뿔');
export const COUNT = { face: (s) => s.n + (s.k === 'prism' ? 2 : 1), edge: (s) => s.n * (s.k === 'prism' ? 3 : 2), corner: (s) => (s.k === 'prism' ? s.n * 2 : s.n + 1) };
const S = (k, n, bad = '') => ({ k, n, bad }), flip = (k) => (k === 'prism' ? 'pyramid' : 'prism'), sameS = (a, b) => a.k === b.k && a.n === b.n && a.bad === b.bad, other = (t, n) => t.pick([3, 4, 5, 6].filter((v) => v !== n));
const choose = (t, key, ok, bad, rest) => ({ key, ...rest, want: ok, list: t.mix([ok, ...bad]) });
const SOLID = [
  (t, h) => { const k = t.pick(['prism', 'pyramid']), n = t.int(3, 6), ok = S(k, n), base = `밑면이 ${NUM[n]}형`; const ask = h === 0 ? `${nameOf(ok)}을 골라요` : h === 1 ? `${base}인 ${k === 'prism' ? '각기둥' : '각뿔'}` : `${base}, 옆면은 모두 ${k === 'prism' ? '직사각형' : '삼각형'}`; return choose(t, nameOf(ok) + h, ok, [S(flip(k), n), S(k, other(t, n))], { as: 'solid', ask, sub: '알맞은 기둥이나 뿔을 눌러요', help: ['밑면의 모양이 이름이 돼요', k === 'prism' ? '각기둥은 위와 아래의 모양이 똑같아요' : '각뿔은 위로 갈수록 뾰족해져요'] }); },
  (t, h) => { const k = h === 0 ? 'prism' : t.pick(['prism', 'pyramid']), n = h === 0 ? t.int(3, 4) : t.int(3, 6), s = S(k, n), w = t.pick(h === 0 ? ['face', 'corner'] : h === 1 ? ['face', 'edge', 'corner'] : ['edge', 'corner']), N = { face: '면', edge: '모서리', corner: '꼭짓점' }[w], ok = COUNT[w](s), bad = [...new Set([COUNT.face(s), COUNT.edge(s), COUNT.corner(s), ok + 1, ok + 2, ok - 1])].filter((v) => v !== ok).slice(0, 2); const why = { prism: { face: `옆면 ${n}개에 밑면 2개를 더해요`, edge: `위 ${n}개, 아래 ${n}개, 옆 ${n}개예요`, corner: `위에 ${n}개, 아래에 ${n}개예요` }, pyramid: { face: `옆면 ${n}개에 밑면 1개를 더해요`, edge: `밑면에 ${n}개, 옆에 ${n}개예요`, corner: `밑면에 ${n}개, 뾰족한 곳에 1개예요` } }[k][w]; return choose(t, nameOf(s) + w, ok, bad, { as: 'count', s, w, ask: `${nameOf(s)}의 ${josa(N, '은', '는')} 몇 개?`, sub: `돌려 보고, ${josa(N, '을', '를')} 눌러 불을 켜며 세어요`, help: ['뒤쪽에 숨은 것도 돌려서 세어요', why] }); },
  (t, h) => { const n = h === 0 ? t.int(3, 4) : t.int(3, 6), ok = S('prism', n), bad = h === 0 ? [S('pyramid', n), S('prism', other(t, n))] : [S('prism', n, 'less'), h === 2 ? S('prism', n, 'twin') : S('prism', other(t, n))]; return choose(t, nameOf(ok) + h, ok, bad, { as: 'net', ask: `접으면 ${nameOf(ok)}이 되는 전개도`, sub: '머릿속으로 접어 보고 골라요', help: [`밑면 2개와 옆면 ${n}개가 있어야 해요`, '밑면은 옆면을 사이에 두고 위와 아래에 하나씩 있어요'] }); },
  (t, h) => { const n = h === 0 ? t.int(3, 4) : t.int(3, 6), ok = S('pyramid', n), bad = h === 0 ? [S('prism', n), S('pyramid', other(t, n))] : [S('pyramid', n, 'less'), h === 2 ? S('pyramid', other(t, n)) : S('prism', n)]; return choose(t, nameOf(ok) + h, ok, bad, { as: 'net', ask: `접으면 ${nameOf(ok)}이 되는 전개도`, sub: '머릿속으로 접어 보고 골라요', help: [`밑면 1개와 삼각형 옆면 ${n}개가 있어야 해요`, '밑면의 변마다 삼각형이 하나씩 붙어요'] }); },
  (t, h, i) => { if (i % 2) return SOLID[t.pick([2, 3])](t, 2); const k = i ? t.pick(['prism', 'pyramid']) : 'prism', n = t.int(4, 6), ok = S(k, n), two = t.pick([['edge', '모서리'], ['corner', '꼭짓점']]), c = COUNT[two[0]](ok); return choose(t, nameOf(ok) + two[0], ok, [S(flip(k), n), S(k, n === 6 ? 5 : n + 1)], { as: 'solid', ask: `면이 ${COUNT.face(ok)}개, ${two[1]}이 ${c}개인 것은?`.replace('모서리이', '모서리가'), sub: '수를 세어 알맞은 모양을 찾아요', help: [k === 'prism' ? '각기둥은 면의 수가 옆면의 수보다 2 커요' : '각뿔은 면의 수가 옆면의 수보다 1 커요', `옆면이 ${n}개인 ${k === 'prism' ? '각기둥' : '각뿔'}을 찾아요`] }); },
];

// ---------- 소수의 나눗셈: 강 L m를 n번에. 모두 100배 한 수 ----------
const jump = (w, n, ask, sub, help) => { const L = w * n; return { key: `${L}/${n}`, L, n, want: w, ask: ask || `${dot(L)} ÷ ${n}`, sub: sub || `강 ${dot(L)} m를 똑같이 ${n}번에 건너요`, help: help || [`${L % 10 ? L : L / 10} ÷ ${n}을 먼저 하고 소수점을 찍어요`, `${L % 10 ? L : L / 10} ÷ ${n} = ${L % 10 ? w : w / 10}이에요. 소수점은 어디에 찍을까요?`] }; };
const even = (L, n) => String(L).split('').every((d) => +d % n === 0);
const DEC = [
  (t, h) => { let w, n; do { n = t.int(2, h ? 4 : 3); w = h === 0 ? t.int(11, 43) * 10 : t.int(111, 434); } while (!even(w * n, n) || w * n > 999 || w * n % 100 === 0 || (w % 10 === 0) !== (h === 0) || (h && Math.floor(w / 10) % 10 === 0)); return jump(w, n); },
  (t, h) => { let w, n; do { n = t.int(2, h === 2 ? 7 : 6); w = h === 0 ? t.int(12, 28) * 10 : t.int(112, h === 2 ? 389 : 268); } while (even(w * n, n) || (w % 10 === 0) !== (h === 0) || Math.floor(w / 10) % 10 === 0 || w * n % 10 === 0 && h > 0); return jump(w, n); },
  (t, h) => { let w, n; do { n = t.int(h ? 3 : 2, 9); w = h === 0 ? t.int(2, 9) * 10 : t.int(12, 96); } while (w * n < 100 && h === 2 || w * n >= 100 * n || (h && (w % 10 === 0 || w * n % 10 === 0))); return jump(w, n, '', '', ['나누어지는 수가 더 작으면 몫은 1보다 작아요', `0.01이 ${w * n}개예요. ${n}으로 나누면 ${w}개씩이에요`]); },
  (t, h) => { let w, n; if (h === 0) { n = t.pick([2, 4, 6]); w = t.int(1, 3) * 100 + t.pick([5, 15, 25, 35, 45]); } else { do { n = t.int(2, 8); w = h === 1 ? t.int(1, 3) * 100 + t.int(2, 9) : t.pick([105, 205, 305, 145, 165, 235, 255, 275, 345]); } while (h === 2 && w * n % 10); } const L = w * n; return jump(w, n, '', '', [Math.floor(w / 10) % 10 === 0 ? '나눌 수 없는 자리에는 몫에 0을 써요' : '나누어떨어지지 않으면 뒤에 0이 있다고 생각해요', `${L} ÷ ${n} = ${w}이에요. 소수점은 어디에 찍을까요?`]); },
  (t, h, i) => { let w, n, L; do { n = t.pick(h === 0 ? [2] : h === 1 ? [4, 5] : [4, 8]); L = t.int(h === 0 ? 3 : 2, h === 2 ? 30 : 17); w = L * 100 / n; } while (!Number.isInteger(w) || L % n === 0 || (h === 2 && w % 50 === 0)); return jump(w, n, i % 2 ? `강 ${L} m를 ${n}번에 똑같이 뛰면?` : '', i % 2 ? '한 번에 몇 m씩 뛰는지 셈해요' : '', [L > n ? `${L} ÷ ${n}의 몫은 ${Math.floor(L / n)}보다 크고 ${Math.floor(L / n) + 1}보다 작아요` : '몫은 1보다 작아요', `${L}을 ${L * 100 % (n * 10) ? `${L}.00` : `${L}.0`}으로 생각하고 나눠요`]); },
];

// ---------- 비와 비율: 빨강 R컵, 노랑 Y컵. lock은 미리 부어 둔 것, total은 모두 몇 컵 ----------
const brew = (R, Y, ask, sub, help, o = {}) => ({ key: `${R}:${Y}${ask}`, want: [R, Y], ask, sub, help, ...o });
const pair = (t, hi) => { let a, b; do { a = t.int(1, hi); b = t.int(1, hi); } while (a === b || gcd(a, b) > 1); return [a, b]; };
const part = (R, N) => brew(R, N - R, '', '', [], { total: N });
const RATIO = [
  (t, h) => { const [a, b] = pair(t, h ? 7 : 5), kind = h === 0 ? 0 : h === 1 ? t.int(1, 2) : t.int(2, 3); return [() => brew(a, b, `빨강 : 노랑 = ${a} : ${b}`, '비에 맞게 물감을 부어요', ['앞의 수가 빨강, 뒤의 수가 노랑이에요', `빨강 ${a}컵, 노랑 ${b}컵이에요`]), () => brew(a, b, `노랑에 대한 빨강의 비 ${a} : ${b}`, '「~에 대한」이 기준이에요', ['기준이 되는 수는 뒤에 써요', `노랑이 기준이라 노랑이 ${b}컵이에요`]), () => brew(b, a, `빨강에 대한 노랑의 비 ${a} : ${b}`, '「~에 대한」이 기준이에요', ['기준이 되는 수는 뒤에 써요', `빨강이 기준이라 빨강이 ${b}컵이에요`]), () => brew(a, b, `빨강의 노랑에 대한 비 ${a} : ${b}`, '「~에 대한」이 기준이에요', ['노랑에 대한 비이니 노랑이 기준이에요', `기준인 노랑이 ${b}컵이에요`])][kind](); },
  (t, h) => { let a, b, k; do { [a, b] = pair(t, h === 2 ? 7 : 5); k = t.int(2, h ? 4 : 3); } while (a * k > 20 || b * k > 20); const r = t.int(0, 1), [n, v, m] = r ? ['빨강', a * k, '노랑'] : ['노랑', b * k, '빨강']; return brew(a * k, b * k, `빨강 : 노랑 = ${a} : ${b}와 같은 색`, `${n}은 벌써 ${v}컵 들어 있어요. ${m}을 맞춰요`, [`${n}이 ${r ? a : b}컵에서 ${v}컵으로 몇 배가 됐나요?`, `${k}배가 됐으니 ${m}도 ${k}배예요`], { lock: r ? 'R' : 'Y' }); },
  (t, h) => { let R, Y, v; if (h === 0) { [R, Y] = pair(t, 7); if (R > Y) [R, Y] = [Y, R]; v = `{${R}/${Y}}`; } else { const [a, b] = t.pick(h === 1 ? [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]] : [[3, 2], [5, 2], [6, 5], [7, 5], [5, 4], [7, 20], [9, 20], [7, 4]]); [R, Y] = [a, b]; v = String(a / b); } return brew(R, Y, `노랑에 대한 빨강의 비율 ${v}`, '(비율) = (빨강) ÷ (노랑)', [h ? `${v}을 분수로 바꿔 봐요` : '분수의 분모가 기준인 노랑이에요', `{${R}/${Y}}이니 노랑이 ${Y}컵일 때 빨강은 ${R}컵이에요`]); },
  (t, h) => { const N = [10, 20, 25][h], R = h === 0 ? t.int(1, 9) : h === 1 ? t.pick([3, 5, 7, 9, 11, 13, 15, 1]) : t.pick([3, 4, 6, 7, 8, 9, 11, 12, 13]), p = R * 100 / N; return { ...part(R, N), key: `${p}%${N}`, ask: `빨강이 전체의 ${p}%`, sub: `모두 ${N}컵이 되게 부어요`, help: [`${p}%는 {${p}/100}이에요`, `{${p}/100} = {${R}/${N}}이니 빨강은 ${R}컵이에요`] }; },
  (t, h, i) => { const v = i % 5; if (v === 0) { const R = t.pick([3, 7, 9, 11, 13]); return { ...part(R, 20), key: `d${R}`, ask: `빨강이 전체의 ${R / 20}`, sub: '모두 20컵이 되게 부어요', help: [`${R / 20}은 ${R * 5}%와 같아요`, `20 × ${R / 20} = ${R}이에요`] }; } if (v === 1 || v === 3) { const [R, N] = t.pick(v === 1 ? [[6, 20], [3, 10], [4, 10], [5, 20], [6, 15], [3, 15]] : [[9, 20], [7, 20], [6, 25], [8, 25], [7, 25], [11, 20]]), p = R * 100 / N; return brew(R, N - R, `빨강 ${R}컵이 전체의 ${p}%`, `빨강은 벌써 ${R}컵 들어 있어요. 노랑을 맞춰요`, [`전체는 몇 컵일까요? 전체의 ${p}%가 ${R}컵이에요`, `전체는 ${N}컵이에요. 빨강 ${R}컵을 빼요`], { lock: 'R' }); } if (v === 2) { const [a, b] = t.pick([[1, 3], [3, 2], [2, 3], [1, 4], [3, 1], [3, 7], [7, 3]]), k = 20 / (a + b), m = t.int(2, 3); return { ...part(a * k, 20), key: `s${a}:${b}`, ask: `빨강 ${a * m}컵, 노랑 ${b * m}컵과 같은 색`, sub: '모두 20컵이 되게 부어요', help: [`빨강 : 노랑 = ${a} : ${b}예요`, `20컵을 ${a + b}묶음으로 나누면 한 묶음이 ${k}컵이에요`] }; } const Y = t.pick([3, 7, 9, 11, 13]); return { ...part(20 - Y, 20), key: `y${Y}`, ask: `노랑이 전체의 ${Y * 5}%`, sub: '모두 20컵이 되게 부어요', help: [`빨강은 ${100 - Y * 5}%예요`, `20컵의 ${Y * 5}%는 ${Y}컵이에요`] }; },
];
/** 부은 것이 맞나요: 미리 부은 것과 전체 컵 수를 지키고, 비가 같으면 돼요 */
export const brewed = (q, R, Y) => R > 0 && Y > 0 && R * q.want[1] === Y * q.want[0] && (!q.lock || (q.lock === 'R' ? R === q.want[0] : Y === q.want[1])) && (!q.total || R + Y === q.total);

// ---------- 여러 가지 그래프: 네 토핑이 몇 칸씩. cells칸 가운데 ----------
const MENU = [['좋아하는 토핑', ['치즈', '토마토', '버섯', '피망'], '명'], ['좋아하는 간식', ['떡', '과일', '빵', '우유'], '명'], ['좋아하는 계절', ['봄', '여름', '가을', '겨울'], '명'], ['타고 온 것', ['걷기', '버스', '자전거', '자동차'], '명'], ['모은 재활용품', ['종이', '유리', '캔', '비닐'], 'kg']];
const slice = (t, i, cells, o = {}) => { const [title, names, u] = MENU[i], one = 100 / cells; let k; do { k = [0, 1, 2, 3].map(() => t.int(1, Math.ceil(cells * 0.5))); } while (k.reduce((a, b) => a + b, 0) !== cells || new Set(k).size < (o.twice ? 3 : 3) || (o.twice && k[1] !== k[0] * 2)); const N = o.all || 0, pct = k.map((v) => v * one), many = k.map((v) => v * N / cells); let show = o.people ? many.map((v) => `${v}${u}`) : pct.map((v) => `${v}%`); let help = [`한 칸이 ${one}%예요`, `${names[0]} ${pct[0]}%는 ${k[0]}칸이에요`]; if (o.people) help = [`전체 ${N}${u}이 100%예요. ${josa(names[0], '은', '는')} {${many[0]}/${N}}이에요`, `${josa(names[0], '은', '는')} ${pct[0]}%라서 ${k[0]}칸이에요`]; let sub = `「${title}」 ${o.people ? `전체 ${N}${u}` : ''}`.trim(); const g = o.gone ? t.int(0, 3) : -1; if (o.gone) { show[g] = '?'; help = ['모두 더하면 100%예요', `100에서 ${100 - pct[g]}을 빼면 ${pct[g]}예요`]; } if (o.twice) { show[1] = `${names[0]}의 2배`; help = [`${names[0]} ${show[0]}의 2배를 먼저 구해요`, `${josa(names[1], '은', '는')} ${pct[1]}%라서 ${k[1]}칸이에요`]; } return { key: title + k + (o.people || '') + N, kind: o.kind || 'pie', cells, title, names, show, want: k, ask: o.gone ? `한 칸이 ${one}%. ?도 찾아 올려요` : `한 칸이 ${one}%예요`, sub, help }; };
const PIE = [
  (t, h, i) => slice(t, i, 10, { kind: 'band', gone: h === 2 }),
  (t, h, i) => slice(t, i, h ? 20 : 10, { gone: h === 2 }),
  (t, h, i) => slice(t, i, h === 0 ? 10 : 20, { people: 1, all: h === 0 ? 100 : h === 1 ? t.pick([200, 40, 60]) : t.pick([80, 120, 300]) }),
  (t, h, i) => slice(t, i, h === 0 ? 10 : 20, h === 2 ? { twice: 1 } : { gone: 1 }),
  (t, h, i) => slice(t, i, 20, [{ gone: 1 }, { people: 1, all: 400 }, { twice: 1 }, { people: 1, all: 160 }, { twice: 1 }][i]),
];

// ---------- 부피와 겉넓이: 1 cm³ 상자를 몇 개 실을까 / 1 cm² 종이를 몇 장 붙일까 ----------
export const volume = (q) => q.a * q.b * q.c, area = (q) => 2 * (q.a * q.b + q.b * q.c + q.a * q.c);
const crate = (k, a, b, c, ask, sub, help, want) => ({ key: k + [a, b, c], kind: k, a, b, c, ask, sub, help, want, unit: k === 'area' ? '장' : k === 'high' ? 'cm' : '개' });
const vol = (a, b, c) => crate('vol', a, b, c, a === b && b === c ? `한 모서리가 ${a} cm인 정육면체의 부피` : `가로 ${a}, 세로 ${b}, 높이 ${c} cm의 부피`, '한 모서리가 1 cm인 상자가 몇 개 들어갈까요?', [`맨 아래층에는 ${a} × ${b} = ${a * b}개가 들어가요`, `${a * b}개씩 ${c}층이에요`], a * b * c);
const wrap = (a, b, c) => crate('area', a, b, c, a === b && b === c ? `한 모서리가 ${a} cm인 정육면체의 겉넓이` : `가로 ${a}, 세로 ${b}, 높이 ${c} cm의 겉넓이`, '넓이가 1 cm²인 종이가 몇 장 필요할까요?', a === b && b === c ? [`한 면은 ${a} × ${a} = ${a * a}장이에요`, `똑같은 면이 6개예요`] : ['마주 보는 면은 똑같아요. 면은 모두 6개예요', `${a * b} + ${b * c} + ${a * c}을 구해서 2배 해요`], 2 * (a * b + b * c + a * c));
const size3 = (t, lo, hi) => { let q; do q = [t.int(lo, hi), t.int(lo, hi), t.int(lo, hi)]; while (new Set(q).size < 2); return q; };
const VOL = [
  (t, h) => vol(...size3(t, 2, h === 0 ? 3 : 4)),
  (t, h) => { let q; do q = size3(t, h === 2 ? 4 : 3, h === 0 ? 4 : 6); while (q[0] * q[1] * q[2] > 150); return vol(...q); },
  (t, h, i) => { if (i % 2 === 0) { const a = [2, 0, 3, 0, 5][i]; return vol(a, a, a); } const [a, b, c] = size3(t, 3, h === 2 ? 6 : 5); return a === b && b === Math.min(c, 5) ? VOL[2](t, h, i) : vol(a, b, Math.min(c, 5)); },
  (t, h) => wrap(...size3(t, h === 2 ? 3 : 2, h === 0 ? 3 : h === 1 ? 4 : 5)),
  (t, h, i) => { if (i === 0) { const a = t.int(3, 4); return wrap(a, a, a); } if (i === 2) return VOL[1](t, 2); if (i === 4) return wrap(...size3(t, 3, 5)); let a, b, c; do { a = t.int(3, 6); b = t.int(2, 5); c = t.int(2, h === 2 ? 6 : 5); } while (a * b * c > 150); return crate('high', a, b, c, `부피가 ${a * b * c} cm³예요. 높이는 몇 cm?`, `가로 ${a} cm, 세로 ${b} cm예요`, [`한 층에 ${a} × ${b} = ${a * b}개가 들어가요`, `${a * b * c} ÷ ${a * b}을 셈해요`], c); },
];
export const MAKE6 = { frac: FRAC, solid: SOLID, dec: DEC, ratio: RATIO, pie: PIE, vol: VOL };
export { sameS, gcd };
