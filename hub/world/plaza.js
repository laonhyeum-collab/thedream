// 🎈 자유시간 광장 — 정규 반은 이번 주 나라, 특강 반은 계절 배경. 선생님이 연 앱만 맵 위에 놓여요
import { Account } from '../account.js';
import { FREE_APPS, SITE_ROOT } from '../apps.js';
import { createWorld } from './scene3d.js';
import { today, myClass, paint, sayHello, SEASON_NAME } from './world.js';

const $ = (s) => document.querySelector(s);
await Account.require({ app: '자유시간 광장', guest: false });
const cls = await myClass();
const T = await today(cls);
paint(T.theme);
$('#loading').remove();

// 열린 앱: 선생님이 고른 것(없으면 모두). 계절 앱은 그 계절 특강에서만
const season = T.kind === 'special' ? T.season : '';
const open = FREE_APPS.filter((a) => (!cls || !cls.free || cls.free.includes(a.id)) && (!a.season || a.season === season));
const ring = open.map((a, i) => { const ang = Math.PI * (0.15 + (0.7 * i) / Math.max(1, open.length - 1)), r = 8; return { id: a.id, x: -Math.cos(ang) * r * 1.25, z: 2 + Math.sin(ang) * r * 0.55, app: a }; });
const W = createWorld($('#map'), T.theme, { spots: ring, dist: 42, still: true });
$('#flag').innerHTML = T.theme.flag || '';
$('#place').textContent = `자유시간 광장 · ${T.kind === 'regular' ? T.theme.name : (SEASON_NAME[T.season] || '') + ' 마을'}`;
$('#home').href = new URL('./' + location.search, location.href).href;
$('#hud').hidden = false;
sayHello('plaza');

const pins = ring.map((s) => {
  const b = Object.assign(document.createElement('a'), { className: 'pin', href: new URL(s.app.path, SITE_ROOT).href, textContent: `${s.app.emoji} ${s.app.name}` });
  $('#pins').append(b); return { b, s };
});
if (!pins.length) { const p = Object.assign(document.createElement('p'), { className: 'toast', textContent: '지금은 열린 앱이 없어요' }); document.body.append(p); }
W.onFrame(() => { for (const { b, s } of pins) { const p = W.spot(s.id); b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.style.visibility = p.back ? 'hidden' : 'visible'; } });
