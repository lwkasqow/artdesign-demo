'use client'

import { useEffect, useState } from 'react'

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

/**
 * Client-Komponente, weil sie jede Sekunde neu rendert.
 * Der Server rendert den Startwert mit (`initialNow`), so gibt es kein Springen beim Laden.
 * `aria-hidden`: Ein sekündlich wechselnder Text wäre für Screenreader nur Lärm,
 * das Enddatum steht deshalb als normaler Text daneben.
 */
export function CountdownTimer({ target, initialNow }: { target: string; initialNow: number }) {
  const end = new Date(target).getTime()
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div aria-hidden="true" className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-3">
      {split(end - now).map(({ label, value }) => (
        <div key={label} className="rounded-xl bg-white/10 px-2 py-3">
          <span className="block text-3xl font-bold tabular-nums md:text-4xl" suppressHydrationWarning>
            {String(value).padStart(2, '0')}
          </span>
          <span className="text-sm text-brand-100">{label}</span>
        </div>
      ))}
    </div>
  )
}
