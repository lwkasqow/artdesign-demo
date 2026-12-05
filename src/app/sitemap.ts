import type { MetadataRoute } from 'next'

import { getIndexableCampaigns, getPosts } from '@/data/queries'
import type { Media } from '@/payload-types'
import { absoluteURL } from '@/utilities/seo'
import { postModifiedAt } from '@/utilities/structuredData'

/**
 * /sitemap.xml – dynamisch, weil Aktionen im CMS dazukommen und enden.
 * Beendete Aktionen fehlen bewusst (sie sind noindex), laufende und kommende stehen drin,
 * jeweils mit ihrem Seitenkopf-Bild (Image-Sitemap) und dem letzten Änderungsdatum.
 * Dazu alle Ratgeber-Beiträge (die alten WordPress-URLs stehen bewusst nicht drin, sie leiten nur weiter).
 */
export const dynamic = 'force-dynamic'

const mediaURLs = (image: number | Media | null | undefined) =>
  typeof image === 'object' && image?.url ? [absoluteURL(image.url)] : undefined

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [campaigns, posts] = await Promise.all([getIndexableCampaigns(), getPosts()])

  return [
    { url: absoluteURL('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteURL('/filialen'), changeFrequency: 'monthly', priority: 0.6 },
    { url: absoluteURL('/ratgeber'), changeFrequency: 'weekly', priority: 0.6 },
    ...campaigns.map((campaign) => ({
      url: absoluteURL(`/aktion/${campaign.slug}`),
      lastModified: campaign.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      images: mediaURLs(campaign.hero?.image),
    })),
    ...posts.map((post) => ({
      url: absoluteURL(`/ratgeber/${post.slug}`),
      lastModified: postModifiedAt(post),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
      images: mediaURLs(post.heroImage),
    })),
  ]
}
