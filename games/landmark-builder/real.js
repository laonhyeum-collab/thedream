// 실제 같은 화면을 만드는 부품: 울퉁불퉁한 결(벽돌·바위·기와·흙), 구름 하늘과 하늘빛 반사, 잎이 달린 나무, 산맥, 빛 번짐
// 그림 파일 없이 모두 여기서 계산해요. 나라의 scene.js 에서 conf.real = { … } 로 켜요
//   real: { sunDir: 하늘에 보이는 해의 방향, cloud: 구름 양 0~1, glow: 해 둘레 색, lit: 구름 밝은 색, dim: 구름 그늘 색, env: 하늘빛 세기, swing: 저절로 도는 폭 }
import { THREE as T, C, calm } from './stage.js';

let sd = 9; const rs = () => { const s = Math.sin(++sd * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const time = { value: 0 };
// ───── 되풀이해도 이음매가 없는 얼룩 ─────
const N = 256, field = (() => {
  const h = (x, y, p, s) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const vn = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (h(i, j, p, s) * (1 - u) + h(i + 1, j, p, s) * u) * (1 - v) + (h(i, j + 1, p, s) * (1 - u) + h(i + 1, j + 1, p, s) * u) * v; };
  const make = (p0, oct, s, ridge) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = 0, a = 0.5, p = p0, w = 0; for (let k = 0; k < oct; k++) { let q = vn(x / N * p, y / N * p, p, s + k); if (ridge) q = 1 - Math.abs(q * 2 - 1); v += q * a; w += a; a *= 0.5; p *= 2; } o[y * N + x] = v / w; } return o; };
  return { fbm: make(4, 6, 1), ridge: make(3, 6, 20, true), fine: make(32, 3, 40), blot: make(8, 3, 60) };
})();
export const noise = (k, u, v) => { const f = field[k]; u = (u - Math.floor(u)) * N; v = (v - Math.floor(v)) * N; const i = u | 0, j = v | 0, a = u - i, b = v - j, I = (i + 1) % N, J = (j + 1) % N; return (f[j * N + i] * (1 - a) + f[j * N + I] * a) * (1 - b) + (f[J * N + i] * (1 - a) + f[J * N + I] * a) * b; };
const data = (d, n) => { const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
let NZ = null; const nz = () => (NZ ||= (() => { const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = field.fbm[i] * 255; d[i * 4 + 1] = field.ridge[i] * 255; d[i * 4 + 2] = field.fine[i] * 255; d[i * 4 + 3] = field.blot[i] * 255; } return data(d, N); })());

