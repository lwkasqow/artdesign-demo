import type { CollectionConfig, NumberFieldSingleValidation } from 'payload'

import { authenticated, campaignPublishedOrAuthenticated } from '@/access'
import { offerCategories } from '@/fields/offerCategories'
import { revalidateCampaignPagesAfterChange, revalidateCampaignPagesAfterDelete } from '@/hooks/revalidateCampaignPages'

export const Offers: CollectionConfig = {
  slug: 'offers',
  labels: { singular: 'Angebot', plural: 'Angebote' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'campaign', 'category', 'price', 'oldPrice'],
    listSearchableFields: ['name'],
  },
  access: {
    // Nicht „anyone“: Angebote unveröffentlichter Aktionen bleiben bis zur Veröffentlichung verborgen
    read: campaignPublishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  // Aktionsseiten kommen aus dem Cache: nach Änderungen neu rendern
  hooks: {
    afterChange: [revalidateCampaignPagesAfterChange],
    afterDelete: [revalidateCampaignPagesAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Produktname', required: true },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Bild',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'oldPrice',
          type: 'number',
          label: 'Alter Preis (€)',
          required: true,
          min: 0,
          admin: { step: 0.01, width: '50%' },
        },
        {
          name: 'price',
          type: 'number',
          label: 'Aktionspreis (€)',
          required: true,
          min: 0,
          admin: { step: 0.01, width: '50%' },
          // Eigene Validierung ersetzt die Standardprüfung, deshalb prüfen wir „Pflicht“ und „min“ hier mit.
          validate: ((value, { siblingData }) => {
            const { oldPrice } = siblingData as { oldPrice?: number }
            if (typeof value !== 'number') return 'Bitte einen Aktionspreis angeben.'
            if (value < 0) return 'Der Preis darf nicht negativ sein.'
            if (typeof oldPrice === 'number' && value >= oldPrice) {
              return 'Der Aktionspreis muss niedriger sein als der alte Preis.'
            }
            return true
          }) satisfies NumberFieldSingleValidation,
        },
      ],
    },
    {
      name: 'category',
      type: 'select',
      label: 'Kategorie',
      required: true,
      options: offerCategories,
    },
    {
      name: 'campaign',
      type: 'relationship',
      relationTo: 'campaigns',
      label: 'Aktion',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
