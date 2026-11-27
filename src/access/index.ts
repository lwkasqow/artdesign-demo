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
