/* ----------------------------------------------------------------
   lib/chatGuard.ts
   Input checks for /api/chat. Pure, so they can be tested.
---------------------------------------------------------------- */
export const LIMITS = { messages: 20, chars: 2000, total: 12000, perWindow: 20, windowMs: 10 * 60_000 }

export type ChatMsg = { role: 'user' | 'assistant'; content: string }

/** Keeps only user/assistant turns. Returns a string when the request is not acceptable. */
export function checkMessages(input: unknown): ChatMsg[] | string {
  if (!Array.isArray(input)) return 'Messages must be a list.'
  if (input.length > LIMITS.messages + 1) return 'This conversation is too long. Start a new one.'
  const out: ChatMsg[] = []
  let total = 0
  for (const m of input) {
    if (!m || typeof m !== 'object') return 'A message is not valid.'
    const { role, content } = m as Record<string, unknown>
    if (role === 'system') continue // instructions are set on the server only
    if (role !== 'user' && role !== 'assistant') return 'A message is not valid.'
    if (typeof content !== 'string' || !content.trim()) return 'A message is empty.'
    if (content.length > LIMITS.chars) return `Keep each message under ${LIMITS.chars} characters.`
    total += content.length
    out.push({ role, content })
  }
  if (total > LIMITS.total) return 'This conversation is too long. Start a new one.'
  if (!out.length || out[out.length - 1].role !== 'user') return 'Type a question first.'
  return out
}

/** Best-effort limit per server instance. A shared store is needed for a hard limit. */
export function createLimiter(max = LIMITS.perWindow, windowMs = LIMITS.windowMs) {
  const hits = new Map<string, number[]>()
  return (key: string, now: number): boolean => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    if (recent.length >= max) {
      hits.set(key, recent)
      return false
    }
    recent.push(now)
    hits.set(key, recent)
    if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
    return true
  }
}
