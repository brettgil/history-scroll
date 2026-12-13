# Trueline — project brief (for new Claude chats)

**What it is:** Brett's personal "learn instead of doomscroll" app, modeled on Deepstash/Paladin. A vertical,
Reels-style feed of TRUE stories: narrated reels, articles with image galleries, and one-screen lesson cards.
Live at https://brettgil.github.io/history-scroll/ (installable web app; iPhone first, Android too).
Code + content: GitHub `brettgil/history-scroll` (public; GitHub Pages from `main`).

## Content rules
- Everything must be true and sourced. Every story is written by a research agent, then checked by a SEPARATE
  fact-check agent (cheaper Sonnet model). Spec: `tools/SPEC.md`; fact-check rules: `tools/FACTCHECK.md`;
  per-story notes in `stories/factcheck/`.
- Topics: Chicago, Space, History, Prehistoric (dinosaurs), Geography (US + world cities), LEGO (company history),
  Recent (dated), Lessons (micro-learning), Marketing, Books, Inventions, Medicine, Oceans, Animals. No pop culture.
- US date style ("January 12, 1961"). Every story has a "lesson" takeaway.
- AI images are labeled "AI illustration"; real photos (NASA, Library of Congress, Wikimedia PD/CC BY/CC BY-SA only)
  get a clickable source tag with author + license (`tools/PHOTOS.md`). No photos of identifiable public figures,
  no logos/brand marks in images.

## Pipeline (in a cloud workspace)
- NEW STORIES (Brett 2026-12-13): real, freely licensed images only (no paid AI images); batches of ~15 cards, Sonnet agents.
  Brief: `tools/BATCH_BRIEF.md`, check: `tools/FACTCHECK_PHOTOS.md`, merge: `tools/add_photo_stories.py`; books: `tools/add_books.py`.
- Images: Gemini API. Use the cheapest current model — **Nano Banana 2.1 via the Batch API** (`tools/gen_batch.py`),
  ~5–7 images per reel. Always check current prices before generating; present the cost plan to Brett first.
- Narration (DEFAULT for every new story, Brett 2026-12-13; no story without audio) (free): Kokoro-82M (`tools/kok.py`, `vo_kokoro.py`, `narrate.py`), with year/date normalization
  (`tools/years.py`, "eighteen twenty-four"). Voice rotation for new stories: bm_fable, bm_george, bf_emma,
  am_michael, bf_isabella, af_heart, bm_daniel, af_bella, bm_lewis, am_puck (never am_fenrir).
  The original 24 articles/cards stay on bm_fable; original reels keep their Gemini narration (don't change them).
- Reels: `tools/render.py` (Ken Burns, grain, timed captions, 720×1280). Data: `tools/build.py` → `data/stories.json`.
- Long jobs die when the workspace restarts: run them in foreground batches; batch API jobs resume via
  `batches_pending.json`.

## App behavior Brett chose
- Feed starts random, unread first; category chips + search; "Hide read".
- Read = narration/video played 50%, or story page scrolled to the end. No "marked as read" toast.
- One experience for every type (Brett 2026-12-13): tap any feed card -> story page -> big gold play button over the
  picture area. Nothing autoplays. While playing, pictures move: articles slide through their photos (spread over
  the narration), lesson cards slowly pan/zoom their one picture, reels play their video. Tap picture = pause;
  drag bar to seek; back 10s; position remembered. Feed badge "▶ N min" comes from `secs` (run tools/durations.py
  after adding stories).
- Saved: ribbon icon; Saved chip shows a tappable text list; "Save lesson"; My lessons; Copy list.
- ⓘ version tag/details popover (manual Copy) behind a Settings debug switch — must be OFF by default before any
  public release.
- Articles and lessons open only via their Read button; every panel opens at the top; Android back closes panels.
- No background-audio mode (declined).

## Working style
- Short, low-word answers. Present plan + options and get confirmation before building something new.
- Brett may approve big batches and let Claude orchestrate subagents, then report.
- See `NOTES.md` for future ideas (public release checklist, free local image generation on Brett's new computer).
