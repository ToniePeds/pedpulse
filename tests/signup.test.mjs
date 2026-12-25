import test from 'node:test'
import assert from 'node:assert/strict'
import { signUp } from '../src/lib/signup.ts'
const run = async (saveError, mail) => {
  const mails = []
  const r = await signUp('  Me@Example.COM ', {
    save: async (e) => { assert.equal(e, 'me@example.com'); return { error: saveError } },
    sendWelcome: async (e) => { mails.push(e); if (mail instanceof Error) throw mail; return mail },
  })
  return { r, mails: mails.length }
}
test('says an email was sent only when the service reports success', async () => {
  assert.deepEqual(await run(null, { data: { success: true }, error: null }), { r: { ok: true, emailed: true }, mails: 1 })
  for (const bad of [{ data: null, error: new Error('500') }, { data: {}, error: null }, { data: { success: true }, error: 'x' }, new Error('offline')])
    assert.deepEqual((await run(null, bad)).r, { ok: true, emailed: false })
})
test('a refused save is reported as a failure and sends no email', async () => {
  assert.deepEqual(await run({ code: '42501' }, { data: { success: true }, error: null }), { r: { ok: false }, mails: 0 })
})
test('an address already on the list gets no second email', async () => {
  assert.deepEqual(await run({ code: '23505' }, { data: { success: true }, error: null }), { r: { ok: true, emailed: false }, mails: 0 })
})
