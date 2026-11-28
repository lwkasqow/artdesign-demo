import type { Metadata } from 'next'

import { getServerURL } from './getServerURL'

export const SITE_NAME = 'Wohnhaus Niederrhein (Demo)'

/** Absolute URL für Canonicals, Sitemap und JSON-LD. */
export const absoluteURL = (path: string): string => `${getServerURL()}${path.startsWith('/') ? path : `/${path}`}`

/** Stabile ID der Organisation, auf die Angebote und Filialen im JSON-LD verweisen. */
export const ORGANIZATION_ID = () => absoluteURL('/#organization')

/**
 * Darf die Seite in Suchmaschinen erscheinen? Standard: nein.
 * Die Filialen sind erfunden, haben aber Adressen in echten Städten – als FurnitureStore
 * ausgezeichnet könnten sie sonst in Google auftauchen. Für Lighthouse und den
 * Rich-Results-Test wird SITE_INDEXABLE=true gesetzt (wie bei einer Staging-Umgebung).
 */
export const isIndexable = (): boolean => process.env.SITE_INDEXABLE === 'true'

/**
 * Next.js überschreibt `openGraph` pro Seite komplett statt zu mischen.
 * Diese Grundwerte werden deshalb in jeder Seite mitgegeben.
 */
export const openGraphDefaults = {
  siteName: SITE_NAME,
  locale: 'de_DE',
  type: 'website',
} satisfies Metadata['openGraph']
