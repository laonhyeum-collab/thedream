// 🤝 친구랑 한판! 화면: 누가 하나 고르기 → 화면 가득 경기 → 순위. 계산은 race.js · battle.js, 그림은 view3d.js(입체를 못 쓰면 view2d.js)
import { Arena } from '../../../../hub/3d/arena.js';
import { hasWebGL } from '../../../../hub/3d/stage.js';
import { kidPhoto } from '../../../../hub/3d/photo.js';
import { loadLook } from '../../../entry-playground/js/look.js';
import { DUELS, ITEMS, PLAYERS, isRace, trackKey, unpackGhost } from './kinds.js';
import { sound, beep, SFX } from '../sound.js';
import { josa } from '../parts.js';
import * as R from './race.js';
import * as B from './battle.js';
for (const f of ['../../../../hub/3d/arena.css?v=1224c', '../../duel.css?v=1229a']) { const h = new URL(f, import.meta.url).href; if (![...document.styleSheets].some((s) => s.href === h)) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: h })); }
const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
const btn = (txt, on, cls = '') => { const b = el('button', 'btn ' + cls, txt); b.type = 'button'; b.onclick = on; return b; };
// 서로 다른 아이 열두 명. 고른 모습은 이 창을 닫을 때까지 이어져요
const KIDS = [[1, 0, 0, -1, 1, 0], [0, 1, 0, 3, 3, 2], [2, 3, 1, -1, 2, 1], [1, 2, 0, -1, 0, 0], [0, 5, 0, 1, 3, 1], [3, 6, 1, 3, 1, 2], [2, 4, 0, 2, 2, 0], [4, 0, 1, 0, 0, 1], [0, 2, 0, 4, 3, 2], [1, 5, 1, -1, 2, 1], [3, 1, 0, 2, 0, 2], [0, 3, 0, 1, 1, 0]].map(([hair, style, skin, hat, top, bottom]) => ({ hair, style, skin, hat, top, bottom }));
const mine = () => { try { const a = JSON.parse(localStorage.getItem('entry-playground.auth') || 'null'); if (!a?.loginId || !localStorage.getItem(`entry-playground.look.${a.loginId}`)) return null; const { color, ...l } = loadLook(a.loginId); return l; } catch { return null; } };
let seats = null; const kidsNow = () => (seats ||= [mine() ? -1 : 0, 1, 2, 3]), lookOf = (k) => (k < 0 ? mine() || KIDS[0] : KIDS[k]);
const KEYS = [{ l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', x: 'KeyE' }, { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', x: 'Enter' }, { l: 'KeyJ', r: 'KeyL', u: 'KeyI', d: 'KeyK', x: 'KeyO' }, { l: 'Numpad4', r: 'Numpad6', u: 'Numpad8', d: 'Numpad5', x: 'Numpad0' }];
const SAY = [{ l: 'A', r: 'D', u: 'W', d: 'S', x: 'E' }, { l: '←', r: '→', u: '↑', d: '↓', x: 'Enter' }, { l: 'J', r: 'L', u: 'I', d: 'K', x: 'O' }, { l: '숫자판 4', r: '숫자판 6', u: '숫자판 8', d: '숫자판 5', x: '숫자판 0' }];
// 3~4명은 휴대폰에서만 막아요. 창 크기로 재면 배움섬 창 안의 태블릿·컴퓨터까지 막혀서, 기기 화면 크기로 봐요
const phone = () => Math.min(screen.width, screen.height) < 600, near = (x) => Math.round(x * 10) / 10;

