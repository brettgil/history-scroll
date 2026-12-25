# Story spec for the history scroller

The app is a personal "learn instead of doomscroll" feed, like Instagram Reels / Deepstash.
Topics: history, space, Chicago history, LEGO company history, recent events. No pop culture.

## Absolute rule: everything must be TRUE
- Every factual claim (dates, numbers, names, quotes, causes) must be supported by a source you actually
  opened with WebFetch or saw in WebSearch results. Prefer primary/authoritative sources: NASA, Library of
  Congress, Smithsonian, Britannica, Encyclopedia of Chicago (encyclopedia.chicagohistory.org), National Park
  Service, university/museum sites, the LEGO Group's own history pages, major newspapers.
- Where sources disagree on a number, use the hedged or most-cited figure and say "about"/"roughly".
- No invented dialogue. Direct quotes only if a source gives the exact wording.
- No legends presented as fact. If a famous story is a myth (e.g. Mrs. O'Leary's cow), say so.
- Write everything in your own words. Do not copy sentences from sources.

## Style rules (US audience)
- Write dates the American way: "January 12, 1961" or "January 12th" — never "12 January 1961".
- Use US spelling and US units first (miles, feet, °F), metric in parentheses only if useful.

## Output: one JSON file per story at /home/claude/hs/stories/<id>.json

Common fields:
```json
{
  "id": "chicago-raising-streets",          // kebab-case, matches filename
  "type": "video" | "text",
  "category": "Chicago" | "Space" | "History" | "LEGO" | "Recent" | "Prehistoric" | "Geography" | "Lessons",
  "title": "The Year Chicago Jacked Itself Up",   // short, punchy, max ~45 chars
  "hook": "One-line teaser shown on the card (max ~90 chars)",
  "year": "1858–1860s",                     // display string
  "added": "2026-12-12",                    // YYYY-MM-DD the story joined the app (set once, never changed); drives the New tag and Duet's report
  "tags": ["engineering","sewers"],          // 3-6 lowercase search tags
  "style": "Visual style for ALL images in this story, one sentence. e.g. 'Cinematic photoreal 1860s scene, warm sepia tones, film grain, dramatic gaslight' ",
  "sources": [ {"title": "...", "url": "https://..."} ],   // 3-6 real URLs you opened
  "lesson": "One or two sentences: a practical, honest takeaway a reader can apply in life or work. No preaching, no invented facts.",
  "claims": [ "Each key factual claim as a short sentence, with the source URL that supports it in parentheses" ]
}
```

### type "video" (narrated reel, 60–90 seconds)
Modeled on the Instagram account "The Chicago Cipher": a gripping hook in the first sentence, calm
documentary narration, short plain sentences, a satisfying payoff at the end. ~150–210 words total.
```json
"scenes": [
  { "narration": "1–3 sentences spoken over this image (15–35 words).",
    "image": "Image prompt for this shot: subject, setting, camera angle, lighting, mood." }
]
```
6–8 scenes. The narration of all scenes read in order is the full script.

### type "text" (article + image gallery)
```json
"body": [ "Paragraph 1", "Paragraph 2", ... ],   // 5-8 short paragraphs, 280-450 words total, vivid but factual
"gallery": [ { "image": "image prompt", "caption": "short factual caption (max ~100 chars)" } ]  // 4-5 images
```

## Image prompt rules (images are AI-generated with Google's Nano Banana and labeled "AI illustration")
- Vertical 9:16 composition. NEVER ask for any text, letters, signs with words, logos or watermarks.
- Do not show close-up recognizable faces of real named people. Show real people from behind, in silhouette,
  at a distance, or as anonymous crowds/workers. Generic anonymous people are fine.
- LEGO stories: say "generic colorful plastic interlocking toy bricks" and "anonymous toy figures";
  no LEGO logo, no licensed characters.
- Keep every prompt period-accurate (clothes, tech, architecture) so pictures don't mislead.
- Each prompt should stand alone (the style line is prepended automatically, don't repeat it).
- No gore, no graphic death; disasters shown through scale, smoke, ruins, aftermath.

When done, run: python3 -c "import json;json.load(open('<file>'))" on each file to check it parses.

### type "idea" (micro-lesson card, Deepstash style; category "Lessons")
A single screen the reader absorbs in ~30 seconds. A true, sourced story or research finding that teaches one idea.
```json
"idea": "Name of the idea, e.g. 'Chesterton's Fence'",
"story": "2-4 sentences: the true anecdote or finding behind it (55-90 words).",
"lesson": "1-2 sentences: what it teaches.",
"try": "One concrete thing to do today (max ~25 words).",
"image": "image prompt (one picture)"
```
Common fields still apply (title can equal the idea name; hook is a one-line teaser). If an origin story is
disputed or embellished (many are), say so plainly or choose a better-documented example.

### Books (category "Books", type "idea")
One book = 3-5 lesson cards, one idea each, read in order with a "Next lesson" button. Same fields as a lesson card plus
`"book": {"id": "atomic-habits", "title": "Atomic Habits", "author": "James Clear", "n": 1, "of": 4}`; `year` = publication year;
id `book-<book id>-<n>`. Rules (Blinkist-style): summarize the book's ideas in your own words; no copied sentences, no quotes
longer than a short phrase, no cover art; sources = author/publisher pages and reputable notes. Art: original SVG drawings
(`tools/art/book_art.js`, labeled "Illustration"); narrate (see Narration below), then merge with `python3 tools/add_books.py`.

## Narration (default: free Kokoro, always)
Every new story ships with recorded audio made with Kokoro-82M (free, open source, Apache 2.0: OK for commercial use).
Never ship a card that relies on the phone voice. Articles and lesson cards: `cd tools && KOKORO_DIR=<model dir> python3
narrate.py rotate <ids>` -> `media/<id>.m4a`; reels: `vo_kokoro.py`. Voices rotate (never am_fenrir). Paid voices (Google,
ElevenLabs, Gemini TTS) only with Brett's approval and a cost plan first.
Write money normally in story text ($1,000,000, $1.5 million, $2.50); `tools/spoken.py` makes the voice say "one million dollars".
