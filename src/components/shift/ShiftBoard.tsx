'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  addJob, dueLabel, emptyBoard, GROUPS, isOverdue, JOBS, jobsIn, nextClockTime, parseBoard,
  sortTasks, STARTER, STORAGE_KEY, type Board, type JobCode,
} from '@/lib/shift'

const QUICK = [
  { label: 'No time', mins: null },
  { label: '30 min', mins: 30 },
  { label: '1 h', mins: 60 },
  { label: '2 h', mins: 120 },
  { label: '4 h', mins: 240 },
] as const

const chip = 'min-h-11 px-4 rounded-full text-sm font-semibold ring-1 transition-colors'
const quiet = `${chip} ring-border-hover bg-surface hover:bg-surface-hover text-foreground`

export default function ShiftBoard() {
  const [board, setBoard] = useState<Board | null>(null)
  const [now, setNow] = useState(0)
  const [when, setWhen] = useState<number | null>(null)
  const [at, setAt] = useState('')
  const [saved, setSaved] = useState(true)
  const [confirmErase, setConfirmErase] = useState(false)
  const [said, setSaid] = useState('')

  const load = useCallback(() => {
    const t = Date.now()
    let found: Board | null = null
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      found = parseBoard(raw, t)
      if (raw && !found) localStorage.removeItem(STORAGE_KEY) // expired or unreadable
    } catch {
      setSaved(false)
    }
    setNow(t)
    setBoard(found ?? emptyBoard(t))
  }, [])

  useEffect(() => {
    load()
    const tick = setInterval(() => setNow(Date.now()), 20_000)
    const other = (e: StorageEvent) => e.key === STORAGE_KEY && load()
    const back = () => document.visibilityState === 'visible' && load()
    window.addEventListener('storage', other)
    document.addEventListener('visibilitychange', back)
    return () => {
      clearInterval(tick)
      window.removeEventListener('storage', other)
      document.removeEventListener('visibilitychange', back)
    }
  }, [load])

  const save = (next: Board, message: string) => {
    setBoard(next)
    setSaid(message)
    setNow(Date.now())
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  const erase = () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* nothing was stored */
    }
    setBoard(emptyBoard(Date.now()))
    setConfirmErase(false)
    setSaid('Board erased from this browser.')
  }

  if (!board) return <p className="text-muted py-10" role="status">Opening your board…</p>

  const base = board.tasks.length ? board : emptyBoard(Date.now())
  const dueFor = () => (at ? nextClockTime(at, Date.now()) : when === null ? null : Date.now() + when * 60_000)
  const add = (job: JobCode) => {
    save(addJob(base, job, dueFor()), `Added: ${JOBS[job].text}.`)
  }
  const tasks = sortTasks(board.tasks)
  const open = tasks.filter((t) => !t.done)
  const late = open.filter((t) => isOverdue(t, now)).length

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] items-start">
      <p className="sr-only" role="status" aria-live="polite">{said}</p>

      <section aria-labelledby="jobs-h" className="rounded-2xl bg-card ring-1 ring-border-hover p-4 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="jobs-h" className="text-xl font-bold">Your tasks</h2>
          <p className={late ? 'text-sm font-bold text-late' : 'text-sm text-muted'}>
            {open.length} open{late ? `, ${late} late` : ''}
          </p>
        </div>
        {!saved && (
          <p role="alert" className="mt-3 text-sm text-late font-semibold">
            This browser is not saving the board. It will disappear when you close the page.
          </p>
        )}

        {tasks.length === 0 ? (
          <div className="mt-5">
            <p className="text-muted">No tasks yet. Add five common start-of-shift checks, or pick your own below.</p>
            <button
              className="mt-4 min-h-12 px-6 rounded-xl btn-primary font-bold"
              onClick={() => save(STARTER.reduce((b, j) => addJob(b, j, null), emptyBoard(Date.now())), 'Five start-of-shift checks added.')}
            >
              Add five start-of-shift checks
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--color-border-hover)]">
            {tasks.map((t) => {
              const isLate = isOverdue(t, now)
              const text = JOBS[t.job].text
              const edit = (patch: Partial<typeof t>, msg: string) =>
                save({ ...board, tasks: board.tasks.map((x) => (x.id === t.id ? { ...x, ...patch } : x)) }, msg)
              return (
                <li key={t.id} className="py-3 flex items-center gap-3">
                  <button
                    role="checkbox"
                    aria-checked={t.done}
                    aria-label={text}
                    onClick={() => edit({ done: !t.done }, t.done ? `Reopened: ${text}.` : `Done: ${text}.`)}
                    className="shrink-0 w-11 h-11 grid place-items-center rounded-lg hover:bg-surface-hover"
                  >
                    <span className={`w-6 h-6 rounded-md grid place-items-center text-sm font-bold border-2 ${t.done ? 'btn-primary border-transparent' : isLate ? 'border-[var(--color-late)]' : 'border-[var(--color-muted)]'}`}>
                      {t.done ? '✓' : ''}
                    </span>
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={t.done ? 'text-muted line-through' : 'font-semibold'}>{text}</p>
                    {!t.done && (
                      <p className={`text-sm tabular-nums ${isLate ? 'text-late font-bold' : 'text-muted'}`}>{dueLabel(t, now)}</p>
                    )}
                  </div>
                  {t.done ? (
                    <button
                      className="min-h-11 px-3 rounded-lg text-sm text-muted hover:bg-surface-hover"
                      aria-label={`Remove ${text}`}
                      onClick={() => save({ ...board, tasks: board.tasks.filter((x) => x.id !== t.id) }, `Removed: ${text}.`)}
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      className="min-h-11 px-3 rounded-lg text-sm font-semibold text-accent hover:bg-surface-hover whitespace-nowrap"
                      aria-label={`Move ${text} 30 minutes later`}
                      onClick={() => edit({ due: Math.max(t.due ?? 0, Date.now()) + 30 * 60_000 }, `Moved ${text} 30 minutes later.`)}
                    >
                      +30 min
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">This page never sounds an alarm or sends a notification. You have to look at it.</p>
      </section>

      <section aria-labelledby="add-h">
        <h2 id="add-h" className="text-xl font-bold">Add a task</h2>
        <fieldset className="mt-3">
          <legend className="text-sm text-muted">Due in</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK.map((q) => {
              const on = !at && when === q.mins
              return (
                <button key={q.label} aria-pressed={on} onClick={() => { setWhen(q.mins); setAt('') }} className={on ? `${chip} btn-primary ring-transparent` : quiet}>
                  {q.label}
                </button>
              )
            })}
            <label className="flex items-center gap-2 text-sm text-muted">
              or at
              <input type="time" value={at} onChange={(e) => setAt(e.target.value)} className="min-h-11 px-3 rounded-lg bg-surface border border-[var(--color-border-hover)] text-foreground" />
            </label>
          </div>
        </fieldset>
        {GROUPS.map((g) => (
          <div key={g} className="mt-5">
            <h3 className="text-sm font-semibold text-muted">{g}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {jobsIn(g).map((j) => (
                <button key={j} onClick={() => add(j)} className={`${quiet} text-left`}>
                  <span aria-hidden className="text-accent mr-1.5">+</span>
                  {JOBS[j].text}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="mt-8 rounded-2xl bg-surface ring-1 ring-border-hover p-5 text-sm">
          <h3 className="font-bold text-base">What this board keeps</h3>
          <p className="mt-2 text-muted">
            Only the tasks you pick, their times and your ticks. They are saved in this browser, unencrypted, and are not sent to PedsPulse. They are
            cleared the first time the board is opened after 24 hours. Anyone using this browser can see the board.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {confirmErase ? (
              <>
                <button className={`${chip} bg-[var(--color-late)] text-[var(--color-base)] ring-transparent`} onClick={erase}>Yes, erase it</button>
                <button className={quiet} onClick={() => setConfirmErase(false)}>Keep it</button>
              </>
            ) : (
              <button className={quiet} onClick={() => setConfirmErase(true)}>Erase this board</button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
