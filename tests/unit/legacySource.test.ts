import { pathToRegexp } from 'next/dist/compiled/path-to-regexp'
import { describe, expect, it } from 'vitest'

import { legacySource } from '@/migration/legacySource'
import redirects from '@/migration/redirects.json'

/** Prüft mit demselben Pfad-Matcher, den Next.js für `redirects()` nutzt. */
const matches = (source: string, path: string) => pathToRegexp(source).test(path)

describe('legacySource', () => {
  it('macht den Schrägstrich am Ende optional', () => {
    const source = legacySource('/2024/03/sofa-kaufen-ratgeber/')
    expect(source).toBe('/2024/03/sofa-kaufen-ratgeber{/}?')
    expect(matches(source, '/2024/03/sofa-kaufen-ratgeber/')).toBe(true)
    expect(matches(source, '/2024/03/sofa-kaufen-ratgeber')).toBe(true)
  })

  it('trifft keine längeren oder anderen Pfade', () => {
    const source = legacySource('/2024/03/sofa-kaufen-ratgeber/')
    expect(matches(source, '/2024/03/sofa-kaufen-ratgeber/kommentare')).toBe(false)
    expect(matches(source, '/2024/03/sofa-kaufen')).toBe(false)
  })

  it('nimmt Sonderzeichen wörtlich statt als Parameter oder Muster', () => {
    const source = legacySource('/angebote:sommer(2024)+/')
    expect(source).toBe('/angebote\\:sommer\\(2024\\)\\+{/}?')
    expect(matches(source, '/angebote:sommer(2024)+')).toBe(true)
    expect(matches(source, '/angebote')).toBe(false)
  })

  it('erzeugt für jeden Eintrag der echten Redirect-Liste ein gültiges Muster, das den alten Pfad trifft', () => {
    expect(redirects.length).toBeGreaterThanOrEqual(5)
    for (const { from } of redirects) {
      expect(matches(legacySource(from), from), from).toBe(true)
    }
  })
})
