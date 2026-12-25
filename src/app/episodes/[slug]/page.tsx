/* ----------------------------------------------------------------
   app/episodes/[slug]/page.tsx
   Single episode detail page with audio player.
---------------------------------------------------------------- */
'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { supabase } from '@/lib/supabaseClient'
import SiteFooter from '@/components/SiteFooter'
import LegacyNote from '@/components/LegacyNote'
import SiteHeader from '@/components/SiteHeader'

type Episode = {
  id: string
  title: string
  slug: string
  summary_md: string
  audio_url: string
  cover_image_url?: string
  tag?: string
  duration?: string
  published_at?: string
}

export default function EpisodeDetailPage() {
  const { slug } = useParams()
  const [episode, setEpisode] = useState<Episode | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    supabase
      .from('episodes')
      .select('*')
      .eq('slug', slug)
      .single()
      .then(({ data, error }) => {
        if (error) console.error(error.message)
        else setEpisode(data as Episode)
        setLoading(false)
      })
  }, [slug])

  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeader active="/episodes" />

      <main id="content" className="flex-1 flex flex-col">
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-muted text-sm">Loading episode…</p>
          </div>
        </div>
      ) : !episode ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-rose-400 text-lg font-semibold mb-2">Episode not found</p>
            <Link href="/episodes" className="text-teal-400 hover:underline text-sm">Back to all episodes</Link>
          </div>
        </div>
      ) : (
        <article className="flex-1">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16">
            <Link href="/episodes" className="inline-flex items-center min-h-11 font-semibold text-accent underline underline-offset-4">All episodes</Link>
            <h1 className="mt-2 text-4xl sm:text-5xl leading-[1.08]">{episode.title}</h1>
            <p className="mt-4 mb-6 text-muted">
              {[episode.tag?.trim(), /[1-9]/.test(episode.duration ?? '') && episode.duration, episode.published_at && new Date(episode.published_at).toLocaleDateString('en-GB', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })].filter(Boolean).join(', ')}
            </p>
            <LegacyNote what="This episode" />
            {episode.cover_image_url && (
              <div className="relative w-full aspect-video mt-8"><Image src={episode.cover_image_url} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 768px" priority /></div>
            )}
          </div>

          {/* Body */}
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
            {/* Audio player */}
            <div className="rounded-2xl bg-card ring-1 ring-border p-5 mb-10">
              <h2 className="text-xl mb-3">Listen</h2>
              <audio controls src={episode.audio_url} preload="metadata" className="w-full h-10 rounded-lg" />
            </div>

            {/* Show notes */}
            <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-extrabold prose-p:leading-relaxed prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-strong:font-bold">
              {episode.summary_md.split('\n').map((line, i) => {
                if (!line.trim()) return <br key={i} />
                return <p key={i}>{line}</p>
              })}
            </div>

            {/* Footer nav */}
            <div className="mt-16 pt-8 border-t border-border flex items-center justify-between text-sm">
              <Link href="/episodes" className="inline-flex items-center min-h-11 text-muted hover:text-teal-400 transition-colors">More episodes</Link>
              <Link href="/#newsletter" className="inline-flex items-center min-h-11 text-teal-400 hover:text-teal-300 transition-colors">Get updates</Link>
            </div>
          </div>
        </article>
      )}
      </main>

      <SiteFooter />
    </div>
  )
}
