// 같은 화면 틀: 위 게이트 이름 · ⏱ 시간 · 진행 막대 · 몇 번째 · ⭐ 별
const $ = (s) => document.querySelector(s);
export function fmt(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
export function hud({ gate, icon, color }) {
  const top = $('#top');
  top.innerHTML = `<div class="pill gate" style="--g:${color}">${icon} ${gate}</div><div class="pill" id="hTime">⏱ 0:00</div><div class="bar" aria-hidden="true"><i id="hBar"></i></div><div class="pill" id="hCount">0 / 0</div><div class="pill"><span class="star">★</span> <span id="hStars">0</span></div>`;
  return {
    time(ms) { $('#hTime').textContent = '⏱ ' + fmt(ms); },
    progress(i, n) { $('#hCount').textContent = `${i} / ${n}`; $('#hBar').style.width = `${n ? (i / n) * 100 : 0}%`; },
    stars(v) { $('#hStars').textContent = v; },
  };
}
export function toast(text, ms = 1300) {
  const t = $('#toast'); t.textContent = text; t.hidden = false; t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, ms);
}
// 게임 월드 창 안에서 열렸으면 창을 닫고, 아니면 월드로
export function backToPlaza() {
  if (window.parent && window.parent !== window) { window.parent.postMessage({ type: 'island-close' }, location.origin); return; }
  // 새 탭으로 연 놀이: 이 탭을 닫으면 원래 배움섬 탭(로그인 그대로)으로 돌아가요. 닫히지 않으면 배움섬으로 이동
  if (window.opener || history.length <= 1) { try { window.close(); } catch { /* 닫기 막힘 */ } }
  setTimeout(() => { location.href = '../entry-playground/'; }, 250);
}
