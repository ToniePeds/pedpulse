/* ----------------------------------------------------------------
   app/blog/page.tsx
   Public blog index — published posts only. Server component, ISR.
---------------------------------------------------------------- */
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '@/lib/supabaseClient'
import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import LegacyNote from '@/components/LegacyNote'

export const revalidate = 60

type PostCard = {
  id: string
  slug: string
  title: string
  subtitle: string | null
  excerpt: string | null
  tag: string | null
  cover_image_url: string | null
  reading_time_min: number | null
  published_at: string | null
}

export const metadata = {
  title: 'Blog',
  description: 'Longer reads on child health, written for parents.',
}

export default async function BlogIndexPage() {
  const { data, error } = await supabase
    .from('posts')
    .select('id, slug, title, subtitle, excerpt, tag, cover_image_url, reading_time_min, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  const posts: PostCard[] = (data as PostCard[] | null) ?? []

  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper active="/blog" />

      <main id="content" className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full">
        <h1 className="text-4xl sm:text-6xl leading-[1.05]">Blog</h1>
        <p className="mt-5 mb-6 text-xl max-w-2xl">Longer reads on child health, written for parents.</p>
        <LegacyNote what="These posts" forParents />
        {posts.length === 0 ? (
          <p className="mt-10 text-lg">{error ? 'Posts could not load. Check your connection and refresh.' : 'The first post is being written.'}</p>
        ) : (
          <ul className="mt-10 border-t border-border">{posts.map((p) => <PostPreview key={p.id} post={p} />)}</ul>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

function PostPreview({ post }: { post: PostCard }) {
  return (
    <li className="border-b border-border">
      <Link href={`/blog/${post.slug}`} className="group grid gap-x-8 gap-y-4 py-8 sm:grid-cols-[1fr_15rem]">
        <span>
          <span className="block font-display text-2xl sm:text-3xl font-bold leading-tight group-hover:underline underline-offset-4 decoration-2">{post.title}</span>
          {(post.excerpt || post.subtitle) && <span className="block mt-3 text-lg text-muted">{post.excerpt || post.subtitle}</span>}
          <span className="block mt-3 text-muted">
            {[post.published_at && new Date(post.published_at).toLocaleDateString('en-GB', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), post.reading_time_min && `${post.reading_time_min} min read`].filter(Boolean).join(', ')}
          </span>
        </span>
        {post.cover_image_url && <span className="relative block aspect-[16/10] order-first sm:order-none"><Image src={post.cover_image_url} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, 240px" /></span>}
      </Link>
    </li>
  )
}
