import { describe, expect, it } from 'vitest'

import { internalPath } from '@/utilities/internalPath'

describe('internalPath (Ziel der Vorschau-Weiterleitung)', () => {
  it('lässt Pfade auf dieser Website mit Query und Anker durch', () => {
    expect(internalPath('/')).toBe('/')
    expect(internalPath('/aktion/winter-sale?preview=1#angebote')).toBe('/aktion/winter-sale?preview=1#angebote')
  })

  it.each([
    ['protokoll-relative URL', '//evil.com'],
    ['Backslash, den Browser wie „/“ lesen', '/\\evil.com'],
    ['Tab, den Browser vorher entfernen', '/\t/evil.com'],
    ['absolute URL', 'https://evil.com/aktion'],
    ['javascript:-URL', 'javascript:alert(1)'],
  ])('blockt %s', (_name, target) => {
    expect(internalPath(target)).toBeNull()
  })

  it('blockt leere Angaben', () => {
    expect(internalPath('')).toBeNull()
    expect(internalPath(null)).toBeNull()
  })

  it('lässt kodierte Schrägstriche als harmlosen Pfad stehen', () => {
    expect(internalPath('/%2F%2Fevil.com')).toBe('/%2F%2Fevil.com')
  })
})
