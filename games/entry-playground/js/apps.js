// 게임관에 연결하는 우리 앱(앱 모음 사이트에 배포된 것).
// hall: adventure(몸·순발력) · quiz(퀴즈·수학) · coding(코딩) · create(만들기)
export const APPS = [];   // 지금은 연결 안 함(선생님이 정하면 여기에 한 줄씩: { id, hall, icon, name, desc, path })
// 앱 주소: 앱 모음 사이트 맨 위(/thedream/) 기준
export const appUrl = (a, base = new URL('../../../', import.meta.url)) => new URL(a.path, base).toString();
export const appThumb = (a, base = new URL('../../../', import.meta.url)) => new URL(`thumbs/${a.id}.jpg`, base).toString();