// ───── 결 그림: 빨강·초록은 울퉁불퉁한 방향, 파랑은 밝기(0.5가 그대로), 투명도 칸은 거친 정도 ─────
const TILE = {
  brick: { w: 3.2, h: 2.72, bump: 5, f(u, v) { const r = Math.floor(v * 8), a = u * 4 + (r % 2) * 0.5, c = Math.floor(a) % 4, x = a - Math.floor(a), y = v * 8 - r, k = noise('fine', c * 0.137 + r * 0.071, r * 0.193 + c * 0.03), e = Math.min(Math.min(x, 1 - x) * 0.8, Math.min(y, 1 - y) * 0.34) + (noise('fine', u, v) - 0.5) * 0.05, m = sm(0.012, 0.045, e), n = noise('fine', u * 2, v * 2), q = noise('blot', u, v); return [m * (0.75 + k * 0.4) + n * 0.12 * m - sm(0.62, 0.75, q) * 0.12 * m, m ? 0.34 + (k - 0.5) * 0.34 + n * 0.16 + m * 0.08 : 0.3, 0.78 + n * 0.2]; } },
  block: { w: 3.6, h: 2.4, bump: 6, f(u, v) { const r = Math.floor(v * 4), a = u * 3 + (r % 2) * 0.5, c = Math.floor(a) % 3, x = a - Math.floor(a), y = v * 4 - r, k = noise('fine', c * 0.21 + r * 0.11, r * 0.31), e = Math.min(Math.min(x, 1 - x) * 1.2, Math.min(y, 1 - y) * 0.6) + (noise('blot', u, v) - 0.5) * 0.08, m = sm(0.01, 0.09, e), n = noise('fine', u, v), q = noise('ridge', u, v); return [m * (0.8 + k * 0.3) + q * 0.25 * m + n * 0.06, 0.3 + (k - 0.5) * 0.2 + q * 0.18 + m * 0.08, 0.85]; } },
  tile: { w: 1.6, h: 1.6, bump: 5, f(u, v) { const x = (u * 5) % 1, y = (v * 4) % 1, k = noise('fine', Math.floor(u * 5) * 0.19, Math.floor(v * 4) * 0.23), a = Math.sin(x * Math.PI), n = noise('fine', u, v); return [Math.pow(a, 0.7) * 1.1 + y * 0.35, 0.22 + Math.pow(a, 0.6) * 0.24 + (k - 0.5) * 0.2 + n * 0.08, 0.42 + n * 0.25]; } },
  rock: { w: 7, h: 7, bump: 9, f(u, v) { const a = noise('ridge', u, v), b = noise('fbm', u, v), c = noise('fine', u * 2, v * 2); return [a * 0.9 + b * 0.7 + c * 0.12, 0.2 + a * 0.32 + (b - 0.5) * 0.4 + c * 0.1, 0.8 + c * 0.2]; } },
  soil: { w: 4, h: 4, bump: 4, f(u, v) { const a = noise('fine', u, v), b = noise('blot', u * 2, v * 2), c = noise('fbm', u, v), p = sm(0.6, 0.7, b); return [a * 0.4 + p * 0.5 + c * 0.4, 0.3 + (c - 0.5) * 0.3 + a * 0.18 + p * 0.1, 0.95]; } },
  grass: { w: 5, h: 5, bump: 3, f(u, v) { const a = noise('fine', u * 3, v), b = noise('fine', u, v * 2), c = noise('fbm', u, v); return [a * 0.5 + b * 0.5 + c * 0.3, 0.16 + a * 0.24 + b * 0.18 + c * 0.16, 1]; } },
  wood: { w: 1.6, h: 3, bump: 2.5, f(u, v) { const a = noise('fine', u, v * 0.12), b = noise('fbm', u, v * 0.3), p = (u * 4) % 1, e = sm(0, 0.05, Math.min(p, 1 - p)); return [a * 0.5 + e * 0.5, 0.26 + a * 0.24 + (b - 0.5) * 0.3 + e * 0.1, 0.62 + a * 0.2]; } },
};
const made = {}, tile = (k) => (made[k] ||= (() => {
  const M = 512, { f, bump } = TILE[k], H = new Float32Array(M * M), d = new Uint8Array(M * M * 4); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const [h, s, r] = f(x / M, y / M), i = y * M + x; H[i] = h; d[i * 4 + 2] = clamp(s) * 255; d[i * 4 + 3] = clamp(r) * 255; }
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const i = y * M + x, a = (H[y * M + (x + 1) % M] - H[y * M + (x + M - 1) % M]) * bump, b = (H[((y + 1) % M) * M + x] - H[((y + M - 1) % M) * M + x]) * bump, l = Math.hypot(a, b, 1); d[i * 4] = (-a / l * 0.5 + 0.5) * 255; d[i * 4 + 1] = (-b / l * 0.5 + 0.5) * 255; }
  return data(d, M);
})());
const BUMP = 'vec3 bend(vec3 N,vec2 uv,vec2 m){ vec3 p0=dFdx(-vViewPosition),p1=dFdy(-vViewPosition); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(p1,N),b=cross(N,p0),X=a*s0.x+b*s1.x,Y=a*s0.y+b*s1.y; float d=max(dot(X,X),dot(Y,Y)); if(d<=0.) return N; d=inversesqrt(d); return normalize(X*(m.x*d)+Y*(m.y*d)+N*sqrt(max(.05,1.-dot(m,m)))); }';
const WORLD = 'mat4 wm=modelMatrix;\n#ifdef USE_INSTANCING\nwm=modelMatrix*instanceMatrix;\n#endif\nvQ=position*vec3(length(wm[0].xyz),length(wm[1].xyz),length(wm[2].xyz)); vO=normal; vW=(wm*vec4(position,1.)).xyz;';
// 재질에 결을 입혀요. 색은 material.color 가 정해서, 아이가 색을 바꿔도 결이 남아요
export function skin(m, kind, { s = 1, k = 1, uv = false, wear = 0.5 } = {}) {
  const t = tile(kind), z = new T.Vector2(s / TILE[kind].w, s / TILE[kind].h);
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, { tl: { value: t }, nz: { value: nz() }, tz: { value: z }, tk: { value: new T.Vector2(k, wear) } }); if (uv) m.defines = { ...m.defines, USE_UV: '' };
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vO,vW; varying vec2 vT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ ${WORLD} vT=uv; }`);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ,vO,vW; varying vec2 vT; uniform sampler2D tl,nz; uniform vec2 tz,tk;`).replace('void main() {', `${BUMP}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 oa=abs(vO); vec2 tq=${uv ? 'vT' : '(oa.y>.6?vQ.xz:(oa.x>oa.z?vQ.zy:vQ.xy))'}*tz; vec4 tx=texture2D(tl,tq); float wr=texture2D(nz,vec2(vW.x+vW.z*.6,vW.y*1.6)*.05).r,wf=texture2D(nz,vec2(vW.x-vW.z,vW.y*.35)*.21).r; diffuseColor.rgb*=mix(1.,tx.b*2.1,.9)*mix(1.,.62+.8*wr,tk.y)*mix(1.,.7+.6*wf,tk.y); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.92,.72),tk.y*smoothstep(.55,.7,wr));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*tx.a;')
      .replace('#include <normal_fragment_maps>', 'normal=bend(normal,tq,(tx.rg*2.-1.)*tk.x);');
  };
  m.customProgramCacheKey = () => `skin-${kind}-${uv}`; return m;
}
export const pbr = (c, kind, o, mo) => skin(new T.MeshStandardMaterial({ color: c, roughness: 1, ...mo }), kind, o);
// 풀·바위·흙이 섞인 땅. mix(x, y, z, 기울기) → [흙길, 바위] 0~1
export function ground(w, d, nx, nz0, hy, mix, { cx = 0, cz = 0, cols = ['#66783A', '#A08A48', '#94887A', '#C2A274'], warp } = {}) {
  const p = new T.PlaneGeometry(w, d, nx, nz0); p.rotateX(-Math.PI / 2); const a = p.attributes.position, k = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { let x = a.getX(i) + cx, z = a.getZ(i) + cz; if (warp) [x, z] = warp(x, z); a.setXYZ(i, x, hy(x, z), z); }
  p.computeVertexNormals(); const n = p.attributes.normal; for (let i = 0; i < a.count; i++) k.set(mix(a.getX(i), a.getY(i), a.getZ(i), 1 - n.getY(i)), i * 2); p.setAttribute('kk', new T.BufferAttribute(k, 2));
  const m = new T.MeshStandardMaterial({ color: '#fff', roughness: 1 }), [c0, c1, c2, c3] = cols.map((c) => ({ value: C(c).clone() }));
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, { tg: { value: tile('grass') }, tr: { value: tile('rock') }, ts: { value: tile('soil') }, nz: { value: nz() }, c0, c1, c2, c3 });
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 kk; varying vec2 vK; varying vec3 vW,vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kk; vW=(modelMatrix*vec4(position,1.)).xyz; vG=normal;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vK; varying vec3 vW,vG; uniform sampler2D tg,tr,ts,nz; uniform vec3 c0,c1,c2,c3;').replace('void main() {', `${BUMP}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec2 u=vW.xz; vec4 n0=texture2D(nz,u*.013),n1=texture2D(nz,u*.09); vec4 g=texture2D(tg,u*.2),r=texture2D(tr,(abs(vG.z)>abs(vG.x)?vec2(u.x,vW.y+u.y*.4):vec2(u.y,vW.y+u.x*.4))*.13),s=texture2D(ts,u*.25);
        float R=smoothstep(.35,.65,vK.y+(r.b-.5)*.7+(n1.g-.5)*.4),D=smoothstep(.35,.6,vK.x+(n1.r-.5)*.5+(s.b-.4)*.4);
        vec3 G=mix(c0,c1,smoothstep(.36,.68,n0.r*.6+n1.r*.4))*(g.b*2.3)*(.72+.5*n1.a); vec3 col=mix(G,c2*(r.b*2.2),R); col=mix(col,c3*(s.b*2.3),D); diffuseColor.rgb=col; vec4 tx=mix(mix(g,r,R),s,D);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.86,R);').replace('#include <normal_fragment_maps>', 'normal=bend(normal,u,(tx.rg*2.-1.)*mix(.8,1.,R));');
  };
  m.customProgramCacheKey = () => 'ground'; const o = new T.Mesh(p, m); o.receiveShadow = true; return o;
}

