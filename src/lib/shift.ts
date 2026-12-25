/* ----------------------------------------------------------------
   lib/shift.ts
   Pure logic for the Shift board: a generic list of ward jobs.

   Privacy by design: there is no patient, bed, note or free-text
   field. Saved data holds only a job code from JOBS, a time and a
   tick. parseBoard() drops everything else, so nothing typed or
   pasted into storage by other code can come back to the screen.
   Do not add free text here without a privacy review.
---------------------------------------------------------------- */

export type JobCode = keyof typeof JOBS
export type Task = { id: string; job: JobCode; due: number | null; done: boolean }
export type Board = { version: 1; startedAt: number; tasks: Task[] }

/** Team and equipment jobs only. No treatment, no doses, nothing about one patient. */
export const JOBS = {
  handover_in: { group: 'Start of shift', text: 'Attend shift handover' },
  meet_team: { group: 'Start of shift', text: 'Agree who is on and how to reach them' },
  senior_number: { group: 'Start of shift', text: 'Confirm the senior on call and their number' },
  trolley: { group: 'Start of shift', text: 'Check the emergency trolley' },
  oxygen: { group: 'Start of shift', text: 'Check oxygen supply and spare cylinder' },
  suction: { group: 'Start of shift', text: 'Check suction works' },
  power: { group: 'Start of shift', text: 'Check torch, power and backup' },
  round: { group: 'Through the night', text: 'Do a general ward walk-round' },
  results: { group: 'Through the night', text: 'Look for new results in the hospital system' },
  charts: { group: 'Through the night', text: 'Catch up on notes and charts' },
  stock: { group: 'Through the night', text: 'Restock what we used' },
  team_check: { group: 'Through the night', text: 'Check in with the nurses' },
  break: { group: 'Look after yourself', text: 'Eat, drink, sit down' },
  swap: { group: 'Look after yourself', text: 'Swap breaks with a colleague' },
  handover_prep: { group: 'End of shift', text: 'Fill in the hospital handover form' },
  handover_out: { group: 'End of shift', text: 'Attend end-of-shift handover' },
  report_faults: { group: 'End of shift', text: 'Report broken or missing equipment' },
} as const

export const STARTER: JobCode[] = ['handover_in', 'senior_number', 'trolley', 'oxygen', 'suction']
export const GROUPS = [...new Set(Object.values(JOBS).map((j) => j.group))]
export const jobsIn = (group: string) =>
  (Object.keys(JOBS) as JobCode[]).filter((c) => JOBS[c].group === group)

export const STORAGE_KEY = 'pedspulse-shift-v1'
export const EXPIRES_MS = 24 * 60 * 60 * 1000
export const MAX_TASKS = 60
const MIN = 60_000

export const emptyBoard = (now: number): Board => ({ version: 1, startedAt: now, tasks: [] })

export function parseBoard(raw: string | null, now: number): Board | null {
  if (!raw) return null
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch {
    return null
  }
  if (!d || typeof d !== 'object') return null
  const { version, startedAt, tasks } = d as Record<string, unknown>
  if (version !== 1 || typeof startedAt !== 'number' || !Array.isArray(tasks)) return null
  if (now - startedAt >= EXPIRES_MS || startedAt > now + MIN) return null
  const clean: Task[] = []
  for (const t of tasks.slice(0, MAX_TASKS)) {
    if (!t || typeof t !== 'object') continue
    const { job, due, done } = t as Record<string, unknown>
    if (typeof job !== 'string' || !Object.hasOwn(JOBS, job)) continue
    clean.push({
      id: `t${clean.length}`,
      job: job as JobCode,
      due: typeof due === 'number' && Number.isFinite(due) ? due : null,
      done: done === true,
    })
  }
  return { version: 1, startedAt, tasks: clean }
}

export function addJob(board: Board, job: JobCode, due: number | null): Board {
  if (board.tasks.length >= MAX_TASKS) return board
  const next = board.tasks.reduce((n, t) => Math.max(n, Number(t.id.slice(1)) + 1), 0)
  return { ...board, tasks: [...board.tasks, { id: `t${next}`, job, due, done: false }] }
}

/** Open jobs first: earliest due at the top, undated after dated, finished last. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (a.due === b.due) return 0
    if (a.due === null) return 1
    if (b.due === null) return -1
    return a.due - b.due
  })
}

export const isOverdue = (t: Task, now: number) => !t.done && t.due !== null && t.due < now

/** Next time the clock shows "HH:MM". A time already past means tomorrow. */
export function nextClockTime(hhmm: string, now: number): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  const d = new Date(now)
  d.setHours(h, min, 0, 0)
  if (d.getTime() <= now) d.setDate(d.getDate() + 1)
  return d.getTime()
}

export function clock(ms: number): string {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function span(ms: number): string {
  const mins = Math.max(1, Math.round(ms / MIN))
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function dueLabel(t: Task, now: number): string {
  if (t.due === null) return 'No time set'
  const diff = t.due - now
  return diff < 0 ? `${clock(t.due)}, ${span(-diff)} late` : `${clock(t.due)}, in ${span(diff)}`
}
