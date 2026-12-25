# Evidence stories

A story here starts from a problem that harms children, follows the evidence, and says plainly what it does not know. AI assistants help prepare it. A named clinician decides.

## The steps

| Step | Who | Leaves behind |
|---|---|---|
| 1. Choose the problem | `story-topic-prioritizer` | `brief.json` |
| 2. Find sources | `story-evidence-scout` | `sources.json` |
| 3. Judge them, write the claims | `story-evidence-appraiser` | `claims.json` |
| 4. Fit to place | `story-context-editor` | `context.json` |
| 5. Tell it | `story-writer` | `story.json`, `story.md` |
| 6. Check it, from the sources and not the draft | `story-fact-checker` | a report, saved as `factcheck.json` |
| 7. Prepare the review | `story-review-preparer` | `review-packet.md` |
| 8. **Approve** | **A named clinician** | `review.json` |
| 9. Publish | A person pushes to GitHub | `content/stories/<slug>` |

## Using the roles

The files in `content/agents` are plain instructions. They are **not installed as Claude Code agents**, and nothing in this repository starts them. When we tried to install them, along with a skill and settings, Claude Code's automatic safety check blocked it and gave no reason. We left it there.

They work by hand. Open a Claude session in this folder and ask it to follow `content/agents/DESK.md`, one role at a time. Start the fact-checker in a new session with only the story's slug, so that it has not seen the writer's reasoning. Any other assistant works too: give it the text of each file in order and save what it returns.

## What stops an unapproved story

- Drafts live in `content/drafts`, which git ignores.
- `review.json` must name a reviewer who is in `content/reviewers.json` for that specialty, and quote the version number of the exact text. Any edit cancels it. So does its end date.
- `npm run build` checks `content/stories` first and stops if one is not approved. The page checks again before showing it.

These catch mistakes. They cannot prove who typed a name, and a person with the files could get round them. Protect `main` on GitHub so that a second person approves every change to `content/`.

## Rules

- No doses, and no treatment steps beyond what a cited guideline says.
- People are fictional, composite, or consented. Say which on the page. Never use a real patient's details without written consent, even with the name removed.
- Every number and every "X recommends" carries a marker such as `[c3]` to a claim, and every claim points to a place in a source.
- Say how much of a source was read. An abstract is not the article.
- Different questions are not a contradiction. Compare children, treatment, comparison and outcome before saying that two sources disagree.
- Correct openly: change the story, run steps 6 to 8 again, and add a dated note at the end.
- Look at each `checkAgainBy` date every month. Nothing here runs or sends on its own.

Everything published before this process has no clinical review recorded, and each page says so. The owner keeps a working list of it, with the order in which to review it.
