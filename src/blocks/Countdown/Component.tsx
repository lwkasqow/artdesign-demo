import type { CountdownBlock as CountdownBlockProps } from '@/payload-types'
import { formatDateTime } from '@/utilities/format'

import type { BlockContext } from '../types'
import { CountdownTimer } from './CountdownTimer'

export function CountdownBlock({ headline, targetDate, campaign, status, now }: CountdownBlockProps & BlockContext) {
  const target = targetDate || campaign.endDate
  if (!target) return null // unvollständiger Entwurf in der Live-Vorschau

  const isOver = status === 'ended' || new Date(target).getTime() <= now

  return (
    <section className="mx-auto max-w-6xl px-4">
      <div className="rounded-2xl bg-brand-800 px-6 py-8 text-center text-white">
        {isOver ? (
          <p className="text-xl font-semibold">Diese Aktion ist beendet.</p>
        ) : (
          <>
            {headline && <h2 className="text-xl font-semibold md:text-2xl">{headline}</h2>}
            {/* Feste Angabe für Screenreader und ohne JavaScript; der tickende Zähler ist nur Zusatz */}
            <p className="mt-1 text-brand-100">
              Endet am <time dateTime={target}>{formatDateTime(target)} Uhr</time>
            </p>
            <CountdownTimer target={target} initialNow={now} />
          </>
        )}
      </div>
    </section>
  )
}
