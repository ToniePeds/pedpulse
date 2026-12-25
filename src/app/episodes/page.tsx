/* ----------------------------------------------------------------
   app/episodes/page.tsx
   Public episode listing with tag filter and inline audio.
---------------------------------------------------------------- */
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import LegacyNote from '@/components/LegacyNote'
import EpisodeCard from '@/components/EpisodeCard'

export type Episode = {
  id: string
  title: string
  slug: string
  summary_md: string
  audio_url: string
  cover_image_url?: string
  duration?: string
  tag?: string
  published_at?: string
}

export default function EpisodesPage() {
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [tagFilter, setTagFilter] = useState<string>('all')

  useEffect(() => {
    supabase
      .from('episodes')
      .select('*')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setFailed(true)
        else setEpisodes(data || [])
        setLoading(false)
      })
  }, [])

  const allTags = ['all', ...new Set(episodes.map((e) => e.tag || 'other'))]
  const visibleEpisodes =
    tagFilter === 'all' ? episodes : episodes.filter((e) => (e.tag || 'other') === tagFilter)

  return (
    <div className="min-h-screen flex flex-col bg-base text-foreground">
      <SiteHeader active="/episodes" />

      <main id="content" className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 w-full">
        <h1 className="text-4xl sm:text-6xl leading-[1.05]">Episodes</h1>
        <p className="mt-5 mb-6 text-xl max-w-2xl">Short talks on pediatric topics, to listen to between shifts.</p>
        <LegacyNote what="These episodes" />
        {allTags.length > 2 && (
          <div role="group" aria-label="Filter by topic" className="mt-8 flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button key={tag} type="button" aria-pressed={tagFilter === tag} onClick={() => setTagFilter(tag)}
                className={`min-h-11 px-4 rounded-xl font-semibold capitalize ${tagFilter === tag ? 'btn-primary' : 'ring-1 ring-border-hover hover:bg-surface-hover'}`}>
                {tag}
              </button>
            ))}
          </div>
        )}
        <div className="mt-10">
        {loading ? (
          <div className="text-lg">Loading episodes…</div>
        ) : visibleEpisodes.length === 0 ? (
          <div className="text-lg">{failed ? 'Episodes could not load. Check your connection and refresh.' : 'The first episodes are being recorded.'}</div>
        ) : (
          <div className="grid gap-10 sm:grid-cols-2">
            {visibleEpisodes.map((ep) => (
              <EpisodeCard key={ep.id} slug={ep.slug} title={ep.title} summary={ep.summary_md} audioUrl={ep.audio_url} duration={ep.duration || ''} tag={ep.tag || 'Education'} coverImage={ep.cover_image_url} />
            ))}
          </div>
        )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
