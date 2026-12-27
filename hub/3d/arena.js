// 🎇 화면 가득 무대 틀 — 목표·순위(왼쪽 위), 시간(오른쪽 위), 단추(아래), 알림말, 큰 글자, 빛 번짐, 편안한 화면
// 쓰는 법: <link rel="stylesheet" href="…/hub/3d/arena.css"> + const ar = new Arena(놀이 화면, 무대 캔버스, { stop, sound })
//   ar.goal('1단계') · ar.rows([['별 1개', '3개', true]]) · ar.time('52초', 급함) · ar.rest('판매 3개') · ar.say('맛있게 드세요!') · ar.shout('대성공!') · ar.flash('#FFD23D')
//   await ar.count()  3·2·1 (그만두면 false) · 매 화면 끝에 ar.bloom(stage) · ar.calm 이면 흔들림과 번쩍임을 빼요
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const set = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const again = (e) => { e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };

export class Arena {
  constructor(root, canvas, { stop, sound = null, muted = () => false } = {}) {
    this.root = root; this.canvas = canvas; root.classList.add('arena'); canvas.classList.add('ar-stage');
    this.glow = el('canvas', 'ar-bloom'); this.glow.setAttribute('aria-hidden', 'true'); canvas.after(this.glow);
    this.left = el('div', 'ar-left'); this.goalEl = el('p', 'ar-goal'); this.rowsEl = el('ol', 'ar-rows'); this.left.append(this.goalEl, this.rowsEl);
    this.right = el('div', 'ar-right'); this.timeEl = el('p', 'ar-time'); this.restEl = el('p', 'ar-rest'); this.right.append(this.timeEl, this.restEl);
    this.sayEl = el('p', 'ar-say'); this.sayEl.hidden = true; this.live = el('p', 'ar-sr'); this.live.setAttribute('role', 'status'); this.shoutEl = el('p', 'ar-shout'); this.shoutEl.setAttribute('aria-hidden', 'true'); this.flashEl = el('div', 'ar-flash');
    this.btns = el('div', 'ar-btns'); const add = (text, fn, pressed) => { const b = el('button', '', text); b.type = 'button'; if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed)); b.addEventListener('click', () => fn(b)); this.btns.append(b); return b; };
    if (sound) this.soundBtn = add('', () => { sound(); this.paintSound(muted()); }, true);
    this.calmBtn = add('편안한 화면', () => this.setCalm(!this.calm), false);
    if (document.fullscreenEnabled) { const f = add('큰 화면', () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => {}); }, false); document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; f.setAttribute('aria-pressed', String(on)); f.textContent = on ? '원래 크기' : '큰 화면'; }); }
    add('그만하기', () => { this.close(); stop?.(); });
    root.append(this.flashEl, this.left, this.right, this.sayEl, this.live, this.shoutEl, this.btns);
    this.run = 0; this.setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches); if (sound) this.paintSound(muted());
  }
  paintSound(off) { if (!this.soundBtn) return; this.soundBtn.textContent = off ? '소리 꺼짐' : '소리 켜짐'; this.soundBtn.setAttribute('aria-pressed', String(!off)); }
  setCalm(v) { this.calm = v; this.root.classList.toggle('calm', v); this.calmBtn.setAttribute('aria-pressed', String(v)); }
  open() { this.run++; this.root.classList.remove('won'); this.sayEl.hidden = true; this.shoutEl.classList.remove('go'); }
  close() { this.run++; clearTimeout(this.sayT); if (document.fullscreenElement) document.exitFullscreen(); }
  goal(s) { set(this.goalEl, s); }
  rows(list) { const key = JSON.stringify(list); if (key === this.rowKey) return; this.rowKey = key; this.rowsEl.replaceChildren(...list.map(([name, value, on]) => { const li = el('li', on ? 'on' : '', name); li.append(el('b', '', value)); return li; })); }
  time(s, hurry = false) { set(this.timeEl, s); this.timeEl.classList.toggle('hurry', hurry); }
  rest(s) { set(this.restEl, s); }
  say(s, color = '#FFD23D', ms = 1500) { this.sayEl.textContent = this.live.textContent = s; this.sayEl.style.setProperty('--c', color); this.sayEl.hidden = false; again(this.sayEl); clearTimeout(this.sayT); this.sayT = setTimeout(() => { this.sayEl.hidden = true; }, ms); }
  shout(s, color = '#FFE45C') { this.shoutEl.textContent = s; this.shoutEl.style.color = color; again(this.shoutEl); }
  flash(color) { this.flashEl.style.setProperty('--c', color); again(this.flashEl); }
  /** 3·2·1 세고 나면 true. 그 사이에 그만두거나 새로 시작하면 false */
  async count({ beep = () => {}, go = '시작!' } = {}) { const id = this.run; for (const s of ['3', '2', '1']) { this.shout(s); beep(false); await new Promise((r) => setTimeout(r, 620)); if (id !== this.run) return false; } this.shout(go, '#8CFFB0'); beep(true); return true; }
  /** 빛 번짐: 화면을 작게 줄여 밝은 곳만 남기고 겹쳐요. 그린 바로 뒤에 불러요 */
  bloom(stage) { const b = this.glow, on = stage.level < 2; if (b.hidden === on) b.hidden = !on; if (!on) return; const w = Math.max(2, Math.round(this.canvas.width / 8)), h = Math.max(2, Math.round(this.canvas.height / 8)); if (b.width !== w || b.height !== h) { b.width = w; b.height = h; } const g = (this.gx ||= b.getContext('2d')); g.globalCompositeOperation = 'copy'; g.drawImage(this.canvas, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.drawImage(b, 0, 0); g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-over'; }
  /** 왼쪽 판·아래 단추가 차지한 만큼(px) 비켜서, 남은 자리 한가운데에 장면이 오게 해요 */
  static aim(cam, W, H, { l = 0, r = 0, t = 0, b = 0 }) { cam.setViewOffset(W, H, (r - l) / 2, (b - t) / 2, W, H); }
}
