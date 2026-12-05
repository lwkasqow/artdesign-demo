import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { PreviewBanner } from '@/components/PreviewBanner'
import { JsonLd } from '@/components/JsonLd'
import { getCampaignBySlug, getOffersForCampaign } from '@/data/queries'
import type { Campaign } from '@/payload-types'
import { getCampaignStatus } from '@/utilities/campaignStatus'
import { formatDate } from '@/utilities/format'
import { getServerURL } from '@/utilities/getServerURL'
import { isIndexable, openGraphDefaults } from '@/utilities/seo'
import { campaignGraph } from '@/utilities/structuredData'

type Props = { params: Promise<{ slug: string }> }

/*
 * Aktionsseiten kommen aus dem Cache (Incremental Static Regeneration), statt bei jedem Aufruf
 * Aktion, Angebote und Filialen neu abzufragen und zu rendern:
 * - generateStaticParams liefert keine Slugs: Beim Build wird nichts vorgerendert (dort gibt es
 *   keine Datenbank). Jede Aktion wird beim ersten Aufruf gerendert und dann aus dem Cache geliefert.
 * - revalidate = 60: spätestens nach einer Minute neu gerendert, damit „läuft“, „beendet“ und
 *   „startet am“ zur Uhrzeit passen.
 * - Änderungen im CMS leeren den Cache sofort (src/hooks/revalidateCampaignPages.ts).
 * - Im Draft Mode (Live-Vorschau) rendert Next.js am Cache vorbei, Redakteur:innen sehen Entwürfe.
 */
export const revalidate = 60
export const generateStaticParams = async (): Promise<Array<{ slug: string }>> => []

// Seit Next.js 15 sind params ein Promise und müssen erst aufgelöst werden.
// `now` wird hier einmal bestimmt (nicht beim Rendern), damit Komponenten rein bleiben.
const loadCampaign = async (params: Props['params']) => {
  const { slug } = await params
  const { isEnabled: draft } = await draftMode()
  return { campaign: await getCampaignBySlug(slug, draft), draft, now: Date.now() }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { campaign, now } = await loadCampaign(params)
  if (!campaign) return {}

  const path = `/aktion/${campaign.slug}`
  const description = campaign.hero?.subline || campaign.hero?.headline || undefined
  const ended = getCampaignStatus(campaign, new Date(now)) === 'ended'

  return {
    title: campaign.title,
    description,
    alternates: { canonical: path },
    // Das OG-Bild kommt aus opengraph-image.tsx in diesem Ordner (Next.js fügt es automatisch hinzu)
    openGraph: { ...openGraphDefaults, title: campaign.title, description, url: path },
    // Beendete Aktionen bleiben erreichbar (alte Links, Backlinks), sollen aber mit veralteten
    // Preisen nicht mehr in Suchergebnissen stehen. „follow“: Links darauf zählen weiter.
    ...(ended && isIndexable() ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function CampaignPage({ params }: Props) {
  const { campaign, draft, now } = await loadCampaign(params)
  if (!campaign) notFound()

  const status = getCampaignStatus(campaign, new Date(now))
  // In der Live-Vorschau kann ein Entwurf noch unvollständig sein, deshalb überall Fallbacks
  const hero: Partial<Campaign['hero']> = campaign.hero ?? {}
  const hasPeriod = Boolean(campaign.startDate && campaign.endDate)
  // Dieselbe Abfrage (id, null) nutzt auch das Angebotsraster ohne Kategorie; dank cache() nur einmal pro Request
  const offers = await getOffersForCampaign(campaign.id, null, draft)

  return (
    <>
      <JsonLd data={campaignGraph({ campaign, offers, includeOffers: status === 'running' })} />
      {draft && <LivePreviewListener serverURL={getServerURL()} />}
      <PreviewBanner path={`/aktion/${campaign.slug}`} />

      <section className="bg-sand-100">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 md:grid-cols-2 md:py-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{campaign.title}</p>
            <h1 className="mt-2 text-3xl font-bold text-brand-900 md:text-5xl">{hero.headline || campaign.title}</h1>
            {hero.subline && <p className="mt-4 text-lg text-neutral-700">{hero.subline}</p>}
            {hasPeriod && (
              <p className="mt-4 text-neutral-700">
                Aktionszeitraum: <time dateTime={campaign.startDate}>{formatDate(campaign.startDate)}</time> bis{' '}
                <time dateTime={campaign.endDate}>{formatDate(campaign.endDate)}</time>
              </p>
            )}
          </div>
          <Media
            resource={hero.image}
            sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
            className="aspect-video w-full rounded-2xl object-cover"
            isLCP
          />
        </div>
      </section>

      {hasPeriod && status !== 'running' && (
        <div className="mx-auto mt-8 max-w-6xl px-4">
          <p role="status" className="rounded-xl border border-sale-700 bg-sale-50 px-5 py-4 text-neutral-900">
            {status === 'ended' ? (
              <>
                <strong>Diese Aktion ist beendet.</strong> Sie lief bis zum {formatDate(campaign.endDate)}.{' '}
                <Link href="/" className="font-medium text-brand-700 underline underline-offset-4">
                  Zu den aktuellen Aktionen
                </Link>
              </>
            ) : (
              <>
                <strong>Diese Aktion startet am {formatDate(campaign.startDate)}.</strong> Die Preise gelten erst ab
                diesem Tag.
              </>
            )}
          </p>
        </div>
      )}

      <RenderBlocks blocks={campaign.layout} campaign={campaign} status={status} now={now} draft={draft} />
    </>
  )
}