// 흐르는 물: 하늘빛이 비치고 잔물결이 져요
export function water(w, d, { col = '#3E8F8A', deep = '#1F5A58', flow = [0.02, 0.05] } = {}) {
  const m = new T.MeshStandardMaterial({ color: col, roughness: 0.07, metalness: 0.0, transparent: true, opacity: 0.94, envMapIntensity: 1.5 }), D = { value: C(deep).clone() }, F = { value: new T.Vector2(...flow) };
  m.onBeforeCompile = (q) => { Object.assign(q.uniforms, { nz: { value: nz() }, tm: time, dp: D, fl: F }); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D nz; uniform float tm; uniform vec2 fl; uniform vec3 dp; float wv(vec2 p){ return texture2D(nz,p*.05+fl*tm).r+.6*texture2D(nz,p*.13+fl*tm*1.7+.3).r+.3*texture2D(nz,p*.29+fl*tm*2.4+.6).r; }')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat w0=wv(vW.xz); diffuseColor.rgb=mix(dp,diffuseColor.rgb,smoothstep(.65,1.15,w0)); diffuseColor.rgb+=smoothstep(1.22,1.4,w0)*.12;')
      .replace('#include <normal_fragment_maps>', 'float e=.34; vec3 wn=normalize(vec3((w0-wv(vW.xz+vec2(e,0.)))*.75,1.,(w0-wv(vW.xz+vec2(0.,e)))*.75)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);'); };
  m.customProgramCacheKey = () => 'water'; const g = new T.PlaneGeometry(w, d); const o = new T.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o;
}

