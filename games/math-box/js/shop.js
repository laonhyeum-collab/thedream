// 김밥집 여섯 게임의 계산만. order(놀이, 단계, 난수, 앞 주문) → 주문,  check(놀이, 주문, 답) → { ok, say }
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pick = (r, l) => l[Math.floor(r() * l.length)];
const mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const digits = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
/** 더할 때 받아올림이 몇 번인지 */
export const carries = (a, b) => { let c = 0, k = 0; for (let i = 0; i < 3; i++) { c = a % 10 + b % 10 + c > 9 ? 1 : 0; k += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return k; };
/** 2시 40분: 0시부터 센 분. 12시간을 넘으면 돌아와요 */
export const clockText = (m) => { m = ((m % 720) + 720) % 720; return `${Math.floor(m / 60) || 12}시${m % 60 ? ` ${m % 60}분` : ''}`; };

const MAKE = {
  // 재료 장보기: 값 두 개를 더해 딱 맞추기 (1 받아올림 없는 몇백몇십, 2 받아올림 있는 몇백몇십, 3 일의 자리까지)
  market(L, r) {
    const one = () => (L < 2 ? int(r, 11, L ? 59 : 49) * 10 : int(r, 105, 589)), need = (a, b) => a !== b && a + b < 1000 && digits(a)[1] && digits(b)[1] && (L === 0 ? !carries(a, b) : L === 1 ? carries(a, b) === 1 && (a + b) % 100 : carries(a, b) >= 1 && a % 10 && b % 10);
    let a, b; do { a = one(); b = one(); } while (!need(a, b)); const items = [a, b], want = a + b;
    while (items.length < 6) { const v = one(); if (!items.includes(v) && !items.some((q) => q + v === want)) items.push(v); }
    return { want, items: mix(r, items), pair: [a, b] };
  },
  // 김 자르기: 점판에서 남은 꼭짓점 찍기
  cut(L, r) {
    const W = 7, H = 5; if (L === 0) { const w = int(r, 2, 5), h = int(r, 1, 3), x = int(r, 0, W - 1 - w), y = int(r, 0, H - 1 - h), c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], k = int(r, 0, 3); return { shape: '직사각형', W, H, given: c.filter((_, i) => i !== k), need: 1, sol: [c[k]] }; }
    if (L === 1) { const s = int(r, 2, 3), x = int(r, 0, W - 1 - s), y = int(r, 0, H - 1 - s), c = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], k = int(r, 0, 3); return { shape: '정사각형', W, H, given: [c[k], c[(k + 1) % 4]], need: 2, sol: [c[(k + 2) % 4], c[(k + 3) % 4]] }; }
    const w = int(r, 2, 4), x = int(r, 0, W - 1 - w), y = int(r, 0, H - 1), up = y >= 2, a = [x, y], b = [x + w, y]; return { shape: '직각삼각형', W, H, given: r() < 0.5 ? [a, b] : [b, a], need: 1, sol: [[x, up ? y - 2 : y + 2]] };
  },
  // 재료 나누기: 1·2단계는 줄 수가 정해져 있고 한 줄에 몇 개씩, 3단계는 몇 줄을 만들 수 있는지
  share(L, r) { const by = int(r, L ? 3 : 2, L ? 8 : 5), a = int(r, L ? 3 : 2, L ? 6 : 5), food = pick(r, FOODS); return L < 2 ? { ask: 'each', n: by * a, by, ans: a, food } : { ask: 'rows', n: by * a, by: a, ans: by, food }; },
  // 단체 주문: 같은 상자 여러 개로 딱 맞추기 (1 몇십, 2 올림 없음, 3 올림 있음)
  box(L, r) {
    const size = () => (L ? int(r, 11, L > 1 ? 28 : 43) : int(r, 1, 4) * 10), fit = (a, k) => a % 10 && (L === 1 ? (a % 10) * k < 10 && Math.floor(a / 10) * k < 10 : (a % 10) * k > 9 && a * k <= 120); let a, k; do { a = size(); k = L ? int(r, 2, 5) : int(r, 2, 5); } while (L && !fit(a, k));
    const want = a * k, sizes = [a]; while (sizes.length < 3) { const s = size(); if (!sizes.includes(s) && (L === 0 || want % s)) sizes.push(s); } return { want, sizes: sizes.sort((p, q) => p - q), sol: [a, k] };
  },
  // 배달 시계: 1 같은 시 안에서, 2 시를 넘어서, 3 거꾸로 (도착 → 출발)
  clock(L, r) { let h, m, d; do { h = int(r, 1, 11); m = int(r, 0, 11) * 5; d = int(r, 2, 10) * 5; } while (L === 0 ? m + d >= 60 : L === 1 ? m + d <= 60 : false); const at = h * 60 + m; return L < 2 ? { from: at, d, back: false, ans: at + d } : { from: at, d, back: true, ans: at - d }; },
  // 김밥 썰기: 1 분모 2~5, 2 분모 4~9, 3 소수
  slice(L, r) { if (L > 1) { const n = int(r, 1, 9); return { n, d: 10, dec: true }; } const d = L ? int(r, 5, 9) : int(r, 2, 5), n = int(r, 1, d - 1); return { n, d }; },
};
export const FOODS = ['당근', '햄', '단무지', '우엉'];
export function order(kind, L, r = Math.random, prev = null) { let o, k = 0; do o = MAKE[kind](L, r); while (prev && JSON.stringify(o) === JSON.stringify(prev) && ++k < 9); return o; }

