import type { OptionObject } from 'payload'

/** Kategorien für Angebote. Wird im Angebot und als Filter im Angebotsraster-Block genutzt. */
export const offerCategories: OptionObject[] = [
  { label: 'Wohnzimmer', value: 'living' },
  { label: 'Schlafzimmer', value: 'bedroom' },
  { label: 'Esszimmer', value: 'dining' },
  { label: 'Schränke & Regale', value: 'storage' },
  { label: 'Leuchten & Deko', value: 'decor' },
]
