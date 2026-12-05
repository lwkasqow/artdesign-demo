import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { internalPath } from '@/utilities/internalPath'

/**
 * Schaltet den Draft Mode ein und leitet auf die Vorschau-Seite weiter.
 * Aufgerufen vom Payload-Admin (Live-Vorschau und „Vorschau“-Button).
 *
 * Statt eines geteilten Geheimnisses prüfen wir das Payload-Login aus dem Cookie:
 * Nur eingeloggte Redakteur:innen dürfen Entwürfe sehen.
 */
export async function GET(request: NextRequest) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    return new Response('Die Vorschau ist nur für eingeloggte Redakteur:innen verfügbar.', { status: 403 })
  }

  // Nur Pfade auf dieser Website, sonst ließe sich die Route als offene Weiterleitung missbrauchen
  const path = internalPath(request.nextUrl.searchParams.get('path') ?? '/')
  if (!path) {
    return new Response('Ungültiger Pfad.', { status: 400 })
  }

  ;(await draftMode()).enable()
  redirect(path)
}
