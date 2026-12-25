import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { draftProblems, releaseProblems, storyHash } from '../src/lib/storyRules.ts'

const today = '2026-12-25'
const make = (change = () => {}) => {
  const s = {
    meta: { slug: 'test', title: 'T', dek: 'D', specialty: 'Newborn care', audience: 'A', storyBasis: 'fictional', storyNote: 'Invented.', drafted: today, checkAgainBy: '2027-06-01', updateTriggers: ['x'], interests: 'None' },
    body: 'A ward at night.\n\nOne trial found 5% fewer. [c1]\n',
    sources: [{ id: 's1', kind: 'trial', title: 'T', by: 'B', year: 2020, version: 'v', url: 'https://example.org', accessed: today, read: 'abstract', population: 'P', findings: 'F', limits: 'L', certainty: 'C', interests: 'None' }],
    claims: [{ id: 'c1', text: 'X', sources: [{ id: 's1', where: 'Abstract' }], certainty: 'not graded', appliesTo: 'P', uncertainty: 'U' }],
    context: { settings: 'S', assumes: ['a'], mayNotApply: ['b'], askLocally: ['c'], equity: 'E' },
  }
  const reviewers = [{ name: 'Test Reviewer', role: 'Test', registration: 'TEST-0', specialties: ['Newborn care'] }]
  s.factcheck = { hash: storyHash(s), checkedBy: 'x', date: today, verdicts: [{ claim: 'c1', verdict: 'supported', note: '' }], unmarked: [], result: 'pass' }
  s.review = { hash: storyHash(s), decision: 'approved', name: 'Test Reviewer', role: 'Test', registration: 'TEST-0', date: today, reviewAgainBy: '2027-12-01', interests: 'None', comments: '' }
  change(s, reviewers)
  return releaseProblems(s, reviewers, today)
}
const refuses = (name, change, words) => test(`refuses ${name}`, () => assert.match(make(change).join('\n'), words))

test('passes a complete, checked and signed story', () => assert.deepEqual(make(), []))
refuses('a story nobody signed', (s) => delete s.review, /no clinician has reviewed/)
refuses('a story edited after signing', (s) => { s.body += 'More.' }, /changed after it was approved/)
refuses('a source edited after signing', (s) => { s.sources[0].findings = 'Other' }, /changed after it was approved/)
refuses('a reviewer who is not listed', (_, r) => { r.length = 0 }, /not in content\/reviewers/)
refuses('a reviewer from another specialty', (_, r) => { r[0].specialties = ['Oncology'] }, /not listed as a reviewer for/)
refuses('an approval that has run out', (s) => { s.review.reviewAgainBy = '2026-12-01' }, /run out/)
refuses('a review that asked for changes', (s) => { s.review.decision = 'changes needed' }, /asked for changes/)
refuses('a failed fact-check', (s) => { s.factcheck.result = 'fail' }, /did not pass/)
refuses('an overstated claim', (s) => { s.factcheck.verdicts[0].verdict = 'overstated' }, /overstated/)
refuses('a number with no claim', (s) => { s.body = 'About 40% died. A trial found it. [c1]' }, /no claim marker/)
refuses('a dose', (s) => { s.body += 'Give 10 mg/kg.' }, /a dose appears/)
refuses('a hospital number', (s) => { s.body += 'MRN 12345' }, /hospital, file or bed number/)
refuses('consent with no record of it', (s) => { s.meta.storyBasis = 'consented' }, /consentRecord/)

test('the empty templates are not ready', () => {
  const t = (f) => JSON.parse(fs.readFileSync(`content/templates/${f}.json`, 'utf8'))
  assert.ok(draftProblems({ meta: t('story'), body: '', sources: t('sources').sources, claims: t('claims').claims, context: t('context') }).length > 0)
})
test('no reviewer is invented, and drafts stay out of git', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync('content/reviewers.json', 'utf8')).reviewers, [])
  assert.match(fs.readFileSync('.gitignore', 'utf8'), /^\/content\/drafts\/$/m)
})
test('the roadmap uses only the four honest statuses, and says published only for a story that is there', () => {
  for (const t of JSON.parse(fs.readFileSync('content/roadmap.json', 'utf8')).topics) {
    assert.ok(['planned', 'drafting', 'in review', 'published'].includes(t.status))
    if (t.status === 'published') assert.ok(fs.existsSync('content/stories') && fs.readdirSync('content/stories').length > 0)
  }
})
