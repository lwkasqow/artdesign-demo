import { ImageResponse } from 'next/og'

import { OgCard, ogSize } from '@/components/OgCard'
import { categoryLabel } from '@/components/PostCard'
import { getPostBySlug } from '@/data/queries'
import { formatDate } from '@/utilities/format'

/** Vorschaubild pro Ratgeber-Beitrag, gleicher Aufbau wie bei Aktionen. */
export const dynamic = 'force-dynamic'
export const alt = 'Ratgeber-Beitrag von Wohnhaus Niederrhein (Demo)'
export const size = ogSize
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug, false)

  if (!post) {
    return new ImageResponse(<OgCard eyebrow="WOHNHAUS NIEDERRHEIN" title="Beitrag nicht gefunden" />, size)
  }

  const label = categoryLabel(post.category)

  return new ImageResponse(
    <OgCard
      eyebrow={`WOHNHAUS NIEDERRHEIN · RATGEBER${label ? ` · ${label.toUpperCase()}` : ''}`}
      title={post.title}
      subtitle={formatDate(post.publishedAt)}
      footer="Wohnideen und Tipps vom Niederrhein"
    />,
    size,
  )
}
