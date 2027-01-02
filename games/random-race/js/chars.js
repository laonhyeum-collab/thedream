// 데굴데굴 레이스 — 캡슐 캐릭터 24종 · 스킬 스티커 12장 (모두 직접 그린 SVG, 100×100)
const L = '#4A2418', S = (w = 4) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const pair = (f) => f(1) + `<g transform="translate(100 0) scale(-1 1)">${f(0)}</g>`;
const EAR = {
  long: (c) => pair(() => `<ellipse cx="37" cy="22" rx="7" ry="17" fill="${c}" ${S()}/>`),
  round: (c) => pair(() => `<circle cx="29" cy="35" r="10" fill="${c}" ${S()}/>`),
  big: (c) => pair(() => `<circle cx="24" cy="42" r="14" fill="${c}" ${S()}/><circle cx="24" cy="42" r="7" fill="#FFD9D0"/>`),
  tri: (c) => pair(() => `<path d="M24 50L25 22L45 35Z" fill="${c}" ${S()}/>`),
  top: (c) => `<path d="M50 33Q38 24 44 15Q50 18 51 26Q56 16 62 22Q61 30 50 33Z" fill="${c}" ${S()}/>`,
  eye: (c) => pair(() => `<circle cx="35" cy="33" r="11" fill="${c}" ${S()}/>`),
  spike: (c) => `<path d="M27 42L30 25L41 31L50 16L59 31L70 25L73 42Z" fill="${c}" ${S()}/>`,
  mane: () => Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2; return `<circle cx="${50 + Math.cos(a) * 29}" cy="${56 + Math.sin(a) * 26}" r="10" fill="#C8642A" ${S()}/>`; }).join(''),
  wool: () => Array.from({ length: 9 }, (_, i) => { const a = Math.PI + i / 8 * Math.PI; return `<circle cx="${50 + Math.cos(a) * 27}" cy="${50 + Math.sin(a) * 21}" r="10" fill="#fff" ${S()}/>`; }).join(''),
  horn: (c) => pair(() => `<path d="M34 36Q22 30 24 18Q36 20 42 32Z" fill="#FFF0C8" ${S()}/><ellipse cx="22" cy="46" rx="9" ry="6" fill="${c}" ${S()}/>`),
  uni: (c) => pair(() => `<path d="M26 48L27 27L43 36Z" fill="${c}" ${S()}/>`) + `<path d="M43 34L50 8L57 34Z" fill="#FFD23D" ${S()}/><path d="M46 25L54 21M45 31L56 27" ${S(2.5)}/>`,
  drop: (c) => pair(() => `<path d="M30 36Q14 36 16 58Q20 70 28 60Z" fill="${c}" ${S()}/>`),
  ant: () => `<path d="M50 34V18" ${S(5)}/><circle cx="50" cy="16" r="7" fill="#FF5A5A" ${S()}/>`,
  spout: () => `<path d="M50 34V22M50 24Q38 24 36 14M50 24Q62 24 64 14" fill="none" stroke="#5AC8FF" stroke-width="6" stroke-linecap="round"/>`,
  tuft: (c) => pair(() => `<path d="M27 44L24 24L44 33Z" fill="${c}" ${S()}/>`),
  no: () => '',
};
// 이름, 얼굴색, 귀, (귀색)
export const CHARS = [['토끼', '#FFFFFF', 'long'], ['곰', '#B97943', 'round'], ['고양이', '#FFB65C', 'tri'], ['병아리', '#FFDD55', 'top'], ['개구리', '#8CC95A', 'eye'], ['여우', '#F0803C', 'tri'], ['판다', '#FFFFFF', 'round', L], ['돼지', '#FFB3BC', 'tri'], ['호랑이', '#FFA93A', 'round'], ['아기 공룡', '#6DBB7B', 'spike'], ['찹쌀떡', '#FFF6E6', 'no'], ['햄스터', '#E9B77C', 'round'],
  ['코알라', '#B4BCC8', 'big'], ['원숭이', '#A8693C', 'big'], ['양', '#FFE6D2', 'wool'], ['펭귄', '#3A4A6A', 'no'], ['사자', '#FFC45A', 'mane'], ['송아지', '#FFFFFF', 'horn', '#D9B8A0'], ['강아지', '#F4D9B0', 'drop', '#A8693C'], ['부엉이', '#A98BE0', 'tuft'], ['문어', '#FF7A6A', 'no'], ['고래', '#6FB4F2', 'spout'], ['유니콘', '#FFE9F6', 'uni'], ['로봇', '#C9D6E4', 'ant']];
