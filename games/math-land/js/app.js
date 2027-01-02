// 수학랜드 연습판: 작아진 말랑이가 커다란 책상 위를 뛰어다녀요. 로그인과 저장은 아직 없어요
import { T, c, friend3d, sky, light, renderer, add, tor, canvas, calmOn, setCalmOn } from '../../../hub/3d/toy.js';
import { Arena } from '../../../hub/3d/arena.js';
import { Fx } from '../../../hub/3d/fx.js';
import { FRIENDS } from '../../../friends/friends.js';
import { Ground, GRADES, SPOTS, BOOKS, SLIDE, START, EDGE, onTape } from './plan.js';
import { desk, shine } from './desk.js';
import { Spots } from './spots.js';
import { GC } from './props.js';
import { FishGame } from './fish.js';
import { Chase } from './chase/game.js';
import { Path } from './path/path.js';
import { blocked, UNITS, term2 } from './path/units.js';
import { BusGame } from './play/bus.js';
import { RollGame } from './play/roll.js';
import { CartGame } from './play/cart.js';
import { CompGame } from './play/comp.js';
import { BeadGame } from './play/bead.js';
import { TowerGame } from './play/tower.js';
import { PegGame } from './play/peg.js';
import { GateGame } from './play/gate.js';
import { WormGame } from './play/worm.js';
import { SortGame } from './play/sort.js';
import { FieldGame } from './play/field.js';
import { FlatGame } from './play/flat.js';
import { PopGame } from './play/pop.js';
import { ClockGame } from './play/clock.js';
import { EggGame } from './play/egg.js';
import { TrainGame } from './play/train.js';
import { CandyGame } from './play/candy.js';
import { TileGame } from './play/tiles.js';
import { ShareGame } from './play/share.js';
import { RingGame } from './play/ring.js';
import { ChocoGame } from './play/choco.js';
import { CookGame } from './play/cook.js';
import { EggsGame } from './play/eggs.js';
import { PaintGame } from './play/paint.js';
import { SailGame } from './play/sail.js';
import { CurlGame } from './play/curl.js';
import { FenceGame } from './play/fence.js';
import { CableGame } from './play/cable.js';
import { KiteGame } from './play/kite.js';
import { SeedGame } from './play/seed.js';
import { RoverGame } from './play/rover.js';
import { TownGame } from './play/town.js';
import { BotGame } from './play/bot.js';
import { ShieldGame } from './play/shield.js';
import { WheelGame } from './play/wheel.js';
import { HillGame } from './play/hill.js';
import { LightGame } from './play/light.js';
import { MirrorGame } from './play/mirror.js';
import { MineGame } from './play/mine.js';
import { ChestGame } from './play/chest.js';
import { MeanGame } from './play/mean.js';
import { ShopGame } from './play/shop.js';
import { MoleGame } from './play/mole.js';
import { FlyGame } from './play/fly.js';
import { PostGame } from './play/post.js';
import { ChartGame } from './play/chart.js';
import { WallGame } from './play/wall.js';
import { SafeGame } from './play/safe.js';
import { LockGame } from './play/lock.js';
import { GearGame } from './play/gear.js';
import { MachGame } from './play/mach.js';
import { PillarGame } from './play/pillar.js';
import { PipeGame } from './play/pipe.js';
import { LandGame } from './play/land.js';
import { CutGame } from './play/cut.js';
import { ShipGame } from './play/ship.js';
import { BlockGame } from './play/block.js';
import { CarGame } from './play/car.js';
import { DigGame } from './play/dig.js';
import { BigGame } from './play/big.js';
import { AngleGame } from './play/angle.js';
import { MulGame } from './play/mul.js';
import { MoveGame } from './play/move.js';
import { BarGame } from './play/bar.js';
import { FracGame } from './play/frac.js';
import { SolidGame } from './play/solid.js';
import { DecGame } from './play/dec.js';
import { RatioGame } from './play/ratio.js';
import { PieGame } from './play/pie.js';
import { VolGame } from './play/vol.js';
import * as snd from './sound.js';
const $ = (s) => document.querySelector(s), root = $('#root'), cv = $('#stage'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), lerp = (a, b, t) => a + (b - a) * t, el0 = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
let chase = null, opening = false, who = 'tokki', grade = 0, me = null, ready = false, live = false, mode = 'map', bag = 0, time = 0, here = '', near = ''; const done = {}, prog = {};
// 내 학년 길을 다 깨기 전에는 위 학년에 못 들어가요
const lock = (k) => blocked(prog, grade, +k), lockSay = (k) => { snd.soft(); ar.say(`${lock(k)}학년 미션을 모두 깨면 ${k}학년이 열려요`, '#F98F3F', 2800); }, paintLocks = () => { for (const q of tags) if (q.grade) { const on = !!lock(q.grade); q.b.classList.toggle('lock', on); q.b.setAttribute('aria-label', `${q.grade}학년${on ? ' 잠김' : ''}`); q.w = 0; } };
const ar = new Arena(root, cv, { stop: () => home(), sound: () => snd.mute(!snd.muted()), muted: snd.muted }); ar.setCalm(calmOn()); ar.calmBtn.addEventListener('click', () => { setCalmOn(ar.calm); fx.calm = ar.calm; }); root.classList.add('starting');
// ---------- 시작 화면 ----------
const press = (b) => [...b.parentNode.children].forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
for (const f of FRIENDS) { const b = el0('button', 'pick', ''); b.type = 'button'; b.dataset.id = f.id; b.setAttribute('aria-pressed', String(f.id === who)); const i = new Image(); i.src = new URL(`../../../friends/img/${f.id}-smile.webp`, import.meta.url).href; i.alt = ''; b.append(i, f.name); b.onclick = () => { who = f.id; press(b); snd.wake(); snd.pop(4); }; $('#pals').append(b); }
for (let k = 1; k < 7; k++) { const b = el0('button', 'pick', `${k}학년`); b.type = 'button'; b.dataset.g = k; b.setAttribute('aria-pressed', 'false'); b.style.setProperty('--c', ['', '#BFEDE6', '#CDEFB0', '#FFDDB0', '#FFCFC4', '#FBE6A4', '#FBD3DC'][k]); b.onclick = () => { grade = k; press(b); snd.wake(); snd.pop(k); paintGo(); }; $('#mine').append(b); }
const paintGo = () => { $('#go').disabled = !ready || !grade; $('#go').textContent = !ready ? '책상을 차리는 중…' : grade ? '들어가기' : '학년을 골라 주세요'; };
// ---------- 세계 ----------
await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30))); await document.fonts.load('40px Jua', '0123456789학년수학랜드출발지우개새놀이자리×°').catch(() => {});
const R = renderer(cv), S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.5, 900), sun = light(S, R, 60, [-46, 84, 46], 2048); sky(S, '#B9694A', '#8E4B37'); const dome = S.children.at(-1); S.fog = new T.Fog('#9C5A42', 220, 520); shine(R, S); sun.color.set('#FFDDB0'); sun.intensity = 2.9; S.traverse((q) => { if (q.isHemisphereLight) { q.color.set('#D6EAE2'); q.groundColor.set('#7A5038'); q.intensity = 1.05; } });
const ground = new Ground(), D = await desk(S), fx = new Fx(S); fx.calm = ar.calm;
const addStar = (n) => { bag += n; $('#bag').textContent = `별 ${bag}개`; }, spots = new Spots({ S, fx, say: (t) => ar.say(t, '#FFD23D', 2200), win: (t) => { ar.shout(t, '#FFE07A'); snd.great(); cheer = 3; fx.party(time, { x: pos[0], y: -2, z: pos[1], w: 30 }); setTimeout(() => fx.stop(), 3200); }, star: addStar }, D);
// 햇빛 속에 떠다니는 먼지
const mote = (() => { const n = 90, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 170, 3 + Math.random() * 46, (Math.random() - 0.5) * 100], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ size: 0.7, map: canvas(32, 32, (x) => { const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,248,215,1)'); q.addColorStop(1, 'rgba(255,248,215,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); }), transparent: true, opacity: 0.6, depthWrite: false })); S.add(o); return o; })();
// ---------- 이름표 ----------
const tags = [], tag = (b, at, o = {}) => { $('#tags').append(b); tags.push({ b, at, ...o }); return b; };
for (const k in GRADES) { const q = GRADES[k], b = el0('button', 'gate', `${k}학년`); b.type = 'button'; b.dataset.k = k; b.style.setProperty('--c', ['', '#16877C', '#3B8C4D', '#C4590F', '#CC3E28', '#9A6A00', '#C4476B'][k]); b.onclick = () => goTo(k); tag(b, () => (mode === 'map' ? [q.at[0], 0.5, q.at[1] + (k < 4 ? 7.6 : 6.4)] : [q.at[0], [0, 12, 10, 8, 18, 15, 13][k], q.at[1]]), { grade: k }); }
for (const k in SPOTS) if (SPOTS[k].open) { const q = SPOTS[k], b = el0('button', 'spot', q.name); b.type = 'button'; b.dataset.s = k; b.onclick = () => goTo(k); tag(b, () => [q.at[0], 0.5, q.at[1] + ({ pond: 9.5, slide: 13, stones: 8, bounce: 7, dice: 8 })[k]], { spot: 1, k }); }
const myTag = tag(el0('b', 'me', '나'), () => [pos[0], y + (mode === 'map' && innerWidth < 700 ? 0 : 7.4), pos[1] + (mode === 'map' && innerWidth < 700 ? 9 : 0)], { who: 1 });
// ---------- 나와 친구들 ----------
const SIZE = 5, pos = [...START]; let y = 0, vy = 0, air = false, vx = 0, vz = 0, face = 0, yaw = 0, el = 0.52, dist = 42, way = [], then = null, foot = 0, bob = 0, cheer = 0, peak = 0, land = 0, lastTop = 0, rest = 0;
const soft = canvas(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(10,45,36,.7)'); g.addColorStop(1, 'rgba(10,45,36,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), blob = () => { const m = new T.Mesh(new T.PlaneGeometry(5.4, 4.6), new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; S.add(m); return m; }, myBlob = blob(), flag = add(S, tor(1.5, 0.28), '#FFD23D', 0, -50, 0, [Math.PI / 2, 0, 0]); flag.castShadow = false;
const bots = await Promise.all([['곰곰', 'gom', 1], ['꿀꿀', 'dwaeji', 'pond'], ['달리', 'mal', 5], ['토리', 'daram', 'bounce'], ['호호', 'horang', 3], ['펭펭', 'peng', 6]].map(async ([name, id, k], i) => { const g = await friend3d(id), s = (GRADES[k] || SPOTS[k]).stand; g.scale.setScalar(SIZE); S.add(g); const B = { g, id, x: s[0] + 3, z: s[1] + 2, y: 0, way: [], rest: 1 + i, hop: i, blob: blob() }; tag(el0('b', 'pal', name), () => (g.visible ? [B.x, B.y + 7, B.z] : [0, -900, 0]), { who: 1 }); return B; }));
ready = true; paintGo();
// ---------- 움직이기 ----------
const keys = new Set(), KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; let pad = [0, 0]; const walking = () => live && mode === 'walk';
addEventListener('keydown', (e) => { if (!live || mode === 'game') return; if (KEY[e.code]) { if (mode === 'map') setMap(false); keys.add(KEY[e.code]); e.preventDefault(); } else if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); hop(); } }); addEventListener('keyup', (e) => keys.delete(KEY[e.code])); addEventListener('blur', () => { keys.clear(); pad = [0, 0]; });
root.addEventListener('click', (e) => { if (e.detail && live) e.target.closest?.('button')?.blur(); });
const hop = () => { if (walking() && !air) { vy = 19; air = true; peak = y; snd.pop(7); } }; $('#hop').addEventListener('pointerdown', (e) => { e.preventDefault(); hop(); }); $('#hop').addEventListener('click', (e) => { if (!e.detail) hop(); });
{ const st = $('#stick'), kn = st.firstElementChild, mv = (e) => { const r = st.getBoundingClientRect(), q = r.width / 2, a = (e.clientX - r.left - q) / q, b = (e.clientY - r.top - q) / q, m = Math.max(1, Math.hypot(a, b)); pad = [a / m, b / m]; kn.style.transform = `translate(${pad[0] * q * 0.6}px,${pad[1] * q * 0.6}px)`; }, off = () => { pad = [0, 0]; kn.style.transform = ''; st.classList.remove('on'); }; st.onpointerdown = (e) => { e.preventDefault(); snd.wake(); st.setPointerCapture(e.pointerId); st.classList.add('on'); mv(e); }; st.onpointermove = (e) => { if (st.classList.contains('on')) mv(e); }; st.onpointerup = st.onpointercancel = off; }
// 땅을 톡 누르면 그리로 걷고, 밀면 둘러보고, 두 손가락으로 가까이·멀리
const ray = new T.Raycaster(), ptr = new Map(), flat = new T.Plane(new T.Vector3(0, 1, 0), 0), hit3 = new T.Vector3(); let moved = 0, pin = 0; const shoot = (e) => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray; }, gap2 = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
cv.addEventListener('pointerdown', (e) => { snd.wake(); if (chase) { cv.setPointerCapture(e.pointerId); return chase.down(e); } ptr.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); moved = ptr.size > 1 ? 99 : 0; if (ptr.size > 1) pin = gap2(); if (mode === 'game') game.tap(shoot(e)); });
cv.addEventListener('pointermove', (e) => { if (chase) return chase.moveTo(e); const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (mode === 'game') return game.drag?.(shoot(e)); moved += Math.hypot(dx, dy); if (!walking()) return; if (ptr.size > 1) { const g = gap2(); dist = Math.max(20, Math.min(70, dist * pin / g)); pin = g; return; } yaw -= dx * 0.005; el = Math.max(0.2, Math.min(1.25, el + dy * 0.004)); });
const up = (e) => { if (chase) { if (e.type === 'pointerup') chase.up(e); return; } if (!ptr.delete(e.pointerId) || e.type !== 'pointerup' || moved > 9 || !live || (mode !== 'walk' && mode !== 'map')) return; const r = shoot(e).ray; for (let d = 8; d < 400; d += 0.5) { const p = hit3.copy(r.origin).addScaledVector(r.direction, d); if (p.y < 0.05 || (p.y < 16 && p.y <= ground.top(p.x, p.z) && ground.top(p.x, p.z) < 99)) break; } if (Math.abs(hit3.x) > EDGE.x1 + 6 || hit3.z < EDGE.z0 - 6 || hit3.z > EDGE.z1 + 10) return; if (mode === 'map') setMap(false); walkTo([hit3.x, hit3.z]); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.max(20, Math.min(70, dist * (1 + e.deltaY * 0.001))); }, { passive: false });
function walkTo(p, f = null) { const r = ground.route(pos, p, y); way = r.way; then = f; const e = way.at(-1); if (e) { flag.position.set(e[0], ground.under(...e, 0.5) + 0.35, e[1]); snd.tap(); } else f?.(); return r.ok; }
function goTo(k) { if (!live || mode === 'game' || mode === 'ride') return; snd.wake(); if (GRADES[k] && lock(k)) return lockSay(k); setMap(false); const q = GRADES[k] || SPOTS[k]; walkTo(q.stand || q.at, () => { face = Math.PI; yaw = yaw; cheer = 1.2; if (GRADES[k]) { ar.shout(`${k}학년`); if (!GAMES[k]) ar.say(`${k}학년 미션은 만드는 중이에요`, GC[k], 2600); } else ar.say(HINT[k], '#FFD23D', 3000); }); }
const HINT = { stones: '숫자가 커지는 차례로 돌을 밟아요', bounce: '지우개 위에서 통통 튀어 별을 잡아요', dice: '주사위를 굴려서 계산해요', slide: '책 계단을 올라가 자를 타고 내려와요', pond: '종이배를 타고 한 바퀴 돌아요' };
function setMap(v) { if (!live) return; mode = v ? 'map' : 'walk'; root.classList.toggle('mapping', v); $('#lift').textContent = v ? '가까이 보기' : '전체 맵'; if (v) { pad = [0, 0]; keys.clear(); $('#where').textContent = '수학랜드'; here = ''; } } $('#lift').onclick = () => { snd.tap(); setMap(mode !== 'map'); };
$('#go').onclick = async () => { snd.wake(); $('#go').disabled = true; if (!me || me.userData.id !== who) { if (me) S.remove(me); me = await friend3d(who); me.userData.id = who; me.scale.setScalar(SIZE); S.add(me); } myTag.textContent = innerWidth < 700 ? '나' : `${FRIENDS.find((f) => f.id === who).name} · 나`; spots.setGrade(grade); for (const q of tags) if (q.grade) { q.b.classList.toggle('mine', +q.grade === grade); } paintLocks(); [pos[0], pos[1]] = START; y = 0; way = []; face = 1.2; yaw = 0; live = true; $('#start').hidden = true; for (const q of ['#top', '#stick', '#acts']) $(q).hidden = false; root.classList.remove('starting', 'busy'); ar.open(); snd.good(); setMap(true); ar.say(`${grade}학년 이름표를 누르면 걸어가요`, '#FFD23D', 4500); };
function home() { if (road) endPath(); else if (chase) endChase(); if (game) quit(); live = false; mode = 'map'; D.bo.rider = null; keys.clear(); pad = [0, 0]; root.classList.remove('mapping', 'busy'); $('#mission').hidden = true; $('#start').hidden = false; for (const q of ['#top', '#stick', '#acts']) $(q).hidden = true; root.classList.add('starting'); paintGo(); }
// ---------- 가까이 가면 나오는 단추 ----------
const GAMES = { 1: [FishGame, '몇 마리 낚시'], 4: [null, '길'], 6: [null, '길'] }, close = (p, r) => Math.hypot(pos[0] - p[0], pos[1] - p[1]) < r, TOP = [SLIDE.x, -41];
const nearNow = () => { for (const k in GRADES) if (lock(k) && close(GRADES[k].stand, 11)) return 'x' + k; for (const k in GAMES) if (close(GRADES[k].stand, 11)) return 'g' + k; if (close(SPOTS.pond.at, 15)) return 'boat'; if (close(SPOTS.dice.at, 13)) return 'dice'; if (y > 5.4 && close(TOP, 4.5)) return 'slide'; if (close(SPOTS.slide.stand, 9) && y < 1) return 'climb'; return ''; }, ACT = { boat: '종이배 타기', dice: '주사위 굴리기', slide: '미끄럼틀 타기', climb: '책 계단 오르기' };
const paintAct = () => { $('#act').hidden = !near; $('#act2').hidden = $('#act3').hidden = near !== 'g1'; $('#act2').textContent = '몇 마리 낚시'; $('#act3').textContent = '지우개 대왕 쫓기'; { const two = near[0] === 'g' && UNITS[term2(+near[1])]; $('#act4').hidden = !two; $('#act4').textContent = `${near[1]}학년 2학기 길`; } $('#act').textContent = near[0] === 'x' ? `${near[1]}학년 잠김` : UNITS[near[1]] && near[0] === 'g' ? `${near[1]}학년 ${UNITS[term2(+near[1])] ? '1학기 길' : '길로 들어가기'}` : near[0] === 'g' ? `${GAMES[near[1]][1]} ${done[near[1]] ? '한 번 더' : '시작'}` : ACT[near] || ''; };
$('#act2').onclick = () => { snd.wake(); snd.tap(); play('1'); };
$('#act4').onclick = () => { snd.wake(); snd.tap(); if (near[0] === 'g') openPath(term2(+near[1])); };
$('#act3').onclick = () => { snd.wake(); snd.tap(); startChase(); };
$('#act').onclick = () => { snd.wake(); snd.tap(); if (near[0] === 'x') lockSay(near[1]); else if (near[0] === 'g' && UNITS[near[1]]) openPath(+near[1]); else if (near[0] === 'g') play(near[1]); else if (near === 'boat') sail(); else if (near === 'dice') dice(); else if (near === 'slide') slide(); else if (near === 'climb') walkTo([SLIDE.x, -42]); };
// ---------- 종이배·미끄럼틀·주사위 ----------
let ride = 0; const sail = async () => { mode = 'ride'; ride = 1; way = []; root.classList.add('busy'); D.bo.rider = me; snd.great(); await wait(7400); if (D.bo.rider !== me) return; D.bo.rider = null; [pos[0], pos[1]] = SPOTS.pond.stand; y = 0; ride = 0; mode = 'walk'; root.classList.remove('busy'); cheer = 1.5; ar.say('한 바퀴 돌았어요!', '#FFD23D', 1800); };
const slide = () => { mode = 'ride'; ride = 2; way = []; root.classList.add('busy'); pos[0] = SLIDE.x; pos[1] = SLIDE.z0; slid = 0; snd.great(); }; let slid = 0;
function dice() { const q = spots.roll(); if (!q) return; mode = 'quiz'; way = []; root.classList.add('busy'); snd.pop(2); shot = { pos: [46, 20, 66], look: [46, 1, 37], tall: [46, 34, 78] }; setTimeout(() => { if (mode !== 'quiz') return; $('#mission').hidden = false; $('#dots').replaceChildren(); $('#ask').textContent = q.ask; $('#ask').classList.add('big2'); $('#tip').textContent = '주사위 두 개를 보고 골라요'; const end = () => { $('#mission').hidden = true; $('#ask').classList.remove('big2'); shot = null; mode = 'walk'; root.classList.remove('busy'); }; $('#ctl').hidden = false; $('#ctl').replaceChildren(...q.list.map((v) => { const b = el0('button', 'big', String(v)); b.type = 'button'; b.onclick = () => { if (v === q.v) { snd.good(); addStar(1); fx.burst(46, 6, 38, { n: 34, power: 8 }); $('#tip').textContent = `맞았어요! 답은 ${q.v}이에요`.replace(/([2459])이에요/, '$1예요'); cheer = 2; [...$('#ctl').children].forEach((x) => { x.disabled = true; }); setTimeout(end, 1500); } else { snd.soft(); b.disabled = true; $('#tip').textContent = '아깝다! 점을 하나씩 세어 봐요'; } }; return b; }), (() => { const b = el0('button', 'mid', '그만'); b.type = 'button'; b.onclick = end; return b; })()); }, 1300); }
// ---------- 1학년 달리기: 지우개 대왕 쫓기 ----------
async function startChase() {
  if (chase || opening) return; opening = true; mode = 'hold'; way = []; root.classList.add('busy'); $('#fade').classList.add('on'); await wait(260); const G = new Chase(R, root, ar, { who, done: (r) => { addStar(r.stars); endChase(); ar.shout('미션 성공!', '#FFE07A'); cheer = 3; } }); G.done.best = (g) => { done[1] = Math.max(done[1] || 0, g); tags.find((z) => z.grade === '1').b.textContent = `1학년 ${'★'.repeat(done[1])}`; };
  try { await G.load(); } catch (e) { console.error(e); opening = false; G.close(); $('#fade').classList.remove('on'); mode = 'walk'; root.classList.remove('busy'); ar.say('놀이를 불러오지 못했어요. 다시 눌러 주세요', '#F98F3F', 3000); return; } opening = false; if (!live) { G.close(); $('#fade').classList.remove('on'); return; } chase = G; root.classList.add('chasing'); ar.sayEl.hidden = true; fx.stop(); size(); await wait(120); $('#fade').classList.remove('on'); G.start(); }
