// 🧩 퍼즐 화면. openPuzzle(나라, 종류, { box, done(first) }) — 규칙은 puzzle-logic.js, 내용은 puzzle-data.js
import * as T from './puzzle-logic.js';
import { PUZZLES, KINDS, itemSvg } from './puzzle-data.js';
const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let root = null, again = () => {};
const $ = (q) => root.querySelector(q);
export function openPuzzle(land, kind, { box, back, win }) {
  const L = PUZZLES[land], P = L[kind], k = KINDS.findIndex((x) => x.id === kind); root = box; again = () => openPuzzle(land, kind, { box, back, win });
  box.innerHTML = `<div class="pz-top"><button class="bt" id="pzBack" type="button">나라로</button><h1>${k + 1}단계 · ${esc(P.title)}</h1></div><p class="pz-say">${esc(P.say)}</p><div id="puzExtra"></div><div class="pz-stage" id="stage"></div><p class="pz-msg" id="msg" aria-live="polite"></p><div class="pz-tools" id="tools"></div>`;
  $('#pzBack').onclick = back; let once = false; ({ tangram, board, slide, number })[kind](P, L, () => { if (!once) { once = true; setTimeout(win, 650); } });
}
function tool(label, fn) { const b = Object.assign(document.createElement('button'), { className: 'bt', type: 'button', textContent: label, onclick: fn }); $('#tools').append(b); return b; }
function svgPoint(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }

// ── 조각 맞추기 ──────────────────────────────────
function tangram(P, L, win) {
  const W = Math.max(...P.pieces.flatMap((q) => q.p.map((v) => v[0]))), H = Math.max(...P.pieces.flatMap((q) => q.p.map((v) => v[1])));
  const VW = 12, ox = (VW - W) / 2, oy = 0.6, n = P.pieces.length, per = Math.ceil(n / 2), cw = VW / per, trayY = oy + H + 1.2, rowH = 3.3, VH = trayY + rowH * 2 + 0.2;
  const slots = P.pieces.map((q) => ({ k: q.k, p: q.p.map(([x, y]) => [x + ox, y + oy]), by: null }));
  const pieces = P.pieces.map((q, i) => {
    const base = T.centered(q.p);   // angle 0 = 제자리 모양, 처음엔 start만큼 돌아가 있어요
    const col = i % per, row = Math.floor(i / per);
    const home = [cw * col + cw / 2, trayY + rowH * row + rowH / 2];
    return { k: q.k, base, angle: P.start[i], cx: home[0], cy: home[1], home, slot: -1, color: q.snow ? '#FFFFFF' : L.palette[i % L.palette.length] };
  });
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  const sil = slots.map((s) => `<polygon points="${s.p.map((v) => v.join(',')).join(' ')}" fill="#8A6F57" fill-opacity=".28" stroke="${P.lines ? '#FFFBF2' : '#8A6F57'}" stroke-opacity="${P.lines ? 1 : 0.28}" stroke-width="${P.lines ? 0.06 : 0.03}" stroke-linejoin="round"/>`).join('');
  svg.innerHTML = `<rect x="0" y="${trayY - 0.5}" width="${VW}" height="${VH - trayY + 0.5}" rx=".4" fill="#EFE0C2"/><g>${sil}</g><g id="hint"></g><g id="pcs"></g>`;
  $('#stage').appendChild(svg);
  const g = svg.querySelector('#pcs');
  const els = pieces.map((pc, i) => {
    const e = document.createElementNS(NS, 'g'); e.style.cursor = 'grab';
    e.innerHTML = `<polygon stroke="#4A3426" stroke-width=".05" stroke-linejoin="round" fill="${pc.color}"/>`;
    g.appendChild(e); e.dataset.i = i; return e;
  });
  const draw = (i) => {
    const pc = pieces[i], e = els[i];
    e.firstChild.setAttribute('points', T.rotate(pc.base, pc.angle).map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' '));
    e.setAttribute('transform', `translate(${pc.cx} ${pc.cy})`);
  };
  pieces.forEach((_, i) => draw(i));
  let drag = null;
  const down = (e) => {
    const el = e.target.closest('g[data-i]'); if (!el) return;
    const i = +el.dataset.i, pc = pieces[i], p = svgPoint(svg, e);
    if (pc.slot >= 0) { slots[pc.slot].by = null; pc.slot = -1; }
    g.appendChild(el); el.setPointerCapture?.(e.pointerId);
    drag = { i, dx: pc.cx - p.x, dy: pc.cy - p.y, sx: p.x, sy: p.y, moved: false };
  };
  const move = (e) => {
    if (!drag) return; const p = svgPoint(svg, e), pc = pieces[drag.i];
    if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 0.18) drag.moved = true;
    pc.cx = Math.max(0, Math.min(VW, p.x + drag.dx)); pc.cy = Math.max(0, Math.min(VH, p.y + drag.dy)); draw(drag.i);
  };
  const up = () => {
    if (!drag) return; const i = drag.i, pc = pieces[i];
    if (!drag.moved) pc.angle = (pc.angle + 45) % 360;   // 톡 누르면 돌아가요
    const s = T.snapSlot(pc, slots);
    if (s >= 0) { const [x, y] = T.centroid(slots[s].p); pc.cx = x; pc.cy = y; pc.slot = s; slots[s].by = i; }
    draw(i); drag = null;
    $('#msg').textContent = '';
    if (slots.every((x) => x.by != null)) { $('#msg').textContent = '딱 맞았어요!'; win(); }
  };
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  $('#msg').textContent = '끌어서 옮기고, 톡 누르면 빙글 돌아가요.';
  tool('힌트', () => {
    const free = slots.findIndex((s) => s.by == null); if (free < 0) return;
    svg.querySelector('#hint').innerHTML = `<polygon points="${slots[free].p.map((v) => v.join(',')).join(' ')}" fill="none" stroke="#C8453B" stroke-width=".09" stroke-dasharray=".2 .12"/>`;
    $('#msg').textContent = '빨간 점선 자리에 맞는 조각을 찾아봐요.';
    setTimeout(() => { const h = svg.querySelector('#hint'); if (h) h.innerHTML = ''; }, 2500);
  });
  tool('처음부터', () => again());
}

