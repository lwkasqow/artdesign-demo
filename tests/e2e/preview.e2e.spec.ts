import { expect, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'
import { cleanupFixtures, createCampaignWithOffer, createTestImage, emptyFixtures } from '../helpers/fixtures'
import { login } from '../helpers/login'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

/**
 * Live-Vorschau: Redakteur:innen sehen eine Aktion im Entwurf samt Angeboten, Besucher:innen nicht.
 * Dazu die Prüfung des Weiterleitungsziels der Vorschau-Route (keine offene Weiterleitung).
 */
const fixtures = emptyFixtures()
let payload: Payload
let draft: Awaited<ReturnType<typeof createCampaignWithOffer>>

const day = 86_400_000

test.beforeAll(async () => {
  await seedTestUser()
  payload = await getPayload({ config })
  fixtures.imageId = await createTestImage(payload)
  draft = await createCampaignWithOffer(payload, fixtures, {
    title: 'Entwurf in Arbeit',
    status: 'draft',
    startDate: new Date(Date.now() + 7 * day),
    endDate: new Date(Date.now() + 14 * day),
  })
})

test.afterAll(async () => {
  if (payload) await cleanupFixtures(payload, fixtures)
  await cleanupTestUser()
})

test('Besucher:innen sehen eine Aktion im Entwurf nicht', async ({ page }) => {
  const response = await page.goto(`/aktion/${draft.campaign.slug}`)
  expect(response?.status()).toBe(404)
})

test('Vorschau ohne Login wird abgelehnt', async ({ request }) => {
  const response = await request.get(`/next/preview?path=/aktion/${draft.campaign.slug}`, { maxRedirects: 0 })
  expect(response.status()).toBe(403)
})

test('eingeloggt zeigt die Vorschau die Aktion im Entwurf samt Angebot', async ({ page }) => {
  await login({ page, user: testUser })
  await page.goto(`/next/preview?path=/aktion/${draft.campaign.slug}`)
  await expect(page).toHaveURL(new RegExp(`/aktion/${draft.campaign.slug}$`))
  await expect(page.locator('h1')).toHaveText('Entwurf in Arbeit')
  await expect(page.getByText(draft.offer.name)).toBeVisible()
})

test('Vorschau-Route lehnt Weiterleitungen auf fremde Domains ab', async ({ page }) => {
  await login({ page, user: testUser })
  for (const target of ['//evil.com', '/%5Cevil.com', 'https://evil.com/']) {
    const response = await page.request.get(`/next/preview?path=${target}`, { maxRedirects: 0 })
    expect(response.status(), target).toBe(400)
  }
})
