import { JSDOM } from 'jsdom'

/** Klartext aus WordPress-HTML: Tags weg, Entities wie &#8211; oder &amp; aufgelöst. */
export const htmlToText = (html: string): string => (JSDOM.fragment(html).textContent ?? '').replace(/\s+/g, ' ').trim()

export type ContentImage = {
  /** WordPress-ID aus der Klasse „wp-image-123“, falls vorhanden */
  wordpressId: number | null
  src: string
  alt: string
  caption: string
}

type PrepareOptions = {
  /** Übernimmt ein Bild nach Payload und gibt die ID des Bild-Dokuments zurück */
  importImage: (image: ContentImage) => Promise<number>
  /** Schreibt einen Link um: alte WordPress-URL → neuer Pfad */
  rewriteLink: (href: string) => string
}

/**
 * Bereitet den HTML-Inhalt eines Beitrags für Payloads HTML→Lexical-Konverter vor:
 * - Bilder nach Payload übernehmen und durch <img data-lexical-upload-id="…"> ersetzen.
 *   Daraus macht der Konverter Upload-Knoten, die auf das Bild in der Mediathek zeigen.
 * - Links auf alte URLs direkt auf die neuen Pfade umschreiben (keine internen Weiterleitungen).
 * - Leerraum zwischen den Blöcken entfernen, sonst entstehen leere Absätze.
 *
 * Gibt das vorbereitete HTML zurück und die Bildunterschriften je Bild-ID (für den Upload-Knoten).
 */
export const prepareContent = async (html: string, { importImage, rewriteLink }: PrepareOptions) => {
  const { document } = new JSDOM(`<!doctype html><body>${html}</body>`).window
  const captions = new Map<number, string>()

  for (const img of [...document.querySelectorAll('img')]) {
    const figure = img.closest('figure')
    const caption = figure?.querySelector('figcaption')?.textContent?.trim() ?? ''
    const wordpressId = Number(img.className.match(/wp-image-(\d+)/)?.[1]) || null
    const mediaId = await importImage({ wordpressId, src: img.getAttribute('src') ?? '', alt: img.alt.trim(), caption })

    const upload = document.createElement('img')
    upload.setAttribute('data-lexical-upload-id', String(mediaId))
    upload.setAttribute('data-lexical-upload-relation-to', 'media')
    // Die <figure> samt Bildunterschrift ersetzen; die Unterschrift landet als Feld am Upload-Knoten
    ;(figure ?? img).replaceWith(upload)
    if (caption) captions.set(mediaId, caption)
  }

  for (const link of document.querySelectorAll('a[href]')) {
    link.setAttribute('href', rewriteLink(link.getAttribute('href') ?? ''))
  }

  // Zitate: In Lexical enthält ein Zitat nur Text, keine Absätze. Absätze und Quelle werden zu Zeilen.
  for (const quote of document.querySelectorAll('blockquote')) {
    const paragraphs = [...quote.querySelectorAll('p')].map((p) => p.innerHTML)
    if (paragraphs.length === 0) continue
    const cite = quote.querySelector('cite')?.innerHTML
    quote.innerHTML = [...paragraphs, ...(cite ? [`– ${cite}`] : [])].join('<br>')
  }

  for (const parent of [document.body, ...document.body.querySelectorAll('ul, ol')]) {
    for (const node of [...parent.childNodes]) {
      if (node.nodeType === node.TEXT_NODE && !node.textContent?.trim()) node.remove()
    }
  }

  return { html: document.body.innerHTML, captions }
}
