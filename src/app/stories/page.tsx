import Link from 'next/link'
import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import Nina from '@/components/Nina'
import { draftStories, publishedStories } from '@/lib/stories'
import { roadmap } from '@/lib/roadmap'

export const metadata = { title: 'Evidence stories', description: 'How PedsPulse chooses, writes and checks stories about child health in places with few resources, and what is planned.' }

const STEPS = [
  ['Choose', 'We start with problems that kill or disable many children, can be prevented, and can be acted on with little.'],
  ['Search', 'We look for current guidelines, reviews and trials, write down where we looked, and check each paper for corrections and retractions.'],
  ['Weigh', 'Each claim is tied to a place in a source. We say who was studied, how sure the source is, and what it leaves open.'],
  ['Fit to place', 'We ask what a ward would need: staff, space, power, supplies, and who might be left out.'],
  ['Tell', 'A story carries the question. Its people are invented, combined from many, or told with written consent.'],
  ['Check', 'A second reader goes back to the sources and tests every claim without relying on the writer.'],
  ['Approve', 'A named clinician in that specialty reads it and signs. Until then it stays off this site.'],
]

export default function StoriesPage() {
  const live = publishedStories()
  const drafts = draftStories()
  const topics = roadmap()
  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper active="/stories" />
      <main id="content" className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <h1 className="text-4xl sm:text-6xl leading-[1.05]">Evidence stories</h1>
        <p className="mt-5 text-xl max-w-2xl">Each one starts on a ward with too little of something, asks what would help the child, and follows the evidence as far as it goes.</p>

        <section className="mt-12" aria-labelledby="read">
          <h2 id="read" className="text-3xl">Read</h2>
          {live.length === 0 && <p className="mt-3 text-lg max-w-2xl">No story is published yet. The first is being drafted, and it needs a named clinician&apos;s approval before it appears here.</p>}
          <ul className="mt-4">
            {[...live, ...drafts].map((s) => (
              <li key={s.meta.slug} className="border-t border-border py-5">
                <Link href={`/stories/${s.meta.slug}`} className="font-display text-2xl font-bold underline-offset-4 hover:underline">{s.meta.title}</Link>
                <p className="mt-1 text-muted">{drafts.includes(s) && 'Local draft, not reviewed. '}{s.meta.dek}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12"><Nina>Who checked this, and how would I know?</Nina></div>

        <section className="mt-12" aria-labelledby="made">
          <h2 id="made" className="text-3xl">How a story is made</h2>
          <ol className="mt-6 border-t border-border">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[2.5rem_11rem_1fr] gap-x-3 py-4 border-b border-border">
                <span className="font-display text-xl font-bold text-accent">{i + 1}</span>
                <span className="font-display text-xl font-bold">{t}</span>
                <span className="col-start-2 sm:col-start-3">{d}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-2xl text-muted">AI assistants help with steps 1 to 6. They cannot approve a story. Our older posts, episodes and practice pages were made before this process and have not been through it.</p>
        </section>

        <section className="mt-16" aria-labelledby="next">
          <h2 id="next" className="text-3xl">What we plan to cover</h2>
          <p className="mt-3 max-w-2xl text-lg">This is a plan. We do not cover these specialties yet, and the order can change with the evidence and with who can review.</p>
          <ul className="mt-6 border-t border-border">
            {topics.map((t) => (
              <li key={t.question} className="grid gap-x-6 gap-y-1 py-4 border-b border-border sm:grid-cols-[11rem_1fr_6rem]">
                <span className="text-muted">{t.specialty}</span>
                <span><span className="block text-lg font-semibold leading-snug">{t.question}</span><span className="block mt-1 text-muted">{t.constraint}</span></span>
                <span className="sm:text-right font-semibold capitalize">{t.status}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