/* ── 도형 살피기 ── */
const dot = (p, q, s) => (p[0] - q[0]) * (s[0] - q[0]) + (p[1] - q[1]) * (s[1] - q[1]), len = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
/** 꼭짓점을 둘레 순서로 */
export function ring(P) { const x = P.reduce((s, p) => s + p[0], 0) / P.length, y = P.reduce((s, p) => s + p[1], 0) / P.length; return [...P].sort((a, b) => Math.atan2(a[1] - y, a[0] - x) - Math.atan2(b[1] - y, b[0] - x)); }
/** 직각인 꼭짓점의 번호들 */
export const rights = (R) => R.map((q, i) => (dot(R[(i + R.length - 1) % R.length], q, R[(i + 1) % R.length]) === 0 ? i : -1)).filter((i) => i >= 0);
export const area2 = (R) => Math.abs(R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));

const CHECK = {
  market(o, [a, b]) { const s = a + b, d = Math.abs(s - o.want); return { ok: !d, sum: s, say: d ? `${a} + ${b} = ${s}. ${d}원 ${s > o.want ? '넘어요' : '모자라요'}` : `${a} + ${b} = ${s}! 딱 맞아요` }; },
  cut(o, pts) {
    const R = ring([...o.given, ...pts]), k = rights(R); if (!area2(R)) return { ok: false, R, k: [], say: '점이 한 줄로 놓였어요. 모양이 안 나와요' };
    if (o.shape === '직각삼각형') return { ok: k.length === 1, R, k, say: k.length ? '직각이 하나! 직각삼각형이에요' : '직각이 없어요. 한 각을 직각으로 만들어요' };
    if (k.length < 4) return { ok: false, R, k, say: k.length ? `직각이 ${k.length}개뿐이에요. 네 각이 모두 직각이어야 해요` : '직각이 없어요. 네 각이 모두 직각이어야 해요' };
    const sq = len(R[0], R[1]) === len(R[1], R[2]); return o.shape === '정사각형' && !sq ? { ok: false, R, k, say: '직사각형이에요. 정사각형은 네 변의 길이도 같아요' } : { ok: true, R, k, say: `네 각이 모두 직각! ${o.shape}이에요` };
  },
  share(o, v) { const each = o.ask === 'each' ? v : o.by, rows = o.ask === 'each' ? o.by : v, use = each * rows, d = o.n - use; return { ok: !d, each, rows, left: Math.max(0, d), say: d ? `${rows}줄에 ${each}개씩이면 ${use}개. ${Math.abs(d)}개가 ${d > 0 ? '남아요' : '모자라요'}` : `${o.n} ÷ ${o.by} = ${v}! 딱 맞아요` }; },
  box(o, [a, k]) { const s = a * k, d = Math.abs(s - o.want); return { ok: !d, sum: s, say: d ? `${a} × ${k} = ${s}. ${d}줄 ${s > o.want ? '많아요' : '모자라요'}` : `${a} × ${k} = ${s}! 딱 맞아요` }; },
  clock(o, v) { const n = ((v % 720) + 720) % 720, ok = n === ((o.ans % 720) + 720) % 720; return { ok, say: ok ? `${clockText(o.from)}에서 ${o.d}분 ${o.back ? '전은' : '뒤는'} ${clockText(o.ans)}!` : `${clockText(v)}${v % 60 ? '은' : '는'} 아니에요. ${o.back ? '긴바늘을 거꾸로 돌려 봐요' : '긴바늘이 간 만큼 세어 봐요'}` }; },
  slice(o, [cut, take]) { const ok = take * o.d === o.n * cut; return { ok, say: ok ? (o.dec ? `10조각 가운데 ${o.n}조각, 0.${o.n}!` : `${cut}조각 가운데 ${take}조각, 딱 맞아요`) : `${cut}조각 가운데 ${take}조각은 ${take * o.d > o.n * cut ? '너무 많아요' : '조금 모자라요'}` }; },
};
export const check = (kind, o, a) => CHECK[kind](o, a);
/** 주문을 꼭 맞추는 답 하나 (시험과 풀이에 써요) */
export const answer = (kind, o) => ({ market: () => o.pair, cut: () => o.sol, share: () => o.ans, box: () => o.sol, clock: () => o.ans, slice: () => [o.d, o.n] })[kind]();
const fr = (n, d) => `<span class="fr"><b>${n}</b><b>${d}</b></span>`;
/** 손님 말 (HTML) */
export const talk = (kind, o) => ({
  market: () => `재료 두 가지로 <b>${o.want}원</b>을 딱 맞춰 주세요!`,
  cut: () => `김을 <b>${o.shape}</b>으로 잘라 주세요!`,
  share: () => (o.ask === 'each' ? `${o.food} <b>${o.n}개</b>를 김밥 <b>${o.by}줄</b>에 똑같이 나눠 주세요!` : `${o.food} <b>${o.n}개</b>를 한 줄에 <b>${o.by}개씩</b> 넣으면 몇 줄이에요?`),
  box: () => `김밥 <b>${o.want}줄</b>을 같은 상자에 딱 맞게 담아 주세요!`,
  clock: () => (o.back ? `<b>${clockText(o.from)}</b>에 도착해야 해요. 가는 데 <b>${o.d}분</b> 걸려요. 언제 출발해요?` : `<b>${clockText(o.from)}</b>에 출발해서 <b>${o.d}분</b> 걸려요. 언제 도착해요?`),
  slice: () => `한 줄의 ${o.dec ? `<b>0.${o.n}</b>` : fr(o.n, o.d)}만큼 주세요!`,
})[kind]();
/** 힌트 (HTML) */
export const tip = (kind, o) => ({
  market: () => { const [, t, u] = digits(o.want); return u || o.pair[0] % 10 ? `일의 자리끼리 더해서 끝이 <b>${u}</b>이 되는 두 가지를 찾아요.` : `십의 자리끼리 더해서 <b>${t}</b>${t < 9 && carries(...o.pair) ? `이나 <b>${t + 10}</b>` : ''}이 되는 두 가지를 찾아요.`; },
  cut: () => ({ 직사각형: '마주 보는 변을 따라가 봐요. 네 각이 모두 직각이어야 해요.', 정사각형: `주어진 변은 ${Math.sqrt(len(...o.given))}칸이에요. 다른 변도 똑같이 ${Math.sqrt(len(...o.given))}칸!`, 직각삼각형: '점선 끝에서 곧게 위나 아래로 올라간 점을 찍어 봐요.' })[o.shape],
  share: () => `${o.by} × <b>□</b> = ${o.n}이 되는 수를 곱셈구구에서 찾아요.`,
  box: () => `${o.sol[0]}줄 상자를 골라 봐요. ${o.sol[0]}씩 늘려 세면? ${[1, 2].map((i) => o.sol[0] * i).join(', ')}, …`,
  clock: () => { const m = o.from % 60; if (!o.back) return m + o.d < 60 ? `긴바늘이 숫자 한 칸을 가면 5분이에요. ${o.d / 5}칸 가요.` : `${60 - m}분 가면 ${clockText(o.from + 60 - m)}. 남은 ${o.d - 60 + m}분을 더 가요.`; return m >= o.d ? `긴바늘을 거꾸로 ${o.d / 5}칸 돌려요.` : `${m ? `${m}분 거꾸로 가면 ${clockText(o.from - m)}. 남은 ` : ''}${o.d - m}분을 더 거꾸로 가요.`; },
  slice: () => (o.dec ? `0.${o.n}은 똑같이 10으로 나눈 것 중의 ${o.n}이에요.` : `아래 수 ${o.d} → 똑같이 ${o.d}조각, 위의 수 ${o.n} → ${o.n}조각을 담아요.`),
})[kind]();
