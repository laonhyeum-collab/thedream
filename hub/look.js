// 🧒 내 캐릭터 — 아이가 직접 꾸미는 사람 캐릭터(사진·이름 없이 고른 번호만 저장해요)
//   코드 8자리: 피부 · 머리 모양 · 머리색 · 눈 · 입 · 옷 · 옷 색 · 소품   예) '01234560'
//   그림은 입체 아이를 찍은 사진(3d/photo.js)이고, 입체를 못 쓰는 기기에서만 아래 lookSvg 그림이 나와요.
//   <kid-look code="01234560" size="64"></kid-look> 로 그려요. 만들기 창은 openMaker().
import { Account } from './account.js';

const SKIN = ['#FCE6D2', '#F9DBC0', '#F4CEAC', '#EABD96', '#D9A57A', '#B98259'];
const HAIRC = ['#231E1F', '#33261F', '#46302A', '#5C3D2C', '#74503A', '#5E332A'];
const HAIRD = ['#0E0B0D', '#1C1310', '#2B1B17', '#3B251A', '#4F3425', '#3A1C17'];   // 머리 그늘색
const TOPC = ['#D9604C', '#EE9A4D', '#F2CB63', '#7C9A5E', '#7DBDAA', '#F2AEBB', '#A2714D', '#F7ECD6', '#3D4858', '#92B7CF'];
const INK = '#4A3426';

export const PARTS = [
  { key: 'skin', name: '피부', n: SKIN.length, color: SKIN },
  { key: 'hair', name: '머리 모양', n: 10 },
  { key: 'hairColor', name: '머리색', n: HAIRC.length, color: HAIRC },
  { key: 'eyes', name: '눈', n: 4 },
  { key: 'mouth', name: '입', n: 4 },
  { key: 'top', name: '윗옷', n: 10 },
  { key: 'topColor', name: '옷 색', n: TOPC.length, color: TOPC },
  { key: 'acc', name: '소품', n: 10 },
];
const pick = (code, i) => Math.min(PARTS[i].n - 1, Number(String(code || '')[i]) || 0);
export const validLook = (c) => /^[0-9]{8}$/.test(String(c || ''));
export const randomLook = () => PARTS.map((p) => Math.floor(Math.random() * p.n)).join('');

