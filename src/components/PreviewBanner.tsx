import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

import { internalPath } from '@/utilities/internalPath'

async function exitPreview(path: string) {
  'use server'
  ;(await draftMode()).disable()
  // Der Pfad kommt vom Client (Argument der Server Action): dieselbe Prüfung wie in der Vorschau-Route,
  // sonst wäre das eine offene Weiterleitung
  redirect(internalPath(path) ?? '/')
}

/** Hinweis für Redakteur:innen, dass sie gerade Entwürfe sehen, mit Ausstieg aus der Vorschau. */
export async function PreviewBanner({ path }: { path: string }) {
  const { isEnabled } = await draftMode()
  if (!isEnabled) return null

  return (
    <aside role="status" className="bg-amber-100 text-amber-950">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
        <p>
          <strong>Vorschau:</strong> Sie sehen auch unveröffentlichte Änderungen.
        </p>
        <form action={exitPreview.bind(null, path)}>
          <button type="submit" className="rounded-md border border-amber-950 px-3 py-1 font-medium hover:bg-amber-200">
            Vorschau beenden
          </button>
        </form>
      </div>
    </aside>
  )
}
