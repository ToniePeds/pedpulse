import type { Meta } from '@/lib/storyRules'

/** One hundred squares a row, so a percentage can be counted. The numbers are written out beside it. */
export default function HowMany({ figure, source }: { figure: NonNullable<Meta['figure']>; source: number }) {
  return (
    <figure className="font-sans border-y border-border py-6">
      <figcaption className="text-lg font-semibold">Out of every 100, how many {figure.unit.replace(/^of every 100 /, '')}</figcaption>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        {figure.rows.map((r) => (
          <div key={r.label}>
            <p><span className="font-display text-4xl font-bold">{r.value}</span> <span className="text-muted">{r.label}</span></p>
            <div aria-hidden className="mt-3 grid grid-cols-20 gap-[3px]">
              {Array.from({ length: 100 }, (_, i) => (
                <span key={i} title={`${r.label}: ${r.value} of 100`} className={`aspect-square rounded-[2px] ${i < r.value ? 'bg-[var(--color-accent)]' : 'bg-surface-hover'}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">{figure.note} <a href={`#${figure.claim}`} className="underline underline-offset-4">Claim {source}</a></p>
    </figure>
  )
}
