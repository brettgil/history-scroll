"""Render a narrated reel from media/<id>/img*.png + vo*.wav with Ken Burns motion and timed captions.
usage: python3 render.py <story_id> [out_dir]"""
import json, sys, os, re, subprocess, wave, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 720, 1280, 30
GAP = 0.35          # silence after each scene
XF = 0.6            # crossfade seconds
FONT = '/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf'

def font(size):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([620, 78])
    return f

def wav_dur(p):
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()

def chunks(text):
    """split narration into caption chunks of ~2-5 words, breaking at punctuation"""
    words = text.split()
    out, cur = [], []
    for w in words:
        cur.append(w)
        n = len(cur)
        if (n >= 3 and re.search(r'[,.;:!?—]$', w)) or n >= 5 or (n >= 2 and len(' '.join(cur)) > 21):
            out.append(' '.join(cur)); cur = []
    if cur:
        if out and len(cur) == 1: out[-1] += ' ' + cur[0]
        else: out.append(' '.join(cur))
    return out

def caption_img(text, f):
    """RGBA caption, white with soft dark outline, wrapped to width"""
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if f.getlength(t) > W - 110 and cur: lines.append(cur); cur = w
        else: cur = t
    lines.append(cur)
    lh = int(f.size * 1.18)
    img = Image.new('RGBA', (W, lh * len(lines) + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, ln in enumerate(lines):
        x = (W - f.getlength(ln)) / 2
        d.text((x, 20 + i * lh), ln, font=f, fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0, 200))
    a = np.array(img)
    sh = cv2.GaussianBlur(a[:, :, 3], (0, 0), 6)
    return a, sh

def prep_image(p):
    im = cv2.imread(p)
    h, w = im.shape[:2]
    s = max(W / w, H / h) * 1.18      # headroom for motion
    return cv2.resize(im, (int(w * s + 1), int(h * s + 1)), interpolation=cv2.INTER_LANCZOS4)

def kb_frame(img, t, mode):
    """t in 0..1; mode alternates zoom in / out with drift"""
    h, w = img.shape[:2]
    e = t * t * (3 - 2 * t) * 0.5 + t * 0.5
    z = (1.0 + 0.10 * e) if mode % 2 == 0 else (1.10 - 0.10 * e)
    # crop window size in source pixels
    base = min(w / W, h / H)
    cw, ch = W * base / z, H * base / z
    dx = [0.5, 0.35, 0.65, 0.5][mode % 4]
    dy = [0.45, 0.5, 0.5, 0.55][mode % 4]
    cx = (w - cw) * (dx + (0.5 - dx) * e) + cw / 2
    cy = (h - ch) * (dy + (0.5 - dy) * e) + ch / 2
    sx = W / cw
    M = np.float32([[sx, 0, W / 2 - cx * sx], [0, sx, H / 2 - cy * sx]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def render(sid, outdir):
    s = json.load(open(os.path.join(ROOT, 'stories', sid + '.json')))
    md = os.path.join(ROOT, 'media', sid)
    n = len(s['scenes'])
    raw = [wav_dur(os.path.join(md, f'vo{i}.wav')) for i in range(n)]
    fac = min(1.15, max(1.0, sum(raw) / 85))      # keep reels near 60-90 s
    for i in range(n):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(md, f'vo{i}.wav'), '-af', f'atempo={fac:.3f}',
                        '-ar', '24000', '-ac', '1', os.path.join(md, f'_vo{i}.wav')], check=True)
    durs = [wav_dur(os.path.join(md, f'_vo{i}.wav')) for i in range(n)]
    # audio: concat scenes with gaps, slight lead-in
    tmp = os.path.join(md, '_audio.txt')
    with open(tmp, 'w') as f:
        for i in range(n):
            f.write(f"file 'vo{i}.wav'\n")
    sil = os.path.join(md, '_sil.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(GAP), sil], check=True)
    with open(tmp, 'w') as f:
        f.write(f"file '_sil.wav'\n")
        for i in range(n):
            f.write(f"file '_vo{i}.wav'\nfile '_sil.wav'\n")
    audio = os.path.join(md, '_narr.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp, '-c', 'copy', audio], check=True)
    # timeline
    starts, t = [], GAP
    for d in durs:
        starts.append(t); t += d + GAP
    total = t + 0.6
    # scene visual spans (cover audio + gap), crossfades centered on boundaries
    vis = [(0 if i == 0 else starts[i] - GAP / 2, (starts[i + 1] - GAP / 2) if i < n - 1 else total) for i in range(n)]
    imgs = [prep_image(os.path.join(md, f'img{i}.png')) for i in range(n)]
    # captions
    f = font(50)
    caps = []
    for i, sc in enumerate(s['scenes']):
        cs = chunks(sc['narration'])
        lens = [len(c) + 6 for c in cs]
        tot = sum(lens); c0 = starts[i]
        for c, l in zip(cs, lens):
            d = durs[i] * l / tot
            caps.append((c0, c0 + d, caption_img(c, f))); c0 += d
    # vignette + grain
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vig = 1 - 0.38 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
    vig = np.clip(vig, 0.55, 1)[:, :, None]
    vig = np.repeat((vig * 255).astype(np.uint8), 3, axis=2)
    rng = np.random.default_rng(1)
    grains = [rng.integers(-6, 7, (H, W, 1), dtype=np.int16) for _ in range(6)]
    out = os.path.join(outdir, sid + '.mp4')
    os.makedirs(outdir, exist_ok=True)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-i', audio, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p',
                          '-c:a', 'aac', '-b:a', '96k', '-ar', '44100', '-movflags', '+faststart', '-af', 'apad', '-t', f'{total:.2f}', out], stdin=subprocess.PIPE)
    nf = int(total * FPS)
    poster = None
    for fi in range(nf):
        tt = fi / FPS
        # which scenes are visible
        frame = None
        for i, (a, b) in enumerate(vis):
            if a - XF / 2 <= tt <= b + XF / 2:
                fr = kb_frame(imgs[i], min(1, max(0, (tt - a + XF / 2) / (b - a + XF))), i)
                if frame is None:
                    frame, wa = fr, 1
                else:
                    alpha = min(1, max(0, (tt - (a - XF / 2)) / XF))
                    frame = cv2.addWeighted(frame, 1 - alpha, fr, alpha, 0)
        frame = cv2.multiply(frame, vig, scale=1 / 255)
        g = grains[fi % 6]
        frame = np.clip(frame.astype(np.int16) + g, 0, 255).astype(np.uint8)
        if fi == int(1.0 * FPS):
            poster = frame.copy()
        for a, b, (rgba, sh) in caps:
            if a <= tt < b:
                ch = rgba.shape[0]
                y0 = int(H * 0.60) - ch // 2
                roi = frame[y0:y0 + ch].astype(np.float32)
                shm = (sh.astype(np.float32) / 255 * 0.55)[:, :, None]
                roi = roi * (1 - shm)
                al = rgba[:, :, 3:4].astype(np.float32) / 255
                roi = roi * (1 - al) + rgba[:, :, 2::-1].astype(np.float32) * al
                frame[y0:y0 + ch] = roi.astype(np.uint8)
                break
        p.stdin.write(frame.tobytes())
    p.stdin.close(); p.wait()
    cv2.imwrite(os.path.join(outdir, sid + '.jpg'), poster if poster is not None else frame, [cv2.IMWRITE_JPEG_QUALITY, 82])
    for x in (tmp, sil):
        os.remove(x)
    return out, total

if __name__ == '__main__':
    o, t = render(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'app', 'media'))
    print(o, round(t, 1), 's')
