import type { Payload } from 'payload'
import sharp from 'sharp'

import type { Campaign } from '../../src/payload-types'

/**
 * Testdaten für Integrations- und E2E-Tests, angelegt über Payloads Local API.
 * Jeder Test räumt seine Daten selbst wieder weg (cleanupFixtures), die Demo-Inhalte bleiben unberührt.
 */

export type Fixtures = {
  imageId: number
  campaignIds: number[]
  offerIds: number[]
  userIds: number[]
}

export const emptyFixtures = (): Fixtures => ({ imageId: 0, campaignIds: [], offerIds: [], userIds: [] })

/** Ein kleines Bild in der Mediathek: Seitenkopf und Angebote brauchen eins (Pflichtfeld). */
export const createTestImage = async (payload: Payload): Promise<number> => {
  const data = await sharp({ create: { width: 16, height: 9, channels: 3, background: '#d6c7a1' } })
    .png()
    .toBuffer()
  const media = await payload.create({
    collection: 'media',
    data: { alt: 'Testbild' },
    file: { data, mimetype: 'image/png', name: `test-${Date.now()}.png`, size: data.length },
  })
  return media.id
}

type CampaignInput = {
  title: string
  status: 'draft' | 'published'
  startDate: Date
  endDate: Date
  /** Blöcke der Seite; Standard ist nur das Angebotsraster */
  layout?: Campaign['layout']
}

/** Eine Aktion mit genau einem Angebot. Slug mit Zeitstempel, damit parallele Läufe sich nicht stören. */
export const createCampaignWithOffer = async (
  payload: Payload,
  fixtures: Fixtures,
  { title, status, startDate, endDate, layout = [{ blockType: 'offerGrid', headline: 'Angebote' }] }: CampaignInput,
) => {
  const slug = `test-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
  const campaign = await payload.create({
    collection: 'campaigns',
    draft: status === 'draft',
    data: {
      title,
      slug,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      hero: { image: fixtures.imageId, headline: title },
      layout,
      _status: status,
    },
  })
  fixtures.campaignIds.push(campaign.id)

  const offer = await payload.create({
    collection: 'offers',
    data: {
      name: `Testangebot ${title}`,
      image: fixtures.imageId,
      oldPrice: 999,
      price: 799,
      category: 'living',
      campaign: campaign.id,
    },
  })
  fixtures.offerIds.push(offer.id)

  return { campaign, offer }
}

/** Eine Redakteurin für Abfragen „als eingeloggte Nutzerin“. */
export const createTestUser = async (payload: Payload, fixtures: Fixtures) => {
  const user = await payload.create({
    collection: 'users',
    data: { email: `test-${Date.now()}@example.test`, password: `test-${Date.now()}-Passwort` },
  })
  fixtures.userIds.push(user.id)
  return user
}

export const cleanupFixtures = async (payload: Payload, fixtures: Fixtures) => {
  for (const id of fixtures.offerIds) await payload.delete({ collection: 'offers', id })
  for (const id of fixtures.campaignIds) await payload.delete({ collection: 'campaigns', id })
  for (const id of fixtures.userIds) await payload.delete({ collection: 'users', id })
  if (fixtures.imageId) await payload.delete({ collection: 'media', id: fixtures.imageId })
}
