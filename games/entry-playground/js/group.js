// 같은 모둠(학교·반) 친구인지: 계정은 「앞글자 + 번호 두 자리」라서 앞글자가 같으면 같은 모둠이에요.
// 저장소 하나에 여러 학교 계정이 있어도 아이 화면에는 같은 앞글자 친구 것만 나와요.
export const groupOf = (id) => String(id || '').trim().toLowerCase().replace(/\d{2}$/, '');
// 오락실 게임 번호는 mk_아이디_1~3
export const makerOf = (gid) => (/^mk_([^_]+)_[1-3]$/.exec(String(gid || '')) || [])[1] || '';
export const myGroupGames = (list, me) => (list || []).filter((x) => x.mine || groupOf(makerOf(x.id)) === groupOf(me));
