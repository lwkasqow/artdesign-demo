/** Ein Eintrag der Redirect-Liste. next.config.ts macht daraus eine 301-Weiterleitung. */
export type LegacyRedirect = {
  /** Alter Pfad, so wie Google und Backlinks ihn kennen, z. B. /2024/03/sofa-kaufen-ratgeber/ */
  from: string
  /** Neuer Pfad, z. B. /ratgeber/sofa-kaufen-ratgeber */
  to: string
  type: 'post' | 'page' | 'category'
}
