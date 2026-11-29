"""보리·단비·하루 목소리 (MeloTTS 한국어 + ffmpeg). 기준: 대표님이 고른 목소리 A(밝고 높은 톤) = 빠르기 1.05, 높이 x1.18."""
import os, subprocess, sys, ssl
from melo.api import TTS
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
LINES = {
    "bori":  "안녕! 나는 보리야. 블록 상자만 있으면 뭐든 만들 수 있어. 오늘은 무엇을 쌓아 볼까?",
    "danbi": "안녕, 나는 단비! 궁금한 건 못 참아. 이건 왜 그럴까? 돋보기로 같이 찾아보자!",
    "haru":  "안녕, 나는 하루야. 차근차근 적어 보면 답이 보여. 하나씩 순서대로 해 볼까?",
}
# 목소리 A를 기본으로, 세 아이가 구분되게 높이·빠르기만 조금씩 달리해요.
STYLE = {"bori": (1.05, 1.18), "danbi": (1.10, 1.24), "haru": (1.00, 1.12)}
model = TTS(language="KR", device="cpu"); sid = model.hps.data.spk2id["KR"]; sr = model.hps.data.sampling_rate
for who, text in LINES.items():
    speed, pitch = STYLE[who]; raw = f"{OUT}/{who}.raw.wav"
    model.tts_to_file(text, sid, raw, speed=speed, quiet=True)
    af = f"asetrate={int(sr*pitch)},aresample={sr},atempo={1/pitch:.4f},loudnorm=I=-16:TP=-1.5"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",raw,"-af",af,"-b:a","160k",f"{OUT}/{who}.mp3"], check=True)
    os.remove(raw); print("ok", who)
