// 주문 카드의 오선 악보 (높은음자리표 + 4분음표 한 개) — 실제 악보 표기 그대로 그려요
import { staffY, needsLedger, stemDown } from './logic.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

const GAP = 16;
const BOTTOM = 100;

// 높은음자리표: 둘째 줄(솔)을 감싸는 모양을 선으로 직접 그렸어요 (글꼴이 없어도 똑같이 보이게)
const CLEF_PATH =
  'M 33 128 C 25 128 21 120 27 115 C 33 111 39 117 35 122 ' + // 아래 꼬리 동그라미
  'M 31 126 C 40 126 42 116 40 100 L 34 28 ' + // 기둥 아래 → 위
  'C 33 18 40 12 44 20 C 48 30 40 44 30 54 ' + // 위 고리
  'C 18 66 16 82 26 90 C 36 98 52 92 52 80 ' + // 큰 고리 왼쪽 → 아래
  'C 52 68 40 62 32 70 C 26 76 30 86 38 86'; // 솔 줄 감기

export function drawStaff(svg, step) {
  svg.replaceChildren();
  svg.setAttribute('viewBox', '0 0 200 140');
  svg.setAttribute('role', 'img');
  for (let i = 0; i < 5; i++) {
    const y = BOTTOM - i * GAP;
    svg.append(el('line', { x1: 6, x2: 194, y1: y, y2: y, class: 'staff-line' }));
  }
  svg.append(el('path', { d: CLEF_PATH, class: 'clef' }));
  if (step === null || step === undefined) return;
  const x = 128;
  const y = staffY(step, { bottomLine: BOTTOM, gap: GAP });
  if (needsLedger(step)) svg.append(el('line', { x1: x - 17, x2: x + 17, y1: y, y2: y, class: 'staff-line' }));
  svg.append(el('ellipse', { cx: x, cy: y, rx: 9.5, ry: 6.8, transform: `rotate(-22 ${x} ${y})`, class: 'note-head' }));
  if (stemDown(step)) svg.append(el('line', { x1: x - 8.6, x2: x - 8.6, y1: y + 2, y2: y + 50, class: 'stem' }));
  else svg.append(el('line', { x1: x + 8.6, x2: x + 8.6, y1: y - 2, y2: y - 50, class: 'stem' }));
}

// 음표 길이 그림(8분 · 4분 · 2분 · 점2분 · 온음표). 글꼴에 없는 기기가 있어서 직접 그려요
export function noteIcon(kind) {
  const svg = el('svg', { viewBox: '0 0 48 72', class: 'len', 'aria-hidden': 'true' });
  const open = kind !== '4' && kind !== '8', whole = kind === '1', x = whole ? 24 : 18, y = whole ? 44 : 56;
  svg.append(el('ellipse', { cx: x, cy: y, rx: whole ? 13 : 10.5, ry: whole ? 8.5 : 7.5, transform: whole ? '' : `rotate(-20 ${x} ${y})`, class: open ? 'len-open' : 'len-fill' }));
  if (whole) { svg.append(el('ellipse', { cx: x, cy: y, rx: 5.4, ry: 8, transform: `rotate(-24 ${x} ${y})`, class: 'len-hole' })); return svg; }
  svg.append(el('line', { x1: 28, x2: 28, y1: 53, y2: 10, class: 'len-stem' }));
  if (kind === '8') svg.append(el('path', { d: 'M 28 10 C 29 22 42 24 38 40 C 38 31 33 28 28 27 Z', class: 'len-fill' }));
  if (kind === '2.') svg.append(el('circle', { cx: 38, cy: 54, r: 3.4, class: 'len-fill' }));
  return svg;
}
