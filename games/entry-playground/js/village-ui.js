// 🎄 크리스마스 엔트리 마을 화면: 걷기·부스 열기·고르는 말
import { boothSpots, makeStepper, V_SPAWN, PHRASES, VILLAGE_PHR } from './village.js';
import { EMOTES, heading as headingOf, boothCounts } from './world.js';

const $ = (s) => document.querySelector(s);
const SAY_MS = 7000;   // 말풍선이 떠 있는 시간
// 자판 자리(ev.code)로 기억: 한/영·Shift가 바뀌어도 누른 키와 뗀 키가 같아요(혼자 계속 걷지 않게)
const CODE_KEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd' };
const KEY_KEY = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', w: 'w', a: 'a', s: 's', d: 'd' };
const moveKey = (ev) => CODE_KEY[ev.code] || (!ev.code ? KEY_KEY[ev.key] || KEY_KEY[String(ev.key).toLowerCase()] : null) || null;

// d: { state, me(), shirtOf, openRoom, showList, emote(k), myEmo(), sync() }
export function initVillage(d) {
  const { state } = d;
  const el = $('#village'), canvas = $('#vmap'), enter = $('#vEnter');
  let v3 = null, spots = [], stepper = null, works = [], key = '';
  let pos = { ...V_SPAWN }, target = null, pending = 0, hd = Math.PI, seq = 0, lastSay = 0, myChat = null, checkT = 0;
  const keys = new Set();
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });

  function rebuild() {
    works = [...state.byNo.values()].sort((a, b) => a.no - b.no);
    const k = works.map((w) => `${w.no}:${w.title}:${w.thumb ? 1 : 0}`).join('|');
    if (k === key || !v3) return;
    key = k; spots = boothSpots(works.length); stepper = makeStepper(spots, works.length);
    v3.build(spots, works);
    if (stepper.blocked(pos.x, pos.z)) pos = { ...V_SPAWN };
    $('#vHint').textContent = works.length ? '부스를 누르면 걸어가요 · 부스 앞에서 「하기」를 눌러요 · 옆으로 끌면 둘러봐요' : '아직 걸린 작품이 없어요. 선생님이 작품을 올리면 부스가 생겨요';
  }

  async function open() {
    if (!v3) {
      try {
        const { createVillage } = await import('./village3d.js');
        v3 = createVillage(canvas, { onPick });
        window.addEventListener('resize', () => { if (v3 && !el.hidden) v3.resize(); });
      } catch (e) { console.warn(e); v3 = null; return false; }
    }
    el.hidden = false; state.village = true; key = '';
    pos = { x: V_SPAWN.x + (Math.random() - 0.5) * 5, z: V_SPAWN.z + Math.random() * 1.5 }; target = null; pending = 0; hd = Math.PI; keys.clear(); v3.yaw = 0;
    v3.resize(); rebuild();
    log('', '🎄 크리스마스 엔트리 마을에 왔어요! 부스를 눌러 친구 작품을 해 봐요', 'sys');
    d.sync(); canvas.focus();
    return true;
  }
  function close() {
    el.hidden = true; state.village = false; target = null; keys.clear(); setPanel(false);
    $('#vLog').replaceChildren();
  }
  function openBooth(no) { target = null; pending = 0; keys.clear(); d.openRoom(no); }
  function onPick(r) {
    if (state.room || state.place) return;
    canvas.focus();
    if (r.booth) {
      const i = works.findIndex((w) => w.no === r.booth); if (i < 0) return;
      if (stepper.near(pos) === i) { openBooth(r.booth); return; }
      target = { ...spots[i].door }; pending = r.booth; return;
    }
    if (r.ground) { target = r.ground; pending = 0; }
  }

  // ---------- 고르는 말 ----------
  const logEl = $('#vLog');
  function log(nick, text, cls = '') {
    const li = document.createElement('li'); if (cls) li.className = cls;
    if (nick) { const b = document.createElement('b'); b.textContent = nick; li.append(b); }
    li.append(text); logEl.append(li);
    while (logEl.children.length > 5) logEl.firstChild.remove();
  }
  function say(i) {
    const now = Date.now(); if (now - lastSay < 1500) return;
    lastSay = now; seq = (seq + 1) % 26;
    myChat = { i, s: seq, until: now + SAY_MS };
    log('나', PHRASES[i], 'me'); setPanel(false); d.sync(); canvas.focus();
  }
  function setPanel(on) { $('#vPanel').hidden = !on; $('#vTalk').setAttribute('aria-expanded', String(on)); }
  VILLAGE_PHR.forEach((i) => { const t = PHRASES[i]; const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => say(i); $('#vPhr').append(b); });
  for (const [k, e] of Object.entries(EMOTES)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.setAttribute('aria-label', `${e} 보내기`); b.onclick = () => { d.emote(k); setPanel(false); canvas.focus(); }; $('#vEmo').append(b); }
  $('#vTalk').onclick = () => setPanel($('#vPanel').hidden);
  $('#vExit').onclick = () => d.leave();
  $('#vList').onclick = () => d.showList();
  enter.onclick = () => { const no = Number(enter.dataset.no); if (no) openBooth(no); };

  // 친구가 말했어요(함께 보기에서 불러요)
  function heard(o, i) { o.say = { text: PHRASES[i], until: Date.now() + SAY_MS }; if (state.village) log(o.nick, PHRASES[i]); }

  function key_(ev, down) {
    const k = moveKey(ev);
    if (!down) { if (k) keys.delete(k); return; }
    if (ev.key === 'Escape') { if (!$('#vPanel').hidden) setPanel(false); else d.leave(); return; }
    if (ev.target && /INPUT|TEXTAREA|BUTTON|^A$/.test(ev.target.tagName)) return;
    if (k) { keys.add(k); ev.preventDefault(); }
    if ((ev.key === 'Enter' || ev.key === ' ') && !enter.hidden) { ev.preventDefault(); enter.click(); }
  }

  function frame(now, dt) {
    if (!v3) return;
    if ((checkT += dt) > 1.5) { checkT = 0; rebuild(); }
    let moving = false;
    if (!state.room && !state.place && stepper) {
      const kx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
      const kf = (keys.has('ArrowUp') || keys.has('w') ? 1 : 0) - (keys.has('ArrowDown') || keys.has('s') ? 1 : 0);
      let dir = null;
      if (kx || kf) { const y = v3.yaw; dir = { x: Math.cos(y) * kx - Math.sin(y) * kf, z: -Math.sin(y) * kx - Math.cos(y) * kf }; target = null; pending = 0; }
      const r = stepper.step(pos, { target, dir }, dt);
      if (r.moved) { hd = headingOf(r.x - pos.x, r.z - pos.z, hd); moving = true; }
      pos = { x: r.x, z: r.z };
      if (r.arrived || r.stuck) {
        target = null;
        if (pending) { const no = pending; pending = 0; const i = stepper.near(pos); if (i >= 0 && works[i].no === no) openBooth(no); }
      }
    }
    const others = [...state.others.values()].filter((o) => o.inV);
    for (const o of others) {
      const dx = o.tx - o.x, dz = o.tz - o.z;
      o.moving = Math.hypot(dx, dz) > 0.05; if (o.moving) o.heading = headingOf(dx, dz, o.heading);
      o.x += dx * Math.min(1, dt * 6); o.z += dz * Math.min(1, dt * 6);
    }
    const t = Date.now(), ni = stepper && !state.room ? stepper.near(pos) : -1, nw = ni >= 0 ? works[ni] : null;
    const counts = boothCounts(state.others.values(), state.myBooth);
    if (nw) {
      const txt = `🎮 ${nw.no}번 「${nw.title}」 하기${counts[nw.no] ? ` · ${counts[nw.no]}명` : ''}`;
      if (enter.textContent !== txt) enter.textContent = txt;
      enter.dataset.no = nw.no; enter.hidden = false;
    } else enter.hidden = true;
    const me = d.me(), emo = d.myEmo();
    v3.render(now, {
      me: { x: pos.x, z: pos.z, heading: hd, moving, shirt: d.shirtOf(me.color), look: me.look, nick: me.nick, emo, say: myChat && myChat.until > t ? PHRASES[myChat.i] : '' },
      others: others.map((o) => ({ ...o, shirt: d.shirtOf(o.color), emo: o.emo && o.emo.until > t ? o.emo.k : '', say: o.say && o.say.until > t ? o.say.text : '' })),
      counts, highlight: nw ? nw.no : 0,
    });
  }

  return {
    open, close, frame, heard, key: key_, pick: onPick,
    get pos() { return pos; },
    get chat() { return myChat && myChat.until > Date.now() ? myChat : null; },
    focus() { canvas.focus(); },
  };
}
