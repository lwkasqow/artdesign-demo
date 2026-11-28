import type { CollectionConfig } from 'payload'

import { getServerURL } from './getServerURL'

type AdminConfig = NonNullable<CollectionConfig['admin']>

/**
 * Vorschau-Link aus dem Payload-Admin: öffnet die Seite über den Draft-Mode-Endpunkt,
 * damit auch unveröffentlichte Entwürfe sichtbar sind. Gemeinsam für Aktionen und Ratgeber.
 */
export const previewURL = (basePath: string, slug: unknown) =>
  `${getServerURL()}/next/preview?path=${encodeURIComponent(`${basePath}/${typeof slug === 'string' ? slug : ''}`)}`

/** Live-Vorschau neben dem Formular; aktualisiert sich bei jedem Autosave. */
export const livePreview = (basePath: string): AdminConfig['livePreview'] => ({
  url: ({ data }) => previewURL(basePath, data?.slug),
  breakpoints: [
    { label: 'Smartphone', name: 'mobile', width: 375, height: 812 },
    { label: 'Desktop', name: 'desktop', width: 1280, height: 800 },
  ],
})