// ── 판 채우기 ───────────────────────────────────
function board(P, L, win) {
  const n = P.pieces.length, wide = innerWidth > innerHeight, cols = wide ? (n <= 4 ? n : Math.ceil(n / 2)) : n <= 4 ? 2 : 3, cellW = Math.max(...P.pieces.flat(2)) + 1.8, VW = Math.max(cols * cellW, P.w + 2), bx = (VW - P.w) / 2, by = 0.5;
  const trayY = by + P.h + 1, rows = Math.ceil(n / cols), VH = trayY + rows * cellW;
  const pieces = P.pieces.map((c, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    return { cells: T.normCells(c), home: [col * cellW + (VW - cols * cellW) / 2 + 0.4, trayY + row * cellW + 0.2], x: 0, y: 0, on: null, color: L.palette[i % L.palette.length] };
  });
  pieces.forEach((p) => { [p.x, p.y] = p.home; });
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  let grid = ''; for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) grid += `<rect x="${bx + x + 0.04}" y="${by + y + 0.04}" width=".92" height=".92" rx=".12" fill="#E9D8B8"/>`;
  svg.innerHTML = `<rect x="${bx - 0.2}" y="${by - 0.2}" width="${P.w + 0.4}" height="${P.h + 0.4}" rx=".3" fill="#8A5A3B"/>${grid}<rect x="0" y="${trayY - 0.4}" width="${VW}" height="${VH - trayY + 0.4}" rx=".4" fill="#EFE0C2"/><g id="pcs"></g>`;
  $('#stage').appendChild(svg);
  const g = svg.querySelector('#pcs');
  const els = pieces.map((p, i) => { const e = document.createElementNS(NS, 'g'); e.dataset.i = i; e.style.cursor = 'grab'; g.appendChild(e); return e; });
  const draw = (i) => {
    const p = pieces[i];
    els[i].innerHTML = p.cells.map(([x, y]) => `<rect x="${x + 0.03}" y="${y + 0.03}" width=".94" height=".94" rx=".16" fill="${p.color}" stroke="#4A3426" stroke-width=".05"/><rect x="${x + 0.2}" y="${y + 0.2}" width=".6" height=".14" rx=".07" fill="#fff" opacity=".45"/>`).join('');
    els[i].setAttribute('transform', `translate(${p.x} ${p.y})`);
  };
  const used = () => { const s = new Set(); pieces.forEach((p) => { if (p.on) p.cells.forEach(([x, y]) => s.add((x + p.on[0]) + ',' + (y + p.on[1]))); }); return s; };
  pieces.forEach((_, i) => draw(i));
  const tryPlace = (i) => {
    const p = pieces[i], ox = Math.round(p.x - bx), oy = Math.round(p.y - by);
    if (T.canPlace(P.w, P.h, used(), p.cells, ox, oy)) { p.on = [ox, oy]; p.x = bx + ox; p.y = by + oy; return true; }
    p.on = null; [p.x, p.y] = p.home; return false;
  };
  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('g[data-i]'); if (!el) return;
    const i = +el.dataset.i, p = pieces[i], pt = svgPoint(svg, e);
    const wasOn = p.on; p.on = null; g.appendChild(el); el.setPointerCapture?.(e.pointerId);
    drag = { i, dx: p.x - pt.x, dy: p.y - pt.y, sx: pt.x, sy: pt.y, moved: false, wasOn };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return; const pt = svgPoint(svg, e), p = pieces[drag.i];
    if (Math.hypot(pt.x - drag.sx, pt.y - drag.sy) > 0.2) drag.moved = true;
    p.x = pt.x + drag.dx; p.y = pt.y + drag.dy; draw(drag.i);
  });
  const up = () => {
    if (!drag) return; const i = drag.i, p = pieces[i];
    if (!drag.moved) {   // 톡: 돌리기
      p.cells = T.turnCells(p.cells);
      if (drag.wasOn) { if (!T.canPlace(P.w, P.h, used(), p.cells, drag.wasOn[0], drag.wasOn[1])) { p.on = null; [p.x, p.y] = p.home; } else p.on = drag.wasOn; }
    } else tryPlace(i);
    draw(i); drag = null;
    if (used().size === P.w * P.h) { $('#msg').textContent = '빈칸 없이 꽉 찼어요!'; win(); } else $('#msg').textContent = '';
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  $('#msg').textContent = '끌어서 판에 넣고, 톡 누르면 돌아가요.';
  tool('처음부터', () => again());
}

