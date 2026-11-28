import type { Metadata } from 'next'
import Link from 'next/link'

import { CampaignCard } from '@/components/CampaignCard'
import { getRunningCampaigns } from '@/data/queries'
import { openGraphDefaults, SITE_NAME } from '@/utilities/seo'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

const description =
  'Aktuelle Möbel-Aktionen bei Wohnhaus Niederrhein (Demo): Sofas, Betten und Esszimmer zu Aktionspreisen in allen Filialen am Niederrhein.'

export const metadata: Metadata = {
  // absolute: ohne „| Wohnhaus Niederrhein“-Anhang, der Markenname steht schon drin
  title: { absolute: `Aktuelle Aktionen | ${SITE_NAME}` },
  description,
  alternates: { canonical: '/' },
  openGraph: { ...openGraphDefaults, title: `Aktuelle Aktionen | ${SITE_NAME}`, description, url: '/' },
}

export default async function HomePage() {
  // Nur laufende Aktionen: beendete und noch nicht gestartete fallen automatisch heraus
  const campaigns = await getRunningCampaigns()

  return (
    <>
      <section className="bg-sand-100">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <h1 className="max-w-3xl text-3xl font-bold text-brand-900 md:text-5xl">
            Aktuelle Aktionen bei Wohnhaus Niederrhein
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-neutral-700">
            Sofas, Betten und Esszimmer zu Aktionspreisen – in allen unseren Filialen am Niederrhein.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-label="Laufende Aktionen">
        {campaigns.length === 0 ? (
          <p className="text-lg text-neutral-700">
            Gerade läuft keine Aktion. Schauen Sie bald wieder vorbei oder besuchen Sie{' '}
            <Link href="/filialen" className="font-medium text-brand-700 underline underline-offset-4">
              eine unserer Filialen
            </Link>
            .
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {campaigns.map((campaign, index) => (
              <CampaignCard key={campaign.id} campaign={campaign} isLCP={index === 0} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
