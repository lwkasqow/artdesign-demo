import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalContact } from '@/components/LegalContact'
import { getImpressum } from '@/data/queries'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

/*
 * Pflichtseiten nie in den Suchindex, auch nicht bei SITE_INDEXABLE=true:
 * Sie enthalten eine Privatanschrift und haben für Suchende keinen Nutzen.
 */
export const metadata: Metadata = {
  title: 'Impressum',
  alternates: { canonical: '/impressum' },
  robots: { index: false, follow: true },
}

export default async function ImpressumPage() {
  const impressum = await getImpressum()
  // Noch nicht im Admin ausgefüllt: lieber 404 als eine Seite mit Lücken
  if (!impressum) notFound()

  return (
    <article className="prose prose-neutral mx-auto max-w-3xl px-4 py-12 prose-headings:text-brand-900 prose-a:text-brand-700 prose-a:underline-offset-4">
      <h1>Impressum</h1>

      <h2>Angaben gemäß § 5 DDG</h2>
      <LegalContact impressum={impressum} />

      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>{impressum.name}, Anschrift wie oben.</p>

      <h2>Über dieses Projekt</h2>
      <p>
        Diese Website ist ein privates Demo-Projekt und zeigt Aktionsseiten für einen Möbelhändler.
        Das Unternehmen „Wohnhaus Niederrhein“ gibt es nicht: Produkte, Preise, Aktionen, Filialen
        und Adressen sind erfunden. Es lässt sich nichts bestellen oder kaufen.
      </p>
    </article>
  )
}
