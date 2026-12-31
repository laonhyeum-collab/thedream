// 📖 책 넘겨 보기 — 앱의 「책 보기」, 친구 책, 선생님 제출함(read.html), 우리 반 책장이 함께 써요
import { Stage, pageShot } from './stage3d.js';
import { COVERS, freshPage } from './book-logic.js';
import { ic } from './icons.js';
import { canRead, read, hush } from './sounds.js';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const coverHtml = (b, img = '') => `<div class="cover" style="--cv:${COVERS[b.color] || COVERS[0]}"><div class="cin"><h2>${esc(b.title || '제목을 써요')}</h2><div class="cpic">${img ? `<img src="${img}" alt="">` : ''}</div><p>글·그림 ${esc(b.nick || '별명')}</p></div></div>`;
/** 표지 그림을 채워요(하나씩 차례로 찍어요) */
export async function fillCover(el, b) { const u = await pageShot(b.cover, 480, 360, 0.78); const p = el.querySelector('.cpic'); if (u && p) p.innerHTML = `<img src="${u}" alt="">`; }
const PRAISE = ['이야기가 재미있어요', '움직임이 신나요', '무대가 멋져요', '말이 마음에 들어요', '또 읽고 싶어요'];
export class Reader {
  /** onAll: 끝까지 봤을 때 · praise(말): 친구 책이면 칭찬을 골라요 · onOut: 닫기 단추 */
  constructor(box, book, { onAll = () => {}, praise = null, onOut = null } = {}) {
    Object.assign(this, { box, book, onAll, praise, onOut, n: 0, last: book.pages.length + 1 }); box.innerHTML = `<div class="rd"><div class="rview"><div class="rstage"></div><div class="rcard" hidden></div><p class="rtext" hidden></p></div><nav class="rnav"><button class="btn" data-r="prev" aria-label="앞 쪽">${ic('prev')}</button><span class="rno" aria-live="polite"></span><button class="btn" data-r="say" aria-label="읽어 주기">${ic('read')}<b>읽어 주기</b></button><button class="btn" data-r="again" aria-label="다시 움직이기">${ic('undo')}<b>다시</b></button><button class="btn go" data-r="next" aria-label="다음 쪽">${ic('next')}</button>${onOut ? `<button class="btn" data-r="out">${ic('x')}<b>닫기</b></button>` : ''}</nav></div>`;
    this.$ = (q) => box.querySelector(q); this.stage = new Stage(this.$('.rstage'), {}); box.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => ({ prev: () => this.go(this.n - 1), next: () => this.go(this.n + 1), again: () => this.stage.play(), say: () => read(this.words()), out: () => { this.end(); onOut(); } }[b.dataset.r])(); }); this.go(0);
  }
  words() { const b = this.book; return this.n === 0 ? `${b.title || '제목 없는 책'}. 지은이 ${b.nick || '작가'}` : b.pages[this.n - 1]?.text || '이 쪽에는 글이 없어요'; }
  go(n) {
    n = Math.max(0, Math.min(this.last, n)); this.n = n; hush(); const b = this.book, page = n >= 1 && n < this.last ? b.pages[n - 1] : null, card = this.$('.rcard'), text = this.$('.rtext'); this.$('.rstage').style.visibility = page ? '' : 'hidden'; card.hidden = !!page; text.hidden = !page?.text; text.textContent = page?.text || '';
    if (page) { this.stage.show(page); this.stage.play(); } else { this.stage.stop?.(); if (n === 0) { card.innerHTML = coverHtml(b); fillCover(card, b); } else this.tail(card); }
    this.$('.rno').textContent = n === 0 ? '표지' : page ? `${n} / ${b.pages.length}쪽` : '끝'; this.$('[data-r=prev]').disabled = n === 0; this.$('[data-r=next]').disabled = n === this.last; this.$('[data-r=again]').hidden = !page; this.$('[data-r=say]').hidden = !canRead() || (!page?.text && n !== 0); if (n === this.last) this.onAll();
  }
  tail(card) {
    card.innerHTML = `<div class="rend"><h2>끝</h2><p>글·그림 ${esc(this.book.nick || '작가')}</p>${this.praise ? `<h3>작가에게 칭찬 한마디를 골라요</h3><div class="praise">${PRAISE.map((p) => `<button class="btn" type="button">${p}</button>`).join('')}</div>` : ''}</div>`;
    card.querySelectorAll('.praise button').forEach((b) => { b.onclick = () => { this.praise(b.textContent); card.querySelector('.rend').innerHTML = `<p class="bigsay">「${b.textContent}」</p><h3>${esc(this.book.nick || '작가')} 작가에게 큰 소리로 말해 줘요!</h3>`; }; });
  }
  end() { hush(); this.stage.end(); this.box.replaceChildren(); }
}
