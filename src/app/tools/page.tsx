import SiteHeaderWrapper from '@/components/SiteHeaderWrapper'
import SiteFooter from '@/components/SiteFooter'
import Library from '@/components/library/Library'
import { supabase } from '@/lib/supabaseClient'
import { library, type Row } from '@/lib/library'

export const revalidate = 60
export const metadata = {
  title: 'Practice library',
  description: 'Pediatrics MCQs, essay cases, OSCE stations and interactive guides for residents.',
}

export default async function ToolsPage() {
  const { data, error } = await supabase
    .from('tools').select('slug, title, description, tag, icon').eq('status', 'published').order('created_at', { ascending: false })
  const entries = library((data as Row[] | null) ?? [])

  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeaderWrapper active="/tools" />
      <main id="content" className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-20 w-full">
        <h1 className="text-4xl sm:text-6xl leading-[1.05]">Practice</h1>
        <p className="mt-4 text-lg text-muted max-w-2xl">MCQs, essay cases, OSCE stations and guides for pediatrics residents. Free, on your phone.</p>
        <p className="mt-4 mb-8 max-w-2xl border-l-4 border-[var(--color-sun)] pl-4">
          For study, not for prescribing. No clinical review is recorded for these pages, and some mention doses. Check every dose against your local guideline.
        </p>
        {error && <p role="alert" className="mb-8 font-semibold">Most of the library could not load. These pages still work. Refresh to try again.</p>}
        <Library entries={entries} />
      </main>
      <SiteFooter />
    </div>
  )
}
