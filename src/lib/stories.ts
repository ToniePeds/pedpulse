import fs from 'node:fs'
import path from 'node:path'
import { releaseProblems, type Reviewer, type Story } from './storyRules.ts'

const root = path.join(process.cwd(), 'content')
const read = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))
const optional = (file: string) => (fs.existsSync(file) ? read(file) : undefined)

export function readStory(dir: string): Story {
  return {
    meta: read(path.join(dir, 'story.json')),
    body: fs.readFileSync(path.join(dir, 'story.md'), 'utf8'),
    sources: read(path.join(dir, 'sources.json')).sources,
    claims: read(path.join(dir, 'claims.json')).claims,
    context: read(path.join(dir, 'context.json')),
    factcheck: optional(path.join(dir, 'factcheck.json')),
    review: optional(path.join(dir, 'review.json')),
  }
}
export const readReviewers = (): Reviewer[] => optional(path.join(root, 'reviewers.json'))?.reviewers ?? []
export const today = () => new Date().toISOString().slice(0, 10)
export const folders = (kind: 'stories' | 'drafts') => {
  const dir = path.join(root, kind)
  return fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(dir, d.name)) : []
}

/** Approved stories only. A story that fails any rule is left out, even if it reached the folder. */
export function publishedStories(): Story[] {
  const reviewers = readReviewers()
  return folders('stories').map(readStory).filter((s) => releaseProblems(s, reviewers, today()).length === 0)
}

/** Drafts are for reading on your own computer. They need the switch and are never in a normal build. */
export const previewing = () => process.env.STORY_PREVIEW === '1' && !process.env.VERCEL
export const draftStories = (): Story[] => (previewing() ? folders('drafts').filter((d) => fs.existsSync(path.join(d, 'story.md'))).map(readStory) : [])