function shade(hex, k) {   // 색을 조금 어둡게(k<1)·밝게(k>1)
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

export const lookColors = (code) => ({ skin: SKIN[pick(code, 0)], hair: HAIRC[pick(code, 2)], top: TOPC[pick(code, 6)] });

// ---------- 그림 ----------  (200×236 칸. 얼굴 → 옷 → 머리카락 순서로 겹쳐 그리고, 빛·그늘·머릿결을 따로 칠해요)
// 머리 모양: back 얼굴 뒤 · front 앞머리 · line 머릿결 · shine 윤기
const HAIR = [
  { back: 'M44 92 C34 44 62 14 102 14 C146 14 168 46 156 94 C155 102 152 108 148 112 L52 112 C48 108 45 102 44 92Z',   // 짧은 머리(옆으로 넘긴)
    front: 'M46 102 C34 56 50 17 100 14 C112 6 124 10 128 16 C156 24 166 58 154 102 C152 94 150 87 146 80 C145 72 142 66 138 60 C134 69 127 75 118 77 C121 72 123 67 123 62 C112 72 97 78 80 78 C84 74 87 70 88 66 C76 70 64 76 58 84 C53 90 49 96 46 102Z',
    line: 'M126 20 C118 40 106 56 90 66 M108 17 C98 36 80 54 62 66 M140 32 C138 46 132 56 124 62 M88 19 C72 30 60 46 54 62', shine: 'M64 44 C74 32 88 26 102 26 C92 33 80 40 70 52Z' },
  { back: 'M38 92 C30 38 62 12 100 12 C138 12 170 38 162 92 C166 116 162 138 150 148 C140 152 130 150 124 142 L76 142 C70 150 60 152 50 148 C38 138 34 116 38 92Z',   // 단발
    front: 'M44 128 C34 98 36 54 60 32 C82 12 118 12 140 32 C164 54 166 98 156 128 C150 116 148 100 147 82 C142 85 137 86 131 85 C130 81 129 78 128 75 C124 83 117 87 108 87 C107 83 106 80 105 76 C101 84 94 88 86 87 C85 83 84 80 83 76 C79 83 72 87 65 86 C64 83 63 81 62 78 C59 83 56 85 53 85 C52 102 50 116 44 128Z',
    line: 'M100 18 C98 36 100 56 106 74 M78 24 C72 42 74 60 82 74 M122 24 C128 42 130 58 128 73 M58 40 C52 56 54 68 61 76 M143 42 C150 58 150 72 147 84', shine: 'M58 56 C72 45 128 45 142 56 C140 63 137 65 133 65 C116 58 84 58 67 65 C63 65 60 62 58 56Z' },
  { back: 'M36 94 C28 36 62 10 100 10 C138 10 172 36 164 94 C166 130 176 160 170 206 C160 214 146 212 138 204 L62 204 C54 212 40 214 30 206 C24 160 34 130 36 94Z',   // 긴 머리
    front: 'M42 148 C34 100 32 54 60 30 C80 12 120 12 140 30 C168 54 166 100 158 148 C151 128 149 106 146 88 C132 82 112 66 103 42 C94 66 72 82 54 88 C51 106 49 128 42 148Z',
    line: 'M100 17 C96 40 78 60 52 74 M104 17 C110 40 126 60 148 74 M84 20 C68 34 54 50 46 70 M118 20 C134 34 146 50 154 70 M46 90 C44 110 44 124 45 136 M154 90 C156 110 156 124 155 136', shine: 'M56 58 C66 46 78 40 88 38 C82 48 72 58 60 66Z M144 58 C136 47 126 41 116 38 C121 48 131 58 141 66Z' },
  { back: 'M44 92 C34 40 62 14 100 14 C138 14 166 40 156 92 C154 112 146 124 138 128 L62 128 C54 124 46 112 44 92Z M42 104 C22 100 8 118 12 142 C14 160 24 172 34 180 C34 170 38 162 44 154 C54 140 56 118 48 106Z M158 104 C178 100 192 118 188 142 C186 160 176 172 166 180 C166 170 162 162 156 154 C146 140 144 118 152 106Z', // 양갈래
    front: 'M46 110 C35 58 60 18 100 18 C140 18 165 58 154 110 C150 100 148 92 146 84 C132 82 116 72 106 56 C104 64 99 72 92 78 C91 72 91 66 92 60 C82 74 68 82 54 84 C52 92 50 100 46 110Z', tie: 1,
    line: 'M100 18 C100 32 102 46 106 56 M88 21 C74 36 62 54 52 74 M116 22 C130 36 142 54 149 74 M28 116 C20 132 22 150 32 168 M172 116 C180 132 178 150 168 168 M38 112 C30 130 30 144 36 158 M162 112 C170 130 170 144 164 158', shine: 'M58 56 C66 42 78 34 90 32 C82 42 72 54 62 62Z M142 56 C136 44 126 36 114 32 C120 42 130 54 138 62Z' },
  { curl: 1, back: 'M44 110 C28 112 22 94 32 86 C20 76 26 58 38 58 C34 42 48 30 60 34 C62 18 80 10 92 20 C100 8 122 10 126 22 C140 16 156 28 152 42 C168 44 174 62 164 72 C178 80 176 100 162 104 C164 118 152 124 142 120 L58 122 C50 124 42 120 44 110Z',  // 곱슬
    front: 'M50 94 C38 92 36 78 44 72 C38 60 48 48 58 50 C58 38 72 30 82 38 C88 26 106 26 112 36 C122 28 138 36 138 48 C150 48 158 62 150 72 C160 80 158 94 148 96 C146 88 144 82 138 80 C130 86 120 82 118 74 C112 84 98 84 94 74 C88 84 74 84 72 76 C64 82 58 84 56 84 C53 88 51 90 50 94Z',
    line: 'M56 62 C62 54 72 58 70 66 C68 71 62 70 62 66 M84 50 C90 42 101 46 99 54 C97 60 90 59 90 54 M116 50 C122 43 133 47 131 56 C129 61 122 60 123 55 M36 76 C38 68 46 68 48 74 M66 26 C72 22 80 24 80 32 M122 28 C130 24 138 28 138 36 M160 82 C156 76 150 78 150 84 M100 68 C104 62 112 64 112 70', shine: 'M74 44 C76 38 82 37 85 40 C81 41 78 44 77 48Z M104 40 C107 36 112 37 114 41 C110 41 107 43 106 47Z M48 60 C50 55 55 54 57 56 C54 58 52 61 51 65Z' },
  { bun: 1, back: 'M44 92 C34 42 62 16 100 16 C138 16 166 42 156 92 C155 102 152 108 148 112 L52 112 C48 108 45 102 44 92Z',   // 올림 머리
    front: 'M46 104 C36 58 58 20 100 20 C142 20 164 58 154 104 C151 95 149 87 146 78 C138 62 122 53 106 52 C108 57 108 62 106 67 C101 60 95 55 88 53 C74 56 60 66 54 78 C51 88 49 96 46 104Z',
    line: 'M100 20 C88 28 70 42 56 66 M104 20 C118 28 134 42 145 64 M96 20 C80 26 62 38 50 62 M110 21 C128 28 142 42 151 62', shine: 'M62 54 C70 42 82 34 94 31 C86 40 76 50 66 60Z M136 50 C130 41 122 35 112 32 C118 40 126 48 132 56Z' },
];
const FACE = 'M52 84 C49 52 72 36 100 36 C128 36 151 52 148 84 C148 105 139 122 122 133 C114 138 107 140 100 140 C93 140 86 138 78 133 C61 122 52 105 52 84Z';
const P = (d, o = '') => `<path d="${d}" ${o}/>`;

// 눈: 0 또렷 · 1 웃는 눈 · 2 반짝 큰 눈 · 3 윙크
const openEye = (x, big, iris, k) => { const w = big ? 8.6 : 7.6, h = big ? 11 : 9.6, y = 101, d = k > 0 ? -1 : 1; return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#${iris})"/><ellipse cx="${x + 2.6}" cy="${y - 4}" rx="${big ? 3.2 : 2.6}" ry="${big ? 3.7 : 3}" fill="#fff"/><circle cx="${x - 2.8}" cy="${y + 4.4}" r="${big ? 2 : 1.5}" fill="#fff" opacity=".85"/>` +
  P(`M${x - d * (w - 0.5)} ${y - h * 0.62} Q${x + d} ${y - h * 1.36} ${x + d * (w + 1)} ${y - h * 0.5} l${d * 2.6} -1.6`, 'fill="none" stroke="#3A2620" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'); };
const smileEye = (x) => P(`M${x - 11} 101 C${x - 7} 90 ${x + 7} 90 ${x + 11} 101`, 'fill="none" stroke="#3A2620" stroke-width="4" stroke-linecap="round"') + P(`M${x - 11} 100 l-3.5 -2.5 M${x + 11} 100 l3.5 -2.5`, 'stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"');
const eyesArt = (e, iris) => (e === 1 ? smileEye(77) + smileEye(123) : e === 3 ? openEye(77, true, iris, 0.8) + smileEye(123) : openEye(77, e === 2, iris, 0.8) + openEye(123, e === 2, iris, -0.8));
const MOUTH = [
  P('M88 120 C93 127 107 127 112 120', 'fill="none" stroke="#7A3B30" stroke-width="3" stroke-linecap="round"') + P('M86 119 l2.4 1.6 M114 119 l-2.4 1.6', 'stroke="#7A3B30" stroke-width="2" stroke-linecap="round"'),
  P('M85 118 C92 121 108 121 115 118 C115 130 108 135 100 135 C92 135 85 130 85 118Z', 'fill="#8E2F2B"') + P('M91 130 C95 125 105 125 109 130 C106 134 103 135 100 135 C97 135 94 134 91 130Z', 'fill="#F28B82"'),
  '<ellipse cx="100" cy="124" rx="5.6" ry="6.8" fill="#8E2F2B"/><ellipse cx="100" cy="127.6" rx="3.6" ry="2.6" fill="#F28B82"/>',
  P('M82 117 C91 121 109 121 118 117 C118 133 110 139 100 139 C90 139 82 133 82 117Z', 'fill="#A8403A"') + P('M89 133 C94 127 106 127 111 133 C107 137.6 104 139 100 139 C96 139 93 137.6 89 133Z', 'fill="#FF9A90"'),
];

// 옷: 어깨·소매·주름까지
const TORSO = 'M34 240 C34 196 42 170 66 162 C78 158 86 156 90 152 L110 152 C114 156 122 158 134 162 C158 170 166 196 166 240Z';
function clothes(t, top, dark, light, skin, skinD) {
  const fold = `<g fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round" opacity=".65">${P('M56 196 C58 212 58 226 57 238')}${P('M144 196 C142 212 142 226 143 238')}${P('M62 180 C66 186 68 190 69 194')}${P('M138 180 C134 186 132 190 131 194')}</g>`;
  const sheen = P('M48 186 C52 174 62 168 74 166 C64 174 57 186 54 202 C50 200 48 194 48 186Z', `fill="${light}" opacity=".55"`), shade2 = P('M166 240 C166 196 158 170 134 162 C146 178 150 206 148 240Z', `fill="${dark}" opacity=".45"`);
  if (t === 0) return P(TORSO, `fill="${top}"`) + shade2 + sheen + fold + P('M84 154 C88 168 112 168 116 154 L111 151 C108 160 92 160 89 151Z', `fill="${dark}"`) + P('M100 188 l4.4 9 9.9 1.4 -7.2 7 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.2 -7 9.9 -1.4Z', `fill="${light}" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"`);
  if (t === 1) return P(TORSO, `fill="${top}"`) + shade2 + sheen + fold + P('M64 166 C70 148 84 146 100 158 C116 146 130 148 136 166 C126 180 112 184 100 176 C88 184 74 180 64 166Z', `fill="${top}" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"`) + P('M78 160 C84 152 92 154 100 162 C108 154 116 152 122 160 C116 168 108 170 100 167 C92 170 84 168 78 160Z', `fill="${dark}"`) + `<g fill="none" stroke="#FFF8EC" stroke-width="3.2" stroke-linecap="round">${P('M90 176 C89 186 90 194 88 200')}${P('M110 176 C111 186 110 194 112 200')}</g>` + P('M70 214 C80 208 120 208 130 214 L136 240 L64 240Z', `fill="${top}" stroke="${dark}" stroke-width="2.2" stroke-linejoin="round"`);
  if (t === 2) { const W = '#FFFAF0', WD = '#E2D3BD'; return P(TORSO, `fill="${W}"`) + P('M166 240 C166 196 158 170 134 162 C146 178 150 206 148 240Z', `fill="${WD}" opacity=".7"`) + `<g stroke="${WD}" stroke-width="4" opacity=".9">${P('M42 190 L58 184 M38 206 L56 200 M36 222 L55 216 M158 190 L142 184 M162 206 L144 200 M164 222 L145 216')}</g>` + P('M84 154 C88 167 112 167 116 154 L111 151 C108 159 92 159 89 151Z', `fill="${WD}"`) + P('M68 164 L80 160 L84 196 L70 196Z M132 164 L120 160 L116 196 L130 196Z', `fill="${top}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"`) + P('M64 194 C76 190 124 190 136 194 L140 240 L60 240Z', `fill="${top}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"`) + P('M86 208 L114 208 L113 228 C108 233 92 233 87 228Z', `fill="${light}" stroke="${dark}" stroke-width="1.8" stroke-dasharray="4 2.6" stroke-linejoin="round"`) + `<g fill="#F6D67A" stroke="#8A6420" stroke-width="1.4"><circle cx="77" cy="198" r="4.4"/><circle cx="123" cy="198" r="4.4"/></g>`; }
  const rib = [-3, -2, -1, 0, 1, 2, 3].map((i) => `M${100 + i * 6} 153 l${i * 0.8} 13`).join(' ');
  return P(TORSO, `fill="${top}"`) + shade2 + sheen + fold + `<g fill="none" stroke="${light}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".95">${P('M62 206 l9 -9 9 9 9 -9 9 9 9 -9 9 9 9 -9 9 9 9 -9')}</g><g fill="none" stroke="${dark}" stroke-width="3" opacity=".7">${P('M60 220 C80 224 120 224 142 220')}</g>` + P('M78 158 C80 148 120 148 122 158 C122 168 78 168 78 158Z', `fill="${light}" stroke="${dark}" stroke-width="2"`) + P(rib, `stroke="${dark}" stroke-width="1.6" opacity=".6"`);
}

const HEAD = 'translate(100 150) scale(.83) translate(-100 -146)';   // 얼굴이 너무 크지 않게
let uid = 0;
export function lookSvg(code) {
  const [s, h0, hc, e, m, t0, tc, a0] = PARTS.map((_, i) => pick(code, i)), h = [0, 1, 2, 3, 4, 5, 0, 3, 2, 3][h0], t = [0, 1, 2, 3, 3, 3, 3, 1, 3, 0][t0], a = [0, 1, 2, 3, 4, 2, 2, 4, 3, 2][a0];   // 새 아이템은 가장 비슷한 그림으로
  const id = 'k' + (++uid), skin = SKIN[s], skinD = shade(skin, 0.84), skinL = shade(skin, 1.07), hair = HAIRC[hc], hairD = HAIRD[hc], hairL = shade(hair, 2.1), brow = hair, top = TOPC[tc], dark = shade(top, 0.78), light = shade(top, 1.18), H = HAIR[h];
  const cap = a === 2, grad = (n, c1, c2, o = 'x1="0" y1="0" x2="0.35" y2="1"') => `<linearGradient id="${id}${n}" ${o}><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const defs = `<defs>${grad('h', shade(hair, 1.35), shade(hair, 0.88))}${grad('b', shade(hair, 0.84), hairD)}${grad('i', '#1E1210', '#5E3A28', 'x1="0" y1="0" x2="0" y2="1"')}<radialGradient id="${id}s" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="${skinL}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, 0.92)}"/></radialGradient><radialGradient id="${id}c"><stop offset="0" stop-color="#F0736A" stop-opacity=".55"/><stop offset="1" stop-color="#F0736A" stop-opacity="0"/></radialGradient><clipPath id="${id}f"><path d="${FACE}"/></clipPath></defs>`;
  const ear = (x, d) => P(`M${x} 84 C${x - 11 * d} 78 ${x - 14 * d} 92 ${x - 10 * d} 101 C${x - 8 * d} 107 ${x - 2 * d} 109 ${x + 3 * d} 106Z`, `fill="${skin}"`) + P(`M${x - 2 * d} 90 C${x - 8 * d} 88 ${x - 8 * d} 97 ${x - 3 * d} 100`, `fill="none" stroke="${skinD}" stroke-width="2.2" stroke-linecap="round"`);
  const bun = H.bun && !cap ? `<path d="M100 -2 C120 -3 128 10 122 22 C117 31 84 31 78 22 C72 9 82 -1 100 -2Z" fill="url(#${id}h)"/><g fill="none" stroke="${hairD}" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M84 18 C86 6 102 0 114 8"/><path d="M92 23 C92 12 104 8 112 14 C114 20 108 23 104 19"/></g><path d="M82 23 C92 29 108 29 118 23" fill="none" stroke="${top}" stroke-width="5" stroke-linecap="round"/>` : '';
  const ties = H.tie ? `<g fill="${top}" stroke="${dark}" stroke-width="1.6"><path d="M38 101 C44 95 53 98 53 105 C53 113 43 115 38 110Z"/><path d="M162 101 C156 95 147 98 147 105 C147 113 157 115 162 110Z"/></g>` : '';
  const front = P(H.front, `fill="url(#${id}h)"`) + (H.shine ? P(H.shine, `fill="${hairL}" opacity=".5"`) : '') + P(H.line, `fill="none" stroke="${hairD}" stroke-width="2" stroke-linecap="round" opacity=".5"`);
  const acc = [
    '',
    `<g fill="#fff" fill-opacity=".22" stroke="${INK}" stroke-width="3.2"><rect x="60" y="84" width="34" height="30" rx="14"/><rect x="106" y="84" width="34" height="30" rx="14"/></g><path d="M94 97 C97 93 103 93 106 97 M60 95 L49 92 M140 95 L151 92" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M66 92 l7 -4 M112 92 l7 -4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`,
    `<path d="M40 70 C36 30 62 6 100 6 C138 6 164 30 160 70 C122 58 78 58 40 70Z" fill="${top}"/><path d="M138 24 C152 36 160 52 160 70 C150 67 140 64 130 62 C136 50 138 38 138 24Z" fill="${dark}" opacity=".55"/><path d="M54 48 C60 28 76 18 92 16 C78 26 68 40 66 56Z" fill="${light}" opacity=".7"/><path d="M100 6 C98 24 98 44 100 60 M72 14 C64 28 60 46 60 63 M128 14 C136 28 140 46 140 63" fill="none" stroke="${dark}" stroke-width="2" opacity=".7"/><path d="M38 72 C70 54 132 54 164 72 C176 80 174 90 160 87 C128 74 74 74 42 87 C28 90 26 80 38 72Z" fill="${dark}"/><path d="M46 72 C76 60 124 60 154 72" fill="none" stroke="${light}" stroke-width="2" stroke-dasharray="5 4" opacity=".8"/><ellipse cx="100" cy="7" rx="6" ry="4" fill="${dark}"/>`,
    `<g transform="translate(143 50) rotate(12)">${[0, 72, 144, 216, 288].map((d) => `<path transform="rotate(${d})" d="M0 -2 C-9 -6 -9 -17 0 -18 C9 -17 9 -6 0 -2Z" fill="#F6A5B8" stroke="#C9607C" stroke-width="1.4"/><path transform="rotate(${d})" d="M0 -5 L0 -12" stroke="#C9607C" stroke-width="1.2" stroke-linecap="round"/>`).join('')}<circle r="5" fill="#F6CF5A" stroke="#B98A1E" stroke-width="1.4"/></g>`,
    `<path d="M45 94 C36 34 62 8 100 8 C138 8 164 34 155 94" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M50 62 C56 32 76 16 100 14" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>${[[31, 0], [147, 1]].map(([x, r]) => `<rect x="${x}" y="80" width="22" height="36" rx="10" fill="${top}" stroke="${INK}" stroke-width="3"/><rect x="${r ? x + 3 : x + 13}" y="86" width="6" height="24" rx="3" fill="${dark}"/>`).join('')}`,
  ][a];
  return `<svg viewBox="6 17 188 222" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="내 캐릭터">${defs}
<g transform="${HEAD}">${bun}${P(H.back, `fill="url(#${id}b)"`)}</g>
${P('M84 126 L84 152 C88 166 112 166 116 152 L116 126Z', `fill="${skin}"`)}${P('M84 136 C92 146 108 146 116 136 L116 146 C108 155 92 155 84 146Z', `fill="${skinD}" opacity=".8"`)}
${clothes(t, top, dark, light, skin, skinD)}
<g transform="${HEAD}">${ear(53, 1)}${ear(147, -1)}${P(FACE, `fill="url(#${id}s)"`)}
<g clip-path="url(#${id}f)">${P(H.front, `fill="${skinD}" opacity=".55" transform="translate(0 6)"`)}<ellipse cx="65" cy="115" rx="14" ry="10" fill="url(#${id}c)"/><ellipse cx="135" cy="115" rx="14" ry="10" fill="url(#${id}c)"/></g>
${P('M97 111 C99 114 102 114 104 111.5', `fill="none" stroke="${shade(skin, 0.7)}" stroke-width="2.4" stroke-linecap="round"`)}
${eyesArt(e, id + 'i')}${MOUTH[m]}
${front}${P('M64 81 C71 77 80 76 88 79 M112 79 C120 76 129 77 136 81', `fill="none" stroke="${brow}" stroke-width="3" stroke-linecap="round" opacity=".85"`)}${ties}${acc}</g></svg>`;
}

let studio = null; const photos = () => (studio ||= import('./3d/photo.js'));
// <kid-look code="…" size="64">
class KidLook extends HTMLElement {
  static get observedAttributes() { return ['code', 'size']; }
  connectedCallback() { this.paint(); }
  attributeChangedCallback() { this.paint(); }
  paint() {
    const sz = Number(this.getAttribute('size')) || 64;
    this.style.display = 'inline-block'; this.style.width = sz + 'px'; this.style.height = Math.round(sz * 1.18) + 'px'; this.style.verticalAlign = 'middle';
    const raw = this.getAttribute('code'), code = validLook(raw) ? PARTS.map((_, i) => pick(raw, i)).join('') : '00000000', key = code + sz; if (this.shown === key) return; this.shown = key;
    const drawn = () => { this.innerHTML = lookSvg(code).replace('<svg ', '<svg width="100%" height="100%" '); }, put = (u) => { let i = this.querySelector('img'); if (!i) { i = new Image(); i.alt = '내 캐릭터'; i.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain'; this.replaceChildren(i); } i.src = u; };
    photos().then(async (p) => { const u = p.readyPhoto(code) || await p.lookPhoto(code, lookColors(code), () => this.isConnected && this.shown === key); if (this.shown === key && u !== undefined) (u ? put(u) : drawn()); }).catch(drawn);
  }
}
if (!customElements.get('kid-look')) customElements.define('kid-look', KidLook);

// ---------- 저장 ----------
const cacheKey = (me) => `bb.look.${Account.classCode()}.${me.loginId}`;
export async function loadLook(me) {
  try { const r = await Account.call({ action: 'myLook' }); if (validLook(r.look)) { localStorage.setItem(cacheKey(me), r.look); return r.look; } }
  catch { const c = localStorage.getItem(cacheKey(me)); if (validLook(c)) return c; }
  return '';
}
export async function saveLook(me, look) {
  await Account.call({ action: 'myLook', look });
  localStorage.setItem(cacheKey(me), look);
  return look;
}
// 처음 들어온 아이: 캐릭터가 없으면 만들기 창부터
export async function ensureLook(me) {
  const have = await loadLook(me);
  if (have) return have;
  return openMaker(me, '', { first: true });
}

// ---------- 만들기 창 ----------
// 왼쪽에 온몸 모습, 오른쪽에 갈래(머리·얼굴·옷·소품)마다 크게 찍은 카드. 고르는 것이 가까이 보여요
const TABS = [['옷', [5, 6], 'top'], ['머리', [1, 2], 'head'], ['소품', [7], 'head'], ['얼굴', [3, 4, 0], 'face']];
const CSS = `
.lk-back{position:fixed;inset:0;z-index:50;background:rgba(74,52,38,.42);display:flex;align-items:center;justify-content:center;padding:12px}
.lk{background:#FFF8EC;color:${INK};border:3px solid ${INK};border-radius:26px;box-shadow:0 6px 0 ${INK};width:min(980px,100%);height:min(640px,calc(100dvh - 30px));display:grid;grid-template-columns:300px minmax(0,1fr);overflow:hidden;font-family:inherit}
.lk h2{margin:0;font-size:26px;font-weight:400;line-height:1.2}.lk p{margin:0}
.lk .pv{display:flex;flex-direction:column;gap:10px;padding:18px;background:#F6DFB6;min-height:0;text-align:center}
.lk .big{flex:1;min-height:0;position:relative;border:0;background:none;padding:0;cursor:pointer;font:inherit;color:inherit}.lk .big img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 5px rgba(74,52,38,.22))}.lk .big span{position:absolute;right:0;bottom:0;background:#FFF8EC;border:2px solid ${INK};border-radius:99px;padding:7px 14px;font-size:16px;line-height:1.3;min-height:0}
.lk .btn{font:inherit;font-size:20px;min-height:52px;border:3px solid ${INK};border-radius:16px;padding:6px 14px;background:#FFF8EC;color:${INK};box-shadow:0 4px 0 ${INK};cursor:pointer;white-space:nowrap}.lk .btn:active{transform:translateY(4px);box-shadow:none}.lk .btn.go{background:#F2C14E;font-size:23px}.lk .two{display:flex;gap:10px}.lk .two .btn{flex:1}
.lk .lk-side{display:flex;flex-direction:column;min-height:0;min-width:0}.lk .tabs{display:flex;gap:8px;padding:16px 18px 12px}.lk .tabs button{flex:1;font:inherit;font-size:21px;min-height:52px;border:3px solid ${INK};border-radius:16px;background:#fff;color:${INK};cursor:pointer}.lk .tabs button[aria-selected=true]{background:${INK};color:#FFF8EC}
.lk .pane{flex:1;min-height:0;overflow:auto;padding:2px 18px 18px}.lk .pane[hidden]{display:none}.lk .row b{display:block;font-size:18px;font-weight:400;margin:6px 0 8px}
.lk .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px}.lk .opts.c{display:flex;flex-wrap:wrap}
.lk .op{border:3px solid #E5D2B4;background:#fff;border-radius:18px;padding:0;cursor:pointer;aspect-ratio:1/1.08;overflow:hidden;position:relative;display:block;color:#7A5C46;font:inherit;font-size:16px}.lk .op img{width:100%;height:100%;object-fit:cover;display:block}.lk .op.on{border-color:#D9503C;box-shadow:0 0 0 3px #D9503C}.lk .c .op{width:52px;height:52px;aspect-ratio:auto;border-radius:50%;background:var(--c)}
.lk .say{font-size:16px;min-height:0;color:#B33A22}
@media (max-width:700px){.lk{grid-template-columns:1fr;grid-template-rows:min(39dvh,330px) minmax(0,1fr)}.lk .pv{display:grid;grid-template-columns:minmax(0,1fr) 138px;grid-template-rows:auto 1fr auto auto;gap:7px 10px;padding:12px 14px;text-align:left}.lk .pv h2{grid-column:2;font-size:20px}.lk .big{grid-column:1;grid-row:1/5}.lk .two{grid-column:2;grid-row:3;flex-direction:column;gap:9px}.lk #lkOk{grid-column:2;grid-row:4;font-size:18px;padding:6px}.lk .two .btn{font-size:17px;min-height:48px}.lk .say{grid-column:2;grid-row:2;font-size:14px}.lk .tabs{padding:10px 12px 8px;gap:6px}.lk .tabs button{min-height:48px;font-size:18px}.lk .pane{padding:0 12px 14px}.lk .opts{grid-template-columns:repeat(3,1fr);gap:8px}}`;
export function openMaker(me, start, { first = false, keep = true } = {}) {   // keep: false 면 내 캐릭터로 저장하지 않고 고른 모습만 돌려줘요(그림책의 다른 아이)
  return new Promise((done) => {
    if (!document.getElementById('lk-css')) { const st = document.createElement('style'); st.id = 'lk-css'; st.textContent = CSS; document.head.append(st); }
    let code = PARTS.map((_, i) => pick(validLook(start) ? start : randomLook(), i)).join(''), tab = 0, turn = 0, gone = false; const TURN = [0.3, 1.5, Math.PI, -1.5];
    const back = document.createElement('div'); back.className = 'lk-back';
    back.innerHTML = `<div class="lk" role="dialog" aria-modal="true" aria-label="내 캐릭터 만들기">
      <div class="pv"><h2>${first ? '내 캐릭터 만들기' : '내 캐릭터 바꾸기'}</h2><button class="big" id="lkTurn" type="button" aria-label="돌려 보기"><img id="lkBig" alt="내 캐릭터"><span>돌려 보기</span></button><p class="say" id="lkSay" aria-live="polite"></p>
        <div class="two"><button class="btn" id="lkDice" type="button">아무거나</button>${first ? '' : '<button class="btn" id="lkNo" type="button">그대로</button>'}</div><button class="btn go" id="lkOk" type="button">다 만들었어요</button></div>
      <div class="lk-side"><div class="tabs" role="tablist">${TABS.map(([n], t) => `<button type="button" role="tab" data-t="${t}">${n}</button>`).join('')}</div>
        ${TABS.map(([, L], t) => `<div class="pane" data-p="${t}" role="tabpanel">${L.map((i) => { const p = PARTS[i]; return `<div class="row"><b>${p.name}</b><div class="opts ${p.color ? 'c' : ''}">${Array.from({ length: p.n }, (_, v) => `<button class="op" type="button" data-i="${i}" data-v="${v}" ${p.color ? `style="--c:${p.color[v]}"` : ''} aria-label="${p.name} ${v + 1}">${p.color ? '' : (i === 7 && !v ? '없음' : '')}</button>`).join('')}</div></div>`; }).join('')}</div>`).join('')}</div></div>`;
    document.body.append(back); const $ = (q) => back.querySelector(q);
    // 그림: 지금 보이는 갈래만, 큰 모습부터 찍어요
    const snap = (c, part, want, a) => photos().then(async (p) => await p.partPhoto(c, lookColors(c), part, a, want) ?? (want() ? 'data:image/svg+xml,' + encodeURIComponent(lookSvg(c)) : null)).catch(() => 'data:image/svg+xml,' + encodeURIComponent(lookSvg(c)));
    async function paint() {
      const now = code, t = tab, a = TURN[turn], big = () => !gone && code === now && TURN[turn] === a; back.querySelectorAll('.op').forEach((b) => { const on = code[b.dataset.i] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      back.querySelectorAll('[data-t]').forEach((b) => b.setAttribute('aria-selected', +b.dataset.t === t)); back.querySelectorAll('[data-p]').forEach((p) => { p.hidden = +p.dataset.p !== t; });
      snap(now, 'full', big, a).then((u) => { if (u && big()) $('#lkBig').src = u; });
      for (const b of $(`[data-p="${t}"]`).querySelectorAll('.opts:not(.c) .op')) { const i = +b.dataset.i, c = (now.slice(0, i) + b.dataset.v + now.slice(i + 1)).slice(0, i === 7 ? 8 : 7).padEnd(8, '0'), want = () => !gone && code === now && tab === t; if (i === 7 && b.dataset.v === '0') continue; snap(c, TABS[t][2], want).then((u) => { if (!u || !want()) return; let im = b.querySelector('img'); if (!im) { im = new Image(); im.alt = ''; b.append(im); } im.src = u; }); }
    }
    back.addEventListener('click', (e) => { const b = e.target.closest('.op'), t = e.target.closest('[data-t]'); if (b) { const i = +b.dataset.i; code = code.slice(0, i) + b.dataset.v + code.slice(i + 1); paint(); } else if (t) { tab = +t.dataset.t; paint(); } });
    $('#lkTurn').onclick = () => { turn = (turn + 1) % TURN.length; paint(); };
    $('#lkDice').onclick = () => { code = randomLook(); paint(); };
    const close = (v) => { gone = true; back.remove(); done(v); };
    if (!first) $('#lkNo').onclick = () => close(start || '');
    $('#lkOk').onclick = async (ev) => {
      ev.target.disabled = true; $('#lkSay').textContent = '저장하는 중이에요';
      try { if (keep) await saveLook(me, code); close(code); }
      catch (e) { ev.target.disabled = false; $('#lkSay').textContent = e.message; }
    };
    paint();
  });
}
