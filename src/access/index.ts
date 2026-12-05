import type { Access } from 'payload'

/** Für alle lesbar, z. B. Filialen und Bilder. */
export const anyone: Access = () => true

/** Nur für eingeloggte Redakteur:innen. */
export const authenticated: Access = ({ req: { user } }) => Boolean(user)

/**
 * Besucher:innen sehen nur veröffentlichte Dokumente, eingeloggte Nutzer:innen auch Entwürfe.
 * Gibt eine Query statt true/false zurück, damit Payload direkt in der Datenbank filtert.
 */
export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

/**
 * Angebote haben keinen eigenen Entwurfsstatus, sie hängen an ihrer Aktion. Besucher:innen sehen deshalb
 * nur Angebote, deren Aktion veröffentlicht ist; eingeloggte Nutzer:innen sehen alle.
 * Ohne diese Regel stünden Namen und Preise geplanter Aktionen vorab über /api/offers (REST und GraphQL)
 * offen. Die Query filtert über die Beziehung direkt in der Datenbank, auch beim Abruf per ID.
 */
export const campaignPublishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user) return true
  return { 'campaign._status': { equals: 'published' } }
}