// ── 배 빼내기 ───────────────────────────────────
function slide(P, L, win) {
  let boats = P.boats.map((b) => b.slice()), moves = 0, done = false;
  const best = T.slideBest(boats);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-0.3 -0.3 7.6 6.6');
  let water = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) water += `<rect x="${c + 0.04}" y="${r + 0.04}" width=".92" height=".92" rx=".14" fill="#8CCFCB"/>`;
  svg.innerHTML = `<rect x="-0.2" y="-0.2" width="6.4" height="6.4" rx=".3" fill="#9C7A55"/>${water}
    <rect x="5.9" y="${T.EXIT_ROW + 0.04}" width="1.4" height=".92" fill="#8CCFCB"/><text x="6.65" y="${T.EXIT_ROW + 0.66}" font-size=".42" text-anchor="middle" fill="#4A3426">바다</text><g id="bts"></g>`;
  $('#stage').appendChild(svg);
  const g = svg.querySelector('#bts');
  const colors = ['#F2C230', '#4F9A5A', '#8A5A3B', '#F08DA6', '#E8A33A', '#7FA35B', '#B07A4F', '#CDB58E', '#A8475E'];
  const els = boats.map((b, i) => {
    const e = document.createElementNS(NS, 'g'); e.dataset.i = i; e.style.cursor = 'grab';
    const [, , len, d] = b, w = d === 'h' ? len : 1, h = d === 'v' ? len : 1, me = i === 0, col = me ? '#C8453B' : colors[(i - 1) % colors.length];
    const bow = d === 'h' ? `<path d="M${w - 0.08} .12 L${w + 0.0} .5 L${w - 0.08} .88 Z" fill="${col}"/>` : `<path d="M.12 ${h - 0.08} L.5 ${h} L.88 ${h - 0.08} Z" fill="${col}"/>`;
    e.innerHTML = `<rect x=".08" y=".08" width="${w - 0.16}" height="${h - 0.16}" rx=".3" fill="${col}" stroke="#4A3426" stroke-width=".05"/>${me ? bow : ''}<rect x="${d === 'h' ? 0.3 : 0.28}" y="${d === 'h' ? 0.28 : 0.3}" width="${d === 'h' ? w - 0.8 : 0.44}" height="${d === 'h' ? 0.44 : h - 0.8}" rx=".14" fill="#fff" opacity=".55"/>${me ? `<text x="${w / 2 - 0.1}" y=".66" font-size=".42" text-anchor="middle" fill="#7A2E28">내 배</text>` : ''}`;
    g.appendChild(e); return e;
  });
  const draw = (i, off = null) => { const [r, c, , d] = boats[i]; const v = off ?? (d === 'v' ? r : c); els[i].setAttribute('transform', d === 'v' ? `translate(${c} ${v})` : `translate(${v} ${r})`); };
  boats.forEach((_, i) => draw(i));
  const info = () => { $('#msg').textContent = done ? '' : `움직인 횟수: ${moves}번 (가장 적게는 ${best}번)`; };
  info();
  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    if (done) return; const el = e.target.closest('g[data-i]'); if (!el) return;
    const i = +el.dataset.i, pt = svgPoint(svg, e), b = boats[i], cur = b[3] === 'v' ? b[0] : b[1];
    el.setPointerCapture?.(e.pointerId);
    drag = { i, start: b[3] === 'v' ? pt.y : pt.x, cur, range: T.slideRange(boats, i), off: cur };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return; const pt = svgPoint(svg, e), b = boats[drag.i];
    const delta = (b[3] === 'v' ? pt.y : pt.x) - drag.start;
    drag.off = Math.max(drag.range[0], Math.min(drag.range[1], drag.cur + delta)); draw(drag.i, drag.off);
  });
  const up = () => {
    if (!drag) return; const b = boats[drag.i], v = Math.round(drag.off);
    if (v !== drag.cur) { if (b[3] === 'v') b[0] = v; else b[1] = v; moves++; }
    draw(drag.i); drag = null; info();
    if (T.slideWin(boats)) {
      done = true; $('#msg').textContent = moves <= best ? `${moves}번 만에! 가장 짧은 길이에요` : `${moves}번 만에 바다로 나갔어요!`;
      els[0].style.transition = 'transform .8s ease-in'; els[0].setAttribute('transform', `translate(7.6 ${boats[0][0]})`);
      setTimeout(win, 700);
    }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  tool('처음부터', () => again());
}

