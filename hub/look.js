// 🧒 내 캐릭터 — 아이가 직접 꾸미는 사람 캐릭터(사진·이름 없이 고른 번호만 저장해요)
//   코드 8자리: 피부 · 머리 모양 · 머리색 · 눈 · 입 · 옷 · 옷 색 · 소품   예) '01234560'
//   <kid-look code="01234560" size="64"></kid-look> 로 그려요. 만들기 창은 openMaker().
import { Account } from './account.js';

const SKIN = ['#FBE0CB', '#F3C7A5', '#E3AD84', '#C98D62', '#A06C48', '#714C33'];
const HAIRC = ['#2E2420', '#5B3A26', '#8A5A3C', '#D9A441', '#B5523B', '#E9E1D6'];
const TOPC = ['#D9604C', '#F08A3C', '#F2C14E', '#6FA35A', '#5FB3A1', '#F29BB0', '#9C6B4A', '#FFF3DC'];
const INK = '#4A3426';

export const PARTS = [
  { key: 'skin', name: '피부', n: SKIN.length, color: SKIN },
  { key: 'hair', name: '머리 모양', n: 6 },
  { key: 'hairColor', name: '머리색', n: HAIRC.length, color: HAIRC },
  { key: 'eyes', name: '눈', n: 4 },
  { key: 'mouth', name: '입', n: 4 },
  { key: 'top', name: '옷', n: 4 },
  { key: 'topColor', name: '옷 색', n: TOPC.length, color: TOPC },
  { key: 'acc', name: '소품', n: 5 },
];
const pick = (code, i) => Math.min(PARTS[i].n - 1, Number(String(code || '')[i]) || 0);
export const validLook = (c) => /^[0-9]{8}$/.test(String(c || ''));
export const randomLook = () => PARTS.map((p) => Math.floor(Math.random() * p.n)).join('');

