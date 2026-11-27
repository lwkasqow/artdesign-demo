import type { Block } from 'payload'

export const CountdownBlock: Block = {
  slug: 'countdown',
  interfaceName: 'CountdownBlock',
  labels: { singular: 'Countdown', plural: 'Countdowns' },
  fields: [
    { name: 'headline', type: 'text', label: 'Überschrift', defaultValue: 'Die Aktion endet in' },
    {
      name: 'targetDate',
      type: 'date',
      label: 'Zielzeitpunkt',
      admin: {
        description: 'Leer lassen, um bis zum Ende der Aktion herunterzuzählen.',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy HH:mm' },
      },
    },
  ],
}
