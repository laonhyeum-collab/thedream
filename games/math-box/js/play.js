// 게임 셋을 같은 틀에 올려요: 무대와 판 만들기 · 차례 · 시간 · 끝내기. 게임마다 다른 진행은 play-*.js
import { Arena } from '../../../hub/3d/arena.js';
import { wake, setSound, dingSound, missSound, flipSound, endSound } from '../../../hub/3d/boardsound.js';
import { SEAT } from '../../../hub/3d/boardgame.js';
import { runLand } from './play-land.js';
import { runPath } from './play-path.js';
import { runScale } from './play-scale.js';
import { LandView } from './land-view.js';
import { PathView } from './path-view.js';
import { ScaleView } from './scale-view.js';
import { ShopView } from './shop-view.js';
import { runShop } from './play-shop.js';
import { FruitView } from './fruit-view.js';
import { runFruit } from './play-fruit.js';
import { StackView } from './stack-view.js';
import { runStack } from './play-stack.js';
import { TwoView } from './two-view.js';
import { runTwo } from './play-two.js';
import { SeesawView } from './seesaw-view.js';
import { runSeesaw } from './play-seesaw.js';
import { PackView, CartView } from './tens-view.js';
import { SkewerView } from './skewer-view.js';
import { OpeningView } from './opening-view.js';
import { runPack, runCart, runSkewer, runOpening } from './play-fruit1.js';
const STACK = [StackView, runStack, 'stack'], FRUIT = [FruitView, runFruit, 'fruit'], SHOP = [ShopView, runShop, 'shop'];   // 김밥집 게임은 가게 하나를 같이 써요
const KIND = { land: [LandView, runLand], path: [PathView, runPath], scale: [ScaleView, runScale], market: SHOP, cut: SHOP, share: SHOP, box: SHOP, clock: SHOP, slice: SHOP, pick: FRUIT, stack: STACK, two: [TwoView, runTwo], seesaw: [SeesawView, runSeesaw], pack: [PackView, runPack], delivery: [CartView, runCart], skewer: [SkewerView, runSkewer], opening: [OpeningView, runOpening] }, rigs = {}, host = document.getElementById('play');
let cur = null, sound = false; setSound(false);
const h = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
function rig(kind) {
  const key = KIND[kind][2] || kind; if (rigs[key]) return rigs[key]; const root = h('div'), canvas = h('canvas'), panel = h('div', 'panel'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', '3D 놀이판'); root.append(canvas, panel); host.append(root);
  const r = (rigs[key] = { root, canvas, panel }), view = (r.view = new KIND[kind][0](canvas)); r.ar = new Arena(root, canvas, { stop: () => { const q = cur?.cb.quit; stopPlay(); q?.(); }, sound: () => { sound = !sound; setSound(sound); wake(); for (const k in rigs) rigs[k].ar.paintSound(!sound); }, muted: () => !sound });
  view.after = () => { view.calm = r.ar.calm; r.ar.bloom(view.st); };
  const fit = () => { if (host.hidden || root.hidden) return; const W = root.clientWidth, H = root.clientHeight, p = panel.getBoundingClientRect(), on = p.width > 0, side = on && p.left > W * 0.45, L = r.ar.left.getBoundingClientRect(), B = r.ar.btns.getBoundingClientRect(), low = B.top > H / 2; view.pad = { l: 10, r: side ? W - p.left + 10 : 10, t: side && W > 900 ? Math.max(16, L.bottom * 0.55) : L.bottom + 6, b: Math.max(low ? H - B.top + 6 : 10, on && !side ? H - p.top + 8 : 0) }; };
  r.fit = fit; new ResizeObserver(fit).observe(panel); new ResizeObserver(fit).observe(r.ar.left); addEventListener('resize', fit); return r;
}
export function stopPlay() { if (!cur) return; cur.dead = true; cur.off.forEach((f) => f()); const r = cur.rig; r.view.on = false; r.panel.replaceChildren(); r.ar.close(); cur = null; }
export async function play(now, cb) {
  stopPlay(); wake(); document.querySelectorAll('main').forEach((m) => { m.hidden = true; }); host.hidden = false; scrollTo(0, 0);
  const kind = now.box.game, r = rig(kind); for (const k in rigs) rigs[k].root.hidden = rigs[k] !== r; r.panel.replaceChildren(); r.ar.open();
  const c = (cur = { cb, rig: r, dead: false, off: [] }), players = now.mode === 'solo' ? 1 : 2, bots = now.mode === 'robot' ? [1] : [];
  const G = {
    now, set: now.box.set[now.level], level: now.level, players, bots, view: r.view, ar: r.ar, panel: r.panel, canvas: r.canvas, h, upright: innerHeight > innerWidth,
    names: now.mode === 'friend' ? ['1번 친구', '2번 친구'] : ['나', '로봇'], sfx: { ding: dingSound, miss: missSound, flip: flipSound, end: endSound },
    get dead() { return c.dead; }, isBot: (i) => bots.includes(i),
    /** 그만두면 다음 일이 일어나지 않아요 */
    later: (ms, f) => { const t = setTimeout(() => { if (!c.dead) f(); }, ms); c.off.push(() => clearTimeout(t)); }, wait: (ms) => new Promise((ok) => G.later(ms, ok)), safe: (f) => (...a) => { if (!c.dead) f(...a); },
    on: (el, ev, f) => { el.addEventListener(ev, f); c.off.push(() => el.removeEventListener(ev, f)); },
    /** 판 내용 바꾸기 */
    put: (...list) => { r.panel.replaceChildren(...list); r.fit(); }, who: (i) => { const e = h('span', 'who', `${G.names[i]} 차례`); e.style.setProperty('--w', ['#B4322A', '#2F6E46'][i]); return e; },
    btn: (cls, text, f) => { const b = h('button', cls, text); b.addEventListener('click', f); return b; }, color: (i) => SEAT[i],
    rows: (v, turn) => r.ar.rows(G.names.slice(0, players).map((n, i) => [n, v[i], i === turn && players > 1])),
    mood: (i, how, s) => r.view.mood(i, how, s),
    /** 마지막 장면 → 결과 */
    finish: ({ shout, winner = -1, title, line, rows }) => { r.panel.replaceChildren(); r.fit(); r.ar.shout(shout); r.view.party(); endSound(); G.names.slice(0, players).forEach((_, i) => r.view.mood(i, winner < 0 || winner === i ? 'cheer' : 'idle', 6)); if (winner >= 0) r.ar.flash(SEAT[winner]); G.later(3200, () => { stopPlay(); host.hidden = true; cb.end({ title, line, rows }); }); },
  };
  r.view.on = true; KIND[kind][1](G); r.fit(); c.G = G; if (new URLSearchParams(location.search).has('test')) window.__g = G;
  if (!(await r.ar.count())) return; if (!c.dead) G.begin();
}
