import { expect, test } from '@playwright/test'

test.describe('Startseite', () => {
  test('zeigt Titel und Überschrift', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Wohnhaus Niederrhein/)
    await expect(page.locator('h1').first()).toHaveText('Aktuelle Aktionen bei Wohnhaus Niederrhein')
  })
})
