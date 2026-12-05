import type {
  BlogPosting,
  BreadcrumbList,
  FAQPage,
  FurnitureStore,
  Graph,
  ItemList,
  Organization,
  Product,
  Thing,
  WebSite,
} from 'schema-dts'

import { offerCategories } from '@/fields/offerCategories'
import { postCategories } from '@/fields/postCategories'
import type { Campaign, Media, Offer, Post, Store } from '@/payload-types'

import { absoluteURL, ORGANIZATION_ID, SITE_NAME } from './seo'

/**
 * JSON-LD-Bausteine. Alle Knoten hängen über `@id` an derselben Organisation,
 * so verstehen Suchmaschinen und KI-Assistenten: Angebote und Filialen gehören zusammen.
 */

const organizationRef = () => ({ '@id': ORGANIZATION_ID() })

const mediaURL = (image: number | Media | null | undefined) =>
  typeof image === 'object' && image?.url ? absoluteURL(image.url) : undefined

/**
 * Datum ohne Uhrzeit (YYYY-MM-DD) in deutscher Zeit, so erwartet Google priceValidUntil.
 * Nicht einfach ISO-String abschneiden: 00:30 Uhr deutscher Zeit ist in UTC noch der Vortag.
 * Das Gebietsschema „sv-SE“ liefert genau das Format YYYY-MM-DD.
 */
const dateOnly = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })

/** Organisation und Website – im Layout, also auf jeder Seite. */
export const siteGraph = (): Graph => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID(),
      name: SITE_NAME,
      url: absoluteURL('/'),
      description: 'Erfundener Möbelhändler am Niederrhein – Demo-Projekt mit Next.js und Payload CMS.',
    } satisfies Organization,
    {
      '@type': 'WebSite',
      '@id': absoluteURL('/#website'),
      name: SITE_NAME,
      url: absoluteURL('/'),
      inLanguage: 'de-DE',
      publisher: organizationRef(),
    } satisfies WebSite,
  ],
})

type CampaignGraphInput = {
  campaign: Campaign
  offers: Offer[]
  /** Nur bei laufenden Aktionen: Abgelaufene Preise gehören nicht in strukturierte Daten. */
  includeOffers: boolean
}

/** Breadcrumb, Angebote (Product + Offer) und FAQ einer Aktionsseite. */
export const campaignGraph = ({ campaign, offers, includeOffers }: CampaignGraphInput): Graph => {
  const pageURL = absoluteURL(`/aktion/${campaign.slug}`)

  const breadcrumb: BreadcrumbList = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Aktionen', item: absoluteURL('/') },
      { '@type': 'ListItem', position: 2, name: campaign.title, item: pageURL },
    ],
  }

  const nodes: Thing[] = [breadcrumb]

  if (includeOffers && offers.length > 0) {
    const offerList: ItemList = {
      '@type': 'ItemList',
      name: `Angebote: ${campaign.title}`,
      numberOfItems: offers.length,
      itemListElement: offers.map((offer, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: offer.name,
          image: mediaURL(offer.image),
          category: offerCategories.find((c) => c.value === offer.category)?.label as string,
          offers: {
            '@type': 'Offer',
            url: pageURL,
            price: offer.price.toFixed(2),
            priceCurrency: 'EUR',
            // Streichpreis: der alte Preis als eigene Preisangabe mit priceType StrikethroughPrice
            priceSpecification: [
              { '@type': 'UnitPriceSpecification', price: offer.price.toFixed(2), priceCurrency: 'EUR' },
              {
                '@type': 'UnitPriceSpecification',
                priceType: 'https://schema.org/StrikethroughPrice',
                price: offer.oldPrice.toFixed(2),
                priceCurrency: 'EUR',
              },
            ],
            validFrom: campaign.startDate,
            priceValidUntil: dateOnly(campaign.endDate),
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: organizationRef(),
          },
        } satisfies Product,
      })),
    }
    nodes.push(offerList)
  }

  // Alle FAQ-Blöcke der Seite zu einer FAQPage zusammenfassen (eine pro Seite)
  const questions = (campaign.layout ?? []).flatMap((block) => (block.blockType === 'faq' ? block.items : []))
  if (questions.length > 0) {
    const faq: FAQPage = {
      '@type': 'FAQPage',
      mainEntity: questions.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    }
    nodes.push(faq)
  }

  return { '@context': 'https://schema.org', '@graph': nodes }
}

/** Filialen als FurnitureStore (Unterart von LocalBusiness) für /filialen. */
export const storesGraph = (stores: Store[]): Graph => ({
  '@context': 'https://schema.org',
  '@graph': stores.map(
    (store): FurnitureStore => ({
      '@type': 'FurnitureStore',
      '@id': absoluteURL(`/filialen#filiale-${store.id}`),
      name: store.name,
      url: absoluteURL('/filialen'),
      ...(store.phone ? { telephone: store.phone } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: store.address.street,
        postalCode: store.address.postalCode,
        addressLocality: store.address.city,
        addressCountry: 'DE',
      },
      geo: { '@type': 'GeoCoordinates', latitude: store.coordinates.lat, longitude: store.coordinates.lng },
      openingHoursSpecification: (store.openingHours ?? []).map(({ days, opens, closes }) => ({
        '@type': 'OpeningHoursSpecification',
        // In Payload stehen schon die schema.org-Namen (Monday …), deshalb nur URL davor
        dayOfWeek: days.map((day) => `https://schema.org/${day}` as const),
        opens,
        closes,
      })),
      parentOrganization: organizationRef(),
    }),
  ),
})

/**
 * Letzte inhaltliche Änderung eines Beitrags: bei migrierten Beiträgen die aus WordPress, sonst die letzte
 * Bearbeitung (src/hooks/setPostModifiedAt.ts). updatedAt nur als Rückfall für Beiträge ohne den Wert.
 */
export const postModifiedAt = (post: Pick<Post, 'modifiedAt' | 'updatedAt'>): string => post.modifiedAt ?? post.updatedAt

/** Breadcrumb und Artikel (BlogPosting) für einen Ratgeber-Beitrag. */
export const postGraph = (post: Post): Graph => {
  const pageURL = absoluteURL(`/ratgeber/${post.slug}`)

  const breadcrumb: BreadcrumbList = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ratgeber', item: absoluteURL('/ratgeber') },
      { '@type': 'ListItem', position: 2, name: post.title, item: pageURL },
    ],
  }

  const article: BlogPosting = {
    '@type': 'BlogPosting',
    '@id': `${pageURL}#artikel`,
    headline: post.title,
    description: post.excerpt,
    url: pageURL,
    mainEntityOfPage: pageURL,
    image: mediaURL(post.heroImage),
    datePublished: post.publishedAt,
    dateModified: postModifiedAt(post),
    inLanguage: 'de-DE',
    articleSection: postCategories.find((c) => c.value === post.category)?.label as string | undefined,
    // Kein Personen-Autor: Die Beiträge stammen von der Redaktion des Händlers
    author: organizationRef(),
    publisher: organizationRef(),
  }

  return { '@context': 'https://schema.org', '@graph': [breadcrumb, article] }
}
