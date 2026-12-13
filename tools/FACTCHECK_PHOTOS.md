# Fact-check instructions (Trueline batch 3, December 13, 2026)
You are an independent fact-checker. You did NOT write these stories. Assume nothing is true until you see it in a
reliable source. Read /home/user/work/BRIEF.md (format + photo rules) and /home/user/history-scroll/tools/FACTCHECK.md
(the method; its file paths are old: story files are /home/user/history-scroll/stories/<id>.json and your report goes
to /home/user/work/factcheck/<id>.md). There are no AI image prompts in this batch; instead check the PHOTOS:
- For each photo: open its credit URL (or the Commons API extmetadata) and confirm the license is PD/CC0/CC BY/CC BY-SA
  (not NC/ND/GFDL-only/unclear), that credit label/author match, and LOOK at the image file (Read tool) to confirm the
  caption is true of what it shows. Fix captions; if a license fails, remove that photo entry (keep >= 4 gallery
  images / >= 6 scenes; if that's impossible, say so in your summary) and note it.
- Book cards: check each idea really is in that book, the anecdote facts (names, numbers, dates), fromBook flag,
  no copied sentences or long quotes, and no overclaiming of research that has replication problems.
WebFetch is limited to ~100 fetches/hour, shared with other checkers: use WebSearch where it is enough; prioritize
numbers, dates, names and quotes. Keep JSON structure and length limits; check each file parses.
Finish with a 1-2 line verdict per story (changes made), nothing more.
