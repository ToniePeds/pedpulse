/* The story desk.
     node scripts/story.mjs new <slug>       start a draft folder from the templates
     node scripts/story.mjs status           where every story has got to
     node scripts/story.mjs check <slug>     what is missing before a clinician reads it
     node scripts/story.mjs hash <slug>      the number a fact-check or review must quote
     node scripts/story.mjs packet <slug>    write the sheet for the reviewing clinician
     node scripts/story.mjs promote <slug>   move an approved draft into content/stories
     node scripts/story.mjs gate             fail if anything in content/stories is not approved
   Nothing here publishes. Publishing is a person pushing to GitHub. */
import fs from 'node:fs'
import path from 'node:path'
import { approvalProblems, draftProblems, factCheckProblems, releaseProblems, storyHash } from '../src/lib/storyRules.ts'
import { folders, readReviewers, readStory, today } from '../src/lib/stories.ts'

const [cmd, slug] = process.argv.slice(2)
const drafts = path.join('content', 'drafts')
const dir = slug && path.join(drafts, slug)
const fail = (lines) => { lines.forEach((l) => console.log('  ✗', l)); process.exitCode = 1 }
if (slug && !/^[a-z0-9-]+$/.test(slug)) throw new Error('Use small letters, numbers and hyphens for the name')
if (['check', 'hash', 'packet', 'promote', 'new'].includes(cmd) && !slug) throw new Error('Which story?')

if (cmd === 'new') {
  if (fs.existsSync(dir)) throw new Error(`${dir} already exists`)
  fs.cpSync(path.join('content', 'templates'), dir, { recursive: true })
  fs.rmSync(path.join(dir, 'review.example.json'), { force: true })
  console.log(`Started ${dir}`)
} else if (cmd === 'status') {
  for (const d of [...folders('drafts'), ...folders('stories')]) {
    if (!fs.existsSync(path.join(d, 'story.md'))) { console.log(`${path.basename(d)}: evidence only`); continue }
    const s = readStory(d)
    const step = draftProblems(s).length ? 'being written' : factCheckProblems(s).length ? 'needs a fact-check' : approvalProblems(s, readReviewers(), today()).length ? 'waiting for a clinician' : d.includes('stories') ? 'approved' : 'approved, not promoted'
    console.log(`${s.meta.slug}: ${step}`)
  }
} else if (cmd === 'check') {
  const s = readStory(dir)
  const p = [...draftProblems(s), ...factCheckProblems(s)]
  if (p.length) fail(p)
  else console.log(`${slug} is ready for a clinician to read. It is not approved.`)
} else if (cmd === 'hash') {
  console.log(storyHash(readStory(dir)))
} else if (cmd === 'packet') {
  const s = readStory(dir)
  const verdict = (id) => s.factcheck?.verdicts.find((v) => v.claim === id)
  const src = (id) => s.sources.find((x) => x.id === id)
  const open = [...draftProblems(s), ...factCheckProblems(s)]
  const out = `# For clinical review: ${s.meta.title}

**Not approved. Not published.** Version \`${storyHash(s)}\`. Any edit changes this number and cancels an approval.

- Specialty: ${s.meta.specialty}
- Written for: ${s.meta.audience}
- The people in it: ${s.meta.storyNote}
- Automatic checks: ${open.length ? `${open.length} still open\n${open.map((o) => `  - ${o}`).join('\n')}` : 'all passed'}
- Fact-check: ${s.factcheck ? `${s.factcheck.result}, ${s.factcheck.date}, by ${s.factcheck.checkedBy}` : 'not done'}

## Questions only you can answer
${s.context.askLocally.map((x) => `- [ ] ${x}`).join('\n')}
- [ ] Could anyone be harmed by acting on this as written?
- [ ] Is anything important missing for the settings below?
- [ ] Could a family or a colleague recognise a real patient?

## Each claim
${s.claims.map((c) => `### ${c.id}. ${c.text}
- Certainty: ${c.certainty}. Applies to: ${c.appliesTo}
- Not certain: ${c.uncertainty}
${c.sources.map((r) => `- Source: [${src(r.id)?.title}](${src(r.id)?.url}), ${src(r.id)?.version}, ${r.where}. Read: ${src(r.id)?.read}.`).join('\n')}
- Fact-check: ${verdict(c.id) ? `${verdict(c.id).verdict}. ${verdict(c.id).note}` : 'not done'}
- [ ] I agree  [ ] Change it to:
`).join('\n')}
## Where it fits, and where it may not
Settings: ${s.context.settings}

May not apply:
${s.context.mayNotApply.map((x) => `- ${x}`).join('\n')}

Equity: ${s.context.equity}

## The story
${s.body}

## Your decision
You, not an assistant, fill in \`review.json\` (copy \`content/templates/review.example.json\`) with your full name, role, registration, interests, the version number above and your decision. You must also be listed in \`content/reviewers.json\`.
`
  fs.writeFileSync(path.join(dir, 'review-packet.md'), out)
  console.log(`Wrote ${path.join(dir, 'review-packet.md')}`)
} else if (cmd === 'promote') {
  const s = readStory(dir)
  const p = releaseProblems(s, readReviewers(), today())
  if (s.meta.slug !== slug) p.push('the slug in story.json does not match the folder')
  if (p.length) { console.log(`${slug} stays a draft:`); fail(p) }
  else {
    fs.cpSync(dir, path.join('content', 'stories', slug), { recursive: true, filter: (f) => !f.endsWith('review-packet.md') })
    console.log(`Copied to content/stories/${slug}. It goes public when a person pushes it to GitHub.`)
  }
} else if (cmd === 'gate') {
  const bad = folders('stories').flatMap((d) => releaseProblems(readStory(d), readReviewers(), today()).map((p) => `${path.basename(d)}: ${p}`))
  if (bad.length) { console.log('Build stopped. These stories are not approved for release:'); fail(bad) }
  else console.log(`${folders('stories').length} stories in content/stories, all approved.`)
} else {
  console.log(fs.readFileSync('scripts/story.mjs', 'utf8').split('*/')[0])
  process.exitCode = 1
}
