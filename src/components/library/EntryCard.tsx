import Link from 'next/link'
import type { Entry } from '@/lib/library'

export default function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Link href={entry.href} className="group h-full block border-t-2 border-border-hover pt-4 pb-6">
      <span className="min-w-0">
        <span className="block text-sm text-muted">{entry.topic}</span>
        <span className="block mt-0.5 font-display text-xl font-bold leading-snug group-hover:underline underline-offset-4">{entry.title}</span>
        {entry.format && <span className="block mt-1 font-semibold text-accent">{entry.format}</span>}
        {entry.description && <span className="block mt-2 text-muted">{entry.description}</span>}
      </span>
    </Link>
  )
}
