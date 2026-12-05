import { beforeAll, describe, expect, it } from 'vitest'

import type { Campaign, Media, Offer } from '@/payload-types'
import { campaignGraph } from '@/utilities/structuredData'

type Node = Record<string, unknown> & { '@type': string }

const image = { id: 1, url: '/api/media/file/sofa.jpg', alt: 'Sofa' } as Media

// Nur die Felder, die campaignGraph liest; der Rest einer Aktion spielt hier keine Rolle
const campaign = {
  id: 1,
  title: 'Winter-Sale',
  slug: 'winter-sale',
  startDate: '2026-12-01T00:00:00.000Z',
  // 23:30 UTC ist in Deutschland schon der 1. Januar
  endDate: '2026-12-31T23:30:00.000Z',
  layout: [
    { blockType: 'faq', items: [{ question: 'Gilt die Aktion online?', answer: 'Nur in den Filialen.' }] },
    { blockType: 'offerGrid', headline: 'Angebote' },
    { blockType: 'faq', items: [{ question: 'Gibt es Lieferung?', answer: 'Ja, gegen Aufpreis.' }] },
  ],
} as unknown as Campaign

const offers = [
  { id: 1, name: 'Sofa Lund', image, price: 799, oldPrice: 1199, category: 'living', campaign: 1 },
  { id: 2, name: 'Regal Arne', image, price: 149.5, oldPrice: 199, category: 'storage', campaign: 1 },
] as unknown as Offer[]

const nodesOf = (graph: ReturnType<typeof campaignGraph>) => (graph as unknown as { '@graph': Node[] })['@graph']
const byType = (nodes: Node[], type: string) => nodes.filter((node) => node['@type'] === type)

describe('campaignGraph', () => {
  beforeAll(() => {
    process.env.SERVER_URL = 'https://demo.example'
  })

  it('beschreibt laufende Angebote als Product mit Offer, Aktionspreis und Streichpreis', () => {
    const nodes = nodesOf(campaignGraph({ campaign, offers, includeOffers: true }))
    const [list] = byType(nodes, 'ItemList') as Array<Node & { itemListElement: Array<{ position: number; item: Node }> }>
    expect(list.numberOfItems).toBe(2)

    const product = list.itemListElement[1].item as Node & { offers: Node & { priceSpecification: Node[] } }
    expect(product).toMatchObject({ '@type': 'Product', name: 'Regal Arne', category: 'Schränke & Regale' })
    expect(product.image).toBe('https://demo.example/api/media/file/sofa.jpg')
    expect(product.offers).toMatchObject({
      '@type': 'Offer',
      url: 'https://demo.example/aktion/winter-sale',
      price: '149.50',
      priceCurrency: 'EUR',
      validFrom: campaign.startDate,
    })
    expect(product.offers.priceSpecification).toContainEqual(
      expect.objectContaining({ priceType: 'https://schema.org/StrikethroughPrice', price: '199.00' }),
    )
  })

  it('setzt priceValidUntil auf den Kalendertag des Aktionsendes in deutscher Zeit', () => {
    const nodes = nodesOf(campaignGraph({ campaign, offers, includeOffers: true }))
    const [list] = byType(nodes, 'ItemList') as Array<Node & { itemListElement: Array<{ item: { offers: Node } }> }>
    expect(list.itemListElement[0].item.offers.priceValidUntil).toBe('2027-01-01')
  })

  it('lässt Angebote weg, wenn die Aktion nicht läuft, damit keine veralteten Preise in Suchergebnissen stehen', () => {
    const nodes = nodesOf(campaignGraph({ campaign, offers, includeOffers: false }))
    expect(byType(nodes, 'ItemList')).toHaveLength(0)
    expect(JSON.stringify(nodes)).not.toContain('"Offer"')
  })

  it('fasst alle FAQ-Blöcke der Seite zu genau einer FAQPage zusammen', () => {
    const nodes = nodesOf(campaignGraph({ campaign, offers, includeOffers: true }))
    const faqs = byType(nodes, 'FAQPage') as Array<Node & { mainEntity: Node[] }>
    expect(faqs).toHaveLength(1)
    expect(faqs[0].mainEntity.map((question) => question.name)).toEqual([
      'Gilt die Aktion online?',
      'Gibt es Lieferung?',
    ])
  })

  it('enthält immer die Brotkrumen-Navigation zur Aktion', () => {
    const nodes = nodesOf(campaignGraph({ campaign, offers: [], includeOffers: true }))
    const [breadcrumb] = byType(nodes, 'BreadcrumbList') as Array<Node & { itemListElement: Node[] }>
    expect(breadcrumb.itemListElement.at(-1)).toMatchObject({
      name: 'Winter-Sale',
      item: 'https://demo.example/aktion/winter-sale',
    })
    expect(byType(nodes, 'ItemList')).toHaveLength(0)
  })
})
