import type { MetadataRoute } from 'next'

import { absoluteURL } from '@/utilities/seo'

/**
 * /robots.txt – Admin, API und Vorschau-Route sind für Crawler tabu, Bilder aus der Mediathek nicht.
 *
 * Auch wenn SITE_INDEXABLE=false ist, sperren wir hier nicht alles: Ein „Disallow: /“ würde
 * Google daran hindern, das noindex-Meta-Tag überhaupt zu lesen, und Testwerkzeuge wie der
 * Rich-Results-Test könnten die Seite nicht abrufen. Die Indexierung steuert das robots-Meta-Tag.
 */
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/media/'],
      disallow: ['/admin', '/api/', '/next/'],
    },
    sitemap: absoluteURL('/sitemap.xml'),
  }
}
