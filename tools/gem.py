import json,sys,base64,urllib.request,os
KEY=os.environ['GEMINI_API_KEY']  # never commit keys
def call(model,body):
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        data=json.dumps(body).encode(),headers={"x-goog-api-key":KEY,"Content-Type":"application/json"})
    try:
        return json.load(urllib.request.urlopen(req,timeout=180))
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode()[:800])
def image(prompt,out,model="gemini-3.1-flash-image",aspect="9:16"):
    r=call(model,{"contents":[{"parts":[{"text":prompt}]}],
        "generationConfig":{"responseModalities":["IMAGE"],"imageConfig":{"aspectRatio":aspect}}})
    for p in r["candidates"][0]["content"]["parts"]:
        if "inlineData" in p:
            open(out,"wb").write(base64.b64decode(p["inlineData"]["data"])); return r.get("usageMetadata")
    raise RuntimeError("no image: "+json.dumps(r)[:500])
def tts(text,out,voice="Charon",model="gemini-3.8-flash-tts",style=""):
    r=call(model,{"contents":[{"parts":[{"text":(style+"\n\n" if style else "")+text}]}],
        "generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}})
    p=r["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw=base64.b64decode(p["data"])
    if raw[:4]==b"RIFF":            # some models return a full WAV: keep only the PCM data chunk
        i=raw.find(b"data"); n=int.from_bytes(raw[i+4:i+8],"little"); raw=raw[i+8:i+8+n]
    open(out+".pcm","wb").write(raw)
    os.system(f"ffmpeg -v error -y -f s16le -ar 24000 -ac 1 -i {out}.pcm {out} && rm {out}.pcm")
    return p.get("mimeType")
if __name__=="__main__":
    print(image("Cinematic photoreal 1860s Chicago muddy street at dusk, gas lamp, wooden storefronts, sepia film grain, vertical composition, no text","t.png"))
    print(tts("In 1860, six hundred men turned six thousand jackscrews, and an entire row of Chicago shops rose into the air.","t.wav",style="Read like a calm, warm documentary narrator:"))
