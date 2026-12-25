import Link from 'next/link'
import Image from 'next/image'
import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import NewsletterForm from '@/components/NewsletterForm'
import { supabase } from '@/lib/supabaseClient'
import { library, plural, type Row } from '@/lib/library'
import { publishedStories } from '@/lib/stories'
import { roadmap } from '@/lib/roadmap'

export const revalidate = 60

type LatestEpisode = { slug: string; title: string; summary_md: string | null; cover_image_url: string | null; duration: string | null }
type LivePost = { id: string; slug: string; title: string; excerpt: string | null; cover_image_url: string | null; reading_time_min: number | null }

export default async function HomePage() {
  const [episodeRes, postsRes, toolsRes] = await Promise.all([
    supabase.from('episodes').select('slug, title, summary_md, cover_image_url, duration', { count: 'exact' }).order('published_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('posts').select('id, slug, title, excerpt, cover_image_url, reading_time_min', { count: 'exact' }).eq('status', 'published').order('published_at', { ascending: false }).limit(3),
    supabase.from('tools').select('slug, title, description, tag, icon').eq('status', 'published').order('created_at', { ascending: false }),
  ])
  const episode = episodeRes.data as LatestEpisode | null
  const posts = (postsRes.data as LivePost[] | null) ?? []
  const entries = library((toolsRes.data as Row[] | null) ?? [])
  const practice = entries.filter((e) => e.kind === 'practice')
  const guides = entries.filter((e) => e.kind === 'guide')
  const cards = [
    ...posts.slice(0, episode ? 2 : 3).map((p) => ({ href: `/blog/${p.slug}`, title: p.title, image: p.cover_image_url, label: ['Blog', p.reading_time_min && `${p.reading_time_min} min read`].filter(Boolean).join(', ') })),
    ...(episode ? [{ href: `/episodes/${episode.slug}`, title: episode.title, image: episode.cover_image_url, label: 'Episode' }] : []),
  ]
  const stories = publishedStories()
  const topics = roadmap()
  // Real totals only. If the database cannot be read, the line is left out.
  const loaded = !toolsRes.error && !episodeRes.error && !postsRes.error
  const counts = `${plural(entries.length, 'practice set or guide', 'practice sets and guides')}, ${plural(episodeRes.count ?? 0, 'episode')} and ${plural(postsRes.count ?? 0, 'blog post')}`

  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper />
      <main id="content">
        <section>
          <div className="bg-lilac">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.25fr_1fr] gap-x-10 items-end">
              <div className="pt-12 pb-10 sm:pt-20 lg:pb-24 self-center">
                <h1 className="text-[2.7rem] sm:text-6xl xl:text-7xl leading-[1.02]">What helps a sick child when the ward has little?</h1>
                <p className="mt-6 text-xl max-w-xl leading-relaxed">Child health evidence for places with few beds, few staff and few supplies. Told as stories, checked claim by claim.</p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link href="/stories" className="inline-flex items-center justify-center min-h-12 px-7 btn-primary font-semibold rounded-xl hover:brightness-110">See how a story is made</Link>
                  <Link href="/tools" className="inline-flex items-center justify-center min-h-12 px-7 font-semibold rounded-xl ring-2 ring-[var(--color-foreground)] hover:bg-base">Practise for exams</Link>
                </div>
              </div>
              <Image src="/nina/nina.webp" alt="Nina, a cartoon girl with round plum glasses, two hair puffs and a lilac hoodie, pointing up with a question" width={900} height={900} priority sizes="(max-width: 1024px) 80vw, 520px" className="w-[78%] max-w-sm lg:max-w-none lg:w-full mx-auto block" />
            </div>
          </div>
          <div aria-hidden className="cloth" />
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-[1fr_1.4fr] gap-10">
          <div>
            <h2 className="text-3xl sm:text-4xl">Evidence stories</h2>
            <p className="mt-4 text-lg">{stories.length ? 'Read the newest, or see what is planned.' : 'The first is being drafted. A story appears here only after a named clinician has read it and signed.'}</p>
            <div className="mt-6 flex items-center gap-4">
              <Image src="/nina/head.webp" alt="" width={72} height={72} className="w-18 h-18 shrink-0 rounded-full object-cover object-[50%_20%] bg-mint" />
              <p className="text-lg leading-snug"><span className="font-semibold">I&apos;m Nina.</span> I ask the questions a new doctor might be shy to ask. The sources answer them.</p>
            </div>
          </div>
          <div>
            <h3 className="text-xl">{stories.length ? 'Newest' : 'Next on the list'}</h3>
            <ul className="mt-3 border-t border-border">
              {stories.length
                ? stories.slice(0, 4).map((s) => <li key={s.meta.slug} className="border-b border-border py-4"><Link href={`/stories/${s.meta.slug}`} className="text-lg font-semibold underline-offset-4 hover:underline">{s.meta.title}</Link><p className="text-muted">{s.meta.dek}</p></li>)
                : topics.slice(0, 4).map((x) => <li key={x.question} className="border-b border-border py-4 grid sm:grid-cols-[1fr_auto] gap-x-6"><span className="text-lg font-semibold leading-snug">{x.question}</span><span className="text-muted capitalize">{x.status}</span></li>)}
            </ul>
            <Link href="/stories" className="mt-3 inline-flex items-center min-h-11 font-semibold text-accent underline underline-offset-4">See the whole plan</Link>
          </div>
        </section>

        <section className="bg-base-alt">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-3xl sm:text-4xl">Practise for exams</h2>
            <p className="mt-3 text-lg max-w-2xl">MCQs, essay cases, OSCE stations and guides for pediatrics residents. {loaded && `${counts}. `}Free, no account. For study, not for prescribing.</p>
            <ul className="mt-8 grid gap-x-10 md:grid-cols-2">
              {[...practice, ...guides].slice(0, 8).map((e) => (
                <li key={e.slug} className="border-t border-border-hover">
                  <Link href={e.href} className="group block py-4">
                    <span className="block text-lg font-semibold group-hover:underline underline-offset-4">{e.title}</span>
                    <span className="block text-muted">{e.format ?? e.topic}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/tools" className="mt-4 inline-flex items-center min-h-11 font-semibold text-accent underline underline-offset-4">See all {entries.length}</Link>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-3xl sm:text-4xl">Read and listen</h2>
          <p className="mt-3 text-lg max-w-2xl">Older posts and episodes. They were made before our evidence process, and no clinical review is recorded.</p>
          {cards.length === 0 ? (
            <p className="mt-8 text-lg">{postsRes.error ? 'Posts could not load. Check your connection and refresh.' : 'The next post is being written.'}</p>
          ) : (
            <ul className="mt-8 grid gap-10 md:grid-cols-3">
              {cards.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="group block">
                    {c.image && <span className="relative block aspect-[16/10] mb-4"><Image src={c.image} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" /></span>}
                    <span className="block text-muted">{c.label}</span>
                    <span className="block mt-1 font-display text-2xl font-bold leading-tight group-hover:underline underline-offset-4 decoration-2">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="newsletter" className="border-t border-border"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-x-16 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl">Hear when something new is ready</h2>
            <p className="mt-3 mb-6 text-lg">Leave your email to hear about new stories, practice pages and episodes.</p>
          </div>
          <NewsletterForm />
        </div></section>
      </main>
      <SiteFooter />
    </div>
  )
}
