// 과일 담기의 진행: 상자를 누르면 하나씩 담겨요 → 「드리기」를 누르면 하나씩 짚으며 세어 봐요
import { order, check, talk, tip, COUNT, FULL } from './fruit.js';
import { runShop } from './play-shop.js';
const FRUIT = {
  order, check, talk, tip, yum: ['최고예요!', '맛있겠다!', '고마워요!'], best: '소문난 과일 가게예요!',
  tasks: (C) => ({
    pick() {
      const { G, view, h } = C; let L = []; const say = h('p', 'big count'), show = () => { say.textContent = L.length ? [COUNT.slice(1, Math.min(6, L.length + 1)), COUNT.slice(6, L.length + 1)].map((w) => w.join(' ')).join('\n').trim() : '과일을 눌러서 담아요'; say.classList.toggle('none', !L.length); view.lay(L); b.disabled = !L.length; };
      const b = C.panel([say], '드리기', () => C.locked(() => { const r = check('pick', C.o, L.map((f) => f.userData.name)), end = G.safe(() => { if (r.ok) return C.good(r); C.bad(r); C.open(); }); if (r.other) { view.shy(L.filter((f) => f.userData.name !== C.o.want)); G.later(700, end); } else view.count(L, () => G.sfx.flip(), end); }));
      G.tap = (k) => { if (C.busy) return; if (k >= FULL) { const f = L.splice(k - FULL, 1)[0]; if (!f) return; view.back(f); } else { if (!(k < 3)) return; if (L.length >= FULL) { G.ar.say('상자가 꽉 찼어요'); return; } L.push(view.take(k)); } G.sfx.flip(); show(); };
      show();
    },
  }),
};
export const runFruit = (G) => runShop(G, FRUIT);
