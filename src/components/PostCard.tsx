import Link from 'next/link'

import { postCategories } from '@/fields/postCategories'
import type { Post } from '@/payload-types'
import { formatDate } from '@/utilities/format'

import { Media } from './Media'

type PostTeaser = Pick<Post, 'title' | 'slug' | 'publishedAt' | 'category' | 'heroImage' | 'excerpt'>

export const categoryLabel = (category: Post['category']) =>
  postCategories.find((option) => option.value === category)?.label as string | undefined

/** Teaser für die Ratgeber-Übersicht. Gleiches Muster wie CampaignCard: Link über die ganze Karte. */
export function PostCard({ post, isLCP = false }: { post: PostTeaser; isLCP?: boolean }) {
  const label = categoryLabel(post.category)

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white focus-within:ring-3 focus-within:ring-brand-700">
      <Media
        resource={post.heroImage}
        sizes="(min-width: 1152px) 368px, (min-width: 768px) 50vw, 100vw"
        className="aspect-[4/3] w-full object-cover"
        isLCP={isLCP}
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-sm text-neutral-700">
          {label && <span className="font-semibold text-brand-700">{label} · </span>}
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </p>
        <h2 className="text-xl font-bold">
          <Link href={`/ratgeber/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>
        <p className="text-neutral-700">{post.excerpt}</p>
      </div>
    </article>
  )
}
