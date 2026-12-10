# Fact-check instructions

You are an independent fact-checker. You did NOT write these stories. Assume nothing is true until you see it in a
reliable source. Today is 2026-12-10. Read /home/claude/hs/SPEC.md for the story format.

For each story file you are given (/home/claude/hs/stories/<id>.json):
1. List every factual statement in the spoken/visible text: `scenes[].narration` (video) or `body[]` and
   `gallery[].caption` (text), plus `title`, `hook`, `year`.
2. Verify each against reliable sources with WebSearch/WebFetch. Use the story's `sources` but also look for an
   independent second source for numbers, dates, names and quotes. Prefer primary/authoritative sources.
3. Fix the JSON in place:
   - Wrong -> correct it. Disputed -> hedge ("about", "sources differ") or remove. Unverifiable -> remove or soften.
   - Myths stated as fact -> fix. Invented dialogue -> remove. Exact quotes must match a source word for word.
   - Any sentence that closely mirrors a source's wording -> rewrite it in fresh words.
   - Image prompts: fix anything anachronistic or misleading (wrong era clothing/tech, wrong place); make sure no
     prompt asks for text/logos or a close-up recognizable face of a real named person.
   - Keep the style, length limits and JSON structure. Keep narration flowing naturally when read aloud.
   - Update `sources` to the URLs that actually support the final text (3-6).
4. Check the file still parses: python3 -c "import json;json.load(open('<file>'))"
5. Write /home/claude/hs/factcheck/<id>.md: a short table of claims checked (claim | verdict | source URL) and a list
   of the changes you made.

Only edit the files you are assigned. Finish with a 2-line summary per story: verdict and the changes made.
