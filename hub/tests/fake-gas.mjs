// 가짜 Apps Script 로 새 저장소 Code.gs 를 돌려요(단위 시험 · 화면 시험이 같이 써요)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createHash, randomUUID } from 'node:crypto';

export function loadHub(key = 't1', ai = null) {   // ai: (주소, 옵션) → [상태 코드, 답]
  const props = new Map(), files = new Map(), mails = []; let fid = 0;
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (props.has(k) ? props.get(k) : null), setProperty: (k, v) => props.set(k, String(v)), deleteProperty: (k) => props.delete(k), getProperties: () => Object.fromEntries(props) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    DriveApp: {
      getFoldersByName: () => ({ hasNext: () => true, next: () => ({ createFile: (name, text) => { const id = 'file' + String(++fid).padStart(8, '0'); files.set(id, typeof name === 'object' ? { bytes: name.bytes, trashed: false } : { text, trashed: false }); return { getId: () => id }; } }) }),
      getFileById: (id) => { if (!files.has(id)) throw new Error('no file'); const f = files.get(id); return { getId: () => id, setTrashed: (t) => { f.trashed = t; }, setContent: (t) => { f.text = t; }, getBlob: () => ({ getDataAsString: () => f.text, getBytes: () => f.bytes }) }; },
    },
    Utilities: { getUuid: () => randomUUID(), computeDigest: (_, s) => [...createHash('sha256').update(s).digest()], DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }, base64Decode: (b) => [...Buffer.from(b, 'base64')], base64Encode: (a) => Buffer.from(a).toString('base64'), newBlob: (bytes, mime, name) => ({ bytes, mime, name }) },
    UrlFetchApp: { fetch: (u, o) => { const [code, d] = ai(u, o); return { getResponseCode: () => code, getContentText: () => (typeof d === 'string' ? d : JSON.stringify(d)) }; } },
    MailApp: { sendEmail: (m) => { if (mails.fail) throw new Error('메일 한도'); mails.push(m); } },
    ContentService: { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8').replace("'CHANGE-ME-TEACHER'", JSON.stringify(key)), ctx);
  const call = (p) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(p) } }));
  const T = (p) => call({ teacherKey: key, ...p });
  return { call, T, props, files, mails };
}
