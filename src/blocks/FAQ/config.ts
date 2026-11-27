import type { Block } from 'payload'

export const FAQBlock: Block = {
  slug: 'faq',
  interfaceName: 'FAQBlock',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { name: 'headline', type: 'text', label: 'Überschrift', defaultValue: 'Häufige Fragen' },
    {
      name: 'items',
      type: 'array',
      label: 'Fragen',
      labels: { singular: 'Frage', plural: 'Fragen' },
      minRows: 1,
      required: true,
      fields: [
        { name: 'question', type: 'text', label: 'Frage', required: true },
        // Bewusst Klartext statt Rich Text: Die Antwort landet 1:1 im FAQPage-JSON-LD.
        { name: 'answer', type: 'textarea', label: 'Antwort', required: true },
      ],
    },
  ],
}
