// .ent 파일(엔트리 작품 저장 파일) 열기 — 브라우저·node 양쪽에서 쓰는 순수 함수들
// .ent = tar 묶음(대개 gzip 압축) 안에 project.json 과 그림·소리 파일이 들어 있어요.
//   예) temp/project.json, temp/ab/cd/image/abcd1234.png, temp/ab/cd/sound/abcd5678.mp3

export const isGzip = (u8) => u8 && u8.length > 2 && u8[0] === 0x1f && u8[1] === 0x8b;

// tar 읽기: [{ name, data(Uint8Array) }] — 일반 파일만
export function parseTar(u8) {
  const out = [];
  const dec = new TextDecoder();
  const str = (o, n) => { let e = o; while (e < o + n && u8[e]) e++; return dec.decode(u8.subarray(o, e)); };
  let off = 0, longName = null, paxPath = null;
  while (off + 512 <= u8.length) {
    if (u8[off] === 0 && u8[off + 1] === 0 && u8.subarray(off, off + 512).every((b) => b === 0)) break;
    let name = str(off, 100);
    const size = parseInt(str(off + 124, 12).trim() || '0', 8) || 0;
    const type = String.fromCharCode(u8[off + 156] || 48);
    const prefix = str(off + 345, 155);
    if (prefix && u8[off + 257] === 0x75 /* ustar */) name = `${prefix}/${name}`;
    const body = u8.subarray(off + 512, off + 512 + size);
    if (type === 'L') longName = str(off + 512, size);
    else if (type === 'x') {
      const m = /\d+ path=([^\n]*)\n/.exec(dec.decode(body));
      paxPath = m ? m[1] : null;
    } else {
      const full = paxPath || longName || name;
      longName = null; paxPath = null;
      if (type === '0' || type === '\0' || type === '7') out.push({ name: full.replace(/^\.\//, ''), data: body });
    }
    off += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

const EXT_TYPE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp', bmp: 'image/bmp', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4' };
export const mimeOf = (name) => EXT_TYPE[String(name).split('.').pop().toLowerCase()] || 'application/octet-stream';
const base = (p) => String(p || '').split(/[\\/]/).pop();

// 묶음 파일 목록 → { project, assets: Map(경로→파일) }
export function readEntFiles(files) {
  const pj = files.find((f) => /(^|\/)project\.json$/.test(f.name));
  if (!pj) throw new Error('엔트리 작품 파일이 아니에요 (project.json 이 없어요)');
  let project;
  try { project = JSON.parse(new TextDecoder().decode(pj.data)); } catch { throw new Error('작품 내용(project.json)을 읽지 못했어요'); }
  if (!project || !Array.isArray(project.objects)) throw new Error('작품 안에 오브젝트가 없어요');
  const assets = new Map();
  for (const f of files) if (f !== pj) assets.set(f.name, f);
  return { project, assets };
}

// 그림·소리마다 묶음 안의 실제 파일을 찾아 줘요. makeUrl(file) → 브라우저에서 쓸 주소(blob:)
// 찾는 순서: fileurl 경로 끝이 같은 파일 → 같은 파일 이름 → filename(+확장자) 로 image/sound 폴더에서
export function linkAssets(project, assets, makeUrl) {
  const byBase = new Map();
  for (const f of assets.values()) { const b = base(f.name); if (!byBase.has(b)) byBase.set(b, f); }
  const list = [...assets.values()];
  const find = (item, kind) => {
    const fu = String(item.fileurl || '').replace(/^\.?\//, '');
    if (fu) {
      const hit = list.find((f) => f.name === fu || f.name.endsWith('/' + fu) || fu.endsWith('/' + f.name));
      if (hit) return hit;
      const b = byBase.get(base(fu));
      if (b) return b;
    }
    if (item.filename) {
      const want = String(item.filename);
      const ext = kind === 'sound' ? String(item.ext || '.mp3') : '.' + String(item.imageType || 'png');
      const hit = list.find((f) => f.name.includes(`/${kind}/`) && base(f.name).startsWith(want))
        || byBase.get(want + ext) || list.find((f) => base(f.name).startsWith(want + '.'));
      if (hit) return hit;
    }
    return null;
  };
  let found = 0, missing = 0;
  const urls = new Map();
  const urlOf = (f) => { if (!urls.has(f)) urls.set(f, makeUrl(f)); return urls.get(f); };
  for (const o of project.objects || []) {
    const sp = o.sprite || {};
    for (const pic of sp.pictures || []) {
      const f = find(pic, 'image');
      if (f) { pic.fileurl = urlOf(f); pic.thumbUrl = pic.fileurl; found++; } else missing++;
    }
    for (const snd of sp.sounds || []) {
      const f = find(snd, 'sound');
      if (f) { snd.fileurl = urlOf(f); found++; } else missing++;
    }
  }
  return { found, missing };
}

// 작품에 쓴 블록 종류 중 이 놀이마당에서 안 될 수 있는 것(하드웨어·AI·확장)
export function riskyBlocks(project) {
  const types = new Set();
  for (const o of project.objects || []) {
    let s = o.script;
    try { s = typeof s === 'string' ? JSON.parse(s) : s; } catch { s = []; }
    const walk = (b) => { if (!b || typeof b !== 'object') return; if (Array.isArray(b)) { b.forEach(walk); return; } if (b.type) types.add(b.type); (b.params || []).forEach(walk); (b.statements || []).forEach(walk); };
    walk(s);
  }
  const risky = [];
  if ((project.expansionBlocks || []).length) risky.push('확장 블록');
  if ((project.aiUtilizeBlocks || []).length) risky.push('인공지능 블록');
  if ((project.hardwareLiteBlocks || []).length || [...types].some((t) => /^(arduino|hardware|microbit|robotis|hamster|neobot|albert|codeino)/i.test(t))) risky.push('하드웨어 블록');
  return risky;
}

// 엔트리 공유 링크 → 창 안에 넣을 주소 (playentry.org/project/ID → /iframe/ID)
export function entryLinkToEmbed(link) {
  try {
    const u = new URL(String(link).trim());
    if (!/^https?:$/.test(u.protocol)) return null;
    const m = /^\/(?:project|iframe|ws)\/([A-Za-z0-9]+)/.exec(u.pathname);
    if (/(^|\.)playentry\.org$/.test(u.hostname) && m) return { embed: `https://playentry.org/iframe/${m[1]}`, open: `https://playentry.org/project/${m[1]}` };
    // 스크래치 작품: 공식 창(embed)
    const sc = /^\/projects\/(\d+)/.exec(u.pathname);
    if (/(^|\.)scratch\.mit\.edu$/.test(u.hostname) && sc) return { embed: `https://scratch.mit.edu/projects/${sc[1]}/embed`, open: `https://scratch.mit.edu/projects/${sc[1]}/` };
    // 구글 슬라이드·구글 드라이브 파일(PPT·PDF): 「링크가 있는 모든 사용자」로 공유돼 있으면 창 안에서 보여요
    const gs = /^\/presentation\/d\/([A-Za-z0-9_-]+)/.exec(u.pathname);
    if (u.hostname === 'docs.google.com' && gs) return { embed: `https://docs.google.com/presentation/d/${gs[1]}/embed?start=false&loop=false`, open: u.toString() };
    const gd = /^\/file\/d\/([A-Za-z0-9_-]+)/.exec(u.pathname);
    if (u.hostname === 'drive.google.com' && gd) return { embed: `https://drive.google.com/file/d/${gd[1]}/preview`, open: u.toString() };
    // 우리 앱 모음(GitHub Pages)에 있는 학생 앱·게임은 창 안에, 다른 사이트는 새 탭으로(창 안을 막는 사이트가 많아요)
    if (u.protocol === 'https:' && (/\.github\.io$/.test(u.hostname) || (globalThis.location && u.origin === globalThis.location.origin))) return { embed: u.toString(), open: u.toString() };
    return { embed: null, open: u.toString() };
  } catch { return null; }
}

// 올린 파일이 엔트리 작품이 아니라 문서·그림이면 그 종류(PDF·PNG·JPG) — 파워포인트 작품은 PDF나 그림으로 저장해 올려요
export function docKind(bytes) {
  const b = bytes || [];
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'pdf';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpg';
  return '';
}
export const DOC_TYPE = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg' };
