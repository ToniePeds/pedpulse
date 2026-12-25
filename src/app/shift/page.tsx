import type { Metadata } from 'next'
import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import ShiftBoard from '@/components/shift/ShiftBoard'

export const metadata: Metadata = {
  title: 'Shift board',
  description: 'A personal checklist of general ward tasks for your shift. Not for patient care.',
}

export default function ShiftPage() {
  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper active="/shift" />
      <main id="content" className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Shift board</h1>
        <p className="mt-2 mb-4 text-muted max-w-xl">A personal checklist of general ward tasks. Pick from the list, set a time, and the next one due stays at the top.</p>
        <p className="mb-8 max-w-xl border-l-2 border-[var(--color-accent)] pl-4">Not for patient care. Do not use it to track medicines, observations, reviews or anything about a patient. Use your hospital’s own system for those.</p>
        <ShiftBoard />
      </main>
      <SiteFooter />
    </div>
  )
}
