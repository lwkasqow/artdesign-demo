import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export interface LoginOptions {
  page: Page
  serverURL?: string
  user: {
    email: string
    password: string
  }
}

/**
 * Meldet sich über die Login-Seite im Admin an und wartet auf das Dashboard.
 * Der Admin ist auf Deutsch eingestellt, das Dashboard erkennt man an der Überschrift „Sammlungen“.
 */
export async function login({ page, serverURL = 'http://localhost:3000', user }: LoginOptions): Promise<void> {
  await page.goto(`${serverURL}/admin/login`)

  await page.fill('#field-email', user.email)
  await page.fill('#field-password', user.password)
  await page.click('button[type="submit"]')

  await page.waitForURL(`${serverURL}/admin`)
  await expect(page.getByRole('heading', { name: 'Sammlungen' })).toBeVisible()
}
