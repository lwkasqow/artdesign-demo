import type { Store } from '@/payload-types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const SHORT: Record<(typeof DAYS)[number], string> = {
  Monday: 'Mo',
  Tuesday: 'Di',
  Wednesday: 'Mi',
  Thursday: 'Do',
  Friday: 'Fr',
  Saturday: 'Sa',
  Sunday: 'So',
}

/**
 * Fasst Tage zu lesbaren Bereichen zusammen:
 * [Mo, Di, Mi, Do, Fr] → „Mo–Fr“, [Mo, Mi] → „Mo, Mi“
 */
export const formatDays = (days: readonly string[]): string => {
  const indices = DAYS.map((day, index) => (days.includes(day) ? index : -1)).filter((i) => i >= 0)

  const ranges: string[] = []
  let start = 0
  for (let i = 1; i <= indices.length; i++) {
    if (i === indices.length || indices[i] !== indices[i - 1] + 1) {
      const first = SHORT[DAYS[indices[start]]]
      const last = SHORT[DAYS[indices[i - 1]]]
      ranges.push(i - 1 - start >= 2 ? `${first}–${last}` : i - 1 === start ? first : `${first}, ${last}`)
      start = i
    }
  }
  return ranges.join(', ')
}

export type OpeningHoursLine = { days: string; hours: string }

/** → [{ days: 'Mo–Fr', hours: '10:00–19:00 Uhr' }, …] */
export const formatOpeningHours = (openingHours: Store['openingHours']): OpeningHoursLine[] =>
  (openingHours ?? []).map(({ days, opens, closes }) => ({
    days: formatDays(days ?? []),
    hours: `${opens}–${closes} Uhr`,
  }))
