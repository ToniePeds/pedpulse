/* ----------------------------------------------------------------
   lib/signup.ts
   Newsletter signup, kept apart from the form so it can be tested
   without a database or an email being sent.
---------------------------------------------------------------- */
type DbError = { code?: string; message?: string } | null

export type SignupDeps = {
  save: (email: string) => PromiseLike<{ error: DbError }>
  sendWelcome: (email: string) => Promise<{ data: unknown; error: unknown }>
}

export type SignupResult = { ok: false } | { ok: true; emailed: boolean }

/** `emailed` is true only when the email service itself reported success. */
export async function signUp(rawEmail: string, deps: SignupDeps): Promise<SignupResult> {
  const email = rawEmail.trim().toLowerCase()
  const { error } = await deps.save(email)
  if (error?.code === '23505') return { ok: true, emailed: false } // already on the list
  if (error) return { ok: false }
  try {
    const { data, error: mailError } = await deps.sendWelcome(email)
    const success = !!data && typeof data === 'object' && (data as { success?: unknown }).success === true
    return { ok: true, emailed: !mailError && success }
  } catch {
    return { ok: true, emailed: false }
  }
}