export function mountDuel(box, g, { onEnd = () => {}, by = '' } = {}) {
  const D = DUELS[g.duel], race = isRace(g); let mode = 'bot', end = () => {}, dead = false;
  const lobby = () => {
    if (dead) return; const n = { bot: 1, ghost: 1 }[mode] || +mode, wrap = el('div', 'duel-lobby'), pic = el('img', 'duel-pic'); pic.src = new URL(`../../img/duel-${g.duel}.jpg`, import.meta.url).href; pic.alt = `${D.nm} 화면`; pic.width = 800; pic.height = 480;
    const how = el('p', 'duel-how', `${D.key}. ${race ? '먼저 도착하면 이겨요!' : '60초 동안 점수가 높으면 이겨요!'}`), items = el('p', 'duel-items', g.items.map((k) => `${ITEMS[k].em} ${ITEMS[k].nm}`).join('  '));
    const modes = el('div', 'duel-modes'); const add = (k, t, s, off) => { const b = el('button', '', ''); b.type = 'button'; b.append(el('b', '', t), el('small', '', s)); b.setAttribute('aria-pressed', String(mode === k)); b.disabled = !!off; b.onclick = () => { mode = k; lobby(); }; modes.append(b); };
    add('bot', '🤖 혼자 연습', '컴퓨터 친구와'); for (const k of [2, 3, 4]) add(String(k), `👥 ${k}명`, k > 2 && phone() ? '큰 화면에서만' : '한 화면에서 같이', k > 2 && phone()); if (race) add('ghost', '👻 그림자 경주', g.ghost ? `${by || '만든 친구'} ${near(g.ghost.t)}초` : '내 기록 남기기');
    const who = el('div', 'duel-who'); for (let i = 0; i < n; i++) {
      const c = el('div', 'duel-kid'), im = el('img'), turn = (s) => { const st = kidsNow(), used = st.slice(0, 4).filter((_, j) => j !== i); let k = st[i]; const lo = mine() ? -1 : 0; do { k += s; if (k >= KIDS.length) k = lo; if (k < lo) k = KIDS.length - 1; } while (used.includes(k)); st[i] = k; show(); }, show = () => kidPhoto(PLAYERS[i].c, lookOf(kidsNow()[i])).then((u) => { if (u) im.src = u; else im.hidden = true; });
      im.alt = `${PLAYERS[i].nm} 캐릭터`; im.width = 100; im.height = 118; show(); c.style.setProperty('--p', PLAYERS[i].c); const s = SAY[i], a = btn('◀', () => turn(-1), 'small'), b = btn('▶', () => turn(1), 'small'); a.setAttribute('aria-label', `${PLAYERS[i].nm} 앞 캐릭터`); b.setAttribute('aria-label', `${PLAYERS[i].nm} 다음 캐릭터`);
      const row = el('div', 'duel-pick'); row.append(a, im, b); const act = D.act ? ` · ${D.act} ${race ? s.u : s.x}` : ''; c.append(el('strong', '', n > 1 ? PLAYERS[i].nm : '나'), row, el('small', 'duel-key', g.duel === 'tap' ? `왼발 ${s.l} · 오른발 ${s.r} · 아이템 ${s.d}` : g.duel === 'freeze' ? `달리기 ${s.u} · 아이템 ${s.d}` : race ? `${s.l} ${s.r}${act} · 아이템 ${s.d}` : `${s.l} ${s.r} ${s.u} ${s.d}${act}`)); who.append(c);
    }
    const go = btn('출발!', () => { end = play(box, g, mode, { onEnd, by, again: lobby }); }, 'hot xl'); go.classList.add('duel-go'); wrap.append(pic, how, items, modes, who, go); box.replaceChildren(wrap);
  };
  lobby(); return () => { dead = true; end(); box.replaceChildren(); };
}

