import sys, librosa; from faster_whisper import WhisperModel
m=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=2)
for f in sys.argv[1:]:
    for b in (1,5): print(f,b,' '.join(s.text for s in m.transcribe(librosa.load('voice/'+f+'.wav',sr=16000)[0],language='ko',beam_size=b)[0]))
