'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'
import AuthButton from '@/components/AuthButton'
import { findBuiltin } from '@/lib/builtinTools'

function ToolViewer() {
  const params = useSearchParams()
  const src = params.get('src')

  const tool = findBuiltin(src)

  // Only the pages that ship with the site: they run with same-origin access.
  if (!src || !tool) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted">
        That tool could not be found.
      </div>
    )
  }

  return (
    <>
    <h1 className="sr-only">{tool.title}</h1>
    {tool.hasDoses && (
      <p className="px-4 sm:px-6 py-3 text-sm bg-base-alt border-b border-border">
        For learning. This page mentions doses or settings, and no clinical review is recorded for it. Check your local guideline.
      </p>
    )}
    <iframe
      src={src}
      className="flex-1 w-full border-0"
      style={{ minHeight: 'calc(100vh - 65px)' }}
      title={tool.title}
      // Legacy static tools live under /public/tools/*.html on the same
      // origin as the app. allow-same-origin is kept so they can use
      // localStorage for state — these files are trusted (committed to
      // the repo by the maintainer). The sandbox still blocks top-frame
      // navigation, popups, and form submission to other origins.
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="no-referrer"
    />
    </>
  )
}

export default function ToolViewPage() {
  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      {/* Slim header */}
      <header className="w-full border-b border-border shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/tools" className="flex items-center gap-1 min-h-11 text-muted hover:text-foreground text-sm transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 17l-5-5m0 0l5-5m-5 5h12" />
              </svg>
              All practice
            </Link>
            <span className="text-muted">|</span>
            <Link href="/" className="text-teal-400 font-bold text-lg">PedsPulse</Link>
          </div>
          <AuthButton />
        </div>
      </header>

      <main id="content" className="flex-1 flex flex-col">
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }>
        <ToolViewer />
      </Suspense>
      </main>
    </div>
  )
}
