import { describe, expect, it } from 'vitest'

import { slugify } from '@/utilities/slugify'

describe('slugify', () => {
  it('schreibt Umlaute und ß deutsch um', () => {
    expect(slugify('Möbel-Wochen 2026')).toBe('moebel-wochen-2026')
    expect(slugify('Größe & Maß')).toBe('groesse-mass')
    expect(slugify('ÄRGER ÜBER ÖL')).toBe('aerger-ueber-oel')
  })

  it('entfernt Akzente, statt den Buchstaben zu verlieren', () => {
    expect(slugify('Café Crème')).toBe('cafe-creme')
  })

  it('fasst Sonderzeichen und Leerraum zu einem Bindestrich zusammen und kürzt die Ränder', () => {
    expect(slugify('  --Winter   Sale!--  ')).toBe('winter-sale')
    expect(slugify('Sofa/Sessel (Set)')).toBe('sofa-sessel-set')
  })

  it('liefert für Text ohne Buchstaben oder Ziffern einen leeren Slug', () => {
    expect(slugify('!!!')).toBe('')
  })
})
