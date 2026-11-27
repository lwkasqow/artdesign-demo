import type { Block, TextFieldSingleValidation } from 'payload'

/**
 * Frei platzierbarer Bild-Abschnitt mit Überschrift, z. B. „Jetzt auch in Wesel“.
 * Der feste Seitenkopf einer Aktion ist dagegen das Feld `hero` in der Aktion selbst.
 */
export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: 'Hero', plural: 'Heros' },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Bild', required: true },
    { name: 'headline', type: 'text', label: 'Überschrift', required: true },
    { name: 'subline', type: 'textarea', label: 'Unterzeile' },
    {
      type: 'row',
      fields: [
        { name: 'buttonLabel', type: 'text', label: 'Button-Text' },
        {
          name: 'buttonLink',
          type: 'text',
          label: 'Button-Link',
          admin: { description: 'Interner Pfad wie /filialen oder vollständige URL mit https://' },
          validate: ((value, { siblingData }) => {
            const { buttonLabel } = siblingData as { buttonLabel?: string }
            if (!value) return buttonLabel ? 'Für den Button wird auch ein Link gebraucht.' : true
            return /^(\/|https:\/\/)/.test(value) || 'Der Link muss mit / oder https:// beginnen.'
          }) satisfies TextFieldSingleValidation,
        },
      ],
    },
  ],
}
