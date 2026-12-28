import sys,subprocess,numpy as np
load=lambda f: np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'out/{f}.mp4','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
from faster_whisper import WhisperModel
m=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=2)
for f in sys.argv[1:]: print(f,'|',' / '.join(f'{s.start:.1f} {s.text.strip()}' for s in m.transcribe(load(f),language='ko',beam_size=2)[0]))
