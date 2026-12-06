/**
 * Was der Countdown-Block zu einem Zeitpunkt zeigt:
 * - upcoming: Aktion hat noch nicht begonnen, gezählt wird bis zum Start
 * - running:  Aktion läuft, gezählt wird bis zum Zielzeitpunkt des Blocks oder, wenn leer, bis zum Ende
 * - ended:    Aktion ist vorbei
 * - expired:  eigener Zielzeitpunkt abgelaufen, die Aktion läuft aber noch: dann zeigt der Block nichts,
 *             „beendet“ wäre falsch
 *
 * Rein und ohne eigene Uhr, damit Server (Startwert) und Browser (jede Sekunde) dieselbe Logik nutzen.
 */
export type CountdownState =
  | { phase: 'upcoming'; target: string }
  | { phase: 'running'; target: string }
  | { phase: 'ended' }
  | { phase: 'expired' }

export type CountdownDates = {
  startDate: string
  endDate: string
  /** Zielzeitpunkt aus dem Block, optional */
  targetDate?: string | null
}

export const countdownState = ({ startDate, endDate, targetDate }: CountdownDates, now: number): CountdownState => {
  if (now < Date.parse(startDate)) return { phase: 'upcoming', target: startDate }
  if (now >= Date.parse(endDate)) return { phase: 'ended' }
  const target = targetDate || endDate
  if (now >= Date.parse(target)) return { phase: 'expired' }
  return { phase: 'running', target }
}
