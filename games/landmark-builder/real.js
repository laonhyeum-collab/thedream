// 실제 같은 화면을 만드는 부품: 울퉁불퉁한 결(벽돌·바위·기와·흙), 구름 하늘과 하늘빛 반사, 잎이 달린 나무, 산맥, 빛 번짐
// 그림 파일 없이 모두 여기서 계산해요. 나라의 scene.js 에서 conf.real = { … } 로 켜요
//   real: { sunDir: 하늘에 보이는 해의 방향, cloud: 구름 양 0~1, glow: 해 둘레 색, lit: 구름 밝은 색, dim: 구름 그늘 색, env: 하늘빛 세기, swing: 저절로 도는 폭 }
import { THREE as T, C, calm } from './stage.js';

let sd = 9; const rs = () => { const s = Math.sin(++sd * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const time = { value: 0 }, caus = { value: 0 };
const NET = 'uniform float cau,tmc; float net(vec2 w){ vec2 p=mod(w*.55,6.2832)-250.,i=p; float c=1.; for(int n=0;n<4;n++){ float t=tmc*.5*(1.-3.5/float(n+1)); i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x)); c+=1./length(vec2(p.x*.005/sin(i.x+t),p.y*.005/cos(i.y+t))); } c=1.17-pow(min(c/4.,3.),1.4); return min(1.9,pow(abs(c),8.)*1.5); }';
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
  // 매끈한 겉면에 옅은 얼룩만 · 물결무늬 대리석 · 가로로 쌓인 지층 · 짚 이엉 · 털
  plain: { w: 4, h: 4, bump: 1.6, f(u, v) { const a = noise('fine', u, v), b = noise('fbm', u, v); return [a * 0.5 + b * 0.5, 0.4 + (b - 0.5) * 0.22 + a * 0.12, 0.8 + a * 0.2]; } },
  marble: { w: 9, h: 9, bump: 1.2, f(u, v) { const a = noise('ridge', u, v), b = noise('fbm', u, v), c = noise('fine', u, v), x = (u * 5) % 1, y = (v * 9) % 1, e = sm(0, 0.022, Math.min(x, 1 - x)) * sm(0, 0.04, Math.min(y, 1 - y)), q = sm(0.7, 0.86, a); return [e * 0.6 + c * 0.12, 0.4 + (b - 0.5) * 0.14 - q * 0.1 - (1 - e) * 0.1 + c * 0.03, 0.42 + c * 0.16 + (1 - e) * 0.3]; } },
  strata: { w: 11, h: 5.5, bump: 8, f(u, v) { const w = (noise('fbm', u, v) - 0.5) * 0.09, y = v + w, a = noise('fine', 0.3 + u * 0.06, y), b = noise('blot', 0.1 + u * 0.03, y), c = noise('ridge', u, v), d = noise('fine', u * 2, v * 2); return [a * 0.7 + b * 0.8 + c * 0.35 + d * 0.1, 0.16 + a * 0.26 + b * 0.22 + (c - 0.5) * 0.2 + d * 0.06, 0.88 + d * 0.12]; } },
  thatch: { w: 2.4, h: 2.4, bump: 5, f(u, v) { const a = noise('fine', u * 2, v * 0.16), b = noise('fine', u, v * 0.3 + 0.4), y = (v * 5) % 1, e = sm(0, 0.16, y); return [a * 0.8 + b * 0.5 + e * 0.35, 0.14 + a * 0.32 + b * 0.16 + e * 0.1, 0.95]; } },
  fur: { w: 1.5, h: 1.5, bump: 3, f(u, v) { const a = noise('fine', u * 2, v * 0.7), b = noise('fbm', u, v); return [a, 0.28 + a * 0.24 + (b - 0.5) * 0.24, 0.9]; } },
  sand: { w: 6, h: 6, bump: 3.2, f(u, v) { const w = (noise('fbm', u, v) - 0.5) * 0.5, r = Math.abs((((v + w) * 14) % 1 + 1) % 1 - 0.5) * 2, a = noise('fine', u * 2, v * 2), b = noise('fbm', u, v); return [r * 0.5 * sm(0.3, 0.6, b) + a * 0.14, 0.36 + (b - 0.5) * 0.2 + r * 0.06 + a * 0.08, 0.95]; } },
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
    Object.assign(q.uniforms, { tl: { value: t }, nz: { value: nz() }, tz: { value: z }, tk: { value: new T.Vector2(k, wear) }, cau: caus, tmc: time }); if (uv) m.defines = { ...m.defines, USE_UV: '' };
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vO,vW; varying vec2 vT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ ${WORLD} vT=uv; }`);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ,vO,vW; varying vec2 vT; uniform sampler2D tl,nz; uniform vec2 tz,tk; ${NET}`).replace('void main() {', `${BUMP}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 oa=abs(vO); vec2 tq=${uv ? 'vT' : '(oa.y>.6?vQ.xz:(oa.x>oa.z?vQ.zy:vQ.xy))'}*tz; vec4 tx=texture2D(tl,tq); float wr=texture2D(nz,vec2(vW.x+vW.z*.6,vW.y*1.6)*.05).r,wf=texture2D(nz,vec2(vW.x-vW.z,vW.y*.35)*.21).r; diffuseColor.rgb*=mix(1.,tx.b*2.1,.9)*mix(1.,.62+.8*wr,tk.y)*mix(1.,.7+.6*wf,tk.y); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.92,.72),tk.y*smoothstep(.55,.7,wr)); if(cau>0.) diffuseColor.rgb*=1.+cau*(net(vW.xz*.95+vW.y*.3)-.5);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*tx.a;')
      .replace('#include <normal_fragment_maps>', 'normal=bend(normal,tq,(tx.rg*2.-1.)*tk.x);');
  };
  m.customProgramCacheKey = () => `skin-${kind}-${uv}`; return m;
}
export const pbr = (c, kind, o, mo) => skin(new T.MeshStandardMaterial({ color: c, roughness: 1, ...mo }), kind, o);
// 풀·바위·흙이 섞인 땅. mix(x, y, z, 기울기) → [흙길, 바위] 0~1
export function ground(w, d, nx, nz0, hy, mix, { cx = 0, cz = 0, cols = ['#66783A', '#A08A48', '#94887A', '#C2A274'], warp, tex = 'grass', band, snow = 0 } = {}) {
  const p = new T.PlaneGeometry(w, d, nx, nz0); p.rotateX(-Math.PI / 2); const a = p.attributes.position, k = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { let x = a.getX(i) + cx, z = a.getZ(i) + cz; if (warp) [x, z] = warp(x, z); a.setXYZ(i, x, hy(x, z), z); }
  p.computeVertexNormals(); const n = p.attributes.normal; for (let i = 0; i < a.count; i++) k.set(mix(a.getX(i), a.getY(i), a.getZ(i), 1 - n.getY(i)), i * 2); p.setAttribute('kk', new T.BufferAttribute(k, 2));
  const m = new T.MeshStandardMaterial({ color: '#fff', roughness: 1 }), [c0, c1, c2, c3] = cols.map((c) => ({ value: C(c).clone() }));
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, { tg: { value: tile(tex) }, bnd: { value: band ? band[1] : 0 }, snw: { value: snow || 9999 }, c4: { value: C(band ? band[0] : '#fff').clone() }, tr: { value: tile('rock') }, ts: { value: tile('soil') }, nz: { value: nz() }, c0, c1, c2, c3, cau: caus, tmc: time });
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 kk; varying vec2 vK; varying vec3 vW,vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=kk; vW=(modelMatrix*vec4(position,1.)).xyz; vG=normal;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vK; varying vec3 vW,vG; uniform sampler2D tg,tr,ts,nz; uniform vec3 c0,c1,c2,c3,c4; uniform float bnd,snw; ' + NET).replace('void main() {', `${BUMP}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec2 u=vW.xz; vec4 n0=texture2D(nz,u*.013),n1=texture2D(nz,u*.09); vec4 g=texture2D(tg,u*.2),r=texture2D(tr,(abs(vG.z)>abs(vG.x)?vec2(u.x,vW.y+u.y*.4):vec2(u.y,vW.y+u.x*.4))*.13),s=texture2D(ts,u*.25);
        float R=smoothstep(.35,.65,vK.y+(r.b-.5)*.7+(n1.g-.5)*.4),D=smoothstep(.35,.6,vK.x+(n1.r-.5)*.5+(s.b-.4)*.4);
        vec3 G=mix(c0,c1,smoothstep(.36,.68,n0.r*.6+n1.r*.4))*(g.b*2.3)*(.72+.5*n1.a); vec3 rk=c2; if(bnd>0.) rk=mix(c2,c4,smoothstep(.4,.62,texture2D(nz,vec2(.31+u.x*.0006,(vW.y+(n1.r-.5)*.8)*bnd)).a)); vec3 col=mix(G,rk*(r.b*2.2),R); col=mix(col,c3*(s.b*2.3),D); col=mix(col,vec3(.93,.95,.97)*(.8+.4*s.b),smoothstep(-3.,5.,vW.y-snw+(n0.r-.5)*26.+(n1.g-.5)*9.-(1.-normalize(vG).y)*9.)); if(cau>0.) col*=1.+cau*(net(vW.xz*.95)-.5); diffuseColor.rgb=col; vec4 tx=mix(mix(g,r,R),s,D);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.86,R);').replace('#include <normal_fragment_maps>', 'normal=bend(normal,u,(tx.rg*2.-1.)*mix(.8,1.,R));');
  };
  m.customProgramCacheKey = () => 'ground'; const o = new T.Mesh(p, m); o.receiveShadow = true; return o;
}

