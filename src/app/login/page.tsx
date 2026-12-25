/* ----------------------------------------------------------------
   app/login/page.tsx
   Magic-link login for admins. Regular users sign in via Google
   on the main site (AuthButton). This page is the admin-specific
   OTP flow — still accessible at /login.
---------------------------------------------------------------- */
'use client'

import { useState } from 'react'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import { supabase } from '@/lib/supabaseClient'
import { isAdminEmail } from '@/lib/admin'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    const normalized = email.trim().toLowerCase()
    if (!isAdminEmail(normalized)) {
      setMessage('This login is for PedsPulse admins only.')
      return
    }

    setMessage('Sending magic link…')

    const { error } = await supabase.auth.signInWithOtp({
      email: normalized,
      options: {
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    })

    if (error) {
      console.error(error)
      setMessage(`Error: ${error.message}`)
    } else {
      setMessage('Check your email for a login link!')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-base text-foreground">
      <SiteHeader />

      {/* Login form */}
      <main id="content" className="flex-1 w-full max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="space-y-6"
        >
          <div>
            <h1 className="text-4xl">Admin Login</h1>
            <p className="mt-3 text-lg">
              We&apos;ll send a magic link to your email.
            </p>
          </div>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            aria-label="Email address"
            autoComplete="email"
            className="w-full min-h-12 px-4 bg-surface border border-border-hover rounded-xl text-foreground placeholder:text-muted"
            required
          />

          <button
            type="submit"
            className="w-full min-h-12 rounded-xl btn-primary font-bold"
          >
            Send Magic Link
          </button>

          {message && (
            <p role="status" className={message.startsWith('Error') || message.startsWith('This') ? 'text-late' : 'text-accent'}>
              {message}
            </p>
          )}
        </form>
      </main>

      <SiteFooter />
    </div>
  )
}
