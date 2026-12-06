/** Nur zum Auflösen relativer Angaben; welche Domain hier steht, spielt keine Rolle. */
const BASE = 'http://intern.invalid'

/**
 * Die Seiten dieser Website, auf die eine Weiterleitung führen darf. Slugs bestehen nur aus a–z, 0–9 und
 * Bindestrichen (siehe slugify). Jeder dieser Pfade beginnt mit genau einem „/“ und einem Buchstaben.
 */
const ALLOWED_PATHS = [
  /^\/$/,
  /^\/(ratgeber|filialen|impressum|datenschutz)$/,
  /^\/(aktion|ratgeber)\/[a-z0-9-]+$/,
]

/**
 * Prüft ein Weiterleitungsziel aus der URL (etwa `?path=…`) und gibt es nur zurück, wenn es auf eine Seite
 * dieser Website führt: als Pfad mit Query und Anker, sonst null.
 *
 * Zwei Stufen:
 * 1. Auflösen mit dem URL-Parser, der nach denselben Regeln arbeitet wie der Browser (Backslash wie „/“,
 *    Tabs und Zeilenumbrüche entfernt, „.“ und „..“ aufgelöst). Fremde Herkunft fällt hier schon raus.
 * 2. Den aufgelösten Pfad gegen die bekannten Seiten prüfen. Stufe 1 allein reicht nicht: Aus `/.//evil.com`
 *    oder `/a/..//evil.com` macht der Parser den Pfad `//evil.com` auf derselben Herkunft. Als Location-Header
 *    liest der Browser diesen Pfad aber als fremde Domain. Die Liste lässt nur Pfade zu, die mit genau einem
 *    „/“ beginnen, damit ist jede Form von `//…` ausgeschlossen.
 */
export const internalPath = (target: string | null | undefined): string | null => {
  if (!target) return null
  let url: URL
  try {
    url = new URL(target, BASE)
  } catch {
    return null
  }
  if (url.origin !== BASE) return null
  if (!ALLOWED_PATHS.some((pattern) => pattern.test(url.pathname))) return null
  return `${url.pathname}${url.search}${url.hash}`
}
