import path from 'path'
import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateCampaignPagesAfterChange, revalidateCampaignPagesAfterDelete } from '@/hooks/revalidateCampaignPages'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Bild', plural: 'Bilder' },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    // Relativ zum Arbeitsverzeichnis: lokal ./media, im Docker-Container /app/media (dort als Volume gemountet)
    staticDir: path.resolve(process.cwd(), 'media'),
    mimeTypes: ['image/*'],
    focalPoint: true,
  },
  // Aktionsseiten kommen aus dem Cache: nach Änderungen neu rendern
  hooks: {
    afterChange: [revalidateCampaignPagesAfterChange],
    afterDelete: [revalidateCampaignPagesAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alternativtext',
      required: true,
      admin: { description: 'Beschreibt das Bild für Screenreader und Suchmaschinen.' },
    },
  ],
}
