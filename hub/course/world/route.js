// ⛵ 세계여행 30주 뱃길(확정한 순서). 배가 떠날 때 「다음 나라」를 여기서 찾아요.
//   flag: 간단한 국기 그림(SVG). 없으면 이름만 보여요 — 나라 테마 파일(hub/world/themes/)을 만들면 거기 국기를 써요.
const S = (body) => `<svg viewBox="0 0 60 40">${body}</svg>`;
const V3 = (a, b, c) => S(`<rect width="20" height="40" fill="${a}"/><rect x="20" width="20" height="40" fill="${b}"/><rect x="40" width="20" height="40" fill="${c}"/>`);
const H3 = (a, b, c) => S(`<rect width="60" height="14" fill="${a}"/><rect y="13" width="60" height="14" fill="${b}"/><rect y="26" width="60" height="14" fill="${c}"/>`);

export const ROUTE = [
  { week: 1, id: 'korea', name: '한국' },
  { week: 2, id: 'japan', name: '일본', flag: S('<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>') },
  { week: 3, id: 'china', name: '중국' },
  { week: 4, id: 'vietnam', name: '베트남', flag: S('<rect width="60" height="40" fill="#DA251D"/><path d="M30 9l3.1 9.5h10l-8.1 5.9 3.1 9.5-8.1-5.9-8.1 5.9 3.1-9.5-8.1-5.9h10z" fill="#FF0"/>') },
  { week: 5, id: 'thailand', name: '태국' },
  { week: 6, id: 'singapore', name: '싱가포르' },
  { week: 7, id: 'indonesia', name: '인도네시아', flag: S('<rect width="60" height="20" fill="#CE1126"/><rect y="20" width="60" height="20" fill="#fff"/>') },
  { week: 8, id: 'australia', name: '호주' },
  { week: 9, id: 'newzealand', name: '뉴질랜드' },
  { week: 10, id: 'chile', name: '칠레' },
  { week: 11, id: 'peru', name: '페루', flag: V3('#D91023', '#fff', '#D91023') },
  { week: 12, id: 'brazil', name: '브라질' },
  { week: 13, id: 'mexico', name: '멕시코' },
  { week: 14, id: 'usa', name: '미국' },
  { week: 15, id: 'canada', name: '캐나다' },
  { week: 16, id: 'uk', name: '영국' },
  { week: 17, id: 'norway', name: '노르웨이' },
  { week: 18, id: 'netherlands', name: '네덜란드', flag: H3('#AE1C28', '#fff', '#21468B') },
  { week: 19, id: 'germany', name: '독일', flag: H3('#000', '#DD0000', '#FFCE00') },
  { week: 20, id: 'france', name: '프랑스', flag: V3('#0055A4', '#fff', '#EF4135') },
  { week: 21, id: 'spain', name: '스페인' },
  { week: 22, id: 'morocco', name: '모로코' },
  { week: 23, id: 'italy', name: '이탈리아', flag: V3('#009246', '#fff', '#CE2B37') },
  { week: 24, id: 'greece', name: '그리스' },
  { week: 25, id: 'turkiye', name: '튀르키예' },
  { week: 26, id: 'egypt', name: '이집트' },
  { week: 27, id: 'kenya', name: '케냐' },
  { week: 28, id: 'southafrica', name: '남아프리카공화국' },
  { week: 29, id: 'india', name: '인도' },
  { week: 30, id: 'korea', name: '한국', home: true },   // 한국 도착: 1년 여권 완성
];
// 이번 주 다음 나라(30주 다음은 없어요)
export const nextStop = (week) => ROUTE.find((r) => r.week === (week || 1) + 1) || null;
