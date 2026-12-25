import Link from 'next/link'

const links = [
  ['/stories', 'Evidence stories'],
  ['/tools', 'Practice'],
  ['/episodes', 'Episodes'],
  ['/blog', 'Blog'],
  ['/shift', 'Shift board'],
  ['/about', 'About'],
]

export default function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div aria-hidden className="cloth" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row gap-8 md:justify-between text-muted">
        <p className="max-w-md">
          For learning. PedsPulse does not replace clinical judgement, your senior or your hospital&apos;s guideline. If a
          child is ill, get medical help now.
        </p>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex items-center min-h-11 text-foreground underline-offset-4 hover:underline">{label}</Link>
          ))}
        </nav>
        <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> PedsPulse</p>
      </div>
    </footer>
  )
}
