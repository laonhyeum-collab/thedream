// 상자 쌓기의 진행: 물건을 누르면 탑 위로 올라가요. 공 모양은 굴러떨어져요
import { order, check, talk, tip } from './stack.js';
import { runShop } from './play-shop.js';
const STACK = {
  order, check, talk, tip, yum: ['최고예요!', '잘했어요!', '고마워요!'], best: '소문난 과일 가게예요!',
  tasks: (C) => ({
    stack() {
      const { G, view, h } = C, o = C.o, find = o.mode === 'find'; let L = [], roll = false; const say = h('p', 'big count'), start = find ? '같은 모양을 눌러요' : '물건을 눌러서 쌓아요';
      const show = () => { say.textContent = L.length ? (find ? `${L.length}개 골랐어요` : `${L.length}층`) : start; say.classList.toggle('none', !L.length); b.disabled = !L.length; if (find) view.choose(L); else view.tower(L); };
      const b = C.panel([say], '드리기', () => { if (roll) return; C.locked(() => { const r = check('stack', o, L), end = G.safe(() => { if (r.ok) return C.good(r); C.bad(r); C.open(); }); if (!find) view.floors(L, r.at, () => G.sfx.flip(), end); else if (r.ok) view.showOff(o, L, end); else end(); }); });
      G.tap = (k) => {
        if (C.busy || roll || !(k >= 0 && k < o.items.length)) return; const at = L.indexOf(k); G.sfx.flip();
        if (find) L = at < 0 ? [...L, k] : L.filter((x) => x !== k);
        else if (at >= 0) L = L.slice(0, at);   // 아래 것을 빼면 위의 것도 같이 내려와요
        else if (o.items[k].s === 'ball') { roll = true; view.rollOff(L, k, G.safe(() => { roll = false; })); G.ar.say('데굴데굴! 공 모양은 쌓을 수 없어요'); return; } else L = [...L, k];
        show();
      };
      show();
    },
  }),
};
export const runStack = (G) => runShop(G, STACK);
