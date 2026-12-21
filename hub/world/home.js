// 🏠 아이 홈 — 이번 주 나라(특강은 계절) 맵 위에 세 갈래 문
import { Account } from '../account.js';
import { ensureLook } from '../look.js';
import { createWorld } from './scene3d.js';
import { today, myClass, paint, sayHello, SEASON_NAME } from './world.js';

const $ = (s) => document.querySelector(s);
const keep = (href) => { const u = new URL(href, location.href), q = new URLSearchParams(location.search); ['hub', 'class'].forEach((k) => q.get(k) && u.searchParams.set(k, q.get(k))); return u.href; };

const me = await Account.require({ app: '우리 배움 여행', guest: false });
const cls = await myClass();
const T = await today(cls);
paint(T.theme);
$('#loading').remove();
createWorld($('#map'), T.theme, { port: T.kind === 'regular' });
$('#who').textContent = me.loginId;
$('#buddy').setAttribute('code', await ensureLook(me));
$('#flag').innerHTML = T.theme.flag || '';
$('#place').innerHTML = T.kind === 'regular' ? `${T.week}주차 · ${T.theme.name}` : `${SEASON_NAME[T.season] || ''} 특강`;
$('#hello').innerHTML = `${T.theme.hello}<small>${T.kind === 'regular' ? T.theme.fact : (cls && cls.term) || T.theme.fact}</small>`;
$('#lessonTip').textContent = T.content.title;
['#dLesson', '#dPlaza', '#dMe'].forEach((id) => { $(id).href = keep($(id).getAttribute('href')); });
$('#hud').hidden = $('#hello').hidden = $('#doors').hidden = false;
sayHello('home');
