// 작품 → 엔트리 작품(project.json)과 .ent 파일(계산만). 그림·소리는 밖에서 받아요.
//   pics: Map(그림 이름 → { url, w, h, bytes? }) · 그림 이름은 'pic' 또는 'pic#2'(두 번째 모양)
import { B, walk, usedVars, usedSignals } from './blocks.js';
export const SC = { game: 'gm01', end: 'ed01' };
const ind = (type, params = [], statements = [], id = '') => ({ id, x: 0, y: 0, type, params, statements, movable: null, deletable: 1, emphasized: false, readOnly: null, copyable: true, assemble: true, extensions: [] });
let seq = 0; const nid = () => 'q' + (++seq).toString(36);
export function build(S, pics, sounds = {}, opts = {}) {
  seq = 0; const vars = usedVars(S), sigs = usedSignals(S), vid = (n) => 'v' + String(vars.indexOf(n)).padStart(3, '0'), mid = (n) => 'm' + String(sigs.indexOf(n)).padStart(3, '0');
  const TEXT = new Set(['set_variable', 'change_variable', 'boolean_basic_operator']);
  const live = new Set(S.objs.filter((o) => o.r !== '배경').map((o) => o.id));
  const value = (kind, v, t) => {
    if (kind === 'c') return v ? block(v) : ind('True', [null], [], nid());
    if (v && typeof v === 'object') return block(v);
    if (kind === 'n') return ind(TEXT.has(t) ? 'text' : 'number', [String(v)], [], nid());
    if (kind === 'a') return ind('angle', [String(v)], [], nid());
    if (kind === 's') return ind('text', [String(v)], [], nid());
    if (kind === 'snd') return ind('get_sounds', ['snd_' + v], [], nid());
    if (kind === 'm') return mid(v); if (kind === 'v') return vid(v); if (kind === 'sc') return SC[v] || SC.end;
    if (/^(o|h|r)$/.test(kind) && /^\w+$/.test(v) && !/^(mouse|self|wall\w*)$/.test(v) && !live.has(v)) return kind === 'r' ? 'self' : 'mouse';
    return String(v);
  };
  function block(b) {
    const D = B[b.t], p = Array(D.n).fill(null); D.f.forEach((k, i) => { p[D.e[i]] = value(k, b.p[i], b.t); }); (D.fix || []).forEach(([i, v]) => { p[i] = v; });
    if (b.miss) p[0] = ind('False', [null], [], nid());
    const st = []; if (D.k && !D.hat) { st.push(list(b.k)); if (D.k === 2) st.push(list(b.k2)); }
    return ind(b.t, p, st, b.id || nid());
  }
  const list = (l) => (l || []).filter((b) => b.t !== 'todo').map(block);
  const script = (o) => JSON.stringify(((S.code[o.id] || {}).k || []).map((h) => (h.t ? [block(h), ...list(h.k)] : list(h.k))).filter((l) => l.length).map((l, i) => { l[0].x = 40; l[0].y = 40 + i * 260; return l; }));
  let toEnd = false; S.objs.forEach((o) => ((S.code[o.id] || {}).k || []).forEach((h) => walk(h.k, (b) => { if (b.t === 'start_scene' && b.p[0] === 'end') toEnd = true; })));
  const ends = S.objs.some((o) => o.sc === 'end'), objs = [];
  const add = (o, scene) => {
    const names = [o.pic, o.pic2 || o.pic + '#2'], bg = o.r === '배경', pl = names.map((n, i) => { const q = pics.get(n); return q ? { id: o.id + 'p' + (i + 1), dimension: { width: q.w, height: q.h }, name: `${o.n || '그림'}_${i + 1}`, imageType: 'png', fileurl: q.url, thumbUrl: q.url, ...(q.file ? { filename: q.file } : {}) } : null; }).filter(Boolean);
    if (!pl.length) return; const { width: w, height: h } = pl[0].dimension, k = bg ? Math.max(480 / w, 270 / h) : (o.size || 60) / ((w + h) / 2);
    objs.push({ id: o.id, name: o.n || o.r, script: script(o), objectType: 'sprite', rotateMethod: bg ? 'none' : 'vertical', scene: SC[scene], sprite: { pictures: pl, sounds: Object.entries(sounds).map(([s, q]) => ({ id: 'snd_' + s, name: q.name, duration: q.sec, ext: '.wav', fileurl: q.url, ...(q.file ? { filename: q.file } : {}) })) }, selectedPictureId: pl[0].id, lock: bg, entity: { x: bg ? 0 : o.x, y: bg ? 0 : o.y, regX: w / 2, regY: h / 2, scaleX: k, scaleY: k, rotation: 0, direction: 90, width: w, height: h, font: 'undefinedpx ', visible: true } });
  };
  const front = S.objs.filter((o) => o.r !== '배경'), back = S.objs.filter((o) => o.r === '배경');
  front.filter((o) => o.sc !== 'end').forEach((o) => add(o, 'game')); back.filter((o) => o.sc !== 'end').forEach((o) => add(o, 'game'));
  if (toEnd || ends) {
    front.filter((o) => o.sc === 'end').forEach((o) => add(o, 'end')); if (!front.some((o) => o.sc === 'end')) add({ id: 'theend', r: '기타', n: '게임 끝', pic: '게임끝', x: 0, y: 0, size: 170 }, 'end');
    if (back.some((o) => o.sc === 'end')) back.filter((o) => o.sc === 'end').forEach((o) => add(o, 'end')); else back.slice(0, 1).forEach((o) => add({ ...o, id: 'endbg' }, 'end'));
  }
  const variables = [...vars.map((n, i) => ({ name: n, id: vid(n), visible: true, value: 0, variableType: 'variable', isCloud: false, isRealTime: false, cloudDate: false, object: null, x: -232, y: -112 + i * 27 })), { name: '초시계', id: 'brih', visible: false, value: 0, variableType: 'timer', isCloud: false, isRealTime: false, cloudDate: false, object: null, x: 134, y: -70 }, { name: '대답', id: '1vu8', visible: false, value: 0, variableType: 'answer', isCloud: false, isRealTime: false, cloudDate: false, object: null, x: 150, y: -100 }];
  return { objects: objs, scenes: [{ id: SC.game, name: '게임 화면' }, ...(toEnd || ends ? [{ id: SC.end, name: '종료 화면' }] : [])], variables, messages: sigs.map((n) => ({ id: mid(n), name: n })), functions: [], tables: [], speed: opts.speed || 60, interface: { menuWidth: 280, canvasWidth: 480, object: objs[0] ? objs[0].id : undefined }, expansionBlocks: [], aiUtilizeBlocks: [], hardwareLiteBlocks: [], externalModules: [], externalModulesLite: [], name: S.title || '내 게임', isPracticalCourse: false };
}
// tar 묶기(ustar). files: [{ name, data: Uint8Array }]
export function tar(files) {
  const enc = new TextEncoder(), out = [];
  for (const f of files) {
    const h = new Uint8Array(512), put = (s, o) => h.set(enc.encode(s), o), oct = (n, l) => n.toString(8).padStart(l - 1, '0') + '\0';
    put(f.name, 0); put(oct(0o644, 8), 100); put(oct(0, 8), 108); put(oct(0, 8), 116); put(oct(f.data.length, 12), 124); put(oct(0, 12), 136); put('        ', 148); put('0', 156); put('ustar\0', 257); put('00', 263);
    let sum = 0; h.forEach((v) => { sum += v; }); put(sum.toString(8).padStart(6, '0') + '\0 ', 148); out.push(h, f.data, new Uint8Array((512 - (f.data.length % 512)) % 512));
  }
  out.push(new Uint8Array(1024)); const n = out.reduce((a, b) => a + b.length, 0), u = new Uint8Array(n); let o = 0; out.forEach((b) => { u.set(b, o); o += b.length; }); return u;
}
const AB = 'abcdefghijklmnopqrstuvwxyz0123456789';
const fname = () => Array.from({ length: 32 }, () => AB[Math.floor(Math.random() * 36)]).join('');
/** .ent 안에 들어갈 파일 목록 */
export function entFiles(S, pics, sounds) {
  const files = [], P = new Map(), Q = {}, dir = (n, k, e) => `${n.slice(0, 2)}/${n.slice(2, 4)}/${k}/${n}.${e}`;
  for (const [k, v] of pics) { const n = fname(); P.set(k, { ...v, url: `temp/${dir(n, 'image', 'png')}`, file: n }); files.push({ k, name: `temp/${dir(n, 'image', 'png')}`, data: v.bytes }, { k, name: `temp/${dir(n, 'thumb', 'png')}`, data: v.bytes }); }
  for (const [k, v] of Object.entries(sounds)) { const n = fname(); Q[k] = { ...v, url: `temp/${dir(n, 'sound', 'wav')}`, file: n }; files.push({ name: `temp/${dir(n, 'sound', 'wav')}`, data: v.bytes }); }
  const pj = build(S, P, Q); pj.objects.forEach((o) => o.sprite.pictures.forEach((p) => { p.thumbUrl = p.fileurl.replace('/image/', '/thumb/'); }));
  return [{ name: 'temp/project.json', data: new TextEncoder().encode(JSON.stringify(pj)) }, ...files];
}
