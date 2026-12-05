import { expect, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'
import { cleanupFixtures, createCampaignWithOffer, createTestImage, emptyFixtures } from '../helpers/fixtures'

/**
 * Anonymer Abruf der Angebote über REST und GraphQL: Angebote einer Aktion im Entwurf dürfen nicht
 * herauskommen, weder in der Liste noch per ID (Zugriffsregel in src/access).
 */
const fixtures = emptyFixtures()
let payload: Payload
let draftOffer: { id: number; name: string }
let publishedOffer: { id: number; name: string }

const day = 86_400_000

test.beforeAll(async () => {
  payload = await getPayload({ config })
  fixtures.imageId = await createTestImage(payload)
  const period = { startDate: new Date(Date.now() + 7 * day), endDate: new Date(Date.now() + 14 * day) }
  draftOffer = (await createCampaignWithOffer(payload, fixtures, { title: 'Geheim geplant', status: 'draft', ...period })).offer
  publishedOffer = (await createCampaignWithOffer(payload, fixtures, { title: 'Angekuendigt', status: 'published', ...period }))
    .offer
})

test.afterAll(async () => {
  if (payload) await cleanupFixtures(payload, fixtures)
})

test('REST: anonyme Liste enthält nur Angebote veröffentlichter Aktionen', async ({ request }) => {
  const response = await request.get('/api/offers', {
    params: { 'where[id][in]': `${draftOffer.id},${publishedOffer.id}`, limit: 100, depth: 0 },
  })
  expect(response.ok()).toBe(true)
  const { docs } = (await response.json()) as { docs: Array<{ id: number }> }
  expect(docs.map((offer) => offer.id)).toEqual([publishedOffer.id])
})

test('REST: Angebot einer Aktion im Entwurf ist anonym auch per ID nicht abrufbar', async ({ request }) => {
  const response = await request.get(`/api/offers/${draftOffer.id}`)
  expect(response.status()).toBe(404)
  expect(await response.text()).not.toContain(draftOffer.name)
})

test('GraphQL: anonyme Abfrage enthält nur Angebote veröffentlichter Aktionen', async ({ request }) => {
  const response = await request.post('/api/graphql', {
    data: {
      // GraphQL kennt für IDs kein „in“, deshalb zwei Bedingungen mit OR
      query: `{ Offers(where: { OR: [{ id: { equals: ${draftOffer.id} } }, { id: { equals: ${publishedOffer.id} } }] }, limit: 100) { docs { id name } } }`,
    },
  })
  const body = (await response.json()) as { data?: { Offers: { docs: Array<{ id: number }> } }; errors?: unknown }
  expect(body.errors).toBeUndefined()
  expect(body.data?.Offers.docs.map((offer) => offer.id)).toEqual([publishedOffer.id])
})
