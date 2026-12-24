"""홍보 영상 목소리 본보기 만들기 (Qwen3-TTS VoiceDesign, Apache-2.0). 모두 새로 만든 AI 목소리이고 실제 사람이 아니에요.
쓰는 법: python voices.py 폴더"""
import sys, os, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
V = {
 'hype': ('밝고 통통 튀는 20대 후반 여성. 빠르고 리듬감 있게, 웃음기를 머금고 말하는 유튜브 쇼츠 내레이션. 발음이 또렷하다.', '잠깐만요, 이거 진짜 끝까지 보셔야 돼요! 지금부터 딱 십 초만 집중해 볼게요. 준비되셨죠? 시작합니다!'),
 'caster': ('흥분한 30대 남성 스포츠 캐스터. 크고 힘차고 빠르게, 긴박감 있게 중계한다.', '자, 출발했습니다! 선두가 치고 나갑니다! 아, 그런데 뒤에서 따라붙어요! 이게 웬일입니까, 순위가 뒤집힙니다!'),
 'teller': ('따뜻하고 다정한 30대 여성 동화 구연가. 천천히, 감정을 담아 부드럽게 속삭이듯 이야기를 들려준다.', '옛날 옛날, 아주 작은 마을에 별을 좋아하는 아이가 살았어요. 아이는 밤마다 창문을 열고, 조용히 하늘을 바라보았답니다.'),
 'docu': ('차분하고 낮은 40대 남성 다큐멘터리 내레이터. 담백하고 진지하게, 여유 있는 속도로 말한다.', '오전 여덟 시 사십 분. 교실의 하루가 시작됩니다. 아무도 몰랐던 조용한 변화가, 바로 이곳에서 일어나고 있습니다.'),
 'news': ('또렷하고 신뢰감 있는 30대 여성 뉴스 앵커. 단정하고 빠른 뉴스 톤으로 정확하게 말한다.', '속보입니다. 오늘 오후, 한 초등학교 교실에서 놀라운 일이 벌어졌습니다. 자세한 소식을 전해 드리겠습니다.'),
 'quiz': ('장난기 많은 30대 남성 퀴즈 쇼 진행자. 능청스럽고 자신감 넘치며, 중요한 말 앞에서 살짝 뜸을 들인다.', '자, 문제 나갑니다. 과연, 맞힐 수 있을까요? 제한 시간은 단 오 초. 정답은, 바로 이겁니다!'),
}
out = sys.argv[1]; torch.set_num_threads(4); m = None
for k, (how, text) in V.items():
    f = f'{out}/{k}.wav'
    if os.path.exists(f): continue
    m = m or Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.bfloat16)
    torch.manual_seed(3); w, sr = m.generate_voice_design(text=text, instruct=how, language='Korean', max_new_tokens=int(len(text) * 4) + 40)
    sf.write(f, w[0], sr); open(f'{out}/{k}.txt', 'w').write(text); print(k, len(w[0]) / sr, flush=True)
