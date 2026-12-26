// 🍡 말랑 떡 친구들 — 모든 앱이 같이 쓰는 입체 캐릭터 18마리 (12띠 + 친구 6)
// 쓰는 법
//   import { FRIENDS, friendSvg, randomFriend } from '/thedream/friends/friends.js';   (상대 경로도 돼요)
//   el.innerHTML = friendSvg(randomFriend(), { mood: 'cheer', size: 140 });
//   또는 HTML에 <script type="module" src="../../friends/friends.js"></script> 를 넣고
//        <ttok-friend size="120" mood="smile"></ttok-friend>   ← 열 때마다 무작위 친구
//        <ttok-friend who="yong"></ttok-friend>                  ← 정해진 친구
// 표정 mood: smile · open · cheer · wow · cry
// 한 앱 안에서는 같은 친구가 나오게: randomFriend('앱이름') — 페이지를 새로 열면 다시 뽑아요
// 디자인 규칙: 테두리 없는 말랑한 입체, 떡 모양 몸, 파랑·보라 없음. 실제 캐릭터를 따라 그리지 않은 우리 친구예요.
// 그림: img/<친구>-<표정>.webp — blender/build_friends.py 로 빚어서 뽑아요 (모양이나 색을 바꾸려면 거기를 고쳐요)
const IMG = new URL('./img/', import.meta.url).href;

export const FRIENDS = [
  { id: 'jwi', name: '찍찍', animal: '쥐' },
  { id: 'so', name: '음메', animal: '소' },
  { id: 'horang', name: '어흥', animal: '호랑이' },
  { id: 'tokki', name: '토토', animal: '토끼' },
  { id: 'yong', name: '용용', animal: '용' },
  { id: 'baem', name: '스르', animal: '뱀' },
  { id: 'mal', name: '히힝', animal: '말' },
  { id: 'yang', name: '몽실', animal: '양' },
  { id: 'wonsung', name: '우끼', animal: '원숭이' },
  { id: 'dak', name: '꼬꼬', animal: '닭' },
  { id: 'gae', name: '보리', animal: '강아지' },
  { id: 'dwaeji', name: '꿀꿀', animal: '돼지' },
  { id: 'goyang', name: '나비', animal: '고양이' },
  { id: 'girin', name: '키키', animal: '기린' },
  { id: 'peng', name: '펭펭', animal: '펭귄' },
  { id: 'gom', name: '곰곰', animal: '곰' },
  { id: 'daram', name: '토리', animal: '다람쥐' },
  { id: 'byeong', name: '삐약', animal: '병아리' },
];
export const ZODIAC = FRIENDS.slice(0, 12).map((f) => f.id);
export const MOODS = ['smile', 'open', 'cheer', 'wow', 'cry'];
export function friendById(id) { return FRIENDS.find((f) => f.id === id) || null; }
const picked = {};
// 무작위 친구: key 를 주면 같은 페이지 안에서는 같은 친구
export function randomFriend(key = '', rnd = Math.random) {
  if (key && picked[key]) return picked[key];
  const f = FRIENDS[Math.min(FRIENDS.length - 1, Math.floor(rnd() * FRIENDS.length))];
  if (key) picked[key] = f;
  return f;
}
// 친구 그림 (viewBox 140×140, 크기를 바꿔도 선명해요)
export function friendSvg(f, { mood = 'smile', size = 140, label = true } = {}) {
  if (typeof f === 'string') f = friendById(f);
  if (!f) return '';
  if (!MOODS.includes(mood)) mood = 'smile';
  const t = label ? `<title>${f.name} (${f.animal})</title>` : '';
  return `<svg viewBox="0 0 140 140" width="${size}" height="${size}" role="img" aria-label="${f.name}">${t}<image href="${IMG}${f.id}-${mood}.webp" width="140" height="140"/></svg>`;
}
// <ttok-friend> 꼬리표: who(없으면 무작위) · mood · size · key(같은 key는 같은 친구)
if (typeof customElements !== 'undefined' && !customElements.get('ttok-friend')) {
  customElements.define('ttok-friend', class extends HTMLElement {
    static get observedAttributes() { return ['mood', 'who']; }
    connectedCallback() { this.paint(); }
    attributeChangedCallback() { if (this.isConnected) this.paint(); }
    get friend() { return this._f; }
    paint() {
      const who = this.getAttribute('who');
      this._f = (who && friendById(who)) || this._f || randomFriend(this.getAttribute('key') || '');
      this.style.display = this.style.display || 'inline-block';
      this.innerHTML = friendSvg(this._f, { mood: this.getAttribute('mood') || 'smile', size: +this.getAttribute('size') || 120 });
    }
  });
}
