import { expect, test } from '@playwright/test'
import { readFileSync } from 'fs'
import path from 'path'

import type { LegacyRedirect } from '../../src/migration/types'

/**
 * Jede alte WordPress-Adresse aus redirects.json muss mit genau einem 301 auf ihr Ziel zeigen,
 * und das Ziel muss direkt antworten (200), ohne weitere Weiterleitung.
 */
const redirects: LegacyRedirect[] = JSON.parse(
  readFileSync(path.resolve(process.cwd(), 'src/migration/redirects.json'), 'utf8'),
)

const pathOf = (location: string | undefined) => new URL(location ?? '', 'http://localhost:3000').pathname

for (const { from, to } of redirects) {
  test(`${from} → ${to}: genau ein 301`, async ({ request }) => {
    const first = await request.get(from, { maxRedirects: 0 })
    expect(first.status()).toBe(301)
    expect(pathOf(first.headers().location)).toBe(to)

    const target = await request.get(to, { maxRedirects: 0 })
    expect(target.status()).toBe(200)
  })
}

test('alte Adresse ohne Schrägstrich am Ende wird ebenfalls mit einem 301 weitergeleitet', async ({ request }) => {
  const { from, to } = redirects.find((redirect) => redirect.type === 'post')!
  const response = await request.get(from.replace(/\/$/, ''), { maxRedirects: 0 })
  expect(response.status()).toBe(301)
  expect(pathOf(response.headers().location)).toBe(to)
})
