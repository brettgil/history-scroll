"""Pre-record article and lesson-card narration with the free Kokoro voice -> app/media/<id>.m4a
usage: python3 narrate.py VOICE [ids...]"""
import json, glob, os, sys, subprocess
from kok import say
ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.exists(f'{ROOT}/../stories')   # repo layout: stories/ and media/ at the repo root
if REPO: ROOT = os.path.dirname(ROOT)
MEDIA = f'{ROOT}/media' if REPO else f'{ROOT}/app/media'
POOL = ['bm_fable', 'bm_george', 'bf_emma', 'am_michael', 'bf_isabella', 'af_heart', 'bm_daniel', 'af_bella', 'bm_lewis', 'am_puck']   # rotation (no fenrir)
voice_arg = sys.argv[1]   # a voice name, or 'rotate' for future stories
ids = sys.argv[2:] or [os.path.basename(p)[:-5] for p in sorted(glob.glob(f'{ROOT}/stories/*.json'))]
for sid in ids:
    s = json.load(open(f'{ROOT}/stories/{sid}.json'))
    if s['type'] == 'video': continue
    out = f'{MEDIA}/{sid}.m4a'
    if os.path.exists(out): continue
    if s['type'] == 'idea':
        parts = [s['idea'] + '.', *([f"From {s['book']['title']}, by {s['book']['author']}."] if s.get('book') else []), s['story'], *([f"The story. {s['anecdote']['title']}. {s['anecdote']['text']}"] if s.get('anecdote') else []), 'The lesson. ' + s['lesson'], 'Try this. ' + s['try']]
    else:
        parts = [s['title'] + '.', *s['body']] + (['The lesson. ' + s['lesson']] if s.get('lesson') else [])
    wav = f'/tmp/narr_{sid}.wav'
    import zlib
    voice = POOL[zlib.crc32(sid.encode()) % len(POOL)] if voice_arg == 'rotate' else voice_arg
    say(parts, wav, voice)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '56k', '-ac', '1', out], check=True)
    os.remove(wav); print('done', sid, flush=True)
