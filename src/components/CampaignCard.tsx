import Link from 'next/link'

import type { Campaign } from '@/payload-types'
import { daysLeft } from '@/utilities/campaignStatus'
import { formatDate } from '@/utilities/format'

import { Media } from './Media'

/**
 * Teaser für die Startseite. Der Link liegt nur auf der Überschrift, wird aber per
 * Pseudo-Element über die ganze Karte gezogen: große Klickfläche, trotzdem ein kurzer Linktext.
 */
export function CampaignCard({ campaign, isLCP = false }: { campaign: Campaign; isLCP?: boolean }) {
  const remaining = daysLeft(campaign.endDate)

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white focus-within:ring-3 focus-within:ring-brand-700">
      <Media
        resource={campaign.hero.image}
        sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
        className="aspect-video w-full object-cover"
        isLCP={isLCP}
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-sm font-semibold text-sale-700">
          {remaining === 0 ? 'Endet heute' : remaining === 1 ? 'Nur noch 1 Tag' : `Noch ${remaining} Tage`}
        </p>
        <h2 className="text-xl font-bold">
          <Link href={`/aktion/${campaign.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {campaign.title}
          </Link>
        </h2>
        <p className="text-neutral-700">{campaign.hero.headline}</p>
        <p className="mt-auto pt-2 text-sm text-neutral-600">
          <time dateTime={campaign.startDate}>{formatDate(campaign.startDate)}</time> bis{' '}
          <time dateTime={campaign.endDate}>{formatDate(campaign.endDate)}</time>
        </p>
      </div>
    </article>
  )
}
