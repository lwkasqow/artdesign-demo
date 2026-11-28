import { getStores } from '@/data/queries'
import type { StoreFinderBlock as StoreFinderBlockProps } from '@/payload-types'
import { formatOpeningHours } from '@/utilities/openingHours'

import { StoreList, type StoreListItem } from './StoreList'

type Props = Pick<StoreFinderBlockProps, 'headline' | 'stores' | 'id'> & {
  /** Überschrift als h1 statt h2, wenn der Filialfinder die ganze Seite ist (/filialen) */
  headingLevel?: 'h1' | 'h2'
}

/**
 * Server-Teil: lädt die Filialen und bereitet sie auf.
 * Nur diese schlanken Daten gehen an die Client-Komponente, nicht die ganzen Payload-Dokumente.
 */
export async function StoreFinderBlock({ headline, stores, id, headingLevel = 'h2' }: Props) {
  const ids = (stores ?? []).map((store) => (typeof store === 'number' ? store : store.id))
  const docs = await getStores(ids.length ? ids : undefined)

  const items: StoreListItem[] = docs.map((store) => ({
    id: store.id,
    name: store.name,
    street: store.address.street,
    postalCode: store.address.postalCode,
    city: store.address.city,
    phone: store.phone ?? null,
    lat: store.coordinates.lat,
    lng: store.coordinates.lng,
    openingHours: formatOpeningHours(store.openingHours),
  }))

  const Heading = headingLevel
  const headingId = `filialfinder-${id ?? 'seite'}`

  return (
    <section className="mx-auto max-w-6xl px-4" aria-labelledby={headingId}>
      <Heading id={headingId} className="text-2xl font-bold md:text-3xl">
        {headline || 'Unsere Filialen'}
      </Heading>
      {/* Filialnamen eine Ebene unter der Abschnittsüberschrift: h1 → h2, h2 → h3 */}
      <StoreList stores={items} itemHeading={headingLevel === 'h1' ? 'h2' : 'h3'} />
    </section>
  )
}
