import { describe, expect, it, vi } from 'vitest'

import { type ContentImage, prepareContent } from '@/migration/html'

/** Simuliert die Übernahme in die Mediathek: jedes Bild bekommt eine fortlaufende ID ab 100. */
const fakeImport = () => {
  let next = 100
  return vi.fn(async (_image: ContentImage) => next++)
}

const rewriteLink = (href: string) => href.replace('http://localhost:8080/2024/03/sofa-kaufen-ratgeber/', '/ratgeber/sofa-kaufen-ratgeber')

describe('prepareContent', () => {
  it('ersetzt Bilder samt <figure> durch Upload-Knoten und merkt sich die Bildunterschrift', async () => {
    const importImage = fakeImport()
    const html = `<p>Text</p>
<figure class="wp-block-image"><img src="/wp-content/uploads/sessel-1024x768.jpg" alt="Sessel in Petrol" class="wp-image-42"><figcaption>Ein Sessel</figcaption></figure>`

    const result = await prepareContent(html, { importImage, rewriteLink })

    expect(importImage).toHaveBeenCalledWith({
      wordpressId: 42,
      src: '/wp-content/uploads/sessel-1024x768.jpg',
      alt: 'Sessel in Petrol',
      caption: 'Ein Sessel',
    })
    expect(result.html).toBe(
      '<p>Text</p><img data-lexical-upload-id="100" data-lexical-upload-relation-to="media">',
    )
    expect(result.captions.get(100)).toBe('Ein Sessel')
  })

  it('übernimmt Bilder ohne WordPress-ID und ohne Unterschrift', async () => {
    const result = await prepareContent('<p><img src="/bild.jpg" alt=""></p>', { importImage: fakeImport(), rewriteLink })
    expect(result.html).toBe('<p><img data-lexical-upload-id="100" data-lexical-upload-relation-to="media"></p>')
    expect(result.captions.size).toBe(0)
  })

  it('schreibt interne Links auf die neue Adresse um', async () => {
    const html = '<p><a href="http://localhost:8080/2024/03/sofa-kaufen-ratgeber/">Sofa-Ratgeber</a></p>'
    const result = await prepareContent(html, { importImage: fakeImport(), rewriteLink })
    expect(result.html).toBe('<p><a href="/ratgeber/sofa-kaufen-ratgeber">Sofa-Ratgeber</a></p>')
  })

  it('macht aus Absätzen und Quelle eines Zitats Zeilen, weil Zitate in Lexical keine Absätze kennen', async () => {
    const html = '<blockquote><p>Erste Zeile</p><p>Zweite Zeile</p><cite>Kundin aus Moers</cite></blockquote>'
    const result = await prepareContent(html, { importImage: fakeImport(), rewriteLink })
    expect(result.html).toBe('<blockquote>Erste Zeile<br>Zweite Zeile<br>– Kundin aus Moers</blockquote>')
  })

  it('entfernt Leerraum zwischen Blöcken und Listeneinträgen, damit keine leeren Absätze entstehen', async () => {
    const html = '<p>A</p>\n\n<ul>\n  <li>eins</li>\n  <li>zwei</li>\n</ul>\n'
    const result = await prepareContent(html, { importImage: fakeImport(), rewriteLink })
    expect(result.html).toBe('<p>A</p><ul><li>eins</li><li>zwei</li></ul>')
  })
})
