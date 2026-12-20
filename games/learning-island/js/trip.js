// 생각 퍼즐 세계 여행 — 화면. 규칙은 trip-logic.js, 데이터는 trip-data.js, 그림은 trip-art.js
import { MAP, PORTS, LANDS, PUZZLE_KINDS } from './trip-data.js';
import * as T from './trip-logic.js';
import * as A from './trip-art.js';
import { whoAmI, key, today, getStars, addStars } from './progress.js';
import { cloudReady, put } from './cloud.js';

const $ = (s) => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = () => { try { return localStorage; } catch { return null; } };
const read = (k, d) => { try { const v = JSON.parse(ls()?.getItem(k) || 'null'); return v ?? d; } catch { return d; } };
const write = (k, v) => { const j = JSON.stringify(v); try { ls()?.setItem(k, j); } catch { /* 괜찮아요 */ } put(k, j); };

const who = whoAmI();
const TRIP_KEY = key(who.cls, 'trip', who.id);
const WEEK_KEY = key(who.cls, 'trip-week');   // 샘플: 반 진도(진짜 수업에서는 선생님 진도에서 받아요)
let trip = null, week = 1;
const save = () => write(TRIP_KEY, trip);

function show(id) { for (const s of ['login', 'map', 'land', 'puz']) $('#' + s).hidden = s !== id; window.scrollTo(0, 0); }
function popup(html, buttons) {
  $('#popCard').innerHTML = html + `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`;
  $('#pop').hidden = false;
  $('#popCard').querySelectorAll('button[data-i]').forEach((el) => { el.onclick = () => { $('#pop').hidden = true; buttons[+el.dataset.i].go?.(); }; });
}

// ── 세계 지도 그림 ──────────────────────────────────
const VBW = MAP.W * MAP.DX, VBH = MAP.H * MAP.DY;   // 360 × 125
const legs = T.routeLegs();
const LAND_RUNS = T.landRuns();
function mapSvg(withRoute = true) {
  const land = LAND_RUNS.map(([x, y, w, h, k]) => { const c = T.CONTINENTS[k].color; return `<rect x="${x}" y="${y}" width="${w + 0.05}" height="${h + 0.05}" fill="${c}" stroke="${c}"/>`; }).join('');
  const names = Object.values(T.CONTINENTS).map((v) => { const [x, y] = T.toXY(...v.at); return `<text x="${x}" y="${y}" font-size="6" text-anchor="middle" fill="#8A6F57" fill-opacity=".75">${v.name}</text>`; }).join('');
  let grid = '';
  for (let x = 0; x <= VBW; x += 30) grid += `<path d="M${x} 0V${VBH}"/>`;
  for (let la = 60; la >= -45; la -= 15) grid += `<path d="M0 ${MAP.LAT0 - la}H${VBW}"/>`;
  return `<svg viewBox="0 0 ${VBW} ${VBH}" xmlns="${NS}" preserveAspectRatio="xMidYMid meet">
  <rect width="${VBW}" height="${VBH}" fill="#9FD0EE"/>
  <g stroke="#BFE0F4" stroke-width=".35" fill="none">${grid}</g>
  <path d="M0 ${MAP.LAT0}H${VBW}" stroke="#D6EDF9" stroke-width=".5" stroke-dasharray="2 2"/>
  <g stroke-width=".3">${land}</g><g>${names}</g>
  ${withRoute ? '<g id="route"></g><g id="ports"></g><g id="shipG"></g>' : ''}
  <rect width="${VBW}" height="${VBH}" fill="none" stroke="#CDB58E" stroke-width="1.2"/>
</svg>`;
}
const pathOf = (pts, dx) => 'M' + pts.map(([x, y]) => `${(x + dx).toFixed(2)} ${y.toFixed(2)}`).join('L');
const portXY = (i) => { const p = legs[i][legs[i].length - 1]; return [((p[0] % VBW) + VBW) % VBW, p[1]]; };

