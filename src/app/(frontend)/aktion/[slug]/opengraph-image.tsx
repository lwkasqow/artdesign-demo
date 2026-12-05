import { ImageResponse } from 'next/og'

import { OgCard, ogSize } from '@/components/OgCard'
import { getCampaignBySlug, getOffersForCampaign } from '@/data/queries'
import { discountPercent, formatDate } from '@/utilities/format'

/**
 * Vorschaubild pro Aktion für WhatsApp, LinkedIn & Co. mit Titel, Zeitraum und höchstem Rabatt.
 * Dynamisch, weil es Daten aus dem CMS liest (und der Docker-Build keine Datenbank hat).
 */
export const dynamic = 'force-dynamic'
export const alt = 'Aktion bei Wohnhaus Niederrhein (Demo)'
export const size = ogSize
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const campaign = await getCampaignBySlug(slug, false)

  if (!campaign) {
    return new ImageResponse(<OgCard eyebrow="WOHNHAUS NIEDERRHEIN" title="Aktion nicht gefunden" />, size)
  }

  const offers = await getOffersForCampaign(campaign.id, null, false)
  const maxDiscount = Math.max(0, ...offers.map((offer) => discountPercent(offer.oldPrice, offer.price)))

  return new ImageResponse(
    <OgCard
      eyebrow={`WOHNHAUS NIEDERRHEIN · ${campaign.title.toUpperCase()}`}
      title={campaign.hero?.headline || campaign.title}
      subtitle={`${formatDate(campaign.startDate)} bis ${formatDate(campaign.endDate)}`}
      badge={maxDiscount > 0 ? `bis zu −${maxDiscount} %` : undefined}
      footer={`${offers.length} Angebote in allen Filialen`}
    />,
    size,
  )
}
