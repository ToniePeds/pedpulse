// src/app/api/chat/route.ts
// Case tutor. Signed-in users only, with size and rate limits, because
// every call is paid for with the site's OpenAI key.
import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'
import { checkMessages, createLimiter } from '@/lib/chatGuard'

const allow = createLimiter()
const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /i, '')
  if (!token) return fail('Sign in to use the case tutor.', 401)

  let body: { messages?: unknown; caseId?: unknown }
  try {
    body = (await request.json()) ?? {}
  } catch {
    return fail('The request was not valid.', 400)
  }
  const messages = checkMessages(body.messages)
  if (typeof messages === 'string') return fail(messages, 400)

  if (!process.env.OPENAI_API_KEY) return fail('The case tutor is not available right now.', 503)

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )
    const { data: auth } = await supabase.auth.getUser(token)
    if (!auth.user) return fail('Your sign-in has expired. Sign in again.', 401)
    if (!allow(auth.user.id, Date.now())) return fail('That is a lot of questions. Try again in ten minutes.', 429)

    const caseId = typeof body.caseId === 'string' || typeof body.caseId === 'number' ? body.caseId : ''
    const { data: found } = await supabase
      .from('interactive_cases')
      .select('description')
      .eq('id', caseId)
      .maybeSingle()
    if (!found) return fail('That case could not be found.', 404)

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 600,
      messages: [
        {
          role: 'system',
          content:
            'You are a pediatric teaching assistant. Guide the student through the fictional case below by asking questions. ' +
            'Do not give drug doses, and do not advise on real patients: send the student to their senior and local guideline.\n\n' +
            `Case:\n${found.description ?? ''}`,
        },
        ...messages,
      ],
    })
    const reply = completion.choices[0]?.message
    return NextResponse.json({ role: 'assistant', content: reply?.content ?? '' })
  } catch (err) {
    console.error('API/chat error:', err)
    return fail('The case tutor had a problem. Try again shortly.', 502)
  }
}
