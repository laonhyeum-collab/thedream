// 2학년(1학기) 문제 내기. 미션 하나에 다섯 문제: 쉬움 → 보통 → 보통 → 어려움 → 보통
// 시험은 tests/problems2.test.js
import { josa } from './problems4.js';
import { solve } from './band.js';
const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
export const say3 = (n) => [100, 10, 1].map((p, i) => { const d = Math.floor(n / p) % 10; return d ? (d === 1 && p > 1 ? '' : D[d]) + ['백', '십', ''][i] : ''; }).join('') || '영';

// ---------- 세 자리 수: 100층·10층·1층씩 오르내리는 탑 ----------
const lift = (n, have, ask, sub, help) => ({ key: ask + sub, want: n, have, ask, sub, help });
const digits = (n) => `100이 ${(n / 100) | 0}개, 10이 ${((n / 10) | 0) % 10}개, 1이 ${n % 10}개`;
const TOWER = [
  (t, h) => { const n = h === 0 ? t.int(2, 9) * 100 : h === 1 ? t.int(1, 9) * 100 + t.int(1, 9) * 10 : t.int(2, 9) * 100; return h === 2 ? lift(n, 0, `10이 ${n / 10}개인 수`, '그 층으로 올라가요', ['10이 10개면 100이에요', `10이 ${n / 10}개면 ${n}이에요`]) : t.int(0, 1) ? lift(n, 0, say3(n), '그 층으로 올라가요', ['백이 몇 개인지 먼저 봐요', digits(n)]) : lift(n, 0, `${n}`, `${n}층으로 올라가요`, ['백의 자리부터 차례로 맞춰요', digits(n)]); },
  (t, h) => { let n; do n = h === 2 ? t.int(1, 9) * 100 + t.pick([t.int(1, 9), t.int(1, 9) * 10]) : t.int(112, 989); while (h < 2 && (!(n % 10) || !(((n / 10) | 0) % 10))); return h === 0 || t.int(0, 1) ? lift(n, 0, say3(n), '이 수만큼 올라가요', ['백, 십, 일의 자리로 나눠 봐요', digits(n)]) : lift(n, 0, digits(n), '모두 얼마인가요?', ['100부터 차례로 올라가요', `${n}이에요`]); },
  (t, h) => { const p = h === 0 ? t.pick([100, 10]) : h === 1 ? t.pick([10, 1, 100]) : 10, k = t.int(3, 5); let a; do a = t.int(1, 9) * 100 + t.int(0, 9) * 10 + t.int(0, 9); while (a + p * k > 999 || (h === 2 && ((a / 100) | 0) === (((a + p * k) / 100) | 0)) || (h < 2 && p === 10 && ((a / 10) | 0) % 10 + k > 9) || (p === 1 && a % 10 + k > 9)); return lift(a + p * k, a, `${a}에서 ${p}씩 ${k}번 뛰어 세기`, `지금 ${a}층이에요`, [`${p === 100 ? '백' : p === 10 ? '십' : '일'}의 자리 수가 1씩 커져요`, `${Array.from({ length: k + 1 }, (_, i) => a + p * i).join(', ')}`]); },
  (t, h) => { let a, b; do { a = t.int(1, 9) * 100 + t.int(0, 9) * 10 + t.int(0, 9); b = h === 0 ? t.int(100, 999) : h === 1 ? a - (((a / 10) | 0) % 10) * 10 + t.int(0, 9) * 10 : a - a % 10 + t.int(0, 9); } while (a === b || (h === 0 && ((a / 100) | 0) === ((b / 100) | 0))); const up = t.int(0, 1), n = up ? Math.max(a, b) : Math.min(a, b); return lift(n, 0, `${josa(String(a), '과', '와')} ${b} 가운데 더 ${up ? '큰' : '작은'} 수`, '그 층으로 올라가요', ['백의 자리부터 견주고, 같으면 다음 자리를 봐요', `더 ${up ? '큰' : '작은'} 수는 ${n}이에요`]); },
  (t, h, i) => { if (i % 2) { const c = t.mix([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), s = [...c].sort(), up = i === 1; const n = +(up ? [...s].reverse() : s).join(''); return lift(n, 0, `${c.join(', ')}로 만든 가장 ${up ? '큰' : '작은'} 수`, '세 수를 한 번씩 써요', [`백의 자리에 가장 ${up ? '큰' : '작은'} 수를 놓아요`, `${n}이에요`]); } if (i === 0) return lift(1000 - 1, 0, '1000보다 1만큼 더 작은 수', '꼭대기까지 올라가요', ['999 다음 수가 1000이에요', digits(999)]); const a = t.int(2, 8) * 100 + t.int(1, 8) * 10 + t.int(1, 9), [p, w] = t.pick([[100, '큰'], [10, '작은'], [100, '작은'], [10, '큰']]), n = a + (w === '큰' ? p : -p); return lift(n, a, `${a}보다 ${p}만큼 더 ${w} 수`, `지금 ${a}층이에요`, [`${p === 100 ? '백' : '십'}의 자리 수가 1 ${w === '큰' ? '커져요' : '작아져요'}`, `${n}이에요`]); },
];

// ---------- 여러 가지 도형: 고무줄로 도형 만들기, 쌓기나무 ----------
export const NAME = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' };
const band = (t, n, pins, stars, ask, sub) => { let q; do { const p = []; while (p.length < pins) { const v = [t.int(0, 4), t.int(0, 4)]; if (!p.some((w) => Math.abs(w[0] - v[0]) + Math.abs(w[1] - v[1]) < 2)) p.push(v); } const s = []; while (s.length < stars) { const v = [t.int(1, 3), t.int(1, 3)]; if (!s.some((w) => w[0] === v[0] && w[1] === v[1]) && !p.some((w) => w[0] === v[0] && w[1] === v[1])) s.push(v); } q = { n, pin: p, star: s }; q.sample = solve(q, t.int); } while (!q.sample); return { ...q, key: n + JSON.stringify([q.pin, q.star]), as: 'band', ask: ask || `${NAME[n]}을 만들어요`, sub: sub ?? (pins ? '빨간 못을 꼭 지나가요' : stars ? '별을 모두 안에 넣어요' : '못을 차례로 눌러 고무줄을 걸어요'), help: [`${josa(NAME[n], '은', '는')} 곧은 선 ${n}개로 둘러싸여 있어요`, `꼭짓점이 ${n}개가 되게 못 ${n}개를 걸어요`] }; };
const cubes = (t, h) => { const any = h === 2; let a, n; do { a = Array.from({ length: 6 }, () => t.int(0, h === 0 ? 1 : h === 1 ? 2 : 3)); for (let x = 0; x < 3; x++) if (a[x] && a[x + 3] >= a[x]) a[x + 3] = Math.max(0, a[x] - 1); n = a.reduce((p, v) => p + v, 0); } while (n < (h === 0 ? 3 : 4) || n > 7 || (h && Math.max(...a) < 2)); const f = [1, 2, 3].map((k) => a.filter((v) => v >= k).length).filter(Boolean); return { key: 'c' + a + any, as: 'cube', h: a, any, floor: f, ask: any ? f.map((v, i) => `${i + 1}층 ${v}개`).join(', ') : '똑같이 쌓아요', sub: any ? '모양은 마음대로 쌓아요' : `쌓기나무 ${n}개예요. 칸을 눌러 쌓아요`, help: any ? ['아래층이 있어야 위로 쌓을 수 있어요', `모두 ${n}개를 써요`] : ['아래층부터 차례로 견주어 봐요', '앞줄과 뒷줄을 따로 봐요'] }; };
const PEG = [
  (t, h, i) => band(t, i % 2 ? 4 : 3, h, 0),
  (t, h, i) => { const n = [3, 4, 4, 3, 5][i], w = i % 2; return band(t, n, h ? 2 : 1, 0, w ? `꼭짓점이 ${n}개인 도형` : `변이 ${n}개인 도형`); },
  (t, h, i) => band(t, i % 2 ? 6 : 5, h === 2 ? 2 : 1, 0),
  (t, h) => cubes(t, h),
  (t, h, i) => (i === 2 ? cubes(t, 2) : band(t, [4, 3, 0, 3, 5][i], 0, h === 0 ? 1 : 2)),
];

// ---------- 덧셈과 뺄셈(두 자리): 알맞은 문으로 지나가기 ----------
const op = (v, [o, n]) => (o === '+' ? v + n : v - n), sg = ([o, n]) => `${o === '+' ? '+' : '−'} ${n}`;
const sums = (t, ask, start, n, sub, help) => { const bad = t.mix([...new Set([n + 10, n - 10, n + 1, n - 1, n + 11])].filter((v) => v > 0 && v < 130 && v !== n)).slice(0, 2); return { key: ask, as: 'sum', start, want: n, steps: [t.mix([n, ...bad]).map((v) => ({ t: String(v), v }))], ask, sub, help }; };
const up2 = (t, lo, hi) => { let a, b; do { a = t.int(lo, hi); b = t.int(lo, hi); } while (a % 10 + b % 10 < 10 || a + b > 99); return [a, b]; }, dn2 = (t, lo, hi) => { let a, b; do { a = t.int(lo, hi); b = t.int(11, a - 11); } while (a % 10 >= b % 10 || a - b < 5); return [a, b]; };
const need = (t, start, path, ask) => { let v = start; const steps = path.map((p, k) => { const o = p[0], L = [p]; while (L.length < 3) { const q = [o, Math.max(1, p[1] + t.pick([-10, 10, -1, 1, -9, 9, 2, -2]))]; const u = op(v, q); if (u > 0 && u < 100 && !L.some((w) => w[1] === q[1])) L.push(q); } v = op(v, p); return t.mix(L).map((q) => ({ t: sg(q), op: q })); }); return { key: `${start}>${path}`, as: 'path', start, want: v, steps, path, ask, sub: `${path.length > 1 ? `문 ${path.length}개를 지나요. ` : ''}지금은 ${start}명이에요` }; };
const GATE = [
  (t, h) => { const [a, b] = h === 0 ? [t.int(15, 48), t.int(4, 9)] : up2(t, h === 2 ? 25 : 13, h === 2 ? 69 : 48), ok = a % 10 + b % 10 >= 10 && a + b < 100; if (!ok) return GATE[0](t, h); return sums(t, `${a} + ${b}`, a, a + b, '답이 적힌 문으로 들어가요', ['일의 자리끼리 먼저 더해요', `${a % 10} + ${b % 10} = ${a % 10 + b % 10}이니 10을 십의 자리로 올려요`]); },
  (t, h) => { const [a, b] = h === 0 ? (() => { let a, b; do { a = t.int(21, 62); b = t.int(3, 9); } while (a % 10 >= b); return [a, b]; })() : dn2(t, h === 2 ? 51 : 31, h === 2 ? 97 : 74); return sums(t, `${a} − ${b}`, a, a - b, '답이 적힌 문으로 들어가요', ['일의 자리끼리 뺄 수 없으면 10을 받아내려요', `${10 + a % 10} − ${b % 10} = ${10 + a % 10 - b % 10}이고, 십의 자리는 1 작아져요`]); },
  (t, h) => { let a, b, c, k, n, m; do { a = t.int(18, 58); b = t.int(12, 39); c = t.int(8, 29); k = h === 0 ? 0 : t.int(0, 2); m = k === 1 ? a - b : a + b; n = k === 0 ? m - c : m + c; } while (m < 3 || m > 99 || n < 3 || n > 99 || (k === 1 && a - b < 3)); return sums(t, `${a} ${k === 1 ? '−' : '+'} ${b} ${k === 0 ? '−' : '+'} ${c}`, a, n, '앞에서부터 차례로 셈해요', ['앞의 두 수부터 셈해요', `${a} ${k === 1 ? '−' : '+'} ${b} = ${m}이에요. 이제 ${c}를 ${k === 0 ? '빼요' : '더해요'}`]); },
  (t, h) => { const plus = t.int(0, 1); let a, b; if (plus) { [a, b] = up2(t, 12, h === 2 ? 58 : 44); } else [a, b] = dn2(t, h === 2 ? 45 : 31, h === 2 ? 95 : 66); const n = plus ? a + b : a - b; return { ...need(t, a, [[plus ? '+' : '-', b]], `${a} ${plus ? '+' : '−'} □ = ${n}`), sub: '□에 들어갈 문을 골라요', help: [plus ? `${n}에서 ${a}를 빼면 □가 나와요` : `${a}에서 ${n}을 빼면 □가 나와요`, plus ? `${n} − ${a}를 셈해 봐요` : `${a} − ${n}을 셈해 봐요`] }; },
  (t, h, i) => { const k = i === 3 ? 3 : 2; let a, P, v; do { a = t.int(15, 45); P = Array.from({ length: k }, (_, j) => [(j + i) % 2 ? '-' : '+', t.int(8, 32)]); v = a; for (const p of P) { v = op(v, p); if (v < 5 || v > 95) break; } } while (v < 5 || v > 95); const q = need(t, a, P, `${v}명이 되게 지나가요`); return { ...q, help: [`지금 ${a}명에서 ${v}명이 되어야 해요`, `첫 문은 ${sg(P[0])}예요`] }; },
];

// ---------- 길이 재기: 애벌레를 쭉 늘이기. 눈금 from부터 from+want까지 ----------
const worm = (from, want, ask, sub, help, o = {}) => ({ key: ask + from + want + (o.obj ? 'o' : ''), from, want, unit: 'cm', ask, sub, help, ...o });
const WORM = [
  (t, h) => { const n = t.int(h === 0 ? 2 : 4, h === 0 ? 5 : 9), u = h === 2 ? 2 : 1, w = u === 2 ? '지우개' : '클립', k = u === 2 ? t.int(3, 6) : n; return worm(0, k * u, `${josa(w, '으로', '로')} ${k}번`, `${w} ${k}개만큼 몸을 늘여요`, [`${josa(w, '을', '를')} 빈틈없이 이어 놓고 세어요`, `${w} ${k}개의 끝까지 늘여요`], { unit: w, size: u }); },
  (t, h) => { const n = t.int(h === 0 ? 2 : 5, h === 0 ? 6 : 14); return worm(0, n, h === 2 ? `1 cm가 ${n}번` : `${n} cm`, '그만큼 몸을 늘여요', ['자의 눈금 0부터 시작해요', `눈금 ${n}까지 늘이면 ${n} cm예요`]); },
  (t, h) => { const n = t.int(h === 0 ? 4 : 6, h === 0 ? 7 : 12), k = h === 2 ? t.int(1, 3) : 0; return worm(0, n, `${josa(['연필', '크레파스', '색연필'][t.int(0, 2)], '과', '와')} 같은 길이`, k ? '물건이 눈금 0에서 시작하지 않아요' : '자로 재어 봐요', k ? [`눈금 ${k}부터 ${n + k}까지예요`, `1 cm가 몇 번인지 세면 ${n}번이에요`] : ['물건의 끝이 어느 눈금에 있나요?', `${n} cm예요`], { obj: n, at: k }); },
  (t, h) => { const a = t.int(1, h === 0 ? 3 : 5), n = t.int(3, h === 2 ? 10 : 7); return h === 1 && t.int(0, 1) ? worm(a, n, `눈금 ${a}부터 ${a + n}까지`, '그만큼 늘여요. 몇 cm일까요?', ['눈금 수만 보지 말고 칸을 세어요', `${a + n} − ${a} = ${n}, ${n} cm예요`]) : worm(a, n, `${n} cm`, `눈금 ${a}에서 시작해요`, [`눈금 ${a}부터 1 cm씩 ${n}번 세어요`, `눈금 ${a + n}까지 늘여요`]); },
  (t, h, i) => { if (i === 0) { const a = t.int(2, 4), b = t.int(2, 3); return worm(0, a * b, `${a} cm로 ${b}번`, '그만큼 늘여요', [`${a} cm를 ${b}번 이어요`, `${Array(b).fill(a).join(' + ')} = ${a * b}`]); } if (i === 1 || i === 4) { const a = t.int(7, 10), b = t.int(2, 4), up = t.int(0, 1), n = up ? a + b : a - b; return worm(0, n, `${a} cm보다 ${b} cm 더 ${up ? '길게' : '짧게'}`, '', [`${a} cm에서 ${b} cm를 ${up ? '더해요' : '빼요'}`, `${n} cm예요`]); } if (i === 2) return WORM[2](t, 2); return WORM[3](t, 2); },
];

// ---------- 분류하기 ----------
export const COLOR = { red: '빨강', gold: '노랑', leaf: '초록' }, FORM = { ball: '공', box: '상자', star: '별' }, SIZE = { big: '큰 것', small: '작은 것' }; const CK = Object.keys(COLOR), FK = Object.keys(FORM), SK = Object.keys(SIZE), BY = { color: ['색깔', COLOR, CK], form: ['모양', FORM, FK], size: ['크기', SIZE, SK] };
const egg = (t) => ({ color: t.pick(CK), form: t.pick(FK), size: t.pick(SK) }), bag = (t, n, ok) => { let l; do l = Array.from({ length: n }, () => egg(t)); while (!ok(l)); return l; }, each = (l, by) => BY[by][2].map((k) => l.filter((e) => e[by] === k).length);
const sortBy = (t, by, n) => { const items = bag(t, n, (l) => each(l, by).every((v) => v > 0)); return { key: by + JSON.stringify(items), as: 'bins', by, items, bins: BY[by][2], ask: `${BY[by][0]}에 따라 나눠요`, sub: '맨 앞 물건을 알맞은 바구니에 담아요', help: [`${BY[by][0]}만 보고 골라요`, `맨 앞 물건의 ${josa(BY[by][0], '을', '를')} 다시 봐요`] }; };
const SORT = [
  (t, h) => sortBy(t, 'color', h === 0 ? 4 : 5),
  (t, h) => sortBy(t, 'form', h === 0 ? 4 : 5),
  (t, h, i) => { const by = ['color', 'form', 'size', 'form', 'color'][(i + t.int(0, 1)) % 5], items = bag(t, 6, (l) => each(l, by).every((v) => v > 0) && Object.keys(BY).every((k) => k === by || BY[by][2].some((g) => new Set(l.filter((e) => e[by] === g).map((e) => e[k])).size > 1))); return { key: by + JSON.stringify(items), as: 'why', by, items, bins: BY[by][2], list: ['color', 'form', 'size'], want: by, ask: '어떤 기준으로 나눴을까요?', sub: '바구니를 잘 살펴봐요', help: ['한 바구니에 든 것끼리 무엇이 같나요?', `바구니마다 ${josa(BY[by][0], '이', '가')} 같아요`] }; },
  (t, h) => { const by = h === 2 ? 'form' : t.pick(['color', 'form']), n = h === 0 ? 6 : 9, k = t.int(0, 2), most = h === 2; const items = bag(t, n, (l) => { const e = each(l, by).sort((a, b) => b - a); return e[2] > 0 && (!most || e[0] > e[1]); }), c = each(items, by); if (most) { const w = BY[by][2][c.indexOf(Math.max(...c))]; return { key: 'm' + JSON.stringify(items), as: 'most', by, items, list: BY[by][2], want: w, ask: `가장 많은 ${josa(BY[by][0], '은', '는')}?`, sub: '모양에 따라 세어 봐요', help: ['모양마다 몇 개인지 세어요', `${BY[by][2].map((q, i) => `${BY[by][1][q]} ${c[i]}개`).join(', ')}예요`] }; } const w = BY[by][2][k]; return { key: w + JSON.stringify(items), as: 'count', by, pick: { [by]: w }, items, want: c[k], list: near(t, c[k]), ask: `${by === 'color' ? `${{ red: '빨간', gold: '노란', leaf: '초록' }[w]} 물건은` : josa(FORM[w], '은', '는')} 모두 몇 개?`, sub: '눌러서 표시하며 세어요', help: ['빠뜨리거나 두 번 세지 않게 표시해요', `${c[k]}개예요`] }; },
  (t, h, i) => { if (i === 2) return SORT[2](t, 1, i); if (i === 4) return SORT[3](t, 2); const two = t.pick([['color', 'form'], ['size', 'color'], ['size', 'form']]), a = t.pick(BY[two[0]][2]), b = t.pick(BY[two[1]][2]), ok = (e) => e[two[0]] === a && e[two[1]] === b, items = bag(t, 9, (l) => { const n = l.filter(ok).length; return n > 0 && n < 5; }), n = items.filter(ok).length, A = two[0] === 'size' ? { big: '큰', small: '작은' }[a] : { red: '빨간', gold: '노란', leaf: '초록' }[a], B = two[1] === 'color' ? `${COLOR[b]} 물건` : FORM[b]; return { key: a + b + JSON.stringify(items), as: 'count', pick: { [two[0]]: a, [two[1]]: b }, items, want: n, list: near(t, n), ask: `${A} ${josa(B, '은', '는')} 몇 개?`, sub: '두 가지가 모두 맞아야 해요', help: [`먼저 ${A} 것을 찾고, 그 가운데 ${josa(B, '을', '를')} 찾아요`, `${n}개예요`] }; },
];
const near = (t, n) => t.mix([n, n + 1, n > 1 ? n - 1 : n + 2]);

// ---------- 곱셈: 딸기밭. 한 줄에 a개씩 b줄 ----------
const plant = (a, b, ask, sub, help, o = {}) => ({ key: ask + sub, a, b, want: a * b, ask, sub, help, ...o });
const two = (t, h) => [t.int(2, h === 0 ? 5 : 9), t.int(2, h === 0 ? 4 : h === 1 ? 6 : 9)];
const FIELD = [
  (t, h) => { const [a, b] = two(t, h ? 1 : 0); return plant(a, b, `${a}씩 ${b}묶음`, `한 줄에 ${a}개씩 심어요`, [`한 줄에 ${a}개가 되게 해요`, `${a}개씩 ${b}줄이에요`]); },
  (t, h) => { const [a, b] = two(t, h); return plant(a, b, `${a}의 ${b}배`, `한 줄에 ${a}개씩 심어요`, [`${a}의 ${b}배는 ${a}씩 ${b}묶음과 같아요`, `${a}개씩 ${b}줄이에요`]); },
  (t, h) => { const [a, b] = two(t, h); return h === 1 ? plant(a, Math.min(b, 5), Array(Math.min(b, 5)).fill(a).join(' + '), '곱셈으로 바꾸어 심어요', ['같은 수를 몇 번 더했나요?', `${a} × ${Math.min(b, 5)}예요`]) : plant(a, b, `${a} × ${b}`, '곱셈에 맞게 심어요', [`${a}씩 ${b}묶음이에요`, `한 줄에 ${a}개씩 ${b}줄이에요`], { any: true }); },
  (t, h) => { const [a, b] = two(t, h); return plant(a, b, `딸기 ${a * b}개를 심어요`, `한 줄에 ${a}개씩이면 몇 줄일까요?`, [`${a}씩 몇 번 더하면 ${josa(String(a * b), '이', '가')} 될까요?`, `${a} × ${b} = ${a * b}이니 ${b}줄이에요`]); },
  (t, h, i) => { if (i === 2) { const n = t.pick([12, 16, 18, 24, 36]); const a = { 12: 3, 16: 4, 18: 3, 24: 4, 36: 6 }[n]; return plant(a, n / a, `딸기 ${n}개를 심어요`, '줄과 칸은 마음대로 정해요', ['곱해서 그 수가 되는 두 수를 찾아요', `${a} × ${n / a} = ${n}이에요`], { free: true }); } const [a, b] = two(t, h); if (i % 2) return plant(a, b, `${a}마리가 ${b}개씩 먹을 딸기`, '곱셈으로 생각해서 심어요', [`${b}개씩 ${a}묶음이에요`, `${b} × ${a} = ${a * b}이에요`], { any: true }); return plant(a, b, `${a} × ${b}`, '곱셈에 맞게 심어요', [`${a}씩 ${b}묶음이에요`, `한 줄에 ${a}개씩 ${b}줄이에요`], { any: true }); },
];
/** 심은 모양이 맞나요: 아무 모양이나 되는 문제는 곱만 봐요 */
export const planted = (q, a, b) => (q.free ? a * b === q.want : (a === q.a && b === q.b) || (!!q.any && a === q.b && b === q.a));
export const MAKE2 = { tower: TOWER, peg: PEG, gate: GATE, worm: WORM, sort: SORT, field: FIELD };
