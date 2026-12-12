"""Merge Books lesson cards (stories/book-*.json) into data/stories.json.
Art: original SVG drawings rendered by tools/art/book_art.js to media/<id>.jpg (no AI, free).
Run from the repo root: python3 tools/add_books.py"""
import json, glob, os
data = json.load(open('data/stories.json'))
keep = [s for s in data['stories'] if not s['id'].startswith('book-')]
new = []
for f in sorted(glob.glob('stories/book-*.json')):
    s = json.load(open(f)); sid = s['id']
    assert os.path.exists(f'media/{sid}.jpg'), 'missing art ' + sid
    item = {k: s[k] for k in ('id', 'type', 'category', 'title', 'hook', 'year', 'added', 'tags', 'sources', 'lesson', 'book', 'idea', 'story', 'try')}
    b = s['book']
    item.update(image=f'media/{sid}.jpg', imageLabel='Illustration', meta={
        'Story': s['title'], 'ID': sid, 'Version': s.get('_version', 'v1 · Dec 12, 2026'), 'Type': 'Lesson card · Books',
        'Book': f"{b['title']} by {b['author']} ({s['year']}), lesson {b['n']} of {b['of']}",
        'Image style': s['style'], 'Images': 'Original illustration drawn in code (SVG), no AI',
        'Research': 'Original summary of the book\'s ideas, no copied text; checked against the sources'})
    new.append(item)
data['stories'] = keep + new
json.dump(data, open('data/stories.json', 'w'), indent=1)
print(len(new), 'book cards;', len(data['stories']), 'stories total')
