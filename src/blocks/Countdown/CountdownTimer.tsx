'use client'

import { useEffect, useState } from 'react'

import { type CountdownDates, countdownState } from '@/utilities/countdown'
import { formatDateTime } from '@/utilities/format'

const units = [
  { label: 'Tage', ms: 86_400_000 },
  { label: 'Std.', ms: 3_600_000 },
  { label: 'Min.', ms: 60_000 },
  { label: 'Sek.', ms: 1_000 },
] as const

const split = (remaining: number) => {
  let rest = Math.max(0, remaining)
  return units.map(({ label, ms }) => {
    const value = Math.floor(rest / ms)
    rest -= value * ms
    return { label, value }
  })
}

type Props = {
  dates: CountdownDates
  headline?: string | null
  /** Zeitpunkt des Requests (ms); der Server rendert damit den Startwert, so springt beim Laden nichts. */
  initialNow: number
}

/**
 * Client-Komponente, weil sie jede Sekunde neu rendert. Der Zustand (bis Start, bis Ende, beendet) wird bei
 * jedem Tick neu berechnet: Ein offener Tab wechselt so beim Start auf „endet in“ und beim Ende auf „beendet“.
 * Der tickende Zähler ist `aria-hidden` (sekündlicher Text wäre für Screenreader nur Lärm); Start- oder
 * Enddatum steht als normaler Text daneben, ein Wechsel des Zustands wird über `aria-live` angesagt.
 */
export function CountdownTimer({ dates, headline, initialNow }: Props) {
  const [now, setNow] = useState(initialNow)
  const state = countdownState(dates, now)
  const ticking = state.phase === 'upcoming' || state.phase === 'running'

  useEffect(() => {
    if (!ticking) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [ticking])

  if (state.phase === 'expired') return null

  return (
    <section className="mx-auto max-w-6xl px-4">
      <div aria-live="polite" className="rounded-2xl bg-brand-800 px-6 py-8 text-center text-white">
        {state.phase === 'ended' ? (
          <p className="text-xl font-semibold">Diese Aktion ist beendet.</p>
        ) : (
          <>
            {state.phase === 'upcoming' ? (
              <h2 className="text-xl font-semibold md:text-2xl">Die Aktion beginnt in</h2>
            ) : (
              headline && <h2 className="text-xl font-semibold md:text-2xl">{headline}</h2>
            )}
            <p className="mt-1 text-brand-100">
              {state.phase === 'upcoming' ? 'Beginnt am' : 'Endet am'}{' '}
              <time dateTime={state.target}>{formatDateTime(state.target)} Uhr</time>
            </p>
            <div aria-hidden="true" className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-3">
              {split(Date.parse(state.target) - now).map(({ label, value }) => (
                <div key={label} className="rounded-xl bg-white/10 px-2 py-3">
                  <span className="block text-3xl font-bold tabular-nums md:text-4xl" suppressHydrationWarning>
                    {String(value).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-brand-100">{label}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
