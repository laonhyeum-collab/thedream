// 「우리 게임 회사」 4차시가 함께 쓰는 쪽 조각 (표지 · 앱 열기 · 앱 띄우기 · 약속)
import { IMG, appUrl, drawQrs } from '../../common/shell.js';
export { postPage } from '../../common/post.js';

export const cover = (n, title, sub, img) => ({ id: 'cover', html: () => `
  <section class="pg"><div class="row" style="align-items:center">
    <div class="col" style="flex:1;justify-content:center">
      <span class="tag">🏢 우리 게임 회사 · ${n}차시</span>
      <h1 style="font-size:88px;margin:18px 0 10px;line-height:1.15">${title}</h1>
      <div class="big" style="color:var(--coral-d);font-weight:800">${sub}</div>
      <div class="mid" style="color:var(--soft);margin-top:14px">3~4학년 · 겨울방학 특강</div>
    </div>
    <div class="shotbox" style="flex:1"><img class="shot" src="${IMG(img)}" alt=""></div>
  </div></section>` });

export const promise = { id: 'promise', html: () => `
  <section class="pg"><span class="tag g">시작하기 전에</span><h2>우리 회사 약속</h2>
    <div class="promise">
      <div class="card"><div class="em">🔔</div><b>종이 울리면 멈춤</b><span>손은 무릎, 눈은 화면</span></div>
      <div class="card"><div class="em">👏</div><b>친구 게임은 칭찬부터</b><span>"이거 재밌다!" 먼저 말해요</span></div>
      <div class="card"><div class="em">🙋</div><b>막히면 짝꿍에게 먼저</b><span>그래도 어려우면 손 들기</span></div>
    </div></section>` };

// 아이들이 앱을 여는 쪽: QR 은 앱으로 바로 가요
export const openApp = (steps, tip) => ({ id: 'open', onShow: (root, m) => drawQrs(root), html: (m) => `
  <section class="pg"><span class="tag">준비</span><h2>우리 게임 회사 앱을 열어요</h2>
    <div class="row">
      <div class="col">
        <ul class="check">${steps.map((s) => `<li>${s}</li>`).join('')}</ul>
        ${tip ? `<div class="tip">${tip}</div>` : ''}
      </div>
      <div class="col card getcard">
        <b class="big">🏢 우리 게임 회사</b>
        <div class="qr" data-qr="${appUrl(m)}"></div>
        <div class="url">${appUrl(m).replace(/^https?:\/\//, '').replace(/\?.*$/, '')}</div>
      </div>
    </div></section>` });

// 선생님이 TV 에서 진짜 앱을 띄워 보여 주는 쪽(화살표 키는 앱이 써요)
export const liveApp = (title, note) => ({ id: 'live', keys: true, html: (m) => `
  <section class="pg"><span class="tag g">선생님과 같이</span><h2>${title}</h2>
    <iframe class="appframe" src="${appUrl(m)}" title="우리 게임 회사 앱"></iframe>
    <div class="hint">${note || '이 쪽에서는 쪽 넘기기: 아래 버튼 또는 PageUp/PageDown'}</div></section>` });

// 그림 한 장 + 말 몇 줄
export const shotPage = (id, tag, title, img, body, opt = {}) => ({ id, html: () => `
  <section class="pg"><span class="tag${opt.g ? ' g' : ''}">${tag}</span><h2>${title}</h2>
    <div class="row">
      <div class="col" style="justify-content:center">${body}</div>
      <div class="shotbox"><img class="shot" src="${IMG(img)}" alt=""></div>
    </div></section>` });
