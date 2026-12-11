"""Assemble app/data/stories.json and gallery images from stories/*.json + media/."""
import json, glob, os, cv2
ROOT = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(ROOT, 'app')
out = []
for f in sorted(glob.glob(os.path.join(ROOT, 'stories', '*.json'))):
    s = json.load(open(f)); sid = s['id']
    item = {k: s[k] for k in ('id', 'type', 'category', 'title', 'hook', 'year', 'tags', 'sources')}
    if s.get('lesson'): item['lesson'] = s['lesson']
    if s['type'] == 'video':
        mp4 = os.path.join(APP, 'media', sid + '.mp4')
        if not os.path.exists(mp4): print('missing video', sid); continue
        item['video'] = {'src': f'media/{sid}.mp4', 'poster': f'media/{sid}.jpg'}
        item['paragraphs'] = [sc['narration'] for sc in s['scenes']]
        item['transcript'] = ' '.join(item['paragraphs'])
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
            src = os.path.join(ROOT, 'media', sid, f'img{i}.png')
            if not os.path.exists(src): continue
            dst = f'media/{sid}-{i}.jpg'
            im = cv2.imread(src); h, w = im.shape[:2]
            if w > 900: im = cv2.resize(im, (900, int(h * 900 / w)), interpolation=cv2.INTER_AREA)
            cv2.imwrite(os.path.join(APP, dst), im, [cv2.IMWRITE_JPEG_QUALITY, 80])
            gal.append({'src': dst, 'caption': g['caption']})
        if not gal: print('missing images', sid); continue
        item['gallery'] = gal
        item['body'] = s['body']
        item['minutes'] = max(1, round(sum(len(p.split()) for p in s['body']) / 220))
    out.append(item)
os.makedirs(os.path.join(APP, 'data'), exist_ok=True)
json.dump({'stories': out}, open(os.path.join(APP, 'data', 'stories.json'), 'w'), indent=1)
print(len(out), 'stories')
