import { Media } from '@/components/Media'
import { getOffersForCampaign } from '@/data/queries'
import { offerCategories } from '@/fields/offerCategories'
import type { OfferGridBlock as OfferGridBlockProps } from '@/payload-types'
import { discountPercent, formatDate, formatPrice } from '@/utilities/format'

import type { BlockContext } from '../types'

const categoryLabel = (value: string) => offerCategories.find((c) => c.value === value)?.label as string

/** Server-Komponente: lädt die Angebote selbst, der Browser bekommt nur fertiges HTML. */
export async function OfferGridBlock({ headline, category, campaign, status, draft }: OfferGridBlockProps & BlockContext) {
  const offers = await getOffersForCampaign(campaign.id, category ?? null, draft)
  const ended = status === 'ended'

  return (
    <section className="mx-auto max-w-6xl px-4" aria-labelledby={`offers-${campaign.id}`}>
      {headline && (
        <h2 id={`offers-${campaign.id}`} className="text-2xl font-bold md:text-3xl">
          {headline}
        </h2>
      )}
      {ended && (
        <p className="mt-2 text-neutral-700">Diese Preise galten bis zum {formatDate(campaign.endDate)}.</p>
      )}

      {offers.length === 0 ? (
        <p className="mt-6 text-neutral-700">Für diese Aktion sind noch keine Angebote eingetragen.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {offers.map((offer) => {
            const discount = discountPercent(offer.oldPrice, offer.price)
            return (
              <li key={offer.id} className="flex flex-col overflow-hidden rounded-xl border border-sand-200 bg-white">
                <div className="relative">
                  <Media
                    resource={offer.image}
                    sizes="(min-width: 1280px) 270px, (min-width: 1024px) 33vw, 50vw"
                    className={`aspect-[4/3] w-full object-cover ${ended ? 'grayscale' : ''}`}
                  />
                  {discount > 0 && !ended && (
                    <span className="absolute left-2 top-2 rounded-full bg-sale-700 px-2.5 py-1 text-sm font-bold text-white sm:left-3 sm:top-3">
                      −{discount}&nbsp;%
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1 p-3 sm:gap-2 sm:p-4">
                  <p className="text-xs font-medium text-brand-700 sm:text-sm">{categoryLabel(offer.category)}</p>
                  <h3 className="text-sm font-semibold leading-snug sm:text-base">{offer.name}</h3>
                  <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2 sm:gap-x-3">
                    <span className={`text-lg font-bold sm:text-xl ${ended ? 'text-neutral-700' : 'text-sale-700'}`}>
                      <span className="sr-only">Aktionspreis: </span>
                      {formatPrice(offer.price)}
                    </span>
                    <s className="text-sm text-neutral-600 sm:text-base">
                      <span className="sr-only">statt </span>
                      {formatPrice(offer.oldPrice)}
                    </s>
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
