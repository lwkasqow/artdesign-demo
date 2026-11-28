import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'

/**
 * Anbieterangaben für Impressum und Datenschutzerklärung.
 *
 * Bewusst im CMS statt im Code: Name und Anschrift sind persönliche Daten und gehören nicht
 * ins Git-Repository (das später öffentlich werden kann). Ein Global ist ein einzelnes Dokument
 * ohne Liste, genau richtig für Einstellungen, die es nur einmal gibt.
 */
export const Impressum: GlobalConfig = {
  slug: 'impressum',
  label: 'Impressum',
  admin: {
    group: 'Einstellungen',
    description: 'Erscheint auf /impressum und als Verantwortliche Stelle auf /datenschutz.',
  },
  access: {
    read: anyone,
    update: authenticated,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    {
      type: 'row',
      fields: [
        { name: 'street', type: 'text', label: 'Straße und Hausnummer', required: true },
        { name: 'postalCode', type: 'text', label: 'PLZ', required: true, admin: { width: '30%' } },
        { name: 'city', type: 'text', label: 'Ort', required: true },
      ],
    },
    { name: 'email', type: 'email', label: 'E-Mail', required: true },
    {
      name: 'phone',
      type: 'text',
      label: 'Telefon',
      admin: { description: 'Optional. Die E-Mail-Adresse reicht als schneller Kontaktweg.' },
    },
  ],
}
