import type { OptionObject } from 'payload'

/**
 * Kategorien für Ratgeber-Beiträge. Die Werte entsprechen den Kategorie-Slugs der alten
 * WordPress-Seite, so kann das Migrationsskript sie direkt übernehmen.
 */
export const postCategories: OptionObject[] = [
  { label: 'Wohnideen', value: 'wohnideen' },
  { label: 'Kaufberatung', value: 'kaufberatung' },
  { label: 'Pflegetipps', value: 'pflegetipps' },
  { label: 'Neuigkeiten', value: 'neuigkeiten' },
]