// ───── 하늘 ─────
const DOME = `uniform vec3 top,bot,glow,lit,dimc,dir; uniform float cover,day,tm,own; uniform sampler2D nz; varying vec3 vP;
void main(){ vec3 d=normalize(vP); float h=max(d.y,0.),s=max(dot(d,dir),0.); vec3 c=mix(bot,top,1.-pow(1.-min(h*1.9,1.),2.4)); c+=glow*day*own*(pow(s,5.)*.42+pow(s,40.)*.6);
 vec2 p=d.xz/(d.y+.16)*.09+vec2(tm*.0009,0.); float a=texture2D(nz,p).r*.62+texture2D(nz,p*2.7+.3).r*.26+texture2D(nz,p*7.1+.7).b*.12,b=texture2D(nz,p+dir.xz*.018).r*.62+texture2D(nz,p*2.7+.3+dir.xz*.03).r*.26+.06;
 float k=own*smoothstep(.62-cover*.3,.82-cover*.3,a)*smoothstep(.0,.16,d.y); float L=clamp(.55+(a-b)*4.5,0.,1.); vec3 cl=mix(dimc,lit*1.25,L)+glow*day*pow(s,6.)*.5; cl=mix(top*1.6+bot*.25,cl,day); c=mix(c,cl,k*.92); c+=glow*day*own*smoothstep(.9994,.9998,s)*9.*(1.-k);
 gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`;