function play(box, g, mode, { onEnd, by, again }) {
  const D = DUELS[g.duel], race = isRace(g), human = { bot: 1, ghost: 1 }[mode] || +mode, solo = mode === 'ghost', n = mode === 'bot' ? 4 : human, C = race ? R : B, mk = () => (race ? R.setupRace(g, n, { solo, seed: Math.floor(Math.random() * 1e6) }) : B.setupBattle(g, n, { seed: Math.floor(Math.random() * 1e6) }));
  const st = kidsNow(), spare = KIDS.map((_, i) => i).filter((i) => !st.includes(i)), who = Array.from({ length: n }, (_, i) => ({ look: lookOf(i < human ? st[i] : spare[i]), name: i < human ? (human > 1 ? PLAYERS[i].nm : '나') : `${PLAYERS[i].nm} 친구` }));
  const pts = solo && g.ghost && g.ghost.k === trackKey(g) ? unpackGhost(g.ghost.p, R.W) : null; if (pts) who.push({ look: KIDS[11], name: `${by || '만든 친구'}의 그림자`.slice(0, 12), ghost: true });
  const root = el('section', 'duel'), cv = el('canvas'), lead = el('p', 'duel-song'); root.setAttribute('aria-label', D.nm); lead.hidden = true; root.append(cv, lead); document.body.append(root); const lock = document.body.style.overflow; document.body.style.overflow = 'hidden';
  let S = mk(), V = null, dead = false, raf = 0, last = 0, acc = 0, over = 0; const inp = [], bots = who.map(() => ({}));
  const quit = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); ar.close(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', clear); V?.dispose?.(); root.remove(); document.body.style.overflow = lock; };
  const ar = new Arena(root, cv, { stop: () => { quit(); again(); }, sound: () => { sound.on = !sound.on; const b = document.querySelector('#snd'); if (b) { b.textContent = sound.on ? '🔊' : '🔇'; b.setAttribute('aria-pressed', sound.on); } }, muted: () => !sound.on });
  // ── 누르는 것: 화면 단추 · 글쇠 ──
  const clear = () => { for (let i = 0; i < human; i++) inp[i] = { l: 0, r: 0, a: 0, x: 0, z: 0, k: {} }; root.querySelectorAll('.pad-b.on').forEach((b) => b.classList.remove('on')); root.querySelectorAll('.stick i').forEach((s) => { s.style.transform = ''; }); }; clear();
  const down = (i, k) => { const p = inp[i]; if (!p) return; if (k === 'item') p.item = 1; else { if (k === 'l') p.L = 1; if (k === 'r') p.R = 1; if (k === 'a') p.tap = 1; p[k] = 1; } }, up = (i, k) => { if (inp[i] && k !== 'item') inp[i][k] = 0; };
  const KM = {}; KEYS.slice(0, human).forEach((m, i) => { for (const [k, c] of Object.entries(m)) KM[c] = [i, k]; }); if (human === 1) { Object.assign(KM, Object.fromEntries(Object.entries(KEYS[1]).map(([k, c]) => [c, [0, k]]))); KM.Space = [0, race ? 'u' : 'x']; } else KM.Space = [0, 'x'];
  const key = (e, on) => { const q = KM[e.code]; if (!q || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || (e.target.closest?.('.ar-btns,.duel-end') && ['Space', 'Enter'].includes(e.code))) return; e.preventDefault(); if (on && e.repeat) return; const [i, k] = q; if (race) { const m = { l: 'l', r: 'r', u: 'a', d: 'item', x: 'item' }[k]; on ? down(i, m) : up(i, m); } else if (k === 'x') on ? down(i, 'a') : up(i, 'a'); else { const s = inp[i].k; s[k] = on ? 1 : 0; inp[i].x = (s.r || 0) - (s.l || 0); inp[i].z = (s.d || 0) - (s.u || 0); } };
  const kd = (e) => key(e, true), ku = (e) => key(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', clear);
  const pads = [], hold = (i, k, t, label, cls = '') => { const b = el('button', 'pad-b ' + cls, t); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', `${who[i].name} ${label}`); b.onpointerdown = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* 괜찮아요 */ } b.classList.add('on'); down(i, k); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); up(i, k); }; b.oncontextmenu = (e) => e.preventDefault(); return b; };
  const stick = (i) => { const s = el('div', 'stick'), k = el('i'); s.append(k); s.setAttribute('aria-label', `${who[i].name} 움직이기`); let id = null; const mv = (e) => { const r = s.getBoundingClientRect(), m = r.width / 2, dx = (e.clientX - r.left - m) / m, dz = (e.clientY - r.top - m) / m, l = Math.max(1, Math.hypot(dx, dz)); inp[i].x = dx / l; inp[i].z = dz / l; k.style.transform = `translate(${dx / l * m * 0.6}px, ${dz / l * m * 0.6}px)`; }; s.onpointerdown = (e) => { e.preventDefault(); id = e.pointerId; try { s.setPointerCapture(id); } catch { /* 괜찮아요 */ } mv(e); }; s.onpointermove = (e) => { if (e.pointerId === id) mv(e); }; s.onpointerup = s.onpointercancel = s.onlostpointercapture = () => { id = null; inp[i].x = inp[i].z = 0; k.style.transform = ''; }; return s; };
  root.classList.add(`p${human}`, race ? 'is-race' : 'is-battle');
  for (let i = 0; i < human; i++) {
    const a = el('div', `pads at${i} left`), b = el('div', `pads at${i} right`); for (const q of [a, b]) q.style.setProperty('--p', PLAYERS[i].c); const it = race ? hold(i, 'item', '·', '아이템', 'item') : null, ac = D.act ? hold(i, 'a', g.duel === 'sky' ? '위로' : D.act, D.act, 'act') : null;
    if (g.duel === 'tap') a.append(hold(i, 'l', '왼발', '왼발', 'foot'), hold(i, 'r', '오른발', '오른발', 'foot')); else if (g.duel === 'freeze') { /* 달리기 단추 하나 */ } else if (race) a.append(hold(i, 'l', '◀', '왼쪽'), hold(i, 'r', '▶', '오른쪽')); else a.append(stick(i));
    b.append(...[it, ac].filter(Boolean)); if (human > 1) { a.append(...b.children); root.append(a); } else root.append(...[a, b].filter((q) => q.children.length)); pads.push({ it });
  }
  // ── 순위판과 중계 ──
  const nm = (i) => who[i]?.name || '', V3 = { spin: '빙글빙글!', ice: '꽁꽁 얼었어요!', slow: '느려졌어요!', trip: ['run', 'stone'].includes(g.duel) ? '걸려 넘어졌어요!' : '쿵! 부딪쳤어요!', splash: '물에 풍덩!', bump: '쿵! 밀렸어요!' };
  const song = '무궁화꽃이피었습니다'; let sung = -1;
  function events(ev) {
    for (const e of ev) {
      V.event(e); const m = e.i < human;
      if (e.k === 'use') { ar.say(`${nm(e.i)} ${ITEMS[e.item].em} ${ITEMS[e.item].nm}!`, PLAYERS[e.i].c); if (m) SFX.star(); } else if (V3[e.k]) { ar.say(e.by >= 0 && e.by !== e.i ? `${josa(nm(e.by), '이/가')} ${josa(nm(e.i), '을/를')} 맞혔어요!` : `${nm(e.i)} ${V3[e.k]}`, PLAYERS[e.i].c); if (m || e.by < human) SFX.hurt(); if (m && human === 1) ar.flash('#E0523F'); } else if (e.k === 'block') { ar.say(`${nm(e.i)} 막았어요! 🛡️`, '#3E9B5F'); if (m) beep(900, 0.12, 'sine'); }
      else if (e.k === 'swap') ar.say(`${josa(nm(e.i), '과/와')} ${nm(e.by)} 자리가 바뀌었어요!`, '#3FA59B'); else if (e.k === 'caught') { ar.say(`${nm(e.i)} 들켰어요! 뒤로 가요`, PLAYERS[e.i].c); if (m) SFX.lose(); } else if (e.k === 'goal') { if (e.place === 1) { ar.shout(solo ? '도착!' : `${nm(e.i)} 1등!`); SFX.win(); if (!V.party && V.cheer) V.cheer(); } else ar.say(`${nm(e.i)} ${e.place}등으로 도착!`, PLAYERS[e.i].c); } else if (e.k === 'fall') { ar.say(e.by >= 0 ? `${josa(nm(e.by), '이/가')} ${josa(nm(e.i), '을/를')} 밀어냈어요!` : `${nm(e.i)} 섬에서 떨어졌어요!`, PLAYERS[e.i].c); if (m || e.by < human) SFX.hurt(); }
      else if (e.k === 'look') { lead.textContent = '멈춰!'; lead.className = 'duel-song stop'; lead.hidden = false; beep(220, 0.3, 'square', 0.05); } else if (e.k === 'turn') { lead.textContent = '무궁화 꽃이 피었습니다!'; } else if (e.k === 'sing') { sung = -1; lead.className = 'duel-song'; }
      else if (m) { if (e.k === 'box' || e.k === 'coin' || e.k === 'pad' || e.k === 'point') SFX.get(); else if (e.k === 'jump') SFX.jump(); else if (e.k === 'throw' || e.k === 'dash') SFX.shoot(); }
    }
  }
  function panel() {
    const l = race ? R.ranks(S) : B.ranks(S), sc = (p) => (race ? (p.done ? `${near(p.done).toFixed(1)}초` : `${Math.max(0, Math.round(S.tr.L - p.z))}m`) : `${p.n}점`), rows = l.map((p, k) => [`${race ? k + 1 : B.placeOf(S, p)}등 ${nm(p.i)}`, sc(p), k === 0]);
    if (pts) rows.push([who[n].name, `${near(g.ghost.t)}초`, false]); ar.rows(rows); if (race) ar.time(`${S.t.toFixed(1)}초`); else { const q = Math.max(0, Math.ceil(B.TIME - S.t)); ar.time(`${q}초`, q <= 10); }
    pads.forEach(({ it }, i) => { if (!it) return; const k = S.p[i].item, t = k ? ITEMS[k].em : '아이템'; if (it.textContent !== t) { it.textContent = t; it.classList.toggle('full', !!k); it.setAttribute('aria-label', `${nm(i)} ${k ? ITEMS[k].nm + ' 쓰기' : '아이템 없음'}`); } });
    if (g.duel === 'freeze' && !S.wait && S.look.on === 0) { const len = S.look.len || 2.2, k = Math.min(song.length, 1 + Math.floor((1 - S.look.t / len) * song.length)); if (k !== sung) { sung = k; lead.hidden = false; lead.className = 'duel-song'; lead.textContent = song.slice(0, k).replace(/^(무궁화)(.)/, '$1 $2').replace(/^(무궁화 꽃이)(.)/, '$1 $2'); beep([392, 440, 494, 440, 392, 440, 392, 330, 392, 330][k - 1] || 392, 0.1, 'sine', 0.045); } }
  }
  function step(dt) {
    acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; const all = S.p.map((p) => (p.i < human ? inp[p.i] : race ? R.raceBot(S, p, bots[p.i], 1 / 60) : B.battleBot(S, p, bots[p.i], 1 / 60))); events(race ? R.stepRace(S, all, 1 / 60) : B.stepBattle(S, all, 1 / 60)); if (!S.wait) for (const p of inp) p.item = p.tap = p.L = p.R = 0; }
  }
  function frame(ts) {
    if (dead) return; raf = requestAnimationFrame(frame); const raw = last ? (ts - last) / 1000 : 0.016; last = ts; if (document.hidden) return; V.calm = ar.calm; step(Math.min(0.1, raw)); V.frame(raw, { ghost: pts && (S.wait ? pts[0] : R.ghostAt(pts, S.t, g.ghost.t)) }); panel();
    if (S.over && !over) { over = 1; lead.hidden = true; if (!race) { const top = B.ranks(S).filter((p) => B.placeOf(S, p) === 1); ar.shout(top.length > 1 ? '비겼어요!' : `${nm(top[0].i)} 승리!`); SFX.win(); V.cheer?.(); } setTimeout(result, ar.calm ? 1500 : 2700); }
  }
  function result() {
    if (dead) return; root.classList.add('done'); const l = race ? R.ranks(S) : B.ranks(S), c = el('div', 'duel-end'), ol = el('ol'); let title = '', out = {};
    const t = solo ? S.p[0].done : 0; if (solo) { if (t && t < 200) out = { ghost: { k: trackKey(g), t: Math.round(t * 100) / 100, p: R.ghostOf(S) } }; title = !t ? '조금만 더! 다시 해 봐요' : !pts ? `내 기록 ${near(t)}초!` : t < g.ghost.t ? '그림자를 이겼어요! 🎉' : '아깝다! 그림자가 빨랐어요'; } else { const a = l[0], tie = !race && l.filter((p) => B.placeOf(S, p) === 1).length > 1; title = tie ? '비겼어요! 한 판 더?' : `${nm(a.i)} 1등! 🎉`; }
    const line = (k, i, name, v) => { const li = el('li'), im = el('img'); im.alt = ''; li.style.setProperty('--p', PLAYERS[i]?.c || '#E8D3AE'); kidPhoto(PLAYERS[i]?.c || '#BDAF9E', who[i].look).then((u) => { if (u) im.src = u; }); li.append(el('b', '', `${k}등`), im, el('span', '', name), el('em', '', v)); ol.append(li); };
    const list = l.map((p, k) => ({ i: p.i, v: race ? (p.done ? `${near(p.done).toFixed(1)}초` : '거의 다 왔어요') : `${p.n}점`, k: race ? k + 1 : B.placeOf(S, p), t: p.done || 999 })); if (pts) { list.push({ i: n, v: `${near(g.ghost.t)}초`, t: g.ghost.t }); list.sort((a, b) => a.t - b.t).forEach((q, k) => { q.k = k + 1; }); } for (const q of list) line(q.k, q.i, nm(q.i), q.v);
    const row = el('div', 'row'); row.append(btn('🔁 다시 하기', restart, 'hot'), btn('👥 사람 바꾸기', () => { quit(); again(); })); if (solo && !pts && out.ghost) c.append(el('strong', '', title), el('p', '', '이 게임을 오락실에 걸면 친구들이 내 그림자와 겨뤄요')); else c.append(el('strong', '', title)); c.append(ol, row); root.append(c); row.firstChild.focus({ preventScroll: true });
    onEnd(solo ? (t && (!pts || t < g.ghost.t) ? 'win' : 'lose') : l[0].i < human ? 'win' : 'lose', out);
  }
  function restart() { quit(); handle = play(box, g, mode, { onEnd, by, again }); }
  let handle = quit;
  // ── 시작 ──
  (async () => {
    ar.open(); ar.goal(`${D.em} ${D.nm}`); ar.rest(solo ? '혼자 달려요' : `${n}명`); ar.say('경기장에 들어가요…', '#FFD23D', 1500);
    try { const gl = hasWebGL(), m = await import(gl ? './view3d.js' : './view2d.js'); if (dead) return; V = race ? new m.RaceView(cv, S, who) : new m.BattleView(cv, S, who, g.good); } catch (e) { console.warn(e); if (dead) return; try { const c2 = el('canvas', 'ar-stage'); cv.replaceWith(c2); const m = await import('./view2d.js'); V = race ? new m.RaceView(c2, S, who) : new m.BattleView(c2, S, who, g.good); } catch { quit(); again(); return; } }
    if (globalThis.__duelTest) globalThis.__duel = { S: () => S, V: () => V }; panel(); raf = requestAnimationFrame(frame); await new Promise((r) => setTimeout(r, 900)); if (dead) return;
    if (await ar.count({ beep: (go) => beep(go ? 880 : 520, go ? 0.3 : 0.12), go: '출발!' })) { clear(); S.wait = false; acc = 0; }
  })();
  return () => handle();
}
