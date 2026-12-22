// 🎨 그림: 모두 매끈한 SVG로 직접 그려요(도트 아님). 사람 120×140, 물건 100×100
const L = '#5B3E2E';
const st = (w = 3.6) => `stroke="${L}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const S = st();

// ─────────── 사람: 큰 머리 + 작은 몸. step 0 서기 · 1, 2 걷기 ───────────
const HAIR = {
  short: (c) => `<path d="M26 52 Q22 14 60 14 Q98 14 94 52 Q88 36 74 34 Q56 42 40 34 Q30 40 26 52Z" fill="${c}" ${S}/>`,
  bob: (c) => `<path d="M26 54 Q28 32 44 32 Q58 40 76 30 Q92 34 94 54 Q100 12 60 12 Q20 12 26 54Z" fill="${c}" ${S}/>`,
  cap: (c) => `<path d="M26 50 Q28 34 60 34 Q92 34 94 50 L94 42 Q92 22 60 22 Q28 22 26 42Z" fill="${c}" ${S}/>`,
  swoop: (c) => `<path d="M25 52 Q16 14 58 11 Q102 10 95 52 Q90 40 82 34 Q60 38 44 26 Q34 38 25 52Z" fill="${c}" ${S}/>`,
  none: () => '',
};
const BACK = {
  tails: (c) => `<ellipse cx="17" cy="66" rx="12" ry="19" fill="${c}" ${S} transform="rotate(14 17 66)"/><ellipse cx="103" cy="66" rx="12" ry="19" fill="${c}" ${S} transform="rotate(-14 103 66)"/>`,
  long: (c) => `<path d="M22 50 Q18 12 60 12 Q102 12 98 50 L103 92 Q60 104 17 92Z" fill="${c}" ${S}/>`,
  bun: (c) => `<circle cx="60" cy="12" r="12" fill="${c}" ${S}/>`,
};
function eyes(m, k = '#4A3126') {
  if (m === 'happy') return `<path d="M39 60 q5 -7 10 0 M71 60 q5 -7 10 0" fill="none" ${st(3.4)}/>`;
  if (m === 'ouch') return `<path d="M40 55 l8 5 l-8 5 M80 55 l-8 5 l8 5" fill="none" ${st(3.4)}/>`;
  const e = (x) => `<ellipse cx="${x}" cy="60" rx="5.2" ry="6.8" fill="${k}"/><circle cx="${x + 1.8}" cy="57" r="2.1" fill="#fff"/><circle cx="${x - 1.6}" cy="62.6" r="1.1" fill="#fff"/>`;
  return e(44) + e(76);
}
function person(o, step = 0, mood = '') {
  const { skin = '#FFE0C4', hair = '#6B4430', top = '#F2A03D', leg = '#8A5A3B', shoe = '#5B3E2E', dress = '' } = o;
  const a = step === 1 ? 7 : step === 2 ? -7 : 0, up = step ? -2 : 0;
  const foot = (x, d) => `<path d="M${x} 112 L${x + d * .5} 128" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M${x} 112 L${x + d * .5} 127" stroke="${leg}" stroke-width="9" stroke-linecap="round"/><ellipse cx="${x + d * .7 + 2}" cy="131" rx="9" ry="5.6" fill="${shoe}" ${st(3)}/>`;
  const arm = (x, s, d) => `<g transform="rotate(${s * 20 + d * 3} ${x} 96)"><rect x="${x - 6}" y="92" width="12" height="25" rx="6" fill="${top}" ${st(3.2)}/><circle cx="${x}" cy="117" r="5.6" fill="${skin}" ${st(3)}/></g>`;
  const body = dress
    ? `<path d="M46 90 Q60 84 74 90 L86 121 Q60 130 34 121Z" fill="${top}" ${S}/>`
    : `<path d="M42 96 Q42 88 52 88 H68 Q78 88 78 96 L80 116 Q60 123 40 116Z" fill="${top}" ${S}/>`;
  return `<g transform="translate(0 ${up})">${o.behind || ''}${o.back ? BACK[o.back](hair) : ''}</g>`
    + foot(51, a) + foot(69, -a)
    + `<g transform="translate(0 ${up})">${arm(39, 1, a)}${arm(81, -1, a)}${body}${o.body || ''}`
    + `<circle cx="25" cy="60" r="7" fill="${skin}" ${st(3)}/><circle cx="95" cy="60" r="7" fill="${skin}" ${st(3)}/>`
    + `<path d="M26 54 Q26 22 60 22 Q94 22 94 54 Q94 90 60 90 Q26 90 26 54Z" fill="${skin}" ${S}/>`
    + `<ellipse cx="35" cy="71" rx="6.6" ry="4.2" fill="#FF9F9F" opacity=".75"/><ellipse cx="85" cy="71" rx="6.6" ry="4.2" fill="#FF9F9F" opacity=".75"/>`
    + eyes(mood) + (o.brow || '')
    + (mood === 'ouch' ? `<ellipse cx="60" cy="76" rx="4.5" ry="5" fill="#C9504A"/>` : `<path d="M53 72 Q60 81 67 72 Z" fill="#D9564F" ${st(2.6)}/>`)
    + HAIR[o.style || 'short'](hair) + (o.face || '') + (o.hat || '') + '</g>';
}
const star5 = (x, y, r, f, w = 2.6) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('')}Z" fill="${f}" ${st(w)}/>`;
export const HEROES = {
  남학생: { top: '#F0653A', leg: '#7A5A3A', body: `<path d="M52 89 L60 98 L68 89" fill="#fff" ${st(2.8)}/>` },
  여학생: { hair: '#8A4B2E', style: 'bob', back: 'tails', top: '#F7A9B8', leg: '#FFE0C4', dress: 1, hat: `<circle cx="21" cy="50" r="5" fill="#E5534B" ${st(2.6)}/><circle cx="99" cy="50" r="5" fill="#E5534B" ${st(2.6)}/>` },
  요리사: { hair: '#4A3328', style: 'cap', top: '#FFFFFF', leg: '#6E6258', body: `<path d="M50 88 Q60 100 70 88 L66 96 L60 93 L54 96Z" fill="#E5534B" ${st(2.6)}/><circle cx="60" cy="105" r="2" fill="${L}"/><circle cx="60" cy="113" r="2" fill="${L}"/>`, hat: `<path d="M32 30 Q14 22 26 8 Q36 -3 48 4 Q60 -8 74 4 Q88 -2 95 10 Q104 24 88 30 L88 38 Q60 44 32 38Z" fill="#fff" ${S}/><path d="M48 16 v10 M60 14 v12 M72 16 v10" fill="none" stroke="#D9CFC4" stroke-width="3" stroke-linecap="round"/>` },
  소방관: { hair: '#5A3A26', style: 'cap', top: '#F28C28', leg: '#C2691C', body: `<path d="M41 102 H79 M41 112 H79" stroke="#FFE45C" stroke-width="5"/><path d="M60 88 V120" ${st(2.6)}/>`, hat: `<path d="M18 38 Q24 32 30 32 Q30 4 60 4 Q90 4 90 32 Q96 32 102 38 Q60 50 18 38Z" fill="#E23D2E" ${S}/><path d="M60 5 V14" ${st(4)}/><path d="M48 16 H72 V26 Q60 36 48 26Z" fill="#FFD23F" ${st(3)}/>` },
  의사: { hair: '#3A2C28', style: 'swoop', top: '#FFFFFF', leg: '#5F8F6B', body: `<path d="M52 88 L60 104 L68 88" fill="#9CCB8E" ${st(2.6)}/><path d="M49 90 Q46 108 58 109" fill="none" stroke="#6E6258" stroke-width="3"/><circle cx="60" cy="109" r="4" fill="#C9C2BA" ${st(2)}/>`, face: `<g fill="#ffffff55" ${st(2.8)}><circle cx="44" cy="60" r="11"/><circle cx="76" cy="60" r="11"/><path d="M55 59 H65"/></g>` },
  경찰관: { hair: '#2F2622', style: 'cap', top: '#8C9A6B', leg: '#4E5340', body: star5(70, 101, 6, '#FFD23F', 2) + `<path d="M57 89 L60 114 L63 89Z" fill="#4E5340" ${st(2)}/>`, hat: `<path d="M28 30 Q16 12 60 8 Q104 12 92 30 Q60 24 28 30Z" fill="#59613F" ${S}/><path d="M28 29 Q60 22 92 29 L93 38 Q60 30 27 38Z" fill="#3A3F2C" ${S}/><path d="M34 37 Q60 28 86 37 Q60 46 34 37Z" fill="#2F2622" ${st(2.6)}/>` + star5(60, 18, 7, '#FFD23F', 2.2) },
  우주비행사: { hair: '#6B4430', top: '#FFF7EC', leg: '#FFF7EC', shoe: '#F0653A', behind: `<rect x="30" y="82" width="60" height="36" rx="12" fill="#D8CDBE" ${S}/>`, body: `<rect x="50" y="98" width="20" height="12" rx="4" fill="#F0653A" ${st(2.4)}/><circle cx="56" cy="104" r="2" fill="#FFE45C"/><circle cx="64" cy="104" r="2" fill="#fff"/>`, hat: `<path fill-rule="evenodd" d="M60 6 Q108 6 108 54 Q108 96 60 96 Q12 96 12 54 Q12 6 60 6Z M60 24 Q30 24 28 54 Q28 84 60 84 Q92 84 92 54 Q90 24 60 24Z" fill="#FFF7EC" ${S}/><path d="M78 30 Q88 36 88 48" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M60 6 V-2" ${st(4)}/><circle cx="60" cy="-3" r="4.5" fill="#F0653A" ${st(2.4)}/>` },
  '축구 선수': { hair: '#2F2622', style: 'swoop', top: '#F6C32E', leg: '#FFE0C4', body: `<path d="M41 112 Q60 119 79 112 L80 118 Q60 124 40 118Z" fill="#3F7F4C" ${st(2.6)}/><text x="60" y="110" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="17" fill="${L}">7</text>`, hat: `<path d="M27 40 Q60 26 93 40 L93 47 Q60 33 27 47Z" fill="#E5534B" ${st(3)}/>` },
  할머니: { hair: '#D9D2CB', style: 'bob', back: 'bun', top: '#7FB069', leg: '#C98B6B', dress: 1, body: `<path d="M44 92 Q60 108 76 92" fill="none" stroke="#FFE9C9" stroke-width="6"/>`, face: `<g fill="none" ${st(2.6)}><circle cx="44" cy="61" r="10"/><circle cx="76" cy="61" r="10"/><path d="M54 60 H66"/></g>` },
  마법사: { hair: '#A8482E', style: 'cap', back: 'long', top: '#2F8F6B', leg: '#7A5A3A', dress: 1, body: star5(60, 107, 7, '#FFD23F', 2), hat: `<path d="M10 40 Q34 28 40 28 Q50 0 74 -14 Q70 8 82 28 Q94 30 110 40 Q60 54 10 40Z" fill="#2F8F6B" ${S}/><path d="M39 28 Q60 36 82 28 L84 35 Q60 43 36 35Z" fill="#FFD23F" ${st(2.6)}/>` + star5(62, 12, 6, '#FFE45C', 2) },
  공주: { hair: '#E8B54A', style: 'bob', back: 'long', top: '#F27B9B', leg: '#FFE0C4', dress: 1, body: `<path d="M38 116 Q46 110 52 118 Q60 110 68 118 Q74 110 82 116" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, hat: `<path d="M38 24 L35 3 L49 13 L60 -2 L71 13 L85 3 L82 24 Q60 17 38 24Z" fill="#FFD23F" ${S}/><circle cx="60" cy="13" r="3.6" fill="#E5534B" ${st(1.8)}/>` },
  닌자: { hair: '#4B4038', style: 'none', top: '#4B4038', leg: '#4B4038', shoe: '#2F2622', body: `<path d="M41 108 Q60 114 79 108" fill="none" stroke="#E5534B" stroke-width="6"/>`, behind: `<path d="M92 44 Q116 40 114 60 Q104 54 94 54Z" fill="#E5534B" ${st(3)}/>`, face: `<path fill-rule="evenodd" d="M60 16 Q100 16 97 56 Q96 93 60 93 Q24 93 23 56 Q20 16 60 16Z M32 50 Q60 42 88 50 Q92 60 86 69 Q60 76 34 69 Q28 60 32 50Z" fill="#4B4038" ${S}/><path d="M24 42 Q60 28 96 42 L97 50 Q60 36 23 50Z" fill="#E5534B" ${st(3)}/>` },
};
export const heroSvg = (n, step = 0, mood = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -18 124 158" width="248" height="316">${person(HEROES[n] || HEROES.남학생, step, mood)}</svg>`;

// ─────────── 물건·방해꾼 ───────────
const eye2 = (x, y, r = 5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#3A2A22"/><circle cx="${x + r * .35}" cy="${y - r * .45}" r="${r * .4}" fill="#fff"/>`;
const mad = (y = 50, x = 50, g = 14) => eye2(x - g, y) + eye2(x + g, y) + `<path d="M${x - g - 8} ${y - 13} l13 5 M${x + g + 8} ${y - 13} l-13 5" fill="none" ${st(3.4)}/>`;
const T = {
  // 방해꾼
  불꽃: `<path d="M50 4 Q56 22 70 32 Q92 50 86 72 Q78 96 50 96 Q22 96 14 72 Q10 54 26 40 Q30 50 36 50 Q34 24 50 4Z" fill="#F0532D" ${S}/><path d="M51 38 Q74 56 70 74 Q66 90 50 90 Q32 90 30 74 Q30 64 38 58 Q42 64 46 62 Q44 48 51 38Z" fill="#FFC83D"/>` + mad(70, 50, 11) + `<path d="M44 82 q6 5 12 0" fill="none" ${st(3)}/>`,
  운석: `<path d="M46 8 Q74 6 88 28 Q98 52 84 76 Q66 96 40 90 Q12 82 8 52 Q10 18 46 8Z" fill="#A9795A" ${S}/><circle cx="70" cy="28" r="8" fill="#845A40"/><circle cx="24" cy="38" r="6" fill="#845A40"/><circle cx="74" cy="72" r="6" fill="#845A40"/><circle cx="32" cy="76" r="5" fill="#845A40"/>` + mad(52) + `<path d="M42 68 q8 -6 16 0" fill="none" ${st(3.2)}/>`,
  로봇: `<path d="M50 14 V4" ${st(5)}/><circle cx="50" cy="6" r="6" fill="#E5534B" ${st(3)}/><rect x="4" y="38" width="12" height="24" rx="5" fill="#B9B0A4" ${S}/><rect x="84" y="38" width="12" height="24" rx="5" fill="#B9B0A4" ${S}/><rect x="14" y="14" width="72" height="62" rx="16" fill="#D8D0C4" ${S}/><rect x="23" y="26" width="54" height="30" rx="12" fill="#4B4038"/><circle cx="38" cy="41" r="7" fill="#FF6B4A"/><circle cx="62" cy="41" r="7" fill="#FF6B4A"/><circle cx="40" cy="39" r="2.4" fill="#fff"/><circle cx="64" cy="39" r="2.4" fill="#fff"/><path d="M34 65 H66 M42 61 v8 M50 61 v8 M58 61 v8" ${st(2.8)}/><rect x="26" y="77" width="16" height="17" rx="5" fill="#B9B0A4" ${S}/><rect x="58" y="77" width="16" height="17" rx="5" fill="#B9B0A4" ${S}/>`,
  몬스터: `<path d="M24 26 L16 6 L38 18Z M76 26 L84 6 L62 18Z" fill="#FFE9C9" ${S}/><path d="M10 92 Q4 14 50 14 Q96 14 90 92 Q80 84 72 93 Q62 84 50 93 Q38 84 28 93 Q20 84 10 92Z" fill="#7CB956" ${S}/><circle cx="24" cy="66" r="4" fill="#5E9A3C"/><circle cx="78" cy="70" r="5" fill="#5E9A3C"/><circle cx="50" cy="42" r="15" fill="#fff" ${st(3)}/><circle cx="50" cy="43" r="7" fill="#3A2A22"/><circle cx="53" cy="40" r="2.6" fill="#fff"/><path d="M30 66 Q50 82 70 66 Q50 72 30 66Z" fill="#8C2F2A" ${st(3)}/><path d="M40 69 l3 7 l4 -6 M54 70 l4 6 l3 -7" fill="#fff" ${st(1.8)}/>`,
  유령: `<path d="M14 90 V46 Q14 8 50 8 Q86 8 86 46 V90 L74 80 L62 92 L50 81 L38 92 L26 80Z" fill="#FFFDF6" ${S}/><ellipse cx="22" cy="58" rx="7" ry="4.6" fill="#FFB9A8"/><ellipse cx="78" cy="58" rx="7" ry="4.6" fill="#FFB9A8"/>${eye2(37, 44, 6)}${eye2(63, 44, 6)}<ellipse cx="50" cy="62" rx="7" ry="9" fill="#8C2F2A" ${st(3)}/>`,
  벌: `<ellipse cx="38" cy="24" rx="15" ry="20" fill="#FFFDF6" ${S} transform="rotate(-24 38 24)"/><ellipse cx="64" cy="22" rx="15" ry="20" fill="#FFFDF6" ${S} transform="rotate(18 64 22)"/><path d="M90 60 L99 62 L90 68Z" fill="${L}" ${S}/><ellipse cx="50" cy="62" rx="42" ry="31" fill="#FFC72E" ${S}/><path d="M56 32 Q64 62 56 92 L68 88 Q77 62 68 35Z M80 42 Q87 62 80 82 L88 74 Q94 62 88 50Z" fill="#4B3426"/>` + mad(58, 30, 9) + `<path d="M24 76 q6 -5 12 0" fill="none" ${st(3)}/>`,
  눈덩이: `<circle cx="50" cy="50" r="42" fill="#FFFFFF" ${S}/><path d="M18 62 Q30 88 62 84" fill="none" stroke="#E6DACB" stroke-width="7" stroke-linecap="round"/>` + mad(46) + `<path d="M40 66 q10 -8 20 0" fill="none" ${st(3.2)}/>`,
  자동차: `<path d="M20 48 L30 24 Q32 18 40 18 H62 Q69 18 73 24 L84 46Z" fill="#FFF3DC" ${S}/><path d="M52 19 V46" ${st(3)}/><path d="M6 72 V56 Q6 45 18 45 H84 Q95 46 95 58 V72 Q95 77 90 77 H11 Q6 77 6 72Z" fill="#E5432F" ${S}/><circle cx="86" cy="59" r="5" fill="#FFE45C" ${st(2.4)}/><path d="M38 58 h22" ${st(3)}/><circle cx="28" cy="78" r="13" fill="#4B4038" ${S}/><circle cx="28" cy="78" r="5" fill="#D8D0C4"/><circle cx="73" cy="78" r="13" fill="#4B4038" ${S}/><circle cx="73" cy="78" r="5" fill="#D8D0C4"/>`,
  폭탄: `<path d="M66 22 Q72 6 86 12" fill="none" ${st(5)}/><path d="M86 2 L89 9 L97 8 L91 14 L95 21 L87 18 L81 23 L82 15 L76 10 L84 9Z" fill="#FFC83D" ${st(2)}/><rect x="52" y="16" width="22" height="16" rx="4" fill="#7A6A5C" ${S} transform="rotate(24 63 24)"/><circle cx="46" cy="58" r="37" fill="#4B4038" ${S}/><path d="M20 48 Q26 32 40 30" fill="none" stroke="#8C7F72" stroke-width="6" stroke-linecap="round"/><g>${[32, 60].map((x) => `<ellipse cx="${x}" cy="58" rx="7" ry="8.5" fill="#fff"/><circle cx="${x + 1}" cy="60" r="4" fill="#3A2A22"/>`).join('')}<path d="M22 46 l14 5 M70 46 l-14 5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M36 77 q10 -8 20 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></g>`,
  도깨비: `<path d="M36 20 L42 2 L50 18Z M54 18 L62 4 L68 22Z" fill="#FFD23F" ${S}/><path d="M10 52 Q2 14 50 14 Q98 14 90 52 Q92 92 50 92 Q8 92 10 52Z" fill="#EE6A4C" ${S}/><path d="M14 40 Q14 14 50 14 Q86 14 86 40 Q74 26 64 34 Q50 22 38 34 Q26 26 14 40Z" fill="#5B3426" ${st(3)}/>` + mad(56, 50, 16) + `<path d="M34 74 Q50 82 66 74" fill="none" ${st(3.4)}/><path d="M38 75 l3 -9 l5 11Z M62 75 l-3 -9 l-5 11Z" fill="#fff" ${st(2.2)}/>`,
  // 모을 것
  동전: `<circle cx="50" cy="50" r="42" fill="#FFC72E" ${S}/><circle cx="50" cy="50" r="31" fill="#FFDD6B" stroke="#E09B1A" stroke-width="3.4"/>${star5(50, 51, 19, '#F2A51F', 0.1)}<path d="M22 38 Q28 24 42 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  별: star5(50, 53, 47, '#FFD23F', 4) + `${eye2(41, 50, 4)}${eye2(59, 50, 4)}<path d="M44 60 q6 6 12 0" fill="none" ${st(3)}/>`,
  보석: `<path d="M24 16 H76 L95 40 L50 92 L5 40Z" fill="#FF7F9B" ${S}/><path d="M24 16 L34 40 L50 16 L66 40 L76 16 M5 40 H95 M34 40 L50 92 L66 40" fill="none" ${st(2.8)}/><path d="M36 38 L50 19 L64 38Z" fill="#FFC1CF"/>`,
  사과: `<path d="M50 28 Q50 14 58 6" fill="none" ${st(5)}/><path d="M56 16 Q70 2 84 10 Q76 26 56 20Z" fill="#7CB956" ${st(3)}/><path d="M50 28 Q70 16 84 32 Q98 54 80 80 Q66 98 50 88 Q34 98 20 80 Q2 54 16 32 Q30 16 50 28Z" fill="#E5432F" ${S}/><path d="M22 44 Q24 34 34 33" fill="none" stroke="#FFB3A4" stroke-width="6" stroke-linecap="round"/>`,
  과자: `<circle cx="50" cy="50" r="42" fill="#E0A458" ${S}/><circle cx="50" cy="50" r="33" fill="#EDBB76"/>${[[34, 34], [60, 28], [70, 54], [48, 54], [30, 62], [56, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#6B3F26"/>`).join('')}`,
  선물: `<rect x="14" y="44" width="72" height="48" rx="6" fill="#4F9E5B" ${S}/><rect x="8" y="28" width="84" height="20" rx="6" fill="#67B872" ${S}/><path d="M50 28 V92" stroke="${L}" stroke-width="17"/><path d="M50 30 V90" stroke="#FF6B4A" stroke-width="11"/><path d="M50 28 Q22 26 24 12 Q34 0 50 26 Q66 0 76 12 Q78 26 50 28Z" fill="#FF6B4A" ${S}/>`,
  열쇠: `<g transform="rotate(-38 50 50)"><path d="M46 44 H94 V56 H88 V67 H78 V56 H70 V64 H61 V56 H46Z" fill="#FFC72E" ${S}/><path fill-rule="evenodd" d="M28 24 A26 26 0 1 1 27.9 24Z M28 40 A10 10 0 1 0 28.1 40Z" fill="#FFC72E" ${S}/></g>`,
  하트: `<path d="M50 90 Q4 58 8 34 Q14 10 34 12 Q46 14 50 28 Q54 14 66 12 Q86 10 92 34 Q96 58 50 90Z" fill="#F2566B" ${S}/><path d="M20 36 Q22 24 32 23" fill="none" stroke="#FFC1CF" stroke-width="6" stroke-linecap="round"/>`,
  // 쓰임이 정해진 것
  깃발: `<path d="M24 96 V8" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M24 94 V10" stroke="#FFE9C9" stroke-width="4.4" stroke-linecap="round"/><path d="M28 12 Q50 2 66 14 Q80 22 94 14 V52 Q80 60 66 52 Q50 42 28 52Z" fill="#E5432F" ${S}/>${star5(60, 33, 12, '#FFE45C', 2)}`,
  집: `<rect x="16" y="44" width="68" height="50" rx="5" fill="#FFF3DC" ${S}/><path d="M4 50 L50 8 L96 50 Q92 56 86 52 L50 22 L14 52 Q8 56 4 50Z" fill="#F0653A" ${S}/><path d="M40 94 V70 Q40 60 50 60 Q60 60 60 70 V94Z" fill="#A9693F" ${S}/><circle cx="55" cy="78" r="2.4" fill="#FFE45C"/>`,
  나무: `<rect x="41" y="66" width="18" height="30" rx="5" fill="#A9693F" ${S}/><path d="M50 4 Q74 6 76 26 Q96 34 88 54 Q82 72 60 70 Q50 78 38 70 Q14 72 11 52 Q6 34 25 26 Q28 6 50 4Z" fill="#6DB05A" ${S}/><circle cx="36" cy="36" r="5" fill="#8CCB72"/><circle cx="62" cy="28" r="5" fill="#8CCB72"/><circle cx="66" cy="52" r="5" fill="#8CCB72"/>`,
  바위: `<path d="M8 84 Q4 56 24 40 Q40 16 62 28 Q90 36 94 70 Q96 90 84 92 H18 Q8 92 8 84Z" fill="#C4B5A4" ${S}/><path d="M34 46 Q42 34 56 38" fill="none" stroke="#E6DACB" stroke-width="7" stroke-linecap="round"/><path d="M62 68 l10 8 M30 74 l8 -4" fill="none" ${st(3)}/>`,
  책상: `<path d="M18 46 V92 M82 46 V92" ${st(9)}/><path d="M18 48 V90 M82 48 V90" stroke="#B98A5E" stroke-width="4"/><rect x="6" y="30" width="88" height="20" rx="6" fill="#E3B27A" ${S}/><rect x="26" y="16" width="34" height="14" rx="3" fill="#E5534B" ${st(3)}/><path d="M32 23 h20" stroke="#fff" stroke-width="3"/>`,
  눈송이공: `<circle cx="50" cy="50" r="38" fill="#fff" ${st(5)}/>`,
  내공: `<circle cx="50" cy="50" r="36" fill="#FFE45C" ${st(6)}/><circle cx="40" cy="40" r="9" fill="#fff"/>`,
  차: `<rect x="16" y="6" width="20" height="16" rx="6" fill="#4B4038" ${S}/><rect x="64" y="6" width="20" height="16" rx="6" fill="#4B4038" ${S}/><rect x="16" y="78" width="20" height="16" rx="6" fill="#4B4038" ${S}/><rect x="64" y="78" width="20" height="16" rx="6" fill="#4B4038" ${S}/><path d="M6 34 Q6 18 22 18 H70 Q96 24 96 50 Q96 76 70 82 H22 Q6 82 6 66Z" fill="#F6C32E" ${S}/><path d="M74 30 Q86 38 86 50 Q86 62 74 70" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="24" y="30" width="38" height="40" rx="14" fill="#C2691C" ${st(3)}/>`,
};
export const FOES = ['불꽃', '운석', '로봇', '몬스터', '유령', '벌', '눈덩이', '자동차', '폭탄', '도깨비'];
export const GOODS = ['동전', '별', '보석', '사과', '과자', '선물', '열쇠', '하트'];
export const thingSvg = (n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="216" height="216">${T[n] || T.별}</svg>`;

// ─────────── 아이가 그린 주인공: 선을 글자로 줄여 담아요 ───────────
// [[색 번호, 굵기 번호, '점들(두 글자씩: x, y 0~89)'], …]
export const INKS = ['#3A2A22', '#ffffff', '#FFE0C4', '#C98E64', '#E5432F', '#F28C28', '#FFD23F', '#6DB05A', '#F7A9B8', '#8A5A3B', '#B9B0A4', '#5BA8A0'];
export const PENS = [2.5, 6, 13];
const C0 = 35;   // '#' 부터(따옴표·역슬래시·< > 는 피해요)
const AB = Array.from({ length: 92 }, (_, i) => String.fromCharCode(C0 + i)).filter((c) => !'"\\<>'.includes(c)).slice(0, 88).join('');
export const MAX_PTS = 700;
export const packPts = (pts) => pts.map(([x, y]) => AB[Math.max(0, Math.min(87, Math.round(x)))] + AB[Math.max(0, Math.min(87, Math.round(y)))]).join('');
export function unpackPts(s) { const o = []; for (let i = 0; i + 1 < s.length; i += 2) { const x = AB.indexOf(s[i]), y = AB.indexOf(s[i + 1]); if (x >= 0 && y >= 0) o.push([x, y]); } return o; }
export function cleanDrawing(d) {
  if (!Array.isArray(d)) return null;
  let n = 0; const out = [];
  for (const s of d.slice(0, 200)) {
    if (!Array.isArray(s) || !INKS[s[0]] || !PENS[s[1]] || typeof s[2] !== 'string') continue;
    const p = unpackPts(s[2]).slice(0, MAX_PTS - n); if (!p.length) continue;
    n += p.length; out.push([s[0], s[1], packPts(p)]); if (n >= MAX_PTS) break;
  }
  return out.length ? out : null;
}
export function drawingSvg(d) {
  const lines = (d || []).map(([c, w, s]) => { const p = unpackPts(s); return `<path d="M${p.map((q) => q.join(' ')).join('L')}${p.length === 1 ? `L${p[0].join(' ')}` : ''}" fill="none" stroke="${INKS[c]}" stroke-width="${PENS[w]}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 96 96" width="288" height="288">${lines}</svg>`;
}

// ─────────── SVG → 그림(캔버스에 빨리 그리려고 한 번만 바꿔 둬요) ───────────
const cache = new Map();
export function load(svg) {
  if (cache.has(svg)) return cache.get(svg);
  const p = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(i); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  cache.set(svg, p); return p;
}
export const thingNames = Object.keys(T);
