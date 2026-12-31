// [예시] 책 — 교안 그림과 앱 모음 그림을 찍을 때 써요
const O = (k, x, z, s, ...sc) => ({ k, x, z, s, ...(typeof sc[0] === 'string' ? { name: sc.shift() } : {}), sc: sc.map(([w, ...b]) => ({ w, b })) }), R = (n) => ({ t: 'right', n }), T = (text) => ({ t: 'say', text });
export const BOOK = { v: 2, title: '토토의 겨울 소풍', nick: '별님', color: 0,
  cover: { bg: 'forest', text: '', objs: [O('f:tokki', -2.5, 0.5, 3), O('k:01203120', 1.25, 0.25, 3), O('p:sled', -0.5, 2, 2), O('p:star', 3.75, -1.5, 2), O('f:daram', 4, 1.5, 2)] },
  pages: [
    { bg: 'village', text: '눈 오는 날, 토토가 썰매를 끌고 나왔어요.', objs: [O('f:tokki', -4.5, 0, 2, '토토', ['open', { t: 'sky', v: 0 }, R(2), T('같이 놀자!'), { t: 'send', v: 0 }]), O('k:01203120', 3.5, 0.25, 2, '나나', ['got0', { t: 'wave' }, T('좋아!')]), O('p:sled', -3, 2, 2, ['open', R(2)]), O('p:snowman', 0.25, -2.5, 2), O('p:cabin', 5.5, -3.25, 2)] },
    { bg: 'forest', text: '숲에서 선물을 찾았어요!', objs: [O('f:tokki', -4.5, 1, 3, '토토', ['open', R(4)], ['meet', { t: 'mood', v: 1 }, T('우와!')], ['tap', { t: 'big' }, { t: 'spin', n: 1 }]), O('p:gift', 0.5, 1, 2, ['tap', { t: 'big' }, { t: 'spin', n: 2 }]), O('f:daram', 4, 0.5, 2, ['open', { t: 'repeat', n: 3 }, { t: 'jump', n: 1 }]), O('p:snowpine', 5.75, -2.5, 2)] },
    { bg: 'camp', text: '모닥불 옆에서 다 같이 춤을 췄어요.', objs: [O('p:fire', 0, 1.25, 2), O('f:tokki', -3, 0.5, 2, '토토', ['open', { t: 'dance', n: 3 }, { t: 'forever' }]), O('f:gom', 3, 0.5, 2, '곰곰', ['open', { t: 'dance', n: 3 }, { t: 'forever' }]), O('k:01203120', 0, -1.75, 2, '나나', ['open', { t: 'mood', v: 1 }, T('오늘 정말 즐거웠어!')])] },
  ] };
