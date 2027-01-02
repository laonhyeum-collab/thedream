// 앱 악기 소리 그대로 두 곡을 파일로: 정답, 3층 망고가 4박인 내 음악
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), S = process.env.S, R = S + '/app';
(async () => {
  const sv = http.createServer((q, a) => { const f = path.join(R, q.url.split('?')[0]); fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); a.end(d || ''); }); }); await new Promise((r) => sv.listen(0, r));
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://127.0.0.1:${sv.address().port}/music-factory/index.html`);
  const o = await p.evaluate(async () => {
    const { AudioEngine } = await import('/music-factory/js/audio.js'), { buildSchedule, beatSeconds, chordFor } = await import('/music-factory/js/engine.js'), { getSong, songItems, compareToSong } = await import('/music-factory/js/songs.js'), { soundOf } = await import('/music-factory/js/themes.js'), T = await import('/music-factory/js/themes.js');
    const song = getSong('berry-march'), theme = (T.THEMES?.find?.((x) => x.id === 'bingsu')) || T.getTheme('bingsu'), good = songItems(song, theme), mine = good.map((x) => ({ ...x, size: x.ing === 'mango' ? 4 : x.size })), out = {}, beat = beatSeconds(song.bpm);
    for (const [n, items] of [['good', good], ['mine', mine]]) {
      const sc = buildSchedule(items), len = sc.totalBeats * beat + 1.2, old = globalThis.AudioContext; let c; globalThis.AudioContext = function () { c = new OfflineAudioContext(1, Math.ceil(len * 48000), 48000); return c; }; const e = new AudioEngine(), bus = e.createBus(); globalThis.AudioContext = old;
      sc.groups.forEach((g, i) => g.items.forEach((m) => e.playVoice(bus, soundOf(theme, m.ing).voice, g.start * beat, m.beats, beat, chordFor(i, theme.progression ? T.PROGRESSIONS?.[theme.progression] || theme.progression : undefined))));
      const d = (await c.startRendering()).getChannelData(0); out[n] = { d: Array.from(d, (x) => Math.max(-32767, Math.min(32767, Math.round(x * 32767)))), t: sc.groups.map((g) => [g.start * beat, g.dur * beat]), total: sc.totalBeats, cmp: compareToSong(song, theme, items) };
    } return { out, prog: theme.progression, beat };
  });
  fs.mkdirSync(S + '/work/mf', { recursive: true }); for (const n of ['good', 'mine']) { const { d, ...x } = o.out[n], B = Buffer.from(Int16Array.from(d).buffer), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + B.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(96000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(B.length, 40); fs.writeFileSync(`${S}/work/mf/${n}.wav`, Buffer.concat([h, B])); console.log(n, d.length / 48000, JSON.stringify(x), 'peak', Math.max(...d.map(Math.abs).slice(0, 1e5))); }
  console.log(o.prog, o.beat); await b.close(); process.exit();
})().catch((e) => { console.log(e.message.slice(0, 500)); process.exit(1); });