function shade(hex, k) {   // 색을 조금 어둡게(k<1)·밝게(k>1)
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

// 머리: [뒤쪽(얼굴 뒤), 앞쪽(앞머리)]
const HAIR = [
  ['', 'M21 47 Q19 14 50 13 Q81 14 79 47 Q73 29 61 27 Q51 34 39 27 Q28 31 21 47Z'],                                     // 짧은 머리
  ['M19 46 Q17 12 50 11 Q83 12 81 46 L81 66 Q73 71 68 62 L32 62 Q27 71 19 66Z', 'M22 45 Q22 17 50 16 Q78 17 78 45 Q70 31 50 31 Q30 31 22 45Z'],   // 단발
  ['M19 46 Q17 11 50 10 Q83 11 81 46 L83 95 Q67 101 64 82 L36 82 Q33 101 17 95Z', 'M22 47 Q20 15 50 15 Q80 17 78 47 Q67 25 44 30 Q31 34 22 47Z'], // 긴 머리
  ['<circle cx="17" cy="54" r="11"/><circle cx="83" cy="54" r="11"/>', 'M22 45 Q22 16 50 15 Q78 16 78 45 Q72 30 58 30 L50 24 L42 30 Q28 30 22 45Z'],   // 양갈래
  ['', [[23, 44], [24, 32], [31, 22], [41, 16], [52, 14], [63, 17], [72, 24], [77, 34], [77, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')],  // 곱슬
  ['<circle cx="50" cy="12" r="11"/>', 'M22 45 Q22 16 50 16 Q78 16 78 45 Q64 28 50 30 Q36 28 22 45Z'],                   // 올림 머리
];
const shape = (d, fill) => (!d ? '' : d.startsWith('<') ? `<g fill="${fill}">${d}</g>` : `<path d="${d}" fill="${fill}"/>`);

const EYES = [
  '<circle cx="40" cy="48" r="3.4"/><circle cx="60" cy="48" r="3.4"/>',
  '<g fill="none" stroke-width="2.6" stroke-linecap="round"><path d="M35.5 49.5 Q40 43.5 44.5 49.5"/><path d="M55.5 49.5 Q60 43.5 64.5 49.5"/></g>',
  '<circle cx="40" cy="48" r="4.8"/><circle cx="60" cy="48" r="4.8"/><g fill="#fff"><circle cx="41.6" cy="46.3" r="1.7"/><circle cx="61.6" cy="46.3" r="1.7"/></g>',
  '<circle cx="40" cy="48" r="3.4"/><path d="M55.5 48.5 Q60 44 64.5 48.5" fill="none" stroke-width="2.6" stroke-linecap="round"/>',
];
const MOUTH = [
  '<path d="M44 58 Q50 64 56 58" fill="none" stroke-width="2.4" stroke-linecap="round"/>',
  '<path d="M43 57 Q50 68 57 57Z" fill="#A8463A" stroke-width="1.6" stroke-linejoin="round"/><path d="M46.5 62.5 Q50 60.5 53.5 62.5 Q50 65.5 46.5 62.5Z" fill="#F08A7C" stroke="none"/>',
  '<ellipse cx="50" cy="60" rx="2.8" ry="3.4" fill="#A8463A" stroke-width="1.4"/>',
  '<path d="M43 57 L57 57 Q56 64 50 64 Q44 64 43 57Z" fill="#fff" stroke-width="1.8" stroke-linejoin="round"/>',
];

export function lookSvg(code) {
  const [s, h, hc, e, m, t, tc, a] = PARTS.map((_, i) => pick(code, i));
  const skin = SKIN[s], hair = HAIRC[hc], top = TOPC[tc], dark = shade(top, 0.82);
  const body = {
    0: `<path d="M28 116 Q28 78 50 75 Q72 78 72 116Z" fill="${top}"/><path d="M43 76 Q50 83 57 76" fill="none" stroke="${dark}" stroke-width="2.4"/>`,
    1: `<path d="M27 116 Q27 77 50 74 Q73 77 73 116Z" fill="${top}"/><path d="M36 78 Q50 90 64 78 Q58 74 50 74 Q42 74 36 78Z" fill="${dark}"/><g stroke="#FFF8EC" stroke-width="1.6" stroke-linecap="round"><path d="M45 84 V93"/><path d="M55 84 V93"/></g><rect x="40" y="99" width="20" height="9" rx="4" fill="${dark}"/>`,
    2: `<path d="M28 116 Q28 78 50 75 Q72 78 72 116Z" fill="#FFF8EC"/><rect x="36" y="90" width="28" height="26" rx="4" fill="${top}"/><g stroke="${top}" stroke-width="4" stroke-linecap="round"><path d="M38 92 L36 78"/><path d="M62 92 L64 78"/></g><g fill="${INK}"><circle cx="40" cy="95" r="1.6"/><circle cx="60" cy="95" r="1.6"/></g>`,
    3: `<path d="M24 116 Q33 80 50 75 Q67 80 76 116Z" fill="${top}"/><path d="M40 77 Q50 86 60 77 Q55 75 50 75 Q45 75 40 77Z" fill="#FFF8EC"/><path d="M30 104 Q50 108 70 104" fill="none" stroke="${dark}" stroke-width="2"/>`,
  }[t];
  const hands = `<g fill="${skin}" stroke="${INK}" stroke-width="1.4"><circle cx="27" cy="104" r="5"/><circle cx="73" cy="104" r="5"/></g>`;
  const [back, front] = HAIR[h];
  const acc = [
    '',
    `<g fill="rgba(255,255,255,.25)" stroke="${INK}" stroke-width="2"><circle cx="40" cy="48" r="7.5"/><circle cx="60" cy="48" r="7.5"/></g><path d="M47.5 47 Q50 45 52.5 47" fill="none" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M20 35 Q21 8 50 8 Q79 8 80 35Z" fill="${top}"/><path d="M18 35 Q50 29 88 37 Q84 42 76 39 Q50 35 20 39Z" fill="${dark}"/><circle cx="50" cy="9" r="3" fill="${dark}"/>`,
    `<g transform="translate(70 25)"><g fill="#F29BB0">${[0, 72, 144, 216, 288].map((d) => `<circle cx="${Math.cos(d * Math.PI / 180) * 4.4}" cy="${Math.sin(d * Math.PI / 180) * 4.4}" r="3.6"/>`).join('')}</g><circle r="2.8" fill="#F2C14E"/></g>`,
    `<path d="M21 46 Q21 10 50 10 Q79 10 79 46" fill="none" stroke="${INK}" stroke-width="4"/><rect x="14" y="40" width="10" height="16" rx="4" fill="${top}" stroke="${INK}" stroke-width="1.6"/><rect x="76" y="40" width="10" height="16" rx="4" fill="${top}" stroke="${INK}" stroke-width="1.6"/>`,
  ][a];
  return `<svg viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="내 캐릭터">
${shape(back, hair)}${body}${hands}
<g fill="${skin}"><circle cx="22" cy="49" r="5.5"/><circle cx="78" cy="49" r="5.5"/><circle cx="50" cy="45" r="28"/></g>
<g fill="#F4A3A0" opacity=".55"><ellipse cx="33" cy="56" rx="4.5" ry="3"/><ellipse cx="67" cy="56" rx="4.5" ry="3"/></g>
<g fill="${INK}" stroke="${INK}">${EYES[e]}${MOUTH[m]}</g>
${shape(front, hair)}${acc}</svg>`;
}

// <kid-look code="…" size="64">
class KidLook extends HTMLElement {
  static get observedAttributes() { return ['code', 'size']; }
  connectedCallback() { this.paint(); }
  attributeChangedCallback() { this.paint(); }
  paint() {
    const sz = Number(this.getAttribute('size')) || 64;
    this.style.display = 'inline-block'; this.style.width = sz + 'px'; this.style.height = Math.round(sz * 1.18) + 'px'; this.style.verticalAlign = 'middle';
    this.innerHTML = lookSvg(this.getAttribute('code') || '00000000').replace('<svg ', '<svg width="100%" height="100%" ');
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
const CSS = `
.lk-back{position:fixed;inset:0;z-index:50;background:rgba(74,52,38,.32);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:12px}
.lk{background:#FFF8EC;color:${INK};border:3px solid ${INK};border-radius:26px;box-shadow:0 6px 0 ${INK};width:min(780px,100%);max-height:96vh;overflow:auto;display:grid;grid-template-columns:220px 1fr;gap:16px;padding:18px;font-family:inherit}
.lk h2{margin:0 0 4px;font-size:28px;font-weight:400}.lk .soft{margin:0;color:#7A5C46;font-size:15px}
.lk .pv{display:flex;flex-direction:column;align-items:center;gap:10px;position:sticky;top:0}
.lk .pv .big{background:#fff;border:3px solid ${INK};border-radius:22px;padding:10px 18px}
.lk .row{margin:0 0 10px;background:#F3E4C9;border-radius:16px;padding:8px 10px}.lk .row b{display:block;font-size:15px;font-weight:400;margin-bottom:4px}
.lk .opts{display:flex;flex-wrap:wrap;gap:6px}
.lk .op{border:2px solid #E5D2B4;background:#fff;border-radius:14px;padding:2px;cursor:pointer;line-height:0}
.lk .op.on{border-color:${INK};box-shadow:0 3px 0 ${INK}}
.lk .sw{width:34px;height:34px;border-radius:10px;display:block}
.lk .btn{font:inherit;font-size:19px;min-height:52px;width:100%;border:3px solid ${INK};border-radius:16px;padding:8px 18px;background:#fff;color:${INK};box-shadow:0 4px 0 ${INK};cursor:pointer}
.lk .btn.go{background:#F2C14E}
@media (max-width:600px){.lk{grid-template-columns:1fr}.lk .pv{position:static}}`;
export function openMaker(me, start, { first = false } = {}) {
  return new Promise((done) => {
    if (!document.getElementById('lk-css')) { const st = document.createElement('style'); st.id = 'lk-css'; st.textContent = CSS; document.head.append(st); }
    let code = validLook(start) ? start : randomLook();
    const back = document.createElement('div'); back.className = 'lk-back';
    back.innerHTML = `<div class="lk" role="dialog" aria-label="내 캐릭터 만들기">
      <div class="pv"><h2>${first ? '내 캐릭터 만들기' : '내 캐릭터 바꾸기'}</h2><p class="soft">나를 닮게 골라 봐요</p>
        <div class="big"><kid-look id="lkBig" size="150"></kid-look></div>
        <button class="btn" id="lkDice">🎲 아무거나</button><button class="btn go" id="lkOk">다 만들었어요</button>
        ${first ? '' : '<button class="btn" id="lkNo">그대로 두기</button>'}<p class="soft" id="lkSay"></p></div>
      <div id="lkRows"></div></div>`;
    document.body.append(back);
    const set = (i, v) => { code = code.slice(0, i) + v + code.slice(i + 1); paint(); };
    function paint() {
      back.querySelector('#lkBig').setAttribute('code', code);
      back.querySelector('#lkRows').innerHTML = PARTS.map((p, i) => `<div class="row"><b>${p.name}</b><div class="opts">${Array.from({ length: p.n }, (_, v) => {
        const on = Number(code[i]) === v ? ' on' : '';
        const inner = p.color ? `<span class="sw" style="background:${p.color[v]}"></span>` : `<kid-look size="44" code="${code.slice(0, i) + v + code.slice(i + 1)}"></kid-look>`;
        return `<button class="op${on}" data-i="${i}" data-v="${v}" aria-label="${p.name} ${v + 1}">${inner}</button>`;
      }).join('')}</div></div>`).join('');
    }
    back.querySelector('#lkRows').addEventListener('click', (e) => { const b = e.target.closest('.op'); if (b) set(Number(b.dataset.i), b.dataset.v); });
    back.querySelector('#lkDice').onclick = () => { code = randomLook(); paint(); };
    const close = (v) => { back.remove(); done(v); };
    if (!first) back.querySelector('#lkNo').onclick = () => close(start || '');
    back.querySelector('#lkOk').onclick = async (ev) => {
      ev.target.disabled = true; back.querySelector('#lkSay').textContent = '저장하는 중…';
      try { await saveLook(me, code); close(code); }
      catch (e) { ev.target.disabled = false; back.querySelector('#lkSay').textContent = e.message; }
    };
    paint();
  });
}
