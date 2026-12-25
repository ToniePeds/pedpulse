import test from 'node:test'
import assert from 'node:assert/strict'
import { library, plural, matches } from '../src/lib/library.ts'
const row = (slug, extra = {}) => ({ slug, title: slug, description: null, tag: null, icon: null, ...extra })

test('a tool in the database is not listed a second time', () => {
  const slugs = library(['kawasaki', 'type-1-diabetes', 'ped-vent-quiz', 'ventilator-waveforms-pediatrics'].map((s) => row(s))).map((e) => e.slug)
  assert.equal(slugs.length, 6)
  assert.deepEqual(slugs.slice(-2), ['sle_medications_pathogenesis', 'vasculitis_vessel_size'])
})
test('all six built-in tools show when the database gives nothing', () => assert.equal(library([]).length, 6))
test('database words win over the fallback description', () => {
  assert.equal(library([row('cns-localization', { description: 'Mine' })])[0].description, 'Mine')
  assert.match(library([row('cns-localization')])[0].description, /lesion/)
})
test('counts read naturally', () => {
  assert.equal(plural(1, 'episode'), '1 episode')
  assert.equal(plural(0, 'blog post'), '0 blog posts')
})
test('search needs every word', () => {
  const [e] = library([row('pediatrics-hiv-quiz', { title: 'Pediatrics HIV quiz', tag: 'Infectious' })])
  assert.ok(matches(e, 'hiv infectious') && matches(e, '') && !matches(e, 'hiv cardiology'))
})
