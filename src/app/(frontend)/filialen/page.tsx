import type { Metadata } from 'next'

import { StoreFinderBlock } from '@/blocks/StoreFinder/Component'
import { JsonLd } from '@/components/JsonLd'
import { getStores } from '@/data/queries'
import { openGraphDefaults } from '@/utilities/seo'
import { storesGraph } from '@/utilities/structuredData'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

const title = 'Filialen und Öffnungszeiten'

export async function generateMetadata(): Promise<Metadata> {
  // Städte aus dem CMS statt fest im Code: neue Filiale → Beschreibung passt automatisch
  const cities = [...new Set((await getStores()).map((store) => store.address.city))]
  // ListFormat: „Kamp-Lintfort, Moers und Wesel“ statt „Kamp-Lintfort, Moers, Wesel“
  const cityList = new Intl.ListFormat('de', { type: 'conjunction' }).format(cities)
  const description = `Alle Filialen von Wohnhaus Niederrhein (Demo) in ${cityList} mit Adresse, Öffnungszeiten und Routenplaner.`

  return {
    title,
    description,
    alternates: { canonical: '/filialen' },
    openGraph: { ...openGraphDefaults, title, description, url: '/filialen' },
  }
}

/** Die Filialseite nutzt denselben Filialfinder wie der Block auf Aktionsseiten, nur mit allen Filialen. */
export default async function StoresPage() {
  // Dieselbe Abfrage wie im Filialfinder; React cache() sorgt für nur eine DB-Abfrage
  const stores = await getStores()

  return (
    <div className="py-12">
      <JsonLd data={storesGraph(stores)} />
      <StoreFinderBlock headline={title} stores={[]} headingLevel="h1" />
    </div>
  )
}
