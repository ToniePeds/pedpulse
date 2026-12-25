/* ----------------------------------------------------------------
   components/SiteHeader.tsx
   Shared header/nav used on all public pages.
   Consistent logo, links, auth, admin pill, theme toggle, mobile menu.
---------------------------------------------------------------- */
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import AuthButton from '@/components/AuthButton'
import ThemeToggle from '@/components/ThemeToggle'

export default function SiteHeader({ active }: { active?: string }) {
  const { isAdmin } = useAuth()
  const [open, setOpen] = useState(false)

  const links = [
    { href: '/stories', label: 'Evidence stories' },
    { href: '/tools', label: 'Practice' },
    { href: '/episodes', label: 'Episodes' },
    { href: '/blog', label: 'Blog' },
    { href: '/about', label: 'About' },
  ]

  return (
    <header className="sticky top-0 w-full border-b border-border bg-header z-20">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-30 focus:px-4 focus:py-2 focus:bg-base">Skip to content</a>
        {/* Logo */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display font-bold text-2xl text-foreground min-h-11"
        >
          <svg aria-hidden viewBox="0 0 28 28" className="w-7 h-7">
            <rect width="28" height="28" fill="#5A1746" />
            <path d="M14 3c8 5 8 17 0 22-8-5-8-17 0-22z" fill="#F7BE33" />
            <path d="M14 9c3.4 2 3.4 8 0 10-3.4-2-3.4-8 0-10z" fill="#5A1746" />
          </svg>
          PedsPulse
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden lg:flex items-center gap-7">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? 'page' : undefined}
              className={`inline-flex items-center min-h-11 underline-offset-8 decoration-2 hover:underline ${active === l.href ? 'font-semibold underline' : ''}`}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="px-3 py-1 rounded-full text-xs font-semibold bg-fuchsia-500/15 text-fuchsia-300 ring-1 ring-fuchsia-400/30 hover:bg-fuchsia-500/25"
            >
              Dashboard
            </Link>
          )}
          <ThemeToggle />
          <AuthButton />
        </nav>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center justify-center w-11 h-11 rounded hover:bg-surface"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="lg:hidden bg-base-alt border-t border-border px-6 py-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active === l.href ? 'page' : undefined}
              className={`flex items-center min-h-11 ${active === l.href ? 'text-accent font-semibold' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="flex items-center min-h-11 text-fuchsia-300" onClick={() => setOpen(false)}>
              Dashboard
            </Link>
          )}
          <div className="py-2" onClick={() => setOpen(false)}>
            <AuthButton />
          </div>
        </nav>
      )}
    </header>
  )
}
