# Real-photo sourcing instructions

Goal: swap some AI gallery images in articles for REAL photos that are legal to reuse, each linked to its source.
Article files: /home/claude/hs/stories/<id>.json (type "text"; see `gallery[]`: image prompt + caption).
Today is 2026-12-11.

Allowed sources and licenses ONLY:
- NASA (images-api.nasa.gov search, images-assets.nasa.gov files): public domain (not the NASA logo).
- Library of Congress (www.loc.gov ?fo=json APIs, tile.loc.gov files): only items marked "No known restrictions" / public domain.
- Wikimedia Commons (commons.wikimedia.org API, upload.wikimedia.org files): Public domain, CC0, CC BY, or CC BY-SA only.
  NEVER NC, ND, "fair use", or unclear licenses. Record author + license for attribution.
  Use a User-Agent header like "TruelineApp/1.0 (personal project; brettgil@users.noreply.github.com)" and pause ~1 s between
  Wikimedia requests (it rate-limits with HTTP 429).
Rules:
- Do NOT use photos whose main subject is an identifiable real person (portraits, crew photos, officials, named
  individuals). Use places, objects, artifacts, spacecraft, landscapes, buildings, crowds at a distance, documents.
- The photo must truly show what the caption says. Download it, then LOOK at it with the Read tool to confirm.
- Prefer portrait or square-ish, sharp, at least 900 px wide. Save a copy at /home/claude/hs/photos/<id>-<n>.jpg
  (resize so the long side is ~1600 px max: python3 + cv2 is available).
- Replace 1 to 3 of the 4-5 gallery images per article (keep AI images where no real photo fits). Never replace the
  first image with a weak photo; replacing it with a strong photo is great.
- Write a factual caption for each photo in your own words (max ~100 chars), consistent with the article's facts.

Output for each article: /home/claude/hs/photos/<id>.json
[{"gallery_index": 2, "file": "/home/claude/hs/photos/<id>-1.jpg", "caption": "...",
  "credit": {"label": "NASA", "url": "<the human-readable source page>"}, "license": "Public domain",
  "author": "...", "original_url": "<direct file URL>"}]
Credit label examples: "NASA", "Library of Congress", "Wikimedia · CC BY-SA 4.0". If nothing legal fits, write [].
Do not edit the story files. Finish with a short summary per article.
