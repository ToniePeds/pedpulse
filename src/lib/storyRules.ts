/* The rules a story must meet. Used by scripts/story.mjs, by the build and by the tests,
   so there is one definition of "ready" and one definition of "approved". */
import { createHash } from 'node:crypto'

export type Source = {
  id: string; kind: string; title: string; by: string; year: number; version: string
  pmid?: string; doi?: string; url: string; accessed: string
  read: 'full text' | 'abstract' | 'official summary'
  population: string; findings: string; limits: string; certainty: string; interests: string; updateNote?: string
}
export type Claim = { id: string; text: string; sources: { id: string; where: string }[]; certainty: 'high' | 'moderate' | 'low' | 'very low' | 'not graded'; appliesTo: string; uncertainty: string }
export type Meta = {
  slug: string; title: string; dek: string; specialty: string; audience: string
  storyBasis: 'fictional' | 'composite' | 'consented'; storyNote: string; consentRecord?: string
  drafted: string; checkAgainBy: string; updateTriggers: string[]; interests: string
  figure?: { claim: string; unit: string; rows: { label: string; value: number }[]; note: string }
}
export type Context = { settings: string; assumes: string[]; mayNotApply: string[]; askLocally: string[]; equity: string }
export type FactCheck = { hash: string; checkedBy: string; date: string; verdicts: { claim: string; verdict: 'supported' | 'overstated' | 'not supported' | 'could not check'; note: string }[]; unmarked: string[]; result: 'pass' | 'fail' }
export type Review = { hash: string; decision: 'approved' | 'changes needed'; name: string; role: string; registration: string; date: string; reviewAgainBy: string; interests: string; comments: string }
export type Reviewer = { name: string; role: string; registration: string; specialties: string[] }
export type Story = { meta: Meta; body: string; sources: Source[]; claims: Claim[]; context: Context; factcheck?: FactCheck; review?: Review }

/** Everything a reviewer reads goes into the hash, so any later edit cancels the approval. */
export const storyHash = (s: Pick<Story, 'meta' | 'body' | 'sources' | 'claims' | 'context'>) =>
  createHash('sha256').update(JSON.stringify([s.meta, s.body, s.sources, s.claims, s.context])).digest('hex').slice(0, 16)

