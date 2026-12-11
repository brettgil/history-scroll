"""Generate images (Nano Banana) and narration (Gemini TTS) for stories. Cached: skips existing files.
usage: python3 gen_media.py [story_id ...]"""
import json, sys, os, glob, subprocess, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from gem import image, tts

ROOT = os.path.dirname(os.path.abspath(__file__))
NEG = (" Vertical 9:16 frame. Absolutely no text, letters, words, numbers, captions, signage text, logos or watermarks anywhere in the image. "
       "Faces of any people must not be recognizable close-ups of real historical individuals.")
VOICE_STYLE = ("Read aloud as an engaging short-form documentary narrator: warm and confident, "
               "at a natural conversational pace of about 160 words per minute, with only brief pauses:")

def retry(fn, *a, **k):
    for i in range(4):
        try:
            return fn(*a, **k)
        except Exception as e:
            print("  retry", i, str(e)[:200], flush=True)
            time.sleep(5 * (i + 1))
    raise RuntimeError("failed after retries")

def jobs_for(s):
    d = os.path.join(ROOT, "media", s["id"])
    os.makedirs(d, exist_ok=True)
    jobs = []
    shots = s["scenes"] if s["type"] == "video" else s["gallery"] if s["type"] == "text" else [{"image": s["image"]}]
    for i, sc in enumerate(shots):
        out = os.path.join(d, f"img{i}.png")
        if not os.path.exists(out):
            prompt = f"{s['style']}. {sc['image']}.{NEG}"
            jobs.append(("img", prompt, out))
        if s["type"] == "video":
            a = os.path.join(d, f"vo{i}.wav")
            if not os.path.exists(a):
                jobs.append(("tts", sc["narration"], a))
    return jobs

def run(job):
    kind, payload, out = job
    if kind == "img":
        retry(image, payload, out)
    else:
        retry(tts, payload, out, voice="Charon", style="", model=os.environ.get("TTS_MODEL", "gemini-2.5-flash-preview-tts"))
    print("  done", os.path.relpath(out, ROOT), flush=True)

if __name__ == "__main__":
    ids = sys.argv[1:] or [os.path.basename(p)[:-5] for p in sorted(glob.glob(os.path.join(ROOT, "stories", "*.json")))]
    jobs = []
    for i in ids:
        jobs += jobs_for(json.load(open(os.path.join(ROOT, "stories", i + ".json"))))
    print(len(jobs), "jobs", flush=True)
    imgs = [j for j in jobs if j[0] == "img"]; auds = [j for j in jobs if j[0] == "tts"]
    import threading
    def tts_worker():
        for j in auds:
            t0 = time.time(); run(j); time.sleep(max(0, 6.5 - (time.time() - t0)))   # 10 requests/min limit
    th = threading.Thread(target=tts_worker); th.start()
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(run, imgs))
    th.join()
