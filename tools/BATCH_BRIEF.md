# Trueline batch 3 brief (2026-12-13)

Repo: /home/user/history-scroll (Trueline: a "learn instead of doomscroll" feed of TRUE stories).
Read FIRST: /home/user/history-scroll/tools/SPEC.md (story format + truth rules), tools/PHOTOS.md (photo rules),
and 2 example story files: stories/chicago-white-city.json (article) and stories/book-deep-work-2.json (book card).
Today is December 13, 2026. US date style ("January 12, 1961"), US spelling and units.

## Truth
Every factual claim must be supported by a source you actually opened (WebFetch) or saw in WebSearch results.
Cross-check numbers, dates, names and quotes against a SECOND independent source. Hedge where sources differ.
No invented dialogue; quotes only word-for-word from a source. Say plainly when a famous story is a myth or disputed.
Write in your own words (never copy sentences). Each story has a `claims` list (claim + supporting URL).

## Fields for every new story
"added": "2026-12-13", "_version": "v1 · Dec 13, 2026", "style": "Real photographs and archival images (credited)".
Do NOT include AI image prompts ("image" fields). Every picture is a REAL photo/artwork you downloaded.

## Pictures: REAL images only (the app will be sold publicly, so licenses must allow commercial use)
Allowed: NASA (images-api.nasa.gov, images-assets.nasa.gov; public domain), Library of Congress (www.loc.gov ?fo=json,
tile.loc.gov; only "No known restrictions"/public domain), Wikimedia Commons (commons.wikimedia.org API,
upload.wikimedia.org): Public domain, CC0, CC BY, CC BY-SA only. NEVER NC, ND, fair use, or unclear.
US government works on Commons (NOAA, USGS, NPS, USFWS, US Navy, CDC) are public domain and great.
Network: only those hosts work for downloads (curl/python). Always send User-Agent
"TruelineApp/1.0 (personal project; brettgil@users.noreply.github.com)". Wikimedia rate-limits (HTTP 429):
pause 2 s between requests and back off/retry on 429. Commons tip: API
`action=query&titles=File:...&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1600&format=json` gives a
1600px thumb URL (`thumburl`) plus LicenseShortName / Artist / UsageTerms in extmetadata.
`list=search&srnamespace=6&srsearch=...` searches files.
Rules: no image whose main subject is an identifiable real person (portraits, posed crew/official photos);
historic scenes, crowds at a distance, places, objects, animals, maps, documents, spacecraft are fine.
No logos/brand marks as the subject. Nothing gory. The image must truly show what the caption says:
download it, then LOOK at it with the Read tool. Prefer sharp images >= 900 px wide. Save as
/home/user/work/photos/<story-id>-<n>.jpg (long side <= 1600 px; python3 cv2 available). Each image gets:
"photo": "<that path>", "credit": {"label": "NASA" | "Library of Congress" | "Wikimedia · CC BY-SA 4.0" | "Wikimedia · Public domain" ...,
"url": "<human-readable source page>"}, "license": "...", "author": "..." (from the file page; "Unknown" if none).
Never reuse the same image twice in one story. If a story truly can't get enough legal images, pick a better-illustrated
true story in the same topic instead (say so in your summary).

## Formats (see SPEC.md for the rest)
- type "video" (narrated reel): 6-8 scenes, 150-210 words total; each scene = {"narration": ..., "photo", "caption"
  (short factual caption, max ~90 chars), "credit", "license", "author"}. Gripping first sentence, calm documentary tone.
- type "text" (article): body 5-8 paragraphs, 280-450 words; gallery of 4-5 entries {"caption","photo","credit","license","author"}.
  The first gallery image is the cover: make it the strongest.
- type "idea" (lesson card): idea, story (55-90 words), lesson, try (<=25 words); one picture: top-level "photo",
  "imageCredit": {"label","url"}, "license", "author".
- Every story: lesson (honest takeaway, no overclaiming), 3-6 sources, 3-6 tags, title <= ~45 chars, hook <= ~90 chars.

Write each story to /home/user/history-scroll/stories/<id>.json and check it parses. Only touch your own files.
Finish with a short summary per story: title, one-line gist, image sources used, any doubts.

## Books (category "Books", type "idea") — only for book agents
Read memory-style rules in tools/SPEC.md "Books" section and copy the shape of stories/book-deep-work-2.json exactly:
4 cards per book, id book-<book-id>-<n>, "book": {id,title,author,n,of:4}, year = first publication year,
story ~85-95 words (the idea, explained in your own words), "anecdote": {"title", "fromBook": true|false, "text" ~75-90 words}
(prefer a true story the book itself uses; if from outside the book set fromBook false), lesson, try (<= 25 words),
"art": "<book-id>/<slug>", style "Original flat geometric illustration drawn in code (SVG), no AI, no text.",
tags, 3-5 sources (author/publisher pages, reputable summaries/reviews, and primary sources for the anecdote).
Fact-check every anecdote (numbers, dates, names) against independent sources; if the book's version of a story
has been disputed or a study failed to replicate, say so briefly in the card (e.g. Kahneman's priming chapter).
No copied sentences, no quotes longer than a short phrase, no cover art, no photos for books.
Art: write tools/art/books/<book-id>.js:
  module.exports = { palette: ['#bgTop', '#bgBottom', '#main', '#accent', '#soft'],
    art: { '<slug>': ([top, bottom, m, a, s]) => `<svg shapes as a string>` , ... } };
Canvas is 900x1600 (W, H); abstract, text-free, flat geometric shapes that evoke the idea; a palette distinct from
existing books (see tools/art/book_art.js for the style). Render with:
  cd /home/user/history-scroll/tools && node art/book_art.js /tmp/art <book-id>   (mkdir -p /tmp/art first)
then LOOK at each JPG with the Read tool and fix anything ugly or empty. Do not edit book_art.js.

## Practical notes (learned in this batch)
- cv2 isn't installed: use Pillow for resizing.
- Commons thumb URLs may point to thumb.wikimedia.org (blocked): rewrite the host to upload.wikimedia.org.
- WebFetch is limited to ~100 fetches/hour, shared by several agents: use WebSearch results where they suffice,
  and fetch only the pages you need. Write each finished story to disk as soon as it is done.
- If stories/<id>.json already exists from an earlier, interrupted run, check it and finish it rather than starting over.