const dot = (x, y = 54, r = 4.6, f = L, h = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><circle cx="${x + 1.6}" cy="${y - 2}" r="${r * 0.37}" fill="${h}"/>`;
const smile = `<path d="M44 62Q47 67 50 62Q53 67 56 62" fill="none" ${S(3)}/>`;
const blush = `<ellipse cx="31" cy="63" rx="5" ry="3" fill="#FF7F7F" opacity=".65"/><ellipse cx="69" cy="63" rx="5" ry="3" fill="#FF7F7F" opacity=".65"/>`;
const FACE = {
  판다: `<ellipse cx="38" cy="53" rx="8" ry="9" fill="${L}"/><ellipse cx="62" cy="53" rx="8" ry="9" fill="${L}"/>${dot(39, 54, 4, '#fff', L)}${dot(61, 54, 4, '#fff', L)}${blush}${smile}`,
  여우: `<path d="M25 58Q38 54 50 65Q62 54 75 58Q70 77 50 78Q30 77 25 58Z" fill="#FFF6E6"/>${dot(39)}${dot(61)}${blush}${smile}`,
  호랑이: `<path d="M50 34V42M42 36L44 42M58 36L56 42" fill="none" ${S()}/>${dot(39)}${dot(61)}${blush}${smile}`,
  햄스터: `<ellipse cx="35" cy="66" rx="10" ry="8" fill="#FFF3DD"/><ellipse cx="65" cy="66" rx="10" ry="8" fill="#FFF3DD"/>${dot(39)}${dot(61)}${blush}${smile}`,
  개구리: `${dot(35, 33, 5)}${dot(65, 33, 5)}${blush}<path d="M38 60Q50 71 62 60" fill="none" ${S(3)}/>`,
  병아리: `${dot(39)}${dot(61)}${blush}<path d="M44 59L50 67L56 59Z" fill="#F0803C" ${S(3)}/>`,
  돼지: `${dot(37)}${dot(63)}${blush}<ellipse cx="50" cy="62" rx="9" ry="6" fill="#F58C9A" ${S(3)}/><circle cx="47" cy="62" r="1.6" fill="${L}"/><circle cx="53" cy="62" r="1.6" fill="${L}"/>`,
  코알라: `${dot(36)}${dot(64)}${blush}<ellipse cx="50" cy="58" rx="6" ry="8" fill="${L}"/><path d="M45 70Q50 74 55 70" fill="none" ${S(3)}/>`,
  원숭이: `<ellipse cx="50" cy="63" rx="20" ry="13" fill="#FFE0BC"/><ellipse cx="40" cy="51" rx="10" ry="10" fill="#FFE0BC"/><ellipse cx="60" cy="51" rx="10" ry="10" fill="#FFE0BC"/>${dot(40, 53)}${dot(60, 53)}<path d="M42 65Q50 73 58 65" fill="none" ${S(3)}/>`,
  양: `<path d="M34 40Q42 48 50 40Q58 48 66 40" fill="#fff" ${S(3)}/>${dot(39)}${dot(61)}${blush}${smile}`,
  펭귄: `<path d="M50 48Q42 36 32 44Q24 58 34 70Q50 82 66 70Q76 58 68 44Q58 36 50 48Z" fill="#fff"/>${dot(39)}${dot(61)}${blush}<path d="M43 60L50 67L57 60Q50 56 43 60Z" fill="#FFA93A" ${S(3)}/>`,
  송아지: `<path d="M57 34Q76 36 76 56Q62 60 58 48Z" fill="#7A5240"/><ellipse cx="50" cy="66" rx="15" ry="9" fill="#FFC4BC" ${S(3)}/><circle cx="45" cy="65" r="2" fill="${L}"/><circle cx="55" cy="65" r="2" fill="${L}"/>${dot(38, 52)}${dot(63, 52, 4.6, '#241008')}`,
  강아지: `${dot(38)}${dot(62)}${blush}<ellipse cx="50" cy="60" rx="5" ry="3.6" fill="${L}"/><path d="M43 65Q47 70 50 65Q53 70 57 65" fill="none" ${S(3)}/><path d="M47 69Q50 78 53 69Z" fill="#FF7F8E"/>`,
  부엉이: `<circle cx="38" cy="52" r="12" fill="#fff" ${S(3)}/><circle cx="62" cy="52" r="12" fill="#fff" ${S(3)}/>${dot(39, 53, 6)}${dot(61, 53, 6)}<path d="M45 61L50 70L55 61Z" fill="#FFC928" ${S(3)}/>`,
  문어: `${dot(38, 52, 5.4)}${dot(62, 52, 5.4)}${blush}<circle cx="50" cy="65" r="5" fill="#B83A34" ${S(3)}/><circle cx="35" cy="40" r="3" fill="#FFB0A0"/><circle cx="44" cy="37" r="2" fill="#FFB0A0"/>`,
  고래: `<path d="M22 62Q50 74 78 62Q74 82 50 82Q26 82 22 62Z" fill="#EAF6FF"/>${dot(34, 55)}${dot(66, 55)}<path d="M40 66Q50 73 60 66" fill="none" ${S(3)}/>`,
  유니콘: `<path d="M34 34Q28 42 36 48Q30 38 46 36Z" fill="#C58BFF"/>${dot(39)}${dot(61)}${blush}${smile}`,
  로봇: `<rect x="29" y="44" width="42" height="18" rx="9" fill="#1E2A44" ${S(3)}/><circle cx="41" cy="53" r="4.4" fill="#5AF0FF"/><circle cx="59" cy="53" r="4.4" fill="#5AF0FF"/><path d="M42 69H58" ${S(3.5)}/>`,
};
export const CAP_COLORS = ['#FF5A7A', '#FFC928', '#2FD37A', '#FF7A3D', '#3DB8FF', '#C77BFF', '#FF6BD0', '#8CE04A', '#FFA62E', '#4AF0D8', '#FF8E8E', '#6F8CFF', '#FFE45C', '#5AE08C', '#FF4A4A', '#E08CFF', '#FF9A5C', '#7AD8FF'];
// 번호가 같으면 언제나 같은 캐릭터: 24종 × 색을 엇갈려 40명이 모두 달라요
export const charOf = (id) => (id - 1) % CHARS.length;
export const capColor = (id) => CAP_COLORS[(id - 1 + Math.floor((id - 1) / CHARS.length) * 5) % CAP_COLORS.length];
let uid = 0;
export function capsuleSvg(id) {
  const [n, f, e, ec] = CHARS[charOf(id)], c = capColor(id), u = 'cap' + uid++;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><defs><clipPath id="${u}"><circle cx="50" cy="50" r="46"/></clipPath></defs><g clip-path="url(#${u})"><rect width="100" height="100" fill="#FFFBEF"/><g transform="translate(5 9) scale(.9)">${EAR[e](ec || f)}<ellipse cx="50" cy="57" rx="29" ry="25" fill="${f}" ${S()}/>${FACE[n] || dot(39) + dot(61) + blush + smile}</g><path d="M0 76Q50 86 100 76V100H0Z" fill="${c}"/><path d="M0 76Q50 86 100 76" fill="none" ${S(3.5)}/></g><circle cx="50" cy="50" r="46" fill="none" ${S(5)}/><path d="M13 42Q17 22 34 13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;
}
// 입체 캐릭터 얼굴에 입힐 그림(얼굴 자리만)
export function faceUrl(id) {
  const [n] = CHARS[charOf(id)];
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="21 32 58 50" width="860" height="740">${FACE[n] || dot(39) + dot(61) + blush + smile}</svg>`);
}
export const faces = { url: null };   // 배포용은 여기에 다른 얼굴 그림을 넣어요
export const capsuleUrl = (id) => faces.url?.(id) || 'data:image/svg+xml,' + encodeURIComponent(capsuleSvg(id));
const eyes=(x,y)=>`<circle cx="${x-8}" cy="${y}" r="3" fill="${L}"/><circle cx="${x+8}" cy="${y}" r="3" fill="${L}"/><path d="M${x-4} ${y+5}q4 5 8 0" fill="none" ${S(2.6)}/>`;
// 이름, 하는 일, 그림
export const SKILLS = [
['로켓','2초 동안 아래로 쌩 내려가요',`<path d="M38 72L50 96L62 72Z" fill="#FFC928" ${S()}/><path d="M32 52L16 74L34 74ZM68 52L84 74L66 74Z" fill="#E2412C" ${S()}/><path d="M50 4Q74 26 68 76H32Q26 26 50 4Z" fill="#fff" ${S()}/>${eyes(50,44)}`],
['유령','2초 동안 장애물을 스르륵 지나가요',`<path d="M18 88V44Q20 8 50 8Q80 8 82 44V88L70 78L60 90L50 78L40 90L30 78Z" fill="#fff" ${S()}/>${eyes(50,42)}`],
['왕캡슐','3초 동안 커져서 모두 밀어내요',`<circle cx="50" cy="50" r="42" fill="#FFF6E2" ${S()}/><path d="M8 52H92Q88 92 50 92Q12 92 8 52Z" fill="#E2412C" ${S()}/>${eyes(50,34)}`],
['끈끈 젤리','지나간 자리를 밟으면 느려져요',`<path d="M8 86Q10 62 20 54Q22 16 50 14Q80 16 80 54Q92 64 92 86Q50 96 8 86Z" fill="#8CC95A" ${S()}/>${eyes(50,48)}`],
['자석','가까운 친구를 끌어당겨요',`<path d="M16 12H38V52Q40 66 50 66Q60 66 62 52V12H84V54Q80 92 50 92Q20 92 16 54Z" fill="#E2412C" ${S()}/><path d="M16 12H38V30H16ZM62 12H84V30H62Z" fill="#fff" ${S()}/>`],
['자리 바꾸기','바로 앞 친구와 자리를 바꿔요',`<path d="M10 34H62V16L92 42L62 66V50H10Z" fill="#FFF" ${S()}/><path d="M90 66H46V52L14 74L46 96V82H90Z" fill="#2B8F52" ${S()}/>`],
['꽝 풍선','둘레 친구들을 튕겨 내요',`<path d="M50 4L60 26L84 14L76 40L98 52L74 60L82 86L56 74L44 97L36 72L10 80L24 56L2 42L28 36L22 12L42 26Z" fill="#F0803C" ${S()}/>${eyes(50,48)}`],
['낚싯대','앞 친구를 잡고 따라가요',`<path d="M14 92Q30 30 82 10V62" fill="none" ${S(5)}/><path d="M82 60Q84 84 68 80Q60 76 64 66" fill="none" stroke="#E2412C" stroke-width="7" stroke-linecap="round"/><circle cx="82" cy="50" r="10" fill="#fff" ${S()}/>`],
['통통볼','3초 동안 두 배로 튕겨요',`<ellipse cx="50" cy="92" rx="26" ry="5" fill="#0002"/><circle cx="50" cy="42" r="34" fill="#F27B9B" ${S()}/>${eyes(50,38)}`],
['느림보 시계','나보다 앞선 친구들이 2초 느려져요',`<circle cx="24" cy="18" r="12" fill="#2B8F52" ${S()}/><circle cx="76" cy="18" r="12" fill="#2B8F52" ${S()}/><circle cx="50" cy="54" r="38" fill="#fff" ${S()}/><path d="M50 32V54L66 62" fill="none" ${S(5)}/>`],
['자 미끄럼틀','내 앞에 빠른 길이 생겨요',`<path d="M4 34L20 12L96 66L80 90Z" fill="#FFF0A8" ${S()}/><path d="M32 21L26 30M46 31L37 44M60 41L54 50M74 51L65 64" ${S()}/>`],
['대역전','꼴등과 1등이 자리를 바꿔요. 한 판에 한 번만',`<path d="M12 80L6 28L30 48L50 12L70 48L94 28L88 80Z" fill="#FFF" ${S()}/><circle cx="50" cy="14" r="7" fill="#E2412C" ${S()}/>${eyes(50,60)}`]];
export const skillUrl = (i) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="200" height="200">${SKILLS[i][2]}</svg>`);
