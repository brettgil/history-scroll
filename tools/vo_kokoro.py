"""Free narration for reels with Kokoro: media/<id>/vo<i>.wav per scene. Voice rotates per story (no fenrir)."""
import json, sys, os, zlib
import soundfile as sf
from kok import K
from years import fix_years
ROOT = os.path.dirname(os.path.abspath(__file__))
POOL = ['bm_fable', 'bm_george', 'bf_emma', 'am_michael', 'bf_isabella', 'af_heart', 'bm_daniel', 'af_bella', 'bm_lewis', 'am_puck']
for sid in sys.argv[1:]:
    p = f'{ROOT}/stories/{sid}.json'; s = json.load(open(p))
    voice = POOL[zlib.crc32(sid.encode()) % len(POOL)]
    lang = 'en-gb' if voice[0] == 'b' else 'en-us'
    os.makedirs(f'{ROOT}/media/{sid}', exist_ok=True)
    for i, sc in enumerate(s['scenes']):
        out = f'{ROOT}/media/{sid}/vo{i}.wav'
        if os.path.exists(out): continue
        a, sr = K.create(fix_years(sc['narration']), voice=voice, speed=1.0, lang=lang)
        sf.write(out, a, sr)
    s['_media'] = dict(s.get('_media', {}), narration=f'Kokoro-82M (free), voice {voice}')
    json.dump(s, open(p, 'w'), indent=2, ensure_ascii=False)
    print('done', sid, voice, flush=True)