function endChase() { chase.close(); chase = null; ar.run++; root.classList.remove('chasing', 'busy'); mode = 'walk'; R.toneMapping = T.NeutralToneMapping; size(); paintAct(); }
// ---------- 학년 길: 길 → 미션 → 길이 이어짐 ----------
const PLAYS = { seed: SeedGame, rover: RoverGame, town: TownGame, bot: BotGame, shield: ShieldGame, wheel: WheelGame, range: HillGame, light: LightGame, mirror: MirrorGame, mine: MineGame, chest: ChestGame, mean: MeanGame, paint: PaintGame, sail: SailGame, curl: CurlGame, fence: FenceGame, cable: CableGame, kite: KiteGame, tiles: TileGame, share: ShareGame, ring: RingGame, choco: ChocoGame, cook: CookGame, eggs: EggsGame, shop: ShopGame, mole: MoleGame, fly: FlyGame, post: PostGame, chart: ChartGame, wall: WallGame, flat: FlatGame, pop: PopGame, clock: ClockGame, egg: EggGame, train: TrainGame, candy: CandyGame, bus: BusGame, roll: RollGame, cart: CartGame, comp: CompGame, bead: BeadGame, tower: TowerGame, peg: PegGame, gate: GateGame, worm: WormGame, sort: SortGame, field: FieldGame, safe: SafeGame, cut: CutGame, ship: ShipGame, block: BlockGame, car: CarGame, dig: DigGame, lock: LockGame, gear: GearGame, mach: MachGame, pillar: PillarGame, pipe: PipeGame, land: LandGame, frac: FracGame, solid: SolidGame, dec: DecGame, ratio: RatioGame, pie: PieGame, vol: VolGame, big: BigGame, angle: AngleGame, mul: MulGame, move: MoveGame, bar: BarGame };
let road = null; const swap = async (f) => { if (opening) return; opening = true; $('#fade').classList.add('on'); await wait(260); try { await f(); } catch (e) { console.error(e); ar.say('불러오지 못했어요. 다시 눌러 주세요', '#F98F3F', 3000); } size(); opening = false; await wait(120); $('#fade').classList.remove('on'); };
const openPath = (g, old = null) => swap(async () => { mode = 'hold'; way = []; root.classList.add('busy', 'chasing'); ar.sayEl.hidden = true; fx.stop(); prog[g] ||= { n: 0, stars: [] }; road = new Path(R, root, ar, { who, grade: g, prog: prog[g], play: openPlay, done: () => swap(async () => endPath()), turn: (k) => { if (!opening) { if (chase && chase !== road) return; const old = road; openPath(k, old); } } }); await road.load(); old?.close(); chase = road; });
const endPath = () => { const was = Object.keys(GRADES).filter((k) => tags.some((q) => q.grade === k && q.b.classList.contains('lock'))), got = was.find((k) => !lock(k)); near = ''; paintLocks(); if (got) setTimeout(() => { snd.great(); ar.shout(`${got}학년이 열렸어요!`, '#FFE07A'); }, 700); if (chase && chase !== road) chase.close(); road?.close(); road = chase = null; ar.run++; root.classList.remove('chasing', 'busy'); mode = 'walk'; R.toneMapping = T.NeutralToneMapping; size(); paintAct(); };
function openPlay(item, won) { swap(async () => { const back = (n) => swap(async () => { P.close(); ar.run++; chase = road; road.show(true); if (n) setTimeout(() => road && won(n), 420); }), P = new PLAYS[item.unit.id](R, root, ar, { who, item, done: back, quit: () => back(0) }); await P.load(); road.show(false); chase = P; setTimeout(() => P.live && P.start(), 300); }); }
// ---------- 미션 ----------
let game = null, shot = null, held = 0; const W = { S, fx, cam, calm: () => ar.calm, tip: (t) => { $('#tip').textContent = t; } }, dots = () => $('#dots').replaceChildren(...[0, 1, 2].map((i) => el0('i', i < held ? 'on' : '', '')));
async function fade(f) { $('#fade').classList.add('on'); await wait(270); f(); await wait(130); $('#fade').classList.remove('on'); }
async function play(k) {
  mode = 'hold'; way = []; held = 0; root.classList.add('busy'); let G; await fade(() => { G = game = new GAMES[k][0](W); shot = G.cam; snap = true; }); if (!live) return quit(); $('#mission').hidden = false; let n = 0; const next = () => { mode = 'game'; $('#ask').textContent = G.ask(n); W.tip(G.tip()); $('#ctl').hidden = false; dots(); };
  G.controls($('#ctl'), async () => { if (mode !== 'game' || !G.check()) return; mode = 'hold'; $('#ctl').hidden = true; held++; n++; dots(); addStar(1); W.tip(G.note || '딱 맞았어요! 별을 얻었어요.'); await wait(1600); if (game !== G) return; if (n < 3) return next(); $('#mission').hidden = true; done[k] = 1; await fade(quit); ar.shout('미션 성공!', '#FFE07A'); snd.great(); cheer = 3; paintAct(); const q = GRADES[k].at; fx.burst(q[0], 10, q[1] + 4, { n: 50, power: 12 }); fx.ring(pos[0], 0.4, pos[1], 12, '#FFD23D', { life: 0.9 }); tags.find((z) => z.grade === k).b.textContent = `${k}학년 ★`; }); next();
}
function quit() { game?.end(); game = null; shot = null; snap = true; $('#mission').hidden = true; mode = 'walk'; root.classList.remove('busy'); }
// ---------- 화면 크기와 빠르기 ----------
let level = 0, slow = 0, n = 0, snap = true, draw = true; const size = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, [1.75, 1.25, 1, 0.75][level])); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); R.shadowMap.needsUpdate = true; snap = true; if (chase) { const k = R.getPixelRatio(); chase.size(w * k, h * k, level); } }; addEventListener('resize', size); size();
const eye = new T.Vector3(0, 90, 130), look = new T.Vector3(), E1 = new T.Vector3(), L1 = new T.Vector3(), v3 = new T.Vector3(), q3 = new T.Vector3();
const clear = (e) => { const C = Math.cos(e), dx = Math.sin(yaw) * C, dy = Math.sin(e), dz = Math.cos(yaw) * C; for (let d = 4; d < dist; d += 1) { const a = L1.x + dx * d, b = L1.y + dy * d, k = L1.z + dz * d; if (b > 17) return dist; if (Math.abs(a) < EDGE.x1 && Math.abs(k) < EDGE.z1 && ground.top(a, k) > b) return d; } return dist; }; let lift = 0;
function tick(dt) {
  if (live && (mode === 'walk' || mode === 'map')) {
    let ix = pad[0] + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), iz = pad[1] + (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), q = Math.hypot(ix, iz), tx = 0, tz = 0; const fast = !air && onTape(...pos), SP = fast ? 27 : 19;
    if (q > 0.15) { way = []; then = null; q = Math.max(1, q); const C = Math.cos(yaw), s = Math.sin(yaw); tx = (ix * C + iz * s) / q * SP; tz = (-ix * s + iz * C) / q * SP; }
    else if (way.length) { while (way.length > 1 && Math.hypot(way[0][0] - pos[0], way[0][1] - pos[1]) < 1.1) way.shift(); const a = way[0][0] - pos[0], b = way[0][1] - pos[1], d = Math.hypot(a, b); if (way.length === 1 && d < 0.8) { way = []; const f = then; then = null; f?.(); } else { tx = a / d * SP; tz = b / d * SP; } }
    const e = 1 - Math.exp(-13 * dt); vx += (tx - vx) * e; vz += (tz - vz) * e; if (Math.hypot(vx, vz) > 0.1) { const w = [...pos]; [pos[0], pos[1]] = ground.move(pos, vx * dt, vz * dt, y, air); if (way.length && Math.hypot(pos[0] - w[0], pos[1] - w[1]) < dt * 2) { rest += dt; if (rest > 0.5) { way = []; rest = 0; then?.(); then = null; } } else rest = 0; }
    const g = Math.min(ground.under(...pos, 0.5), 99), fell = air; if (air || y - g > 1.7) { if (!air) peak = y; air = true; vy -= 48 * dt; y += vy * dt; peak = Math.max(peak, y); if (y <= g && vy < 0) { const b = spots.land(...pos, peak - g); y = g; if (b) { vy = b; peak = y; } else { vy = 0; air = false; land = 1; fx.burst(pos[0], g + 0.3, pos[1], { n: 9, power: 5, up: 2.5, size: 0.22, colors: [0xEFFFF6, 0xFFF3DA] }); snd.pop(-5); } } } else { const b = Math.abs(g - 1.6) < 0.1 ? spots.land(...pos, 0) : 0; if (b && !fell) { vy = b * 0.8; air = true; } else y += (g - y) * Math.min(1, dt * 18); }
    if (!air) spots.step1(...pos); spots.pick(pos[0], y, pos[1]); const go = Math.hypot(vx, vz); if (go > 1.5) { face += turn(face, Math.atan2(vx, vz)) * Math.min(1, dt * 12); foot += dt * go; if (foot > (fast ? 3 : 5) && !air) { foot = 0; fx.burst(pos[0] - vx * 0.06, y + 0.2, pos[1] - vz * 0.06, { n: fast ? 3 : 2, power: 2, size: 0.2, life: 0.5, colors: fast ? [0xFFE98A, 0xFFFFFF] : [0xDFF7EC] }); } }
    bob += dt * (go > 1.5 ? 11 : 2.6); land = Math.max(0, land - dt * 4); const mv = go > 1.5 && !air, j = ar.calm ? 0 : mv ? Math.abs(Math.sin(bob)) : 0, sq = ar.calm ? 0 : air ? Math.max(-0.16, Math.min(0.2, vy * 0.008)) : mv ? (j - 0.5) * 0.16 : Math.sin(bob) * 0.018 - Math.sin(land * Math.PI) * 0.2; me.position.set(pos[0], y + j * 0.95, pos[1]); me.scale.set(SIZE * (1 - sq * 0.55), SIZE * (1 + sq), SIZE * (1 - sq * 0.55)); me.rotation.set(mv ? 0.1 : 0, face, mv && !ar.calm ? Math.sin(bob) * 0.08 : 0); myBlob.position.set(pos[0], g + 0.16, pos[1]); myBlob.scale.setScalar(Math.max(0.3, 1 - (y + j - g) * 0.05)); lastTop = g;
    if (mode === 'walk') { const k = nearNow(); if (k !== near) { near = k; paintAct(); } const z = Object.keys(GRADES).find((k) => close(GRADES[k].at, 17)), s = Object.values(SPOTS).find((s) => close(s.at, s.r + 3)), t = z ? `${z}학년 ${GRADES[z].name}` : s ? s.name : onTape(...pos) ? '줄자 길' : '수학랜드'; if (t !== here) { here = t; $('#where').textContent = t; } }
  } else if (ride === 1 && me) { const b = D.bo.boat; pos[0] = 21 + b.position.x; pos[1] = 3 + b.position.z; y = b.position.y + 0.7; me.position.set(pos[0], y, pos[1]); me.scale.setScalar(SIZE * 0.8); me.rotation.set(b.rotation.x, b.rotation.y + Math.PI / 2, b.rotation.z); myBlob.position.y = -50; }
  else if (ride === 2 && me) { slid += dt * 1.2; const u = Math.min(1, slid * slid); pos[1] = lerp(SLIDE.z0, SLIDE.z1 + 2, u); y = SLIDE.y * (1 - u); me.position.set(pos[0], y + 0.5, pos[1]); me.rotation.set(0.25, 0, Math.sin(time * 16) * 0.06); face = 0; yaw += turn(yaw, 0) * dt * 3; if (Math.random() < 0.5) fx.burst(pos[0], y + 0.6, pos[1] - 2, { n: 2, power: 3, size: 0.2, colors: [0xFFE98A, 0xFFFFFF] }); if (u >= 1) { ride = 0; mode = 'walk'; root.classList.remove('busy'); vz = 26; y = 0; cheer = 1.5; addStar(1); ar.say('슝! 별 하나를 얻었어요', '#FFD23D', 1700); } }
  if (me) { cheer = Math.max(0, cheer - dt); const C = me.userData, m = cheer || air || ride ? 'cheer' : 'smile'; if (m !== C.m) me.mood(C.m = m); }
  flag.visible = way.length > 2; flag.rotation.z = time; flag.scale.setScalar(1 + Math.sin(time * 6) * 0.1);
  for (const B of bots) { B.g.visible = B.blob.visible = !live || B.id !== who; B.rest -= dt; const d0 = Math.hypot(B.x - pos[0], B.z - pos[1]); let go = false; if (live && mode === 'walk' && d0 < 7) { if (!B.hi) { B.hi = 1; B.g.mood('cheer'); setTimeout(() => B.g.mood('smile'), 1800); } B.g.rotation.y += turn(B.g.rotation.y, Math.atan2(pos[0] - B.x, pos[1] - B.z)) * Math.min(1, dt * 7); if (d0 < 4 && !B.way.length) B.rest = 0; } else if (d0 > 12) B.hi = 0; if (B.rest < 0 && (d0 > 7 || B.way.length || d0 < 4)) { if (!B.way.length) { const L = [...Object.values(GRADES), ...Object.values(SPOTS)], t = L[Math.floor(Math.random() * L.length)], p = t.stand || t.at; if (busy < 1) { busy = 0.4; B.way = ground.route([B.x, B.z], [p[0] + (Math.random() - 0.5) * 10, p[1] + (Math.random() - 0.5) * 4], 0).way; } } else { const w = B.way[0], a = w[0] - B.x, b = w[1] - B.z, d = Math.hypot(a, b), s = Math.min(d, 9 * dt); go = true; if (d < 0.6) { B.way.shift(); if (!B.way.length) B.rest = 3 + Math.random() * 5; } else { B.x += a / d * s; B.z += b / d * s; B.g.rotation.y += turn(B.g.rotation.y, Math.atan2(a, b)) * Math.min(1, dt * 7); } } } B.y += (Math.min(ground.under(B.x, B.z, 0.5), 6) - B.y) * Math.min(1, dt * 12); B.hop += dt * (go ? 9 : 2.6); const j = ar.calm ? 0 : Math.abs(Math.sin(B.hop)) * (go ? 0.9 : 0.1); B.g.position.set(B.x, B.y + j, B.z); B.blob.position.set(B.x, B.y + 0.15, B.z); }
  busy = Math.max(0, busy - dt) || 0; spots.tick(dt, time); game?.tick(dt, time); D.tick(time, dt, cam, ar.calm, fx); fx.move(dt, time); mote.rotation.y = ar.calm ? 0 : Math.sin(time * 0.05) * 0.12; mote.position.y = ar.calm ? 0 : Math.sin(time * 0.3) * 1.5;
  // 카메라
  const wide = !live || mode === 'map', A = cam.aspect; $('#tilt').hidden = ar.calm || level > 0 || !!shot; if (shot) { const s = A < 0.8 && shot.tall ? shot.tall : shot.pos; E1.set(...s); L1.set(...shot.look); } else if (wide) { const k = A > 1.78 ? 1 : 1.78 / A, sway = live || ar.calm ? 0 : Math.sin(time * 0.15) * 10; E1.set(sway, 92 * k ** 1.05, 128 * k ** 0.8); if (A < 0.8) E1.set(sway, 235 / A, 92 / A); L1.set(0, 0, A < 0.8 ? -2 : -7); } else { L1.set(pos[0], y * 0.7 + 4.5, pos[1] - 1); let best = -1, ad = 0; for (const a of [0, 0.25, 0.5, 0.75]) { const q = clear(el + a); if (q > best + 2) { best = q; ad = a; } if (q >= dist) break; } lift = snap ? ad : lerp(lift, ad, Math.min(1, dt * 3)); const e = Math.min(1.35, el + lift), C = Math.cos(e), k = A < 0.8 ? 1.25 : 1; E1.set(L1.x + Math.sin(yaw) * C * dist * k, L1.y + Math.sin(e) * dist * k, L1.z + Math.cos(yaw) * C * dist * k); }
  { const d = E1.distanceTo(L1); S.fog.near = Math.max(190, d * 1.15); S.fog.far = Math.max(420, d * 2.3); }
  const f = snap ? 1 : 1 - Math.pow(wide ? 0.04 : 0.008, dt); eye.lerp(E1, f); look.lerp(L1, snap ? 1 : Math.min(1, f * 1.3)); snap = false; cam.position.copy(eye); cam.lookAt(look); dome.position.copy(eye); if (shot) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.11, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset();
  const Z = wide ? 104 : game ? 30 : 48; if (sun.shadow.camera.right !== Z) { Object.assign(sun.shadow.camera, { left: -Z, right: Z, top: Z, bottom: -Z, far: 330 }); sun.shadow.camera.updateProjectionMatrix(); } const o = wide ? { x: 0, y: 0, z: 0 } : L1; sun.position.set(Math.round(o.x) - 70, 124, Math.round(o.z) + 66); sun.target.position.set(Math.round(o.x), 0, Math.round(o.z)); if (n % (level > 1 ? 4 : 2) === 0) R.shadowMap.needsUpdate = true; names(wide);
}
let busy = 0; const dir = new T.Vector3();
function names(wide) { $('#tags').classList.toggle('wide', !!wide); cam.updateMatrixWorld(); cam.getWorldDirection(dir); const small = innerWidth < 700; for (const q of tags) { const p = q.at(); v3.set(...p); const d = v3.distanceTo(cam.position); let on = live && !shot && mode !== 'ride' && q3.copy(v3).sub(cam.position).dot(dir) > 1; if (on && q.who) on = wide ? q.b === myTag : d < 95; if (on && q.spot) on = wide ? !small : d < 130 && !close(SPOTS[q.k].at, SPOTS[q.k].r + 9); if (on) { v3.project(cam); on = Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05; } if (!on) { if (!q.b.hidden) q.b.hidden = true; continue; } if (q.b.hidden || !q.w) { q.b.hidden = false; q.w = q.b.offsetWidth / 2 + 4; } q.b.style.transform = `translate(${Math.max(q.w ??= 0, Math.min(innerWidth - q.w, (v3.x + 1) / 2 * innerWidth)).toFixed(1)}px,${((1 - v3.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-50%)`; } }
let last = 0; requestAnimationFrame(function loop(ms) { requestAnimationFrame(loop); if (document.hidden) { last = ms; return; } const raw = last ? (ms - last) / 1000 : 0.016, dt = Math.min(0.1, raw); last = ms; time += dt; n++; if (chase) { chase.frame(dt * (chase.rate ?? 1)); if (draw) chase.render(n); } else { tick(dt); if (draw) R.render(S, cam); } if (live && n > 40 && draw) { slow = raw > 0.034 ? slow + 1 : Math.max(0, slow - 1.5); if (slow > 50 && level < 3) { level++; slow = 0; size(); } } });
// 화면 점검용: ?test 일 때만
if (new URLSearchParams(location.search).has('test')) globalThis.ML = { units: (g) => UNITS[g].units, pos, get y() { return y; }, get mode() { return mode; }, get game() { return game; }, get chase() { return chase; }, get road() { return road; }, openPlay, openPath, startChase, get bag() { return bag; }, get near() { return near; }, get way() { return way; }, get level() { return level; }, spots, ground, goTo, walkTo, setMap, cam, R, T, draw: (v) => { draw = v; R.shadowMap.needsUpdate = true; }, put: (x, z) => { pos[0] = x; pos[1] = z; y = ground.under(x, z, 0.5); way = []; snap = true; }, snap: () => { snap = true; } };
