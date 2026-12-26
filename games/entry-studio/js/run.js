// ▶ 엔트리 엔진으로 진짜 실행. 엔진은 「우리 반 게임 월드」의 것을 함께 써요(처음 누를 때만 받아요).
import { loadEngine, stop as stopEngine } from '../../entry-playground/js/player.js';
import { build, tar, entFiles } from './project.js';
import { allPics, sounds } from './pics.js';
let E = null, holder = null, key = '';
const LIB = new URL('../../entry-playground/vendor', import.meta.url).href;
/** box 안에서 작품을 열어요(아직 시작 전) */
export async function open(box, S, { slow = false, mute = true, onStep } = {}) {
  E = await loadEngine(onStep); const pics = await allPics(S);
  if (!holder) { holder = document.createElement('div'); holder.className = 'entry-holder'; box.append(holder); E.init(holder, { type: 'minimize', libDir: LIB, entryDir: '/entry', textCodingEnable: false, hardwareEnable: false, expansionDisable: true, aiUtilizeDisable: true, useWebGL: false }); window.onbeforeunload = null; }
  else { if (holder.parentNode !== box) box.append(holder); stopEngine(); try { E.clearProject(); } catch { /* 처음 */ } }
  E.loadProject(build(S, pics, sounds(), { speed: slow ? 8 : 60 })); try { E.engine.setSpeedMeter ? 0 : 0; E.FPS = slow ? 8 : 60; } catch { /* 괜찮아요 */ }
  sound(!mute); key = JSON.stringify(S.code) + S.objs.length; await ready(); return key;
}
/** 그림이 모두 뜰 때까지 기다려요(뜨기 전에 시작하면 「닿았는가?」에서 엔진이 멈춰요) */
async function ready() { const ok = () => E.container.getAllObjects().every((o) => { try { const q = o.entity.object; return !q || !q.image || (q.image.complete !== false && !!q.getBounds()); } catch { return true; } }); for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 40)); if (i > 1 && ok()) return; } }
export function sound(on) { try { createjs.Sound.muted = !on; } catch { /* 소리 없는 기기 */ } }
export function go() { if (E && E.engine.state !== 'run') { E.engine.toggleRun(); const c = holder.querySelector('canvas'); if (c) { c.tabIndex = 0; c.focus({ preventScroll: true }); } } }
export function stop() { stopEngine(); }
export const state = () => (E && E.engine ? E.engine.state : 'none');
/** 지금 실행되고 있는 블록 번호들 */
export function active() {
  const s = new Set(); if (state() !== 'run') return s;
  try { E.container.getAllObjects().forEach((o) => { [o.script].forEach((c) => (c.executors || []).forEach((x) => { const b = x.scope && x.scope.block; for (let q = b, i = 0; q && i < 12; i++) { const id = q.id || (q.data && q.data.id); if (id) s.add(id); q = q.getParentBlock ? null : null; } (x._callStack || []).forEach((z) => { if (z.block && z.block.id) s.add(z.block.id); }); })); }); } catch { /* 엔진 속 모양이 다르면 표시만 안 해요 */ }
  return s;
}
/** 오브젝트 자리와 변수 값(디버깅 창) */
export function watch() {
  if (!E || !E.container) return null; const r = (v) => Math.round(v * 10) / 10;
  try { const sc = E.scene.selectedScene && E.scene.selectedScene.id; return { scene: sc, objs: E.container.getAllObjects().filter((o) => o.scene.id === sc && !o.lock).map((o) => ({ id: o.id, name: o.name, x: r(o.entity.getX()), y: r(o.entity.getY()), dir: r(o.entity.getDirection()), size: r(o.entity.getSize()), on: o.entity.getVisible(), clones: (o.getClonedEntities ? o.getClonedEntities() : []).length })), vars: E.variableContainer.variables_.filter((v) => v.type === 'variable' || v.type_ === 'variable' || !v.type).filter((v) => !/^(초시계|대답)$/.test(v.getName ? v.getName() : v.name_)).map((v) => ({ name: v.getName ? v.getName() : v.name_, value: v.getValue() })) }; } catch { return null; }
}
/** 화면 단추로 키보드 누르기(태블릿) */
export function press(code, down) { if (!E) return; const k = E.pressedKeys, i = k.indexOf(code); if (down) { if (i < 0) k.push(code); if (state() === 'run') E.engine.fireEventWithValue('keyPress', code); } else if (i >= 0) k.splice(i, 1); }
/** 「묻고 대답 기다리기」: 지금 묻고 있나 · 답 보내기(태블릿에서도 쓰게 화면 아래에 칸을 하나 더 둬요) */
export const asking = () => { try { return state() === 'run' && !!E.stage.inputField && !E.stage.inputField._isHidden; } catch { return false; } };
export function reply(v) { if (!asking()) return; E.stage.inputField.value(String(v)); E.dispatchEvent('canvasInputComplete'); }
/** 엔트리에서 여는 파일 */
export async function entFile(S) {
  const pics = await allPics(S), use = new Map([...pics].filter(([k]) => k !== '게임끝' && k !== '게임끝#2' || JSON.stringify(S.code).includes('start_scene'))), t = tar(entFiles(S, use, sounds()));
  if (typeof CompressionStream !== 'function') return new Blob([t]); return new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
