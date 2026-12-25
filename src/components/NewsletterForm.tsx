'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { signUp } from '@/lib/signup'

const deps = {
  save: (email: string) =>
    supabase
      .from('newsletter')
      .insert([{ email }]),
  sendWelcome: (email: string) => supabase.functions.invoke('send-welcome-email', { body: { email } }),
}

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const [emailed, setEmailed] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    const result = await signUp(email, deps).catch(() => ({ ok: false }) as const)
    if (!result.ok) {
      setStatus('error')
      return
    }
    setEmailed(result.emailed)
    setStatus('ok')
    setEmail('')
  }

  if (status === 'ok') {
    return (
      <div role="status" className="p-6 rounded-2xl bg-surface ring-1 ring-border-hover">
        <p className="text-lg font-bold">You&apos;re on the list.</p>
        <p className="mt-1 text-muted">
          {emailed ? 'We have sent a welcome email. It can take a few minutes to arrive.' : 'We will write when something new is ready.'}
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          aria-label="Email address"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 min-h-12 px-4 bg-surface border border-[var(--color-border-hover)] rounded-xl text-foreground placeholder:text-[var(--color-faint)]"
        />
        <button type="submit" disabled={status === 'sending'} className="min-h-12 px-6 rounded-xl btn-primary font-bold disabled:opacity-60 whitespace-nowrap">
          {status === 'sending' ? 'Joining…' : 'Subscribe'}
        </button>
      </div>
      {status === 'error' && (
        <p role="alert" className="mt-3 text-late text-sm">We could not add your email. Please try again later.</p>
      )}
    </form>
  )
}
