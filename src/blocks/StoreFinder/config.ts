import type { Block } from 'payload'

export const StoreFinderBlock: Block = {
  slug: 'storeFinder',
  interfaceName: 'StoreFinderBlock',
  labels: { singular: 'Filialfinder', plural: 'Filialfinder' },
  fields: [
    { name: 'headline', type: 'text', label: 'Überschrift', defaultValue: 'Filiale in Ihrer Nähe' },
    {
      name: 'stores',
      type: 'relationship',
      relationTo: 'stores',
      hasMany: true,
      label: 'Filialen',
      admin: { description: 'Leer lassen, um alle Filialen zu zeigen.' },
    },
  ],
}
