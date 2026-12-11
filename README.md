# Trueline

A personal "learn instead of doomscroll" feed: true stories from history, space, Chicago and LEGO,
as narrated reels and illustrated articles. Installable web app (Add to Home Screen on iPhone/Android).

- `index.html`, `app.js`, `style.css` — the app (no build step)
- `data/stories.json`, `media/` — content
- `stories/` — source scripts with sources and claims; `stories/factcheck/` — independent fact-check notes
- `tools/` — generation pipeline (Gemini images + TTS, ffmpeg/OpenCV renderer). Set `GEMINI_API_KEY`.

All pictures are AI illustrations and are labeled as such; facts are sourced and were checked separately.
