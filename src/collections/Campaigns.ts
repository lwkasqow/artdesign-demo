import { type CollectionConfig, slugField } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { CountdownBlock } from '@/blocks/Countdown/config'
import { FAQBlock } from '@/blocks/FAQ/config'
import { HeroBlock } from '@/blocks/Hero/config'
import { OfferGridBlock } from '@/blocks/OfferGrid/config'
import { StoreFinderBlock } from '@/blocks/StoreFinder/config'
import { getServerURL } from '@/utilities/getServerURL'
import { slugify } from '@/utilities/slugify'

/** Öffnet die Aktionsseite über den Draft-Mode-Endpunkt, damit Entwürfe sichtbar sind. */
const previewURL = (slug: unknown) =>
  `${getServerURL()}/next/preview?path=${encodeURIComponent(`/aktion/${typeof slug === 'string' ? slug : ''}`)}`

const dateAdmin = {
  date: { pickerAppearance: 'dayAndTime' as const, displayFormat: 'dd.MM.yyyy HH:mm' },
  width: '50%',
}

export const Campaigns: CollectionConfig = {
  slug: 'campaigns',
  labels: { singular: 'Aktion', plural: 'Aktionen' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'endDate', '_status', 'updatedAt'],
    // Live-Vorschau neben dem Formular; aktualisiert sich bei jedem Autosave
    livePreview: {
      url: ({ data }) => previewURL(data?.slug),
      breakpoints: [
        { label: 'Smartphone', name: 'mobile', width: 375, height: 812 },
        { label: 'Desktop', name: 'desktop', width: 1280, height: 800 },
      ],
    },
    preview: (data) => previewURL(data?.slug),
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: {
    // Entwürfe mit Autosave: Grundlage für die Live-Vorschau im Admin
    drafts: { autosave: { interval: 375 } },
    maxPerDoc: 25,
  },
  fields: [
    { name: 'title', type: 'text', label: 'Titel', required: true },
    slugField({
      useAsSlug: 'title',
      position: 'sidebar',
      slugify: ({ valueToSlugify }) => (typeof valueToSlugify === 'string' ? slugify(valueToSlugify) : undefined),
    }),
    {
      type: 'row',
      fields: [
        { name: 'startDate', type: 'date', label: 'Start', required: true, index: true, admin: dateAdmin },
        {
          name: 'endDate',
          type: 'date',
          label: 'Ende',
          required: true,
          index: true,
          admin: dateAdmin,
          validate: (value, { siblingData }) => {
            const { startDate } = siblingData as { startDate?: string }
            if (!value) return 'Bitte ein Enddatum angeben.'
            if (startDate && new Date(value) <= new Date(startDate)) {
              return 'Das Ende muss nach dem Start liegen.'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Seitenkopf',
          description: 'Steht immer oben auf der Aktionsseite und wird auch für Teaser und Vorschaubilder genutzt.',
          fields: [
            {
              name: 'hero',
              type: 'group',
              label: false,
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Bild', required: true },
                { name: 'headline', type: 'text', label: 'Überschrift', required: true },
                { name: 'subline', type: 'textarea', label: 'Unterzeile' },
              ],
            },
          ],
        },
        {
          label: 'Inhalt',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Abschnitte',
              labels: { singular: 'Abschnitt', plural: 'Abschnitte' },
              blocks: [HeroBlock, OfferGridBlock, CountdownBlock, StoreFinderBlock, FAQBlock],
            },
          ],
        },
        {
          label: 'Angebote',
          fields: [
            {
              // Rückrichtung der Beziehung „Angebot → Aktion“, wird nicht gespeichert, nur angezeigt
              name: 'offers',
              type: 'join',
              collection: 'offers',
              on: 'campaign',
              label: 'Angebote dieser Aktion',
              admin: { defaultColumns: ['name', 'category', 'price', 'oldPrice'] },
            },
          ],
        },
      ],
    },
  ],
}
