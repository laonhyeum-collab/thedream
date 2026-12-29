// 🎡 놀이 고르기 창: 그림을 눌러 넣고 빼요. 종류별로 보거나 이름으로 찾아요. 반마다 20개까지
import { PLAYS, KINDS, MAX_PLAYS, playById, playsOf } from '../plays.js';
import { SITE_ROOT } from '../apps.js';
const pic = (id) => `<img alt="" loading="lazy" width="160" height="92" src="${SITE_ROOT}thumbs/${id}.jpg" data-t="${id}">`;
const fix = (box) => box.querySelectorAll('img[data-t]').forEach((i) => { i.onerror = () => { i.onerror = null; i.src = `${SITE_ROOT}site/thumbs/${i.dataset.t}.jpg`; }; });   // 배포 전에는 site/ 안에 있어요
// 반 카드에 보여 줄 한 줄: 지금 놀이터에 있는 것
export function playLine(c, season, esc) { const L = playsOf(c, season); return !L.length ? '놀이터를 닫아 두었어요' : `${L.slice(0, 4).map((a) => esc(a.name)).join(', ')}${L.length > 4 ? ` 그리고 ${L.length - 4}개 더` : ''}`; }
export function playPicker({ $, esc, act, save, label, classes }) {
  const box = $('#playBox'); let c = null, on = [], kind = 'all';
  const grid = () => {
    const q = $('#playFind').value.trim(), L = (kind === 'on' ? on.map(playById).filter(Boolean) : PLAYS.filter((a) => kind === 'all' || a.kind === kind)).filter((a) => !q || a.name.replace(/\s/g, '').includes(q.replace(/\s/g, '')));
    $('#playKinds').innerHTML = [['on', `고른 것 ${on.length}`], ['all', '모두'], ...KINDS].map(([k, n]) => `<button type="button" class="${k === kind ? 'on' : ''}" data-k="${k}" aria-pressed="${k === kind}">${n}</button>`).join('');
    $('#playGrid').innerHTML = L.map((a) => `<button type="button" class="play ${on.includes(a.id) ? 'on' : ''}" data-id="${a.id}" aria-pressed="${on.includes(a.id)}">${pic(a.id)}<b>${esc(a.name)}</b>${a.tv ? '<small>교실 화면용</small>' : a.season ? '<small>겨울</small>' : ''}</button>`).join('') || `<p class="hint">${kind === 'on' && !q ? '고른 놀이가 없어요. 이대로 저장하면 놀이터가 닫혀요' : '그런 놀이가 없어요'}</p>`; fix($('#playGrid'));
    $('#playSay').textContent = on.length >= MAX_PLAYS ? `${MAX_PLAYS}개를 모두 골랐어요` : `${on.length}개 골랐어요 (${MAX_PLAYS}개까지)`;
    $('#playKinds').querySelectorAll('button').forEach((b) => { b.onclick = () => { kind = b.dataset.k; $('#playFind').value = ''; grid(); $('#playGrid').scrollTop = 0; }; });
    $('#playGrid').querySelectorAll('.play').forEach((b) => { b.onclick = () => { const id = b.dataset.id; if (on.includes(id)) on = on.filter((x) => x !== id); else if (on.length >= MAX_PLAYS) { $('#playSay').textContent = `${MAX_PLAYS}개까지 고를 수 있어요. 하나를 빼고 골라 주세요`; return; } else on.push(id); const top = $('#playGrid').scrollTop; grid(); $('#playGrid').scrollTop = top; }; });
  };
  $('#playFind').oninput = () => { if (kind === 'on') kind = 'all'; grid(); };
  $('#playClose').onclick = () => box.close();
  $('#playNone').onclick = () => { on = []; kind = 'all'; grid(); };
  $('#playBasic').onclick = () => { on = playsOf({}, 'winter').map((a) => a.id); kind = 'on'; grid(); };
  const send = async (list) => { for (const x of list) await save(x, on); box.close(); };
  $('#playSave').onclick = (e) => act(e.target, () => send([c]), $('#playSay'));
  $('#playAll').onclick = (e) => { const L = classes(); if (confirm(`모든 반 ${L.length}곳의 놀이터를 지금 고른 ${on.length}개로 바꿀까요?`)) act(e.target, () => send(L), $('#playSay')); };
  return (cls, season) => { c = cls; on = playsOf(cls, season).map((a) => a.id); kind = 'all'; $('#playFind').value = ''; $('#playTitle').textContent = `${label(cls)} 놀이 고르기`; grid(); box.showModal(); $('#playGrid').scrollTop = 0; };
}