function drawMap() {
  $('#mapWrap').innerHTML = mapSvg(true);
  const ship = T.shipAt(trip, week);
  let route = '';
  for (let i = 1; i < legs.length; i++) {
    const prev = legs[i - 1][legs[i - 1].length - 1], pts = [prev, ...legs[i]];
    const done = !!trip.stamps[PORTS[i - 1].id] && i <= ship;
    for (const dx of [-VBW, 0, VBW]) route += `<path d="${pathOf(pts, dx)}" fill="none" stroke="${done ? '#8A5A3B' : '#B79B74'}" stroke-width="${done ? 1.1 : 0.7}" stroke-dasharray="${done ? '' : '1.6 1.6'}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  $('#route').innerHTML = route;
  let dots = '';
  PORTS.forEach((p, i) => {
    if (p.home) return;   // 마지막 부산은 첫 부산과 같은 자리
    const [x, y] = portXY(i), stamped = !!trip.stamps[p.id], cur = i === ship, open = i < week;
    const fill = stamped ? '#C8453B' : open ? '#F2C230' : '#FFFBF2';
    dots += `<g class="port" data-i="${i}"><circle cx="${x}" cy="${y}" r="5" fill="transparent"/><circle cx="${x}" cy="${y}" r="${cur ? 2.6 : 1.9}" fill="${fill}" stroke="#8A5A3B" stroke-width=".7"/>`;
    if (stamped || cur || i === ship + 1) dots += `<text x="${x}" y="${cur ? y + 7.2 : y - 3.6}" font-size="4.4" text-anchor="middle" fill="#4A3426" stroke="#FFFFFF" stroke-width="1.2" paint-order="stroke">${esc(p.port)}</text>`;
    dots += '</g>';
  });
  $('#ports').innerHTML = dots;
  placeShip(...portXY(ship));
  $('#ports').querySelectorAll('.port').forEach((g) => { g.onclick = (e) => portTip(+g.dataset.i, e); });
  // 휴대폰: 배가 보이게 옆으로 스크롤
  const wrap = $('#mapWrap'), svg = wrap.querySelector('svg');
  requestAnimationFrame(() => { const w = svg.getBoundingClientRect().width; wrap.scrollLeft = Math.max(0, portXY(ship)[0] / VBW * w - wrap.clientWidth / 2); });
}
function placeShip(x, y) {
  $('#shipG').innerHTML = `<g transform="translate(${x - 6} ${y - 11.5})"><svg width="12" height="10" viewBox="0 0 48 40">${A.shipSvg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
}
function portTip(i, e) {
  const p = PORTS[i], stamped = trip.stamps[p.id];
  const state = stamped ? '✅ 도장 받았어요' : i < week ? (T.isReady(i) ? '🔓 갈 수 있어요' : '🧩 퍼즐 준비 중') : `🔒 ${i + 1}주 수업 뒤에 열려요`;
  const wrap = $('#mapWrap'), r = wrap.getBoundingClientRect();
  wrap.querySelector('.tip')?.remove();
  const tip = document.createElement('div'); tip.className = 'tip';
  tip.textContent = `${i + 1}주 · ${p.name} ${p.port} — ${state}`;
  tip.style.left = (e.clientX - r.left + wrap.scrollLeft) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
  wrap.appendChild(tip); setTimeout(() => tip.remove(), 2200);
}
// 배가 다음 항구로 가요(바닷길 따라)
function sail(from, to, done) {
  const pts = [legs[from][legs[from].length - 1], ...legs[to]];
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  const ms = Math.min(4200, 1400 + total * 18), t0 = performance.now();
  const step = (now) => {
    let k = Math.min(1, (now - t0) / ms); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    let dist = k * total, i = 0; while (i < seg.length - 1 && dist > seg[i]) { dist -= seg[i]; i++; }
    const f = seg[i] ? dist / seg[i] : 1, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
    placeShip(((x % VBW) + VBW) % VBW, y);
    if (k < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

function hereCard() {
  const i = T.shipAt(trip, week), p = PORTS[i], ready = T.isReady(i);
  const n = T.solvedCount(trip, p.id), stamped = !!trip.stamps[p.id];
  const wait = stamped && i === week - 1 && i < T.WEEKS - 1;
  $('#here').innerHTML = `<div class="flag">${A.flagSvg(p.id === 'home' ? 'kr' : p.id)}</div>
    <div class="txt"><small>${i === 0 && !stamped ? '지금 출발 위치' : '지금 배가 있는 곳'} · ${i + 1}주</small><b>${esc(p.name)} · ${esc(p.port)}</b>
    <small>${wait ? '도장 받았어요! 다음 수업이 끝나면 배가 출항해요.' : ready ? `퍼즐 ${n}/4 풀었어요` : '이 나라 퍼즐은 아직 준비 중이에요(샘플은 한국·일본만)'}</small></div>
    ${ready ? `<button class="btn go" id="goLand">▶ ${esc(p.name)} 퍼즐 하러 가기</button>` : ''}`;
  const g = $('#goLand'); if (g) g.onclick = () => openLand(p.id);
}
function openMap() {
  show('map'); drawMap(); hereCard();
  $('#starChip').textContent = '⭐ ' + getStars(who);
  $('#wkNow').textContent = week + '주';
}

// ── 여권 만들기 ─────────────────────────────────────
function openLogin() {
  show('login');
  $('#loginBg').innerHTML = mapSvg(false);
  $('#loginShip').innerHTML = A.shipSvg;
  const look = { ...trip.look };
  const rows = [['skin', '피부'], ['hair', '머리'], ['shirt', '옷']];
  const paint = () => {
    $('#face').innerHTML = A.personSvg(look);
    $('#lookRows').innerHTML = rows.map(([k, label]) => `<div class="lrow"><span>${label}</span>${A.LOOKS[k].map((c, i) => `<button class="dot" style="background:${c}" data-k="${k}" data-i="${i}" aria-label="${label} ${i + 1}" aria-pressed="${look[k] === i}"></button>`).join('')}</div>`).join('');
    $('#lookRows').querySelectorAll('.dot').forEach((b) => { b.onclick = () => { look[b.dataset.k] = +b.dataset.i; paint(); }; });
  };
  paint();
  $('#nick').value = trip.nick || who.nick || '';
  $('#makePass').onclick = () => {
    const nick = $('#nick').value.replace(/[^A-Za-z0-9가-힣 ]/g, '').trim().slice(0, 8);
    if (!nick) { $('#nick').focus(); $('#nick').placeholder = '별명을 먼저 써 주세요'; return; }
    trip.nick = nick; trip.look = look; trip.issued = trip.issued || today(); save();
    openPass(1, () => openMap(), '⛵ 출발!');
  };
}

// ── 여권 ────────────────────────────────────────────
const STAMP_INK = ['#C8453B', '#4F7A3B', '#8A5A3B', '#B8862F', '#A8475E', '#5E6B2F'];
const stampRot = (i) => [-8, 5, -3, 9, -6, 3, 7, -10][i % 8];
const PER_PAGE = 6, STAMP_PAGES = Math.ceil(T.WEEKS / PER_PAGE);
let page = 0, onPassClose = null;
function stampHtml(i, slam) {
  const p = PORTS[i], d = trip.stamps[p.id];
  if (!d) return `<div class="empty">${i + 1}주<br>?</div>`;
  if (p.home) return `<div class="stamp home${slam ? ' slam' : ''}" style="--r:${stampRot(i)}deg"><div class="t">세계 일주 완료</div><div class="f">${A.flagSvg('kr')}</div><div class="n">WORLD TRIP</div><div class="d">${esc(d)}</div></div>`;
  return `<div class="stamp${slam ? ' slam' : ''}" style="--c:${STAMP_INK[i % STAMP_INK.length]};--r:${stampRot(i)}deg"><div class="t">입국 ARRIVAL</div><div class="f">${A.flagSvg(p.id)}</div><div class="n">${esc(p.name)}</div><div class="d">${esc(p.portEn)} ${esc(d)}</div></div>`;
}
function pageHtml(n, slamIdx) {
  if (n === 0) return `<div class="page cover"><div class="frame"></div><div><div class="kr">생각 퍼즐 여권</div><div class="en">THINKING PUZZLE PASSPORT</div></div><div class="emb">${A.emblemSvg}</div><div class="cls">우리 반 세계 탐험대</div></div>`;
  if (n === 1) {
    const [l1, l2] = T.mrz(trip);
    return `<div class="page paper"><div class="ph"><span>여권 PASSPORT</span><span>종류 P · 발행 WLD</span></div>
    <div class="info"><div class="photo">${A.personSvg(trip.look)}</div><div>
      <div class="fl"><small>별명 / Nickname</small><b>${esc(trip.nick || '탐험대원')}</b></div>
      <div class="fl"><small>여권 번호 / Passport No.</small><b>${esc(trip.passNo)}</b></div>
      <div class="fl"><small>출발 항구 / Departure</small><b>부산 BUSAN</b></div>
      <div class="fl"><small>발급일 / Date of issue</small><b>${esc(trip.issued || today())}</b></div>
      <div class="fl"><small>만료일 / Date of expiry</small><b>세계 일주를 마칠 때까지</b></div>
    </div></div>
    <div class="fl"><small>받은 도장 / Stamps</small><b>${Object.keys(trip.stamps).length} / ${T.WEEKS}개 나라</b></div>
    <div class="sig">탐험대원 서명: 생각하는 힘으로 끝까지!</div>
    <div class="mrz">${esc(l1)}<br>${esc(l2)}</div></div>`;
  }
  const s = n - 2, from = s * PER_PAGE;
  let cells = '';
  for (let i = from; i < Math.min(T.WEEKS, from + PER_PAGE); i++) cells += `<div class="slot">${stampHtml(i, i === slamIdx)}</div>`;
  return `<div class="page paper"><div class="ph"><span>입국 도장 VISAS</span><span>${from + 1}~${Math.min(T.WEEKS, from + PER_PAGE)}주 · ${n + 1}쪽</span></div><div class="stamps">${cells}</div></div>`;
}
function renderPass(slamIdx = -1) {
  $('#book').innerHTML = pageHtml(page, slamIdx);
  $('#pNum').textContent = `${page + 1} / ${STAMP_PAGES + 2}`;
  $('#pPrev').disabled = page === 0; $('#pNext').disabled = page === STAMP_PAGES + 1;
}
function openPass(n = 0, onClose = null, closeLabel = '닫기', slamIdx = -1) {
  page = n; onPassClose = onClose; $('#pClose').textContent = closeLabel;
  renderPass(slamIdx); $('#pass').hidden = false;
}
$('#pPrev').onclick = () => { page = Math.max(0, page - 1); renderPass(); };
$('#pNext').onclick = () => { page = Math.min(STAMP_PAGES + 1, page + 1); renderPass(); };
$('#pClose').onclick = () => { $('#pass').hidden = true; const f = onPassClose; onPassClose = null; f?.(); };
$('#openPass').onclick = () => openPass(0);
$('#openPass2').onclick = () => openPass(0);

// ── 나라 ────────────────────────────────────────────
let landId = null;
function openLand(id) {
  landId = id; const i = T.portIndex(id), p = PORTS[i], L = LANDS[id];
  show('land');
  $('#landTitle').innerHTML = `${i + 1}주 · ${esc(p.name)} <span class="hello">${esc(L.hello)}${L.helloSay !== L.hello ? ` (${esc(L.helloSay)})` : ''}</span>`;
  $('#lmkArt').innerHTML = A.landmarkSvg(id);
  $('#lmkCap').textContent = '🏛️ ' + L.landmark;
  $('#feats').style.setProperty('--n', String(1 + L.feats.length));
  $('#feats').innerHTML = `<div class="feat">${A.flagSvg(id)}<div style="margin-top:4px">국기</div></div>` + L.feats.map((f) => `<div class="feat">${A.featSvg(f)}<div>${esc(f)}</div></div>`).join('');
  $('#feats').querySelector('.feat svg').style.cssText = 'width:80%;max-width:120px;border:2px solid #E6D6B8;border-radius:4px;margin-top:10px';
  $('#story').textContent = L.story;
  $('#puzzles').innerHTML = PUZZLE_KINDS.map((k) => `<button class="pz${trip.done[id]?.[k.id] ? ' done' : ''}" data-k="${k.id}"><div class="ic">${k.icon}</div><div class="k">${k.name}</div><div class="t">${esc(L.puzzles[k.id].title)}</div></button>`).join('');
  $('#puzzles').querySelectorAll('.pz').forEach((b) => { b.onclick = () => openPuzzle(id, b.dataset.k); });
  const n = T.solvedCount(trip, id);
  $('#prog').textContent = trip.stamps[id] ? `✅ 여권에 ${p.name} 도장을 받았어요! 퍼즐은 몇 번이든 다시 할 수 있어요.` : `퍼즐 ${n}/4 · 4개를 다 풀면 여권에 국기 도장을 쾅!`;
}
$('#backMap').onclick = () => openMap();
$('#backLand').onclick = () => { cleanup?.(); openLand(landId); };

// ── 퍼즐 공통 ───────────────────────────────────────
let cleanup = null;
function openPuzzle(id, kind) {
  cleanup?.(); cleanup = null;
  const L = LANDS[id], P = L.puzzles[kind], k = PUZZLE_KINDS.find((x) => x.id === kind);
  show('puz');
  $('#puzTitle').textContent = `${k.icon} ${P.title}`;
  $('#puzSay').textContent = P.say;
  $('#puzExtra').innerHTML = ''; $('#stage').innerHTML = ''; $('#msg').textContent = ''; $('#tools').innerHTML = '';
  const win = () => cleared(id, kind);
  ({ tangram: tangram, board: board, slide: slide, number: number })[kind](P, L, win);
}
// 💡 힌트: 퍼즐마다 1번만. 쓰면 단추가 꺼져요
function oneHint(fn) {
  const b = tool('💡 힌트 (1번)', () => { if (fn() !== false) { b.disabled = true; b.textContent = '💡 힌트 다 썼어요'; } }, 'hint');
  return b;
}
function tool(label, fn, cls = '') { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; $('#tools').appendChild(b); return b; }
function svgPoint(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
function cleared(id, kind) {
  const { first, stamped } = T.solve(trip, id, kind, today()); save();
  if (first) addStars(who, 2);
  const i = T.portIndex(id), p = PORTS[i];
  const after = () => {
    if (!stamped) { openLand(id); return; }
    // 도장 쾅!
    openPass(2 + Math.floor(i / PER_PAGE), () => afterStamp(i), '좋아요!', i);
  };
  setTimeout(() => popup(`<div class="big">🎉 해냈어요!</div><p>${first ? '⭐ 별 2개를 받았어요.' : '다시 풀어도 멋져요!'}</p>${stamped ? `<p>퍼즐 4개를 다 풀었어요.<br>여권에 <b>${esc(p.name)}</b> 국기 도장을 찍어요!</p>` : `<p>퍼즐 ${T.solvedCount(trip, id)}/4</p>`}`, [{ label: stamped ? '🛂 도장 받기' : '나라로 돌아가기', cls: 'go', go: after }]), 450);
}
function afterStamp(i) {
  const next = i + 1;
  if (next < T.WEEKS && next < week) {
    popup(`<div class="big">⛵ 출항!</div><p>다음 나라 <b>${esc(PORTS[next].name)}</b>(으)로 가요.</p>`, [{ label: '⛵ 배 타고 가기', cls: 'go', go: () => { openMap(); placeShip(...portXY(i)); sail(i, next, () => drawMap()); } }]);
  } else if (next >= T.WEEKS) {
    popup('<div class="big">🌏 세계 일주 완료!</div><p>30개 나라를 다 돌았어요. 정말 대단해요!</p>', [{ label: '지도 보기', cls: 'go', go: openMap }]);
  } else {
    popup(`<div class="big">⚓ 항구에서 쉬어요</div><p>다음 수업이 끝나면 배가 <b>${esc(PORTS[next].name)}</b>(으)로 출항해요.</p>`, [{ label: '지도 보기', cls: 'go', go: openMap }]);
  }
}

// ── 🔺 조각 맞추기 ──────────────────────────────────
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
  // 선 없는 판은 그림자 하나로 보이게(겹치는 줄이 안 보이게 묶음 전체를 옅게)
  const sil = `<g opacity="${P.lines ? 1 : 0.28}">` + slots.map((s) => `<polygon points="${s.p.map((v) => v.join(',')).join(' ')}" fill="${P.lines ? '#D8C8AC' : '#8A6F57'}" stroke="${P.lines ? '#FFFBF2' : '#8A6F57'}" stroke-width="${P.lines ? 0.06 : 0.04}" stroke-linejoin="round"/>`).join('') + '</g>';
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
    const hit = T.snapTurn(pc, slots);   // 가까이 놓으면 알아서 돌아가서 쏙
    if (hit) { const [x, y] = T.centroid(slots[hit.slot].p); pc.angle = hit.angle; pc.cx = x; pc.cy = y; pc.slot = hit.slot; slots[hit.slot].by = i; }
    draw(i); drag = null;
    $('#msg').textContent = '';
    if (slots.every((x) => x.by != null)) { $('#msg').textContent = '딱 맞았어요!'; win(); }
  };
  svg.addEventListener('pointerdown', down); svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  $('#msg').textContent = '조각을 끌어서 맞는 자리 가까이에 놓으면 쏙 들어가요.';
  oneHint(() => {   // 조각 하나를 제자리에 넣어 줘요
    const free = slots.findIndex((s) => s.by == null); if (free < 0) return false;
    const i = pieces.findIndex((pc) => pc.slot < 0 && pc.k === slots[free].k); if (i < 0) return false;
    const pc = pieces[i], target = T.centered(slots[free].p);
    pc.angle = [0, 45, 90, 135, 180, 225, 270, 315].find((d) => T.sameShape(T.rotate(pc.base, d), target)) ?? 0;
    [pc.cx, pc.cy] = T.centroid(slots[free].p); pc.slot = free; slots[free].by = i; g.appendChild(els[i]); draw(i);
    svg.querySelector('#hint').innerHTML = `<polygon points="${slots[free].p.map((v) => v.join(',')).join(' ')}" fill="none" stroke="#C8453B" stroke-width=".12" stroke-dasharray=".2 .12"/>`;
    setTimeout(() => { const h = svg.querySelector('#hint'); if (h) h.innerHTML = ''; }, 2500);
    $('#msg').textContent = '💡 조각 하나를 제자리에 넣었어요. 나머지는 해 봐요!';
    if (slots.every((x) => x.by != null)) win();
  });
  tool('↺ 처음부터', () => openPuzzle(landId, 'tangram'));
}

// ── 🧱 판 채우기 ───────────────────────────────────
function board(P, L, win) {
  const cols = 3, n = P.pieces.length, cellW = 4.2, VW = Math.max(cols * cellW, P.w + 2), bx = (VW - P.w) / 2, by = 0.5;
  const trayY = by + P.h + 1, rows = Math.ceil(n / cols), VH = trayY + rows * cellW;
  const pieces = P.pieces.map((c, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    return { cells: T.normCells(c), home: [col * cellW + (VW - cols * cellW) / 2 + 0.6, trayY + row * cellW + 0.6], x: 0, y: 0, on: null, color: L.palette[i % L.palette.length] };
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
    // 쉽게: 지금 모양이 안 들어가면 돌려서 들어가는 모양을 찾아 줘요
    let c = p.cells;
    for (let k = 0; k < 4; k++, c = T.turnCells(c)) if (T.canPlace(P.w, P.h, used(), c, ox, oy)) { p.cells = c; p.on = [ox, oy]; p.x = bx + ox; p.y = by + oy; return true; }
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
  $('#msg').textContent = '조각을 판에 끌어다 놓으면 알아서 돌아가서 들어가요.';
  oneHint(() => {   // 답 속 조각 하나를 제자리에(겹치는 조각은 아래로 돌려보내요)
    const plan = T.boardSolution(P.w, P.h, P.pieces);
    const same = (p, s) => p.on && p.on[0] === s.ox && p.on[1] === s.oy && JSON.stringify(p.cells) === JSON.stringify(s.f);
    const step = plan.find((s) => !same(pieces[s.pi], s)); if (!step) return false;
    const p = pieces[step.pi]; p.cells = step.f.map((c) => c.slice()); p.on = null;
    const spot = new Set(step.f.map(([x, y]) => (x + step.ox) + ',' + (y + step.oy)));
    pieces.forEach((q, j) => { if (j !== step.pi && q.on && q.cells.some(([x, y]) => spot.has((x + q.on[0]) + ',' + (y + q.on[1])))) { q.on = null; [q.x, q.y] = q.home; draw(j); } });
    p.on = [step.ox, step.oy]; p.x = bx + step.ox; p.y = by + step.oy; g.appendChild(els[step.pi]); draw(step.pi);
    $('#msg').textContent = '💡 조각 하나를 제자리에 넣었어요. 나머지는 해 봐요!';
    if (used().size === P.w * P.h) win();
  });
  tool('↺ 처음부터', () => openPuzzle(landId, 'board'));
}

// ── ⛵ 배 빼내기 ───────────────────────────────────
function slide(P, L, win) {
  let boats = P.boats.map((b) => b.slice()), moves = 0, done = false;
  const best = T.slideBest(boats);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '-0.3 -0.3 7.6 6.6');
  let water = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) water += `<rect x="${c + 0.04}" y="${r + 0.04}" width=".92" height=".92" rx=".14" fill="#9FD0EE"/>`;
  svg.innerHTML = `<rect x="-0.2" y="-0.2" width="6.4" height="6.4" rx=".3" fill="#9C7A55"/>${water}
    <rect x="5.9" y="${T.EXIT_ROW + 0.04}" width="1.4" height=".92" fill="#9FD0EE"/><text x="6.65" y="${T.EXIT_ROW + 0.66}" font-size=".42" text-anchor="middle" fill="#4A3426">바다 ▶</text><g id="bts"></g>`;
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
      done = true; $('#msg').textContent = moves <= best ? `${moves}번 만에! 가장 짧은 길이에요 🌟` : `${moves}번 만에 바다로 나갔어요!`;
      els[0].style.transition = 'transform .8s ease-in'; els[0].setAttribute('transform', `translate(7.6 ${boats[0][0]})`);
      setTimeout(win, 700);
    }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  oneHint(() => {   // 지금 상태에서 먼저 움직일 배 하나를 알려 줘요
    if (done) return false;
    const mv = T.slideNext(boats); if (!mv) return false;
    const [r, c, len, d] = boats[mv.i], w = d === 'h' ? len : 1, h = d === 'v' ? len : 1;
    const ring = document.createElementNS(NS, 'rect');
    Object.entries({ x: c - 0.02, y: r - 0.02, width: w + 0.04, height: h + 0.04, rx: 0.32, fill: 'none', stroke: '#C8453B', 'stroke-width': 0.1, 'stroke-dasharray': '.22 .12' }).forEach(([k, v]) => ring.setAttribute(k, v));
    svg.appendChild(ring); setTimeout(() => ring.remove(), 3500);
    const n = Math.abs(mv.to - mv.from), dir = d === 'v' ? (mv.to > mv.from ? '아래로' : '위로') : (mv.to > mv.from ? '오른쪽으로' : '왼쪽으로');
    $('#msg').textContent = `💡 빨간 점선 배를 ${dir} ${n}칸 밀어 봐요.`;
  });
  tool('↺ 처음부터', () => openPuzzle(landId, 'slide'));
}

// ── 🔢 숫자 추리 ───────────────────────────────────
function number(P, L, win) {
  let round = 1, cur = T.makeRound(P.max), busy = false;
  const cols = P.max <= 9 ? 3 : 4;
  const draw = () => {
    $('#puzExtra').innerHTML = `<div class="round">${round} / ${P.rounds}판</div><div class="clues">${cur.clues.map((c, i) => `<div class="clue" data-c="${i}">🔎 ${esc(c.txt)}</div>`).join('')}</div>`;
    $('#stage').innerHTML = `<div class="items" style="grid-template-columns:repeat(${cols},1fr);width:min(${cols * 120}px,100%)">${Array.from({ length: P.max }, (_, i) => `<button class="item" data-n="${i + 1}" aria-label="${i + 1}번 ${esc(P.item)}">${A.itemSvg(P.icon, i + 1)}</button>`).join('')}</div>`;
    $('#stage').querySelectorAll('.item').forEach((b) => { b.onclick = () => pick(+b.dataset.n, b); });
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
    $('#msg').textContent = round < P.rounds ? '찾았어요! 다음 판으로 가요.' : `${P.rounds}판 모두 찾았어요!`;
    setTimeout(() => { busy = false; if (round >= P.rounds) { win(); return; } round++; cur = T.makeRound(P.max); draw(); }, 1000);
  };
  oneHint(() => {   // 첫 번째 단서에 안 맞는 것을 다 지워 줘요
    if (busy) return false;
    $('#stage').querySelectorAll('.item').forEach((b) => { if (!T.clueOk(cur.clues[0], +b.dataset.n)) b.classList.add('no'); });
    $('#puzExtra').querySelector('[data-c="0"]').classList.add('bad');
    $('#msg').textContent = `💡 "${cur.clues[0].txt.replace(/ \(.*\)/, '')}"에 안 맞는 ${P.item}를 지웠어요.`;
  });
  draw();
}

// ── 시작 ────────────────────────────────────────────
async function start() {
  await Promise.race([cloudReady(who), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  trip = read(TRIP_KEY, null);
  if (!trip || trip.v !== 1) trip = T.freshTrip('', Math.random, '');
  trip.done = trip.done || {}; trip.stamps = trip.stamps || {};
  week = Math.max(1, Math.min(T.WEEKS, Number(read(WEEK_KEY, 1)) || 1));
  if (!trip.nick) openLogin(); else openMap();
}
$('#wkMinus').onclick = () => { week = Math.max(1, week - 1); write(WEEK_KEY, week); openMap(); };
$('#wkPlus').onclick = () => {
  const prevShip = T.shipAt(trip, week);
  week = Math.min(T.WEEKS, week + 1); write(WEEK_KEY, week); openMap();
  const ship = T.shipAt(trip, week);
  if (ship !== prevShip) { placeShip(...portXY(prevShip)); sail(prevShip, ship, () => drawMap()); }
};
$('#resetTrip').onclick = () => popup('<p>여행 기록을 지우고 처음부터 할까요?<br>(샘플 확인용)</p>', [{ label: '지우기', cls: 'go', go: () => { trip = T.freshTrip('', Math.random, ''); save(); write(WEEK_KEY, 1); week = 1; openLogin(); } }, { label: '아니요' }]);
start();