const day = /^\d{4}-\d{2}-\d{2}$/
const DOSE = /\d[\d.,]*\s*(?:mg|mcg|micrograms?|µg|g|ml|mL|units?|IU|mmol|mEq|drops?|puffs?)\s*(?:\/|per )\s*(?:kg|day|dose|hour|h\b|min)/i
const IDENTIFIERS: [RegExp, string][] = [
  [/\b(?:MRN|hospital number|file number|bed)\s*[:#]?\s*\d+/i, 'a hospital, file or bed number'],
  [/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/, 'a full date'],
  [/\b(?:\+?\d[\s-]?){9,}\b/, 'a phone-like number'],
  [/[\w.+-]+@[\w-]+\.\w+/, 'an email address'],
]

/** What is missing before a clinician should be asked to read it. */
export function draftProblems(s: Story): string[] {
  const p: string[] = []
  const { meta: m, body, sources, claims, context: c } = s
  for (const k of ['slug', 'title', 'dek', 'specialty', 'audience', 'storyNote', 'interests'] as const) if (!m[k]?.trim()) p.push(`story.json: ${k} is empty`)
  if (!['fictional', 'composite', 'consented'].includes(m.storyBasis)) p.push('story.json: storyBasis must be fictional, composite or consented')
  if (m.storyBasis === 'consented' && !m.consentRecord?.trim()) p.push('story.json: a consented story needs consentRecord, saying where the signed consent is kept')
  if (!day.test(m.drafted) || !day.test(m.checkAgainBy)) p.push('story.json: drafted and checkAgainBy need dates as YYYY-MM-DD')
  if (!m.updateTriggers?.length) p.push('story.json: list what would make this story out of date')
  if (!c.settings?.trim() || !c.equity?.trim()) p.push('context.json: settings and equity are needed')
  for (const k of ['assumes', 'mayNotApply', 'askLocally'] as const) if (!c[k]?.length) p.push(`context.json: ${k} is empty`)

  const ids = new Set(sources.map((x) => x.id))
  if (ids.size !== sources.length) p.push('sources.json: two sources share an id')
  for (const x of sources) {
    for (const k of ['title', 'by', 'version', 'population', 'findings', 'limits', 'certainty', 'interests'] as const) if (!x[k]?.trim()) p.push(`source ${x.id}: ${k} is empty`)
    if (!/^https:\/\//.test(x.url ?? '')) p.push(`source ${x.id}: needs an https link`)
    if (!day.test(x.accessed ?? '')) p.push(`source ${x.id}: needs the date it was read`)
    if (!['full text', 'abstract', 'official summary'].includes(x.read)) p.push(`source ${x.id}: say how much of it was read`)
  }
  const claimIds = new Set(claims.map((x) => x.id))
  if (claimIds.size !== claims.length) p.push('claims.json: two claims share an id')
  for (const x of claims) {
    if (!x.sources?.length) p.push(`claim ${x.id}: has no source`)
    for (const r of x.sources ?? []) {
      if (!ids.has(r.id)) p.push(`claim ${x.id}: source ${r.id} is not in sources.json`)
      if (!r.where?.trim()) p.push(`claim ${x.id}: say where in ${r.id} it is found`)
    }
    if (!x.appliesTo?.trim() || !x.uncertainty?.trim()) p.push(`claim ${x.id}: appliesTo and uncertainty are needed`)
    if (!body.includes(`[${x.id}]`) && m.figure?.claim !== x.id) p.push(`claim ${x.id}: is not used in the story`)
  }
  for (const [, id] of body.matchAll(/\[(c\d+)\]/g)) if (!claimIds.has(id)) p.push(`story.md: marker [${id}] has no claim`)
  if (m.figure && !claimIds.has(m.figure.claim)) p.push('story.json: the figure needs a claim')
  // Numbers and strong words are where errors do harm, so each such sentence must carry a marker.
  for (const para of body.split(/\n\s*\n/).filter((x) => !/^(#|>|<!--)/.test(x.trim())))
    for (const raw of para.split(/(?<=[.!?])\s+(?!\[c\d|\s)/)) {
      const sentence = raw.trim()
      if (/\d+(?:\.\d+)?\s*(?:%|per cent|percent|million|thousand|per 1,?000|in every|out of)|\b(?:WHO|trial|review|guideline) (?:recommends?|found|showed|shows|says)\b/i.test(sentence) && !/\[c\d+\]/.test(sentence)) p.push(`story.md: no claim marker on "${sentence.slice(0, 90)}"`)
    }
  const all = JSON.stringify([m, body, claims, c])
  if (DOSE.test(all)) p.push(`a dose appears ("${all.match(DOSE)?.[0]}"). Stories do not carry doses`)
  for (const [re, what] of IDENTIFIERS) if (re.test(body)) p.push(`story.md: looks like ${what}`)
  return p
}

export function factCheckProblems(s: Story): string[] {
  const f = s.factcheck
  if (!f) return ['no fact-check yet']
  const p: string[] = []
  if (f.hash !== storyHash(s)) p.push('the story changed after its fact-check. Check it again')
  for (const c of s.claims) {
    const v = f.verdicts.find((x) => x.claim === c.id)
    if (!v) p.push(`claim ${c.id} was not fact-checked`)
    else if (v.verdict !== 'supported') p.push(`claim ${c.id}: ${v.verdict}. ${v.note}`)
  }
  if (f.unmarked.length) p.push(`${f.unmarked.length} statements in the story have no claim marker`)
  if (f.result !== 'pass') p.push('the fact-check did not pass')
  return p
}

/** Only this decides what the public site shows. */
export function approvalProblems(s: Story, reviewers: Reviewer[], today: string): string[] {
  const r = s.review
  if (!r) return ['no clinician has reviewed it']
  const p: string[] = []
  if (r.decision !== 'approved') p.push('the reviewer asked for changes')
  if (r.hash !== storyHash(s)) p.push('the story changed after it was approved')
  const known = reviewers.find((x) => x.name === r.name && x.registration === r.registration)
  if (!known) p.push('the reviewer is not in content/reviewers.json')
  else if (!known.specialties.includes(s.meta.specialty)) p.push(`${r.name} is not listed as a reviewer for ${s.meta.specialty}`)
  for (const k of ['name', 'role', 'registration', 'interests'] as const) if (!r[k]?.trim()) p.push(`review.json: ${k} is empty`)
  if (!day.test(r.date) || r.date > today) p.push('review.json: the date is missing or in the future')
  if (!day.test(r.reviewAgainBy) || r.reviewAgainBy <= today) p.push('the approval has run out. Review it again')
  return p
}

export const releaseProblems = (s: Story, reviewers: Reviewer[], today: string) => [...draftProblems(s), ...factCheckProblems(s), ...approvalProblems(s, reviewers, today)]
