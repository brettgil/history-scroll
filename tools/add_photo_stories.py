"""Merge real-photo stories (no AI images) into data/stories.json.
A story qualifies when its pictures carry "photo" paths + "credit" (see tools/PHOTOS.md):
  text  -> gallery[i].photo        -> media/<id>-<i>.jpg (with credit tag)
  idea  -> photo + imageCredit     -> media/<id>.jpg
  video -> scenes[i].photo/credit  -> reel already rendered to media/<id>.mp4/.jpg (tools/render.py); credits listed in the info sheet
Audio: Kokoro (tools/narrate.py rotate <ids>; reels via vo_kokoro.py). Run from the repo root:
  python3 tools/add_photo_stories.py <ids...>"""
import json, os, sys, zlib
from PIL import Image
POOL = ['bm_fable', 'bm_george', 'bf_emma', 'am_michael', 'bf_isabella', 'af_heart', 'bm_daniel', 'af_bella', 'bm_lewis', 'am_puck']
KINDS = {'video': 'Narrated reel', 'text': 'Article + gallery', 'idea': 'Lesson card'}

def save(src, dst, width=900):
    im = Image.open(src).convert('RGB')
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dst, quality=82)

data = json.load(open('data/stories.json'))
ids = sys.argv[1:]
data['stories'] = [s for s in data['stories'] if s['id'] not in ids]
for sid in ids:
    s = json.load(open(f'stories/{sid}.json'))
    item = {k: s[k] for k in ('id', 'type', 'category', 'title', 'hook', 'year', 'added', 'tags', 'sources', 'lesson')}
    pics = s['scenes'] if s['type'] == 'video' else s['gallery'] if s['type'] == 'text' else [dict(s, credit=s['imageCredit'])]
    voice = POOL[zlib.crc32(sid.encode()) % len(POOL)]
    item['meta'] = {'Story': s['title'], 'ID': sid, 'Version': s.get('_version', 'v1 · Dec 13, 2026'),
                    'Type': f"{KINDS[s['type']]} · {s['category']}", 'Image style': s.get('style', ''),
                    'Images': f"{len(pics)} real photo{'s' if len(pics) > 1 else ''} / archival images (credited), no AI",
                    'Photo sources': '; '.join(f"{p['credit']['label']} ({p['credit']['url']})" for p in pics),
                    'Research': 'Written by Claude research agents; independently fact-checked'}
    if s['type'] == 'video':
        assert os.path.exists(f'media/{sid}.mp4'), 'render the reel first: ' + sid
        item['video'] = {'src': f'media/{sid}.mp4', 'poster': f'media/{sid}.jpg'}
        item['paragraphs'] = [sc['narration'] for sc in s['scenes']]
        item['transcript'] = ' '.join(item['paragraphs'])
        item['photoCredits'] = [{'caption': sc['caption'], **sc['credit'], 'author': sc.get('author', '')} for sc in s['scenes']]
        item['meta']['Narration'] = s.get('_media', {}).get('narration', f'Kokoro-82M (free), voice {voice}')
        item['meta']['Video'] = 'Ken Burns pan/zoom over real photos, Roboto captions, 720×1280'
    elif s['type'] == 'idea':
        save(s['photo'], f'media/{sid}.jpg')
        item.update(image=f'media/{sid}.jpg', imageCredit=s['imageCredit'], idea=s['idea'], story=s['story'], **{'try': s['try']})
    else:
        gal = []
        for i, g in enumerate(s['gallery']):
            save(g['photo'], f'media/{sid}-{i}.jpg')
            gal.append({'src': f'media/{sid}-{i}.jpg', 'caption': g['caption'], 'credit': g['credit']})
        item.update(gallery=gal, body=s['body'], minutes=max(1, round(sum(len(p.split()) for p in s['body']) / 220)))
    if s['type'] != 'video':
        assert os.path.exists(f'media/{sid}.m4a'), 'narrate first: ' + sid
        item['audio'] = f'media/{sid}.m4a'
        item['meta']['Recorded audio'] = f'Kokoro-82M (free, open source), voice {voice}'
    data['stories'].append(item)
json.dump(data, open('data/stories.json', 'w'), indent=1)
print(len(ids), 'photo stories merged;', len(data['stories']), 'stories total')
