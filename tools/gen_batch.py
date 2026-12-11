"""Generate story images with the Gemini Batch API (half price). usage: python3 gen_batch.py MODEL id [id...]"""
import json, sys, os, time, base64, urllib.request
ROOT = os.path.dirname(os.path.abspath(__file__))
KEY = open(f'{ROOT}/.key').read().strip()
API = 'https://generativelanguage.googleapis.com/v1beta'
NEG = (" Vertical 9:16 frame. Absolutely no text, letters, words, numbers, captions, signage text, logos, brand marks or watermarks anywhere in the image. "
       "Faces of any people must not be recognizable close-ups of real historical individuals.")
def req(method, url, body=None):
    r = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, method=method,
                               headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:1500])
def find(o, key):
    if isinstance(o, dict):
        if key in o: return o[key]
        for v in o.values():
            r = find(v, key)
            if r is not None: return r
    if isinstance(o, list):
        for v in o:
            r = find(v, key)
            if r is not None: return r
    return None
model, ids = sys.argv[1], sys.argv[2:]
jobs = []
for sid in ids:
    s = json.load(open(f'{ROOT}/stories/{sid}.json'))
    shots = s['scenes'] if s['type'] == 'video' else s['gallery'] if s['type'] == 'text' else [{'image': s['image']}]
    os.makedirs(f'{ROOT}/media/{sid}', exist_ok=True)
    for i, sc in enumerate(shots):
        out = f'{ROOT}/media/{sid}/img{i}.png'
        if not os.path.exists(out): jobs.append((f'{sid}|{i}', f"{s['style']}. {sc['image']}.{NEG}", out))
    s['_media'] = dict(s.get('_media', {}), images=f'{model} (batch)')
    json.dump(s, open(f'{ROOT}/stories/{sid}.json', 'w'), indent=2, ensure_ascii=False)
print(len(jobs), 'images', flush=True)
outs = {k: o for k, _, o in jobs}
import pathlib
PEND = pathlib.Path(f'{ROOT}/batches_pending.json')
batches = json.loads(PEND.read_text()) if PEND.exists() else []
for c in (range(0, len(jobs), 20) if not batches else []):
    chunk = jobs[c:c + 20]
    body = {'batch': {'display_name': f'trueline-{int(time.time())}-{c}', 'input_config': {'requests': {'requests': [
        {'request': {'contents': [{'parts': [{'text': p}]}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '9:16'}}},
         'metadata': {'key': k}} for k, p, _ in chunk]}}}}
    r = req('POST', f'{API}/models/{model}:batchGenerateContent', body)
    batches.append(r['name']); print('submitted', r['name'], len(chunk), flush=True)
    PEND.write_text(json.dumps(batches))
pending = set(batches)
while pending:
    time.sleep(30)
    for b in list(pending):
        r = req('GET', f'{API}/{b}')
        state = find(r, 'state')
        if r.get('done') or state in ('BATCH_STATE_SUCCEEDED', 'BATCH_STATE_FAILED', 'BATCH_STATE_CANCELLED', 'BATCH_STATE_EXPIRED'):
            pending.discard(b)
            items = find(r, 'inlinedResponses')
            if isinstance(items, dict): items = items.get('inlinedResponses', [])
            ok = 0
            for it in items or []:
                key = (it.get('metadata') or {}).get('key')
                parts = find(it.get('response', {}), 'parts') or []
                for p in parts:
                    if 'inlineData' in p and key in outs:
                        open(outs[key], 'wb').write(base64.b64decode(p['inlineData']['data'])); ok += 1; break
            print(b, state, 'saved', ok, flush=True)
        else:
            print(b, state, flush=True)
PEND.unlink(missing_ok=True)
missing = [k for k, o in outs.items() if not os.path.exists(o)]
print('missing', missing)
