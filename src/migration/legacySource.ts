/**
 * Macht aus einem alten WordPress-Pfad die `source` einer Next.js-Weiterleitung (next.config.ts).
 *
 * - Alte Pfade wörtlich nehmen: Zeichen wie : ( ) * + ? { } haben in Next.js-Pfaden eine Sonderbedeutung
 *   (Parameter, Wiederholung) und werden deshalb mit „\“ maskiert.
 * - Das abschließende „/“ wird optional ({/}?), damit auch Links ohne Schrägstrich ankommen.
 *
 * Eigene Datei statt direkt in next.config.ts, damit sich die Funktion testen lässt (tests/unit).
 */
export const legacySource = (from: string): string =>
  `${from.replace(/\/$/, '').replace(/[:()*+?{}]/g, '\\$&')}{/}?`
