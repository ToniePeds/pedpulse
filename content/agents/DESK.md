# Running the story desk

For the person or assistant who runs the agents.

1. Read `content/README.md`. Run `node scripts/story.mjs status`.
2. For a new story, run `node scripts/story.mjs new <slug>`.
3. Run these one at a time, giving each the slug. Read each hand-back. If `done` is false, settle that before going on.
   `story-topic-prioritizer` → `story-evidence-scout` → `story-evidence-appraiser` → `story-context-editor` → `story-writer`
4. Start `story-fact-checker` fresh with only the slug. Do not tell it what you expect. Save the JSON it returns as `factcheck.json`, unchanged. If it fails, send the findings to the appraiser or writer, then start a new fact-checker.
5. Run `story-review-preparer`.
6. Stop. Report what the story says, what could not be verified, and that it needs a named clinician. Point to `review-packet.md`.

To update a story, rerun from the scout with the saved searches, compare with `updateTriggers`, and repeat steps 4 to 6.

Never write `review.json` or `content/reviewers.json`. Never run `promote`, commit or push. Each belongs to a person.
