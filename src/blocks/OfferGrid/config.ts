import type { Block } from 'payload'

import { offerCategories } from '@/fields/offerCategories'

/**
 * Zeigt die Angebote der Aktion, in der der Block steht.
 * Die Zuordnung passiert am Angebot (Feld „Aktion“), deshalb muss hier nichts ausgewählt werden.
 */
export const OfferGridBlock: Block = {
  slug: 'offerGrid',
  interfaceName: 'OfferGridBlock',
  labels: { singular: 'Angebotsraster', plural: 'Angebotsraster' },
  fields: [
    { name: 'headline', type: 'text', label: 'Überschrift', defaultValue: 'Unsere Angebote' },
    {
      name: 'category',
      type: 'select',
      label: 'Nur Kategorie',
      options: offerCategories,
      admin: { description: 'Leer lassen, um alle Angebote der Aktion zu zeigen.' },
    },
  ],
}
