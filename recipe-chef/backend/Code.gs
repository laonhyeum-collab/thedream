/**
 * 🍳 냉장고 셰프 — 레시피·요리 사진 만들기 (Google Apps Script + Gemini)
 *
 * 준비(한 번만):
 *  1) Google AI Studio에서 Gemini API 키를 만들어요.
 *  2) 이 프로젝트의 ⚙ 프로젝트 설정 → 스크립트 속성 → 「GEMINI_API_KEY」 이름으로 키를 넣어요.
 *     (키는 코드에 적지 않아요. 코드에 적으면 누구나 볼 수 있어요.)
 *  3) 배포 → 새 배포 → 웹 앱 · 실행: 나 · 액세스: 모든 사용자 → 웹 앱 주소를 앱의 ⚙ 설정에 붙여 넣어요.
 *
 * 앱이 보내는 값: { action: 'recipe', dish, have: [재료...], servings }  → 레시피
 *                { action: 'photo', title, prompt }                     → 요리 사진(base64)
 */

var TEXT_MODEL = 'gemini-2.5-flash';         // 레시피 글
var IMAGE_MODEL = 'gemini-2.5-flash-image';  // 요리 사진
var PER_MINUTE = 30;                         // 1분에 받을 수 있는 요청 수(수업 한 반 기준)
var PER_DAY = 600;                           // 하루 최대 요청 수(키 사용량 보호)

function doGet() { return out_({ ok: true, app: 'recipe-chef', ready: !!key_() }); }

function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!key_()) return out_({ ok: false, error: '선생님이 스크립트 속성에 GEMINI_API_KEY를 아직 넣지 않았어요' });
    limit_();
    if (p.action === 'recipe') return out_(recipe_(p));
    if (p.action === 'photo') return out_(photo_(p));
    if (p.action === 'ping') return out_({ ok: true, ready: true });
    return out_({ ok: false, error: '모르는 요청이에요' });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function key_() { return PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || ''; }
function str_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); }

// 너무 많이 쓰지 않게 막아요(1분·하루)
function limit_() {
  var c = CacheService.getScriptCache(), pr = PropertiesService.getScriptProperties();
  var m = 'm' + Math.floor(Date.now() / 60000), today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
  var nm = Number(c.get(m) || 0) + 1;
  var day = (pr.getProperty('day') || '').split(':'), nd = (day[0] === today ? Number(day[1] || 0) : 0) + 1;
  if (nm > PER_MINUTE) throw new Error('지금 요청이 많아요. 1분 뒤에 다시 해 주세요');
  if (nd > PER_DAY) throw new Error('오늘 쓸 수 있는 양을 다 썼어요. 내일 다시 만나요');
  c.put(m, String(nm), 120); pr.setProperty('day', today + ':' + nd);
}

function gemini_(model, body) {
  var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-goog-api-key': key_() }, payload: JSON.stringify(body),
  });
  var code = res.getResponseCode(), d = JSON.parse(res.getContentText() || '{}');
  if (code === 429) throw new Error('AI가 잠깐 바빠요. 조금 뒤에 다시 해 주세요');
  if (code >= 300) throw new Error('AI 연결 오류(' + code + '): ' + (d.error && d.error.message || ''));
  return d;
}

var SCHEMA = {
  type: 'OBJECT',
  properties: {
    ok: { type: 'BOOLEAN' },
    message: { type: 'STRING' },
    title: { type: 'STRING' },
    intro: { type: 'STRING' },
    minutes: { type: 'INTEGER' },
    level: { type: 'STRING' },
    ingredients: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, amount: { type: 'STRING' }, have: { type: 'BOOLEAN' } }, required: ['name', 'amount', 'have'] } },
    sauces: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, amount: { type: 'STRING' } }, required: ['name', 'amount'] } },
    steps: { type: 'ARRAY', items: { type: 'OBJECT', properties: { text: { type: 'STRING' }, tip: { type: 'STRING' }, adult: { type: 'BOOLEAN' }, minutes: { type: 'INTEGER' } }, required: ['text', 'adult'] } },
    remove: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, reason: { type: 'STRING' } }, required: ['name', 'reason'] } },
    add: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, reason: { type: 'STRING' } }, required: ['name', 'reason'] } },
    photo: { type: 'STRING' },
  },
  required: ['ok'],
};

function recipe_(p) {
  var dish = str_(p.dish, 40), have = (p.have || []).slice(0, 20).map(function (x) { return str_(x, 20); }).filter(String);
  var servings = Math.max(1, Math.min(6, Math.floor(Number(p.servings) || 2)));
  if (!dish) return { ok: false, error: '만들고 싶은 요리를 적어 주세요' };
  var prompt = [
    '너는 초등학생에게 요리를 알려 주는 친절한 요리 선생님이야. 한국어로, 초등학생이 읽기 쉬운 말로 답해.',
    '만들고 싶은 요리: ' + dish,
    '가지고 있는 재료: ' + (have.join(', ') || '(없음)'),
    '인분: ' + servings + '인분',
    '',
    '규칙:',
    '- 요리(먹는 음식)가 아니거나, 먹으면 위험하거나, 장난스러운 요청이면 ok=false로 하고 message에 이유를 상냥하게 한 문장으로 적어.',
    '- ingredients: ' + servings + '인분 기준 주재료와 양(g, 개, 컵, 공기 등 구체적으로). 가진 재료 중 이 요리에 쓰는 것은 have=true, 새로 필요한 것은 have=false.',
    '- sauces: 양념·소스·조미료를 따로, 큰술·작은술·컵 단위로 구체적으로.',
    '- steps: 4~8단계. 불·칼·뜨거운 기름·전자레인지·오븐을 쓰는 단계는 adult=true. minutes는 그 단계에 걸리는 대략의 분. tip은 짧은 요령(없으면 빈 문자열).',
    '- remove: 가진 재료 중 이 요리에 안 어울려서 빼는 게 좋은 재료와 이유(없으면 빈 배열). 가진 재료 목록에 없는 것은 넣지 마.',
    '- add: 더 넣으면 맛있어지는 재료 1~3개와 이유.',
    '- title은 요리 이름, intro는 한 문장 소개, minutes는 전체 시간, level은 「쉬워요」「보통이에요」「도전!」 중 하나.',
    '- photo: 완성된 요리 사진을 만들기 위한 영어 묘사 한 문장(그릇, 담음새, 재료가 보이게).',
  ].join('\n');
  var d = gemini_(TEXT_MODEL, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.6 },
  });
  var t = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
  if (!t) return { ok: false, error: 'AI가 레시피를 만들지 못했어요. 다른 말로 다시 적어 볼까요?' };
  var r = JSON.parse(t);
  r.servings = servings;
  return { ok: true, recipe: r };
}

function photo_(p) {
  var title = str_(p.title, 40), desc = str_(p.prompt, 300);
  var prompt = 'A realistic, appetizing food photograph of ' + (desc || title) + ' (Korean name: ' + title + '). '
    + 'Served on a plate on a warm wooden table, soft natural daylight, top-down 45 degree angle, shallow depth of field, '
    + 'no people, no hands, no text, no logos, no watermark.';
  var d = gemini_(IMAGE_MODEL, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ['IMAGE'] },
  });
  var parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
  for (var i = 0; i < parts.length; i++) {
    var x = parts[i].inlineData || parts[i].inline_data;
    if (x && x.data) return { ok: true, mime: x.mimeType || x.mime_type || 'image/png', data: x.data };
  }
  return { ok: false, error: '사진을 만들지 못했어요' };
}
