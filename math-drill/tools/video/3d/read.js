// 자막 → 읽는 말 (auto: 1 인 단원). 숫자는 일 이 삼, 세는 말 앞에서는 하나 둘 셋. 특별히 읽어야 하면 대본에 「자막 | 읽는 말」로 써요.
const D = '영일이삼사오육칠팔구', N1 = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'], N10 = ['', '열', '스물', '서른'];
export const sino = (n) => { n = Number(n); if (!n) return '영'; let r = ''; for (const [u, k] of [[1e8, '억'], [1e4, '만']]) if (n >= u) { const q = Math.floor(n / u); r += (q === 1 && u === 1e4 ? '' : sino(q)) + k; n %= u; } for (const [u, k] of [[1000, '천'], [100, '백'], [10, '십']]) if (n >= u) { const q = Math.floor(n / u); r += (q === 1 ? '' : D[q]) + k; n %= u; } return r + (n ? D[n] : ''); };
export const native = (n) => (n < 1 || n > 39 ? sino(n) : n === 20 ? '스무' : N10[Math.floor(n / 10)] + (n % 10 ? N1[n % 10] : ''));
const jong = (w) => { const c = w.trim().replace(/[^가-힣]+$/, '').slice(-1); return c && (c.charCodeAt(0) - 0xAC00) % 28 > 0; };
const UNIT = '개|명|장|마리|칸|번|묶음|송이|조각|가지|살|시간|시(?![간각속])|배|줄|병|자루|도막|사람|층|판|권|봉지|컵|잔|상자|대(?=[가를는의,. ]|에|면|$)';
const ABC = { a: '에이', b: '비', c: '씨', d: '디', e: '이', f: '에프', m: '엠', n: '엔', p: '피', q: '큐', r: '알', x: '엑스', y: '와이', z: '제트', A: '에이', B: '비', P: '피', O: '오', S: '에스', V: '브이' };
export const readable = (s) => {
  s = s.replace(/<[^>]+>/g, '');
  s = s.replace(/(\d)\s*(k?m|cm|mm|km)²/g, (m, d, u) => d + { cm: ' 제곱센티미터', m: ' 제곱미터', km: ' 제곱킬로미터', mm: ' 제곱밀리미터' }[u]).replace(/(\d)\s*(cm|m)³/g, (m, d, u) => d + { cm: ' 세제곱센티미터', m: ' 세제곱미터' }[u]);
  s = s.replace(/(^|[^A-Za-z])cm²/g, '$1제곱센티미터').replace(/(^|[^A-Za-z])km²/g, '$1제곱킬로미터').replace(/(^|[^A-Za-z])m²/g, '$1제곱미터').replace(/(^|[^A-Za-z])cm³/g, '$1세제곱센티미터').replace(/(^|[^A-Za-z])m³/g, '$1세제곱미터').replace(/km/g, ' 킬로미터').replace(/cm/g, ' 센티미터').replace(/mm/g, ' 밀리미터').replace(/(\d) ?m(?![a-z])/g, '$1 미터');
  s = s.replace(/(\d+)\.(\d+)/g, (m, a, b) => sino(a) + ' 점 ' + [...b].map((c) => D[c]).join(' ')).replace(/(\d+)분의/g, (m, a) => sino(a) + ' 분의').replace(/분의 (\d+)/g, (m, a) => '분의 ' + sino(a)).replace(/(\d+)과 (?=[영일이삼사오육칠팔구십백]+ 분의)/g, (m, a) => sino(a) + '과 ');
  s = s.replace(new RegExp('(\\d+) ?(' + UNIT + ')', 'g'), (m, n, u) => native(Number(n)) + ' ' + u).replace(/(\d{1,3}),(\d{3})/g, '$1$2').replace(/\d+/g, (m) => sino(m));
  s = s.replace(/²/g, ' 제곱').replace(/³/g, ' 세제곱').replace(/√/g, ' 루트 ').replace(/%/g, ' 퍼센트').replace(/°/g, '도').replace(/±/g, ' 플러스마이너스 ').replace(/\|/g, '');
  s = s.replace(/ [−-] /g, ' 빼기 ').replace(/−(?=\S)/g, '마이너스 ').replace(/ \+ /g, ' 더하기 ').replace(/\+(?=\S)/g, '플러스 ').replace(/ ?× ?/g, ' 곱하기 ').replace(/ ?÷ ?/g, ' 나누기 ');
  s = s.replace(/[A-Za-z]/g, (c, i) => ' ' + (ABC[c] || c)).replace(/[()[\]]/g, ' ');
  for (let i; (i = s.indexOf(' = ')) >= 0;) s = s.slice(0, i) + (jong(s.slice(0, i)) ? '은, ' : '는, ') + s.slice(i + 3);
  return s.replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim();
};
