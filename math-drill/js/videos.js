/* 개념 영상 목록 — 단원 id 마다 소단원 순서대로 [영상 이름, 소단원 제목]. 파일은 video/<영상 이름>.mp4 와 .jpg(표지)
 * MORE: 문제지는 아직 없고 개념과 영상만 있는 단원. 새 단원 영상은 여기에 줄만 더하면 화면에 나와요. */
(function (root) {
  'use strict';
  // 아직 파일을 만드는 중인 영상(화면에는 안 나와요). 다 만들면 여기서 지워요.
  const SOON = ['e41_fr1', 'e41_fr2', 'e41_bar1', 'e51_fm1', 'e51_fm2', 'e51_cor1', 'e51_rd1', 'e51_fa1', 'e51_fa2', 'e51_ar1', 'e51_ar2', 'e51_ar3', 'e61_pr1', 'e61_pr2', 'e61_dd1', 'e61_dd2', 'e61_rt1', 'e61_rt2', 'e61_gr1', 'e61_bx1', 'e61_bx2', 'm11_int1', 'm11_int2', 'm11_int3', 'm11_ex1', 'm11_ex2', 'm11_eq1', 'm11_eq2', 'm11_gr1', 'm11_gr2', 'm31_rt1', 'm31_rt2', 'm31_rt3', 'm31_mf1', 'm31_fc1', 'm31_qe1', 'm31_qe2', 'm31_qf1', 'm31_qf2'];
  const PLAN = {
    e11_num9: [['e11_num1', '1부터 5까지의 수'], ['e11_num2', '6부터 9까지의 수'], ['e11_num3', '몇째일까? 수의 순서'], ['e11_num4', '1만큼 더 큰 수, 0, 크기 비교']],
    e11_shape: [['e11_shape1', '상자, 둥근 기둥, 공 모양']],
    e11_addsub: [['e11_add1', '모으기와 가르기, 덧셈'], ['e11_add2', '뺄셈, 그리고 0']],
    e11_comp: [['e11_comp1', '길이와 무게 비교하기'], ['e11_comp2', '넓이와 담을 수 있는 양 비교하기']],
    e11_fifty: [['e11_fifty1', '10과 십몇'], ['e11_fifty2', '50까지의 수, 크기 비교']],
    e21_num3: [['e21_num1', '백, 몇백, 세 자리 수'], ['e21_num2', '자리의 값, 뛰어 세기, 크기 비교']],
    e21_shape: [['e21_fig1', '삼각형, 사각형, 원'], ['e21_fig2', '칠교판과 쌓기나무']],
    e21_addsub: [['e21_as1', '받아올림이 있는 덧셈'], ['e21_as2', '받아내림이 있는 뺄셈'], ['e21_as3', '덧셈과 뺄셈의 관계, □ 구하기']],
    e21_len: [['e21_len1', '1 cm와 자로 길이 재기']],
    e21_sort: [['e21_sort1', '기준을 정해 분류하기']],
    e21_mul: [['e21_mul1', '묶어 세기와 곱셈']],
    e31_addsub: [['e31_add1', '세 자리 수의 덧셈'], ['e31_add2', '세 자리 수의 뺄셈']],
    e31_plane: [['e31_fig1', '선분, 반직선, 직선, 그리고 각'], ['e31_fig2', '직각삼각형, 직사각형, 정사각형']],
    e31_div: [['e31_div1', '똑같이 나누기, 나눗셈'], ['e31_div2', '곱셈과 나눗셈의 관계, 몫 구하기']],
    e31_mul: [['e31_mul1', '(두 자리 수) × (한 자리 수)']],
    e31_time: [['e31_len1', 'mm와 km'], ['e31_time1', '초, 그리고 시간의 덧셈과 뺄셈']],
    e31_frac: [['e31_fr1', '분수, 전체를 똑같이 나누기'], ['e31_fr2', '소수, 1보다 작은 수']],
    e41_big: [['e41_big1', '만부터 천만까지'], ['e41_big2', '억과 조, 뛰어 세기, 크기 비교']],
    e41_angle: [['e41_ang1', '각도 재기, 예각과 둔각'], ['e41_ang2', '각도의 합과 차, 삼각형의 세 각']],
    e41_muldiv: [['e41_md1', '(세 자리 수) × (두 자리 수)'], ['e41_md2', '두 자리 수로 나누기']],
    e41_move: [['e41_mv1', '밀기, 뒤집기, 돌리기']],
    e42_frac: [['e41_fr1', '분모가 같은 분수의 덧셈'], ['e41_fr2', '분모가 같은 분수의 뺄셈']],
    e41_bar: [['e41_bar1', '막대그래프']],
    e51_mixed: [['e51_mix1', '섞인 식, 무엇부터 계산할까?'], ['e51_mix2', '괄호가 있는 식, 넷이 다 섞인 식']],
    e51_gcdlcm: [['e51_fm1', '약수와 배수'], ['e51_fm2', '최대공약수와 최소공배수']],
    e51_corr: [['e51_cor1', '함께 변하는 두 양, 대응 관계']],
    e51_reduce: [['e51_rd1', '약분과 통분']],
    e51_fracaddsub: [['e51_fa1', '분모가 다른 분수의 덧셈'], ['e51_fa2', '분모가 다른 분수의 뺄셈']],
    e51_area: [['e51_ar1', '둘레, 그리고 직사각형의 넓이'], ['e51_ar2', '평행사변형과 삼각형의 넓이'], ['e51_ar3', '마름모와 사다리꼴의 넓이']],
    e61_fracdiv: [['e61_div1', '나눗셈의 몫을 분수로 나타내기'], ['e61_div2', '분수를 자연수로 나누기']],
    e61_prism: [['e61_pr1', '각기둥과 전개도'], ['e61_pr2', '각뿔']],
    e61_decdiv: [['e61_dd1', '(소수) ÷ (자연수)'], ['e61_dd2', '0을 내려 나누기, 몫이 소수인 나눗셈']],
    e61_ratio: [['e61_rt1', '비와 비율'], ['e61_rt2', '백분율']],
    e61_graph: [['e61_gr1', '띠그래프와 원그래프']],
    e61_box: [['e61_bx1', '직육면체의 겉넓이'], ['e61_bx2', '직육면체의 부피']],
    m11_prime: [['m11_p1', '소수와 합성수, 거듭제곱'], ['m11_p2', '소인수분해'], ['m11_p3', '최대공약수와 최소공배수']],
    m11_intaddsub: [['m11_int1', '정수와 유리수, 절댓값'], ['m11_int2', '정수와 유리수의 덧셈과 뺄셈']],
    m11_intmuldiv: [['m11_int3', '정수와 유리수의 곱셈과 나눗셈']],
    m11_expr: [['m11_ex1', '문자를 사용한 식과 식의 값'], ['m11_ex2', '일차식의 계산']],
    m11_lineq: [['m11_eq1', '등식의 성질과 이항'], ['m11_eq2', '일차방정식의 풀이와 활용']],
    m11_coord: [['m11_gr1', '좌표평면과 그래프'], ['m11_gr2', '정비례와 반비례']],
    m21_repeating: [['m21_repeating', '유리수와 순환소수']],
    m21_exp: [['m21_exp', '지수법칙과 단항식의 계산']],
    m21_poly: [['m21_poly1', '다항식의 덧셈과 뺄셈'], ['m21_poly2', '다항식의 곱셈과 나눗셈']],
    m21_ineq: [['m21_ineq1', '부등식의 뜻과 성질'], ['m21_ineq2', '일차부등식의 풀이와 활용']],
    m21_system: [['m21_sys1', '연립방정식의 뜻과 해'], ['m21_sys2', '대입법과 가감법'], ['m21_sys3', '여러 가지 연립방정식과 활용']],
    m21_func: [['m21_func1', '함수, 일차함수와 평행이동'], ['m21_func2', '절편과 기울기'], ['m21_func3', '일차함수의 식 구하기와 활용']],
    m21_funceq: [['m21_eq1', '일차방정식의 그래프'], ['m21_eq2', '교점과 연립방정식의 해']],
    m31_sqrt: [['m31_rt1', '제곱근의 뜻과 성질'], ['m31_rt2', '무리수와 실수'], ['m31_rt3', '근호가 있는 식의 계산']],
    m31_expand: [['m31_mf1', '곱셈 공식']],
    m31_factor: [['m31_fc1', '인수분해']],
    m31_quad: [['m31_qe1', '이차방정식과 인수분해'], ['m31_qe2', '근의 공식과 활용']],
    m31_qfunc: [['m31_qf1', '이차함수 y = ax²의 그래프'], ['m31_qf2', '이차함수 그래프의 평행이동']],
  };
  const VIDEOS = Object.fromEntries(Object.entries(PLAN).map(([id, l]) => [id, l.filter((v) => !SOON.includes(v[0]))]));

  const INK = '#4A3426', RED = '#E0573F', ORG = '#E58A35', GRN = '#2F8F62', YEL = '#ffb627', CREAM = '#FFF6E6';
  const svg = (w, h, body, label) => '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + body + '</svg>';
  const T = (x, y, s, size, fill) => '<text x="' + x + '" y="' + y + '" font-size="' + (size || 18) + '" text-anchor="middle" dominant-baseline="middle" fill="' + (fill || INK) + '" font-weight="700">' + s + '</text>';
  const box = (x, y, w, h, fill, r) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r === undefined ? 8 : r) + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="1.5"/>';
  // 수마다 점 개수와 두 가지 읽기
  function countTable() {
    const A = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], B = '일이삼사오육칠팔구'; let s = '';
    for (let i = 0; i < 9; i++) {
      const x = 6 + i * 52; s += box(x, 6, 46, 40, i < 5 ? '#FDE3DA' : '#FFF0C9') + T(x + 23, 28, i + 1, 24);
      for (let k = 0; k <= i; k++) s += '<circle cx="' + (x + 11 + (k % 3) * 12) + '" cy="' + (60 + Math.floor(k / 3) * 12) + '" r="4.6" fill="' + (i < 5 ? RED : ORG) + '"/>';
      s += T(x + 23, 104, A[i], 14) + T(x + 23, 124, B[i], 14, GRN);
    }
    return svg(478, 138, s, '1부터 9까지 수만큼의 점과 하나 둘, 일 이로 읽는 법');
  }
  // 짝짓기로 크기 비교
  function pairUp(a, b) {
    let s = T(20, 28, a, 24, RED) + T(20, 84, b, 24, GRN);
    for (let i = 0; i < a; i++) { const x = 60 + i * 38; if (i < b) s += '<line x1="' + x + '" y1="38" x2="' + x + '" y2="74" stroke="' + INK + '" stroke-width="2"/>'; s += '<circle cx="' + x + '" cy="28" r="12" fill="' + RED + '"/>'; if (i < b) s += '<circle cx="' + x + '" cy="84" r="12" fill="' + GRN + '"/>'; }
    s += '<rect x="' + (60 + b * 38 - 18) + '" y="10" width="' + ((a - b) * 38 - 2) + '" height="36" rx="16" fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="5 4"/>';
    return svg(60 + a * 38, 106, s, a + '개와 ' + b + '개를 하나씩 짝지으면 ' + a + ' 쪽이 남아요');
  }
  // 상자 · 둥근 기둥 · 공 모양과 쌓기 · 굴리기
  function solids() {
    const st = ' stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"';
    const s = '<path d="M20 48l22-20h62v44l-22 20h-62z" fill="#F3C27C"' + st + '/><path d="M20 48h62v44M82 48l22-20" fill="none"' + st + '/>' +
      '<path d="M156 34v50a32 9 0 0 0 64 0v-50" fill="#F08F7F"' + st + '/><ellipse cx="188" cy="34" rx="32" ry="9" fill="#FBC9BE"' + st + '/>' +
      '<circle cx="310" cy="59" r="34" fill="#8CC77A"' + st + '/><path d="M290 42q8-10 20-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
    return svg(372, 146, s + T(62, 116, '상자 모양', 17) + T(188, 116, '둥근 기둥 모양', 17) + T(310, 116, '공 모양', 17) + T(62, 136, '잘 쌓여요', 14, GRN) + T(188, 136, '세우면 쌓여요', 14, GRN) + T(310, 136, '잘 굴러가요', 14, RED), '상자 모양은 잘 쌓이고, 둥근 기둥 모양은 세우면 쌓이고, 공 모양은 잘 굴러가요');
  }
  // 한쪽 끝을 맞춘 연필 셋과 양팔저울
  function compareLen() {
    const st = ' stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"', pen = (y, w, c) => '<path d="M24 ' + y + 'h' + w + 'v22h' + -w + 'z" fill="' + c + '"' + st + '/><path d="M' + (24 + w) + ' ' + y + 'l20 11l-20 11z" fill="#F7D9A8"' + st + '/>';
    return svg(400, 132, '<path d="M22 4v122" stroke="' + RED + '" stroke-width="4" stroke-linecap="round"/>' + pen(12, 230, GRN) + pen(54, 150, ORG) + pen(96, 80, RED) + T(338, 23, '가장 길다', 18, GRN) + T(188, 107, '가장 짧다', 18, RED), '왼쪽 끝을 맞춘 연필 세 자루. 맨 위 연필이 가장 길고 맨 아래 연필이 가장 짧아요');
  }
  function compareWeight() {
    const st = ' stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"', pan = (x, y) => '<path d="M' + x + ' ' + y + 'l-32 56M' + x + ' ' + y + 'l32 56" fill="none" stroke="' + INK + '" stroke-width="1.5"/><path d="M' + (x - 40) + ' ' + (y + 56) + 'h80q-8 14-40 14t-40-14z" fill="' + YEL + '"' + st + '/>';
    return svg(340, 178, '<path d="M165 48h10v104h-10z" fill="#C98F55"' + st + '/><path d="M128 152h84v12h-84z" fill="#C98F55"' + st + '/>' + pan(70, 30) + pan(270, 72) + '<path d="M70 30L270 72" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><circle cx="170" cy="51" r="8" fill="' + RED + '"' + st + '/>' +
      '<circle cx="70" cy="74" r="12" fill="' + ORG + '"' + st + '/><circle cx="270" cy="100" r="28" fill="#6DB36A"' + st + '/><path d="M270 72v56M256 76q-12 24 0 48M284 76q12 24 0 48" fill="none" stroke="#2F7A45" stroke-width="3"/>' + T(70, 122, '귤, 더 가벼워요', 15, GRN) + T(270, 164, '수박, 더 무거워요', 15, RED), '저울에서 수박 쪽이 아래로 내려갔어요. 수박이 귤보다 더 무거워요');
  }
  // 자리표: 이름과 숫자, 나타내는 값
  function places(names, digits, vals) {
    const C = ['#FDE3DA', '#FFE7CC', '#FFF0C9', '#DFF1E6', '#FBE2EA'], w = 84; let s = '';
    names.forEach((n, i) => { const x = 6 + i * w; s += box(x, 6, w - 6, 28, CREAM) + T(x + w / 2 - 3, 21, n, 14) + box(x, 38, w - 6, 46, C[i % 5]) + T(x + w / 2 - 3, 62, digits[i], 28) + T(x + w / 2 - 3, 102, vals[i], 16, GRN); });
    return svg(names.length * w + 6, 118, s, digits.join('') + '의 각 자리 숫자가 나타내는 값');
  }
  // 백·십·일 모형
  function blocks(h, t, o) {
    let s = '', x = 10;
    for (let i = 0; i < h; i++) { s += '<rect x="' + x + '" y="10" width="80" height="80" fill="' + ORG + '" stroke="' + INK + '" stroke-width="1.5"/>'; for (let k = 1; k < 10; k++) s += '<path d="M' + (x + k * 8) + ' 10v80M' + x + ' ' + (10 + k * 8) + 'h80" stroke="' + INK + '" stroke-width=".5"/>'; x += 88; }
    x += 6; for (let i = 0; i < t; i++) { for (let k = 0; k < 10; k++) s += '<rect x="' + x + '" y="' + (10 + k * 8) + '" width="9" height="8" fill="' + GRN + '" stroke="' + INK + '" stroke-width=".8"/>'; x += 15; }
    x += 8; for (let i = 0; i < o; i++) s += '<rect x="' + (x + (i % 2) * 14) + '" y="' + (80 - Math.floor(i / 2) * 14) + '" width="10" height="10" fill="' + YEL + '" stroke="' + INK + '" stroke-width=".8"/>';
    return svg(x + 34, 118, s + T((x + 34) / 2, 106, '백 ' + h + '개, 십 ' + t + '개, 일 ' + o + '개 → ' + (h * 100 + t * 10 + o), 15), '백 모형 ' + h + '개, 십 모형 ' + t + '개, 일 모형 ' + o + '개');
  }
  // 10개씩 묶음과 낱개: 구슬 열 개가 든 상자와 낱개 구슬
  function tens(t, o) {
    const dot = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + RED + '" stroke="' + INK + '" stroke-width="1"/>'; let s = '', x = 10;
    for (let i = 0; i < t; i++) { s += box(x, 8, 40, 86, '#FFF0C9'); for (let k = 0; k < 10; k++) s += dot(x + 12 + (k % 2) * 16, 19 + Math.floor(k / 2) * 16); x += 48; }
    x += 6; for (let i = 0; i < o; i++) s += dot(x + 8 + (i % 2) * 18, 83 - Math.floor(i / 2) * 18);
    const w = Math.max(x + 40, 250), dx = (w - x - 34) / 2;
    return svg(w, 122, '<g transform="translate(' + dx + ' 0)">' + s + '</g>' + T(w / 2, 109, '10개씩 묶음 ' + t + '개, 낱개 ' + o + '개 → ' + (t * 10 + o), 15), '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 ' + (t * 10 + o));
  }
  // 삼각형 · 사각형 · 원과 변, 꼭짓점 수
  function threeShapes() {
    const s = '<path d="M65 14 118 90H12Z" fill="#FDE3DA" stroke="' + INK + '" stroke-width="2.5"/><rect x="150" y="18" width="92" height="72" fill="#FFF0C9" stroke="' + INK + '" stroke-width="2.5"/><circle cx="322" cy="54" r="38" fill="#DFF1E6" stroke="' + INK + '" stroke-width="2.5"/>'
      + [[65, 14], [118, 90], [12, 90], [150, 18], [242, 18], [150, 90], [242, 90]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + RED + '"/>').join('')
      + T(65, 110, '삼각형', 16) + T(196, 110, '사각형', 16) + T(322, 110, '원', 16) + T(65, 131, '변 3, 꼭짓점 3', 12) + T(196, 131, '변 4, 꼭짓점 4', 12) + T(322, 131, '변과 꼭짓점 없음', 12);
    return svg(390, 144, s, '삼각형은 변 3개 꼭짓점 3개, 사각형은 변 4개 꼭짓점 4개, 원은 변과 꼭짓점이 없음');
  }
  // 색깔로 분류해 세기
  function sortTable() {
    let s = '';
    [['빨강', RED, 4], ['초록', GRN, 3], ['노랑', YEL, 2]].forEach(([n, c, k], i) => { const y = 6 + i * 36; s += box(8, y, 64, 32, '#FFF6E6') + T(40, y + 17, n, 15); for (let j = 0; j < k; j++) s += '<circle cx="' + (96 + j * 32) + '" cy="' + (y + 16) + '" r="11" fill="' + c + '" stroke="' + INK + '" stroke-width="1.5"/>'; s += T(246, y + 17, k + '개', 16); });
    return svg(280, 136, s + T(140, 126, '4 + 3 + 2 = 9개', 15), '빨강 4개, 초록 3개, 노랑 2개, 모두 9개');
  }
  // 자: 눈금 a 부터 b 까지의 길이
  function ruler(a, b) {
    const x = (v) => 20 + v * 34; let s = '<rect x="' + x(a) + '" y="12" width="' + (b - a) * 34 + '" height="12" rx="4" fill="' + GRN + '" stroke="' + INK + '" stroke-width="1.5"/>' + box(8, 32, 296, 44, '#FFE7CC');
    for (let v = 0; v <= 8; v++) s += '<path d="M' + x(v) + ' 32v14" stroke="' + INK + '" stroke-width="1.8"/>' + T(x(v), 60, v, 14);
    return svg(312, 104, s + T(156, 93, a ? a + '부터 ' + b + '까지 ' + (b - a) + '칸 → ' + (b - a) + ' cm' : '끝의 눈금 ' + b + ' → ' + b + ' cm', 15), a + '부터 ' + b + '까지 ' + (b - a) + ' cm');
  }
  // 도형 밀기, 뒤집기, 돌리기: ㄴ 모양 조각이 어떻게 바뀌는지
  function moves() {
    const L = 'M0 0H16V32H32V48H0Z', at = (x, y, tr, f, o) => '<path d="' + L + '" transform="translate(' + x + ' ' + y + ') ' + tr + '" fill="' + f + '" opacity="' + (o || 1) + '" stroke="' + INK + '" stroke-width="1.5"/>';
    const ar = (x) => '<path d="M' + x + ' 38h14m-5 -5l5 5l-5 5" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>'; let s = '';
    [['밀기', '', 0], ['뒤집기', 'translate(32 0) scale(-1 1)', 1], ['돌리기', 'translate(66 8) rotate(90)', 2]].forEach(([n, tr, i]) => { const x = 6 + i * 116; s += box(x, 6, i === 2 ? 128 : 108, 92, CREAM) + at(x + 8, 14, '', '#F2C9B8') + ar(x + 44) + at(x + (i === 2 ? 52 : 66), 14, tr, [RED, GRN, ORG][i]) + T(x + (i === 2 ? 64 : 54), 83, n, 15); });
    return svg(372, 104, s, '왼쪽 조각을 오른쪽으로 밀면 모양 그대로, 뒤집으면 왼쪽과 오른쪽이 바뀌고, 시계 방향으로 90도 돌리면 위쪽이 오른쪽으로 가요');
  }
  // 막대그래프: 세로 눈금 한 칸이 1명
  function barGraph(rows, top) {
    const y = (v) => 130 - v * 11; let s = '';
    for (let v = 0; v <= top; v++) s += '<path d="M44 ' + y(v) + 'H288" stroke="' + INK + '" stroke-width="' + (v ? 0.6 : 2) + '" opacity="' + (v ? 0.35 : 1) + '"/>' + (v % 5 ? '' : T(28, y(v), v, 14));
    rows.forEach(([n, v], i) => { const x = 62 + i * 58; s += '<rect x="' + x + '" y="' + y(v) + '" width="30" height="' + v * 11 + '" fill="' + [RED, ORG, GRN, YEL][i] + '" stroke="' + INK + '" stroke-width="1.5"/>' + T(x + 15, 145, n, 14); });
    return svg(300, 158, s, '막대그래프: ' + rows.map(([n, v]) => n + ' ' + v + '명').join(', '));
  }
  // 대응 관계 표: 위의 수가 변할 때 아래 수가 어떻게 변하는지
  function pairTable(a, b, rows, rule) {
    let s = box(6, 6, 92, 34, '#FDE3DA') + T(52, 24, a, 14) + box(6, 40, 92, 34, '#DFF1E6') + T(52, 58, b, 14);
    rows.forEach(([x, y], i) => { const l = 98 + i * 44; s += box(l, 6, 44, 34, CREAM, 0) + T(l + 22, 24, x, 17, RED) + box(l, 40, 44, 34, CREAM, 0) + T(l + 22, 58, y, 17, GRN); });
    const w = 104 + rows.length * 44; return svg(w, 104, s + T(w / 2, 92, rule, 16), a + '와 ' + b + ' 표, ' + rule);
  }
  // 네 자리씩 끊어 읽기
  function fours(groups) {
    const F = ['#DFF1E6', '#FFE7CC', '#FDE3DA', '#FFF0C9'], g = groups.slice(); let x = 6, s = '';
    g.forEach(([d, n], i) => { const w = 26 + d.length * 17; s += box(x, 6, w, 28, CREAM) + T(x + w / 2, 21, n, 14) + box(x, 38, w, 44, F[(i + 4 - g.length) % 4]) + T(x + w / 2, 61, d, 25); x += w + 8; });
    return svg(x, 90, s, '큰 수를 오른쪽부터 네 자리씩 끊은 그림');
  }

  // 직각이 있는 도형 셋
  function rightShapes() {
    const sq = (x, y, a, b) => '<path d="M' + (x + a) + ' ' + y + 'v' + b + 'h' + -a + '" fill="none" stroke="' + RED + '" stroke-width="2.5"/>', shape = (d, f) => '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    return svg(430, 138, shape('M20 100V20L110 100Z', '#FDE3DA') + sq(20, 100, 13, -13) + T(64, 124, '직각삼각형', 16) +
      shape('M150 30h120v70h-120Z', '#FFF0C9') + sq(150, 30, 13, 13) + sq(270, 30, -13, 13) + sq(150, 100, 13, -13) + sq(270, 100, -13, -13) + T(210, 124, '직사각형', 16) +
      shape('M320 20h80v80h-80Z', '#DFF1E6') + sq(320, 20, 13, 13) + sq(400, 20, -13, 13) + sq(320, 100, 13, -13) + sq(400, 100, -13, -13) + T(360, 124, '정사각형', 16), '직각 표시가 있는 직각삼각형, 직사각형, 정사각형');
  }

  // 삼각기둥과 사각뿔
  function prismPyramid() {
    const st = ' stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"', d = ' stroke="' + INK + '" stroke-width="1.8" stroke-dasharray="5 4" fill="none"';
    const s = '<path d="M34 44L92 60L124 34Z" fill="#F0907F"' + st + '/><path d="M34 44V122L92 138V60Z" fill="#F8D08F"' + st + '/><path d="M92 60V138L124 112V34Z" fill="#F3C27C"' + st + '/><path d="M34 122L124 112"' + d + '/>' + T(79, 160, '삼각기둥', 15) +
      '<path d="M236 20L190 118L252 138Z" fill="#8CC77A"' + st + '/><path d="M236 20L252 138L296 110Z" fill="#74B463"' + st + '/><path d="M190 118L236 94L296 110M236 94V20"' + d + '/>' + T(243, 160, '사각뿔', 15);
    return svg(330, 176, s, '밑면이 두 개인 삼각기둥과 밑면이 하나인 사각뿔');
  }
  function infoTable(head, rows, label) {
    const W = [76, 52, 74, 44, 56, 56]; let s = '';
    [head, ...rows].forEach((r, k) => { let x = 4; r.forEach((c, i) => { s += box(x, 4 + k * 32, W[i], 32, k === 0 ? '#FFF0C9' : i === 0 ? CREAM : '#fff', 0) + T(x + W[i] / 2, 21 + k * 32, c, 13.5); x += W[i]; }); });
    return svg(366, 12 + 32 * (rows.length + 1), s, label);
  }
  // 띠그래프와 원그래프 (항목: [이름, 백분율, 색])
  function stripPie(L) {
    let s = '', x = 10, a = -Math.PI / 2; const W = 340, cx = 180, cy = 168, r = 76;
    for (const [n, v, c] of L) {
      s += '<rect x="' + x + '" y="24" width="' + (W * v / 100) + '" height="40" fill="' + c + '" stroke="' + INK + '" stroke-width="1.5"/>' + T(x + W * v / 200, 38, n, 13) + T(x + W * v / 200, 54, v + '%', 11.5);
      const b = a + 2 * Math.PI * v / 100, m = (a + b) / 2, P = (q, R) => (cx + R * Math.cos(q)).toFixed(1) + ' ' + (cy + R * Math.sin(q)).toFixed(1);
      s += '<path d="M' + cx + ' ' + cy + 'L' + P(a, r) + 'A' + r + ' ' + r + ' 0 ' + (v > 50 ? 1 : 0) + ' 1 ' + P(b, r) + 'Z" fill="' + c + '" stroke="' + INK + '" stroke-width="1.5"/>' + T(cx + r * 0.64 * Math.cos(m), cy + r * 0.64 * Math.sin(m) - 6, n, 12.5) + T(cx + r * 0.64 * Math.cos(m), cy + r * 0.64 * Math.sin(m) + 9, v + '%', 11);
      x += W * v / 100; a = b;
    }
    for (let i = 0; i <= 10; i += 2) s += T(10 + W * i / 10, 13, i * 10, 10.5);
    return svg(360, 252, s, '좋아하는 운동을 띠그래프와 원그래프로 나타낸 그림. ' + L.map(([n, v]) => n + ' ' + v + '%').join(', '));
  }
  // 좌표평면 (−5부터 5까지). F: [식, 색], names: 제1~4사분면에 쓸 말
  function plane(F, names, label, cap) {
    const u = 19, c = 110; let s = '<rect x="5" y="5" width="210" height="210" rx="8" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/>';
    for (let i = -5; i <= 5; i++) s += '<path d="M' + (c + i * u) + ' 10V210M10 ' + (c + i * u) + 'H210" stroke="#EADFC8" stroke-width="1"/>';
    s += '<path d="M10 ' + c + 'H210M' + c + ' 210V10M205 ' + (c - 4) + 'l5 4-5 4M' + (c - 4) + ' 15l4-5 4 5" fill="none" stroke="' + INK + '" stroke-width="2"/>' + T(207, c + 13, 'x', 13) + T(c + 10, 17, 'y', 13) + T(c - 8, c + 11, 'O', 11.5);
    for (const i of [-4, -2, 2, 4]) s += T(c + i * u, c + 11, String(i).replace('-', '−'), 10) + T(c - 10, c - i * u, String(i).replace('-', '−'), 10);
    names.forEach((n, i) => { if (n) s += T(c + [1, -1, -1, 1][i] * 52, c + [-1, -1, 1, 1][i] * 52, n, 13.5, [RED, ORG, GRN, INK][i]); });
    for (const [f, col] of F) {
      let d = '', on = false;
      for (let k = 0; k <= 200; k++) { const x = -5 + k * 0.05, y = Math.abs(x) < 1e-6 && !Number.isFinite(f(0)) ? NaN : f(x), ok = Number.isFinite(y) && Math.abs(y) <= 5; if (ok) d += (on ? 'L' : 'M') + (c + x * u).toFixed(1) + ' ' + (c - y * u).toFixed(1); on = ok; }
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return svg(220, cap ? 240 : 220, s + (cap ? T(110, 229, cap, 14) : ''), label);
  }
  const MORE = [
    { id: 'e11_num9', school: '초', grade: 1, sem: 1, unit: '9까지의 수', topic: '1부터 9까지 세고 읽고 쓰기, 순서, 1만큼 더 큰 수, 0, 크기 비교', concept: {
      lines: ['물건을 셀 때는 하나씩 짚으면서 세어요. 맨 끝에 말한 수가 모두의 수예요.', '수는 두 가지로 읽어요. 3은 「셋」 또는 「삼」이라고 읽어요.', '순서는 첫째, 둘째, 셋째…로 말해요. 「셋」은 모두 세 개, 「셋째」는 셋째 자리에 있는 딱 하나예요.', '수를 순서대로 놓으면 바로 뒤의 수가 1만큼 더 큰 수, 바로 앞의 수가 1만큼 더 작은 수예요.', '아무것도 없는 것을 0이라 쓰고 「영」이라고 읽어요.'],
      figs: [countTable(), pairUp(6, 4)],
      ex: { q: '5보다 1만큼 더 큰 수와 1만큼 더 작은 수는?', steps: ['수를 순서대로 말해요. 3, 4, 5, 6, 7', '5 바로 뒤의 수는 6이에요. → 1만큼 더 큰 수', '5 바로 앞의 수는 4예요. → 1만큼 더 작은 수'], ans: '큰 수 6, 작은 수 4' } } },
    { id: 'e11_shape', school: '초', grade: 1, sem: 1, unit: '여러 가지 모양', topic: '상자 모양, 둥근 기둥 모양, 공 모양 찾기, 쌓기와 굴리기', concept: {
      lines: ['상자 모양은 평평한 면이 있고 뾰족한 곳이 있어요. 잘 쌓이고, 잘 굴러가지 않아요.', '둥근 기둥 모양은 위아래가 평평하고 옆이 둥글어요. 세우면 쌓이고, 눕히면 굴러가요.', '공 모양은 어디를 만져도 둥글어요. 쌓을 수 없지만 잘 굴러가요.', '모양을 찾을 때는 색깔이나 크기를 보지 않아요. 큰 상자도 작은 상자도 모두 상자 모양이에요.'],
      figs: [solids()],
      ex: { q: '쌓을 수도 있고 굴릴 수도 있는 모양은?', steps: ['상자 모양은 잘 쌓이지만 굴러가지 않아요.', '공 모양은 잘 굴러가지만 쌓을 수 없어요.', '둥근 기둥 모양은 세우면 쌓이고, 눕히면 굴러가요.'], ans: '둥근 기둥 모양' } } },
    { id: 'e11_comp', after: 'e11_addsub', school: '초', grade: 1, sem: 1, unit: '비교하기', topic: '길이, 무게, 넓이, 담을 수 있는 양 비교하기', concept: {
      lines: ['길이를 비교할 때는 한쪽 끝을 똑같이 맞추고 다른 쪽 끝을 봐요. 「더 길다, 더 짧다」라고 말해요.', '셋을 비교할 때는 「가장 길다, 가장 짧다」라고 말해요. 키는 「크다, 작다」, 높이는 「높다, 낮다」예요.', '저울에 올리면 무거운 쪽이 아래로 내려가요. 크다고 꼭 무거운 것은 아니에요.', '넓이는 겹쳐 보고 「넓다, 좁다」, 담을 수 있는 양은 「많다, 적다」라고 말해요.'],
      figs: [compareLen(), compareWeight()],
      ex: { q: '큰 풍선과 작은 돌을 저울에 올렸더니 돌 쪽이 내려갔어요. 어느 것이 더 무거울까요?', steps: ['저울은 무거운 쪽이 아래로 내려가요.', '돌 쪽이 내려갔으니까 돌이 더 무거워요.', '풍선이 더 크지만, 무게는 크기만 보고 알 수 없어요.'], ans: '작은 돌' } } },
    { id: 'e11_fifty', after: 'e11_comp', school: '초', grade: 1, sem: 1, unit: '50까지의 수', topic: '10, 십몇, 10개씩 묶어 세기, 50까지의 수의 순서와 크기 비교', concept: {
      lines: ['9보다 1만큼 더 큰 수는 10이에요. 「십」 또는 「열」이라고 읽어요.', '10개씩 묶음 1개와 낱개 4개는 14예요. 「십사」 또는 「열넷」이라고 읽어요.', '10개씩 묶음이 2개면 20(스물), 3개면 30(서른), 4개면 40(마흔), 5개면 50(쉰)이에요.', '크기를 비교할 때는 10개씩 묶음의 수를 먼저 보고, 같으면 낱개의 수를 봐요.'],
      figs: [tens(1, 4), tens(3, 5)],
      ex: { q: '43과 34 중에서 더 큰 수는?', steps: ['43은 10개씩 묶음이 4개, 34는 3개예요.', '묶음이 더 많은 43이 더 커요.'], ans: '43' } } },
    { id: 'e21_num3', school: '초', grade: 2, sem: 1, unit: '세 자리 수', topic: '백, 몇백, 세 자리 수 읽고 쓰기, 자리의 값, 뛰어 세기, 크기 비교', concept: {
      lines: ['10이 10개이면 100이에요. 「백」이라고 읽어요.', '100이 2개, 10이 3개, 1이 4개이면 234예요. 「이백삼십사」라고 읽어요.', '같은 숫자라도 자리에 따라 값이 달라요. 222의 2는 앞에서부터 200, 20, 2예요.', '비어 있는 자리에는 0을 써요. 100이 3개, 1이 5개이면 305예요.', '크기를 비교할 때는 백의 자리부터 보고, 같으면 십의 자리, 일의 자리를 차례로 봐요.'],
      figs: [blocks(2, 3, 4), places(['백의 자리', '십의 자리', '일의 자리'], [2, 3, 4], [200, 30, 4])],
      ex: { q: '356과 362 중에서 더 큰 수는?', steps: ['백의 자리: 3과 3, 같아요.', '십의 자리: 5와 6, 6이 더 커요.', '십의 자리에서 정해졌으니 일의 자리는 보지 않아도 돼요.'], ans: '362' } } },
    { id: 'e21_shape', after: 'e21_num3', school: '초', grade: 2, sem: 1, unit: '여러 가지 도형', topic: '삼각형, 사각형, 원, 칠교판, 쌓기나무', concept: {
      lines: ['곧은 선 3개로 둘러싸인 도형은 삼각형, 4개로 둘러싸인 도형은 사각형이에요.', '곧은 선은 변, 두 변이 만나는 점은 꼭짓점이라고 해요.', '원은 어느 쪽에서 보아도 똑같이 동그란 모양이에요. 곧은 선도, 뾰족한 부분도 없어요.', '칠교판은 삼각형 5개와 사각형 2개, 모두 7조각이에요.', '쌓기나무는 1층부터 층별로 세면 빠뜨리지 않아요.'],
      figs: [threeShapes()],
      ex: { q: '쌓기나무가 1층에 4개, 2층에 2개 있어요. 모두 몇 개일까요?', steps: ['1층부터 세어요. 4개예요.', '2층의 2개를 더해요. 4 + 2 = 6'], ans: '6개' } } },
    { id: 'e21_len', after: 'e21_addsub', school: '초', grade: 2, sem: 1, unit: '길이 재기', topic: '1 cm, 자로 길이 재기, 길이 어림하기', concept: {
      lines: ['뼘이나 클립으로 재면 재는 것에 따라 수가 달라져요. 그래서 모두가 똑같이 쓰는 1 cm로 재요.', '한쪽 끝을 눈금 0에 맞추고, 다른 쪽 끝의 눈금을 읽어요.', '0에 맞추지 못했을 때는 1 cm가 몇 칸인지 세어요.', '길이가 눈금 사이에 있으면 가까운 쪽의 수를 읽고 「약」을 붙여요.'],
      figs: [ruler(0, 5), ruler(2, 6)],
      ex: { q: '눈금 3에서 시작해 8에서 끝나는 끈의 길이는 몇 cm일까요?', steps: ['3부터 8까지 칸을 세어요.', '1 cm가 5칸이에요.'], ans: '5 cm' } } },
    { id: 'e21_sort', after: 'e21_len', school: '초', grade: 2, sem: 1, unit: '분류하기', topic: '분명한 기준으로 나누고, 세어 보고, 결과 말하기', concept: {
      lines: ['분류는 기준을 정해서 나누는 거예요.', '색깔이나 모양처럼, 누가 나누어도 결과가 같은 기준이 좋아요.', '분류한 다음 개수를 세요. 셀 때마다 표시하면 빠뜨리지 않아요.', '가장 많은 것과 가장 적은 것을 찾고, 더한 수가 처음 수와 같은지 확인해요.'],
      figs: [sortTable()],
      ex: { q: '장난감을 색깔로 나누었더니 빨강 4개, 초록 3개, 노랑 2개예요. 가장 많은 색깔과 전체 수는?', steps: ['4, 3, 2 중에서 4가 가장 커요. 빨강이 가장 많아요.', '4 + 3 + 2 = 9'], ans: '빨강, 9개' } } },
    { id: 'e31_plane', after: 'e31_addsub', school: '초', grade: 3, sem: 1, unit: '평면도형', topic: '선분·반직선·직선, 각과 직각, 직각삼각형, 직사각형, 정사각형', concept: {
      lines: ['두 점을 곧게 이은 선은 선분이에요. 한쪽으로 끝없이 늘이면 반직선, 양쪽으로 끝없이 늘이면 직선이에요.', '한 점에서 그은 두 반직선으로 이루어진 도형이 각이에요. 두 반직선이 만나는 점이 꼭짓점이에요.', '종이를 반듯하게 두 번 접었을 때 생기는 각이 직각이에요.', '한 각이 직각인 삼각형은 직각삼각형, 네 각이 모두 직각인 사각형은 직사각형이에요.', '네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은 정사각형이에요.'],
      figs: [rightShapes()],
      ex: { q: '정사각형은 직사각형이라고 할 수 있을까요?', steps: ['직사각형은 네 각이 모두 직각인 사각형이에요.', '정사각형도 네 각이 모두 직각이에요.'], ans: '할 수 있어요' } } },
    { id: 'e41_big', school: '초', grade: 4, sem: 1, unit: '큰 수', topic: '만, 십만·백만·천만, 억과 조, 뛰어 세기, 크기 비교', concept: {
      lines: ['1000이 10개이면 10000이에요. 「만」 또는 「일만」이라고 읽어요.', '1000만이 10개이면 1억, 1000억이 10개이면 1조예요.', '큰 수는 오른쪽(일의 자리)부터 네 자리씩 끊고 만, 억, 조를 붙여 읽어요.', '뛰어 셀 때는 어느 자리 숫자가 변하는지 보면 얼마씩 뛰는지 알 수 있어요.', '크기 비교는 자리 수가 많은 쪽이 커요. 자리 수가 같으면 가장 높은 자리부터 비교해요.'],
      figs: [places(['만', '천', '백', '십', '일'], [5, 2, 7, 3, 8], [50000, 2000, 700, 30, 8]), fours([['2', '조'], ['3456', '억'], ['7000', '만'], ['0000', '일']])],
      ex: { q: '37254816을 읽어 보세요.', steps: ['오른쪽부터 네 자리씩 끊어요. 3725 / 4816', '앞의 네 자리에 「만」을 붙여요. 3725만 4816', '차례로 읽어요.'], ans: '삼천칠백이십오만 사천팔백십육' } } },
    { id: 'e41_move', after: 'e41_muldiv', school: '초', grade: 4, sem: 1, unit: '평면도형의 이동', topic: '점의 이동, 도형 밀기, 뒤집기, 돌리기', concept: {
      lines: ['점은 방향과 칸 수로 움직여요. 「오른쪽으로 3칸, 위로 2칸」처럼 말해요.', '밀기: 모양은 그대로이고 위치만 바뀌어요.', '뒤집기: 오른쪽이나 왼쪽으로 뒤집으면 왼쪽과 오른쪽이, 위나 아래로 뒤집으면 위쪽과 아래쪽이 서로 바뀌어요.', '돌리기: 시계 방향으로 90°만큼 돌리면 위쪽이 오른쪽으로 가요. 네 번 돌리면 처음 모양이 돼요.'],
      figs: [moves()],
      ex: { q: '도형을 오른쪽으로 뒤집고, 다시 오른쪽으로 뒤집으면 어떤 모양이 될까요?', steps: ['한 번 뒤집으면 왼쪽과 오른쪽이 바뀌어요.', '한 번 더 뒤집으면 왼쪽과 오른쪽이 다시 바뀌어요.'], ans: '처음 모양' } } },
    { id: 'e41_bar', after: 'e42_frac', school: '초', grade: 4, sem: 1, unit: '막대그래프', topic: '막대그래프 읽기, 눈금 한 칸의 크기, 막대그래프로 나타내기', concept: {
      lines: ['조사한 수를 막대 모양으로 나타낸 그래프가 막대그래프예요.', '막대가 길수록 수가 많아요. 많고 적음을 한눈에 비교할 수 있어요.', '세로 눈금 한 칸이 얼마인지 먼저 확인해요. 5칸이 10명이면 한 칸은 2명이에요.', '그릴 때는 가로와 세로에 쓸 것을 정하고, 눈금 한 칸의 크기를 정하고, 막대를 그린 다음 제목을 붙여요.'],
      figs: [barGraph([['떡볶이', 9], ['피자', 7], ['과일', 4], ['빵', 5]], 10)],
      ex: { q: '눈금 한 칸이 1명인 그래프에서 떡볶이는 9칸, 빵은 5칸이에요. 떡볶이가 몇 명 더 많을까요?', steps: ['떡볶이는 9명, 빵은 5명이에요.', '9 − 5 = 4'], ans: '4명' } } },
    { id: 'e51_corr', after: 'e51_gcdlcm', school: '초', grade: 5, sem: 1, unit: '규칙과 대응', topic: '함께 변하는 두 양, 표로 규칙 찾기, 기호로 식 쓰기', concept: {
      lines: ['한 양이 변할 때 다른 양도 짝을 지어 함께 변하는 관계를 대응 관계라고 해요.', '표로 정리하면 규칙이 잘 보여요. 세발자전거가 1대씩 늘면 바퀴는 3개씩 늘어요.', '기호를 써서 식으로 나타내요. 자전거 수를 ○, 바퀴 수를 △라고 하면 △ = ○ × 3이에요.', '몇 배인지, 얼마나 차이 나는지 살펴보고, 모든 짝에 맞는지 확인해요.'],
      figs: [pairTable('자전거 ○', '바퀴 △', [[1, 3], [2, 6], [3, 9], [4, 12]], '△ = ○ × 3')],
      ex: { q: '한 봉지에 사탕이 5개씩 들어 있어요. 7봉지에는 사탕이 몇 개일까요?', steps: ['사탕 수는 봉지 수의 5배예요.', '7 × 5 = 35'], ans: '35개' } } },
    { id: 'e61_prism', after: 'e61_fracdiv', school: '초', grade: 6, sem: 1, unit: '각기둥과 각뿔', topic: '각기둥과 각뿔의 뜻과 이름, 면·모서리·꼭짓점의 수, 각기둥의 전개도', concept: {
      lines: ['서로 평행하고 똑같은 다각형인 두 면이 있는 입체도형을 각기둥이라고 해요. 그 두 면이 밑면이고, 옆면은 모두 직사각형이에요.', '밑면이 다각형 1개이고 옆면이 모두 삼각형인 입체도형은 각뿔이에요. 옆면은 한 점(각뿔의 꼭짓점)에서 만나요.', '이름은 밑면의 모양으로 정해요. 밑면이 삼각형이면 삼각기둥, 삼각뿔이에요.', '각기둥은 (한 밑면의 변의 수)에 2를 곱하면 꼭짓점의 수, 3을 곱하면 모서리의 수, 2를 더하면 면의 수예요.', '각기둥의 모서리를 잘라서 펼친 그림이 전개도예요. 접었을 때 겹치는 면이 없어야 해요.'],
      figs: [prismPyramid(), infoTable(['', '밑면', '옆면', '면', '모서리', '꼭짓점'], [['삼각기둥', '2개', '직사각형', '5', '9', '6'], ['삼각뿔', '1개', '삼각형', '4', '6', '4'], ['사각기둥', '2개', '직사각형', '6', '12', '8'], ['사각뿔', '1개', '삼각형', '5', '8', '5']], '각기둥과 각뿔의 면, 모서리, 꼭짓점 수')],
      ex: { q: '밑면이 오각형인 각기둥의 꼭짓점은 몇 개일까요?', steps: ['한 밑면에 꼭짓점이 5개 있어요.', '밑면이 2개니까 5 × 2 = 10'], ans: '10개' } } },
    { id: 'e61_graph', after: 'e61_ratio', school: '초', grade: 6, sem: 1, unit: '여러 가지 그래프', topic: '띠그래프와 원그래프 읽기, 백분율을 구해 그래프로 나타내기', concept: {
      lines: ['전체에 대한 각 부분의 비율을 띠 모양에 나타낸 그래프가 띠그래프, 원 모양에 나타낸 그래프가 원그래프예요.', '띠가 길수록, 조각이 클수록 비율이 커요. 비율을 모두 더하면 100%예요.', '그릴 때는 백분율을 먼저 구하고, 더해서 100%가 되는지 확인한 다음, 비율만큼 칸을 나누고 제목을 써요.', '많고 적음을 비교할 때는 막대그래프, 시간에 따라 변하는 것은 꺾은선그래프, 전체에 대한 비율은 띠그래프나 원그래프가 좋아요.'],
      figs: [stripPie([['축구', 40, '#F0907F'], ['야구', 30, '#F6C06A'], ['농구', 20, '#8CC77A'], ['기타', 10, '#FFE08A']])],
      ex: { q: '학생 50명 중 농구를 좋아하는 학생이 20%예요. 농구를 좋아하는 학생은 몇 명일까요?', steps: ['20%는 0.2예요.', '50 × 0.2 = 10'], ans: '10명' } } },
    { id: 'm11_coord', after: 'm11_lineq', school: '중', grade: 1, sem: 1, unit: '좌표평면과 그래프', topic: '순서쌍과 좌표, 사분면, 그래프 읽기, 정비례와 반비례', concept: {
      lines: ['가로의 수직선이 x축, 세로의 수직선이 y축, 두 축이 만나는 점이 원점이에요.', '점의 위치는 순서쌍 (x좌표, y좌표)로 나타내요. (3, 2)와 (2, 3)은 다른 점이에요.', '두 축은 좌표평면을 네 부분으로 나눠요. 오른쪽 위부터 시계 반대 방향으로 제1, 2, 3, 4사분면이에요. 축 위의 점은 어느 사분면에도 속하지 않아요.', '정비례: x가 2배, 3배가 될 때 y도 2배, 3배가 되는 관계예요. y = ax (a ≠ 0)이고, 그래프는 원점을 지나는 직선이에요.', '반비례: x가 2배, 3배가 될 때 y는 거꾸로 1/2배, 1/3배가 되는 관계예요. xy = a로 곱이 일정하고, 그래프는 한 쌍의 매끄러운 곡선이에요.'],
      figs: [plane([], ['제1사분면', '제2사분면', '제3사분면', '제4사분면'], '사분면의 위치'), plane([[(x) => 2 * x, RED], [(x) => 4 / x, GRN]], ['', '', '', ''], '정비례 y = 2x의 그래프는 원점을 지나는 직선, 반비례 xy = 4의 그래프는 한 쌍의 곡선', '직선 y = 2x, 곡선 xy = 4')],
      ex: { q: 'y가 x에 정비례하고, x = 2일 때 y = 6이에요. x와 y의 관계를 식으로 나타내세요.', steps: ['정비례이므로 y = ax로 놓아요.', 'x = 2, y = 6을 넣으면 6 = 2a, a = 3'], ans: 'y = 3x' } } },
    { id: 'm31_qfunc', after: 'm31_quad', school: '중', grade: 3, sem: 1, unit: '이차함수', topic: '이차함수의 그래프, 축과 꼭짓점, 평행이동', concept: {
      lines: ['y = ax² + bx + c (a ≠ 0)처럼 y가 x에 대한 이차식으로 나타나는 함수가 이차함수예요. 그래프는 포물선이에요.', '포물선이 접히는 선이 축, 축과 포물선이 만나는 점이 꼭짓점이에요. y = ax²의 꼭짓점은 원점이에요.', 'a > 0이면 아래로 볼록, a < 0이면 위로 볼록해요. a의 절댓값이 클수록 폭이 좁아요.', 'y = a(x − p)² + q의 그래프는 y = ax²의 그래프를 x축의 방향으로 p만큼, y축의 방향으로 q만큼 평행이동한 거예요. 꼭짓점은 (p, q), 축은 직선 x = p예요.', '꼭짓점이 보이지 않으면 제곱 모양으로 고쳐요. y = x² − 4x + 5 = (x − 2)² + 1이므로 꼭짓점은 (2, 1)이에요.'],
      figs: [plane([[(x) => x * x, RED], [(x) => -x * x, GRN]], ['', '', '', ''], 'y = x²과 y = −x²의 그래프', '아래로 볼록과 위로 볼록'), plane([[(x) => x * x, '#C9B79C'], [(x) => (x - 2) * (x - 2) + 1, RED]], ['', '', '', ''], 'y = x²을 평행이동한 그래프', '꼭짓점 (2, 1)')],
      ex: { q: 'y = (x + 1)² − 3의 그래프의 꼭짓점의 좌표는?', steps: ['x + 1 = x − (−1)이므로 p = −1', 'q = −3'], ans: '(−1, −3)' } } },
  ];
  const API = { VIDEOS, PLAN, MORE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MD_VIDEOS = API;
})(typeof window !== 'undefined' ? window : this);