// 흐르는 물: 하늘빛이 비치고 잔물결이 져요
export const water = (w, d, o) => { const q = new T.Mesh(new T.PlaneGeometry(w, d), waterM(o)); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; return q; };
export function waterM({ col = '#3E8F8A', deep = '#1F5A58', flow = [0.02, 0.05] } = {}) {
  const m = new T.MeshStandardMaterial({ color: col, roughness: 0.07, metalness: 0.0, transparent: true, opacity: 0.94, envMapIntensity: 1.5 }), D = { value: C(deep).clone() }, F = { value: new T.Vector2(...flow) };
  m.onBeforeCompile = (q) => { Object.assign(q.uniforms, { nz: { value: nz() }, tm: time, dp: D, fl: F }); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D nz; uniform float tm; uniform vec2 fl; uniform vec3 dp; float wv(vec2 p){ return texture2D(nz,p*.05+fl*tm).r+.6*texture2D(nz,p*.13+fl*tm*1.7+.3).r+.3*texture2D(nz,p*.29+fl*tm*2.4+.6).r; }')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat w0=wv(vW.xz); diffuseColor.rgb=mix(dp,diffuseColor.rgb,smoothstep(.65,1.15,w0)); diffuseColor.rgb+=smoothstep(1.22,1.4,w0)*.12;')
      .replace('#include <normal_fragment_maps>', 'float e=.34; vec3 wn=normalize(vec3((w0-wv(vW.xz+vec2(e,0.)))*.75,1.,(w0-wv(vW.xz+vec2(0.,e)))*.75)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);'); };
  m.customProgramCacheKey = () => 'water'; return m;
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
  if (k === 'bloom') for (let i = 0; i < 34; i++) { const a = rs() * 6.283, r = Math.sqrt(rs()) * 100, X = 128 + Math.cos(a) * r, Y = 128 + Math.sin(a) * r, z = 10 + rs() * 8, l = 200 + rs() * 55; for (let p = 0; p < 5; p++) { const t = p * 1.257 + i; x.fillStyle = `rgb(${l},${l},${l * 0.96})`; x.beginPath(); x.ellipse(X + Math.cos(t) * z * 0.6, Y + Math.sin(t) * z * 0.6, z * 0.62, z * 0.42, t, 0, 7); x.fill(); } x.fillStyle = 'rgb(150,120,60)'; x.beginPath(); x.arc(X, Y, z * 0.26, 0, 7); x.fill(); }
  if (k === 'frond') { x.lineCap = 'round'; for (let i = 0; i < 44; i++) for (const s of [-1, 1]) { const y = 246 - i * 5.5, t = i / 44, w = 112 * Math.sin(Math.min(1, 0.22 + t * 1.1) * Math.PI * 0.82) + 6, l = 130 + rs() * 90; x.strokeStyle = `rgb(${l * 0.9},${l},${l * 0.72})`; x.lineWidth = 6.5; x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(128 + s * w * 0.5, y - 26, 128 + s * w, y - 30 - rs() * 8); x.stroke(); } x.strokeStyle = 'rgb(190,180,120)'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 8); x.stroke(); }
  if (k === 'tuft') { x.fillStyle = 'rgba(225,228,180,.02)'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const a = 96 + rs() * 64, b = a + (a - 128) * 2.3 + (rs() - 0.5) * 50, h = 90 + rs() * 150, l = 205 + rs() * 50, w = 4 + rs() * 4; const g = x.createLinearGradient(0, 256, 0, 256 - h); g.addColorStop(0, `rgb(${l * 0.86},${l * 0.88},${l * 0.7})`); g.addColorStop(1, `rgb(${l},${l},${l * 0.85})`); x.fillStyle = g; x.beginPath(); x.moveTo(a - w, 256); x.quadraticCurveTo(a, 256 - h * 0.5, b, 256 - h); x.quadraticCurveTo(a + w * 1.4, 256 - h * 0.45, a + w, 256); x.fill(); } }
}));
const SWAY = (amp) => `#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec3 io=instanceMatrix[3].xyz; float sw=sin(tm*1.3+io.x*.35+io.z*.2+position.y*.8)+.5*sin(tm*2.7+position.x*3.); transformed.x+=sw*${amp}*max(position.y,0.); }\n#endif`;
function cards(kind, amp, test = 0.42) {
  const m = new T.MeshStandardMaterial({ map: art(kind), alphaTest: test, side: T.DoubleSide, roughness: 1, vertexColors: true, envMapIntensity: kind === 'tuft' ? 1.5 : 1.15 });
  m.onBeforeCompile = (q) => { q.uniforms.tm = time; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float tm;').replace('#include <begin_vertex>', SWAY(amp)); q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  m.customProgramCacheKey = () => `cards-${kind}`; return m;
}
const quads = (list) => { const P = [], Nn = [], U = [], K = [], I = [], a = new T.Vector3(); list.forEach(([p, q, w, h, n, c], i) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => { a.set(x * w / 2, y * h / 2, 0).applyQuaternion(q).add(p); P.push(a.x, a.y, a.z); const e = typeof n === 'function' ? n(a) : n; Nn.push(e.x, e.y, e.z); U.push(x / 2 + 0.5, y / 2 + 0.5); const s = typeof c === 'function' ? c(a) : c; K.push(s, s, s); }); const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.userData.keep = true; return g; };
const G = {}, geo = (k, f) => (G[k] ||= f());
// 뭉게뭉게 모인 잎 다발. 안쪽과 아래는 어두워요. blobs: [x, y, z, 반지름]
const leafy = (key, blobs, o, n0, size, far) => geo(key, () => {
  const L = []; for (const [x, y, z, r] of blobs()) for (let i = 0; i < n0; i++) { const u = rs() * 2 - 0.75, a = rs() * 6.283, k = Math.sqrt(Math.max(0, 1 - u * u)), n = new T.Vector3(Math.cos(a) * k, clamp(u, -1, 1), Math.sin(a) * k).normalize(), p = n.clone().multiplyScalar(r * (0.7 + rs() * 0.3)).add(new T.Vector3(x, y, z)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n.clone().add(new T.Vector3(rs() - 0.5, rs() - 0.5, rs() - 0.5).multiplyScalar(1.3)).normalize()), s = (0.85 + rs() * 0.45) * size, c = new T.Vector3(x, y, z);
    L.push([p, q, s, s, (e) => e.clone().sub(c).normalize().multiplyScalar(0.6).add(e.clone().sub(o).normalize()).normalize(), (e) => clamp(0.34 + e.distanceTo(o) * 0.3 + (e.y - o.y) * 0.13, 0.3, 1.08)]); }
  return quads(L);
});
const crown = (v, far) => leafy(`crown${v}${!!far}`, () => { const b = [[0, 3.5, 0, 1.25]]; for (let i = 0; i < 6; i++) { const a = i * 1.05 + v, r = 0.75 + rs() * 0.4; b.push([Math.cos(a) * r, 2.6 + rs() * 1.1, Math.sin(a) * r, 0.75 + rs() * 0.25]); } b.push([0.2, 4.4, 0.1, 0.75]); return b; }, new T.Vector3(0, 3, 0), far ? 3 : 10, far ? 1.75 : 1);
const slim = () => leafy('slim', () => Array.from({ length: 9 }, (_, i) => [0, 0.9 + i * 0.62, 0, 0.62 * Math.pow(1 - i / 9.6, 0.6) * (i ? 1 : 0.8)]), new T.Vector3(0, 2.6, 0), 9, 0.62);
const wide = () => leafy('wide', () => Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i) * 0.85; return [Math.cos(a) * r, 4.3 + (i % 3) * 0.16 - r * 0.08, Math.sin(a) * r, 0.62]; }), new T.Vector3(0, 3.7, 0), 8, 0.9);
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
// 다른 고장의 나무: slim 길쭉한 사이프러스, wide 납작한 아카시아
export function slims(g, list, { hAt = () => 0, s = 1, cols = ['#6A8A4E', '#7A9A58', '#5E7E48'] } = {}) { return put(g, list, slim(), cards('leaf', 0.004), ([x, z, q = 1], i, d) => { q *= s * (0.85 + (i % 5) * 0.07); d.position.set(x, hAt(x, z) - 0.2, z); d.rotation.y = i * 2.1; d.scale.set(q, q * 1.15, q); }, cols); }
export function acacias(g, list, { hAt = () => 0, s = 1, cols = ['#8A9448', '#9CA050', '#768440'], cast = true } = {}) {
  const f = ([x, z, q = 1], i, d) => { q *= s * (0.85 + (i % 5) * 0.09); d.position.set(x, hAt(x, z) - 0.1, z); d.rotation.y = i * 2.1; d.scale.setScalar(q); }, limb = geo('limb', () => { const P = [], Nn = [], U = []; const tube = (a, b, r0, r1) => { const v = b.clone().sub(a), g0 = new T.CylinderGeometry(r1, r0, v.length(), 7, 1, true); g0.translate(0, v.length() / 2, 0); g0.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); g0.translate(a.x, a.y, a.z); const q = g0.toNonIndexed(); P.push(...q.attributes.position.array); Nn.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array); }, V3 = (x, y, z) => new T.Vector3(x, y, z); tube(V3(0, 0, 0), V3(0.15, 1.9, 0), 0.26, 0.17); for (let i = 0; i < 5; i++) { const a = i * 1.257; tube(V3(0.15, 1.8, 0), V3(Math.cos(a) * 1.7, 4.2, Math.sin(a) * 1.7), 0.12, 0.05); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.userData.keep = true; return q; });
  put(g, list, limb, pbr('#7A5E44', 'wood', { s: 1.4 }), f, null, cast); return put(g, list, wide(), cards('leaf', 0.008), f, cols, cast);
}
// 야자수: 휘어진 줄기와 늘어진 잎
export function palms(g, list, { hAt = () => 0, s = 1, cols = ['#8FA04E', '#7E9446', '#9FAC58'] } = {}) {
  const tall = 5.6, bend = (y) => Math.pow(y / tall, 2) * 0.9, stem = geo('palmstem', () => { const q = new T.CylinderGeometry(0.17, 0.27, tall, 10, 26, true), p = q.attributes.position; q.translate(0, tall / 2, 0); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + (Math.round(y / tall * 26) % 2) * 0.13; p.setX(i, p.getX(i) * k + bend(y)); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); q.userData.keep = true; return q; });
  const top = geo('palmtop', () => { const P = [], Nn = [], U = [], K = [], I = []; for (let f = 0; f < 17; f++) { const a = f * 2.4, up = 1.05 - (f / 17) * 1.35, c = Math.cos(a), z = Math.sin(a), len = 2.7 - (f % 3) * 0.25, n = 6; let x = 0, y = 0, t = up; const o = P.length / 3; for (let i = 0; i <= n; i++) { const w = 0.62; for (const e of [-1, 0, 1]) { P.push(0.9 + c * x - z * e * w, tall + y - Math.abs(e) * 0.22, z * x + c * e * w); Nn.push(-c * Math.sin(t) * 0.5 - z * e * 0.3, 1, -z * Math.sin(t) * 0.5 + c * e * 0.3); U.push(e / 2 + 0.5, i / n); const k = 0.55 + 0.5 * i / n; K.push(k, k, k); } x += Math.cos(t) * len / n; y += Math.sin(t) * len / n; t -= 0.3; if (i < n) for (const e of [0, 1]) { const b = o + i * 3 + e; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3); } } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setAttribute('color', new T.Float32BufferAttribute(K, 3)); q.setIndex(I); q.userData.keep = true; return q; });
  const f = ([x, z, q = 1], i, d) => { q *= s; d.position.set(x, hAt(x, z) - 0.1, z); d.rotation.y = i * 2.3; d.scale.setScalar(q); }; put(g, list, stem, pbr('#A5825A', 'wood', { s: 1.2 }), f); put(g, list, top, cards('frond', 0.01, 0.35), f, cols); put(g, list.flatMap((p) => [0, 1, 2, 3].map((k) => [p, k])), geo('date', () => { const q = new T.SphereGeometry(0.13, 8, 6); q.userData.keep = true; return q; }), pbr('#A8552C', 'plain'), ([[x, z, q = 1], k], j, d) => { const i = j >> 2, a = -i * 2.3, X = 0.9 + Math.cos(k * 1.6) * 0.26, Z = Math.sin(k * 1.6) * 0.26; q *= s; d.position.set(x + (X * Math.cos(a) - Z * Math.sin(a)) * q, hAt(x, z) + (tall - 0.35) * q, z + (X * Math.sin(a) + Z * Math.cos(a)) * q); d.scale.setScalar(q); });
}
// 꽃밭: 꽃송이 다발을 풀 위에 띄워요
export function flowers(g, list, { hAt = () => 0, s = 1, cols = ['#F6C63C', '#FFF3D6', '#EE8E8E', '#F29A4A'], y = 0.42 } = {}) {
  const ge = geo('bloomq', () => quads([[0, 0], [0.9, 0.28], [2.1, -0.25]].map(([a, t]) => [new T.Vector3(Math.cos(a) * 0.12, t * 0.3, Math.sin(a) * 0.12), new T.Quaternion().setFromEuler(new T.Euler(-1.1 + t, a, 0)), 1, 1, new T.Vector3(0, 1, 0), 1]))); return put(g, list, ge, cards('bloom', 0.05, 0.3), ([x, z], i, d) => { const q = s * (0.7 + ((i * 53) % 13) * 0.05); d.position.set(x, hAt(x, z) + y * s, z); d.rotation.y = i * 1.7; d.scale.setScalar(q); }, cols, false);
}
// 넓은 들과 둘레의 산. flat 안쪽은 평평하고 rise 부터 솟아요 → 높이 함수
export function vista(g, { flat = 30, rise = 70, h = 34, low = 1.6, y0 = -0.05, cols, open = 0.55, rock = 0.42, snow = 0, mix, cz = -40, size = 420, n = 170, cut, tex, band } = {}) {
  const H = (x, z) => { const r = Math.hypot(x, z), k = sm(flat, flat * 1.9, r), o = sm(rise, rise * 2.3, r - Math.max(0, z) * open), a = noise('ridge', x * 0.0052 + 0.13, z * 0.0062 + 0.4), b = noise('ridge', x * 0.017 + 0.6, z * 0.017); let y = y0 + k * (noise('fbm', x * 0.014, z * 0.014) - 0.42) * low * 5 + o * (a * a * h * 1.5 - h * 0.16 + (b - 0.5) * h * 0.3); return cut ? cut(x, z, y) : y; };
  g.add(ground(size, size, n, n, H, mix || ((x, y, z, s) => [0, sm(rock - 0.2, rock + 0.14, s)]), { cols, tex, band, snow, warp: (x, z) => { const f = (a) => Math.sign(a) * Math.pow(Math.abs(a) / (size / 2), 1.7) * size / 2; return [f(x), f(z) + cz * Math.pow(Math.abs(z) / (size / 2), 1)]; } })); return H;
}
// 뿜어 오르거나 떨어지는 물방울·김. at: 자리 상자, v: 처음 빠르기 [가로 퍼짐, 위로], g: 떨어지는 힘
export function spray({ n = 300, at = [0, 0, 0, 0.3, 0, 0.3], v = [1, 8], g = 9, life = 1.6, size = 1, col = '#FFFFFF', a = 0.5, grow = 1, pts } = {}) {
  const P = [], D = []; for (let i = 0; i < n; i++) { if (pts) at = [...pts[i % pts.length], at[3], at[4], at[5]]; P.push(at[0] + (rs() - 0.5) * 2 * at[3], at[1] + (rs() - 0.5) * 2 * at[4], at[2] + (rs() - 0.5) * 2 * at[5]); const t = rs() * 6.283, r = Math.sqrt(rs()) * v[0]; D.push(Math.cos(t) * r, v[1] * (0.7 + rs() * 0.3), Math.sin(t) * r, rs()); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('dv', new T.Float32BufferAttribute(D, 4));
  const o = new T.Points(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tm: time, k: { value: new T.Vector4(g, life, size, grow) }, c: { value: C(col).clone() }, al: { value: a }, px: pxs }, vertexShader: 'attribute vec4 dv; uniform float tm,px; uniform vec4 k; varying float f; void main(){ float t=fract(tm/k.y+dv.w),s=t*k.y; vec3 p=position+dv.xyz*s; p.y-=.5*k.x*s*s; f=smoothstep(0.,.12,t)*(1.-t); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(160.,k.z*(1.+k.w*t)*px*1400./-m.z); }', fragmentShader: 'uniform vec3 c; uniform float al; varying float f; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(c,al*f*pow(max(0.,1.-d),1.5)); if(gl_FragColor.a<.004) discard;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); o.frustumCulled = false; o.castShadow = false; return o;
}
const pxs = { value: 1 };
// 물가로 갈수록 옅어지는 얕은 물빛. r0 안쪽은 진하고 r1 에서 사라져요
export function shallows(g, r0, r1, { col = '#9AD6C4', a = 0.75, y = -0.12, x = 0, z = 0 } = {}) { const q = new T.RingGeometry(r0 * 0.2, r1, 72, 14), p = q.attributes.position, K = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) K.set([1, 1, 1, a * (1 - sm(r0, r1, Math.hypot(p.getX(i), p.getY(i))))], i * 4); q.setAttribute('color', new T.BufferAttribute(K, 4)); const m = waterM({ col, deep: col, flow: [0.01, 0.02] }); m.vertexColors = true; m.depthWrite = false; const o = new T.Mesh(q, m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; }
// 쏟아지는 물줄기 재질: 세로로 흐르는 흰 결. 모양의 uv.y 가 아래→위
export function fall({ col = '#EAF6F2', deep = '#7FB5AC', speed = 0.5, a = 0.94, s = [1, 1] } = {}) {
  const m = new T.MeshStandardMaterial({ color: col, roughness: 0.45, transparent: true, side: T.DoubleSide, envMapIntensity: 1.1 }); m.onBeforeCompile = (q) => { Object.assign(q.uniforms, { nz: { value: nz() }, tm: time, dp: { value: C(deep).clone() }, ws: { value: new T.Vector3(s[0], s[1], speed) }, al: { value: a } }); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=uv;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vT; uniform sampler2D nz; uniform float tm,al; uniform vec3 dp,ws;').replace('#include <color_fragment>', '#include <color_fragment>\nvec2 p=vT*ws.xy; float a0=texture2D(nz,vec2(p.x*.9,p.y*.16+tm*ws.z*.35)).b,a1=texture2D(nz,vec2(p.x*.33+.4,p.y*.09+tm*ws.z*.22)).r,w=a0*.6+a1*.7; diffuseColor.rgb=mix(dp,diffuseColor.rgb*1.15,smoothstep(.42,.78,w)); diffuseColor.a=al*smoothstep(.2,.5,w+.12)*smoothstep(0.,.05,min(vT.x,1.-vT.x));'); }; m.customProgramCacheKey = () => 'fall'; return m;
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
  const set = (n) => { level = n; free(); thin(); caus.value = q.caustic || 0; pxs.value = [0.7, 1, 1.3][n]; R.setPixelRatio(Math.min(n === 2 ? 1.75 : n === 1 ? 1.2 : 0.85, devicePixelRatio || 1)); E.size(); }; set(2);
  return {
    quality(n) { lock = true; set(n); },
    night(n) { const w = clamp(look.sun / sun0); U.day.value = (1 - n) * (0.15 + 0.85 * w); U.cover.value = (q.cloud ?? 0.5) + (1 - w) * 0.7; S.environmentIntensity = env * (0.35 + 0.65 * w) * (1 - n * 0.82); for (const L of mists) for (const o of L) o.material.opacity = o.userData.a * (1 - n * 0.8); },
    tick(dt, t, home = true) { U.own.value = home && q.cloud !== 0 ? 1 : 0; if (!calm) { time.value = t; for (const L of mists) for (const o of L) o.position.x = o.userData.x + Math.sin(t * 0.05 + o.userData.x) * 5; } warm += dt; if (lock || level === 0 || warm < 2.5 || dt <= 0) return; sum += dt; if (++cnt === 50) { if (sum / cnt > 0.034) { set(level - 1); warm = 1; } sum = cnt = 0; } },
  };
}
