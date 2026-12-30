// 생동감 효과: 땅·돌의 결, 물체 밑 그늘, 하늘빛, 날리는 것, 돌가루와 반짝임. 모두 가벼운 것만 써요.
// 나라마다 scene.js 의 conf.mood 로 골라요. mood 가 없으면 아무것도 바뀌지 않아요.
//   mood: { light: 햇빛 색, sun·hemi: 세기, glow: [색, x, y, z, 크기], air: { n, kind: 'leaf'|'dot', cols, size, fall, wind, box, at }, puff: 돌가루 색 }
import { THREE as T, C, rnd, calm } from './stage.js';

const art = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const NOISE = 'float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }';
// q: 물체 위의 자리(실제 크기), 멀어서 잘게 보이는 결은 저절로 사라져요
const WEAVE = {
  grass: 'float fw=1.-smoothstep(.25,.8,fwidth(q.x*3.)+fwidth(q.y*3.)); g=.9+.2*vn(q*.42)+.1*(vn(q*1.5)-.5); vec2 b=vec2(q.x*4.2+q.y*.9,q.y*1.5-q.x*.4); g+=(vn(b)-.5)*.3*fw; tint=mix(vec3(1.),vec3(1.07,1.02,.84),smoothstep(.45,.8,vn(q*.2+7.)));',
  brick: 'float R=.42,W=.95,r=floor(q.y/R); vec2 u=vec2(q.x/W+mod(r,2.)*.5,q.y/R),f=fract(u); float fw=1.-smoothstep(.2,.7,fwidth(u.y)); float e=min(min(f.x,1.-f.x)*W,min(f.y,1.-f.y)*R); float k=h1(vec2(floor(u.x),r)); g=1.+(k-.5)*.2*fw; tint=mix(vec3(1.),k>.6?vec3(1.05,.97,.9):vec3(.98,1.,1.),fw); g*=mix(1.,.72+.28*smoothstep(.015,.055,e),fw); g+=.08*fw*smoothstep(.055,.1,e)*(1.-smoothstep(.1,.16,e)); g+=(vn(q*5.)-.5)*.12*fw; g*=.94+.12*vn(q*.6);',
  rock: 'g=.92+.16*vn(q*1.1)+(vn(q*5.)-.5)*.14;',
};
// 재질에 결을 입혀요. 색은 그대로 두고 밝기만 살짝 달라져서, 아이가 색을 바꿔도 결이 남아요
export function weave(m, kind) {
  if (!m || m.userData.weave) return m; m.userData.weave = kind;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 wm=modelMatrix;\n#ifdef USE_INSTANCING\nwm=modelMatrix*instanceMatrix;\n#endif\nvQ=position*vec3(length(wm[0].xyz),length(wm[1].xyz),length(wm[2].xyz)); vO=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ; varying vec3 vO; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 a=abs(vO); vec2 q=a.y>.55?vQ.xz:(a.x>a.z?vQ.zy:vQ.xy); float g=1.; vec3 tint=vec3(1.); ${WEAVE[kind]} diffuseColor.rgb*=g*tint; }`);
  };
  m.customProgramCacheKey = () => `weave-${kind}`; return m;
}
// 나무·건물 밑 그늘. list: [[x, z, 반지름, 땅 높이]], high(x, z): 비탈이면 땅 높이 함수
export function shade(g, list, high = () => 0, dark = 0.42) {
  const t = art(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
  const m = new T.InstancedMesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ map: t, color: '#4A4426', transparent: true, opacity: dark, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), list.length), o = new T.Object3D(), z = new T.Vector3(0, 0, 1), v = new T.Vector3(), e = 0.7;
  list.forEach(([x, q, r], i) => { v.set(high(x - e, q) - high(x + e, q), 2 * e, high(x, q - e) - high(x, q + e)).normalize(); o.quaternion.setFromUnitVectors(z, v); o.position.set(x, high(x, q), q).addScaledVector(v, 0.06); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.frustumCulled = false; m.renderOrder = 1; g.add(m); return m;
}
const leaf = (x, r) => { x.beginPath(); x.moveTo(0, -r); x.bezierCurveTo(r * 0.9, -r * 0.5, r * 0.75, r * 0.5, 0, r); x.bezierCurveTo(-r * 0.75, r * 0.5, -r * 0.9, -r * 0.5, 0, -r); x.fill(); };
const dot = (kind) => art(64, 64, (x) => {
  x.fillStyle = '#fff'; if (kind === 'leaf') { x.translate(32, 32); leaf(x, 27); x.strokeStyle = 'rgba(120,60,30,.4)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, 22); x.stroke(); return; }
  if (kind === 'star') { x.translate(32, 32); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 30; x.lineTo(Math.sin(a) * r, Math.cos(a) * r); } x.fill(); return; }
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(kind === 'dot' ? 0.6 : 0.3, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});
const FRAG = 'uniform sampler2D map; uniform float dim; varying vec4 vC; varying float vR; void main(){ vec2 p=gl_PointCoord-.5; float s=sin(vR),k=cos(vR); p=vec2(p.x*k-p.y*s,p.x*s+p.y*k)*1.3+.5; if(p.x<0.||p.y<0.||p.x>1.||p.y>1.) discard; vec4 t=texture2D(map,p); float a=t.a*vC.a; if(a<.02) discard; gl_FragColor=vec4(vC.rgb*t.rgb*dim,a);\n#include <colorspace_fragment>\n}';
const SIZE = 'gl_PointSize=clamp(S*projectionMatrix[1][1]*H*.5/max(-v.z,.5),1.,120.);';
const points = (g, u, vert) => { const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: vert, fragmentShader: FRAG })); m.frustumCulled = false; m.renderOrder = 3; return m; };

