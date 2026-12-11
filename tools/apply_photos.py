"""Merge photos/<id>.json into stories/<id>.json gallery entries."""
import json, glob, os
ROOT = os.path.dirname(os.path.abspath(__file__))
for p in sorted(glob.glob(f'{ROOT}/photos/*.json')):
    sid = os.path.basename(p)[:-5]; picks = json.load(open(p))
    sp = f'{ROOT}/stories/{sid}.json'; s = json.load(open(sp))
    for k in picks:
        g = s['gallery'][k['gallery_index']]
        g.update({'photo': k['file'], 'caption': k['caption'], 'credit': k['credit'],
                  'license': k.get('license', ''), 'author': k.get('author', '')})
    json.dump(s, open(sp, 'w'), indent=2, ensure_ascii=False)
    print(sid, len(picks))
