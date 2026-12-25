import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import Providers from '@/components/Providers'
import OfflineSetup from '@/components/OfflineSetup'

const geistSans = localFont({ src: '../fonts/geist-latin.woff2', variable: '--font-geist-sans', weight: '100 900' })
const geistMono = localFont({ src: '../fonts/geist-mono-latin.woff2', variable: '--font-geist-mono', weight: '100 900', preload: false })

const description =
  'Child health evidence for hospitals with little to spare, and exam practice for pediatrics trainees. For study, not for prescribing.'

export const metadata: Metadata = {
  metadataBase: new URL('https://pedpulse.vercel.app'),
  title: { default: 'PedsPulse: child health evidence and pediatrics practice', template: '%s · PedsPulse' },
  description,
  openGraph: { type: 'website', siteName: 'PedsPulse', title: 'What works for sick children when a ward has little', description },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#5A1746',
}

// Applies the saved theme before first paint, so dark-theme users see no light flash.
const themeScript = `try{if(localStorage.getItem('pedspulse-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased bg-base text-foreground">
        <Providers>{children}</Providers>
        <OfflineSetup />
      </body>
    </html>
  )
}
