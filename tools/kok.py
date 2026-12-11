import sys, time, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
from years import fix_years
K = Kokoro('/home/claude/kokoro/kokoro-v1.0.onnx', '/home/claude/kokoro/voices-v1.0.bin')
def say(parts, out, voice='bm_george', speed=1.0):
    chunks = []
    for t in parts:
        a, sr = K.create(fix_years(t), voice=voice, speed=speed, lang='en-gb')
        chunks += [a, np.zeros(int(sr * 0.45), dtype=a.dtype)]
    sf.write(out, np.concatenate(chunks), sr)
    return sr
if __name__ == '__main__':
    t = "On July 14, 1863, days after the Union victory at Gettysburg, Abraham Lincoln drafted a sharp letter to General George Meade. Then he set it aside, marking the envelope: never sent, or signed."
    for v in ['bm_george', 'bm_daniel', 'bm_fable']:
        t0 = time.time(); say([t], f'/tmp/k_{v}.wav', v); print(v, round(time.time() - t0, 1), 's')
