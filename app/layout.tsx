import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import ThemeToggle from '@/components/ThemeToggle'
import { name, shortName } from '@/lib/site'
import { JetBrains_Mono } from 'next/font/google'
import './globals.css'
import styles from './shell.module.css'

const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono', display: 'swap' })

const title = `${name} - Senior Backend Engineer`
const description = 'Backend engineer building and writing about databases and distributed systems.'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf6' },
    { media: '(prefers-color-scheme: dark)', color: '#101914' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL('https://www.hieunt.me'),
  title,
  description,
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.ico', apple: '/logo192.png' },
  manifest: '/manifest.json',
  openGraph: { type: 'website', url: '/', siteName: shortName, title, description },
  twitter: { card: 'summary', title, description },
}

const themeInit = `(function(){try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link rel="preload" href="/fonts/space-grotesk-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <div className={styles.page}>
          <a href="#main" className={styles.skip}>Skip to content</a>
          <header data-ground className={styles.header}>
            <Link href="/" className={styles.brand}><span className={styles.mark} aria-hidden /><span className={styles.brandText}>{shortName}</span></Link>
            <nav className={styles.nav} aria-label="Primary">
              <a href="#work">Experience</a>
              <a href="#writing">Writing</a>
              <a href="#contact">Contact</a>
            </nav>
            <div className={styles.tools}><ThemeToggle /></div>
          </header>
          <main id="main" tabIndex={-1} className={styles.main}>{children}</main>
          <footer data-ground className={styles.footer}>
            <div className={styles.footerInner}>
              <p>© {new Date().getFullYear()} {shortName}</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
