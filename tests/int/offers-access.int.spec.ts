import config from '@/payload.config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  cleanupFixtures,
  createCampaignWithOffer,
  createTestImage,
  createTestUser,
  emptyFixtures,
} from '../helpers/fixtures'

/**
 * Zugriffsregel für Angebote (src/access: campaignPublishedOrAuthenticated), geprüft über die Local API
 * mit `overrideAccess: false`: Das ist dieselbe Prüfung, die REST, GraphQL und das Frontend durchlaufen.
 * Braucht eine Datenbank (DATABASE_URL), legt eigene Testdaten an und löscht sie danach wieder.
 */
const fixtures = emptyFixtures()
let payload: Payload
let draftOfferId: number
let publishedOfferId: number

const day = 86_400_000

describe('Angebote: Zugriff', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    fixtures.imageId = await createTestImage(payload)

    const now = Date.now()
    const period = { startDate: new Date(now + 7 * day), endDate: new Date(now + 14 * day) }
    const draft = await createCampaignWithOffer(payload, fixtures, { title: 'Geplant', status: 'draft', ...period })
    const published = await createCampaignWithOffer(payload, fixtures, { title: 'Freigegeben', status: 'published', ...period })
    draftOfferId = draft.offer.id
    publishedOfferId = published.offer.id
  })

  afterAll(async () => {
    if (payload) await cleanupFixtures(payload, fixtures)
  })

  it('zeigt Besucher:innen nur Angebote veröffentlichter Aktionen', async () => {
    const { docs } = await payload.find({
      collection: 'offers',
      overrideAccess: false,
      where: { id: { in: [draftOfferId, publishedOfferId] } },
    })
    expect(docs.map((offer) => offer.id)).toEqual([publishedOfferId])
  })

  it('liefert Besucher:innen ein Angebot einer Aktion im Entwurf auch per ID nicht aus', async () => {
    await expect(payload.findByID({ collection: 'offers', id: draftOfferId, overrideAccess: false })).rejects.toThrow()
  })

  it('zeigt eingeloggten Nutzer:innen alle Angebote', async () => {
    const user = await createTestUser(payload, fixtures)
    const { docs } = await payload.find({
      collection: 'offers',
      overrideAccess: false,
      user,
      where: { id: { in: [draftOfferId, publishedOfferId] } },
      sort: 'id',
    })
    expect(docs.map((offer) => offer.id)).toEqual([draftOfferId, publishedOfferId].sort((a, b) => a - b))
  })
})
