# Trueline batch 4 brief (2026-12-19): replenish existing categories

Repo: /home/user/history-scroll. Read FIRST: tools/BATCH_BRIEF.md (truth rules, photo rules, licenses, User-Agent,
Commons API tips) and the example article stories/med-penicillin.json. Follow them, with these changes:

- Every story is type "text" (article + gallery). Today is December 19, 2026.
- LENGTH: narration must run 3-5 minutes. Body = 6-9 paragraphs, 480-620 words total (count them). Not shorter.
- Fields: "added": "2026-12-19", "_version": "v1 · Dec 19, 2026", "style": "Real photographs and archival images (credited)".
- Gallery: 4 real photos (5 only if they're all strong). Photos saved to /home/user/work/photos/<id>-<n>.jpg.
  LOOK at every image with the Read tool before using it. First image = strongest (it's the cover).
- Write vividly but plainly: a gripping first paragraph, short sentences, a satisfying payoff. Calm documentary tone.
- Category must be EXACTLY the one given below (existing categories only, no new ones).
- Check the repo does not already cover your story: grep -ril "<keyword>" stories/ data/stories.json.
- `claims` list with supporting URLs; 3-6 sources; cross-check numbers/dates with a second source; flag myths.
- Write to stories/<id>.json, verify it parses, and do not touch any other file in the repo.
- Finish with a short summary per story: id, title, word count, photo sources, any doubts.
