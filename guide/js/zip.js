// 아주 작은 zip 읽기(교안 .ppsx/.pptx 안의 그림 꺼내기) — 외부 라이브러리 없이 브라우저 DecompressionStream 사용
export function listZip(buf) {
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('교안 파일(.ppsx)이 아니에요');
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out = [];
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('교안 파일이 손상됐어요');
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nlen));
    out.push({ name, method, csize, off });
    p += 46 + nlen + elen + clen;
  }
  return out;
}

export async function readEntry(buf, e) {
  const dv = new DataView(buf);
  const start = e.off + 30 + dv.getUint16(e.off + 26, true) + dv.getUint16(e.off + 28, true);
  const raw = new Uint8Array(buf, start, e.csize);
  if (e.method === 0) return raw.slice();
  if (e.method !== 8) throw new Error('읽을 수 없는 압축 방식이에요');
  const ds = new DecompressionStream('deflate-raw');
  const res = new Response(new Blob([raw]).stream().pipeThrough(ds));
  return new Uint8Array(await res.arrayBuffer());
}

// 교안 파일에서 필요한 그림과 슬라이드 글(확인용)을 꺼내요
export async function extractLesson(buf, names, check) {
  const entries = listZip(buf);
  if (check) {
    const slides = entries.filter((e) => /^ppt\/slides\/slide\d+\.xml$/.test(e.name));
    let found = false;
    for (const s of slides) {
      const txt = new TextDecoder().decode(await readEntry(buf, s)).replace(/<[^>]+>/g, '');
      if (txt.includes(check)) { found = true; break; }
    }
    if (!found) throw new Error(`이 파일은 '${check}' 교안이 아니에요`);
  }
  const images = {};
  for (const name of names) {
    const e = entries.find((x) => x.name === `ppt/media/${name}`);
    if (!e) continue;
    const type = /\.png$/i.test(name) ? 'image/png' : /\.gif$/i.test(name) ? 'image/gif' : 'image/jpeg';
    images[name] = new Blob([await readEntry(buf, e)], { type });
  }
  return images;
}
