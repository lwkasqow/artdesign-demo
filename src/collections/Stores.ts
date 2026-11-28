import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateCampaignPagesAfterChange, revalidateCampaignPagesAfterDelete } from '@/hooks/revalidateCampaignPages'

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

const validateTime = (value: unknown) =>
  (typeof value === 'string' && TIME_PATTERN.test(value)) || 'Bitte im Format HH:MM angeben, z. B. 09:30.'

export const Stores: CollectionConfig = {
  slug: 'stores',
  labels: { singular: 'Filiale', plural: 'Filialen' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'address.city', 'updatedAt'],
  },
  access: {
    read: anyone,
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
    { name: 'name', type: 'text', label: 'Name', required: true },
    {
      name: 'address',
      type: 'group',
      label: 'Adresse',
      fields: [
        { name: 'street', type: 'text', label: 'Straße und Hausnummer', required: true },
        {
          type: 'row',
          fields: [
            {
              name: 'postalCode',
              type: 'text',
              label: 'PLZ',
              required: true,
              validate: (value: unknown) =>
                (typeof value === 'string' && /^\d{5}$/.test(value)) || 'Die PLZ hat fünf Ziffern.',
              admin: { width: '30%' },
            },
            { name: 'city', type: 'text', label: 'Ort', required: true, admin: { width: '70%' } },
          ],
        },
      ],
    },
    { name: 'phone', type: 'text', label: 'Telefon' },
    {
      name: 'openingHours',
      type: 'array',
      label: 'Öffnungszeiten',
      labels: { singular: 'Zeitraum', plural: 'Zeiträume' },
      minRows: 1,
      admin: {
        description: 'Ein Eintrag pro Zeitraum, z. B. „Mo–Fr 10:00–19:00“ und „Sa 10:00–18:00“.',
      },
      fields: [
        {
          name: 'days',
          type: 'select',
          label: 'Tage',
          hasMany: true,
          required: true,
          // Werte = schema.org-Wochentage, damit sie direkt ins JSON-LD passen
          options: [
            { label: 'Montag', value: 'Monday' },
            { label: 'Dienstag', value: 'Tuesday' },
            { label: 'Mittwoch', value: 'Wednesday' },
            { label: 'Donnerstag', value: 'Thursday' },
            { label: 'Freitag', value: 'Friday' },
            { label: 'Samstag', value: 'Saturday' },
            { label: 'Sonntag', value: 'Sunday' },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'opens', type: 'text', label: 'Öffnet', required: true, validate: validateTime },
            { name: 'closes', type: 'text', label: 'Schließt', required: true, validate: validateTime },
          ],
        },
      ],
    },
    {
      // Bewusst zwei Zahlenfelder statt Payloads `point`-Feld: Das bräuchte unter Postgres die
      // PostGIS-Erweiterung. Für ein paar Filialen rechnen wir Entfernungen einfach im Frontend.
      name: 'coordinates',
      type: 'group',
      label: 'Koordinaten',
      admin: {
        description: 'Für Karte und strukturierte Daten. Lässt sich z. B. aus OpenStreetMap ablesen.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'lat', type: 'number', label: 'Breitengrad', required: true, min: -90, max: 90 },
            { name: 'lng', type: 'number', label: 'Längengrad', required: true, min: -180, max: 180 },
          ],
        },
      ],
    },
  ],
}
