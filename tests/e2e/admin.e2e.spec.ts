import { expect, type Page, test } from '@playwright/test'

import { login } from '../helpers/login'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    await seedTestUser()
    page = await (await browser.newContext()).newPage()
    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('zeigt nach dem Login das Dashboard', async () => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: 'Sammlungen' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Alle Aktionen anzeigen' })).toBeVisible()
  })

  test('zeigt die Liste der Benutzer:innen', async () => {
    await page.goto('/admin/collections/users')
    await expect(page.locator('h1', { hasText: 'Benutzer:innen' }).first()).toBeVisible()
  })

  test('öffnet das Formular für eine neue Aktion', async () => {
    await page.goto('/admin/collections/campaigns/create')
    await expect(page).toHaveURL(/\/admin\/collections\/campaigns\/[a-zA-Z0-9-_]+/)
    await expect(page.locator('input[name="title"]')).toBeVisible()
  })
})
