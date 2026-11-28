import type { MetadataRoute } from 'next'

import { getIndexableCampaigns } from '@/data/queries'
import { absoluteURL } from '@/utilities/seo'

/**
 * /sitemap.xml – dynamisch, weil Aktionen im CMS dazukommen und enden.
 * Beendete Aktionen fehlen bewusst (sie sind noindex), laufende und kommende stehen drin,
 * jeweils mit ihrem Seitenkopf-Bild (Image-Sitemap) und dem letzten Änderungsdatum.
 */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const campaigns = await getIndexableCampaigns()

  return [
    { url: absoluteURL('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteURL('/filialen'), changeFrequency: 'monthly', priority: 0.6 },
    ...campaigns.map((campaign) => {
      const image = campaign.hero?.image
      return {
        url: absoluteURL(`/aktion/${campaign.slug}`),
        lastModified: campaign.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
        images: typeof image === 'object' && image?.url ? [absoluteURL(image.url)] : undefined,
      }
    }),
  ]
}
