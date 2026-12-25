/* ----------------------------------------------------------------
   components/EpisodeCard.tsx
   Card for the /episodes grid. Links to /episodes/[slug].
---------------------------------------------------------------- */
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { formatDuration } from '@/lib/formatDuration'

interface EpisodeCardProps {
  slug: string
  title: string
  summary: string
  audioUrl: string
  coverImage?: string
  duration?: string
  tag?: string
}

export default function EpisodeCard({
  slug,
  title,
  summary,
  audioUrl,
  coverImage,
  duration = '0',
  tag = 'General',
}: EpisodeCardProps) {
  const niceTime = formatDuration(duration)

  return (
    <article className="border-t border-border pt-5">
      <Link href={`/episodes/${slug}`} className="group block">
        {coverImage && (
          <span className="relative block aspect-video mb-4">
            <Image src={coverImage} alt="" fill className="object-cover" sizes="(max-width: 640px) 100vw, 480px" />
          </span>
        )}
        <h2 className="text-2xl leading-tight group-hover:underline underline-offset-4 decoration-2">{title}</h2>
        <p className="mt-2 text-muted line-clamp-3">{summary}</p>
        <p className="mt-2 text-muted">{[tag.trim(), /[1-9]/.test(niceTime) && niceTime].filter(Boolean).join(', ')}</p>
      </Link>
      <audio controls src={audioUrl} preload="none" aria-label={`Play ${title}`} className="mt-3 w-full h-11" />
    </article>
  )
}
