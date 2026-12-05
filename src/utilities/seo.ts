import type { Metadata } from 'next'

import type { CampaignStatus } from './campaignStatus'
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
 * Robots-Angabe einer Aktionsseite. Beendete Aktionen bleiben erreichbar (alte Links, Backlinks), sollen aber
 * mit veralteten Preisen nicht mehr in Suchergebnissen stehen; „follow“: Links darauf zählen weiter.
 * undefined = keine eigene Angabe, es gilt die des Layouts (ohne SITE_INDEXABLE ohnehin „noindex, nofollow“).
 */
export const campaignRobots = (status: CampaignStatus): Metadata['robots'] | undefined =>
  status === 'ended' && isIndexable() ? { index: false, follow: true } : undefined

/**
 * Next.js überschreibt `openGraph` pro Seite komplett statt zu mischen.
 * Diese Grundwerte werden deshalb in jeder Seite mitgegeben.
 */
export const openGraphDefaults = {
  siteName: SITE_NAME,
  locale: 'de_DE',
  type: 'website',
} satisfies Metadata['openGraph']
