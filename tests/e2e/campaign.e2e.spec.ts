import { expect, type Page, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'
import { cleanupFixtures, createCampaignWithOffer, createTestImage, emptyFixtures } from '../helpers/fixtures'

/**
 * Aktionsseite mit eigenen Testaktionen: eine laufende, eine beendete und eine, die während des Tests endet.
 * Prüft, was Besucher:innen und Suchmaschinen sehen: Hinweis, robots-Angabe und Angebote im JSON-LD.
 */
const fixtures = emptyFixtures()
let payload: Payload
let running: Awaited<ReturnType<typeof createCampaignWithOffer>>
let ended: Awaited<ReturnType<typeof createCampaignWithOffer>>

const day = 86_400_000

/** Alle JSON-LD-Blöcke der Seite als ein Text. */
const jsonLd = async (page: Page) => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')

test.beforeAll(async () => {
  payload = await getPayload({ config })
  fixtures.imageId = await createTestImage(payload)
  const now = Date.now()
  running = await createCampaignWithOffer(payload, fixtures, {
    title: 'Laufende Testaktion',
    status: 'published',
    startDate: new Date(now - day),
    endDate: new Date(now + 7 * day),
  })
  ended = await createCampaignWithOffer(payload, fixtures, {
    title: 'Beendete Testaktion',
    status: 'published',
    startDate: new Date(now - 14 * day),
    endDate: new Date(now - day),
  })
})

test.afterAll(async () => {
  if (payload) await cleanupFixtures(payload, fixtures)
})

test('laufende Aktion: Seitenkopf, Angebot und Preise im JSON-LD', async ({ page }) => {
  await page.goto(`/aktion/${running.campaign.slug}`)
  await expect(page.locator('h1')).toHaveText('Laufende Testaktion')
  await expect(page.getByText(running.offer.name)).toBeVisible()
  await expect(page.getByText('Diese Aktion ist beendet')).toHaveCount(0)
  expect(await jsonLd(page)).toContain('"@type":"Offer"')
})

test('beendete Aktion: Hinweis, noindex und keine Preise im JSON-LD', async ({ page }) => {
  await page.goto(`/aktion/${ended.campaign.slug}`)
  await expect(page.getByRole('status')).toContainText('Diese Aktion ist beendet.')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(await jsonLd(page)).not.toContain('"@type":"Offer"')
})

test('Aktion, die gerade endet, ist schon beim ersten Abruf danach beendet', async ({ page }) => {
  // Genug Vorlauf für den ersten Abruf, auch wenn der Dev-Server die Seite erst kompilieren muss
  const endDate = new Date(Date.now() + 20_000)
  const { campaign } = await createCampaignWithOffer(payload, fixtures, {
    title: 'Endet gleich',
    status: 'published',
    startDate: new Date(Date.now() - day),
    endDate,
  })

  await page.goto(`/aktion/${campaign.slug}`)
  expect(Date.now()).toBeLessThan(endDate.getTime())
  await expect(page.getByText('Diese Aktion ist beendet')).toHaveCount(0)
  expect(await jsonLd(page)).toContain('"@type":"Offer"')

  await page.waitForTimeout(endDate.getTime() - Date.now() + 1_000)

  await page.goto(`/aktion/${campaign.slug}`)
  await expect(page.getByRole('status')).toContainText('Diese Aktion ist beendet.')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  expect(await jsonLd(page)).not.toContain('"@type":"Offer"')
})
