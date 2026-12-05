import type { CollectionBeforeChangeHook } from 'payload'

/**
 * Hält „Zuletzt geändert“ eines Ratgeber-Beitrags aktuell (dateModified im JSON-LD, article:modified_time,
 * lastModified in der Sitemap).
 *
 * Nicht einfach `updatedAt`: Das setzt Payload bei jedem Speichern, auch beim Lauf des Migrationsskripts.
 * Migrierte Beiträge trügen dann das Datum der Migration statt ihrer letzten Änderung in WordPress.
 * - Das Migrationsskript übergibt das Datum aus WordPress (`modified_gmt`) und markiert den Aufruf mit
 *   `context: { migration: true }`. Dann bleibt der Wert, wie er ist.
 * - Jede andere Änderung, im Admin oder über die API, setzt das Datum auf jetzt.
 */
export const setPostModifiedAt: CollectionBeforeChangeHook = ({ data, context }) => {
  if (context.migration && data.modifiedAt) return data
  return { ...data, modifiedAt: new Date().toISOString() }
}
