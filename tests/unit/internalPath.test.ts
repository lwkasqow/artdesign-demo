import { describe, expect, it } from 'vitest'

import { internalPath } from '@/utilities/internalPath'

describe('internalPath (Ziel der Vorschau-Weiterleitung)', () => {
  it.each([
    ['/', '/'],
    ['/aktion/winter-sale', '/aktion/winter-sale'],
    ['/aktion/winter-sale?x=1#a', '/aktion/winter-sale?x=1#a'],
    ['/ratgeber', '/ratgeber'],
    ['/ratgeber/sofa-kaufen-ratgeber', '/ratgeber/sofa-kaufen-ratgeber'],
    ['/filialen', '/filialen'],
    ['/impressum', '/impressum'],
    ['/datenschutz', '/datenschutz'],
  ])('lässt die Seite %s durch', (target, expected) => {
    expect(internalPath(target)).toBe(expected)
  })

  it.each([
    ['protokoll-relative URL', '//evil.com'],
    ['Backslash, den Browser wie „/“ lesen', '/\\evil.com'],
    ['„.“-Segment vor zwei Schrägstrichen', '/.//evil.com'],
    ['„..“-Segment vor zwei Schrägstrichen', '/..//evil.com'],
    ['aufgelöstes „..“ hinter einem Segment', '/a/..//evil.com'],
    ['relativer Pfad mit Backslash', './\\evil.com'],
    ['eigene Hilfs-Domain mit zwei Schrägstrichen', 'http://intern.invalid//evil.com'],
    ['absolute URL', 'https://evil.com'],
    ['absolute URL mit Pfad', 'https://evil.com/aktion/winter-sale'],
    ['kodierte Schrägstriche', '%2F%2Fevil.com'],
    ['kodierte Schrägstriche nach „/“', '/%2F%2Fevil.com'],
    ['kodierter Backslash', '/%5Cevil.com'],
    ['Tab zwischen den Schrägstrichen', '/\t/evil.com'],
    ['Zeilenumbruch zwischen den Schrägstrichen', '/\n/evil.com'],
    ['Wagenrücklauf zwischen den Schrägstrichen', '/\r/evil.com'],
    ['Tab am Anfang', '\t//evil.com'],
    ['Leerzeichen am Anfang', ' //evil.com'],
    ['javascript:-URL', 'javascript:alert(1)'],
    ['unbekannte Seite', '/admin'],
    ['Slug mit Großbuchstaben', '/aktion/Winter-Sale'],
    ['leerer Slug', '/aktion/'],
  ])('blockt %s', (_name, target) => {
    expect(internalPath(target)).toBeNull()
  })

  it('blockt leere Angaben', () => {
    expect(internalPath('')).toBeNull()
    expect(internalPath(null)).toBeNull()
    expect(internalPath(undefined)).toBeNull()
  })
})
