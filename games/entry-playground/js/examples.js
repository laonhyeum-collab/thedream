// 예시 작품: 대표님이 고른 엔트리 완료 작품(samples/examples)
// - 학생 화면: 걸린 작품이 하나도 없으면 예시 작품으로 마당을 열어 보여 줘요(저장소에는 안 올라가요).
// - 선생님 화면: 「예시 작품 불러오기」로 올리기 목록에 넣고, 「모두 마당에 걸기」로 우리 반 저장소에 올려요.
const BASE = new URL('../samples/examples/', import.meta.url);

export async function exampleList(fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(new URL('examples.json', BASE));
  if (!res.ok) throw new Error('예시 작품 목록을 불러오지 못했어요');
  const list = await res.json();
  return list.map((e) => ({ id: 'ex-' + e.no, no: e.no, title: e.title, file: e.file, kind: 'file', example: true, likes: 0, today: 0 }));
}
export async function exampleBytes(file, fetchImpl = globalThis.fetch) {
  const res = await fetchImpl(new URL(encodeURIComponent(file), BASE));
  if (!res.ok) throw new Error('예시 작품 파일을 불러오지 못했어요');
  return new Uint8Array(await res.arrayBuffer());
}