// ───── 잎 그림과 나무 ─────
const paint = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const arts = {}, art = (k) => (arts[k] ||= paint(256, (x) => {
  if (k === 'leaf') for (let i = 0; i < 130; i++) { const a = rs() * 6.283, r = Math.sqrt(rs()) * 104, z = 13 + rs() * 12, l = 150 + (i / 130) * 80 + rs() * 25; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(rs() * 6.283); x.fillStyle = `rgb(${l},${l * 0.97},${l * 0.9})`; x.beginPath(); x.moveTo(0, -z); x.quadraticCurveTo(z * 0.75, -z * 0.1, 0, z); x.quadraticCurveTo(-z * 0.75, -z * 0.1, 0, -z); x.fill(); x.strokeStyle = 'rgba(90,70,40,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -z); x.lineTo(0, z); x.stroke(); x.restore(); }
  if (k === 'pine') { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = 20 + i * 8.6, w = 12 + i * 4.1; for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const l = 120 + rs() * 110; x.strokeStyle = `rgb(${l * 0.9},${l},${l * 0.88})`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(128 + s * j * w * 0.2, y + j * 2); x.lineTo(128 + s * (j + 1.4) * w * 0.2 + rs() * 6, y + 14 + j * 4 + rs() * 10); x.stroke(); } } }
  if (k === 'tuft') { for (let i = 0; i < 46; i++) { const a = 60 + rs() * 136, b = a + (a - 128) * 0.75 + (rs() - 0.5) * 60, h = 90 + rs() * 150, l = 130 + rs() * 110, w = 4 + rs() * 4; const g = x.createLinearGradient(0, 256, 0, 256 - h); g.addColorStop(0, `rgb(${l * 0.7},${l * 0.72},${l * 0.6})`); g.addColorStop(1, `rgb(${l},${l},${l * 0.85})`); x.fillStyle = g; x.beginPath(); x.moveTo(a - w, 256); x.quadraticCurveTo(a, 256 - h * 0.5, b, 256 - h); x.quadraticCurveTo(a + w * 1.4, 256 - h * 0.45, a + w, 256); x.fill(); } }
}));
const SWAY = (amp) => `#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec3 io=instanceMatrix[3].xyz; float sw=sin(tm*1.3+io.x*.35+io.z*.2+position.y*.8)+.5*sin(tm*2.7+position.x*3.); transformed.x+=sw*${amp}*max(position.y,0.); }\n#endif`;
function cards(kind, amp, test = 0.42) {
  const m = new T.MeshStandardMaterial({ map: art(kind), alphaTest: test, side: T.DoubleSide, roughness: 1, vertexColors: true, envMapIntensity: 0.75 });
  m.onBeforeCompile = (q) => { q.uniforms.tm = time; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float tm;').replace('#include <begin_vertex>', SWAY(amp)); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  m.customProgramCacheKey = () => `cards-${kind}`; return m;
}
const quads = (list) => { const P = [], Nn = [], U = [], K = [], I = [], a = new T.Vector3(); list.forEach(([p, q, w, h, n, c], i) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => { a.set(x * w / 2, y * h / 2, 0).applyQuaternion(q).add(p); P.push(a.x, a.y, a.z); const e = typeof n === 'function' ? n(a) : n; Nn.push(e.x, e.y, e.z); U.push(x / 2 + 0.5, y / 2 + 0.5); const s = typeof c === 'function' ? c(a) : c; K.push(s, s, s); }); const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.userData.keep = true; return g; };
const G = {}, geo = (k, f) => (G[k] ||= f());
const crown = (v, far) => geo(`crown${v}${!!far}`, () => {          // 뭉게뭉게 모인 잎 다발. 안쪽과 아래는 어두워요
  const L = [], blobs = [[0, 3.5, 0, 1.25]]; for (let i = 0; i < 6; i++) { const a = i * 1.05 + v, r = 0.75 + rs() * 0.4; blobs.push([Math.cos(a) * r, 2.6 + rs() * 1.1, Math.sin(a) * r, 0.75 + rs() * 0.25]); } blobs.push([0.2, 4.4, 0.1, 0.75]); const o = new T.Vector3(0, 3.0, 0);
  for (const [x, y, z, r] of blobs) for (let i = 0; i < (far ? 3 : 10); i++) { const u = rs() * 2 - 0.75, a = rs() * 6.283, k = Math.sqrt(Math.max(0, 1 - u * u)), n = new T.Vector3(Math.cos(a) * k, clamp(u, -1, 1), Math.sin(a) * k).normalize(), p = n.clone().multiplyScalar(r * (0.7 + rs() * 0.3)).add(new T.Vector3(x, y, z)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n.clone().add(new T.Vector3(rs() - 0.5, rs() - 0.5, rs() - 0.5).multiplyScalar(1.3)).normalize()), s = (0.85 + rs() * 0.45) * (far ? 1.75 : 1), c = new T.Vector3(x, y, z);
    L.push([p, q, s, s, (e) => e.clone().sub(c).normalize().multiplyScalar(0.6).add(e.clone().sub(o).normalize()).normalize(), (e) => clamp(0.34 + e.distanceTo(o) * 0.3 + (e.y - 3) * 0.13, 0.3, 1.08)]); }
  return quads(L);
});
const fir = () => geo('fir', () => { const L = [], n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 0.9 + t * 4.4, r = 1.55 * (1 - t) + 0.28, m = Math.max(4, Math.round(8 - t * 4)); for (let j = 0; j < m; j++) { const a = j / m * 6.283 + i * 0.7, d = new T.Vector3(Math.cos(a), 0, Math.sin(a)), q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-d.z, 0, d.x), d.clone().multiplyScalar(-0.86).setY(0.52), new T.Vector3(d.x * 0.52, 0.86, d.z * 0.52).normalize())); L.push([d.clone().multiplyScalar(r * 0.5).setY(y), q, r * 0.95, r * 1.2, (e) => new T.Vector3(e.x, 0.55 + r * 0.2, e.z).normalize(), (e) => clamp(0.4 + Math.hypot(e.x, e.z) * 0.5 + t * 0.2, 0.35, 1.05)]); } } return quads(L); });
const trunk = () => geo('trunk', () => { const g = new T.CylinderGeometry(0.1, 0.26, 3.1, 7, 3, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.sin(y * 2.1) * 0.09; p.setX(i, p.getX(i) + k); if (y < -1.3) { p.setX(i, p.getX(i) * 1.35); p.setZ(i, p.getZ(i) * 1.35); } } g.translate(0, 1.5, 0); g.computeVertexNormals(); g.userData.keep = true; return g; });
export const FALL = ['#D27A38', '#D99C42', '#B4583A', '#8C9A4C', '#DDB155', '#6F8646', '#C46A38', '#7F9148'];
const put = (g, list, ge, m, f, cols, cast = true) => { if (!list.length) return null; const o = new T.InstancedMesh(ge, m, list.length), d = new T.Object3D(); list.forEach((p, i) => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.setScalar(1); f(p, i, d); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (cols) o.setColorAt(i, C(cols[(i * 7 + (i >> 2)) % cols.length])); }); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
// list: [[x, z]]. 잎나무와 뾰족한 나무
export function trees(g, list, { hAt = () => 0, s = 1, cols = FALL, fir: part = 0.25, cast = true, far = false } = {}) {
  const A = [[], [], []]; list.forEach((p, i) => A[(i * 0.618) % 1 < part ? 2 : i % 2].push([...p, i])); const at = (k) => ([x, z, i], _, d) => { const q = s * k * (0.8 + ((i * 37) % 10) * 0.05); d.position.set(x, hAt(x, z) - 0.12 * s, z); d.rotation.y = i * 2.4; d.scale.set(q, q * (0.92 + (i % 5) * 0.05), q); };
  const bark = pbr('#6B4E38', 'wood', { s: 1.4 }); put(g, [...A[0], ...A[1]], trunk(), bark, at(1), null, cast); put(g, A[2], trunk(), bark, at(1), null, cast);
  const leaf = cards('leaf', 0.012); [0, 1].forEach((k) => put(g, A[k], crown(k, far), leaf, at(1), cols, cast)); put(g, A[2], fir(), cards('pine', 0.006, 0.3), at(1.15), ['#5C7A48', '#6E8648', '#4E6E46'], cast);
}
export function bushes(g, list, { hAt = () => 0, s = 1, cols = FALL } = {}) { put(g, list, crown(1), cards('leaf', 0.012), ([x, z], i, d) => { const q = s * (0.34 + ((i * 37) % 10) * 0.022); d.position.set(x, hAt(x, z) - 1.5 * q, z); d.rotation.y = i * 2.1; d.scale.set(q * 1.3, q, q * 1.3); }, cols); }
export function tufts(g, list, { hAt = () => 0, s = 1, cols = ['#B4B95E', '#E0C56C', '#9DAC54', '#F0D27C'] } = {}) {
  const ge = geo('tuft', () => quads([0, 1.05, 2.1].map((a) => [new T.Vector3(0, 0.5, 0), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a), 1.25, 1, new T.Vector3(0, 1, 0), 1])));
  put(g, list, ge, cards('tuft', 0.09, 0.35), ([x, z], i, d) => { const q = s * (0.55 + ((i * 53) % 13) * 0.05); d.position.set(x, hAt(x, z) - 0.05, z); d.rotation.y = i * 1.7; d.scale.set(q, q * (0.8 + (i % 7) * 0.09), q); }, cols, false)?.userData && grass.push(g.children[g.children.length - 1]);
}
export function rocks(g, list, { hAt = () => 0, s = 1, col = '#A3968A' } = {}) {
  const mk = (v) => geo(`rock${v}`, () => { const q = new T.IcosahedronGeometry(1, 3), p = q.attributes.position, a = new T.Vector3(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); const f = noise('ridge', a.x * 0.13 + v * 0.3 + a.y * 0.1, a.z * 0.13 + a.y * 0.17), k = 0.72 + f * 0.5; a.multiplyScalar(k); a.x = Math.max(-0.82, Math.min(0.86, a.x)); a.y = Math.min(0.62, a.y); p.setXYZ(i, a.x, a.y * 0.85, a.z); } q.computeVertexNormals(); q.userData.keep = true; return q; });
  const m = pbr(col, 'rock', { s: 2.4, wear: 0.7 }); [0, 1].forEach((v) => put(g, list.filter((_, i) => i % 2 === v), mk(v), m, ([x, z, r = 1], i, d) => { const q = s * r * (0.6 + ((i * 29) % 11) * 0.08); d.position.set(x, hAt(x, z) + q * 0.1, z); d.rotation.set(0.1 * (i % 3), i * 2.2, 0); d.scale.set(q * 1.25, q, q); }));
}
// 골짜기 안개: list [[x, y, z, 너비, 높이, 진하기]]
export function mist(g, list, col = '#FFE9C8') {
  const t = paint(128, (x) => { for (let i = 0; i < 22; i++) { const a = 20 + rs() * 88, b = 50 + rs() * 28, r = 14 + rs() * 24, q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); } }), L = [];
  for (const [x, y, z, w, h, a] of list) { const o = new T.Sprite(new T.SpriteMaterial({ map: t, color: col, transparent: true, opacity: a, depthWrite: false, fog: false })); o.position.set(x, y, z); o.scale.set(w, h, 1); o.userData = { x, a }; g.add(o); L.push(o); } mists.push(L); return L;
}
const mists = [], grass = [];

