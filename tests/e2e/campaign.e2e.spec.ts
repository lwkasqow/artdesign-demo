import { expect, type Page, test } from '@playwright/test'
import { getPayload, type Payload } from 'payload'

import config from '../../src/payload.config'
import type { Campaign } from '../../src/payload-types'
import { cleanupFixtures, createCampaignWithOffer, createTestImage, emptyFixtures } from '../helpers/fixtures'

/**
 * Aktionsseite mit eigenen Testaktionen: eine kommende, eine laufende, eine beendete und eine, die während des
 * Tests endet. Prüft, was Besucher:innen und Suchmaschinen sehen: Hinweis, Countdown, robots-Angabe und Angebote
 * im JSON-LD.
 *
 * Der Testserver läuft mit SITE_INDEXABLE=true (playwright.config.ts). Nur dann hat die robots-Angabe einen
 * Unterschied zu prüfen: laufend „index, follow“, beendet „noindex, follow“. Im Normalbetrieb der Demo steht
 * auf jeder Seite „noindex, nofollow“.
 */
const fixtures = emptyFixtures()
let payload: Payload
let upcoming: Awaited<ReturnType<typeof createCampaignWithOffer>>
let running: Awaited<ReturnType<typeof createCampaignWithOffer>>
let ended: Awaited<ReturnType<typeof createCampaignWithOffer>>

const day = 86_400_000
const withCountdown: Campaign['layout'] = [
  { blockType: 'countdown', headline: 'Die Aktion endet in' },
  { blockType: 'offerGrid', headline: 'Angebote' },
]

/** Alle JSON-LD-Blöcke der Seite als ein Text. */
const jsonLd = async (page: Page) => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')
const robots = (page: Page) => page.locator('meta[name="robots"]')

test.beforeAll(async () => {
  payload = await getPayload({ config })
  fixtures.imageId = await createTestImage(payload)
  const now = Date.now()
  upcoming = await createCampaignWithOffer(payload, fixtures, {
    title: 'Kommende Testaktion',
    status: 'published',
    startDate: new Date(now + 3 * day),
    endDate: new Date(now + 10 * day),
    layout: withCountdown,
  })
  running = await createCampaignWithOffer(payload, fixtures, {
    title: 'Laufende Testaktion',
    status: 'published',
    startDate: new Date(now - day),
    endDate: new Date(now + 7 * day),
    layout: withCountdown,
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

test('laufende Aktion: Seitenkopf, Angebot, Countdown bis zum Ende, indexierbar, Preise im JSON-LD', async ({
  page,
}) => {
  await page.goto(`/aktion/${running.campaign.slug}`)
  await expect(page.locator('h1')).toHaveText('Laufende Testaktion')
  await expect(page.getByText(running.offer.name)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Die Aktion endet in' })).toBeVisible()
  await expect(page.getByText('Endet am')).toBeVisible()
  await expect(page.getByText('Diese Aktion ist beendet')).toHaveCount(0)
  await expect(robots(page), 'Testserver muss mit SITE_INDEXABLE=true laufen').toHaveAttribute(
    'content',
    'index, follow',
  )
  expect(await jsonLd(page)).toContain('"@type":"Offer"')
})

test('kommende Aktion: Hinweis auf den Start und Countdown bis zum Start', async ({ page }) => {
  await page.goto(`/aktion/${upcoming.campaign.slug}`)
  await expect(page.getByRole('status')).toContainText('Diese Aktion startet am')
  await expect(page.getByRole('heading', { name: 'Die Aktion beginnt in' })).toBeVisible()
  await expect(page.getByText('Beginnt am')).toBeVisible()
  await expect(page.getByText('Endet am')).toHaveCount(0)
  expect(await jsonLd(page)).not.toContain('"@type":"Offer"')
})

test('beendete Aktion: Hinweis, noindex und keine Preise im JSON-LD', async ({ page }) => {
  await page.goto(`/aktion/${ended.campaign.slug}`)
  await expect(page.getByRole('status')).toContainText('Diese Aktion ist beendet.')
  await expect(robots(page)).toHaveAttribute('content', 'noindex, follow')
  expect(await jsonLd(page)).not.toContain('"@type":"Offer"')
})

test('Aktion, die gerade endet: offener Tab wechselt auf „beendet“, der nächste Abruf ist beendet', async ({
  page,
}) => {
  // Genug Vorlauf für den ersten Abruf, auch wenn der Dev-Server die Seite erst kompilieren muss
  const endDate = new Date(Date.now() + 20_000)
  const { campaign } = await createCampaignWithOffer(payload, fixtures, {
    title: 'Endet gleich',
    status: 'published',
    startDate: new Date(Date.now() - day),
    endDate,
    layout: withCountdown,
  })

  await page.goto(`/aktion/${campaign.slug}`)
  expect(Date.now()).toBeLessThan(endDate.getTime())
  await expect(page.getByText('Endet am')).toBeVisible()
  await expect(page.getByText('Diese Aktion ist beendet')).toHaveCount(0)
  await expect(robots(page)).toHaveAttribute('content', 'index, follow')
  expect(await jsonLd(page)).toContain('"@type":"Offer"')

  await page.waitForTimeout(endDate.getTime() - Date.now() + 1_000)

  // Ohne neuen Abruf: Der Countdown im offenen Tab zeigt jetzt „beendet“
  await expect(page.getByText('Diese Aktion ist beendet.')).toBeVisible()
  await expect(page.getByText('Endet am')).toHaveCount(0)

  // Erster Abruf nach dem Ende: Hinweis, noindex, keine Preise
  await page.goto(`/aktion/${campaign.slug}`)
  await expect(page.getByRole('status')).toContainText('Diese Aktion ist beendet.')
  await expect(robots(page)).toHaveAttribute('content', 'noindex, follow')
  expect(await jsonLd(page)).not.toContain('"@type":"Offer"')
})
