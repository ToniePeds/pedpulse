'use client'

import { useState } from 'react'
import { matches, type Entry } from '@/lib/library'
import EntryCard from './EntryCard'

const chip = 'inline-flex items-center min-h-11 px-4 rounded-xl font-semibold transition'

export default function Library({ entries }: { entries: Entry[] }) {
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState<string | null>(null)
  const topics = [...new Set(entries.map((e) => e.topic))].sort()
  const found = entries.filter((e) => (!topic || e.topic === topic) && matches(e, q))
  const groups = [
    { title: 'Exam practice', note: 'Questions and cases with answers', items: found.filter((e) => e.kind === 'practice') },
    { title: 'Learn a topic', note: 'Interactive guides', items: found.filter((e) => e.kind === 'guide') },
  ].filter((g) => g.items.length)

  return (
    <>
      <label htmlFor="library-search" className="block font-semibold">Find a topic</label>
      <input
        id="library-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kawasaki, neonatal, OSCE"
        className="mt-2 w-full max-w-md min-h-12 px-4 rounded-xl bg-surface border border-[var(--color-border-hover)] text-foreground placeholder:text-muted"
      />
      <div role="group" aria-label="Filter by topic" className="mt-4 flex flex-wrap gap-2">
        {[null, ...topics].map((t) => (
          <button key={t ?? 'all'} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}
            className={`${chip} ${topic === t ? 'btn-primary' : 'bg-surface ring-1 ring-border-hover hover:bg-surface-hover'}`}>
            {t ?? 'All topics'}
          </button>
        ))}
      </div>
      <p role="status" className="mt-6 text-muted">{found.length === 0 ? 'Nothing matches. Try one word, or choose All topics.' : `${found.length} of ${entries.length} shown`}</p>
      {groups.map((g) => (
        <section key={g.title} className="mt-8">
          <h2 className="text-3xl">{g.title}</h2>
          <p className="text-muted">{g.note}</p>
          <ul className="mt-5 grid gap-x-10 md:grid-cols-2">
            {g.items.map((e) => <li key={e.slug}><EntryCard entry={e} /></li>)}
          </ul>
        </section>
      ))}
    </>
  )
}
