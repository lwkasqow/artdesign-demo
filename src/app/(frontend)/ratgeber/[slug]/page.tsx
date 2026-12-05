import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { JsonLd } from '@/components/JsonLd'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { categoryLabel } from '@/components/PostCard'
import { PreviewBanner } from '@/components/PreviewBanner'
import { RichText } from '@/components/RichText'
import { getPostBySlug } from '@/data/queries'
import { formatDate } from '@/utilities/format'
import { getServerURL } from '@/utilities/getServerURL'
import { openGraphDefaults } from '@/utilities/seo'
import { postGraph, postModifiedAt } from '@/utilities/structuredData'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

const loadPost = async (params: Props['params']) => {
  const { slug } = await params
  const { isEnabled: draft } = await draftMode()
  return { post: await getPostBySlug(slug, draft), draft }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post } = await loadPost(params)
  if (!post) return {}

  const path = `/ratgeber/${post.slug}`
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: path },
    // Das OG-Bild kommt aus opengraph-image.tsx in diesem Ordner
    openGraph: {
      ...openGraphDefaults,
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: path,
      publishedTime: post.publishedAt,
      modifiedTime: postModifiedAt(post),
      section: categoryLabel(post.category),
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { post, draft } = await loadPost(params)
  if (!post) notFound()

  const label = categoryLabel(post.category)

  return (
    <article>
      <JsonLd data={postGraph(post)} />
      {draft && <LivePreviewListener serverURL={getServerURL()} />}
      <PreviewBanner path={`/ratgeber/${post.slug}`} />

      <header className="bg-sand-100">
        <div className="mx-auto max-w-3xl px-4 py-10 md:py-14">
          <nav aria-label="Brotkrümelnavigation" className="text-sm">
            <Link href="/ratgeber" className="font-medium text-brand-700 underline underline-offset-4">
              Ratgeber
            </Link>
            {label && <span className="text-neutral-700"> · {label}</span>}
          </nav>
          <h1 className="mt-3 text-3xl font-bold text-brand-900 md:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-lg text-neutral-700">{post.excerpt}</p>}
          {post.publishedAt && (
            <p className="mt-4 text-sm text-neutral-700">
              Veröffentlicht am <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </p>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <Media
          resource={post.heroImage}
          sizes="(min-width: 768px) 720px, 100vw"
          className="aspect-[4/3] w-full rounded-2xl object-cover"
          isLCP
        />
        {post.content && (
          <RichText
            data={post.content}
            className="prose prose-lg prose-neutral mt-10 max-w-none prose-headings:text-brand-900 prose-a:text-brand-700 prose-a:underline-offset-4 prose-figcaption:text-neutral-700"
          />
        )}
        <p className="mt-12 border-t border-sand-200 pt-6">
          <Link href="/ratgeber" className="font-medium text-brand-700 underline underline-offset-4">
            Alle Beiträge im Ratgeber
          </Link>
        </p>
      </div>
    </article>
  )
}
