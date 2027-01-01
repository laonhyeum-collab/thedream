// 과일 저울의 진행: 누르면 시소에 올라가고 무거운 쪽이 내려가요 → 답을 골라요. 말랑 시소는 똑바를 때까지 한 마리씩 태워요
import { order, check, talk, tip, MAXPAL } from './seesaw.js';
import { runShop } from './play-shop.js';
const SEESAW = {
  order, check, talk, tip, yum: ['최고예요!', '잘했어요!', '고마워요!'], best: '무게 박사님이에요!',
  tasks: (C) => ({
    seesaw() {
      const { G, view, h } = C, o = C.o, say = h('p', 'big count');
      if (o.mode === 'ride') {
        const show = () => { const n = view.seat[1].length; say.textContent = n ? `${o.small} ${n}마리` : `${o.small}를 눌러서 태워요`; say.classList.toggle('none', !n); b.disabled = !n; };
        const b = C.panel([say], '똑바로 됐어요!', () => C.locked(() => view.settle(G.safe(() => { const r = check('seesaw', o, view.seat[1].length); if (r.ok) { view.level(); return view.count(() => G.sfx.flip(), G.safe(() => C.good(r))); } C.bad(r); C.open(); }))));
        G.tap = (k) => { if (C.busy) return; if (k === 'big') { G.ar.say(`${o.big}는 그대로 타고 있어요`.replace(/(곰|말|양)는/, '$1은')); return; } if (!(k >= 0 && k < MAXPAL)) return; if (!view.ride(k)) { G.ar.say(`${MAXPAL}마리까지 탈 수 있어요`); return; } G.sfx.flip(); show(); }; show(); return;
      }
      let v = -1; const think = o.mode === 'size', out = new Set(), list = h('div', 'opts'), opt = o.items.map((n, i) => { const e = G.btn('', n, () => { if (C.busy) return; v = i; G.sfx.flip(); show(); }); list.append(e); return e; });
      const show = () => {   // 시소에서 답이 아닌 것이 모두 가려져야 고를 수 있어요
        const on = view.seat.flat().length, ready = think || out.size === o.items.length - 1; say.textContent = think ? '먼저 생각해서 골라요' : ready ? '어느 것일까요? 골라요' : on < 2 ? '과일을 눌러 시소에 올려요' : '과일을 바꿔서 한 번 더 올려 봐요'; say.classList.add('none');
        opt.forEach((e, i) => { e.disabled = !ready; e.setAttribute('aria-pressed', String(i === v)); }); b.disabled = v < 0;
      };
      const b = C.panel([say, list], think ? '받침 치우기' : '이거예요!', () => C.locked(() => {
        const r = check('seesaw', o, v), end = G.safe(() => { if (r.ok) { view.win(o.ans); return C.good(r); } C.bad(r); const back = () => { v = -1; C.open(); show(); }; if (!think) return back(); C.hold(); G.later(2600, () => { view.prop(true); C.free(); back(); }); });
        if (think) { view.prop(false); G.later(1500, end); } else end();
      }));
      G.tap = (k) => {
        if (C.busy || !(k >= 0 && k < o.items.length)) return; if (think) { v = k; G.sfx.flip(); show(); return; }
        const r = view.put(k); if (r === 'full') { G.ar.say('올린 과일을 눌러 먼저 내려요'); return; } G.sfx.flip(); const on = view.seat.flat().sort((a, c) => a.userData.w - c.userData.w); if (on.length === 2) out.add(on[o.ask === 'heavy' ? 0 : 1].userData.k); show();
      };
      show();
    },
  }),
};
export const runSeesaw = (G) => runShop(G, SEESAW);
