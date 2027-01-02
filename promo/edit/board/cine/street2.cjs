// 겨울 골목 음악 가게: 「이 음표, 무슨 음?」 호떡 두 개만 더 팔면 별 3개. 계이름 두 개를 읽고, 타기 직전에 뒤집어요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/street2.json`)).d; } catch { return [3.2, 1.8, 2.6, 2.4, 2.2, 2.6]; } })();
// 3단계 굽는 시간 4.6초, 노릇한 시간 3.24초(앱 그대로)
const L = [D[0] + 2.4, D[1] + 0.9, D[2] + 2.4, D[3] + 0.4, D[4] + 1.3, D[5] + 0.9], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, end] = T;
const COOK = 4.6, GOLD = 3.24, P = { n1: a + 0.15, n2: c + 0.15 }; P.f1 = d + 0.9; P.f2 = Math.max(P.n2 + COOK + 0.25, P.f1 + 0.8); // 첫 호떡은 타기 0.35초 전에 뒤집어요(장면을 건너뛴 만큼 굽는 시간도 건너뛰어요)
const H = !!process.env.WIDE, sh = H ? -2.0 : 0, s0 = [-2.0 + sh, 1.6, 1.2], s1 = [-0.83 + sh, 1.6, 1.2];
const wide = H ? [[-1.6, 4.4, 8.6], [-1.6, 1.6, -0.6], 44] : [[-0.9, 5.4, 8.6], [-0.9, 1.0, -0.6], 49], cam = [
  [0, [-1.8 + sh * 0.5, 2.7, 3.6], [-1.8 + sh * 0.5, 1.6, -1.9], 48], [1.0, [-1.6 + sh * 0.5, 3.1, 4.8], [-1.5 + sh * 0.5, 1.5, -1.8], 48, 'lin'], [2.0, ...wide, ''], [a - 0.05, [wide[0][0], wide[0][1] * 0.96, wide[0][2] * 0.95], wide[1], wide[2], 'lin'],
  [a, [-1.5 + sh, 4.3, 6.2], [-1.8 + sh, 1.3, 0], 48, 'cut'], [b - 0.05, [-1.8 + sh, 3.9, 5.4], [-1.9 + sh, 1.3, 0.1], 47, 'lin'],
  [b, [0.2 + sh * 0.5, 3.1, 4.6], [-0.7 + sh * 0.5, 1.3, -1.9], 48, 'cut'], [c - 0.05, [0 + sh * 0.5, 3.0, 4.0], [-0.8 + sh * 0.5, 1.3, -1.9], 46, 'lin'],
  [c, [-1.0 + sh, 4.2, 6.0], [-1.4 + sh, 1.3, 0], 48, 'cut'], [d - 0.05, [-1.5 + sh, 3.5, 5.0], [-1.6 + sh, 1.4, 0.3], 45, 'lin'],
  [d, [-1.6 + sh, 3.1, 5.2], [s0[0] + 0.1, 1.85, 0.5], 46, 'cut'], [P.f1 - 0.05, [-1.6 + sh, 2.9, 4.7], [s0[0] + 0.1, 1.85, 0.6], 45, 'lin'], [P.f1 + 0.5, [0.8 + sh * 0.6, 4.6, 7.8], [0.8 + sh * 0.6, 1.5, 0.2], 50, ''], [e - 0.05, [0.9 + sh * 0.6, 4.4, 7.4], [0.9 + sh * 0.6, 1.5, 0.2], 50, 'lin'],
  [e, [-0.9 + sh * 0.7, 3.4, 5.8], [-0.9 + sh * 0.7, 1.9, -1.2], 48, 'cut'], [end + 3, [-0.9 + sh * 0.7, 4.0, 8.8], [-0.9 + sh * 0.7, 2.3, -1.4], 50, 'out'],
], small = process.env.DRAFT ? 0.5 : 1;
module.exports = { T, P, key: { T, ...P }, name: H ? 'street2h' : 'street2', url: 'games/music-street/', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#street3d', view: '__ms.view', hide: 'body > *:not(:has(#street3d)), #play *:not(#street3d):not(:has(#street3d)), .arena *:not(canvas)', ready: () => !!window.__ms?.view && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { document.querySelector('.shop[data-shop="hotteok"]').click(); document.getElementById('unlockAll').click(); document.querySelectorAll('.lv')[2].click(); });
    for (let i = 0; i < 200 && !(await A.ev(() => __ms.ready)); i++) { await A.warm(0.05); await new Promise((r) => setTimeout(r, 15)); }
    await A.ev(() => { const r = __ms.round; r.sold = 8; r.served = 8; r.elapsed = 20000; r.customers.forEach((c, i) => { c.qty = 1; c.note = ['sol', 'mi', 'do', 're'][i]; }); }); await A.ev(() => { const v = __ms.view, go = v.sync.bind(v); v.sync = (...a) => { go(...a); for (const p of [...v.people.values(), ...v.leaving]) if (p.tag) p.tag.visible = false; }; }); await A.warm(2.5);   // 주문 꼬리표는 제목과 겹쳐서 숨겨요
    console.log(await A.ev(() => JSON.stringify([__ms.round.cfg.stars, __ms.round.customers.map((c) => c.note), __ms.round.remainingMs])));
    const key = (n) => A.ev((n) => { document.querySelector(`.key[data-note="${n}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return __ms.round.slots.map((s) => s?.state || '-').join(); }, n);
    const flip = (i) => A.ev((i) => { const s = __ms.round.slots[i]; const was = s?.state; document.querySelector(`.slot[data-i="${i}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return `${was} 판매 ${__ms.round.sold}`; }, i);
    await A.to(P.n1); console.log(await key('sol')); await A.to(b); await A.ev((x) => { __ms.round.slots[0].t -= x; }, (P.f1 + 0.35 - (P.n1 + COOK + GOLD)) * 1000); await A.to(P.n2); console.log(await key('mi')); await A.to(P.f1); console.log(await flip(0)); await A.to(P.f2); console.log(await flip(1));
    await A.to(Math.max(e + 0.1, P.f2 + 0.4)); await A.ev(() => __ms.view.finale()); await A.to(end + 5);
  } };
