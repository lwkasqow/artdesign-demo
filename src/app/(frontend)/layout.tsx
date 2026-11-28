import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import React from 'react'

import { JsonLd } from '@/components/JsonLd'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { getServerURL } from '@/utilities/getServerURL'
import { isIndexable, openGraphDefaults, SITE_NAME } from '@/utilities/seo'
import { siteGraph } from '@/utilities/structuredData'
import './styles.css'

/*
 * Wie oft gerendert wird, legt jede Seite selbst fest:
 * - Aktionsseiten kommen aus dem Cache (ISR), siehe aktion/[slug]/page.tsx. Sie sind die größten
 *   Seiten und brauchen die meisten Abfragen; auf dem Server spart das spürbar Antwortzeit.
 * - Alle anderen Seiten setzen `dynamic = 'force-dynamic'` und werden pro Request gerendert.
 *   Sie sind klein, und so wird beim Docker-Build nichts vorgerendert (dort gibt es keine Datenbank).
 */

// Wird beim Build heruntergeladen und selbst ausgeliefert: keine Anfrage an Google im Browser
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

// Funktion statt Objekt: SERVER_URL und SITE_INDEXABLE werden so zur Laufzeit gelesen, nicht beim Build
export async function generateMetadata(): Promise<Metadata> {
  const indexable = isIndexable()
  return {
    // Basis für alle relativen URLs (Canonical, Open Graph) → absolute URLs mit der echten Domain
    metadataBase: new URL(getServerURL()),
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description:
      'Aktionen und Filialen eines erfundenen Möbelhändlers am Niederrhein – Demo-Projekt mit Next.js und Payload CMS.',
    applicationName: SITE_NAME,
    openGraph: openGraphDefaults,
    twitter: { card: 'summary_large_image' },
    robots: { index: indexable, follow: indexable },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-neutral-900 antialiased">
        <a
          href="#inhalt"
          className="sr-only z-50 rounded-md bg-brand-700 px-4 py-2 font-medium text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
        >
          Zum Inhalt springen
        </a>
        <JsonLd data={siteGraph()} />
        <SiteHeader />
        <main id="inhalt" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