// ── 숫자 추리 ───────────────────────────────────
function number(P, L, win) {
  let round = 1, cur = T.makeRound(P.max), busy = false;
  const cols = P.max <= 9 ? 3 : 4;
  const draw = () => {
    $('#puzExtra').innerHTML = `<div class="round">${round} / ${P.rounds}판</div><div class="clues">${cur.clues.map((c, i) => `<div class="clue" data-c="${i}">${esc(c.txt)}</div>`).join('')}</div>`;
    $('#stage').innerHTML = `<div class="items" style="grid-template-columns:repeat(${cols},1fr);width:min(${cols * 120}px,100%)">${Array.from({ length: P.max }, (_, i) => `<button class="item-n" data-n="${i + 1}" aria-label="${i + 1}번 ${esc(P.item)}">${itemSvg(P.icon, i + 1)}</button>`).join('')}</div>`;
    $('#stage').querySelectorAll('.item-n').forEach((b) => { b.onclick = () => pick(+b.dataset.n, b); });
    $('#msg').textContent = `힌트를 모두 읽고 ${P.item}를 하나 골라요.`;
  };
  const pick = (n, el) => {
    if (busy || el.classList.contains('no')) return;
    $('#puzExtra').querySelectorAll('.clue').forEach((c) => c.classList.remove('bad'));
    const miss = T.firstMiss(cur, n);
    if (miss >= 0) {
      el.classList.add('no', 'shake');
      $('#puzExtra').querySelector(`[data-c="${miss}"]`).classList.add('bad');
      $('#msg').textContent = `${n}은(는) "${cur.clues[miss].txt.replace(/ \(.*\)/, '')}" 힌트에 안 맞아요.`;
      return;
    }
    busy = true; el.classList.add('yes');
    $('#msg').textContent = round < P.rounds ? '찾았어요! 다음 판으로 가요.' : '3판 모두 찾았어요!';
    setTimeout(() => { busy = false; if (round >= P.rounds) { win(); return; } round++; cur = T.makeRound(P.max); draw(); }, 1000);
  };
  draw();
}
