/** Nur zum Auflösen relativer Angaben; welche Domain hier steht, spielt keine Rolle. */
const BASE = 'http://intern.invalid'

/**
 * Prüft ein Weiterleitungsziel aus der URL (etwa `?path=…`) und gibt es nur zurück, wenn es auf dieser
 * Website bleibt: als Pfad mit Query und Anker, sonst null.
 *
 * Nicht per `startsWith('/')`: Browser lesen „\“ wie „/“, aus `/\evil.com` wird `//evil.com`, also eine
 * fremde Domain. Auch Tabs und Zeilenumbrüche entfernt der Browser vorher. Deshalb wird das Ziel mit dem
 * URL-Parser aufgelöst, der nach denselben Regeln arbeitet wie der Browser, und die Herkunft verglichen.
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
  return `${url.pathname}${url.search}${url.hash}`
}
