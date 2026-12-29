// 📮 특강 교안이 함께 쓰는 쪽. 퀴즈 앞: 산타 마을 우체국으로 가요. 말은 선생님이 하고, 화면은 어디를 누르는지만 보여요
const POST = new URL('./img/post.jpg', import.meta.url).href;
export const postPage = { id: 'post', html: () => `
  <section class="pg" style="align-items:center"><h2 style="font-size:60px;margin:0 0 16px">산타 마을 <b style="color:var(--coral-d)">우체국</b>으로 가요</h2>
    <img src="${POST}" alt="산타 마을 화면. 아래 노란 「우체국으로 가기」 단추에 빨간 동그라미" style="flex:1;min-height:0;max-width:100%;object-fit:contain;border-radius:24px"></section>` };
