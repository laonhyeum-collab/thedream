// 공통 문제 카드 — 어느 게이트든 같은 모양(고르기·OX·빈칸·순서)
import { TYPE_KO, isRight, answerText, shuffle } from './bank.js';
export const MAP_EMOJI = { S: '🤖', G: '🚩', '*': '⭐', D: '🪑', L: '🗄️', '.': '' };
// 지도 문제 그림 칸(배움광장 퀴즈쇼 TV·아이 화면도 같이 써요)
export function mapGrid(map) {
  const m = el('div', 'qmap'); m.style.gridTemplateColumns = `repeat(${map[0].length}, 1fr)`;
  for (const row of map) for (const ch of row) m.append(el('span', ch === '.' ? 'cell' : 'cell on', MAP_EMOJI[ch] ?? ch));
  return m;
}
const CHIP = ['#FF7A6B', '#5DBB63', '#9B7BEA', '#34407A'];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// box 에 문제를 띄우고, 고르면 onAnswer({ right, value }) — 정답을 1초 보여 준 뒤 불러요
export function showCard(box, q, { no, total, onAnswer, delay = 1100 }) {
  box.replaceChildren(); box.hidden = false;
  const card = el('div', 'card'); card.setAttribute('role', 'group'); card.setAttribute('aria-label', `문제 ${no}`);
  const head = el('div', 'qh'); head.append(el('span', '', `문제 ${no}${total ? ` / ${total}` : ''} · ${TYPE_KO[q.type]}`), el('span', '', q.tag));
  const qt = el('div', 'q', q.q);
  card.append(head, qt);
  if (q.map) card.append(mapGrid(q.map));
  let done = false;
  const finish = (value, btn) => {
    if (done) return; done = true;
    const right = isRight(q, value);
    card.classList.add(right ? 'is-ok' : 'is-no');
    if (btn) btn.classList.add(right ? 'ok' : 'no');
    card.querySelectorAll('button,input').forEach((b) => { b.disabled = true; });
    const fb = el('div', 'fb ' + (right ? 'ok' : 'no'), right ? '⭕ 정답!' : `❌ 정답은 「${answerText(q)}」`);
    if (q.why) fb.append(el('small', '', q.why));
    card.append(fb);
    if (q.type === 'choice' && !right) card.querySelectorAll('.c')[q.answer]?.classList.add('ok');
    setTimeout(() => onAnswer({ right, value }), right ? delay : delay + 900);
  };
  if (q.type === 'choice') {
    const ch = el('div', 'ch');
    q.options.forEach((o, i) => { const b = el('button', 'c'); b.type = 'button'; const n = el('b', '', String(i + 1)); n.style.background = CHIP[i % 4]; b.append(n, el('span', '', o)); b.onclick = () => finish(i, b); ch.append(b); });
    card.append(ch);
  } else if (q.type === 'ox') {
    const ch = el('div', 'ch');
    for (const [v, t] of [[true, '⭕ 맞아요'], [false, '❌ 아니에요']]) { const b = el('button', 'c big', t); b.type = 'button'; b.onclick = () => finish(v, b); ch.append(b); }
    card.append(ch);
  } else if (q.type === 'blank') {
    const f = el('form', 'blank'); const inp = el('input'); inp.type = 'text'; inp.placeholder = '여기에 써요'; inp.setAttribute('aria-label', '빈칸 답'); inp.autocomplete = 'off';
    const b = el('button', 'btn go', '확인'); b.type = 'submit';
    f.append(inp, b); f.onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) finish(inp.value, null); };
    card.append(f); setTimeout(() => inp.focus(), 50);
  } else if (q.type === 'order') {
    const picked = [], left = el('div', 'ch'), line = el('div', 'order', '');
    for (const it of shuffle(q.items)) { const b = el('button', 'c', it); b.type = 'button'; b.onclick = () => { picked.push(it); b.disabled = true; line.textContent = picked.join(' → '); if (picked.length === q.items.length) finish(picked, null); }; left.append(b); }
    card.append(line, left);
  }
  box.append(card);
  card.querySelector('button')?.focus?.();
  return { answer: (v) => finish(v, null) };
}
