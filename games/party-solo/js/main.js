// 블랙홀 탈출(html) · 사다리(html) — 랜덤뽑기 경주장의 그 게임 그대로. 색과 꾸밈 조금, 아이템만 달라요
import './items.js';
import './dress.js';
import './ladder-look.js';
import '../../random-race/js/app.js';
const $ = (s) => document.querySelector(s), game = globalThis.GAME || new URLSearchParams(location.search).get('game') || 'hole', open = () => $(`.map[data-map=${game}]`).click();
$('#back').hidden = true; $('#home').textContent = '처음으로'; $('#home').onclick = open; open(); document.documentElement.dataset.game = game;
