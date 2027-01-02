// 낱말 짓는 집: 「남은 여섯 장, 낱말 두 개!」 로봇이 12 대 9로 앞선 마지막 10초에, 한 장도 안 남기고 뒤집어요
const fs = require('fs'), D = (() => { try { return JSON.parse(fs.readFileSync(`${process.env.S}/work/voice/word2.json`)).d; } catch { return [3.2, 2.4, 2.2, 2.6, 2.0, 3.0]; } })();
const L = [D[0] + 2.4, D[1] + 0.5, D[2] + 1.2, D[3] + 0.3, D[4] + 1.0, D[5] + 0.9], T = [0]; L.forEach((x) => T.push(+(T.at(-1) + x).toFixed(3))); const [, a, b, c, d, e, end] = T;
// 카드가 날아가는 때: 무·지·개, 비·행·기 (도착은 0.2초 뒤)
const q = (t0, t1) => [0, 1, 2].map((i) => +(t0 + (t1 - t0) * i).toFixed(3)), P = { w1: q(c - 1.45, c - 1.05), w2: q(e - 1.5, e - 1.1), all: e + 0.25 };
const H = !!process.env.WIDE, tray = [0, 0.4, 3.4], tv = [
  [0, [0, 9.4, 13.6], [0, 0.4, 1.0], 50], [0.9, [0, 10.4, 14.0], [0, 0.4, 0.6], 50, 'lin'], [1.9, [0, 15.4, 11.4], [0, 0, -3.2], 53, ''], [a - 0.05, [0, 14.8, 11.2], [0, 0, -3.1], 53, 'lin'],
  [a, [-1.4, 5.2, 4.2], [-0.2, 3.0, -10.4], 46, 'cut'], [b - 0.05, [1.2, 4.9, 3.2], [0.2, 3.0, -10.4], 46, 'lin'],
  [b, [0, 10.0, 13.2], [0, 0.2, 0.2], 50, 'cut'], [P.w1[0] - 0.1, [0, 9.7, 12.8], [0, 0.2, 0.1], 50, 'lin'], [P.w1[0] + 0.3, [0.9, 7.2, 2.0], [1.2, 0.3, -5.6], 50, ''], [c - 0.05, [1.4, 6.4, 1.0], [1.5, 0.3, -5.9], 50, 'lin'],
  [c, [0, 10.6, 13.4], [0, 0.2, -0.7], 50, 'cut'], [P.w2[0] - 0.05, [0, 9.4, 12.2], [0, 0.2, -0.3], 50, 'lin'], [P.w2[0] + 0.3, [1.2, 7.0, 4.4], [1.4, 0.3, -3.3], 50, ''], [e - 0.05, [1.4, 6.0, 3.2], [1.5, 0.3, -3.6], 48, 'lin'],
  [e, [0, 9.0, 7.0], [0, 0.4, -3.6], 53, 'cut'], [end + 3, [0, 12.6, 9.6], [0, 1.9, -4.4], 54, 'out'],
], all = [[-3.2, 10.4, 11.6], [-3.2, 0.3, -1.4], 42], wd = [   // 가로: 카드 상자가 판 오른쪽에 있어요. 왼쪽은 제목 자리
  [0, [-2.4, 8.6, 8.8], [-2.4, 0.3, -0.5], 42], [0.9, [-2.6, 9.2, 9.6], [-2.7, 0.3, -0.7], 42, 'lin'], [1.9, ...all, ''], [a - 0.05, [-3.2, 10.0, 11.0], [-3.2, 0.3, -1.4], 42, 'lin'],
  [a, [-2.9, 4.2, 6.4], [-2.9, 2.0, -8], 42, 'cut'], [b - 0.05, [-2.3, 4.0, 5.6], [-2.7, 2.0, -8], 42, 'lin'],
  [b, [-2.8, 9.4, 10.0], [-2.8, 0.3, -0.8], 42, 'cut'], [P.w1[0] - 0.1, [-2.8, 9.1, 9.6], [-2.8, 0.3, -0.8], 42, 'lin'], [P.w1[0] + 0.3, [-3.9, 6.2, 3.6], [-3.9, 0.3, -2.7], 42, ''], [c - 0.05, [-3.8, 5.8, 3.0], [-3.8, 0.3, -2.8], 42, 'lin'],
  [c, [-2.8, 9.4, 10.0], [-2.8, 0.3, -0.8], 42, 'cut'], [P.w2[0] - 0.05, [-2.7, 8.9, 9.3], [-2.7, 0.3, -0.7], 42, 'lin'], [P.w2[0] + 0.3, [-3.9, 6.2, 5.2], [-3.9, 0.3, -1.1], 42, ''], [e - 0.05, [-3.8, 5.8, 4.6], [-3.8, 0.3, -1.2], 42, 'lin'],
  [e, [-3.0, 7.6, 7.6], [-3.0, 0.5, -2.0], 42, 'cut'], [end + 3, [-3.0, 9.4, 11.4], [-3.0, 1.0, -2.6], 44, 'out'],
], cam = H ? wd : tv, small = process.env.DRAFT ? 0.5 : 1;
module.exports = { T, P, key: { T, ...P }, name: H ? 'word2h' : 'word2', url: 'games/word-house/?test', w: (H ? 1920 : 1080) * small, h: (H ? 1080 : 1920) * small, cam, cv: '#stage', view: '__g.view', hide: '#bar,#tags,#say,#start,#end,dialog', ready: () => !!window.__g?.view && document.fonts.status === 'loaded',
  run: async (A) => {
    await A.ev(() => { for (const [k, v] of [['mode', 'robot'], ['num', '3'], ['level', 'easy'], ['time', '300'], ['rounds', '1']]) document.querySelector(`#${k} [data-v="${v}"]`).click(); document.getElementById('go').click(); });
    for (let i = 0; i < 200 && (await A.ev(() => __g.phase)) !== 'play'; i++) { await A.warm(0.04); await new Promise((r) => setTimeout(r, 30)); }
    await A.ev((left) => { const N = 36, mk = (tiles, list) => { const b = { tiles: [...tiles], cells: Array.from({ length: N }, () => []), pics: [] }; for (const [s, w] of list) { [...w].forEach((ch, k) => b.cells[s + k].push(b.tiles.findIndex((x, t) => x === ch && !b.cells.some((c) => c.includes(t))))); } return b; };
      // 나: 두 글자 낱말 셋(9점)을 지어 둔 판. 로봇은 쉬움에서 낱말 두 개까지 지어요(12점, 9점)
      const B = [mk('지우기무산린로행개켓비기', [[12, '우산'], [0, '기린'], [24, '로켓']]), mk('축햄구거공버나사포비자도', [[12, '햄버거'], [0, '축구공']]), mk('악어다람쥐당근열쇠자동차', [[12, '자동차'], [0, '당근']])]; B[0].pics = ['우산', '기린', '로켓', '무지개', '비행기'];
      __g.boards = B; __g.view.deal(B); [0, 1, 2].forEach((i) => __g.refresh(i)); __g.view.pick(0, 3); __g.spent = 0; __g.left = left; window.__sc = () => [0, 1, 2].map((i) => __g.score(i).pt); }, (e + 1.5 + 1.4) * 1000);   // 남은 시간은 마지막 글자 뒤 1.5초에 끝나요
    await A.warm(1.4); console.log(await A.ev(() => JSON.stringify(__sc())));
    const put = (cell, ch) => A.ev(([cell, ch]) => { const b = __g.boards[0], t = b.tiles.findIndex((x, t) => x === ch && !b.cells.some((c) => c.includes(t))); document.querySelector(`.cell[data-i="0"][data-c="${cell}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); document.querySelector(`.bit[data-i="0"][data-t="${t}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); return __g.score(0).pt; }, [cell, ch]);
    for (const [i, ch] of [...'무지개'].entries()) { await A.to(P.w1[i]); console.log(await put(3 + i, ch)); }
    for (const [i, ch] of [...'비행기'].entries()) { await A.to(P.w2[i]); console.log(await put(15 + i, ch)); }
    await A.to(P.all); await A.ev(() => __g.view.party([0])); await A.to(end + 6); console.log(JSON.stringify(await A.ev(() => __sc())));
  } };
