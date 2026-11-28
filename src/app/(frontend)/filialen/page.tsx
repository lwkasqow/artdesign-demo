import type { Metadata } from 'next'

import { StoreFinderBlock } from '@/blocks/StoreFinder/Component'

export const metadata: Metadata = {
  title: 'Filialen und Öffnungszeiten',
  description: 'Alle Filialen von Wohnhaus Niederrhein (Demo) mit Adresse, Öffnungszeiten und Routenplaner.',
}

/** Die Filialseite nutzt denselben Filialfinder wie der Block auf Aktionsseiten, nur mit allen Filialen. */
export default function StoresPage() {
  return (
    <div className="py-12">
      <StoreFinderBlock headline="Filialen und Öffnungszeiten" stores={[]} headingLevel="h1" />
    </div>
  )
}
