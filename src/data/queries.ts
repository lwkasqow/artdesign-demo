import 'server-only'

import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

/**
 * Alle Datenbankabfragen des Frontends an einer Stelle.
 *
 * Payloads Local API läuft im selben Prozess wie Next.js: kein HTTP-Umweg, direkte DB-Abfrage.
 * Achtung: Die Local API ignoriert Zugriffsregeln standardmäßig. Für öffentliche Abfragen setzen
 * wir deshalb `overrideAccess: false`, damit die Regel „nur veröffentlichte Aktionen“ greift.
 */
const payload = async () => getPayload({ config })

/** Laufende Aktionen für die Startseite, die am frühesten endende zuerst. */
export const getRunningCampaigns = async () => {
  const now = new Date().toISOString()
  const { docs } = await (await payload()).find({
    collection: 'campaigns',
    overrideAccess: false,
    where: {
      and: [{ startDate: { less_than_equal: now } }, { endDate: { greater_than_equal: now } }],
    },
    sort: 'endDate',
    depth: 1,
    limit: 12,
  })
  return docs
}

/**
 * Eine Aktion per Slug. `cache()` sorgt dafür, dass `generateMetadata` und die Seite
 * innerhalb eines Requests nur eine Datenbankabfrage auslösen.
 * Im Draft Mode (Live-Vorschau) lesen wir den neuesten Entwurf.
 */
export const getCampaignBySlug = cache(async (slug: string, draft: boolean) => {
  const { docs } = await (await payload()).find({
    collection: 'campaigns',
    where: { slug: { equals: slug } },
    draft,
    overrideAccess: draft,
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

/** Für die Sitemap: veröffentlichte Aktionen, die laufen oder noch kommen (beendete sind noindex). */
export const getIndexableCampaigns = async () => {
  const { docs } = await (await payload()).find({
    collection: 'campaigns',
    overrideAccess: false,
    where: { endDate: { greater_than_equal: new Date().toISOString() } },
    select: { slug: true, updatedAt: true, hero: true },
    depth: 1,
    limit: 100,
  })
  return docs
}

/**
 * Angebote einer Aktion, optional nur eine Kategorie.
 * cache() merkt sich das Ergebnis pro Request und Argumentliste: Seite (für JSON-LD) und Angebotsraster
 * rufen beide mit (id, null) auf und lösen so nur eine Abfrage aus. Deshalb hat `category` keinen
 * Standardwert: (id) und (id, null) wären für cache() zwei verschiedene Aufrufe.
 * Filtert ein Raster nach Kategorie, ist das bewusst eine eigene Abfrage.
 *
 * Besucher:innen sehen nur Angebote veröffentlichter Aktionen (Zugriffsregel in src/access).
 * Im Draft Mode (Live-Vorschau, nur für Eingeloggte) gilt die Regel nicht, sonst zeigte die
 * Vorschau einer Aktion im Entwurf kein einziges Angebot.
 */
export const getOffersForCampaign = cache(async (campaignId: number, category: string | null, draft: boolean) => {
  const where: Where = { campaign: { equals: campaignId } }
  if (category) where.category = { equals: category }

  const { docs } = await (await payload()).find({
    collection: 'offers',
    overrideAccess: draft,
    where,
    sort: 'createdAt',
    depth: 1,
    limit: 100,
  })
  return docs
})

/** Ratgeber-Übersicht und Sitemap: veröffentlichte Beiträge, neueste zuerst, ohne den Inhalt. */
export const getPosts = cache(async () => {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    overrideAccess: false,
    sort: '-publishedAt',
    select: {
      title: true,
      slug: true,
      publishedAt: true,
      modifiedAt: true,
      category: true,
      heroImage: true,
      excerpt: true,
      updatedAt: true,
    },
    depth: 1,
    limit: 100,
  })
  return docs
})

/** Ein Ratgeber-Beitrag per Slug, im Draft Mode der neueste Entwurf (wie bei Aktionen). */
export const getPostBySlug = cache(async (slug: string, draft: boolean) => {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    draft,
    overrideAccess: draft,
    depth: 1,
    limit: 1,
  })
  return docs[0] ?? null
})

/** Filialen, optional eingeschränkt auf bestimmte IDs (Filialfinder-Block). */
export const getStores = cache(async (ids?: number[]) => {
  const { docs } = await (await payload()).find({
    collection: 'stores',
    overrideAccess: false,
    where: ids?.length ? { id: { in: ids } } : undefined,
    sort: 'name',
    depth: 0,
    limit: 100,
  })
  return docs
})

/**
 * Anbieterangaben für Impressum und Datenschutz (Global „impressum“).
 * null, solange das Global im Admin noch nicht ausgefüllt wurde.
 */
export const getImpressum = cache(async () => {
  const impressum = await (await payload()).findGlobal({ slug: 'impressum', overrideAccess: false, depth: 0 })
  return impressum.name ? impressum : null
})
