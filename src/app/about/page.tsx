/* ----------------------------------------------------------------
   app/about/page.tsx
   Who we are, why this exists, and where it's going.
---------------------------------------------------------------- */
'use client'

import Link from 'next/link'
import Image from 'next/image'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'
import NewsletterForm from '@/components/NewsletterForm'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-base text-foreground flex flex-col">
      <SiteHeader active="/about" />

      <main id="content" className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 text-lg leading-relaxed">
        <h1 className="text-4xl sm:text-6xl leading-[1.05]">About PedsPulse</h1>
        <p className="mt-6 text-xl">PedsPulse started as a side project between call shifts. It now has a podcast, a blog and practice pages for trainees, and it is turning to one question: what helps children in places with few resources?</p>

        <h2 className="mt-12 text-3xl">Who makes it</h2>
        <p className="mt-3">Dr. Rashid, a pediatrics resident at Aga Khan University. PedsPulse is a personal project and does not speak for the university.</p>

        <h2 className="mt-12 text-3xl">Who is Nina?</h2>
        <div className="mt-4 grid sm:grid-cols-[1fr_14rem] gap-6 items-start">
          <p>Nina is a cartoon guide. She asks the questions a new doctor might be shy to ask, and she leaves the answers to the sources. She is not a patient, a clinician or a real child.</p>
          <div className="bg-lilac pt-4"><Image src="/nina/nina.webp" alt="Nina smiling and pointing up" width={224} height={224} className="block mx-auto w-48 sm:w-full" /><div aria-hidden className="cloth" /></div>
        </div>

        <h2 className="mt-12 text-3xl">What we hold to</h2>
        <ul className="mt-4 space-y-4">
          <li><strong>Free for clinicians.</strong> No child&apos;s care should depend on who can pay to read.</li>
          <li><strong>No drug company sponsors.</strong> Nobody pays to shape what we write.</li>
          <li><strong>A named clinician approves each new evidence story.</strong> Our older pages have no clinical review recorded, and they say so.</li>
          <li><strong>We use AI and say so.</strong> It helps search, draft and check. It cannot approve.</li>
          <li><strong>Patients stay private.</strong> People in our evidence stories are invented, combined from many, or told with written consent.</li>
        </ul>
        <p className="mt-6"><Link href="/stories" className="font-semibold text-accent underline underline-offset-4">See how a story is made</Link></p>

        <section id="newsletter" className="mt-14 border-t border-border pt-10">
          <h2 className="text-3xl">Hear when something new is ready</h2>
          <p className="mt-2 mb-6">Leave your email to hear about new stories, practice pages and episodes.</p>
          <NewsletterForm />
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
