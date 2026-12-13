"""Assemble app/data/stories.json and gallery images from stories/*.json + media/."""
import json, glob, os, cv2
ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(ROOT, 'app')
ROUND1 = set("""chicago-great-fire chicago-raising-streets chicago-river-reversal chicago-white-city space-apollo-13
space-hubble-mirror space-gagarin space-voyager-record lego-origins lego-sea-spill lego-comeback history-rosetta-stone
history-endurance history-molasses-flood history-pompeii history-christmas-truce history-panama-canal history-code-talkers
recent-artemis-2 recent-notre-dame""".split())
FABLE = set(json.load(open(os.path.join(ROOT, 'fable_ids.json')))) if os.path.exists(os.path.join(ROOT, 'fable_ids.json')) else set()
TTS25 = {'space-apollo-13', 'space-hubble-mirror', 'space-gagarin', 'lego-sea-spill'}
KINDS = {'video': 'Narrated reel', 'text': 'Article + gallery', 'idea': 'Lesson card'}
import zlib
POOL = ['bm_fable', 'bm_george', 'bf_emma', 'am_michael', 'bf_isabella', 'af_heart', 'bm_daniel', 'af_bella', 'bm_lewis', 'am_puck']
def meta_for(s):
    sid = s['id']; r1 = sid in ROUND1
    m = {'Story': s['title'], 'ID': sid,
         'Version': s.get('_version') or ('v1 · Dec 10, 2026' if r1 else 'v2 · Dec 11, 2026'),
         'Type': f"{KINDS[s['type']]} · {s['category']}",
         'Image style': s.get('style', ''),
         'Images': f"Nano Banana 2 (gemini-3.1-flash-image), " + (
             f"{len(s['scenes'])} AI stills" if s['type'] == 'video' else f"{len(s['gallery'])} AI images" if s['type'] == 'text' else '1 AI image')}
    nreal = sum(1 for g in s.get('gallery', []) if g.get('photo'))
    if nreal:
        m['Images'] += f"; {nreal} replaced with real photos (credited)"
        m['Photo sources'] = '; '.join(f"{g['credit']['label']} ({g['credit']['url']})" for g in s['gallery'] if g.get('photo'))
    if s.get('_media', {}).get('images'):
        m['Images'] = m['Images'].replace('Nano Banana 2 (gemini-3.1-flash-image)', s['_media']['images'])
    if s['type'] == 'video' and s.get('_media', {}).get('narration'):
        m['Narration'] = s['_media']['narration']
        m['Video'] = 'Ken Burns pan/zoom, film grain, Roboto Condensed captions, 720×1280'
    elif s['type'] == 'video':
        m['Narration'] = 'Gemini TTS, voice Charon (' + ('gemini-3.8-flash-tts' if r1 and sid not in TTS25 else 'gemini-2.5-flash-preview-tts') + ')'
        m['Video'] = 'Ken Burns pan/zoom, film grain, Roboto Condensed captions, 720×1280'
    else:
        if os.path.exists(os.path.join(APP, 'media', sid + '.m4a')):
            m['Recorded audio'] = 'Kokoro-82M (free, open source), voice ' + ('bm_fable' if sid in FABLE else POOL[zlib.crc32(sid.encode()) % len(POOL)])
    m['Research'] = 'Written by Claude research agents; independently fact-checked'
    return m
out = []
for f in sorted(glob.glob(os.path.join(ROOT, 'stories', '*.json'))):
    s = json.load(open(f)); sid = s['id']
    item = {k: s[k] for k in ('id', 'type', 'category', 'title', 'hook', 'year', 'tags', 'sources')}
    item['added'] = s.get('added') or __import__('datetime').date.today().isoformat()   # YYYY-MM-DD; drives the New badge and Duet's report
    if s.get('lesson'): item['lesson'] = s['lesson']
    item['meta'] = meta_for(s)
    if os.path.exists(os.path.join(APP, 'media', sid + '.m4a')): item['audio'] = f'media/{sid}.m4a'
    if s['type'] == 'video':
        mp4 = os.path.join(APP, 'media', sid + '.mp4')
        if not os.path.exists(mp4): print('missing video', sid); continue
        item['video'] = {'src': f'media/{sid}.mp4', 'poster': f'media/{sid}.jpg'}
        item['paragraphs'] = [sc['narration'] for sc in s['scenes']]
        item['transcript'] = ' '.join(item['paragraphs'])
    elif s['type'] == 'idea' and s.get('book'):   # Books: original SVG art already in media/ (tools/art/book_art.js); see tools/add_books.py
        item.update({'image': f'media/{sid}.jpg', 'imageLabel': 'Illustration', 'book': s['book'], **({'anecdote': s['anecdote']} if s.get('anecdote') else {}), 'idea': s['idea'], 'story': s['story'], 'try': s['try']})
    elif s['type'] == 'idea':
        src = os.path.join(ROOT, 'media', sid, 'img0.png')
        if not os.path.exists(src): print('missing image', sid); continue
        dst = f'media/{sid}.jpg'
        im = cv2.imread(src); h, w = im.shape[:2]
        if w > 900: im = cv2.resize(im, (900, int(h * 900 / w)), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(APP, dst), im, [cv2.IMWRITE_JPEG_QUALITY, 80])
        item.update({'image': dst, 'idea': s['idea'], 'story': s['story'], 'try': s['try']})
    else:
        gal = []
        for i, g in enumerate(s['gallery']):
            src = g.get('photo') or os.path.join(ROOT, 'media', sid, f'img{i}.png')
            if not os.path.exists(src): continue
            dst = f'media/{sid}-{i}.jpg'
            im = cv2.imread(src); h, w = im.shape[:2]
            if w > 900: im = cv2.resize(im, (900, int(h * 900 / w)), interpolation=cv2.INTER_AREA)
            cv2.imwrite(os.path.join(APP, dst), im, [cv2.IMWRITE_JPEG_QUALITY, 80])
            gal.append({'src': dst, 'caption': g['caption'], **({'credit': g['credit']} if g.get('credit') else {})})
        if not gal: print('missing images', sid); continue
        item['gallery'] = gal
        item['body'] = s['body']
        item['minutes'] = max(1, round(sum(len(p.split()) for p in s['body']) / 220))
    out.append(item)
os.makedirs(os.path.join(APP, 'data'), exist_ok=True)
json.dump({'stories': out}, open(os.path.join(APP, 'data', 'stories.json'), 'w'), indent=1)
print(len(out), 'stories')
