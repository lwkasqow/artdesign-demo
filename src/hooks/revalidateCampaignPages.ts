import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * Aktionsseiten liegen im Next.js-Cache (siehe app/(frontend)/aktion/[slug]/page.tsx).
 * Ändert sich etwas, das dort angezeigt wird (Aktion, Angebot, Filiale, Bild), wird der Cache
 * aller Aktionsseiten verworfen; der nächste Aufruf rendert sie neu.
 *
 * Bewusst „alle“ statt nur der betroffenen Seite: Ein Angebot oder eine Filiale kann auf mehreren
 * Aktionen stehen, und bei einer Handvoll Aktionen kostet das Neu-Rendern kaum etwas.
 */
const revalidateCampaignPages = () => {
  try {
    // Mit Routengruppe „(frontend)“: Next.js leitet die Cache-Tags aus dem Dateipfad ab
    // (_N_T_/(frontend)/aktion/[slug]/page). Ohne sie passt der Tag auf keine gecachte Seite.
    revalidatePath('/(frontend)/aktion/[slug]', 'page')
  } catch {
    // Außerhalb von Next.js (npm run seed, npm run migrate:wordpress) gibt es keinen Seiten-Cache.
  }
}

export const revalidateCampaignPagesAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  collection,
}) => {
  // Entwürfe (Autosave in der Live-Vorschau) ändern nichts an der veröffentlichten Seite.
  // Neu rendern nur beim Veröffentlichen und wenn eine veröffentlichte Aktion zurückgezogen wird.
  const isDraftOnly =
    Boolean(collection.versions?.drafts) &&
    doc?._status !== 'published' &&
    previousDoc?._status !== 'published'
  if (!isDraftOnly) revalidateCampaignPages()
  return doc
}

export const revalidateCampaignPagesAfterDelete: CollectionAfterDeleteHook = ({ doc }) => {
  revalidateCampaignPages()
  return doc
}