export function createFx(E, mood) {
  const none = () => {}, on = !!mood; if (!on) return { on, weave: (m) => m, shade: none, sky: none, puff: none, joy: none, night: none, tick: none };
  const { S, look } = E, H = { value: 700 }, dim = { value: 1 }; let share = 1, air = null, glow = null;
  if (mood.light) look.sunC.set(mood.light); if (mood.sun) look.sun = mood.sun; if (mood.hemi) look.hemi = mood.hemi;
  // 돌가루와 반짝임: 정해 둔 개수를 돌려 써요
  const make = (n, kind) => {
    const P = new Float32Array(n * 3), K = new Float32Array(n * 4), Z = new Float32Array(n * 2), g = new T.BufferGeometry(), L = Array.from({ length: n }, () => ({ l: 0 })); let i = 0, live = false;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('col', new T.BufferAttribute(K, 4)); g.setAttribute('sz', new T.BufferAttribute(Z, 2));
    S.add(points(g, { map: { value: dot(kind) }, H, dim }, `uniform float H; attribute vec4 col; attribute vec2 sz; varying vec4 vC; varying float vR; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); vC=col; vR=sz.y; gl_Position=projectionMatrix*v; float S=sz.x; ${SIZE} }`));
    return {
      add(o) { const k = C(o.col); Object.assign(L[(i = (i + 1) % n)], { grow: 1.5, a: 0.75, g: 1, drag: 1.8, w: 0, r: rnd() * 6.3, ...o, L: o.l, c: [k.r, k.g, k.b] }); live = true; },
      tick(dt) { if (!live) return; live = false; L.forEach((q, j) => { if (q.l <= 0) { K[j * 4 + 3] = Z[j * 2] = 0; return; } live = true; q.l -= dt; const k = Math.max(0, q.l / q.L), e = Math.exp(-q.drag * dt); q.vx *= e; q.vz *= e; q.vy = q.vy * e - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.w * dt; P.set([q.x, q.y, q.z], j * 3); K.set([...q.c, q.a * Math.min(1, k * 1.8)], j * 4); Z[j * 2] = q.s * (1 + (1 - k) * q.grow); Z[j * 2 + 1] = q.r; }); for (const a of ['position', 'col', 'sz']) g.attributes[a].needsUpdate = true; },
    };
  };
  const dust = make(160, 'soft'), star = make(140, 'star');
  // 느린 기기: 처음 몇 초 동안 화면 수를 재서 느리면 날리는 것을 줄여요
  let sum = 0, cnt = 0, warm = 0;
  return {
    on, weave, shade,
    // 하늘빛과 날리는 것. g: 원래 자리 묶음이라 다른 나라로 옮기면 함께 사라져요
    sky(g) {
      if (mood.glow) { const [col, x, y, z, s] = mood.glow; glow = new T.Sprite(new T.SpriteMaterial({ map: art(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,.75)'); r.addColorStop(0.2, 'rgba(255,255,255,.34)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }), color: col, fog: false, depthWrite: false, transparent: true, toneMapped: false })); glow.position.set(x, y, z); glow.scale.setScalar(s); glow.renderOrder = -1; g.add(glow); }
      const q = mood.air; if (!q || calm) return; const P = [], K = [], R = [], geo = new T.BufferGeometry(); for (let i = 0; i < q.n; i++) { P.push(rnd(), rnd(), rnd()); const c = C(q.cols[i % q.cols.length]); K.push(c.r, c.g, c.b); R.push(rnd()); }
      geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('col', new T.Float32BufferAttribute(K, 3)); geo.setAttribute('seed', new T.Float32BufferAttribute(R, 1));
      const u = { map: { value: dot(q.kind) }, H, dim, t: { value: 0 }, sz: { value: q.size }, fall: { value: q.fall }, wind: { value: new T.Vector2(...q.wind) }, B: { value: new T.Vector3(...(q.box || [76, 26, 40])) }, O: { value: new T.Vector3(...(q.at || [0, 13, 6])) }, spin: { value: q.kind === 'leaf' ? 1 : 0 } };
      const m = points(geo, u, `uniform float t,H,sz,fall,spin; uniform vec2 wind; uniform vec3 B,O; attribute vec3 col; attribute float seed; varying vec4 vC; varying float vR; void main(){ vec3 p=position*B; float f=.6+seed*.7; p.y-=t*fall*f; p.x+=t*wind.x*f+sin(t*1.2+seed*40.)*.9; p.z+=t*wind.y*f+cos(t+seed*30.)*.9; p=mod(p,B); vec3 k=min(p,B-p)/B; vC=vec4(col,smoothstep(0.,.12,min(k.x,min(k.y,k.z)))); vR=spin*(seed*6.3+t*(.8+seed*2.)); vec4 v=modelViewMatrix*vec4(p-B*.5+O,1.); gl_Position=projectionMatrix*v; float S=sz*(.65+seed*.7); ${SIZE} }`);
      g.add(m); air = { u, geo, n: q.n };
    },
    // 돌을 내려놓을 때 밑에서 퍼지는 가루
    puff(x, y, z, r = 1.2, n = 9) { if (calm) return; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(), v = 1.4 + rnd() * 1.4; dust.add({ x: x + Math.cos(a) * r, y: y + rnd() * 0.3, z: z + Math.sin(a) * r, vx: Math.cos(a) * v, vy: 0.5 + rnd() * 0.8, vz: Math.sin(a) * v, l: 0.7 + rnd() * 0.5, s: 0.8 + rnd() * 0.6, g: 0.5, a: 0.6, col: mood.puff || '#EFDDB8' }); } },
    // 고치기에 성공한 순간: 작품을 따라 반짝임이 솟아요. at: [[x, y, z]]
    joy(at) { const n = calm ? 1 : Math.max(2, Math.floor(72 / at.length)); at.forEach(([x, y, z], i) => setTimeout(() => { for (let j = 0; j < n; j++) star.add({ x: x + (rnd() - 0.5) * 2.4, y: y + rnd(), z: z + (rnd() - 0.5) * 2, vx: (rnd() - 0.5) * 3, vy: calm ? 0 : 5 + rnd() * 4, vz: (rnd() - 0.5) * 3, l: 1.4 + rnd() * 0.8, s: 0.9 + rnd() * 0.9, grow: 0.2, a: 1, g: 5, drag: 0.8, w: calm ? 0 : 3, col: ['#FFB51F', '#FFE27A', '#FF7F3E', '#FFC93D'][j % 4] }); }, i * 60)); },
    night(k) { dim.value = 1 - k * 0.5; if (glow) glow.material.opacity = 1 - k; },
    tick(dt, time) {
      H.value = E.canvas.height; dust.tick(dt); star.tick(dt); if (air) air.u.t.value = time;
      warm += dt; if (share === 1 && warm > 1.5 && dt > 0) { sum += dt; if (++cnt === 60) { if (sum / cnt > 0.036) { share = 0.5; air?.geo.setDrawRange(0, Math.round(air.n * share)); } sum = cnt = 0; } }
    },
  };
}
