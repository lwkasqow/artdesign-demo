import { lexicalEditor, UploadFeature } from '@payloadcms/richtext-lexical'
import { type CollectionConfig, slugField } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { postCategories } from '@/fields/postCategories'
import { setPostModifiedAt } from '@/hooks/setPostModifiedAt'
import { livePreview, previewURL } from '@/utilities/livePreview'
import { slugify } from '@/utilities/slugify'

/**
 * Ratgeber-Beiträge unter /ratgeber/[slug]. Der erste Bestand kommt per Migrationsskript
 * aus der alten WordPress-Seite (src/migration), neue Beiträge entstehen direkt hier.
 */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Ratgeber-Beitrag', plural: 'Ratgeber' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
    livePreview: livePreview('/ratgeber'),
    preview: (data) => previewURL('/ratgeber', data?.slug),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  // Wie bei Aktionen: Entwürfe mit Autosave, damit die Live-Vorschau funktioniert
  versions: {
    drafts: { autosave: { interval: 375 } },
    maxPerDoc: 25,
  },
  defaultSort: '-publishedAt',
  hooks: {
    beforeChange: [setPostModifiedAt],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Titel', required: true },
    slugField({
      useAsSlug: 'title',
      position: 'sidebar',
      slugify: ({ valueToSlugify }) => (typeof valueToSlugify === 'string' ? slugify(valueToSlugify) : undefined),
    }),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Veröffentlicht am',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd.MM.yyyy' } },
    },
    {
      // Wird automatisch gesetzt (src/hooks/setPostModifiedAt.ts), bei migrierten Beiträgen aus WordPress
      name: 'modifiedAt',
      type: 'date',
      label: 'Zuletzt geändert',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy HH:mm' },
      },
    },
    { name: 'category', type: 'select', label: 'Kategorie', options: postCategories, admin: { position: 'sidebar' } },
    // Kein Pflichtfeld: Alte WordPress-Beiträge haben nicht immer ein Beitragsbild
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Beitragsbild' },
    {
      name: 'excerpt',
      type: 'textarea',
      label: 'Kurzbeschreibung',
      required: true,
      maxLength: 300,
      admin: { description: 'Steht auf der Übersichtsseite und als Beschreibung in Suchergebnissen.' },
    },
    {
      name: 'content',
      type: 'richText',
      label: 'Inhalt',
      required: true,
      editor: lexicalEditor({
        // Standard-Funktionen plus Bildunterschrift an Bildern im Text (WordPress hat sie auch)
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          UploadFeature({
            collections: {
              media: { fields: [{ name: 'caption', type: 'text', label: 'Bildunterschrift' }] },
            },
          }),
        ],
      }),
    },
    {
      // Herkunft migrierter Beiträge: Das Skript erkennt daran bei erneutem Lauf, was schon da ist
      name: 'wordpress',
      type: 'group',
      label: 'Aus WordPress übernommen',
      admin: { position: 'sidebar', condition: (data) => Boolean(data?.wordpress?.postId) },
      fields: [
        // Nicht „id“ nennen: Den Namen reserviert Payload, die Spalte würde gar nicht angelegt
        { name: 'postId', type: 'number', label: 'WordPress-ID', unique: true, index: true, admin: { readOnly: true } },
        { name: 'url', type: 'text', label: 'Alte URL', admin: { readOnly: true } },
      ],
    },
  ],
}
