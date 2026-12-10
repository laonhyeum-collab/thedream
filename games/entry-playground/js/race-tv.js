// 🏁 함께 지식 레이스 — 선생님 TV 화면: 아이 캐릭터가 아래(출발)에서 위(결승)로 멀어지며 달려요
// 2초마다 새 순위가 와도 화면을 새로 만들지 않고 자리만 옮겨서, 달려가는 모습이 이어져 보여요.
import { kidSvg, lookFrom } from './kid-svg.js';

const W = 1000, H = 560, CX = W / 2, BY = 535, HY = -180, K = 1.2;   // 원근: 멀수록(위로) 작아져요
const MEDAL = ['🥇', '🥈', '🥉'];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// 땅 위 한 점(레인 가운데 x, 진행 t 0~1) → 화면 위치와 크기
function at(x, t) { const d = 1 + K * t; return { x: CX + (x - CX) / d, y: HY + (BY - HY) / d, s: 1 / d }; }

function trackSvg(n, lanes) {
  const L = 30, R = W - 30, pt = (x, t) => at(x, t);
  const poly = (pts) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  let g = `<polygon points="${poly([pt(L, 0), pt(R, 0), pt(R, 1.08), pt(L, 1.08)])}" fill="#E2BF86"/>`;
  for (let i = 0; i < n; i++) if (i % 2) g += `<polygon points="${poly([pt(L, i / n), pt(R, i / n), pt(R, (i + 1) / n), pt(L, (i + 1) / n)])}" fill="#D7B074"/>`;
  for (let i = 0; i <= lanes; i++) { const x = L + ((R - L) * i) / lanes, a = pt(x, 0), b = pt(x, 1.08); g += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#FFF6E2" stroke-width="${i === 0 || i === lanes ? 5 : 2}" opacity=".9"/>`; }
  for (let i = 1; i < n; i++) { const a = pt(L, i / n), b = pt(R, i / n), c = pt(L - 18, i / n); g += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#C99D5E" stroke-width="1.2" opacity=".55"/><text x="${c.x}" y="${c.y + 4}" font-size="${14 * c.s + 6}" text-anchor="middle" fill="#7A5A2C" font-weight="700">${i}</text>`; }
  // 출발선 · 체크무늬 결승선
  const s0 = pt(L, 0), s1 = pt(R, 0); g += `<line x1="${s0.x}" y1="${s0.y}" x2="${s1.x}" y2="${s1.y}" stroke="#fff" stroke-width="5"/>`;
  const cols = 24, rows = 2, t0 = 1, t1 = 1.05;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const xa = L + ((R - L) * c) / cols, xb = L + ((R - L) * (c + 1)) / cols, ta = t0 + ((t1 - t0) * r) / rows, tb = t0 + ((t1 - t0) * (r + 1)) / rows;
    g += `<polygon points="${poly([pt(xa, ta), pt(xb, ta), pt(xb, tb), pt(xa, tb)])}" fill="${(r + c) % 2 ? '#2B2B2B' : '#fff'}"/>`;
  }
  const f = pt(R + 10, 1.025); g += `<text x="${f.x + 6}" y="${f.y + 6}" font-size="18" fill="#3A2A1A" font-weight="900">🏁 결승</text>`;
  const st = pt(R + 10, 0); g += `<text x="${st.x - 4}" y="${st.y - 6}" font-size="16" fill="#7A5A2C" font-weight="900" text-anchor="end">출발</text>`;
  return `<svg class="rtrk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><rect width="${W}" height="${H}" fill="#9FD27A"/><rect width="${W}" height="${H * 0.18}" fill="#BFE39A"/>${g}</svg>`;
}

let cur = null;   // { gid, n, box, kids: Map(id → {node, pos, fin}), lanes, bannerShown }

export function paintRace(tv, room, S) {
  const n = room.qs ? room.qs.length : (S.qs || []).length;
  const rank = S.rank || [], fin = rank.filter((x) => x.fin).length;
  const pen = new Map(S.players.map((p) => [p.id, p.pen]));
  const looks = new Map(S.players.map((p) => [p.id, p.look]));
  const order = [...rank].sort((a, b) => String(a.n).localeCompare(String(b.n), 'ko'));   // 레인은 이름 순으로 고정
  const head = `🏁 도착 ${fin} / ${rank.length}명`;

  if (!cur || cur.gid !== room.gid || cur.lanes !== order.length || !tv.contains(cur.box)) {
    tv.replaceChildren();
    const h = el('div', 'tvh'); h.append(el('span', '', '🏁 함께 지식 레이스'), el('span', 'rhead', head)); tv.append(h);
    const box = el('div', 'rbox'); box.innerHTML = trackSvg(n, Math.max(1, order.length));
    tv.append(box);
    if (!order.length) box.append(el('p', 'rempty', '아이들이 들어오면 여기서 달리기 시작해요'));
    cur = { gid: room.gid, n, box, kids: new Map(), lanes: order.length, bannerShown: cur && cur.gid === room.gid ? cur.bannerShown : false };
  } else tv.querySelector('.rhead').textContent = head;

  const N = Math.max(1, order.length), laneW = (W - 60) / N;
  const kw = Math.min(84, laneW * 1.25);   // 캐릭터 폭(출발선 기준)
  order.forEach((x, i) => {
    let k = cur.kids.get(x.id);
    if (!k) {
      const node = el('div', 'runner');
      node.innerHTML = kidSvg(lookFrom(x.look || looks.get(x.id), x.id));
      const tag = el('div', 'rtag'); tag.append(el('span', 'rmed'), el('span', 'rnm', x.n)); node.prepend(tag);
      node.append(el('span', 'rfx'));
      cur.box.append(node);
      k = { node, pos: x.pos, fin: 0 };
      cur.kids.set(x.id, k);
      if (N > 10 && i % 2) node.classList.add('hi');   // 이름표가 겹치지 않게 한 칸씩 높이 엇갈려요
    }
    const t = Math.min(1.03, x.fin ? 1.03 : x.pos / Math.max(1, n));
    const p = at(30 + laneW * (i + 0.5), t);
    const nd = k.node;
    nd.style.left = `${(p.x / W) * 100}%`; nd.style.top = `${(p.y / H) * 100}%`;
    nd.style.width = `${(kw / W) * 100}%`; nd.style.setProperty('--s', p.s.toFixed(3)); nd.style.setProperty('--ts', (1 / Math.sqrt(p.s)).toFixed(3));
    nd.style.zIndex = String(200 - Math.round(t * 100));
    if (x.pos > k.pos && !x.fin) { nd.classList.remove('run'); void nd.offsetWidth; nd.classList.add('run'); clearTimeout(k.tm); k.tm = setTimeout(() => nd.classList.remove('run'), 1600); }
    k.pos = x.pos;
    nd.classList.toggle('pen', !!pen.get(x.id) && !x.fin);
    nd.classList.toggle('fin', !!x.fin);
    nd.classList.toggle('top3', !!x.fin && x.rank <= 3);
    nd.querySelector('.rmed').textContent = x.fin ? (MEDAL[x.rank - 1] || '🏁') + ' ' : '';
    nd.querySelector('.rfx').textContent = x.fin ? '🎉' : pen.get(x.id) ? '💫' : '';
  });

  if (fin > 0 && !cur.bannerShown) {
    cur.bannerShown = true;
    const first = rank.find((x) => x.fin && x.rank === 1);
    const b = el('div', 'rbanner', `🥇 ${first ? first.n : ''} 1등 도착!`);
    cur.box.append(b); setTimeout(() => b.remove(), 3500);
  }
}
export const leaveRace = () => { cur = null; };
