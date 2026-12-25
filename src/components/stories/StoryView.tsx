import Markdown from 'react-markdown'
import Nina from '@/components/Nina'
import HowMany from './HowMany'
import type { Story } from '@/lib/storyRules'

const BASIS = { fictional: 'The people in this story are invented.', composite: 'The people in this story are composites. No one here is a real patient.', consented: 'This story is told with written consent.' }
const nice = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function StoryView({ story, draft }: { story: Story; draft?: boolean }) {
  const { meta, claims, sources, context, review } = story
  const n = (id: string) => claims.findIndex((c) => c.id === id) + 1
  const s = (id: string) => sources.findIndex((x) => x.id === id) + 1
  const linked = story.body.replace(/\[(c\d+)\]/g, (_, id) => `[${n(id)}](#${id})`)
  // A line that starts "> Nina:" is hers. Everything else is ordinary Markdown.
  const parts = linked.split(/^> Nina: (.+)$/m)

  return (
    <article>
      {draft && <p role="alert" className="mb-8 p-4 bg-sun text-[#2B1733] font-semibold">Draft on this computer only. No clinician has reviewed it. Do not use it for care.</p>}
      <p className="text-accent font-semibold">{meta.specialty}</p>
      <h1 className="mt-2 text-4xl sm:text-6xl leading-[1.05]">{meta.title}</h1>
      <p className="mt-5 text-xl text-muted">{meta.dek}</p>
      <p className="mt-6 pb-6 border-b border-border text-muted">{BASIS[meta.storyBasis]} {review && `Reviewed by ${review.name}, ${review.role}, on ${nice(review.date)}.`}</p>

      <div className="story mt-10">
        {parts.map((part, i) =>
          i % 2 ? <Nina key={i}>{part}</Nina> : (
            <Markdown key={i} components={{ a: ({ href, children }) => (href?.startsWith('#c') ? <sup><a href={href} aria-label={`Claim ${children}`}>{children}</a></sup> : <a href={href} className="underline">{children}</a>) }}>{part}</Markdown>
          ))}
        {meta.figure && <HowMany figure={meta.figure} source={n(meta.figure.claim)} />}
      </div>

      <section className="mt-14" aria-labelledby="before">
        <h2 id="before" className="text-3xl">Before you use this</h2>
        <p className="mt-4">{context.settings}</p>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          {([['It assumes you have', context.assumes], ['It may not apply to', context.mayNotApply]] as const).map(([t, items]) => (
            <div key={t}><h3 className="text-xl">{t}</h3><ul className="mt-2 list-disc pl-5 space-y-1.5">{items.map((x) => <li key={x}>{x}</li>)}</ul></div>
          ))}
        </div>
        <h3 className="mt-8 text-xl">Who could be left out</h3>
        <p className="mt-2">{context.equity}</p>
      </section>

      <section className="mt-14" aria-labelledby="claims">
        <h2 id="claims" className="text-3xl">Every claim, and where it comes from</h2>
        <ol className="mt-6 border-t border-border">
          {claims.map((c, i) => (
            <li key={c.id} id={c.id} className="py-5 border-b border-border grid grid-cols-[2rem_1fr]">
              <span className="font-display font-bold text-xl">{i + 1}</span>
              <div>
                <p>{c.text}</p>
                <p className="mt-2 text-muted">Applies to: {c.appliesTo}. {c.uncertainty}</p>
                <p className="mt-2 text-muted">{c.certainty === 'not graded' ? 'Certainty not graded by the source.' : `Certainty: ${c.certainty}.`}{' '}
                  {c.sources.map((x) => <a key={x.id} href={`#${x.id}`} className="mr-3 inline-block py-1 text-accent underline underline-offset-4">Source {s(x.id)}: {x.where}</a>)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14" aria-labelledby="sources">
        <h2 id="sources" className="text-3xl">Sources</h2>
        <ol className="mt-6 space-y-6">
          {sources.map((x, i) => (
            <li key={x.id} id={x.id} className="grid grid-cols-[2rem_1fr]">
              <span className="font-display font-bold text-xl">{i + 1}</span>
              <div>
                <p><a href={x.url} rel="noopener" className="font-semibold underline underline-offset-4 break-words">{x.title}</a></p>
                <p className="text-muted">{x.by}, {x.year}. {x.version}. We read the {x.read} on {nice(x.accessed)}.</p>
                <p className="mt-1">Limits: {x.limits}</p>
                <p className="text-muted">Funding and interests: {x.interests}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 border-t border-border pt-6 text-muted">
        <p>{meta.storyNote}</p>
        <p className="mt-2">Our interests: {meta.interests}</p>
        <p className="mt-2">Drafted {nice(meta.drafted)} with AI assistance. {review ? `Approved until ${nice(review.reviewAgainBy)}.` : 'Not reviewed.'} We check it again by {nice(meta.checkAgainBy)}, or sooner if a source changes.</p>
      </section>
    </article>
  )
}