// ───── 켜기: 하늘·빛·반사·빛 번짐 ─────
export function createReal(E, conf) {
  const { R, S, look, hemi } = E, q = conf.real, V3 = (c) => ({ value: C(c).clone() }), dir = new T.Vector3(...(q.sunDir || [-0.6, 0.2, -0.75])).normalize();
  const U = { top: E.sky.top, bot: E.sky.bot, glow: V3(q.glow || '#FFB25E'), lit: V3(q.lit || '#FFF1DA'), dimc: V3(q.dim || '#C9A08C'), dir: { value: dir }, cover: { value: q.cloud ?? 0.5 }, day: { value: 1 }, own: { value: 1 }, tm: time, nz: { value: nz() } };
  const M = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: DOME }); E.dome.material = M;
  const bake = () => { const e = new T.Scene(), o = new T.Mesh(new T.SphereGeometry(50, 32, 16), M), f = new T.Mesh(new T.CircleGeometry(49, 24), new T.MeshBasicMaterial({ color: q.floor || '#8A7A4E' })); f.rotation.x = -Math.PI / 2; f.position.y = -3; e.add(o, f); const p = new T.PMREMGenerator(R), t = p.fromScene(e, 0.02).texture; p.dispose(); o.geometry.dispose(); return t; };
  S.environment = bake(); const env = q.env ?? 0.8, sun0 = look.sun = q.sun ?? 4.2; look.hemi = q.hemi ?? 0.35; look.sunC.set(q.sunC || '#FFD9A0'); look.near = q.near ?? 60; look.far = q.far ?? 250; hemi.color.set('#FFF0DA'); hemi.groundColor.set('#8A7448'); S.environmentIntensity = env;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = q.expo ?? 1;
  // 빛 번짐: 밝은 곳만 작게 뽑아 흐리게 만든 다음 더해요. 느린 기기에서는 저절로 꺼져요
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad); const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', sh = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false });
  const half = { type: T.HalfFloatType, depthBuffer: false }; let A = null, B = [], W = 0, H = 0, level = 2, lock = false, sum = 0, cnt = 0, warm = 0;
  const pick = sh({ t: { value: null }, px: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 px; varying vec2 v; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec3 s=min(texture2D(t,v+px*(vec2(float(i/2),mod(float(i),2.))*2.-1.)).rgb,vec3(6.)); c+=s; } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.); }');
  const blur = sh({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }');
  const last = sh({ t: { value: null }, a: { value: null }, b: { value: null }, k: { value: q.bloom ?? 0.55 } }, 'uniform sampler2D t,a,b; uniform float k; varying vec2 v; void main(){ vec3 c=texture2D(t,v).rgb+(texture2D(a,v).rgb*.6+texture2D(b,v).rgb*.8)*k; float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12); c*=mix(vec3(1.),vec3(1.05,1.,.93),smoothstep(.1,.9,l)); vec2 e=v-.5; c*=1.-dot(e,e)*.42; gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
  const free = () => { A?.dispose(); B.forEach((x) => x.dispose()); A = null; B = []; W = 0; }, z = new T.Vector2(), pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); };
  E.draw = (sc, cam) => {
    if (level < 1) return R.render(sc, cam); R.getDrawingBufferSize(z); if (z.x !== W || z.y !== H) { free(); [W, H] = [z.x, z.y]; A = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: 4 }); for (const k of [4, 4, 12, 12]) B.push(new T.WebGLRenderTarget(Math.max(2, W / k | 0), Math.max(2, H / k | 0), half)); }
    R.setRenderTarget(A); R.clear(); R.render(sc, cam); const s = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false;
    pick.uniforms.t.value = A.texture; pick.uniforms.px.value.set(1 / W, 1 / H); pass(pick, B[0]);
    const soft = (src, a, b) => { blur.uniforms.t.value = src.texture; blur.uniforms.d.value.set(1 / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, 1 / a.height); pass(blur, a); }; soft(B[0], B[0], B[1]); soft(B[0], B[2], B[3]); soft(B[2], B[2], B[3]);
    Object.assign(last.uniforms.t, { value: A.texture }); last.uniforms.a.value = B[0].texture; last.uniforms.b.value = B[2].texture; pass(last, null); R.shadowMap.needsUpdate = s;
  };
  const thin = () => { for (const o of grass) { o.userData.n ||= o.count; o.count = Math.round(o.userData.n * [0.4, 0.7, 1][level]); } };
  const set = (n) => { level = n; free(); thin(); R.setPixelRatio(Math.min(n === 2 ? 1.75 : n === 1 ? 1.2 : 0.85, devicePixelRatio || 1)); E.size(); }; set(2);
  return {
    quality(n) { lock = true; set(n); },
    night(n) { const w = clamp(look.sun / sun0); U.day.value = (1 - n) * (0.15 + 0.85 * w); U.cover.value = (q.cloud ?? 0.5) + (1 - w) * 0.7; S.environmentIntensity = env * (0.35 + 0.65 * w) * (1 - n * 0.82); for (const L of mists) for (const o of L) o.material.opacity = o.userData.a * (1 - n * 0.8); },
    tick(dt, t, home = true) { U.own.value = home ? 1 : 0; if (!calm) { time.value = t; for (const L of mists) for (const o of L) o.position.x = o.userData.x + Math.sin(t * 0.05 + o.userData.x) * 5; } warm += dt; if (lock || level === 0 || warm < 2.5 || dt <= 0) return; sum += dt; if (++cnt === 50) { if (sum / cnt > 0.034) { set(level - 1); warm = 1; } sum = cnt = 0; } },
  };
}
