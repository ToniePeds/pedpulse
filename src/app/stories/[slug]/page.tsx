import Link from 'next/link'
import { notFound } from 'next/navigation'
import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import StoryView from '@/components/stories/StoryView'
import { draftStories, publishedStories } from '@/lib/stories'

export const dynamicParams = false
type Props = { params: Promise<{ slug: string }> }

const all = () => [...publishedStories(), ...draftStories()]
const find = async ({ params }: Props) => { const { slug } = await params; return all().find((s) => s.meta.slug === slug) }
export const generateStaticParams = () => all().map((s) => ({ slug: s.meta.slug }))

export async function generateMetadata(props: Props) {
  const s = await find(props)
  return s ? { title: s.meta.title, description: s.meta.dek } : { title: 'Story not found' }
}

export default async function StoryPage(props: Props) {
  const story = await find(props)
  if (!story) notFound()
  const live = publishedStories().some((s) => s.meta.slug === story.meta.slug)
  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper active="/stories" />
      <main id="content" className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <StoryView story={story} draft={!live} />
        <Link href="/stories" className="mt-10 inline-flex items-center min-h-11 font-semibold text-accent underline underline-offset-4">All evidence stories</Link>
      </main>
      <SiteFooter />
    </div>
  )
}
