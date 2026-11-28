import type { Metadata } from 'next'

import { PostCard } from '@/components/PostCard'
import { getPosts } from '@/data/queries'
import { openGraphDefaults } from '@/utilities/seo'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

const title = 'Ratgeber: Wohnideen und Tipps'
const description =
  'Wohnideen, Kaufberatung und Pflegetipps von Wohnhaus Niederrhein (Demo): vom Sofakauf bis zum kleinen Schlafzimmer.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/ratgeber' },
  openGraph: { ...openGraphDefaults, title, description, url: '/ratgeber' },
}

/** Übersicht aller Ratgeber-Beiträge. Ziel der alten WordPress-Kategorie-Archive (siehe Redirect-Liste). */
export default async function PostsPage() {
  const posts = await getPosts()

  return (
    <>
      <section className="bg-sand-100">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <h1 className="text-3xl font-bold text-brand-900 md:text-5xl">Ratgeber</h1>
          <p className="mt-4 max-w-2xl text-lg text-neutral-700">
            Wohnideen, Kaufberatung und Pflegetipps aus unseren Filialen am Niederrhein.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-label="Beiträge">
        {posts.length === 0 ? (
          <p className="text-lg text-neutral-700">Hier erscheinen bald die ersten Beiträge.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <PostCard key={post.id} post={post} isLCP={index === 0} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
