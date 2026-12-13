"""Merge Books lesson cards (stories/book-*.json) into data/stories.json.
Art: original SVG drawings rendered by tools/art/book_art.js to media/<id>.jpg (no AI, free).
Audio: free Kokoro narration, made first with `cd tools && python3 narrate.py rotate <ids>` -> media/<id>.m4a.
Run from the repo root: python3 tools/add_books.py"""
import json, glob, os, zlib
POOL = ['bm_fable', 'bm_george', 'bf_emma', 'am_michael', 'bf_isabella', 'af_heart', 'bm_daniel', 'af_bella', 'bm_lewis', 'am_puck']   # same rotation as tools/narrate.py
data = json.load(open('data/stories.json'))
keep = [s for s in data['stories'] if not s['id'].startswith('book-')]
new = []
for f in sorted(glob.glob('stories/book-*.json')):
    s = json.load(open(f)); sid = s['id']
    assert os.path.exists(f'media/{sid}.jpg'), 'missing art ' + sid
    item = {k: s[k] for k in ('id', 'type', 'category', 'title', 'hook', 'year', 'added', 'tags', 'sources', 'lesson', 'book', 'idea', 'story', 'try')}
    if s.get('anecdote'): item['anecdote'] = s['anecdote']
    b = s['book']
    item.update(image=f'media/{sid}.jpg', imageLabel='Illustration', meta={
        'Story': s['title'], 'ID': sid, 'Version': s.get('_version', 'v1 · Dec 12, 2026'), 'Type': 'Lesson card · Books',
        'Book': f"{b['title']} by {b['author']} ({s['year']}), lesson {b['n']} of {b['of']}",
        'Image style': s['style'], 'Images': 'Original illustration drawn in code (SVG), no AI',
        'Research': 'Original summary of the book\'s ideas, no copied text; checked against the sources'})
    if os.path.exists(f'media/{sid}.m4a'):
        item['audio'] = f'media/{sid}.m4a'
        item['meta']['Recorded audio'] = 'Kokoro-82M (free, open source), voice ' + POOL[zlib.crc32(sid.encode()) % len(POOL)]
    new.append(item)
data['stories'] = keep + new
json.dump(data, open('data/stories.json', 'w'), indent=1)
print(len(new), 'book cards;', len(data['stories']), 'stories total')
