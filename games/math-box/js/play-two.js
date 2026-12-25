// 두 바구니의 진행: 바구니를 누르면 과일이 하나씩 담겨요. 덧셈과 뺄셈은 수 카드를 고르고 과일로 세어 확인해요
import { order, check, talk, tip, line, SIDE, MAX } from './two.js';
import { runShop } from './play-shop.js';
const TWO = {
  order, check, talk, tip, yum: ['최고예요!', '잘했어요!', '고마워요!'], best: '소문난 과일 가게예요!',
  tasks: (C) => ({
    two() {
      const { G, view, h } = C, o = C.o; const say = h('p', 'big count');
      if (o.cards) {   // 수 카드 고르기 → 과일을 세어 확인
        let v = null; const show = () => { say.textContent = line(o, v); b.disabled = v === null; view.choose(o, v); };
        const b = C.panel([say], '세어 보기', () => C.locked(() => { const r = check('two', o, v); view.solve(o, () => G.sfx.flip(), G.safe(() => { if (r.ok) return C.good(r); C.bad(r); G.later(1300, () => { view.restore(o); v = null; C.open(); show(); }); })); }));
        G.tap = (k) => { if (C.busy || !(k >= 0 && k < o.cards.length)) return; v = o.cards[k]; G.sfx.flip(); show(); }; show(); return;
      }
      const L = view.bask, fixed = o.mode === 'join', show = () => { const [a, c] = L.map((l) => l.length), none = fixed ? !c : !a && !c; say.textContent = none ? '바구니를 눌러서 담아요' : `빨강 ${a}개 · 초록 ${c}개`; say.classList.toggle('none', none); view.lay(); b.disabled = fixed ? !c : view.pool.length > 0; };
      const b = C.panel([say], '드리기', () => C.locked(() => { const r = check('two', o, L.map((l) => l.length)), end = G.safe(() => { if (r.ok) return C.good(r); C.bad(r); C.open(); }); view.count(fixed, () => G.sfx.flip(), end); }));
      G.tap = (k) => {
        if (C.busy) return;
        if (k < 2) { if (fixed && !k) { G.ar.say(`${SIDE[1]}에 담아요`); return; } if (L[k].length >= MAX) { G.ar.say('바구니가 꽉 찼어요'); return; } if (!view.pool.length) { G.ar.say('다 담았어요. 과일을 누르면 다시 나와요'); return; } L[k].push(view.pool.pop()); }
        else { const f = view.fruits[k - 2], i = L.findIndex((l) => l.includes(f)); if (!f) return; if (i < 0) { G.ar.say('담을 바구니를 눌러요'); return; } if (fixed && !i) { G.ar.say(`${SIDE[0]}는 그대로 두어요`); return; } L[i].splice(L[i].indexOf(f), 1); view.pool.push(f); }
        G.sfx.flip(); show();
      };
      show();
    },
  }),
};
export const runTwo = (G) => runShop(G, TWO);
