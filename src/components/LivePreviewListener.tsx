'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/**
 * Nur im Draft Mode eingebunden. Lauscht auf Nachrichten aus dem Payload-Admin (Autosave)
 * und lädt die Server-Komponenten der Seite neu. Die Seite holt dann den neuesten Entwurf.
 */
export function LivePreviewListener({ serverURL }: { serverURL: string }) {
  const router = useRouter()
  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
}
