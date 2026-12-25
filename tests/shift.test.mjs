import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as s from '../src/lib/shift.ts'

const at = (h, m = 0) => new Date(2026, 0, 10, h, m).getTime()
const task = (o) => ({ id: 't0', job: 'round', due: null, done: false, ...o })

test('jobs: earliest due first, undated next, finished last', () => {
  const ids = s.sortTasks([task({ id: 'done', due: 1, done: true }), task({ id: 'none' }), task({ id: 'late', due: 5 }), task({ id: 'soon', due: 9 })]).map((t) => t.id)
  assert.deepEqual(ids, ['late', 'soon', 'none', 'done'])
})
test('a clock time rolls past midnight', () => {
  assert.equal(s.nextClockTime('02:30', at(23)), new Date(2026, 0, 11, 2, 30).getTime())
  assert.equal(s.nextClockTime('23:30', at(23)), at(23, 30))
  assert.equal(s.nextClockTime('23:00', at(23)), new Date(2026, 0, 11, 23).getTime())
  for (const bad of ['', '24:00', '12:60', 'abc']) assert.equal(s.nextClockTime(bad, at(1)), null)
})
test('due labels say late or how long is left', () => {
  assert.equal(s.dueLabel(task({ due: at(2) }), at(2, 10)), '02:00, 10 min late')
  assert.equal(s.dueLabel(task({ due: at(4, 30) }), at(2)), '04:30, in 2 h 30 min')
  assert.equal(s.isOverdue(task({ due: at(1), done: true }), at(2)), false)
})
test('adding keeps ids unique and stops at the limit', () => {
  let b = s.emptyBoard(1)
  for (let i = 0; i < s.MAX_TASKS + 5; i++) b = s.addJob(b, 'round', null)
  assert.equal(b.tasks.length, s.MAX_TASKS)
  assert.equal(new Set(b.tasks.map((t) => t.id)).size, s.MAX_TASKS)
})
test('a board survives saving, and bad data never crashes', () => {
  const b = s.addJob(s.addJob(s.emptyBoard(at(1)), 'oxygen', at(2)), 'break', null)
  assert.deepEqual(s.parseBoard(JSON.stringify(b), at(3)), b)
  for (const bad of [null, '', '{', '[]', 'null', '{"version":2}', '{"version":1,"startedAt":1,"tasks":{}}'])
    assert.equal(s.parseBoard(bad, at(1)), null)
})
test('PRIVACY: unknown jobs and any extra text are dropped on load', () => {
  const raw = JSON.stringify({ version: 1, startedAt: at(1), name: 'SECRET', patients: [{ bed: 'SECRET' }],
    tasks: [{ id: 'SECRET', job: 'round', due: null, done: false, text: 'SECRET' }, { job: 'SECRET' }, { job: 'toString' }, null] })
  const b = s.parseBoard(raw, at(2))
  assert.equal(b.tasks.length, 1)
  assert.doesNotMatch(JSON.stringify(b), /SECRET/)
})
test('PRIVACY: a board expires after 24 hours', () => {
  const raw = JSON.stringify(s.emptyBoard(at(1)))
  assert.ok(s.parseBoard(raw, at(1) + s.EXPIRES_MS - 1))
  assert.equal(s.parseBoard(raw, at(1) + s.EXPIRES_MS), null)
})
test('PRIVACY: the board screen has no text entry and no network call', () => {
  const src = readFileSync(new URL('../src/components/shift/ShiftBoard.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /<textarea|contentEditable|type="(text|search|email|tel|number)"|fetch\(|supabase|sendBeacon|XMLHttpRequest|WebSocket/i)
  assert.deepEqual([...src.matchAll(/<input[^>]*type="(\w+)"/g)].map((m) => m[1]), ['time'])
  assert.equal((src.match(/<input/g) ?? []).length, 1)
})
test('job list holds no doses or patient wording', () => {
  assert.doesNotMatch(JSON.stringify(s.JOBS), /\d|\bmg\b|\bdose|patient|child|bed\b/i)
})
